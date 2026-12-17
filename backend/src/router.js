import { requireObject } from "./lib/validation.js";

function matchPath(pattern, path) {
  const patternSegments = pattern.split("/").filter(Boolean);
  const pathSegments = path.split("/").filter(Boolean);
  if (patternSegments.length !== pathSegments.length) {
    return null;
  }
  const params = {};
  for (let i = 0; i < patternSegments.length; i++) {
    const patternSegment = patternSegments[i];
    const pathSegment = pathSegments[i];
    if (patternSegment.startsWith("{") && patternSegment.endsWith("}")) {
      params[patternSegment.slice(1, -1)] = decodeURIComponent(pathSegment);
    } else if (patternSegment !== pathSegment) {
      return null;
    }
  }
  return params;
}

// 想定外の例外（5xx）は内部情報（テーブル名・ARN等）を含み得るため、本文へは
// 固定文言だけを返し、詳細はログにのみ残す（issue #571）。Lambda自体は正常終了
// するため、検知はAPI Gatewayの5xxアラーム側で行う。4xxは利用者起因のため
// 元のmessageを返し、ログへは出さない。
function errorResponse(error, method, path) {
  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) {
    console.error("[UnhandledError]", { method, path, error });
    return { statusCode, body: { message: "Internal Server Error", code: "INTERNAL" } };
  }
  const fallbackCodes = { 400: "VALIDATION", 401: "UNAUTHORIZED", 403: "FORBIDDEN", 404: "NOT_FOUND" };
  return {
    statusCode,
    body: { message: error.message, code: error.code || fallbackCodes[statusCode] || "INTERNAL" },
  };
}

// routes: [{ method: "GET", path: "/camps/{campId}", skipAuth: false, handler: async ({ params, body, query, user, headers }) => ({ statusCode, body }) }]
// serviceが投げるエラー（ValidationError/NotFoundError/UnauthorizedError/ForbiddenError、いずれも
// statusCodeを持つ）をここでHTTPレスポンスへ変換する。想定外のエラーは500として扱う。
// authenticateを渡すと、マッチしたルートのハンドラを呼び出す前に必ず認証を行い、
// 失敗時はハンドラを実行せず401を返す（認証をルーティングより手前で一元化する）。
// route.skipAuth: trueのルートは認証を経由せずハンドラを直接呼ぶ（セッション
// トークン発行エンドポイント等、呼び出し側がまだセッショントークンを持たない場合用）。
export function createRouter(routes, { authenticate } = {}) {
  return {
    async handleRequest({ method, path, headers, body, query }) {
      for (const route of routes) {
        if (route.method !== method) {
          continue;
        }
        const params = matchPath(route.path, path);
        if (params) {
          try {
            // ボディがオブジェクトでない（null・配列・文字列等）場合は、
            // ハンドラ内の参照で500にならないよう入口で400にする（issue #577）。
            // ボディ無し（undefined）は空オブジェクトとして扱う。
            const requestBody = body === undefined ? {} : requireObject(body);
            const user =
              !route.skipAuth && authenticate ? await authenticate(headers || {}) : null;
            return await route.handler({ params, body: requestBody, query: query || {}, user, headers: headers || {} });
          } catch (error) {
            return errorResponse(error, method, path);
          }
        }
      }
      return { statusCode: 404, body: { message: `Not Found: ${method} ${path}`, code: "NOT_FOUND" } };
    },
  };
}
