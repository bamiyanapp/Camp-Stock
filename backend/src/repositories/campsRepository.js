import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { TABLE_NAMES } from "../lib/dynamoClient.js";
import { scanAll } from "../lib/dynamoPagination.js";

export function createCampsRepository(documentClient) {
  const tableName = TABLE_NAMES.camps;
  // GSIを追加するまでの間は、全件Scanしてメモリ上で絞り込む（#563）。
  // 1MBを超える分も欠落させないよう、LastEvaluatedKeyを辿って全件取る。
  const scanCamps = () => scanAll(documentClient, ScanCommand, { TableName: tableName });

  return {
    async listByOwner(ownerUserId) {
      const camps = await scanCamps();
      return camps.filter((camp) => camp.ownerUserId === ownerUserId);
    },

    async findByInviteToken(inviteToken) {
      // 空の値は、inviteToken未発行の旧キャンプに一致してしまうため弾く
      if (!inviteToken) return null;
      const camps = await scanCamps();
      return camps.find((camp) => camp.inviteToken === inviteToken) || null;
    },

    async getMany(campIds) {
      if (campIds.length === 0) return [];
      const wanted = new Set(campIds);
      const camps = await scanCamps();
      return camps.filter((camp) => wanted.has(camp.campId));
    },

    async get(campId) {
      const result = await documentClient.send(
        new GetCommand({ TableName: tableName, Key: { campId } })
      );
      return result.Item || null;
    },

    async put(camp) {
      await documentClient.send(
        new PutCommand({ TableName: tableName, Item: camp })
      );
      return camp;
    },

    async delete(campId) {
      await documentClient.send(
        new DeleteCommand({ TableName: tableName, Key: { campId } })
      );
    },
  };
}
