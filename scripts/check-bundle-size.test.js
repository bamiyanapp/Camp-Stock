"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { checkBundleSize } = require("./check-bundle-size.js");

function distTree(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bundle-size-"));
  for (const [rel, size] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), "x".repeat(size));
  }
  return root;
}

test("JS・CSSの合計が上限内ならok。フォント・画像は数えない", () => {
  const dir = distTree({ "assets/a.js": 100, "assets/b.js": 50, "assets/a.css": 80, "assets/font.woff2": 100000 });
  const { ok, results } = checkBundleSize(dir, [
    { label: "JS", extension: ".js", maxBytes: 150 },
    { label: "CSS", extension: ".css", maxBytes: 80 },
  ]);
  assert.equal(ok, true);
  assert.deepEqual(results.map((r) => r.totalBytes), [150, 80]);
});

test("上限を超えたらokでない", () => {
  const dir = distTree({ "assets/a.js": 151, "assets/a.css": 10 });
  const { ok, results } = checkBundleSize(dir, [
    { label: "JS", extension: ".js", maxBytes: 150 },
    { label: "CSS", extension: ".css", maxBytes: 80 },
  ]);
  assert.equal(ok, false);
  assert.deepEqual(results.map((r) => r.ok), [false, true]);
});
