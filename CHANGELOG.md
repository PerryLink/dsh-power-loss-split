# Changelog

## [Unreleased]

## [0.3.16] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.3.15] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.3.14] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.3.13] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.12] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.11] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.3.10] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.9] - 2026-12-15

### Fixed

- Docs: the five-language README install intro no longer claims `0.3.1` was published on npm; it now states the npm release lag: registry latest=0.3.2 (as of 2026-12-14), local version 0.3.8 published as a GitHub Release, npm channel follow-up pending. No code/API change.

## [0.3.8] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `power_loss_split` output on `samples/quickstart/input/PL-001-unsafe.json` (0 errors, 2 warnings: PL-001 loss energy off by 500 kWh, PL-002 loss rate off by 0.4167 pp; 3 of 5 rules skipped with reasons). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.3.8 (the Spanish / Portuguese / Hindi READMEs gain their missing current-version line). `package.json#files` lists the new png explicitly. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.3.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.3.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.3.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.3.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.0] - 2026-11-13

0.2.12 was cut from `main` after 0.2.11 had already been published from
`reconcile-yaml`, but the eight commits behind 0.2.11 were never merged into
`main`. 0.2.12 therefore contained only the dependabot updates and was a
functional regression against 0.2.11. 0.3.0 merges those commits back into
`main` and restores the 0.2.11 feature set.

### Added

- Report execution accounting: `execution.total`, `executed`, `skipped`, `manual`
  and `unsupported` are part of the canonical report and the model-facing view,
  so a completed check that found no difference is distinguishable from one that
  never ran.
- Rules whose check kind has no engine implementation are counted as
  `unsupported` instead of being folded into the skipped count.
- `Locator.table` names the source table, participates in the stable issue id and
  is included in the rendered location.
- `capability.json` (tier `L1-lite`) ships with the package and records the
  supported input formats, outputs, rule count and honest limits.

### Fixed

- A rule that executed and found no difference is no longer reported in
  `skipped` or labelled "未执行".

### Changed

- The 0.2.12 dev-dependency updates are retained (`@deepseek-ai/cordis` 4.1.0,
  `@deepseek-ai/schemastery` 3.19.0, `tsdown` 0.23.7,
  `@deepseek-ai/dsh-package-manifest` 0.2.1-rc.5).
- No rule-pack or tool-signature change. The five-language README set and its
  `check:readmes` gate are unchanged.

## [0.2.12] - 2026-11-13

> **Not included: the 0.2.11 changes.** This release was cut from `main`; the
> eight `reconcile-yaml` commits behind 0.2.11 had never been merged, so 0.2.12
> shipped only the dev-dependency bumps below and is a functional regression
> against 0.2.11. 0.3.0 restores those features.

### Changed

- Dev dependencies: `@deepseek-ai/cordis` 4.0.5 → 4.1.0, `@deepseek-ai/schemastery` 3.18.5 → 3.19.0 and `tsdown` 0.23.1 → 0.23.7 (#18); `@deepseek-ai/dsh-package-manifest` 0.2.1-rc.2 → 0.2.1-rc.5 (#17). No rule-pack, report-shape or tool-signature change.

## [0.2.11] - 2026-11-10

Published from `reconcile-yaml`. The commits behind this release did not land on
`main`; they are merged and restored in 0.3.0 (execution accounting, a separate
`unsupported` count, `Locator.table`, the executed-clean fix and
`capability.json`).

## [0.2.9] - 2026-10-18

### Changed

- Move `tsdown` and `typescript` from runtime dependencies to devDependencies; a published checker no longer pulls a build chain into the profile. Same rollout as the 0.2.11 pilot.

## [0.2.8] - 2026-10-18

### Changed

- Move the Install section to the first screen in all five READMEs.

## [0.2.7] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the checker’s own output; `screenshots.json` is an object array and `capture.json` records the storyboard.

## [0.2.6] - 2026-10-18

### Fixed

- **`check:citations` covers all excerpts, including `alsoBasis`.** Every `excerpt` is checked, including `alsoBasis`; excerpts explicitly marked “未逐字取得” are placeholders, not quotations.

## 0.2.5 - 2026-10-18

- Fix: a rule that executed and found no difference is no longer placed in `skipped`. The report view labels only genuinely unexecuted rules as “未执行的检查”; `skippedCount` no longer counts executed-clean rules.


## 0.2.4 - 2026-10-17

- Compatibility: declare `engines.dsh` `>=0.2.1-0 <0.3.0`; move `@deepseek-ai/dsh-*` devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.
- Docs: the compatibility table no longer claims `engines.dsh` is undeclared; drop the retired `both` tool mode.


## 0.2.3

- Add a demo card to the README: one terminal shot of this plugin's real output
  over its own test fixture, plus the DSH Market badge.

  The card is generated by running this repository's check core over a committed
  fixture and rendering the report it returned, so the findings, rule ids, cited
  documents and "not obtained" notes are the plugin's own output rather than an
  artist's impression. In a family whose claim is that it never fabricates a
  citation, a hand-drawn screenshot would undercut the thing being demonstrated.

  Added to all five READMEs together, which `check:readmes` requires.


## 0.2.2

- Rework the README first screen. The H1 now names what the plugin checks rather
  than repeating the package name, and a question-and-answer table and a standards
  table come before the boundary paragraph.

  The substance is unchanged and the boundary paragraph is verbatim: in a
  compliance tool that paragraph is what stops a wrong "pass" being read as
  approval, so it moved rather than shrank. What changed is the order - a reader
  or an extractor previously met eleven badges, an install command and a
  disclaimer before learning what the plugin does. The Q&A rows are derived from
  each plugin's own rules and the standards table from the rule pack's
  `document`/`number` fields, so no answer and no standard is hand-typed.

  All five languages were restructured together; `check:readmes` holds them to the
  same section count, install command and configuration keys.

## 0.2.1

- Ship `CHANGELOG.md` and `SECURITY.md` inside the package. `files` is an
  allowlist and neither was on it, so no release note had ever reached anyone
  who installed this package, and npm had no changelog section to show.
## 0.2.0

- Release infrastructure brought to the family standard: `verify:self-contained`,
  `check:lockfile`, `check:readmes` and `check:citations` gates, a `prepublishOnly` that
  re-runs the whole chain, SECURITY.md, dependabot, and the OpenSSF Scorecard workflow.
- `check:citations` enforces the rule this pack's own header states: every `excerpt`
  must be a verbatim quotation, findable in `rules/evidence/`. Rules that are not
  traceable yet are listed in `rules/citations-baseline.json`, and that file can only
  shrink - anything new has to be sourced before it can land.
- The README install command now names the published package instead of a local tarball.
- Five-language READMEs hold the same section count and the same configuration keys.
- Rule pack: 5 rules across PL-001..PL-005.
- Licensed Apache-2.0.


