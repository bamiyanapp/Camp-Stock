"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { STEPS, runSteps } = require("./preflight.js");

test("backend・frontendのlint・テスト・buildを順に含む（E2Eは含めない）", () => {
  const labels = STEPS.map(([label]) => label).join("\n");
  for (const word of ["backendのlint", "backendのテスト", "frontendのlint", "frontendのテスト", "frontendのbuild", "バンドルサイズ検査"]) {
    assert.match(labels, new RegExp(word));
  }
  assert.ok(STEPS.every(([, , args]) => !args.join(" ").includes("e2e")));
});

test("失敗した検査で止まり、後続を実行しない", () => {
  const ran = [];
  const run = (command, args) => {
    ran.push(args.join(" "));
    if (ran.length === 2) throw new Error("boom");
  };
  assert.throws(() => runSteps(STEPS, run), /boom/);
  assert.equal(ran.length, 2);
});
