import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// infra/template.yamlの静的確認。SAM/CloudFormationの検証はCDで行うため、
// ここではセキュリティヘッダー（issue #662）の付け忘れ・付け外しだけを
// 回帰として検知する。
const template = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../infra/template.yaml"),
  "utf8"
);

describe("infra/template.yaml セキュリティヘッダー（issue #662）", () => {
  it("ResponseHeadersPolicyが定義され、配信の既定ビヘイビアへ関連付いている", () => {
    expect(template).toContain("Type: AWS::CloudFront::ResponseHeadersPolicy");
    expect(template).toContain(
      "ResponseHeadersPolicyId: !Ref FrontendSecurityHeadersPolicy"
    );
  });

  it("HSTS・nosniff・Referrer-Policy・フレーム埋め込み禁止が有効", () => {
    expect(template).toContain("StrictTransportSecurity:");
    expect(template).toContain("AccessControlMaxAgeSec: 31536000");
    expect(template).toContain("ContentTypeOptions:");
    expect(template).toContain(
      "ReferrerPolicy: strict-origin-when-cross-origin"
    );
    expect(template).toContain("FrameOption: DENY");
  });

  it("CSPはReport-Onlyで、GoogleログインとAPI接続を許可している", () => {
    expect(template).toContain("Content-Security-Policy-Report-Only");
    expect(template).toContain("script-src 'self' https://accounts.google.com");
    expect(template).toContain("frame-src https://accounts.google.com");
    expect(template).toContain(
      "https://*.execute-api.ap-northeast-1.amazonaws.com"
    );
    expect(template).toContain("object-src 'none'");
    // 本番確認前に強制へ切り替えていないこと（切り替え時はこのテストも直す）
    expect(template).not.toMatch(/Header: Content-Security-Policy\s*\n/);
  });
});

describe("infra/template.yaml 持ち物マスタの管理者（issue #572）", () => {
  it("ItemsAdminUserIdsは既定値が空で、Lambdaの環境変数へ渡る", () => {
    expect(template).toMatch(/ {2}ItemsAdminUserIds:\n(?: {4}.*\n| {6}.*\n)*? {4}Default: ""/);
    expect(template).toContain("ITEMS_ADMIN_USER_IDS: !Ref ItemsAdminUserIds");
  });
});
