import { describe, it, expect } from 'vitest';
import {
  evaluatePowerLossSplit,
  checkRuleFreshness,
  POWER_LOSS_SPLIT_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-power-loss-split v2 compliance module', () => {
  it('passes balanced power loss allocation within tolerance', () => {
    const res = evaluatePowerLossSplit(
      {
        billingPeriod: '2026-11',
        totalLossKwh: 120.5,
        allocations: [
          { accountId: 'A01', allocatedKwh: 70.2 },
          { accountId: 'A02', allocatedKwh: 50.3 },
        ],
        toleranceKwh: 0.5,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags imbalance beyond tolerance and negative allocation', () => {
    const res = evaluatePowerLossSplit(
      {
        billingPeriod: '2026-11',
        totalLossKwh: 200,
        allocations: [
          { accountId: 'A01', allocatedKwh: 150 },
          { accountId: 'A02', allocatedKwh: -10 },
        ],
        toleranceKwh: 1,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.ruleId === 'PLS-001')).toBe(true);
    expect(res.findings.some((f) => f.ruleId === 'PLS-002')).toBe(true);
  });

  it('emits freshness warning after 180 days', () => {
    const warnings = checkRuleFreshness(POWER_LOSS_SPLIT_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
