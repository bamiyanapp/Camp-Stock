import { getDocumentClient } from "./lib/dynamoClient.js";
import { createItemsRepository } from "./repositories/itemsRepository.js";
import { createCampsRepository } from "./repositories/campsRepository.js";
import { createCampItemsRepository } from "./repositories/campItemsRepository.js";
import { createCampMembersRepository } from "./repositories/campMembersRepository.js";
import { createItemsService } from "./services/itemsService.js";
import { createCampsService } from "./services/campsService.js";
import { createCampItemsService } from "./services/campItemsService.js";
import { createCampMembersService } from "./services/campMembersService.js";
import { createCampCreationService } from "./services/campCreationService.js";
import { createRouter } from "./router.js";
import { buildRoutes } from "./routes/index.js";
import { createSessionAuthenticator } from "./lib/sessionToken.js";
import { createAuthService } from "./services/authService.js";
import { createItemsAdminPolicy } from "./services/itemsAuthorization.js";

// セッショントークンの有効期限（30日）。frontend/src/auth/AuthContext.jsxの
// Cookie保持期間（COOKIE_MAX_AGE_SECONDS）と一致させる。
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function toApiResponse({ statusCode, body }) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
    },
    body: body === null || body === undefined ? "" : JSON.stringify(body),
  };
}

// API Gateway（HTTP API, payload format 2.0）からのイベントをルーティングし、
// 各serviceを実行する。DynamoDBクライアント・repository・serviceの組み立てを
// このファイルに閉じ込め、ビジネスロジック側（services/*）はAWS SDKに依存しない。
// CORSはAPI Gateway側のCorsConfiguration（infra/template.yaml）が処理するため、
// レスポンスヘッダーにAccess-Control-Allow-Originは含めない。
export async function handler(event) {
  const method = event.requestContext?.http?.method || event.httpMethod;
  const path = event.rawPath || event.path;

  // ANY /{proxy+}はOPTIONSメソッドにも一致するため、HTTP APIのCorsConfiguration
  // による自動プリフライト応答（Lambda統合を経由しない仕組み）が働かず、
  // プリフライトリクエストがLambdaまで転送されてしまう。router.jsにOPTIONS用の
  // ルートは存在しないため、ここで先に204を返す（CORSヘッダー自体はAPI Gateway側が
  // レスポンスに付与する）。
  if (method === "OPTIONS") {
    return { statusCode: 204, headers: {}, body: "" };
  }

  const documentClient = getDocumentClient();
  const itemsRepository = createItemsRepository(documentClient);
  const campsRepository = createCampsRepository(documentClient);
  const campItemsRepository = createCampItemsRepository(documentClient);
  const campMembersRepository = createCampMembersRepository(documentClient);

  const isItemsAdmin = createItemsAdminPolicy(process.env.ITEMS_ADMIN_USER_IDS);

  const itemsService = createItemsService(itemsRepository, { isItemsAdmin });
  const campsService = createCampsService(campsRepository, campMembersRepository, campItemsRepository);
  const campItemsService = createCampItemsService({
    campsRepository,
    itemsRepository,
    campItemsRepository,
    campMembersRepository,
    isItemsAdmin,
  });
  const campMembersService = createCampMembersService({
    campsRepository,
    campMembersRepository,
    campItemsRepository,
  });
  const campCreationService = createCampCreationService({ campsService, campItemsService });

  const authService = createAuthService({
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    sessionSecret: process.env.SESSION_SECRET,
    sessionMaxAgeSeconds: SESSION_MAX_AGE_SECONDS,
    isItemsAdmin,
  });

  // APIリクエストの認証は自社発行のセッショントークンで行う。Google IDトークン
  // の検証はauthService経由の POST /auth/session（初回ログイン時のみ）に限定する
  // （dev-standards docs/serverless-api-dynamodb-pattern.md「認証パターン」参照）。
  const authenticate = createSessionAuthenticator({
    secret: process.env.SESSION_SECRET,
  });

  const router = createRouter(
    buildRoutes({ itemsService, campsService, campCreationService, campItemsService, campMembersService, authService }),
    { authenticate }
  );

  let body;
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return toApiResponse({
      statusCode: 400,
      body: { message: "invalid JSON body" },
    });
  }

  const result = await router.handleRequest({
    method,
    path,
    headers: event.headers,
    body,
    query: event.queryStringParameters,
  });
  return toApiResponse(result);
}
