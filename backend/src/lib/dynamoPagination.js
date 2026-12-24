// ScanCommand・QueryCommandの結果を、LastEvaluatedKeyが無くなるまで
// 繰り返して取得する（issue #563）。DynamoDBは1回の応答を1MBで打ち切るため、
// LastEvaluatedKeyを見ないと一覧が黙って欠落する（単なる遅さではなく、
// データが無いように見える不具合になる）。
//
// dev-standardsのshared/lambda/dynamoPagination.jsと同型の処理だが、
// symlinkの追加は別途の追随作業になるため、ここではESMのローカル実装として
// 持つ。共有版へ寄せる場合は、このファイルをsymlinkへ置き換える。
//
// maxItems: 取得件数の上限。超えたら黙って打ち切らず例外を投げる
// （欠落した一覧を正常として返さないため）。
const DEFAULT_MAX_ITEMS = 10000;

async function collectAll(documentClient, Command, params, maxItems) {
  // NaN・0以下だと上限比較が常にfalseになり、際限なく取得してしまう
  if (!Number.isInteger(maxItems) || maxItems < 1) {
    throw new RangeError(`maxItemsは1以上の整数である必要があります: ${maxItems}`);
  }
  const all = [];
  let startKey;
  do {
    const input = startKey ? { ...params, ExclusiveStartKey: startKey } : { ...params };
    const result = await documentClient.send(new Command(input));
    all.push(...(result.Items || []));
    if (all.length > maxItems) {
      throw new Error(`DynamoDBの取得件数が上限（${maxItems}件）を超えました`);
    }
    startKey = result.LastEvaluatedKey;
  } while (startKey);
  return all;
}

export function scanAll(documentClient, ScanCommand, params, { maxItems = DEFAULT_MAX_ITEMS } = {}) {
  return collectAll(documentClient, ScanCommand, params, maxItems);
}

export function queryAll(documentClient, QueryCommand, params, { maxItems = DEFAULT_MAX_ITEMS } = {}) {
  return collectAll(documentClient, QueryCommand, params, maxItems);
}
