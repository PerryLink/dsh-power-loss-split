# Line-Loss Split Check (`dsh-power-loss-split`)

An offline, read-only verification plugin for DeepSeek Harness (DSH) that checks power grid line-loss split sheets and assessment tables (JSON/YAML) for energy balance, line-loss rate arithmetic, and metering-point rollups, with optional utility-defined loss-rate bands and three-phase unbalance checks.

## Core Capabilities

- **Energy Balance & Loss-Rate Arithmetic (`PL-001`, `PL-002`)**: Verifies `supplied − sold = loss` (default `toleranceKwh: 0`) and `loss / supplied × 100 = lossRate` (default `tolerancePoints: 0.01`).
- **Metering-Point Rollup Consistency (`PL-004`)**: Confirms individual metering-point totals reconcile with aggregate sold or supplied energy.
- **Optional Utility KPIs (`PL-003`, `PL-005`)**: Supports custom `rulesFile` thresholds for `[minRate, maxRate]` and three-phase unbalance `(max − min) / max` (`maxUnbalancePercent`).
- **Per-Call Filtering**: Accepts per-run `rulesFile` and `only` overrides for targeted feeder or transformer-area audits.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

Run the bundled sample (`samples/quickstart/input/PL-001-unsafe.json`) in chat right after installation:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; reads only user-specified local JSON/YAML sheets or inline `material` objects, with zero external calls or file writes.
- **Standards & Severity Cap**: Aligned with publicly documented DL/T 686-2018 and GB/T 8170-2008 calculation principles. Because verbatim standard texts are not bundled, all severities are capped at `warn`/`info`, and `PL-003`/`PL-005` ship zeroed (skipped by default). Findings highlight arithmetic discrepancies only and do not constitute formal regulatory determinations.
