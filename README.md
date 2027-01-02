# Camp Stock

キャンプの持ち物を管理するアプリ。持ち物ごとに「今回使うか」「積んだか」をチェックでき、車/バイクどちらで行くかによって候補となる持ち物が絞り込まれる。

## インセプションデッキ

目的・範囲・前提を10の問いで短くまとめる。

1. **我われはなぜここにいるのか**: キャンプの持ち物の「忘れ物」と「積み忘れ」を無くし、出発前の確認を短くするため。
2. **エレベーターピッチ**: キャンプの持ち物を管理するアプリ。持ち物ごとに「今回使うか」「積んだか」をチェックでき、車/バイクどちらで行くかによって候補が絞り込まれる。招待リンクで参加者と持ち物リストを共有できる。
3. **パッケージデザイン**: 「忘れ物ゼロのキャンプ準備」。持ち物マスタとキャンプごとのチェックリストが目玉。
4. **やらないことリスト**: 予約・決済・天気予報などの外部連携は持たない。持ち物の購入支援も範囲外とする。
5. **ご近所さんを探せ**: 利用者は本人と招待された参加者。開発は本人とAIエージェント、共通基盤はdev-standards。
6. **解決案を描く**: React（Vite）のPWA + API Gateway（HTTP API）+ Lambda（Node.js）+ DynamoDB。IaCはAWS SAM（`infra/template.yaml`）。認証はGoogleログインと自社発行セッショントークン。
7. **夜も眠れなくなる問題**: 管理者の登録前は共有の持ち物マスタを誰でも削除できること（issue #572）、データ消失時の復旧（PITR有効化済み）、公開エンドポイントへの大量アクセスによる費用。
8. **期間を見極める**: 期限は設けず、キャンプのたびに使う道具として少しずつ改善する。
9. **トレードオフスライダー**: 機能の多さより、スマホで片手でチェックできる速さと、データが消えないことを優先する。
10. **何がどれだけ必要か**: 開発はAIエージェントとの対話で進める。インフラ費用はLambda・DynamoDBの従量課金の範囲に収める。

## 技術スタック

- フロントエンド: React（Vite）— `frontend/`
- バックエンド: AWS Lambda（Node.js）— `backend/`
- API: Amazon API Gateway（HTTP API、単一Lambda内でルーティング）
- データストア: Amazon DynamoDB
- IaC: AWS SAM — `infra/template.yaml`

## ディレクトリ構成

```
frontend/   Vite + Reactアプリ
backend/    Lambdaハンドラ・ビジネスロジック・DynamoDBリポジトリ
infra/      AWS SAMテンプレート（DynamoDBテーブル・Lambda・API Gatewayの定義）
```

## 認証

Googleアカウント（Google Identity Services）によるログインを必須とする。フロントエンドは`@react-oauth/google`でIDトークンを取得する。IDトークンは初回ログイン時に`POST /auth/session`へ送る。バックエンドは`GOOGLE_CLIENT_ID`環境変数でaudienceを検証する（`backend/src/lib/googleAuth.js`）。検証に成功すると、自社発行のセッショントークン（JWT、有効期限30日）が返る。以後のAPI呼び出しは`Authorization: Bearer <セッショントークン>`ヘッダーで行う（`backend/src/lib/sessionToken.js`）。

Google Cloud ConsoleでOAuthクライアントID（種類: ウェブアプリケーション）を発行する。承認済みのJavaScript生成元にフロントエンドのURL（CloudFrontドメインなど）を登録しておく必要がある。

### 持ち物マスタの管理者

持ち物マスタの追加・編集・削除は、管理者として登録したGoogleアカウントだけに許可する（issue #572）。
管理者以外の画面には、追加・編集・削除のUIを表示しない。
「今回使う」の切り替えがマスタの既定値へ反映されるのも、管理者の操作だけである。
管理者の一覧が未登録の間は、全員が管理者として扱われる。

登録はスマートフォンのブラウザでできる。

1. アプリ右上のアカウントメニューを開き、「ユーザーID」の値をコピーする
2. GitHubのSettings → Secrets and variables → Actionsで、`ITEMS_ADMIN_USER_IDS`を登録する。複数人はカンマで区切る
3. `.github/pending-workflow-patches/572.patch`を適用したPRを、mainへマージする。適用するまで、登録した値はデプロイに渡らない
4. CDで反映される。反映後に一度ログアウトしてログインし直すと、画面の表示も切り替わる

CDがデプロイするのは、リリースを伴うマージのときだけである。
手順3のPRは`fix:`のコミットにする。

APIの権限チェックは、ログインし直さなくても反映後すぐに有効になる。
管理者を変えるときは、`ITEMS_ADMIN_USER_IDS`の値を書き換える。
Secretを削除しても、デプロイ済みの値が引き継がれるため、制限は解除されない。

## PWA（ホーム画面追加）

`frontend/public/manifest.json`と`index.html`の`apple-mobile-web-app-*` meta タグを使っている。これにより、iOS Safariでホーム画面に追加した際に正式なPWA（スタンドアロン表示）として認識されるようにしている。iOS Safariには、Intelligent Tracking Prevention（ITP）という機能がある。これは、JavaScriptから操作するストレージ（Cookie/localStorage）を、一定期間サイトへの直接アクセスがないと予告なく消去する。正式なPWAとして認識されることで、この影響が緩和される可能性がある（効果はApple側の非公開の内部動作に依存し保証はできない）。

### ホーム画面追加時の更新

スマートフォンのホーム画面に追加した状態（PWA/スタンドアロン表示）でも最新版に追従できるようにしたい。そのため、`dev-standards`の`shared/pwa/`パターン（詳細は[`dev-standards/docs/frontend/service-worker-update-pattern.md`](dev-standards/docs/frontend/service-worker-update-pattern.md)）を導入している。

- `sync-manifest.local.json`（リポジトリルート）で3ファイルをsymlinkとして取り込む。対象は`shared/pwa/sw.js`・`ServiceWorkerRegistration.jsx`・`UpdateNotifier.jsx`である。同期には`node dev-standards/scripts/bootstrap.js`を使う
- `frontend/public/sw-config.js`（実ファイル、Camp Stock固有）でキャッシュバージョン・先読みURL・APIキャッシュ対象ホストを設定する
- ページ本体（HTMLナビゲーション）はNetwork First、それ以外の同一オリジンサブリソースはStale-While-Revalidateで扱う。デプロイ後は常に最新のHTML・アセットを取得できる
- アプリのフォアグラウンド復帰時・5分おきに更新チェックを行い、新バージョンを検知すると再読み込みを促すバナーを表示する（`UpdateNotifier`）
- `sw.js`本体のキャッシュ戦略を変更した場合は、`frontend/public/sw-config.js`の`cacheVersion`を必ず更新すること（旧キャッシュを確実に破棄させるため）

## 共有UIコンポーネント

`dev-standards`の`shared/ui/`（詳細は[`dev-standards/docs/frontend/shared-ui-components/README.md`](dev-standards/docs/frontend/shared-ui-components/README.md)）を使っている。`sync-manifest.local.json`経由でsymlink導入している。

- `ShareButton`（`frontend/src/components/ShareButton.jsx`）: キャンプ詳細画面の招待リンクをQRコードで表示・URLをワンタップコピーできるボタン。スマートフォンオンリーの利用環境で、招待リンクをその場で見せてQRコードを読み取ってもらう共有導線として使う。`qrcode.react`に依存するため、`frontend/vite.config.js`の`resolve.preserveSymlinks: true`が前提。なお、このファイルだけはsymlinkではなく実ファイルである。共有元はBootstrap前提のクラスを使うが、本アプリはTailwind CSS + daisyUIのため、daisyUI用のクラスへ書き換えた実ファイルを持っている（issue #582）

## データモデル

- **持ち物マスタ（Items）**: 持ち物そのものの情報。車/バイクいずれで使えるかを持つ。認証済みユーザーであれば誰でも参照できる共有データ。追加・編集・削除は管理者だけができる（下の「持ち物マスタの管理者」参照）。フィールド: `itemId` / `name` / `emoji`（一覧表示用の絵文字アイコン、任意） / `category` / `vehicleType`（`car` | `bike` | `both`）。ほかに`storageLocation`（保管場所）と`notes`（メモ）を持つ。`defaultUsedForCar` / `defaultUsedForBike`は、移動手段ごとの「今回使う」既定値である。`createdBy` / `updatedBy`は作成者・最終更新者のGoogleアカウントIDである
- **キャンプ（Camps）**: 個々のキャンプ。移動手段を1つ選ぶ。参照・持ち物の操作は所有者・参加者（後述のCampMembers）双方に許可し、キャンプ設定の編集・削除・招待リンクの再発行は所有者のみ許可する（それ以外は403）。フィールド: `campId` / `name` / `date` / `vehicleType`（`car` | `bike`）/ `ownerUserId`（作成者のGoogleアカウントID）。ほかに`ownerName` / `ownerEmail` / `ownerPicture`（作成者の表示用プロフィール） / `inviteToken`（招待リンクのトークン）を持つ
- **キャンプの参加者（CampMembers）**: `campId` + `userId` をキーに、招待リンク経由でキャンプに参加したユーザー（所有者以外）を保持する。`name` / `email` / `picture`は参加時点のGoogleアカウントのプロフィールを保持する（別途Usersテーブルは持たない設計のため、その後の変更は反映されない）
- **キャンプごとの持ち物状態（CampItems）**: `campId` + `itemId` をキーに、そのキャンプで「今回使う」と選択された持ち物の積み込み状態（`packed`）と担当者を保持する。担当者（`assignedUserId`、任意）はCampMembersの`userId`または所有者の`ownerUserId`を指す。レコードが存在すること自体が「使用中」を表す。担当者は「今回使う」状態の持ち物のみ設定でき、未割り当てには`null`を指定する。持ち物マスタから削除された持ち物のレコードは、持ち物候補の一覧取得時に削除する

## API

| メソッド | パス | 説明 |
|---|---|---|
| POST | `/auth/session` | Google IDトークンを検証し、セッショントークンを発行する（認証不要） |
| POST | `/report-client-error` | フロントエンドの未捕捉例外を受け取り、ログへ残す（認証不要） |
| GET | `/items` | 持ち物マスタ一覧 |
| POST | `/items` | 持ち物マスタ作成（管理者のみ、それ以外は403） |
| PUT | `/items/{itemId}` | 持ち物マスタ更新（管理者のみ） |
| DELETE | `/items/{itemId}` | 持ち物マスタ削除（管理者のみ） |
| GET | `/camps` | キャンプ一覧 |
| POST | `/camps` | キャンプ作成。移動手段が対応し、かつ既定で持っていく設定（`defaultUsedForCar` / `defaultUsedForBike`）がオフでない持ち物マスタを自動的に「今回使う」状態にする |
| GET | `/camps/{campId}` | キャンプ取得（所有者・参加者のみ、それ以外は403） |
| PUT | `/camps/{campId}` | キャンプ更新（所有者のみ） |
| DELETE | `/camps/{campId}` | キャンプ削除（所有者のみ） |
| GET | `/camps/{campId}/members` | 参加者の一覧取得（所有者+CampMembers、所有者・参加者のみ） |
| POST | `/camps/{campId}/invite-token` | 招待リンクのトークンを再発行する（所有者のみ）。古いリンクは無効になる |
| POST | `/camps/join` | `{ inviteToken }`を指定して、リクエストしたユーザーをそのキャンプの参加者として登録する |
| GET | `/camps/{campId}/items` | キャンプの移動手段に対応する持ち物候補と、使用/積み込み状態のマージ結果（所有者・参加者のみ） |
| PUT | `/camps/{campId}/items/{itemId}` | `{ used }` または `{ packed }` または `{ assignedUserId }`（`null`で未割り当てに戻す）を指定して状態を更新（所有者・参加者のみ。`assignedUserId`は「今回使う」状態の持ち物のみ設定可） |
| DELETE | `/camps/{campId}/items/{itemId}` | 「今回使う」から除外（積み込み状態もリセット、所有者・参加者のみ） |

## ローカル開発

```sh
cd frontend && npm install
cd ../backend && npm install
cd .. && npm run preflight
```

`npm run preflight` は、backend・frontendのlintとテスト、frontendのbuildを順に実行し、失敗で止まる（#662観点13）。E2Eテストは含まない。

### E2Eテスト

Playwrightによるフロントエンドのユーザーフローテスト。実AWS・実Google認証は使わない。代わりに`backend/e2e/testServer.js`（in-memory repository・fake authenticator）を使う。`frontend/e2e/auth.js`によるログインバイパス（Cookieへのfakeなidトークン事前注入）で完結する。`frontend/playwright.config.js`の`webServer`設定が、このテストサーバーとViteのdevサーバーの両方を自動起動する。

```sh
cd frontend
npm install
npx playwright install chromium --with-deps  # 初回のみ
npm run test:e2e
```

CIでは`.github/workflows/ci.yml`の`enable_e2e_test: true`により、PR・pushのたびに自動実行される。スクリーンショットは画像として、GitHub ActionsのJob Summary・PRコメントへ直接埋め込まれる。詳細は[`dev-standards/docs/ci-cd/cicd-security/cicd-pipeline-specification/README.md`](dev-standards/docs/ci-cd/cicd-security/cicd-pipeline-specification/README.md)を参照する。

### カバレッジ閾値

`.github/workflows/ci.yml`の`coverage_threshold`（現在80%）を下回ると、backend/frontendそれぞれのCIジョブが失敗する。判定対象はlines/statements/functions/branchesの4指標いずれか。`coverage_check_per_file`は無効にしている。backendの`src/repositories/*`はDynamoDB SDKの薄いラッパーである。in-memory repositoryを使う単体テストでは意図的にカバーしない設計にしている。そのため、ファイル単位判定にすると常に未達になってしまう。

## 初期データ

`backend/seed/items-seed.json` に、既存スプレッドシートから移行した持ち物マスタの初期データ（約150件）を収録している。`backend/seed/seed-items.js` で DynamoDB へ投入できる（AWS認証情報とテーブル名の環境変数が必要）。

GitHub Actionsの`Seed items master data`ワークフロー（`.github/workflows/seed-items.yml`）から手動実行できる。CDと同じGitHub SecretsのAWS認証情報を使う。実行方法はGitHubのActionsタブ→対象ワークフロー→「Run workflow」。`itemId`をキーにしたPutItemのため、再実行しても重複せず上書きされる。

```sh
cd backend
ITEMS_TABLE_NAME=camp-stock-items node seed/seed-items.js
```

## デプロイ

`infra/template.yaml`（AWS SAM）でバックエンド（Lambda/API Gateway/DynamoDB）を、S3+CloudFrontでフロントエンドを配信する。`main`へのマージをトリガーに`.github/workflows/cd.yml`が自動でデプロイする。

### CDが必要とするGitHub Secrets

| シークレット名 | 用途 |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWSデプロイ用IAMユーザーのアクセスキー |
| `AWS_SECRET_ACCESS_KEY` | 同シークレットキー |
| `GOOGLE_OAUTH_CLIENT_ID` | Google OAuth 2.0クライアントID。バックエンド（Lambda環境変数`GOOGLE_CLIENT_ID`）とフロントエンド（ビルド時の`VITE_GOOGLE_CLIENT_ID`）の両方に使われる |
| `SESSION_SECRET` | セッショントークン（JWT）の署名鍵。必須であり、32文字以上のランダムな文字列にする。未登録または短すぎる場合はCDの検証で失敗する |
| `OPS_ALERT_LINE_CHANNEL_ACCESS_TOKEN` | （任意）運用監視のLINE通知用チャネルアクセストークン。未登録の間は通知がスキップされる |
| `OPS_ALERT_LINE_USER_ID` | （任意）運用監視のLINE通知先ユーザーID。未登録の間は通知がスキップされる |
| `ITEMS_ADMIN_USER_IDS` | （任意）持ち物マスタの管理者のユーザーID（カンマ区切り）。未登録の間は全員が管理者になる |
| `BOT_TOKEN` | （任意）semantic-releaseのバージョン更新コミット・タグpush、GitHub Release作成用 |

IAMユーザーには、CloudFormation・Lambda・API Gateway・DynamoDB・S3・CloudFront・IAM（Lambda実行ロール作成用）への権限が必要。リージョンは`.github/workflows/cd.yml`の`AWS_REGION`（既定: `ap-northeast-1`）で変更できる。

### OIDC認証への移行

長期アクセスキーをやめ、GitHub ActionsのOIDCで一時的な認証情報を使う構成へ移行中である（issue #590）。
IAMロールは`infra/github-oidc.yaml`で定義し、アプリ本体とは別のスタック`camp-stock-github-oidc`として作る。

workflowの変更は`.github/pending-workflow-patches/`にパッチで置いている。次の順に、1つずつ別のPRで適用する。
残りの作業は、issue #777のチェックリストで管理する。

1. `590-1-setup.patch`を適用し、mainへマージする（PR #775で完了）
2. GitHubのActionsタブで`Setup AWS OIDC role`を開き、「Run workflow」を押す。ロールの作成と、OIDCでの認証確認が行われる
3. 実行結果のJob Summaryに出る値を、GitHubのVariablesへ`AWS_DEPLOY_ROLE_ARN`の名前で登録する
4. `590-2-switch.patch`を適用し、mainへマージする。CDと`Seed items master data`の認証が、OIDCへ切り替わる
5. OIDCでのCDの成功を確かめる。その後、`Setup AWS OIDC role`のworkflowと、このリポジトリのアクセスキーのSecretsを削除する

順番を入れ替えると、CDが認証に失敗する。
4のあとのCDが権限不足で失敗した場合は、4のPRを取り消すと、アクセスキーでのデプロイへ戻る。
不足した権限を`infra/github-oidc.yaml`へ足し、2からやり直す。

2が権限不足で失敗する場合は、既存のIAMユーザーに、OIDCプロバイダーやロールを作る権限が無い。
その場合は、AWSコンソールのCloudFormation（東京リージョン）で、`infra/github-oidc.yaml`からスタックを作る。
スタック名は`camp-stock-github-oidc`とする。
同じAWSアカウントに`token.actions.githubusercontent.com`のプロバイダーが既にあれば、`CreateOidcProvider`を`false`にする。
登録する値は、スタックの出力`DeployRoleArn`である。

ロールを引き受けられるのは、このリポジトリのmainブランチで動くworkflowだけである。
`infra/template.yaml`へ新しい種類のAWSリソースを足すときは、ロールの権限の追加も必要になる。

### 手動デプロイ（ローカル/デバッグ用）

手動デプロイの手順の正は`.github/workflows/cd.yml`である。ここへコマンドを写すと、CD側の変更に追随できず食い違う。そのため、必須パラメータと注意点だけを示す。

- SAMテンプレートの必須パラメータは`GoogleClientId`と`SessionSecret`である。`SessionSecret`には既定値が無いため、指定しないとデプロイが失敗する。`OpsAlertLineChannelAccessToken`・`OpsAlertLineUserId`・`ItemsAdminUserIds`は任意である
- フロントエンドのアップロードでは、`index.html`・`sw.js`・`sw-config.js`を長期キャッシュの対象から除外し、`no-cache`で配置する。除外しないと、PWAが新しいバージョンへ更新されなくなる
- スタックの出力は`ApiEndpoint` / `FrontendBucketName` / `FrontendDistributionId` / `FrontendUrl`である

## 運用

運用監視はCloudWatch AlarmからSNSを経由し、LINEへ通知する経路である（issue #497）。アラームは次の3種類である。

- Lambda（ApiFunction）のエラー（5分間に1件以上）
- Lambda（ApiFunction）のスロットリング（5分間に1件以上）
- API Gatewayの5xx応答（5分間に1件以上）。Lambda自体は正常終了する想定外例外も、こちらで検知する

LINE通知用のSecretsが未登録の間は、通知だけがスキップされる。対象は`OPS_ALERT_LINE_CHANNEL_ACCESS_TOKEN`と`OPS_ALERT_LINE_USER_ID`である。アラーム自体は作成・評価される。

フロントエンドの未捕捉例外は、ErrorBoundaryが`POST /report-client-error`へ報告し、CloudWatch Logsへ残る（issue #498）。

DynamoDBの4テーブルは、ポイントインタイムリカバリ（PITR）を有効にしている。
スタック削除やテーブル置換の際も、テーブル自体は保持される（issue #578）。

誤削除などから復旧する場合は、AWSコンソールで対象テーブルを別名で復元する。
復元は新しいテーブルとして作成され、元のテーブルへは直接戻せない。
中身を確認してから、`infra/template.yaml`が参照するテーブル名を、復元先へ切り替えるPRを出す。
変える箇所は、対象テーブルの環境変数と、`ApiFunction`の権限（`DynamoDBCrudPolicy`）の両方である。
コンソールで環境変数だけを書き換えても、権限が無いため読み書きに失敗する。書き換えた値はテンプレートと食い違い、後のデプロイで元に戻ることがある。
復元先のテーブルはPITRが無効なので、コンソールで有効にする。
持ち物マスタを切り替えた場合、`Seed items master data`は元のテーブルへ書き込むため、実行しない。

Lambdaのログは、`/camp-stock/api`と`/camp-stock/ops-alert`へ90日間保持する。
旧ロググループ（`/aws/lambda/`配下）へは、以後は書き込まれない。

### 定期スキャン

依存更新のPRが無くても動くスキャンを3つ用意している（issue #590）。
workflowは、まだ`.github/pending-workflow-patches/590-periodic-scans.patch`にある。
このパッチを適用したPRがmainへマージされると、定期実行が始まる。

| スキャン | 頻度 |
|---|---|
| 依存パッケージの既知の脆弱性 | 毎日 |
| 依存パッケージの非推奨（サポート終了） | 週1回 |
| git全履歴のシークレット | 週1回 |

検知があると、「[自動]」で始まるタイトルのイシューが作られる。
手動で実行するには、Actionsタブの`Periodic Scans`で「Run workflow」を押す。
脆弱性スキャンは、検知と解消の記録を`docs/generated/`へコミットする。

ランタイムのバージョン遅延スキャンは導入しない。理由は`.github/periodic-scans-opt-out.json`に書いている。
