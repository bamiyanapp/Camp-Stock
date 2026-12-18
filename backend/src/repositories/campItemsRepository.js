import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { TABLE_NAMES } from "../lib/dynamoClient.js";
import { updateAttributes } from "../lib/updateAttributes.js";
import { batchWrite } from "../lib/batchWrite.js";

export function createCampItemsRepository(documentClient) {
  const tableName = TABLE_NAMES.campItems;

  return {
    async listByCamp(campId) {
      const result = await documentClient.send(
        new QueryCommand({
          TableName: tableName,
          KeyConditionExpression: "campId = :campId",
          ExpressionAttributeValues: { ":campId": campId },
        })
      );
      return result.Items || [];
    },

    async get(campId, itemId) {
      const result = await documentClient.send(
        new GetCommand({ TableName: tableName, Key: { campId, itemId } })
      );
      return result.Item || null;
    },

    async put(campItem) {
      await documentClient.send(
        new PutCommand({ TableName: tableName, Item: campItem })
      );
      return campItem;
    },

    // 属性単位の条件付き更新（issue #573）。対象が無ければnull。
    async updateAttributes(campId, itemId, attributes) {
      return updateAttributes(documentClient, {
        tableName,
        key: { campId, itemId },
        keyAttribute: "campId",
        attributes,
      });
    },

    // 既に存在する場合は何もせず既存を維持する（setUsed(true)の二重実行で
    // packed・担当者が初期化されないようにする、issue #573）。
    async putIfAbsent(campItem) {
      try {
        await documentClient.send(
          new PutCommand({
            TableName: tableName,
            Item: campItem,
            ConditionExpression: "attribute_not_exists(campId)",
          })
        );
        return campItem;
      } catch (error) {
        if (error?.name === "ConditionalCheckFailedException") {
          return this.get(campItem.campId, campItem.itemId);
        }
        throw error;
      }
    },

    // キャンプ作成時の初期化（seed）用の一括書き込み（issue #574）。
    async putMany(campItems) {
      await batchWrite(
        documentClient,
        tableName,
        campItems.map((campItem) => ({ PutRequest: { Item: campItem } }))
      );
      return campItems;
    },

    // キャンプ削除時に子レコードをまとめて消す（issue #574）。
    async deleteMany(keys) {
      await batchWrite(
        documentClient,
        tableName,
        keys.map((key) => ({ DeleteRequest: { Key: key } }))
      );
    },

    async delete(campId, itemId) {
      await documentClient.send(
        new DeleteCommand({ TableName: tableName, Key: { campId, itemId } })
      );
    },
  };
}
