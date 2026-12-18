import { describe, it, expect, vi } from "vitest";
import { batchWrite } from "../src/lib/batchWrite.js";
import { createCampItemsRepository } from "../src/repositories/campItemsRepository.js";
import { createCampMembersRepository } from "../src/repositories/campMembersRepository.js";

// issue #574: BatchWriteの25件分割とUnprocessedItemsの再試行を検証する。
describe("batchWrite（issue #574）", () => {
  it("26件は25件と1件の2回に分割される", async () => {
    const sizes = [];
    const client = {
      async send(command) {
        sizes.push(Object.values(command.input.RequestItems)[0].length);
        return {};
      },
    };
    const repo = createCampItemsRepository(client);
    await repo.putMany(
      Array.from({ length: 26 }, (_, i) => ({ campId: "c1", itemId: `i${i}` }))
    );
    expect(sizes).toEqual([25, 1]);
  });

  it("UnprocessedItemsが返った分だけ再試行する", async () => {
    const sent = [];
    const client = {
      async send(command) {
        const requests = command.input.RequestItems.T;
        sent.push(requests.length);
        if (sent.length === 1) {
          return { UnprocessedItems: { T: [requests[1]] } };
        }
        return {};
      },
    };
    const sleep = vi.fn(async () => {});
    await batchWrite(client, "T", [{ PutRequest: { Item: { id: 1 } } }, { PutRequest: { Item: { id: 2 } } }], { sleep });
    expect(sent).toEqual([2, 1]);
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it("再試行が尽きたら例外を投げる", async () => {
    const client = {
      async send(command) {
        return { UnprocessedItems: command.input.RequestItems };
      },
    };
    await expect(
      batchWrite(client, "T", [{ DeleteRequest: { Key: { id: 1 } } }], { sleep: async () => {} })
    ).rejects.toThrow(/did not complete/);
  });

  it("0件では何も送らない", async () => {
    const client = { send: vi.fn(async () => ({})) };
    await createCampMembersRepository(client).deleteMany([]);
    expect(client.send).not.toHaveBeenCalled();
  });
});
