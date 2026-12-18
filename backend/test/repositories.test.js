import { describe, it, expect } from "vitest";
import { createCampItemsRepository } from "../src/repositories/campItemsRepository.js";
import { createItemsRepository } from "../src/repositories/itemsRepository.js";

// 本番repositoryが、属性単位の条件付き更新（issue #573）を
// DynamoDBへ送ることを、fakeのdocumentClientで検証する。
describe("repositories 属性単位更新（issue #573）", () => {
  it("campItemsRepository.updateAttributesは条件式と属性名対応を付ける", async () => {
    const sent = [];
    const client = {
      async send(command) {
        sent.push(command);
        return { Attributes: { campId: "c1", itemId: "i1", packed: true } };
      },
    };
    const repo = createCampItemsRepository(client);
    const result = await repo.updateAttributes("c1", "i1", { packed: true });
    expect(result.packed).toBe(true);
    const input = sent[0].input;
    expect(input.ConditionExpression).toBe("attribute_exists(campId)");
    expect(input.ReturnValues).toBe("ALL_NEW");
    expect(Object.values(input.ExpressionAttributeNames)).toContain("packed");
    expect(Object.values(input.ExpressionAttributeNames)).toContain("updatedAt");
    expect(input.UpdateExpression).toMatch(/^SET /);
  });

  it("条件不一致（レコード無し）ではnullを返す", async () => {
    const client = {
      async send() {
        const error = new Error("conditional check failed");
        error.name = "ConditionalCheckFailedException";
        throw error;
      },
    };
    await expect(
      createItemsRepository(client).updateAttributes("missing", { name: "x" })
    ).resolves.toBeNull();
  });

  it("putIfAbsentは既存レコードがある場合に既存を返す", async () => {
    const existing = { campId: "c1", itemId: "i1", packed: true };
    const client = {
      async send(command) {
        if (command.input.ConditionExpression === "attribute_not_exists(campId)") {
          const error = new Error("conditional check failed");
          error.name = "ConditionalCheckFailedException";
          throw error;
        }
        return { Item: existing };
      },
    };
    const result = await createCampItemsRepository(client).putIfAbsent({
      campId: "c1",
      itemId: "i1",
      packed: false,
    });
    expect(result).toEqual(existing);
  });
});
