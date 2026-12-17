"use strict";

// push前に、CIで落ちやすい検査をローカルでまとめて実行する（#662観点13）。
// 使い方: npm run preflight
// 前提: backend・frontendで npm ci 済みであること。
// E2EテストはPlaywrightのブラウザが要るため含めない。
// そちらは README「E2Eテスト」の手順で別に実行する。

const { execFileSync } = require("node:child_process");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

// [表示名, コマンド, 引数, 実行ディレクトリ（ルートからの相対）]
const STEPS = [
  ["preflight自身のテスト", "node", ["--test", "scripts/preflight.test.js", "scripts/check-bundle-size.test.js"], "."],
  ["backendのlint", "npm", ["run", "lint"], "backend"],
  ["backendのテスト", "npm", ["test"], "backend"],
  ["frontendのlint", "npm", ["run", "lint"], "frontend"],
  ["frontendのテスト", "npm", ["test"], "frontend"],
  ["frontendのbuild", "npm", ["run", "build"], "frontend"],
  ["バンドルサイズ検査", "node", ["scripts/check-bundle-size.js"], "."],
];

function runSteps(steps, run = execFileSync) {
  for (const [label, command, args, cwd] of steps) {
    console.log(`\n== ${label}`);
    run(command, args, { cwd: path.join(ROOT, cwd), stdio: "inherit" });
  }
}

if (require.main === module) {
  try {
    runSteps(STEPS);
    console.log("\nすべての検査が成功しました。");
  } catch {
    console.error("\n検査に失敗しました。上の出力を確認してください（依存が無い場合は各ディレクトリで npm ci）。");
    process.exit(1);
  }
}

module.exports = { STEPS, runSteps };
