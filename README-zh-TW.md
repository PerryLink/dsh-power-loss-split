# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-power-loss-split` 是面向 DeepSeek Harness（DSH）的線損電量拆分與考核表離線核對外掛。本外掛參照電力網線損公開計算口徑，對結構化線損考核表（JSON / YAML）自動覆核供售電量平衡、線損率算術一致性與各計量點電量加總，並支援依單位內部指標檢核線損率考核區間與三相不平衡度。

> **依據與邊界聲明**：內建規則參照 DL/T 686-2018《電力網電能損耗計算導則》及 GB/T 8170-2008 公開計算口徑。因相關標準正文未免費公開、本外掛未取得逐字條文，所有規則嚴重級封頂為 `warn` 與 `info`；線損率考核區間（`PL-003`）及三相不平衡上限（`PL-005`）屬企業內部考核指標，出廠置零預設跳過。核對結果僅提示算術與口徑差異，不構成電網線損定性考核結論。

![dsh-power-loss-split 工具卡片截圖](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### 裝完後第一句試試

> 用內建範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(內建範例路徑：`samples/quickstart/input/PL-001-unsafe.json`，零準備直接可測)*

2. 使用內建範例（`samples/quickstart/input/PL-001-unsafe.json`）在對話中試跑，或在儲存庫根目錄執行本機腳本：

```bash
node samples/quickstart/run.mjs
```

範例核對預期輸出 `2 issue(s) — error 0, warn 2, info 0` 與 `skipped: 3`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **供售電量與線損率覆核（`PL-001`、`PL-002`）**：驗證 `供電量 − 售電量 = 線損電量`（預設容差 `0 kWh`）與 `線損電量 ÷ 供電量 × 100 = 線損率`（預設容差 `0.01` 個百分點）。
- **計量點加總一致性檢查（`PL-004`）**：核對各分表／計量點電量合計是否與彙總售電量或供電量一致。
- **企業考核指標可選檢核（`PL-003`、`PL-005`）**：支援於本機規則檔中設定線損率合理區間 `[minRate, maxRate]` 及三相不平衡度 `(max − min) / max` 上限 `maxUnbalancePercent`。
- **單次呼叫彈性過濾**：工具支援傳入單次 `rulesFile` 與 `only` 參數，便於依台區、線路或考核週期定向覆核。

## 工作原理

外掛以離線唯讀方式解析使用者提供的 JSON/YAML 線損拆分表（或內聯 `material` 物件），依內建或自訂 YAML 規則逐項執行電量守恆、線損率與分項加總驗算，並將超差項、計算差值與跳過原因彙總回傳至 DSH 工具卡片。

![dsh-power-loss-split 工作流程圖](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，並在介面中渲染分級核對卡片：

| 工具名 | 主要輸入 | 輸出摘要 |
|---|---|---|
| `power_loss_split` | `file` 或 `material`（二選一），可選 `rulesFile`、`only` | `issueCount`、分級統計（`error` / `warn` / `info`）、超差明細與 `skipped` 清單 |

完整參數表與 5 條規則詳情見 [docs/configuration.md](docs/configuration.md)。

## 設定

開箱即用即可執行 `PL-001`、`PL-002`、`PL-004` 三條算術守恆核對。如需啟用企業考核區間（`PL-003`）或三相不平衡上限（`PL-005`），可在 DSH 外掛設定中指定自訂 `rulesFile`，或使用 `disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

完整設定項、容差參數與自訂規則範例請參閱 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不連接電網採集系統、不上傳考核資料、不修改原始檔案。
- **無強制性條文背書**：因未取得 DL/T 686-2018 逐字正文，不輸出 `error` 級別結論，所有算術偏差最高報 `warn`。
- **資料前置假設**：僅基於輸入表中的數值欄位覆核，無法辨識表計倍率錯誤、竊電或採集漏抄等物理原因。
- **安全回報**：安全漏洞通報方式見 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部相依）

## 擴充與進階

- **依電壓等級或台區客製閾值**：為 10 kV 線路、低壓台區分別維護獨立規則 YAML，呼叫 `power_loss_split` 時透過 `rulesFile` 切換 `minRate`/`maxRate` 與 `toleranceKwh`。
- **三相不平衡度監測**：在輸入表中補充 A/B/C 三相電量並於規則檔設定 `maxUnbalancePercent`，即可自動啟用 `PL-005`。
- **故障排除**：常見輸入格式與容差問題見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為何預設範例輸出中有 3 條規則被跳過？**
`PL-003`（線損率區間）與 `PL-005`（三相不平衡度）出廠閾值為 `0` 且屬企業內部指標，未設定自訂規則時預設跳過；若輸入範例未提供分項計量點或三相資料，對應規則亦會自動跳過。

**線損率計算出現四捨五入差異怎麼辦？**
`PL-002` 預設提供 `tolerancePoints: 0.01`（0.01 個百分點）容差，如單位報表保留位數不同，可在自訂 `rulesFile` 中調整 `tolerancePoints` 或 `toleranceKwh`。

**是否支援直接讀取 Excel 線損報表？**
外掛僅直接讀取 JSON/YAML 結構化資料，可在 DSH 工作階段中先將 Excel/CSV 考核表轉為 JSON 再呼叫本工具。

## 生態與互操作

`dsh-power-loss-split` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與電力工作票核對（`dsh-power-ticket-check`）、預測偏差考核（`dsh-forecast-penalty`）等能源電力類外掛組合使用。完整外掛清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

在儲存庫目錄執行以下命令完成安裝、建置與完整驗證：

```bash
pnpm install
pnpm run build
pnpm run check
```

版本變更紀錄見 [CHANGELOG.md](CHANGELOG.md)。本專案遵循 [Apache-2.0](LICENSE) 授權條款。
