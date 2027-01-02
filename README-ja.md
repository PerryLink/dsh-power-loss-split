# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-power-loss-split` は、DeepSeek Harness（DSH）向けの電力系統線損配分表・評価表オフライン検証プラグインです。公開されている線損算定ロジックに基づき、構造化された JSON/YAML 評価表に対して供給量・販売量・線損量の収支整合、線損率の算術整合、計量点合計の一致を自動検証し、事業者独自基準による線損率許容帯や三相不平衡率の任意チェックもサポートします。

> **基準と境界に関する注記**：組み込みルールは DL/T 686-2018 および GB/T 8170-2008 の公開計算口径に準拠しています。規格本文が無料公開されておらず逐語引用を含まないため、すべてのルールの重大度は `warn` および `info` を上限としています。線損率評価帯（`PL-003`）および三相不平衡上限（`PL-005`）は事業者内部指標のため出荷時 `0`（既定でスキップ）です。検出結果は算術・口径差の注意喚起であり、正式な系統評価結論を構成するものではありません。

![dsh-power-loss-split ツールカード](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### インストール直後に試す一言

> 同梱サンプルでチェックを実行し、検出件数と重大度レベルを教えてください。

*(同梱サンプル：`samples/quickstart/input/PL-001-unsafe.json`)*

2. 同梱サンプル（`samples/quickstart/input/PL-001-unsafe.json`）をチャットで試すか、リポジトリ直下でスクリプトを実行します：

```bash
node samples/quickstart/run.mjs
```

期待される出力は `2 issue(s) — error 0, warn 2, info 0` および `skipped: 3` です。

![クイックスタート実行結果](docs/assets/quickstart.png)

## 主な機能

- **電力量収支・線損率検証（`PL-001`、`PL-002`）**：`供給量 − 販売量 = 線損量`（既定許容差 `0 kWh`）および `線損量 ÷ 供給量 × 100 = 線損率`（既定許容差 `0.01` ポイント）を検証します。
- **計量点合計整合チェック（`PL-004`）**：各計量点・子メーターの合計が総販売量または総供給量と一致するか確認します。
- **事業者独自 KPI の任意チェック（`PL-003`、`PL-005`）**：カスタム `rulesFile` で `[minRate, maxRate]` や三相不平衡率上限 `maxUnbalancePercent` を設定できます。
- **呼び出し単位のフィルタリング**：実行ごとに `rulesFile` と `only` を指定し、系統や変圧器エリア単位で重点検証できます。

## 動作の仕組み

ローカルの JSON/YAML 線損表（またはインライン `material` オブジェクト）をオフライン読み取り専用で読み込み、有効な YAML ルールパックに従って収支・線損率・計量点合計を算出し、超過項目とスキップ理由を DSH ツールカードへ返却します。

![dsh-power-loss-split ワークフロー図](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録し、構造化カードで結果を表示します：

| ツール名 | 主な入力 | 出力概要 |
|---|---|---|
| `power_loss_split` | `file` または `material`（いずれか必須）、任意の `rulesFile`、`only` | `issueCount`、重大度集計（`error` / `warn` / `info`）、差異詳細、`skipped` 一覧 |

詳細なスキーマと全 5 ルールは [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

`PL-001`、`PL-002`、`PL-004` の 3 つの算術整合チェックは設定不要で動作します。事業者基準を有効にする場合は `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ミリ秒）を設定します：

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

全設定項目とサンプル YAML は [docs/configuration.md](docs/configuration.md) に記載されています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` を宣言し、外部通信やファイル書き込みを行いません。
- **重大度上限**：DL/T 686-2018 本文を同梱しないため `error` は出力せず、算術不一致は最大 `warn` です。
- **入力前提**：入力表の数値整合のみを検証し、CT/PT 倍率誤りや盗電、検針漏れなどの物理要因は検出できません。
- **セキュリティ報告**：脆弱性の報告手順は [SECURITY.md](SECURITY.md) を参照してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **対応環境**：Windows、macOS、Linux（純粋 ESM、実行時外部依存なし）

## 拡張と応用

- **電圧階級別ルールパック**：10 kV 系統用と低圧配電エリア用で別々の YAML ルールを管理し、実行時に `rulesFile` を切り替えます。
- **三相不平衡監視**：入力表に A/B/C 相電力量を追加し、`maxUnbalancePercent` を設定すると `PL-005` が有効になります。
- **トラブルシューティング**：入力形式や丸め誤差の対処は [TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**クイックスタートのサンプルで 3 ルールがスキップされるのはなぜですか？**
`PL-003`（線損率許容帯）と `PL-005`（三相不平衡）は事業者内部 KPI のため既定値が `0` になっており、未設定または該当データ欠如時は安全にスキップされます。

**線損率の丸め誤差が出る場合はどうすればよいですか？**
`PL-002` の既定許容差は `tolerancePoints: 0.01`（0.01 ポイント）です。カスタム `rulesFile` で `tolerancePoints` や `toleranceKwh` を調整してください。

**Excel ファイルを直接読み込めますか？**
直接受け付けるのは JSON/YAML です。DSH セッション内で Excel/CSV を JSON に変換してから `power_loss_split` を呼び出してください。

## エコシステムと相互運用

`dsh-power-loss-split` は PerryLink が保守する DeepSeek Harness プラグインファミリーの一員であり、`dsh-power-ticket-check` や `dsh-forecast-penalty` と連携できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

リポジトリ直下で依存関係のインストール、ビルド、全検証を実行します：

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。本プロジェクトは [Apache-2.0](LICENSE) ライセンスの下で公開されています。
