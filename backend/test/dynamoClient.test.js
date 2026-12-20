import { afterEach, describe, expect, it, vi } from "vitest";

const from = vi.fn(() => ({ kind: "document-client" }));
const clientCtor = vi.fn();

vi.mock("@aws-sdk/client-dynamodb", () => ({
  DynamoDBClient: class {
    constructor(options) {
      clientCtor(options);
    }
  },
}));
vi.mock("@aws-sdk/lib-dynamodb", () => ({
  DynamoDBDocumentClient: { from },
}));

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  delete process.env.ITEMS_TABLE_NAME;
  delete process.env.CAMPS_TABLE_NAME;
  delete process.env.CAMP_ITEMS_TABLE_NAME;
  delete process.env.CAMP_MEMBERS_TABLE_NAME;
});

describe("dynamoClient", () => {
  it("DocumentClientは一度だけ生成して使い回し、undefinedを落とす設定にする", async () => {
    const { getDocumentClient } = await import("../src/lib/dynamoClient.js");
    const first = getDocumentClient();
    const second = getDocumentClient();
    expect(second).toBe(first);
    expect(clientCtor).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledTimes(1);
    expect(from.mock.calls[0][1]).toEqual({ marshallOptions: { removeUndefinedValues: true } });
  });

  it("テーブル名は環境変数を優先し、未設定なら既定名を使う", async () => {
    process.env.ITEMS_TABLE_NAME = "custom-items";
    const { TABLE_NAMES } = await import("../src/lib/dynamoClient.js");
    expect(TABLE_NAMES).toEqual({
      items: "custom-items",
      camps: "camp-stock-camps",
      campItems: "camp-stock-camp-items",
      campMembers: "camp-stock-camp-members",
    });
  });
});
