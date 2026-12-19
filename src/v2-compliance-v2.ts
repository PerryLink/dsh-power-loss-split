export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PowerLossAllocationItem {
  accountId: string;
  allocatedKwh: number;
}

export interface PowerLossSplitPayload {
  billingPeriod?: string;
  totalLossKwh?: number;
  allocations?: readonly PowerLossAllocationItem[];
  toleranceKwh?: number;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-power-loss-split';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const POWER_LOSS_SPLIT_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PLS-001',
    title: '线损分摊电量守恒与容差校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'PLS-002',
    title: '异常负分摊与账期完整性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePowerLossSplit(
  payload: PowerLossSplitPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const tolerance = payload.toleranceKwh ?? 0.5;

  if (!payload.billingPeriod || payload.billingPeriod.trim().length === 0) {
    findings.push({
      ruleId: 'PLS-002',
      title: '异常负分摊与账期完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'billingPeriod',
      message: '缺少电费结算账期标识。',
    });
  }

  const allocations = payload.allocations ?? [];
  let sumAllocated = 0;
  for (const item of allocations) {
    if (item.allocatedKwh < 0) {
      findings.push({
        ruleId: 'PLS-002',
        title: '异常负分摊与账期完整性校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `allocations.${item.accountId}`,
        message: `户号 ${item.accountId} 出现负分摊电量（${item.allocatedKwh} kWh），需核查表计抄见数据。`,
      });
    }
    sumAllocated += item.allocatedKwh;
  }

  if (payload.totalLossKwh !== undefined) {
    const diff = Math.abs(sumAllocated - payload.totalLossKwh);
    if (diff > tolerance) {
      findings.push({
        ruleId: 'PLS-001',
        title: '线损分摊电量守恒与容差校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: 'totalLossKwh',
        message: `分摊合计 ${sumAllocated.toFixed(2)} kWh 与总损耗 ${payload.totalLossKwh.toFixed(2)} kWh 偏差 ${diff.toFixed(2)} kWh，超过容差 ${tolerance} kWh。`,
      });
    }
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-power-loss-split',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(POWER_LOSS_SPLIT_RULES, now),
    findings,
    disclaimer: '本结果仅为变损/线损分摊数值预检参考，不替代供电企业正式电费结算清单。',
  };
}
