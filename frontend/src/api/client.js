const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// パスへ埋め込むIDは符号化する（removeCampMemberのuserIdだけ符号化済みだったのを
// 全パラメータへ揃える。IDに「/」や「?」が混ざっても経路が変わらないようにする）
const seg = (value) => encodeURIComponent(value);

// issue #576: 機械可読なcodeとstatusを保持し、表示文言はerrorMessages.jsで決める。
export class ApiError extends Error {
  constructor(message, { code, status } = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

async function fetchOrNetworkError(url, options) {
  try {
    return await fetch(url, options);
  } catch (error) {
    throw new ApiError(error.message, { code: "NETWORK", status: 0 });
  }
}

// api/client.jsはReactに依存しないプレーンなモジュールのため、AuthContextから
// ログイン状態（セッショントークン）をモジュール変数として同期させる方式にする。
let authToken = null;
let onUnauthorized = null;

export function setAuthToken(token) {
  authToken = token;
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Google IDトークンをバックエンド自社発行のセッショントークンへ交換する。
// この時点ではまだ保存済みのセッショントークンが無いため、request()ヘルパー
// （保存済みauthTokenをAuthorizationへ自動付与する）は使わず、Google ID
// トークン自体をBearerとして直接送る専用の呼び出しにする。
export async function exchangeGoogleIdTokenForSession(googleIdToken) {
  const response = await fetchOrNetworkError(`${BASE_URL}/auth/session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${googleIdToken}`,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message || `ログインに失敗しました: ${response.status}`, { code: body.code, status: response.status });
  }
  return response.json();
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  const response = await fetchOrNetworkError(`${BASE_URL}${path}`, { ...options, headers });
  if (response.status === 401) {
    const body = await response.json().catch(() => ({}));
    onUnauthorized?.(body.message || "認証情報が無効です");
    throw new ApiError("ログインが必要です", { code: body.code || "UNAUTHORIZED", status: 401 });
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message || `リクエストに失敗しました: ${response.status}`, { code: body.code, status: response.status });
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const api = {
  listItems: () => request("/items"),
  createItem: (item) => request("/items", { method: "POST", body: JSON.stringify(item) }),
  updateItem: (itemId, item) =>
    request(`/items/${seg(itemId)}`, { method: "PUT", body: JSON.stringify(item) }),
  deleteItem: (itemId) => request(`/items/${seg(itemId)}`, { method: "DELETE" }),

  listCamps: () => request("/camps"),
  createCamp: (camp) => request("/camps", { method: "POST", body: JSON.stringify(camp) }),
  getCamp: (campId) => request(`/camps/${seg(campId)}`),
  updateCamp: (campId, camp) =>
    request(`/camps/${seg(campId)}`, { method: "PUT", body: JSON.stringify(camp) }),
  deleteCamp: (campId) => request(`/camps/${seg(campId)}`, { method: "DELETE" }),

  listCampMembers: (campId) => request(`/camps/${seg(campId)}/members`),
  removeCampMember: (campId, userId) =>
    request(`/camps/${seg(campId)}/members/${seg(userId)}`, { method: "DELETE" }),
  regenerateCampInviteToken: (campId) =>
    request(`/camps/${seg(campId)}/invite-token`, { method: "POST" }),
  joinCamp: (inviteToken) =>
    request("/camps/join", { method: "POST", body: JSON.stringify({ inviteToken }) }),

  listCampItems: (campId) => request(`/camps/${seg(campId)}/items`),
  setCampItemUsed: (campId, itemId, used) =>
    request(`/camps/${seg(campId)}/items/${seg(itemId)}`, {
      method: "PUT",
      body: JSON.stringify({ used }),
    }),
  setCampItemPacked: (campId, itemId, packed) =>
    request(`/camps/${seg(campId)}/items/${seg(itemId)}`, {
      method: "PUT",
      body: JSON.stringify({ packed }),
    }),
  setCampItemAssignee: (campId, itemId, assignedUserId) =>
    request(`/camps/${seg(campId)}/items/${seg(itemId)}`, {
      method: "PUT",
      body: JSON.stringify({ assignedUserId }),
    }),
};
