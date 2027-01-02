import { describe, it, expect, vi, afterEach } from "vitest";
import { handler } from "../src/handler.js";
import { signSessionToken } from "../src/lib/sessionToken.js";
import { getDocumentClient } from "../src/lib/dynamoClient.js";

vi.mock("../src/lib/dynamoClient.js", async (importOriginal) => ({
  ...(await importOriginal()),
  getDocumentClient: vi.fn(),
}));

function authorizedEvent(method, path, body) {
  const token = signSessionToken({ userId: "guest-1" }, { secret: "test-secret", expiresInSeconds: 60 });
  return {
    requestContext: { http: { method } },
    rawPath: path,
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  };
}

describe("handler", () => {
  it("OPTIONSリクエストにはrouterを経由せず204を返す（プリフライト対応）", async () => {
    const result = await handler({
      requestContext: { http: { method: "OPTIONS" } },
      rawPath: "/camps",
    });
    expect(result.statusCode).toBe(204);
  });

  it("存在しないパスへのGETは404を返す", async () => {
    const result = await handler({
      requestContext: { http: { method: "GET" } },
      rawPath: "/unknown",
    });
    expect(result.statusCode).toBe(404);
  });

  it("不正なJSONボディは400を返す", async () => {
    const result = await handler({
      requestContext: { http: { method: "POST" } },
      rawPath: "/camps",
      body: "not-json",
    });
    expect(result.statusCode).toBe(400);
  });

  describe("ITEMS_ADMIN_USER_IDSの反映（issue #572）", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("非管理者のPOST /itemsは403になる", async () => {
      vi.stubEnv("SESSION_SECRET", "test-secret");
      vi.stubEnv("ITEMS_ADMIN_USER_IDS", "admin-1");

      const result = await handler(
        authorizedEvent("POST", "/items", { name: "テント", category: "住", vehicleType: "car" })
      );
      expect(result.statusCode).toBe(403);
    });

    it("非管理者の「今回使う」の切り替えは、持ち物マスタを更新しない", async () => {
      vi.stubEnv("SESSION_SECRET", "test-secret");
      vi.stubEnv("ITEMS_ADMIN_USER_IDS", "admin-1");
      const send = vi.fn(async (command) => {
        if (command.constructor.name !== "GetCommand") return {};
        return command.input.Key.itemId
          ? { Item: { itemId: "item-1", vehicleType: "car" } }
          : { Item: { campId: "camp-1", vehicleType: "car", ownerUserId: "guest-1" } };
      });
      getDocumentClient.mockReturnValue({ send });

      const result = await handler(authorizedEvent("PUT", "/camps/camp-1/items/item-1", { used: true }));

      expect(result.statusCode).toBe(200);
      const commands = send.mock.calls.map(([command]) => command.constructor.name);
      expect(commands).toContain("PutCommand");
      expect(commands).not.toContain("UpdateCommand");
    });
  });
});
