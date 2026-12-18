import { UpdateCommand } from "@aws-sdk/lib-dynamodb";

// 属性単位の更新（issue #573）。レコード全体の読み書き（get→put）は、
// 同時に行われた別の属性の更新を古い値で上書きして消すため使わない。
// 変更する属性だけをSETし、対象レコードが無ければnullを返す
// （削除済みレコードをputで復活させない）。属性名はDynamoDBの予約語と
// 衝突し得るため、必ずExpressionAttributeNames（#name形式）を使う。
export async function updateAttributes(documentClient, { tableName, key, keyAttribute, attributes }) {
  const entries = Object.entries({ ...attributes, updatedAt: new Date().toISOString() });
  const names = {};
  const values = {};
  const assignments = entries.map(([name, value], index) => {
    names[`#attr${index}`] = name;
    values[`:value${index}`] = value;
    return `#attr${index} = :value${index}`;
  });
  try {
    const result = await documentClient.send(
      new UpdateCommand({
        TableName: tableName,
        Key: key,
        UpdateExpression: `SET ${assignments.join(", ")}`,
        ConditionExpression: `attribute_exists(${keyAttribute})`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: "ALL_NEW",
      })
    );
    return result.Attributes || null;
  } catch (error) {
    if (error?.name === "ConditionalCheckFailedException") {
      return null;
    }
    throw error;
  }
}
