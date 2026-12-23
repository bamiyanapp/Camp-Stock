import { describe, it, expect } from "vitest";
import { toUserMessage } from "./errorMessages.js";

describe("toUserMessage", () => {
  it.each([
    ["VALIDATION", "入力内容を確認してください。"],
    ["UNAUTHORIZED", "ログインが必要です。"],
    ["FORBIDDEN", "この操作を行う権限がありません。"],
    ["NOT_FOUND", "対象が見つかりません。削除された可能性があります。"],
    ["INVITE_NOT_FOUND", "この招待リンクは無効です。新しいリンクを送ってもらってください。"],
    ["NETWORK", "通信できませんでした。電波の状況を確認して再度お試しください。"],
    ["INTERNAL", "エラーが発生しました。時間をおいて再度お試しください。"],
    ["UNKNOWN", "エラーが発生しました。時間をおいて再度お試しください。"],
  ])("code %s を日本語文言へ変換する", (code, expected) => {
    expect(toUserMessage({ code })).toBe(expected);
  });

  it.each(["constructor", "toString", "__proto__", "hasOwnProperty"])(
    "継承プロパティ名のcode %s でも既定文言を返す",
    (code) => {
      expect(toUserMessage({ code })).toBe("エラーが発生しました。時間をおいて再度お試しください。");
    },
  );

  it("codeの無いエラーでも内部messageを出さない", () => {
    expect(toUserMessage(new Error("camp not found: secret-id"))).not.toContain("secret-id");
  });
});
