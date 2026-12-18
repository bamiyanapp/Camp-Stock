import { describe, it, expect } from "vitest";
import {
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
} from "../src/lib/errors.js";

// エラー応答のstatusCode・codeはfrontendの表示分岐（issue #576）が依存するため、
// クラスごとの対応を固定する。
describe("errors", () => {
  it("各エラーが対応するstatusCode・code・name・messageを持つ", () => {
    const cases = [
      [new ValidationError("入力が不正です"), "ValidationError", 400, "VALIDATION", "入力が不正です"],
      [new NotFoundError("見つかりません"), "NotFoundError", 404, "NOT_FOUND", "見つかりません"],
      [new UnauthorizedError("ログインが必要です"), "UnauthorizedError", 401, "UNAUTHORIZED", "ログインが必要です"],
      [new ForbiddenError("権限がありません"), "ForbiddenError", 403, "FORBIDDEN", "権限がありません"],
    ];
    for (const [error, name, statusCode, code, message] of cases) {
      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe(name);
      expect(error.statusCode).toBe(statusCode);
      expect(error.code).toBe(code);
      expect(error.message).toBe(message);
    }
  });

  it("NotFoundErrorはcodeを個別指定できる", () => {
    expect(new NotFoundError("キャンプがありません", "CAMP_NOT_FOUND").code).toBe("CAMP_NOT_FOUND");
  });
});
