import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// #662: Service Worker設定はdev-standards共有sw.jsがimportScriptsで読み込む
// 静的ファイル。APIレスポンス（キャンプ・持ち物の状態）をキャッシュ対象に
// 含めないことと、先読みがルートのみであることを固定する。
const code = readFileSync(join(__dirname, "..", "public", "sw-config.js"), "utf-8");

describe("sw-config", () => {
  it("self.SW_CONFIGへキャッシュ版数を設定する", () => {
    expect(code).toMatch(/self\.SW_CONFIG\s*=/);
    expect(code).toMatch(/cacheVersion:\s*"[^"]+"/);
  });

  it("先読みはルートのみ（SPAフォールバック前提）", () => {
    expect(code).toMatch(/precacheUrls:\s*\["\/"\]/);
  });

  it("APIホストはキャッシュ対象に含めない", () => {
    expect(code).toMatch(/apiHostnames:\s*\[\]/);
  });
});
