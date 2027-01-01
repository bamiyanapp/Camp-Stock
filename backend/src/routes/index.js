import { UnauthorizedError, ValidationError } from "../lib/errors.js";
import { buildClientErrorLogPayload } from "../clientErrorReporting.js"; // symlink先
import { requireString, requireBoolean } from "../lib/validation.js";

export function buildRoutes({
  itemsService,
  campsService,
  campCreationService,
  campItemsService,
  campMembersService,
  authService,
}) {
  return [
    {
      // Google IDトークンをセッショントークンへ交換する。呼び出し時点では
      // まだセッショントークンを持たないため認証をスキップし（skipAuth）、
      // Google IDトークン自体をここで検証する（authService.js参照）。
      method: "POST",
      path: "/auth/session",
      skipAuth: true,
      handler: async ({ headers }) => {
        const authHeader = headers?.authorization || headers?.Authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          throw new UnauthorizedError("認証情報がありません");
        }
        const googleIdToken = authHeader.slice("Bearer ".length);
        const { sessionToken, user } =
          await authService.issueSessionFromGoogleIdToken(googleIdToken);
        return { statusCode: 200, body: { sessionToken, user } };
      },
    },

    {
      // ErrorBoundary（frontend/src/components/ErrorBoundary.jsx）が捕捉した
      // フロントエンドの未捕捉例外を受け取り、CloudWatch Logs（console.error）へ
      // 残す。認証前の画面（LoginPage等）で発生する例外も報告できるように
      // skipAuthとする（dev-standards docs/client-error-reporting-pattern.md参照）。
      method: "POST",
      path: "/report-client-error",
      skipAuth: true,
      handler: async ({ body }) => {
        const payload = buildClientErrorLogPayload(body);
        if (!payload) {
          throw new ValidationError("Invalid input");
        }
        console.error("[ClientError]", payload);
        return { statusCode: 200, body: { message: "Error reported successfully" } };
      },
    },

    {
      method: "GET",
      path: "/items",
      handler: async () => ({ statusCode: 200, body: await itemsService.list() }),
    },
    {
      method: "POST",
      path: "/items",
      handler: async ({ body, user }) => ({
        statusCode: 201,
        body: await itemsService.create(body, user?.userId),
      }),
    },
    {
      method: "PUT",
      path: "/items/{itemId}",
      handler: async ({ params, body, user }) => ({
        statusCode: 200,
        body: await itemsService.update(params.itemId, body, user?.userId),
      }),
    },
    {
      method: "DELETE",
      path: "/items/{itemId}",
      handler: async ({ params, user }) => {
        await itemsService.remove(params.itemId, user?.userId);
        return { statusCode: 204, body: null };
      },
    },

    {
      method: "GET",
      path: "/camps",
      handler: async ({ user }) => ({
        statusCode: 200,
        body: await campsService.list(user?.userId),
      }),
    },
    {
      method: "POST",
      path: "/camps",
      handler: async ({ body, user }) => {
        // 作成＋seed＋失敗時の補償はcampCreationServiceに閉じる（issue #574）。
        const camp = await campCreationService.create(body, user?.userId, {
          name: user?.name,
          email: user?.email,
          picture: user?.picture,
        });
        return { statusCode: 201, body: camp };
      },
    },
    {
      method: "POST",
      path: "/camps/join",
      handler: async ({ body, user }) => ({
        statusCode: 200,
        body: await campMembersService.join(
          requireString(body.inviteToken, "inviteToken"),
          user
        ),
      }),
    },
    {
      method: "GET",
      path: "/camps/{campId}",
      handler: async ({ params, user }) => ({
        statusCode: 200,
        body: await campsService.get(params.campId, user?.userId),
      }),
    },
    {
      method: "PUT",
      path: "/camps/{campId}",
      handler: async ({ params, body, user }) => ({
        statusCode: 200,
        body: await campsService.update(params.campId, body, user?.userId),
      }),
    },
    {
      method: "DELETE",
      path: "/camps/{campId}",
      handler: async ({ params, user }) => {
        await campsService.remove(params.campId, user?.userId);
        return { statusCode: 204, body: null };
      },
    },
    {
      method: "GET",
      path: "/camps/{campId}/members",
      handler: async ({ params, user }) => ({
        statusCode: 200,
        body: await campMembersService.listMembers(params.campId, user?.userId),
      }),
    },
    {
      // 退出（本人）・除外（所有者）。issue #575。
      method: "DELETE",
      path: "/camps/{campId}/members/{userId}",
      handler: async ({ params, user }) => {
        await campMembersService.removeMember(params.campId, params.userId, user?.userId);
        return { statusCode: 204, body: null };
      },
    },
    {
      method: "POST",
      path: "/camps/{campId}/invite-token",
      handler: async ({ params, user }) => ({
        statusCode: 200,
        body: await campMembersService.regenerateInviteToken(params.campId, user?.userId),
      }),
    },

    {
      method: "GET",
      path: "/camps/{campId}/items",
      handler: async ({ params, user }) => ({
        statusCode: 200,
        body: await campItemsService.listForCamp(params.campId, user?.userId),
      }),
    },
    {
      method: "PUT",
      path: "/camps/{campId}/items/{itemId}",
      handler: async ({ params, body, user }) => {
        // used・packed・assignedUserIdのちょうど1つだけを受け付ける。
        // 空のボディや型違いを「積み込み解除」として成功させない（issue #577）。
        const specified = ["used", "packed", "assignedUserId"].filter(
          (field) => field in body
        );
        if (specified.length !== 1) {
          throw new ValidationError(
            "exactly one of used, packed, assignedUserId must be specified"
          );
        }
        if (specified[0] === "used") {
          const result = await campItemsService.setUsed(
            params.campId,
            params.itemId,
            requireBoolean(body.used, "used"),
            user?.userId
          );
          return { statusCode: 200, body: result };
        }
        if (specified[0] === "assignedUserId") {
          if (body.assignedUserId !== null && typeof body.assignedUserId !== "string") {
            throw new ValidationError("assignedUserId must be a string or null");
          }
          const result = await campItemsService.setAssignee(
            params.campId,
            params.itemId,
            body.assignedUserId,
            user?.userId
          );
          return { statusCode: 200, body: result };
        }
        const result = await campItemsService.setPacked(
          params.campId,
          params.itemId,
          requireBoolean(body.packed, "packed"),
          user?.userId
        );
        return { statusCode: 200, body: result };
      },
    },
    {
      method: "DELETE",
      path: "/camps/{campId}/items/{itemId}",
      handler: async ({ params, user }) => {
        await campItemsService.setUsed(params.campId, params.itemId, false, user?.userId);
        return { statusCode: 204, body: null };
      },
    },
  ];
}
