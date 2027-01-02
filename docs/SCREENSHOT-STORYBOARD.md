# `dsh-power-loss-split` 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场展示与 README 视觉资产补拍（推荐分辨率 `1440×900`，脱敏样例数据）。

## 镜头 1：工具卡片与分级告警总览（已有实拍：`docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png`）
- **输入样例**：`samples/quickstart/input/PL-001-unsafe.json`
- **展示重点**：`power_loss_split` 工具卡片清晰呈现 `2 issue(s) — error 0, warn 2, info 0` 与 `skipped: 3`，高亮 `PL-001` / `PL-002` 差值与 `warn` 封顶说明。

## 镜头 2：快速上手首跑与脚本复核（已有实拍：`docs/assets/quickstart.png`）
- **操作步骤**：运行首跑提示词或执行 `node samples/quickstart/run.mjs`。
- **展示重点**：零准备即可完成供售电量平衡与线损率复核，明确给出跳过原因（`PL-003` / `PL-005` 未配置企业指标）。

## 镜头 3：自定义规则与台区阈值扩展（可选补拍）
- **操作步骤**：在自定义 `rulesFile` 中启用 `minRate` / `maxRate` 与 `maxUnbalancePercent` 后再次运行 `power_loss_split`。
- **展示重点**：展示按 10 kV 线路或低压台区分档切换规则集的扩展能力，以及纯离线只读权限标识（`network: false`）。
