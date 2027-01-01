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

describe("itemsRepository.get の読み取り整合性（issue #564）", () => {
  it("consistentReadを指定したときだけ強い整合性で読む", async () => {
    const sent = [];
    const client = {
      async send(command) {
        sent.push(command.input);
        return {};
      },
    };
    const repo = createItemsRepository(client);
    await repo.get("i1");
    await repo.get("i1", { consistentRead: true });
    expect(sent[0].ConsistentRead).toBe(false);
    expect(sent[1].ConsistentRead).toBe(true);
  });
});

// DynamoDBは1回の応答を1MBで打ち切るため、LastEvaluatedKeyを辿らないと
// 一覧が黙って欠落する（issue #563）。全リポジトリの一覧取得が
// ページングすることを、fakeのdocumentClientで検証する。
describe("repositories 一覧取得のページング（issue #563）", () => {
  function pagingClient(pages) {
    const sent = [];
    let index = 0;
    return {
      sent,
      async send(command) {
        sent.push(command.input);
        const page = pages[index];
        index += 1;
        return page;
      },
    };
  }

  const loadCamps = async (client) => {
    const { createCampsRepository } = await import(
      "../src/repositories/campsRepository.js"
    );
    return createCampsRepository(client);
  };

  const campPages = () => [
    {
      Items: [{ campId: "c1", ownerUserId: "u1", inviteToken: "t1" }],
      LastEvaluatedKey: { campId: "c1" },
    },
    {
      Items: [
        { campId: "c2", ownerUserId: "u2", inviteToken: "t2" },
        { campId: "c3", ownerUserId: "u1" },
      ],
    },
  ];

  it("campsRepository.listByOwnerは全ページから所有者のキャンプだけを返す", async () => {
    const client = pagingClient(campPages());
    const result = await (await loadCamps(client)).listByOwner("u1");
    expect(result.map((c) => c.campId)).toEqual(["c1", "c3"]);
    expect(client.sent[0].ExclusiveStartKey).toBeUndefined();
    expect(client.sent[1].ExclusiveStartKey).toEqual({ campId: "c1" });
  });

  it("campsRepository.findByInviteTokenは2ページ目のキャンプも見つける", async () => {
    const client = pagingClient(campPages());
    const camp = await (await loadCamps(client)).findByInviteToken("t2");
    expect(camp.campId).toBe("c2");
  });

  it("campsRepository.findByInviteTokenは該当が無ければnullを返す", async () => {
    const client = pagingClient(campPages());
    await expect((await loadCamps(client)).findByInviteToken("none")).resolves.toBeNull();
  });

  it("campsRepository.findByInviteTokenは空のトークンでトークン未発行のキャンプを返さない", async () => {
    const client = pagingClient(campPages());
    await expect((await loadCamps(client)).findByInviteToken(undefined)).resolves.toBeNull();
    expect(client.sent).toHaveLength(0);
  });

  it("campsRepository.getManyは全ページから指定したキャンプだけを返す", async () => {
    const client = pagingClient(campPages());
    const result = await (await loadCamps(client)).getMany(["c3", "c1", "missing"]);
    expect(result.map((c) => c.campId)).toEqual(["c1", "c3"]);
  });

  it("campsRepository.getManyは空の指定ならDynamoDBを読まない", async () => {
    const client = pagingClient(campPages());
    await expect((await loadCamps(client)).getMany([])).resolves.toEqual([]);
    expect(client.sent).toHaveLength(0);
  });

  it("itemsRepository.listは空ページを挟んでも最後まで辿る", async () => {
    const client = pagingClient([
      { Items: [], LastEvaluatedKey: { itemId: "i0" } },
      { Items: [{ itemId: "i1" }] },
    ]);
    const result = await createItemsRepository(client).list();
    expect(result.map((i) => i.itemId)).toEqual(["i1"]);
    expect(client.sent).toHaveLength(2);
  });

  it("campItemsRepository.listByCampはQueryのページングで全件返す", async () => {
    const client = pagingClient([
      {
        Items: [{ campId: "c1", itemId: "i1" }],
        LastEvaluatedKey: { campId: "c1", itemId: "i1" },
      },
      { Items: [{ campId: "c1", itemId: "i2" }] },
    ]);
    const result = await createCampItemsRepository(client).listByCamp("c1");
    expect(result.map((i) => i.itemId)).toEqual(["i1", "i2"]);
    expect(client.sent[1].KeyConditionExpression).toBe("campId = :campId");
    expect(client.sent[1].ExclusiveStartKey).toEqual({
      campId: "c1",
      itemId: "i1",
    });
  });

  it("campMembersRepository.listByUserとlistByCampはページングで全件返す", async () => {
    const { createCampMembersRepository } = await import(
      "../src/repositories/campMembersRepository.js"
    );
    const scanClient = pagingClient([
      { Items: [{ campId: "c1", userId: "u1" }], LastEvaluatedKey: { campId: "c1", userId: "u1" } },
      { Items: [{ campId: "c2", userId: "u2" }, { campId: "c3", userId: "u1" }] },
    ]);
    const memberships = await createCampMembersRepository(scanClient).listByUser("u1");
    expect(memberships.map((m) => m.campId)).toEqual(["c1", "c3"]);

    const queryClient = pagingClient([
      { Items: [{ campId: "c1", userId: "u1" }], LastEvaluatedKey: { campId: "c1", userId: "u1" } },
      { Items: [{ campId: "c1", userId: "u2" }] },
    ]);
    const byCamp = await createCampMembersRepository(queryClient).listByCamp("c1");
    expect(byCamp.map((m) => m.userId)).toEqual(["u1", "u2"]);
  });

  it("上限を超えたら黙って打ち切らず例外を投げる", async () => {
    const { scanAll } = await import("../src/lib/dynamoPagination.js");
    const { ScanCommand } = await import("@aws-sdk/lib-dynamodb");
    const client = pagingClient([
      { Items: [{ campId: "c1" }, { campId: "c2" }], LastEvaluatedKey: { campId: "c2" } },
    ]);
    await expect(
      scanAll(client, ScanCommand, { TableName: "t" }, { maxItems: 1 })
    ).rejects.toThrow(/上限/);
  });
});
