import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { TABLE_NAMES } from "../lib/dynamoClient.js";
import { updateAttributes } from "../lib/updateAttributes.js";
import { scanAll } from "../lib/dynamoPagination.js";

// documentClientを注入する関数ファクトリにすることで、本番はDynamoDBの
// DocumentClient、テストはインメモリのfakeを渡して差し替えられるようにする。
export function createItemsRepository(documentClient) {
  const tableName = TABLE_NAMES.items;

  return {
    // 1MBを超える分も欠落させないよう、LastEvaluatedKeyを辿って全件取る（#563）
    async list() {
      return scanAll(documentClient, ScanCommand, { TableName: tableName });
    },

    // consistentReadは、不在を理由に削除する場合（issue #564）に指定する。
    async get(itemId, { consistentRead = false } = {}) {
      const result = await documentClient.send(
        new GetCommand({
          TableName: tableName,
          Key: { itemId },
          ConsistentRead: consistentRead,
        })
      );
      return result.Item || null;
    },

    async put(item) {
      await documentClient.send(
        new PutCommand({ TableName: tableName, Item: item })
      );
      return item;
    },

    // 属性単位の条件付き更新（issue #573）。対象が無ければnull。
    async updateAttributes(itemId, attributes) {
      return updateAttributes(documentClient, {
        tableName,
        key: { itemId },
        keyAttribute: "itemId",
        attributes,
      });
    },

    async delete(itemId) {
      await documentClient.send(
        new DeleteCommand({ TableName: tableName, Key: { itemId } })
      );
    },
  };
}
