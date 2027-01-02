# dsh-power-loss-split

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,716** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-loss-split); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-power-loss-split` is an offline verification plugin for DeepSeek Harness (DSH) that checks power grid line-loss split sheets and assessment tables. Working on structured JSON/YAML tables, it verifies supply-minus-sales energy balance, line-loss rate arithmetic, and metering-point rollups, and supports optional utility-defined checks for loss-rate bands and three-phase unbalance.

> **Standards & Boundary Notice**: Built-in rules follow publicly documented line-loss calculation principles aligned with DL/T 686-2018 and GB/T 8170-2008. Because full standard texts are not freely distributed and are not bundled verbatim, all rule severities are capped at `warn` and `info`. Loss-rate target bands (`PL-003`) and three-phase unbalance limits (`PL-005`) are utility-specific metrics shipped as `0` (skipped by default). Findings highlight arithmetic and configuration discrepancies only and do not constitute formal regulatory or performance determinations.

![dsh-power-loss-split tool card screenshot](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PL-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/PL-001-unsafe.json`) via chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs
```

Expected output on the sample: `2 issue(s) — error 0, warn 2, info 0` and `skipped: 3`.

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Energy Balance & Loss-Rate Arithmetic (`PL-001`, `PL-002`)**: Checks `supplied − sold = loss` (`toleranceKwh: 0`) and `loss / supplied × 100 = lossRate` (`tolerancePoints: 0.01`).
- **Metering-Point Rollup Consistency (`PL-004`)**: Verifies that the sum of individual metering points reconciles with total sold or supplied energy.
- **Utility-Defined Threshold Checks (`PL-003`, `PL-005`)**: Optionally validates line-loss rates against `[minRate, maxRate]` and three-phase unbalance `(max − min) / max` against `maxUnbalancePercent`.
- **Per-Call Filtering**: Accepts per-invocation `rulesFile` and `only` overrides for targeted feeder or transformer-area audits.

## How It Works

The plugin reads a local JSON/YAML line-loss sheet (or inline `material` object) in offline read-only mode, loads the active YAML rule pack, evaluates energy balance, rate calculation, metering totals, and any enabled local thresholds, and returns a graded report to the DSH tool card.

![dsh-power-loss-split workflow diagram](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness with a structured tool-card display:

| Tool | Inputs | Output Summary |
|---|---|---|
| `power_loss_split` | `file` or `material` (one required), optional `rulesFile`, `only` | `issueCount`, severity counts (`error` / `warn` / `info`), discrepancy details, and `skipped` list |

See [docs/configuration.md](docs/configuration.md) for full parameter schemas and the complete 5-rule reference.

## Configuration

The three arithmetic consistency rules (`PL-001`, `PL-002`, `PL-004`) run out of the box. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) to enable utility thresholds or adjust tolerances:

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

All configuration options, default tolerances, and custom YAML examples are detailed in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no SCADA/AMI connections, external uploads, or file writes.
- **Severity Cap**: Without verbatim standard text for DL/T 686-2018, no rule emits `error`; arithmetic mismatches are capped at `warn`.
- **Input Scope**: Validates only numeric consistency within the supplied table; it cannot detect physical CT/PT ratio errors, unrecorded outages, or metering theft.
- **Security Policy**: Report security issues via [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Voltage-Tier Rule Packs**: Maintain separate YAML packs for 10 kV feeders and low-voltage transformer areas and pass the matching `rulesFile` per run.
- **Three-Phase Unbalance Monitoring**: Include A/B/C phase values in your input sheet and configure `maxUnbalancePercent` to activate `PL-005`.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for input schema and rounding guidance.

## FAQ

**Why are 3 rules skipped on the quickstart sample?**
`PL-003` (loss-rate band) and `PL-005` (three-phase unbalance) ship with zeroed thresholds because they represent internal utility KPIs; rules targeting optional sections not present in the sample are also skipped cleanly.

**How do I handle rounding differences in reported loss rates?**
`PL-002` defaults to `tolerancePoints: 0.01` percentage points. Adjust `tolerancePoints` or `toleranceKwh` in a custom `rulesFile` to match your reporting precision.

**Can I feed an Excel spreadsheet directly?**
The tool accepts JSON or YAML input directly. Convert Excel or CSV assessment sheets to JSON within DSH before calling `power_loss_split`.

## Ecosystem & Interoperability

`dsh-power-loss-split` belongs to the PerryLink DeepSeek Harness plugin family and works alongside `dsh-power-ticket-check` and `dsh-forecast-penalty`. See all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full check pipeline from the repository root:

```bash
pnpm install
pnpm run build
pnpm run check
```

See [CHANGELOG.md](CHANGELOG.md) for release notes. Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
