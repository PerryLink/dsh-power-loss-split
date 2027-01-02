# dsh-power-loss-split

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,716**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-loss-split)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-power-loss-split` 是面向 DeepSeek Harness（DSH）的线损电量拆分与考核表离线核对插件。它参照电力网线损公开计算口径，对结构化线损考核表（JSON / YAML）自动复核供售电量平衡、线损率算术一致性、各计量点电量加总，并支持按单位内部指标校验线损率考核区间与三相不平衡度。

> **依据与边界声明**：内置规则参照 DL/T 686-2018《电力网电能损耗计算导则》及 GB/T 8170-2008 公开计算口径。因相关标准正文未免费公开、本插件未取得逐字条文，所有规则严重级封顶为 `warn` 与 `info`；线损率考核区间（`PL-003`）及三相不平衡上限（`PL-005`）属企业内部考核指标，出厂置零默认跳过。核对结果仅提示算术与口径差异，不构成电网线损定性考核结论。

![dsh-power-loss-split 工具卡片截图](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/PL-001-unsafe.json`，零准备直接可测)*


2. 使用自带样例（`samples/quickstart/input/PL-001-unsafe.json`）在对话中试跑，或在仓库根目录执行本地脚本：

```bash
node samples/quickstart/run.mjs
```

样例核对预期输出 `2 issue(s) — error 0, warn 2, info 0` 与 `skipped: 3`。

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **供售电量与线损率复核（`PL-001`、`PL-002`）**：验证 `供电量 − 售电量 = 线损电量`（默认容差 `0 kWh`）与 `线损电量 ÷ 供电量 × 100 = 线损率`（默认容差 `0.01` 个百分点）。
- **计量点加总一致性检查（`PL-004`）**：核对各分表/计量点电量合计是否与汇总售电量或供电量一致。
- **企业考核指标可选校验（`PL-003`、`PL-005`）**：支持在本地规则文件中配置线损率合理区间 `[minRate, maxRate]` 及三相不平衡度 `(max − min) / max` 上限 `maxUnbalancePercent`。
- **单次调用灵活过滤**：工具支持传入单次 `rulesFile` 与 `only` 参数，便于按台区、线路或考核周期定向复核。

## 工作原理

插件以离线只读方式解析用户提供的 JSON/YAML 线损拆分表（或内联 `material` 对象），按内置或自定义 YAML 规则逐项执行电量守恒、线损率与分项加总验算，并将超差项、计算差值与跳过原因汇总返回至 DSH 工具卡片。

![dsh-power-loss-split 工作流程图](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在界面中渲染分级核对卡片：

| 工具名 | 主要输入 | 输出摘要 |
|---|---|---|
| `power_loss_split` | `file` 或 `material`（二选一），可选 `rulesFile`、`only` | `issueCount`、分级统计（`error` / `warn` / `info`）、超差明细与 `skipped` 列表 |

完整参数表与 5 条规则详情见 [docs/configuration.md](docs/configuration.md)。

## 配置

开箱即用即可执行 `PL-001`、`PL-002`、`PL-004` 三条算术守恒核对。如需启用企业考核区间（`PL-003`）或三相不平衡上限（`PL-005`），可在 DSH 插件配置中指定自定义 `rulesFile`，或使用 `disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

完整配置项、容差参数与自定义规则样例请参阅 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不连接电网采集系统、不上传考核数据、不修改源文件。
- **无强制性条文背书**：因未取得 DL/T 686-2018 逐字正文，不输出 `error` 级别结论，所有算术偏差最高报 `warn`。
- **数据前置假设**：仅基于输入表中的数值字段复核，无法识别表计倍率错误、窃电或采集漏抄等物理原因。
- **安全反馈**：安全漏洞上报方式见 [SECURITY.md](SECURITY.md)。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **按电压等级或台区定制阈值**：为 10 kV 线路、低压台区分别维护独立的规则 YAML，在调用 `power_loss_split` 时通过 `rulesFile` 切换 `minRate`/`maxRate` 与 `toleranceKwh`。
- **三相不平衡度监测**：在输入表中补充 A/B/C 三相电量并在规则文件配置 `maxUnbalancePercent`，即可自动启用 `PL-005`。
- **故障排查**：常见输入格式与容差问题见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么默认样例输出中有 3 条规则被跳过？**
`PL-003`（线损率区间）与 `PL-005`（三相不平衡度）出厂阈值为 `0` 且属企业内部指标，未配置自定义规则时默认跳过；若输入样例未提供分项计量点或三相数据，对应规则也会自动跳过。

**线损率计算出现四舍五入差异怎么办？**
`PL-002` 默认提供 `tolerancePoints: 0.01`（0.01 个百分点）的容差，如单位报表保留位数不同，可在自定义 `rulesFile` 中调整 `tolerancePoints` 或 `toleranceKwh`。

**是否支持直接读取 Excel 线损报表？**
插件仅直接读取 JSON/YAML 结构化数据，可在 DSH 会话中先将 Excel/CSV 考核表转为 JSON 再调用本工具。

## 生态与互操作

`dsh-power-loss-split` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与电力工作票核对（`dsh-power-ticket-check`）、预测偏差考核（`dsh-forecast-penalty`）等能源电力类插件组合使用。全部 99 个插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

在仓库目录运行以下命令完成安装、构建与完整校验：

```bash
pnpm install
pnpm run build
pnpm run check
```

版本变更记录见 [CHANGELOG.md](CHANGELOG.md)。本项目遵循 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
