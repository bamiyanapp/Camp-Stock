import { describe, it, expect, vi } from "vitest";
import { scanAll, queryAll } from "../src/lib/dynamoPagination.js";

class FakeCommand {
  constructor(input) {
    this.input = input;
  }
}

function clientReturning(pages) {
  const send = vi.fn(async () => pages.shift());
  return { send };
}

describe("dynamoPagination", () => {
  it("LastEvaluatedKeyが無くなるまで取得し、ExclusiveStartKeyを引き継ぐ", async () => {
    const client = clientReturning([
      { Items: [{ id: "1" }], LastEvaluatedKey: { id: "1" } },
      { Items: [{ id: "2" }] },
    ]);
    await expect(scanAll(client, FakeCommand, { TableName: "t" })).resolves.toEqual([
      { id: "1" },
      { id: "2" },
    ]);
    expect(client.send).toHaveBeenCalledTimes(2);
    expect(client.send.mock.calls[1][0].input).toEqual({
      TableName: "t",
      ExclusiveStartKey: { id: "1" },
    });
  });

  it("Itemsが無い応答は空として扱い、queryAllも同じくページングする", async () => {
    const client = clientReturning([{}, { Items: [{ id: "1" }] }]);
    // 1ページ目にLastEvaluatedKeyが無ければそこで終わる
    await expect(queryAll(client, FakeCommand, {})).resolves.toEqual([]);
    expect(client.send).toHaveBeenCalledTimes(1);
  });

  it("上限を超えたら黙って打ち切らず例外を投げる", async () => {
    const client = clientReturning([{ Items: [{ id: "1" }, { id: "2" }] }]);
    await expect(scanAll(client, FakeCommand, {}, { maxItems: 1 })).rejects.toThrow(/上限（1件）/);
  });

  it("maxItemsがNaN・0以下・非整数なら取得を始めずに弾く", async () => {
    for (const maxItems of [Number.NaN, 0, -1, 1.5, "10"]) {
      const client = clientReturning([{ Items: [] }]);
      await expect(scanAll(client, FakeCommand, {}, { maxItems })).rejects.toThrow(RangeError);
      expect(client.send).not.toHaveBeenCalled();
    }
  });
});
