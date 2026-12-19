import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { AuthContext } from "./authContext.js";
import { useAuth } from "./useAuth.js";

// #662 の品質強化の一環。AuthProvider配下でない場所からuseAuthを呼ぶと
// 認証状態が黙ってnullになり画面側の不具合に気づきにくいため、
// 例外で落とす契約と、配下ではcontextの値をそのまま返すことを固定する。
describe("useAuth", () => {
  it("AuthProviderの配下ではcontextの値をそのまま返す", () => {
    const value = { user: { email: "a@example.com" }, signOut: vi.fn() };
    const wrapper = ({ children }) => (
      <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current).toBe(value);
  });

  it("AuthProviderの配下でなければ例外を投げる", () => {
    // Reactがレンダー中の例外をconsole.errorへ出すため、テスト出力では抑える
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(() => renderHook(() => useAuth())).toThrow(
        "useAuth must be used within AuthProvider"
      );
    } finally {
      spy.mockRestore();
    }
  });
});
