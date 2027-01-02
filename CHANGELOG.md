# [1.51.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.5...v1.51.0) (2027-01-02)


### Features

* **infra:** API Gatewayのスロットリングでエラー報告APIの呼び出し回数を制限する ([#567](https://github.com/bamiyanapp/Camp-Stock/issues/567)) ([b59f78c](https://github.com/bamiyanapp/Camp-Stock/commit/b59f78c79b4f326039509ef2d77b52af48dec89f))

## [1.50.5](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.4...v1.50.5) (2027-01-02)


### Bug Fixes

* **items:** 持ち物マスタの追加・編集・削除を管理者に限定する ([#572](https://github.com/bamiyanapp/Camp-Stock/issues/572)) ([#785](https://github.com/bamiyanapp/Camp-Stock/issues/785)) ([95da673](https://github.com/bamiyanapp/Camp-Stock/commit/95da673f20109bf6db326df3d4b17e069bc5f742))

## [1.50.4](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.3...v1.50.4) (2027-01-01)


### Bug Fixes

* **frontend:** 作成・更新・削除の後は全件再取得せず画面を更新する ([#570](https://github.com/bamiyanapp/Camp-Stock/issues/570)) ([#795](https://github.com/bamiyanapp/Camp-Stock/issues/795)) ([be0b49f](https://github.com/bamiyanapp/Camp-Stock/commit/be0b49fe83d3ccccf2d96675aef8ece25bf5d722))

## [1.50.3](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.2...v1.50.3) (2027-01-01)


### Bug Fixes

* **backend:** キャンプ一覧と招待参加のrepositoryインターフェースを用途別に置き換える ([#563](https://github.com/bamiyanapp/Camp-Stock/issues/563)) ([#792](https://github.com/bamiyanapp/Camp-Stock/issues/792)) ([1ace67c](https://github.com/bamiyanapp/Camp-Stock/commit/1ace67c9986698c79c3d2f78b1044ddda1874b9c))

## [1.50.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.1...v1.50.2) (2027-01-01)


### Bug Fixes

* **items:** 持ち物マスタから削除した持ち物のCampItemsを一覧取得時に掃除する ([#564](https://github.com/bamiyanapp/Camp-Stock/issues/564)) ([#787](https://github.com/bamiyanapp/Camp-Stock/issues/787)) ([3c1250c](https://github.com/bamiyanapp/Camp-Stock/commit/3c1250c90630454abde5449907bc1fab4b720a5c))

## [1.50.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.50.0...v1.50.1) (2026-12-31)


### Bug Fixes

* **deps:** update dependency @fontsource/m-plus-rounded-1c to v6 ([da914e6](https://github.com/bamiyanapp/Camp-Stock/commit/da914e6e88344f1b38b6efbfde6bc37609f19a7d))

# [1.50.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.49.0...v1.50.0) (2026-12-26)


### Features

* **frontend:** 一覧画面にクライアント側検索と0件表示を追加する ([#569](https://github.com/bamiyanapp/Camp-Stock/issues/569)) ([#750](https://github.com/bamiyanapp/Camp-Stock/issues/750)) ([b70f2e9](https://github.com/bamiyanapp/Camp-Stock/commit/b70f2e9e2013e0c95b4226fe4a4f449553f5ec36))

# [1.49.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.48.1...v1.49.0) (2026-12-24)


### Features

* **ci:** 自動着手のPRをCIが正常になるまで見届けるclaude-pr-watchを導入する ([#743](https://github.com/bamiyanapp/Camp-Stock/issues/743)) ([7aff63a](https://github.com/bamiyanapp/Camp-Stock/commit/7aff63a2f306a7f5c115a9349b616f27d418ced4)), closes [#742](https://github.com/bamiyanapp/Camp-Stock/issues/742)

## [1.48.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.48.0...v1.48.1) (2026-12-24)


### Bug Fixes

* **ci:** 自動着手workflow3本のdev-standards版をv2.251.0へ揃える ([#738](https://github.com/bamiyanapp/Camp-Stock/issues/738)) ([2292afc](https://github.com/bamiyanapp/Camp-Stock/commit/2292afc26de409d934c22d10a01039b34eb4288d)), closes [#732](https://github.com/bamiyanapp/Camp-Stock/issues/732) [#733](https://github.com/bamiyanapp/Camp-Stock/issues/733) [#736](https://github.com/bamiyanapp/Camp-Stock/issues/736) [#737](https://github.com/bamiyanapp/Camp-Stock/issues/737)

# [1.48.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.47.4...v1.48.0) (2026-12-24)


### Features

* **ci:** dev-standardsの自動着手（ready-for-auto）を導入する ([#732](https://github.com/bamiyanapp/Camp-Stock/issues/732)) ([87b7d10](https://github.com/bamiyanapp/Camp-Stock/commit/87b7d10fa6af53ff349123feab53bd37e968cbde)), closes [#731](https://github.com/bamiyanapp/Camp-Stock/issues/731)

## [1.47.4](https://github.com/bamiyanapp/Camp-Stock/compare/v1.47.3...v1.47.4) (2026-12-24)


### Bug Fixes

* **backend:** DynamoDBページングのmaxItems不正値で際限なく取得しないようにする ([#727](https://github.com/bamiyanapp/Camp-Stock/issues/727)) ([4bff896](https://github.com/bamiyanapp/Camp-Stock/commit/4bff89698f645d476692a28c7463bfeaf8da6d95))

## [1.47.3](https://github.com/bamiyanapp/Camp-Stock/compare/v1.47.2...v1.47.3) (2026-12-23)


### Bug Fixes

* **frontend:** エラーcodeがconstructor等のとき文言でない値を返さない ([#723](https://github.com/bamiyanapp/Camp-Stock/issues/723)) ([cafd32d](https://github.com/bamiyanapp/Camp-Stock/commit/cafd32df4c7d825935fc6053f112fa7704707f56)), closes [#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)

## [1.47.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.47.1...v1.47.2) (2026-12-20)


### Bug Fixes

* **frontend:** APIパスへ埋め込むIDをすべて符号化して経路が変わらないようにする ([#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)) ([#711](https://github.com/bamiyanapp/Camp-Stock/issues/711)) ([9b43cb4](https://github.com/bamiyanapp/Camp-Stock/commit/9b43cb43b3abe9eb729c2f7bd0cc32b2d42cd87e))

## [1.47.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.47.0...v1.47.1) (2026-12-18)


### Bug Fixes

* DynamoDBページング欠落防止・エラー表示差し替え・セキュリティヘッダー追加 ([#563](https://github.com/bamiyanapp/Camp-Stock/issues/563), [#582](https://github.com/bamiyanapp/Camp-Stock/issues/582), [#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)) ([#684](https://github.com/bamiyanapp/Camp-Stock/issues/684)) ([b4027be](https://github.com/bamiyanapp/Camp-Stock/commit/b4027befb36971cd828aae06d1a171003b02c015))

# [1.47.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.46.0...v1.47.0) (2026-12-18)


### Features

* 進められる変更をまとめる ([#679](https://github.com/bamiyanapp/Camp-Stock/issues/679)) ([834bbf7](https://github.com/bamiyanapp/Camp-Stock/commit/834bbf700b4d06feca61fe6d49e0fb8f49d30f2f)), closes [#574](https://github.com/bamiyanapp/Camp-Stock/issues/574) [#575](https://github.com/bamiyanapp/Camp-Stock/issues/575)

# [1.46.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.45.0...v1.46.0) (2026-12-18)


### Features

* 進められる変更をまとめる ([#675](https://github.com/bamiyanapp/Camp-Stock/issues/675)) ([ad60db6](https://github.com/bamiyanapp/Camp-Stock/commit/ad60db66399dd892e7ad930c747ae2c664546149)), closes [#573](https://github.com/bamiyanapp/Camp-Stock/issues/573) [#578](https://github.com/bamiyanapp/Camp-Stock/issues/578) [#579](https://github.com/bamiyanapp/Camp-Stock/issues/579) [#568](https://github.com/bamiyanapp/Camp-Stock/issues/568)

# [1.45.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.44.0...v1.45.0) (2026-12-17)


### Features

* 進められる変更をまとめる ([#671](https://github.com/bamiyanapp/Camp-Stock/issues/671)) ([72570ff](https://github.com/bamiyanapp/Camp-Stock/commit/72570ffb4e9c56121fcbbf71b41bf51b03133ba7)), closes [#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)

# [1.44.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.43.0...v1.44.0) (2026-12-17)


### Features

* 競合解消済みの変更をまとめる ([#667](https://github.com/bamiyanapp/Camp-Stock/issues/667)) ([a74c74b](https://github.com/bamiyanapp/Camp-Stock/commit/a74c74b35cc0c235d2af8375ab23580afec02c73)), closes [#566](https://github.com/bamiyanapp/Camp-Stock/issues/566) [#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)

# [1.43.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.5...v1.43.0) (2026-12-17)


### Features

* 棚卸しで進められる変更をまとめる ([#663](https://github.com/bamiyanapp/Camp-Stock/issues/663)) ([2c6fe5b](https://github.com/bamiyanapp/Camp-Stock/commit/2c6fe5b2166a90e04b46c4203915fdaad1b81325)), closes [#576](https://github.com/bamiyanapp/Camp-Stock/issues/576) [#662](https://github.com/bamiyanapp/Camp-Stock/issues/662)

## [1.42.5](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.4...v1.42.5) (2026-12-17)


### Bug Fixes

* 入力検証とREADME追随をまとめる ([#658](https://github.com/bamiyanapp/Camp-Stock/issues/658)) ([180b833](https://github.com/bamiyanapp/Camp-Stock/commit/180b833b19f2a262038520821a18f675e0215e42)), closes [#577](https://github.com/bamiyanapp/Camp-Stock/issues/577) [#581](https://github.com/bamiyanapp/Camp-Stock/issues/581)

## [1.42.4](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.3...v1.42.4) (2026-12-17)


### Bug Fixes

* エラー可視化とアクセシビリティ改善をまとめる ([#656](https://github.com/bamiyanapp/Camp-Stock/issues/656)) ([8d7310d](https://github.com/bamiyanapp/Camp-Stock/commit/8d7310d7dbf1777ab227bde1e6afdf1af350e7e0)), closes [#571](https://github.com/bamiyanapp/Camp-Stock/issues/571) [#580](https://github.com/bamiyanapp/Camp-Stock/issues/580)

## [1.42.3](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.2...v1.42.3) (2026-12-17)


### Bug Fixes

* **backend:** 担当者がキャンプメンバーか検証し、Renovate共有プリセットへ移行する ([#652](https://github.com/bamiyanapp/Camp-Stock/issues/652)) ([66ed3f9](https://github.com/bamiyanapp/Camp-Stock/commit/66ed3f93d844787eb45d59500f4db6481f62b9a2)), closes [#565](https://github.com/bamiyanapp/Camp-Stock/issues/565) [#589](https://github.com/bamiyanapp/Camp-Stock/issues/589)

## [1.42.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.1...v1.42.2) (2026-11-27)


### Bug Fixes

* **renovate:** dev-standardsの3参照を1PRへ束ね、semantic-release v26を保留する ([#610](https://github.com/bamiyanapp/Camp-Stock/issues/610)) ([2d261ba](https://github.com/bamiyanapp/Camp-Stock/commit/2d261bad574b6a89f8f745bdd0cb76963a5390af)), closes [#607](https://github.com/bamiyanapp/Camp-Stock/issues/607) [#609](https://github.com/bamiyanapp/Camp-Stock/issues/609)

## [1.42.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.42.0...v1.42.1) (2026-11-13)


### Bug Fixes

* self_refドリフト修正とpermissionsブロック明示 ([#544](https://github.com/bamiyanapp/Camp-Stock/issues/544)) ([53ebf43](https://github.com/bamiyanapp/Camp-Stock/commit/53ebf433f07a9cdc1eea981cadeafa15fbcd6ce8))

# [1.42.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.41.1...v1.42.0) (2026-11-05)


### Features

* ErrorBoundaryとサーバーサイドロギングによるフロントエンドエラー報告を導入する ([#510](https://github.com/bamiyanapp/Camp-Stock/issues/510)) ([9fd3182](https://github.com/bamiyanapp/Camp-Stock/commit/9fd31820cef9b06276b5d9ed846d20929bde3538)), closes [#498](https://github.com/bamiyanapp/Camp-Stock/issues/498)

## [1.41.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.41.0...v1.41.1) (2026-11-05)


### Bug Fixes

* **cd:** sam deployの--parameter-overridesへ空文字列を渡してデプロイが失敗する問題を修正する ([#507](https://github.com/bamiyanapp/Camp-Stock/issues/507)) ([2ab5ee1](https://github.com/bamiyanapp/Camp-Stock/commit/2ab5ee1c7ea850810d0e7d72576ff35163a83e71))

# [1.41.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.40.0...v1.41.0) (2026-11-05)


### Features

* **infra:** 運用監視（CloudWatch Alarm経由のサイレント障害検知）を導入する ([#504](https://github.com/bamiyanapp/Camp-Stock/issues/504)) ([592d6af](https://github.com/bamiyanapp/Camp-Stock/commit/592d6af213343b35ee5d8738597b212773092986))

# [1.40.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.39.0...v1.40.0) (2026-11-05)


### Features

* **ci:** 依存更新Risk Summary（enable_dependency_risk_summary）を有効化する ([#502](https://github.com/bamiyanapp/Camp-Stock/issues/502)) ([421045c](https://github.com/bamiyanapp/Camp-Stock/commit/421045ccf3660139fde6f64e0110d63cd7a7abff))

# [1.39.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.38.1...v1.39.0) (2026-11-05)


### Features

* **ci:** アーキテクチャ境界チェック（enable_architecture_check）を有効化する ([#499](https://github.com/bamiyanapp/Camp-Stock/issues/499)) ([83fd19a](https://github.com/bamiyanapp/Camp-Stock/commit/83fd19a76768aacb5be556a88077f5b69abf17ed))

## [1.38.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.38.0...v1.38.1) (2026-10-27)


### Bug Fixes

* **ci:** reusable-ci.ymlのself_ref必須入力未指定によるCI起動失敗を修正する ([#444](https://github.com/bamiyanapp/Camp-Stock/issues/444)) ([94bb63b](https://github.com/bamiyanapp/Camp-Stock/commit/94bb63b2ab7dab061204ec3c6c1aaa82854616a3))

# [1.38.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.37.2...v1.38.0) (2026-09-21)


### Features

* **lint:** frontend/backendのlinterをoxlintからESLintへ移行する ([#344](https://github.com/bamiyanapp/Camp-Stock/issues/344)) ([d9fed6a](https://github.com/bamiyanapp/Camp-Stock/commit/d9fed6a0a08f8eee3ba566e7289b734ceb9a7913))

## [1.37.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.37.1...v1.37.2) (2026-09-21)


### Bug Fixes

* **renovate:** dev-standardsのsubmoduleとactionタグの更新PRを束ねる ([#341](https://github.com/bamiyanapp/Camp-Stock/issues/341)) ([ef32675](https://github.com/bamiyanapp/Camp-Stock/commit/ef32675235b1b3b67acaa3791dd9e6e89f44a881))

## [1.37.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.37.0...v1.37.1) (2026-09-21)


### Bug Fixes

* **ci:** dev-standardsのsubmodule digestとactionタグを同時に更新する ([#339](https://github.com/bamiyanapp/Camp-Stock/issues/339)) ([f070c7d](https://github.com/bamiyanapp/Camp-Stock/commit/f070c7dc70b5d3b4a0a1e0946fdd6f64382cb319))

# [1.37.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.36.0...v1.37.0) (2026-09-17)


### Features

* **ci:** Markdownドキュメントにtextlintを導入する ([#328](https://github.com/bamiyanapp/Camp-Stock/issues/328)) ([0c4fca7](https://github.com/bamiyanapp/Camp-Stock/commit/0c4fca77793684dc1e28cab4bc1c69420cfb0ffc))

# [1.36.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.35.0...v1.36.0) (2026-09-17)


### Features

* **ci:** E2Eテストのカバレッジ収集（e2e_coverage_threshold）を導入する ([#324](https://github.com/bamiyanapp/Camp-Stock/issues/324)) ([58f0dc1](https://github.com/bamiyanapp/Camp-Stock/commit/58f0dc158bba5b2b78474253c00eeabc6c13d88d))

# [1.35.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.34.0...v1.35.0) (2026-09-16)


### Features

* **ci:** coverage_thresholdを開発共通標準の80%以上へ引き上げる ([#318](https://github.com/bamiyanapp/Camp-Stock/issues/318)) ([d2ebfae](https://github.com/bamiyanapp/Camp-Stock/commit/d2ebfaecbb677b5c5552dd100fe6399814f48c5e))

# [1.34.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.33.0...v1.34.0) (2026-09-16)


### Features

* **ci:** CodeQLによる静的セキュリティ解析を導入する ([#315](https://github.com/bamiyanapp/Camp-Stock/issues/315)) ([5008af2](https://github.com/bamiyanapp/Camp-Stock/commit/5008af2a973676ec8b10a548b51a516e5d03525e))

# [1.33.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.32.0...v1.33.0) (2026-09-13)


### Features

* **ci:** コード重複検知（duplication-check）を閾値5%で有効化する ([#296](https://github.com/bamiyanapp/Camp-Stock/issues/296)) ([d6b276f](https://github.com/bamiyanapp/Camp-Stock/commit/d6b276f5a705f18dbfe8a77f665a7088d0a53f8c))

# [1.32.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.31.0...v1.32.0) (2026-09-12)


### Features

* **e2e:** E2E認証バイパスをdev-standards共有コードへ移行する ([#291](https://github.com/bamiyanapp/Camp-Stock/issues/291)) ([3e3b2d6](https://github.com/bamiyanapp/Camp-Stock/commit/3e3b2d6bcaa2b28e656c8f100d80d76cdcc2e2be))

# [1.31.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.30.0...v1.31.0) (2026-09-10)


### Features

* 持ち物リストの「持っていくか」既定値を車・バイク別に編集可能にする ([#273](https://github.com/bamiyanapp/Camp-Stock/issues/273)) ([b09cfaf](https://github.com/bamiyanapp/Camp-Stock/commit/b09cfaf0cd48f7d3f45c8c2e542c215b2485b5de)), closes [#221](https://github.com/bamiyanapp/Camp-Stock/issues/221)

# [1.30.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.29.2...v1.30.0) (2026-09-10)


### Features

* **frontend:** アカウントメニューにユーザー名表示とアプリ共有リンクを追加する ([#271](https://github.com/bamiyanapp/Camp-Stock/issues/271)) ([293db1b](https://github.com/bamiyanapp/Camp-Stock/commit/293db1bc6253d75e89236ddaa5dac502809d0044)), closes [bamiyanapp/dev-standards#393](https://github.com/bamiyanapp/dev-standards/issues/393) [#220](https://github.com/bamiyanapp/Camp-Stock/issues/220)

## [1.29.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.29.1...v1.29.2) (2026-09-10)


### Bug Fixes

* **frontend:** ShareButton.jsxをdaisyUI版のローカルコピーへ固定する ([#267](https://github.com/bamiyanapp/Camp-Stock/issues/267)) ([3b831f3](https://github.com/bamiyanapp/Camp-Stock/commit/3b831f38f69f6ae2407c3fcaa54aae0e547fe2c8)), closes [bamiyanapp/dev-standards#393](https://github.com/bamiyanapp/dev-standards/issues/393)

## [1.29.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.29.0...v1.29.1) (2026-08-29)


### Bug Fixes

* **infra:** SESSION_SECRETをSecretsManager自動生成からGitHub Actions Secrets注入へ変更 ([#213](https://github.com/bamiyanapp/Camp-Stock/issues/213)) ([4dce344](https://github.com/bamiyanapp/Camp-Stock/commit/4dce3442fc286d7eb159ee32ef3d6aea7e128298)), closes [#212](https://github.com/bamiyanapp/Camp-Stock/issues/212)

# [1.29.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.28.0...v1.29.0) (2026-08-29)


### Features

* **auth:** ログインをセッショントークン交換フローへ切り替える ([#208](https://github.com/bamiyanapp/Camp-Stock/issues/208)) ([7a049cd](https://github.com/bamiyanapp/Camp-Stock/commit/7a049cd425c808f6e05900ebfa0ed6450a6b527c)), closes [#203](https://github.com/bamiyanapp/Camp-Stock/issues/203)

# [1.28.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.27.1...v1.28.0) (2026-08-29)


### Features

* **auth:** 自社発行セッショントークンによる認証へ切り替える ([#205](https://github.com/bamiyanapp/Camp-Stock/issues/205)) ([eb546b9](https://github.com/bamiyanapp/Camp-Stock/commit/eb546b96b881e8f3d6beb5db4096663417e00518)), closes [#202](https://github.com/bamiyanapp/Camp-Stock/issues/202)

## [1.27.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.27.0...v1.27.1) (2026-08-17)


### Bug Fixes

* **backend,frontend:** 招待リンクの初回空欄を解消し表示を折り畳みにする ([#146](https://github.com/bamiyanapp/Camp-Stock/issues/146)) ([06b32f0](https://github.com/bamiyanapp/Camp-Stock/commit/06b32f01f3bdbcc9d0a65897e9c82e5a563afd16)), closes [#145](https://github.com/bamiyanapp/Camp-Stock/issues/145)

# [1.27.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.26.0...v1.27.0) (2026-08-17)


### Features

* **frontend:** PWAアイコンにmaskable版を追加する ([#143](https://github.com/bamiyanapp/Camp-Stock/issues/143)) ([cb516ae](https://github.com/bamiyanapp/Camp-Stock/commit/cb516aea677702aa5e45ddfb1188fd71b405ed29)), closes [#142](https://github.com/bamiyanapp/Camp-Stock/issues/142)

# [1.26.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.25.0...v1.26.0) (2026-08-16)


### Features

* **frontend:** キャンプファイヤー画像をファビコン・ヘッダーに設定する ([#140](https://github.com/bamiyanapp/Camp-Stock/issues/140)) ([26b5b7c](https://github.com/bamiyanapp/Camp-Stock/commit/26b5b7c0f7b1c398563f37d3dfc57ea3a130d588)), closes [#139](https://github.com/bamiyanapp/Camp-Stock/issues/139)

# [1.25.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.24.0...v1.25.0) (2026-08-16)


### Features

* **frontend:** 共通CSS（フォント・フェード・ボタンフィードバック）をdev-standardsの共有ファイル経由へ切り替える ([#133](https://github.com/bamiyanapp/Camp-Stock/issues/133)) ([f6c73ce](https://github.com/bamiyanapp/Camp-Stock/commit/f6c73cea2c8f9e4f5aec991d4d8dafb28cd845bf)), closes [#132](https://github.com/bamiyanapp/Camp-Stock/issues/132)

# [1.24.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.23.0...v1.24.0) (2026-08-16)


### Features

* **frontend:** 共通フォント（M PLUS Rounded 1c）を適用する ([#130](https://github.com/bamiyanapp/Camp-Stock/issues/130)) ([43586ef](https://github.com/bamiyanapp/Camp-Stock/commit/43586eff36d6d2fc16aea11ebe78edb7441a94fe)), closes [#129](https://github.com/bamiyanapp/Camp-Stock/issues/129)

# [1.23.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.22.1...v1.23.0) (2026-08-15)


### Features

* 主要フローのE2Eテストを実装し、CIでE2Eを有効化する ([#117](https://github.com/bamiyanapp/Camp-Stock/issues/117)) ([e58d771](https://github.com/bamiyanapp/Camp-Stock/commit/e58d77198e893883e389166377ae3bd0cedb2248)), closes [#107](https://github.com/bamiyanapp/Camp-Stock/issues/107)

## [1.22.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.22.0...v1.22.1) (2026-08-15)


### Bug Fixes

* **cd:** Deploy to AWSジョブでdev-standards submoduleを取得する ([#115](https://github.com/bamiyanapp/Camp-Stock/issues/115)) ([828ea3b](https://github.com/bamiyanapp/Camp-Stock/commit/828ea3b68a82c99a8332565b7538960e8d8a9cca)), closes [#114](https://github.com/bamiyanapp/Camp-Stock/issues/114)

# [1.22.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.21.0...v1.22.0) (2026-08-15)


### Features

* 招待リンクをQRコードで共有できるようにする ([#105](https://github.com/bamiyanapp/Camp-Stock/issues/105)) ([5449cad](https://github.com/bamiyanapp/Camp-Stock/commit/5449cad09e0d40ff2afa15f1249f0a9d9571d1c8)), closes [#99](https://github.com/bamiyanapp/Camp-Stock/issues/99)

# [1.21.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.20.0...v1.21.0) (2026-08-15)


### Features

* CIにカバレッジ閾値を設定する ([#111](https://github.com/bamiyanapp/Camp-Stock/issues/111)) ([1a9807c](https://github.com/bamiyanapp/Camp-Stock/commit/1a9807c8cb188783e0651c583b15013201d2e437)), closes [#100](https://github.com/bamiyanapp/Camp-Stock/issues/100) [#108](https://github.com/bamiyanapp/Camp-Stock/issues/108)

# [1.20.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.19.0...v1.20.0) (2026-08-15)


### Features

* E2Eテスト基盤を導入する（テストサーバーハーネス・Playwright・認証バイパス） ([#109](https://github.com/bamiyanapp/Camp-Stock/issues/109)) ([23027af](https://github.com/bamiyanapp/Camp-Stock/commit/23027af46dbcb1170ec84d118f8c9c0e1e04c179)), closes [#100](https://github.com/bamiyanapp/Camp-Stock/issues/100) [#106](https://github.com/bamiyanapp/Camp-Stock/issues/106)

# [1.19.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.18.0...v1.19.0) (2026-08-15)


### Features

* PWA（ホーム画面追加時）でも最新版に更新されるようService Workerを導入する ([#83](https://github.com/bamiyanapp/Camp-Stock/issues/83)) ([a82d7c4](https://github.com/bamiyanapp/Camp-Stock/commit/a82d7c43eda9fbf5b0ba513106c96d37cd1caabf)), closes [#82](https://github.com/bamiyanapp/Camp-Stock/issues/82) [bamiyanapp/dev-standards#205](https://github.com/bamiyanapp/dev-standards/issues/205)

# [1.18.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.17.0...v1.18.0) (2026-08-15)


### Features

* キャンプの持ち物ごとに担当者を割り当てられるようにする ([#94](https://github.com/bamiyanapp/Camp-Stock/issues/94)) ([67ed615](https://github.com/bamiyanapp/Camp-Stock/commit/67ed6150803e3e7444cd944026f3a3277b0493b5)), closes [#41](https://github.com/bamiyanapp/Camp-Stock/issues/41) [#91](https://github.com/bamiyanapp/Camp-Stock/issues/91)

# [1.17.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.16.1...v1.17.0) (2026-08-15)


### Features

* キャンプに招待リンクで複数参加者を招待・参加できるようにする ([#92](https://github.com/bamiyanapp/Camp-Stock/issues/92)) ([b20fa86](https://github.com/bamiyanapp/Camp-Stock/commit/b20fa8600b3a92a2663a7dcdd8868f78419c4777)), closes [#41](https://github.com/bamiyanapp/Camp-Stock/issues/41) [#90](https://github.com/bamiyanapp/Camp-Stock/issues/90)

## [1.16.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.16.0...v1.16.1) (2026-08-15)


### Bug Fixes

* iOSのホーム画面追加アプリとして正式に認識されるようmanifest.jsonを追加する ([#88](https://github.com/bamiyanapp/Camp-Stock/issues/88)) ([8c24316](https://github.com/bamiyanapp/Camp-Stock/commit/8c24316fcb6afbf48869f07dd42f7da594a08c30))

# [1.16.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.15.0...v1.16.0) (2026-08-15)


### Features

* **frontend:** キャンプ詳細画面の持ち物一覧に積み込み済み/未済の表示切り替えを追加する ([#85](https://github.com/bamiyanapp/Camp-Stock/issues/85)) ([d772d6c](https://github.com/bamiyanapp/Camp-Stock/commit/d772d6ceefb1525539237a0e70741756f801919b))

# [1.15.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.14.1...v1.15.0) (2026-08-15)


### Features

* **frontend:** アカウントアイコンを右上に配置し、ログアウトをタップ時のみ表示する ([#80](https://github.com/bamiyanapp/Camp-Stock/issues/80)) ([c59b50f](https://github.com/bamiyanapp/Camp-Stock/commit/c59b50f7ff01f8ccbd4faa68a9432416901ee3d0))

## [1.14.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.14.0...v1.14.1) (2026-08-14)


### Bug Fixes

* **frontend:** チェック操作で画面全体がリフレッシュされないよう楽観的更新に変更する ([#77](https://github.com/bamiyanapp/Camp-Stock/issues/77)) ([7f30551](https://github.com/bamiyanapp/Camp-Stock/commit/7f30551fcec64faec84daf8f83b932c5314a3c63))

# [1.14.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.13.0...v1.14.0) (2026-08-14)


### Features

* 持ち物マスタの各アイテムに絵文字アイコンを付ける ([#73](https://github.com/bamiyanapp/Camp-Stock/issues/73)) ([2541f01](https://github.com/bamiyanapp/Camp-Stock/commit/2541f016ce55a420b9a85ad00d338970762644bb))

# [1.13.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.12.0...v1.13.0) (2026-08-14)


### Features

* キャンプ作成時に「今回使う」を全件デフォルトONにし、選択編集を別画面に分離する ([#69](https://github.com/bamiyanapp/Camp-Stock/issues/69)) ([b458a82](https://github.com/bamiyanapp/Camp-Stock/commit/b458a82325e790101f0b3bc97f21e49171cbb9b5))

# [1.12.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.11.1...v1.12.0) (2026-08-14)


### Features

* **frontend:** 持ち物マスタの区分（category）を選択式の入力にする ([#66](https://github.com/bamiyanapp/Camp-Stock/issues/66)) ([4f65097](https://github.com/bamiyanapp/Camp-Stock/commit/4f650978a98d40f24949d8f7ce51b61c2e099517))

## [1.11.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.11.0...v1.11.1) (2026-08-14)


### Bug Fixes

* **frontend:** セッション保持をlocalStorageからCookieに変更し、ログアウトボタンのクラッシュを修正する ([#63](https://github.com/bamiyanapp/Camp-Stock/issues/63)) ([5aa5941](https://github.com/bamiyanapp/Camp-Stock/commit/5aa59410bf6a4e6389c7000279bc7afbbe3f6088))

# [1.11.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.10.0...v1.11.0) (2026-08-14)


### Features

* **frontend:** 持ち物・キャンプ一覧に編集と区分絞り込みを追加する ([#59](https://github.com/bamiyanapp/Camp-Stock/issues/59)) ([c101dbb](https://github.com/bamiyanapp/Camp-Stock/commit/c101dbbc5225270d194453d17172183406bc846b))

# [1.10.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.9.1...v1.10.0) (2026-08-14)


### Features

* **backend:** 新しいキャンプ作成時に前回の「今回使う」持ち物を引き継ぐ ([#56](https://github.com/bamiyanapp/Camp-Stock/issues/56)) ([8699c94](https://github.com/bamiyanapp/Camp-Stock/commit/8699c9490995affb50f3ab371ac08e9fc516aeef)), closes [#54](https://github.com/bamiyanapp/Camp-Stock/issues/54)

## [1.9.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.9.0...v1.9.1) (2026-08-14)


### Bug Fixes

* **frontend:** 「今回使う」「積んだ」の表記をヘッダーに一本化する ([#53](https://github.com/bamiyanapp/Camp-Stock/issues/53)) ([c8522f6](https://github.com/bamiyanapp/Camp-Stock/commit/c8522f65f0534ea90d80ad54d2f7de479aa8b8d5)), closes [#52](https://github.com/bamiyanapp/Camp-Stock/issues/52)

# [1.9.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.8.0...v1.9.0) (2026-08-14)


### Features

* **frontend:** ログイン中表記をアカウント画像にする ([#50](https://github.com/bamiyanapp/Camp-Stock/issues/50)) ([b9d7a31](https://github.com/bamiyanapp/Camp-Stock/commit/b9d7a3141553610292898925d664121de852300e)), closes [#49](https://github.com/bamiyanapp/Camp-Stock/issues/49)

# [1.8.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.7.2...v1.8.0) (2026-08-14)


### Features

* **frontend:** 自動ログアウトの理由をログイン画面に表示する ([#47](https://github.com/bamiyanapp/Camp-Stock/issues/47)) ([fcb40e6](https://github.com/bamiyanapp/Camp-Stock/commit/fcb40e6e3ff966db3e8d40cf18a8910c2854aa11)), closes [#45](https://github.com/bamiyanapp/Camp-Stock/issues/45)

## [1.7.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.7.1...v1.7.2) (2026-08-14)


### Bug Fixes

* **frontend:** authTokenの同期をuseEffectから同期的な呼び出しへ変更 ([#44](https://github.com/bamiyanapp/Camp-Stock/issues/44)) ([29c442b](https://github.com/bamiyanapp/Camp-Stock/commit/29c442bb6b36d25b50121ef2e340ad42c19e78d9)), closes [#43](https://github.com/bamiyanapp/Camp-Stock/issues/43)

## [1.7.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.7.0...v1.7.1) (2026-08-14)


### Bug Fixes

* **frontend:** Googleログイン失敗時のエラーを画面に表示する ([#39](https://github.com/bamiyanapp/Camp-Stock/issues/39)) ([b816fd2](https://github.com/bamiyanapp/Camp-Stock/commit/b816fd2db6222db351b1b110bbf4f95eb688cd5d)), closes [#38](https://github.com/bamiyanapp/Camp-Stock/issues/38)

# [1.7.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.6.0...v1.7.0) (2026-08-14)


### Features

* **backend:** キャンプをユーザー個別データにする ([#34](https://github.com/bamiyanapp/Camp-Stock/issues/34)) ([6e3ac0b](https://github.com/bamiyanapp/Camp-Stock/commit/6e3ac0b89b345efc2314057042df16cd911af357)), closes [#13](https://github.com/bamiyanapp/Camp-Stock/issues/13)

# [1.6.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.5.0...v1.6.0) (2026-08-14)


### Features

* **cd:** GOOGLE_OAUTH_CLIENT_IDの形式検証とハッシュ記録を追加 ([#36](https://github.com/bamiyanapp/Camp-Stock/issues/36)) ([b8dfbd4](https://github.com/bamiyanapp/Camp-Stock/commit/b8dfbd4b0338202ddf668ff660412f1693dfdaa6)), closes [#35](https://github.com/bamiyanapp/Camp-Stock/issues/35)

# [1.5.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.4.1...v1.5.0) (2026-08-14)


### Features

* **backend:** 持ち物マスタに編集ユーザー情報を保持する ([#30](https://github.com/bamiyanapp/Camp-Stock/issues/30)) ([6efd09d](https://github.com/bamiyanapp/Camp-Stock/commit/6efd09dc6055f61b30f12969af167e6a546565c2)), closes [#14](https://github.com/bamiyanapp/Camp-Stock/issues/14)

## [1.4.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.4.0...v1.4.1) (2026-08-14)


### Bug Fixes

* **cd:** GitHub SecretsのGOOGLE_CLIENT_ID参照名を実際の登録名に修正 ([#27](https://github.com/bamiyanapp/Camp-Stock/issues/27)) ([eab11e7](https://github.com/bamiyanapp/Camp-Stock/commit/eab11e7a16f8f3e51d80037f4a135f1a0d2416da)), closes [#26](https://github.com/bamiyanapp/Camp-Stock/issues/26)

# [1.4.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.3.0...v1.4.0) (2026-08-14)


### Features

* Googleアカウントによる認証を追加する ([#19](https://github.com/bamiyanapp/Camp-Stock/issues/19)) ([453f011](https://github.com/bamiyanapp/Camp-Stock/commit/453f011b704bbb854aaaa5accd4775e8480e9989)), closes [#3](https://github.com/bamiyanapp/Camp-Stock/issues/3)

# [1.3.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.2.3...v1.3.0) (2026-08-14)


### Features

* **cd:** 持ち物マスタの初期データをDynamoDBへ投入するワークフローを追加 ([#25](https://github.com/bamiyanapp/Camp-Stock/issues/25)) ([6820f22](https://github.com/bamiyanapp/Camp-Stock/commit/6820f22d5d58ae6e845cd7119cc4c21b43011cae)), closes [#24](https://github.com/bamiyanapp/Camp-Stock/issues/24)

## [1.2.3](https://github.com/bamiyanapp/Camp-Stock/compare/v1.2.2...v1.2.3) (2026-08-14)


### Bug Fixes

* **backend:** CORSプリフライト（OPTIONS）がLambdaで404になる問題を修正 ([#22](https://github.com/bamiyanapp/Camp-Stock/issues/22)) ([5601e10](https://github.com/bamiyanapp/Camp-Stock/commit/5601e10e8b028c832ae39b389985971e74a4f309)), closes [#17](https://github.com/bamiyanapp/Camp-Stock/issues/17)

## [1.2.2](https://github.com/bamiyanapp/Camp-Stock/compare/v1.2.1...v1.2.2) (2026-08-13)


### Bug Fixes

* **cd:** デプロイ後もブラウザに古いビルドがキャッシュされ続ける問題を修正 ([#21](https://github.com/bamiyanapp/Camp-Stock/issues/21)) ([286e419](https://github.com/bamiyanapp/Camp-Stock/commit/286e419fb1f32049e0ff5bc8f24605e3d8eb029c)), closes [#20](https://github.com/bamiyanapp/Camp-Stock/issues/20)

## [1.2.1](https://github.com/bamiyanapp/Camp-Stock/compare/v1.2.0...v1.2.1) (2026-08-13)


### Bug Fixes

* **backend:** POST/PUT/DELETEリクエストのCORSプリフライト失敗を修正 ([#18](https://github.com/bamiyanapp/Camp-Stock/issues/18)) ([892fcc4](https://github.com/bamiyanapp/Camp-Stock/commit/892fcc45d43dfbba3b2cfef05be7f7fdce5481d6)), closes [#17](https://github.com/bamiyanapp/Camp-Stock/issues/17)

# [1.2.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.1.0...v1.2.0) (2026-08-13)


### Features

* **frontend:** トップページにビルド日時も表示する ([#16](https://github.com/bamiyanapp/Camp-Stock/issues/16)) ([cb1e4de](https://github.com/bamiyanapp/Camp-Stock/commit/cb1e4de67db7d8a3fbf8dc0b5bfe7951fcb321dc)), closes [#15](https://github.com/bamiyanapp/Camp-Stock/issues/15)

# [1.1.0](https://github.com/bamiyanapp/Camp-Stock/compare/v1.0.0...v1.1.0) (2026-08-13)


### Features

* **frontend:** トップページに現在のアプリバージョンを表示する ([#12](https://github.com/bamiyanapp/Camp-Stock/issues/12)) ([1a210da](https://github.com/bamiyanapp/Camp-Stock/commit/1a210dadc1c8d087c35d0dc92f455003af8c8e1b))

# 1.0.0 (2026-08-13)


### Features

* **camp-stock:** キャンプ持ち物管理アプリのMVPを構築 ([#5](https://github.com/bamiyanapp/Camp-Stock/issues/5)) ([4fcd514](https://github.com/bamiyanapp/Camp-Stock/commit/4fcd5146f28db9cee528dcf2847290c40c40d1f2)), closes [#3](https://github.com/bamiyanapp/Camp-Stock/issues/3) [#1](https://github.com/bamiyanapp/Camp-Stock/issues/1) [#9](https://github.com/bamiyanapp/Camp-Stock/issues/9)
* **cd:** AWSへのCDパイプラインを実装 ([#7](https://github.com/bamiyanapp/Camp-Stock/issues/7)) ([59c2db8](https://github.com/bamiyanapp/Camp-Stock/commit/59c2db8e2eb2ae0df724a4189752d4091c00cc88)), closes [#3](https://github.com/bamiyanapp/Camp-Stock/issues/3) [#1](https://github.com/bamiyanapp/Camp-Stock/issues/1) [#6](https://github.com/bamiyanapp/Camp-Stock/issues/6)
