import { BatchWriteCommand } from "@aws-sdk/lib-dynamodb";

// DynamoDBのBatchWriteItemは1回に25件までしか受け付けない（issue #574）。
// 25件ずつに分割し、UnprocessedItemsが返った分は待ち時間を倍にしながら
// 最大5回まで再試行する。尽きたら例外を投げ、呼び出し側に失敗を伝える
// （一部だけ書けた状態を成功として返さない）。
const BATCH_SIZE = 25;
const MAX_ATTEMPTS = 5;
const INITIAL_DELAY_MS = 100;

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function batchWrite(documentClient, tableName, requests, { sleep = defaultSleep } = {}) {
  for (let start = 0; start < requests.length; start += BATCH_SIZE) {
    let pending = requests.slice(start, start + BATCH_SIZE);
    let delayMs = INITIAL_DELAY_MS;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS && pending.length > 0; attempt += 1) {
      const result = await documentClient.send(
        new BatchWriteCommand({ RequestItems: { [tableName]: pending } })
      );
      pending = result.UnprocessedItems?.[tableName] || [];
      if (pending.length > 0 && attempt < MAX_ATTEMPTS) {
        await sleep(delayMs);
        delayMs *= 2;
      }
    }
    if (pending.length > 0) {
      throw new Error(
        `batch write did not complete after ${MAX_ATTEMPTS} attempts: ${tableName} (${pending.length} items left)`
      );
    }
  }
}
