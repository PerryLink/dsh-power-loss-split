# dsh-power-loss-split 配置与规则参考

本文档汇总 `dsh-power-loss-split` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/power-loss-split.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-power-loss-split` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | 内置 `rules/power-loss-split.yaml` | 自定义规则集 YAML 文件路径，用于配置考核区间或覆盖默认容差 |
| `disabledRules` | `string[]` | `[]` | 按规则编号屏蔽不需要执行的规则（如 `["PL-005"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；非空时优先于 `disabledRules` |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过规则补充单位内部口径说明，原样写入报告 |
| `timeoutMs` | `number` | `120000` | 单次核对执行的超时上限（毫秒） |

## 工具输入参数（`power_loss_split`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地线损电量拆分与考核表文件路径（JSON / YAML） |
| `material` | `object` | 与 `file` 二选一 | 直接传入的线损拆分结构化对象 |
| `rulesFile` | `string` | 否 | 单次调用覆盖插件级的规则文件相对或绝对路径 |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号列表 |

## 内置规则清单

> 参照 DL/T 686-2018《电力网电能损耗计算导则》及 GB/T 8170-2008 公开计算口径。因标准正文未免费公开、未取得逐字条文，所有规则默认级别封顶为 `warn`/`info`；线损考核阈值与三相不平衡上限属企业内部指标，出厂置零默认跳过。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `PL-001` | `warn` | principle | 复核电量平衡：`供电量 − 售电量 = 线损电量` | `toleranceKwh: 0` |
| `PL-002` | `warn` | principle | 复核线损率：`线损电量 ÷ 供电量 × 100 = 线损率` | `tolerancePoints: 0.01`（百分点） |
| `PL-003` | `info` | local | 校验线损率是否落在单位配置的 `[minRate, maxRate]` 考核区间内 | `minRate: 0`、`maxRate: 0`（出厂留空，默认 `skipped`） |
| `PL-004` | `warn` | principle | 复核各计量点电量加总是否等于售电量或供电量 | `toleranceKwh: 0` |
| `PL-005` | `info` | local | 复核三相不平衡度 `(max − min) / max` 是否低于配置上限 | `maxUnbalancePercent: 0`（出厂留空且需提供 A/B/C 三相数据，默认 `skipped`） |

## 自定义规则示例

```yaml
# custom-power-loss-rules.yaml
rules:
  - id: PL-003
    severity: warn
    params:
      minRate: 1.5
      maxRate: 6.0
  - id: PL-005
    severity: warn
    params:
      maxUnbalancePercent: 15
```
