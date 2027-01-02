# dsh-power-loss-split

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-power-loss-split`은 DeepSeek Harness(DSH)용 전력망 선로손실 배분 및 평가표 오프라인 검증 플러그인입니다. 공개된 선로손실 계산 원칙에 따라 구조화된 JSON/YAML 평가표의 공급·판매 전력량 수지, 선로손실률 산술 일관성, 계량점 합계 일치를 자동 검증하며, 기관 내부 기준에 따른 선로손실률 구간 및 3상 불평형률 선택 점검을 지원합니다.

> **기준 및 경계 안내**: 내장 규칙은 DL/T 686-2018 및 GB/T 8170-2008의 공개 계산 기준을 참조합니다. 표준 원문이 무료 공개되지 않아 원문 조항을 포함하지 않으므로 모든 규칙의 심각도는 `warn`과 `info`로 제한됩니다. 선로손실률 평가 구간(`PL-003`)과 3상 불평형 상한(`PL-005`)은 내부 지표로 출고 시 `0`(기본 건너뜀)으로 설정됩니다. 결과는 산술 및 기준 차이 안내용이며 공식 평가 결론을 대체하지 않습니다.

![dsh-power-loss-split 도구 카드](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

### 설치 후 바로 해볼 첫 질문

> 내장 샘플로 이 검사를 실행해서 발견된 이슈 개수와 심각도를 알려줘.

*(내장 샘플: `samples/quickstart/input/PL-001-unsafe.json`)*

2. 대화에서 내장 샘플(`samples/quickstart/input/PL-001-unsafe.json`)을 실행하거나 저장소 루트에서 로컬 스크립트를 실행합니다:

```bash
node samples/quickstart/run.mjs
```

예상 출력은 `2 issue(s) — error 0, warn 2, info 0` 및 `skipped: 3`입니다.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **전력량 수지 및 선로손실률 검증(`PL-001`, `PL-002`)**: `공급량 − 판매량 = 손실량`(기본 허용오차 `0 kWh`)과 `손실량 ÷ 공급량 × 100 = 손실률`(기본 허용오차 `0.01` 퍼센트포인트)을 검증합니다.
- **계량점 합계 일관성 점검(`PL-004`)**: 개별 계량점 전력량 합계가 총 판매량 또는 공급량과 일치하는지 확인합니다.
- **기관 내부 지표 선택 검증(`PL-003`, `PL-005`)**: 사용자 정의 `rulesFile`에서 `[minRate, maxRate]`와 3상 불평형 상한 `maxUnbalancePercent`를 구성할 수 있습니다.
- **호출 단위 필터링**: 실행 시 `rulesFile`과 `only`를 전달해 배전선로나 변압기 구역별로 맞춤 점검할 수 있습니다.

## 작동 방식

플러그인은 로컬 JSON/YAML 선로손실표(또는 인라인 `material` 객체)를 오프라인 읽기 전용으로 파싱하고, 활성 YAML 규칙 팩에 따라 수지·손실률·합계를 계산하여 초과 항목과 건너뜀 사유를 DSH 도구 카드로 반환합니다.

![dsh-power-loss-split 워크플로](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록하고 등급별 카드로 결과를 표시합니다:

| 도구명 | 주요 입력 | 출력 요약 |
|---|---|---|
| `power_loss_split` | `file` 또는 `material`(택1), 선택 `rulesFile`, `only` | `issueCount`, 심각도 집계(`error` / `warn` / `info`), 차이 상세 및 `skipped` 목록 |

전체 파라미터 스키마와 5개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

`PL-001`, `PL-002`, `PL-004` 세 가지 산술 일관성 규칙은 별도 설정 없이 바로 동작합니다. 기관 내부 지표를 활성화하거나 허용오차를 조정하려면 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000` ms)를 설정합니다:

```yaml
dsh-power-loss-split:
  rulesFile: ./custom-power-loss-rules.yaml
  disabledRules:
    - PL-005
```

전체 설정 항목과 예시는 [docs/configuration.md](docs/configuration.md)에서 확인할 수 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`을 선언하며 외부 연동이나 파일 수정을 수행하지 않습니다.
- **심각도 상한**: DL/T 686-2018 원문을 포함하지 않으므로 `error`를 출력하지 않으며 최대 `warn`까지만 보고합니다.
- **입력 범위 제한**: 입력표의 수치 일관성만 검증하며 계기 배율 오류, 도전, 검침 누락 등 물리적 원인은 판별하지 못합니다.
- **보안 제보**: 취약점 보고 절차는 [SECURITY.md](SECURITY.md)를 확인하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 외부 의존성 없음)

## 확장 및 고급 활용

- **전압 등급별 규칙 팩**: 10 kV 선로와 저압 구역별 YAML 규칙을 별도로 유지하고 호출 시 `rulesFile`로 전환합니다.
- **3상 불평형 모니터링**: 입력표에 A/B/C 상 전력량을 추가하고 `maxUnbalancePercent`를 설정하면 `PL-005`가 활성화됩니다.
- **문제 해결**: 입력 스키마와 반올림 오차 안내는 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참고하세요.

## FAQ

**샘플 실행 시 3개 규칙이 건너뛰어지는 이유는 무엇인가요?**
`PL-003`(손실률 구간)과 `PL-005`(3상 불평형)는 내부 KPI로 기본 임계값이 `0`이며, 미설정 상태이거나 해당 필드가 없으면 자동으로 건너뜁니다.

**손실률 반올림 차이가 발생하면 어떻게 하나요?**
`PL-002`의 기본 허용오차는 `tolerancePoints: 0.01`(0.01 퍼센트포인트)입니다. 사용자 정의 `rulesFile`에서 `tolerancePoints` 또는 `toleranceKwh`를 조정하세요.

**Excel 파일을 직접 입력할 수 있나요?**
플러그인은 JSON/YAML만 직접 읽습니다. DSH 세션에서 Excel/CSV를 JSON으로 변환한 뒤 `power_loss_split`을 호출하세요.

## 생태계 및 상호운용성

`dsh-power-loss-split`은 PerryLink가 관리하는 DeepSeek Harness 플러그인 패밀리의 일부이며 `dsh-power-ticket-check`, `dsh-forecast-penalty`와 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

저장소 루트에서 설치, 빌드 및 전체 검증을 실행합니다:

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md)에 기록되어 있으며, [Apache-2.0](LICENSE) 라이선스를 따릅니다.
