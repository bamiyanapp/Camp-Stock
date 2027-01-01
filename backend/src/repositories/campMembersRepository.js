import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { TABLE_NAMES } from "../lib/dynamoClient.js";
import { batchWrite } from "../lib/batchWrite.js";
import { scanAll, queryAll } from "../lib/dynamoPagination.js";

export function createCampMembersRepository(documentClient) {
  const tableName = TABLE_NAMES.campMembers;

  return {
    // キャンプを横断して、本人の参加記録を集める。
    // GSIを追加するまでの間は、全件Scanしてメモリ上で絞り込む（#563）。
    async listByUser(userId) {
      const members = await scanAll(documentClient, ScanCommand, { TableName: tableName });
      return members.filter((member) => member.userId === userId);
    },

    async listByCamp(campId) {
      return queryAll(documentClient, QueryCommand, {
        TableName: tableName,
        KeyConditionExpression: "campId = :campId",
        ExpressionAttributeValues: { ":campId": campId },
      });
    },

    async get(campId, userId) {
      const result = await documentClient.send(
        new GetCommand({ TableName: tableName, Key: { campId, userId } })
      );
      return result.Item || null;
    },

    async put(member) {
      await documentClient.send(
        new PutCommand({ TableName: tableName, Item: member })
      );
      return member;
    },

    // キャンプ削除時に参加者レコードをまとめて消す（issue #574）。
    async deleteMany(keys) {
      await batchWrite(
        documentClient,
        tableName,
        keys.map((key) => ({ DeleteRequest: { Key: key } }))
      );
    },

    async delete(campId, userId) {
      await documentClient.send(
        new DeleteCommand({ TableName: tableName, Key: { campId, userId } })
      );
    },
  };
}
