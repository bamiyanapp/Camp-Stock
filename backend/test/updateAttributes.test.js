import { describe, it, expect } from "vitest";
import { updateAttributes } from "../src/lib/updateAttributes.js";

// issue #573: 属性単位の更新。予約語衝突を避ける#name形式、対象が無い場合に
// 復活させない条件、競合時のnull返しを直接固定する
// （サービス経由の間接テストだけでは式の形が崩れても気づけない）。
function fakeClient(handler) {
  const sent = [];
  return {
    sent,
    async send(command) {
      sent.push(command.input);
      return handler(command.input);
    },
  };
}

describe("updateAttributes（issue #573）", () => {
  it("変更属性とupdatedAtだけを#name形式でSETし、更新後のレコードを返す", async () => {
    const client = fakeClient(() => ({ Attributes: { campId: "c1", name: "新名" } }));
    const result = await updateAttributes(client, {
      tableName: "T",
      key: { campId: "c1" },
      keyAttribute: "campId",
      attributes: { name: "新名", status: "open" },
    });
    expect(result).toEqual({ campId: "c1", name: "新名" });
    const input = client.sent[0];
    expect(input.TableName).toBe("T");
    expect(input.Key).toEqual({ campId: "c1" });
    expect(input.UpdateExpression).toBe("SET #attr0 = :value0, #attr1 = :value1, #attr2 = :value2");
    expect(input.ExpressionAttributeNames).toEqual({ "#attr0": "name", "#attr1": "status", "#attr2": "updatedAt" });
    expect(input.ExpressionAttributeValues[":value0"]).toBe("新名");
    expect(input.ExpressionAttributeValues[":value1"]).toBe("open");
    expect(Number.isNaN(Date.parse(input.ExpressionAttributeValues[":value2"]))).toBe(false);
    expect(input.ReturnValues).toBe("ALL_NEW");
  });

  it("対象レコードが無い場合は復活させない条件付きで、条件不成立はnullを返す", async () => {
    const client = fakeClient(() => {
      const error = new Error("conditional failed");
      error.name = "ConditionalCheckFailedException";
      throw error;
    });
    const result = await updateAttributes(client, {
      tableName: "T",
      key: { campId: "gone" },
      keyAttribute: "campId",
      attributes: { name: "x" },
    });
    expect(result).toBeNull();
    expect(client.sent[0].ConditionExpression).toBe("attribute_exists(campId)");
  });

  it("条件不成立以外のエラーはそのまま投げる", async () => {
    const client = fakeClient(() => { throw new Error("throttled"); });
    await expect(updateAttributes(client, {
      tableName: "T",
      key: { campId: "c1" },
      keyAttribute: "campId",
      attributes: { name: "x" },
    })).rejects.toThrow("throttled");
  });

  it("Attributesが返らなければnullを返す", async () => {
    const client = fakeClient(() => ({}));
    const result = await updateAttributes(client, {
      tableName: "T",
      key: { campId: "c1" },
      keyAttribute: "campId",
      attributes: { name: "x" },
    });
    expect(result).toBeNull();
  });
});
