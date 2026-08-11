#!/usr/bin/env node
/**
 * Integration self-test for the Disaster Preparedness Strategist tool registry.
 *
 * Exercises the four output / validation tools against the example inputs in
 * /examples via the ToolRegistry, using `node:assert`. Exits non-zero on any
 * failure. This is the canonical proof that `config/tools.ts` handlers are real,
 * end-to-end implementations (no stubs).
 *
 * Run: `npm test`  (or `node scripts/self-test.ts` via ts-node / after tsc build)
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import assert from 'node:assert';
import { ToolRegistry, registerDisasterTools } from '../config/tools';

registerDisasterTools();
const registry = ToolRegistry.getInstance();

const examplesRoot = resolve(process.cwd(), 'examples');
const ctx = { toolName: 'self-test', sessionId: 'self-test', metadata: {} };

function loadJson(file: string): unknown {
  return JSON.parse(readFileSync(resolve(examplesRoot, file), 'utf-8'));
}

let failures = 0;

async function check(label: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`  PASS  ${label}`);
  } catch (e) {
    failures++;
    console.error(`  FAIL  ${label}`);
    console.error('        ' + (e instanceof Error ? e.message : String(e)));
  }
}

async function main(): Promise<void> {
  // ---- plan_evacuation ----
  await check('plan_evacuation on flood-riverside', async () => {
    const r = await registry.execute('plan_evacuation', loadJson('evacuation-flood-riverside.json'), ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    assert.strictEqual(d.hazard, 'flood');
    const transport = d.transport as Record<string, unknown>;
    assert.ok(typeof transport.clearanceTimeHours === 'number' && (transport.clearanceTimeHours as number) > 0, 'clearance time must be positive');
    const shelter = d.shelter as Record<string, unknown>;
    assert.ok((shelter.deficit as number) >= 0, 'shelter deficit must be non-negative');
    assert.ok(typeof d.disclaimer === 'string' && (d.disclaimer as string).length > 0, 'disclaimer must be present');
    assert.ok(Array.isArray((d as Record<string, unknown>).researchAnchors) && ((d as Record<string, unknown>).researchAnchors as unknown[]).length >= 3, 'evacuation research anchors must be present');
  });

  // ---- design_early_warning_protocol ----
  await check('design_early_warning_protocol on typhoon-coastal', async () => {
    const r = await registry.execute('design_early_warning_protocol', loadJson('early-warning-typhoon-coastal.json'), ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    assert.strictEqual(d.hazard, 'typhoon');
    assert.ok(Array.isArray(d.alertTiers) && (d.alertTiers as unknown[]).length === 4, 'four alert tiers expected');
    assert.ok(Array.isArray(d.disseminationPlan) && (d.disseminationPlan as unknown[]).length >= 4, 'multi-channel dissemination expected');
    const lmm = d.lastMileStrategy as Record<string, unknown>;
    assert.strictEqual(lmm.confirmReceipt, true, 'last-mile receipt confirmation must be required');
    assert.ok(typeof d.disclaimer === 'string' && (d.disclaimer as string).length > 0, 'disclaimer must be present');
    assert.ok(Array.isArray((d as Record<string, unknown>).researchAnchors) && ((d as Record<string, unknown>).researchAnchors as unknown[]).length >= 3, 'early-warning research anchors must be present');
  });

  // ---- score_recovery_build_back_better ----
  await check('score_recovery_build_back_better on earthquake-urban', async () => {
    const r = await registry.execute('score_recovery_build_back_better', loadJson('recovery-earthquake-urban.json'), ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    assert.strictEqual(d.hazardRebuiltFor, 'earthquake');
    const scores = d.scores as Record<string, unknown>;
    assert.ok(typeof scores.overall === 'number' && (scores.overall as number) >= 1 && (scores.overall as number) <= 5, 'overall BBB score must be in [1,5]');
    assert.ok(Array.isArray(d.improvements), 'improvements array expected');
  });

  // ---- flag_professional_referral ----
  await check('flag_professional_referral detects engineering + geological + legal', async () => {
    const r = await registry.execute('flag_professional_referral', {
      requestSummary: 'Retrofit an unreinforced masonry school near a fault trace and relocate two settlements on liquefiable reclaimed land.',
      hazard: 'earthquake',
      proposedActions: ['structural retrofit of school', 'relocate settlement on reclaimed land', 'base isolation for hospital', 'zoning ordinance update']
    }, ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    const referrals = d.referrals as Array<{ discipline: string }>;
    const disciplines = referrals.map(r2 => r2.discipline);
    assert.ok(disciplines.includes('Structural / Civil Engineer'), 'must flag structural/civil engineer');
    assert.ok(disciplines.some(x => /geologist/i.test(x)), 'must flag an engineering geologist');
    assert.ok(disciplines.some(x => /legal|planning/i.test(x)), 'must flag legal/planning authority');
    assert.ok((d.referralCount as number) >= 3, 'at least 3 referrals expected');
    assert.ok(typeof d.mandatoryDisclaimer === 'string' && (d.mandatoryDisclaimer as string).length > 0, 'mandatory disclaimer must be present');
  });

  // ---- assess_risk: confidence tightening (High requires >=2 capacity dimensions) ----
  await check('assess_risk confidence downgrades when only one capacity dimension assessed', async () => {
    const r = await registry.execute('assess_risk', {
      hazard: { id: 'H1', likelihood: 'High', intensity: 'High', recurrenceIntervalYears: 10 },
      exposure: { id: 'E1', populationAffected: 12000, criticalAssets: 18 },
      vulnerabilities: [
        { id: 'V1', category: 'physical', severity: 'High', description: 'x' },
        { id: 'V2', category: 'social', severity: 'Moderate', description: 'x' },
        { id: 'V3', category: 'economic', severity: 'High', description: 'x' }
      ],
      capacities: [
        { id: 'C1', category: 'institutional', strength: 'High', description: 'x' },
        { id: 'C2', category: 'institutional', strength: 'Moderate', description: 'x' },
        { id: 'C3', category: 'institutional', strength: 'High', description: 'x' }
      ]
    }, ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    // 6 factors but only 1 capacity dimension => confidence must NOT be High
    assert.notStrictEqual(d.confidence, 'High', 'confidence must not be High with < 2 capacity dimensions assessed');
  });

  // ---- vulnerability_capacity_analysis: Not Assessed vs Very Low ----
  await check('vulnerability_capacity_analysis marks unassessed capacity dimensions as Not Assessed', async () => {
    const r = await registry.execute('vulnerability_capacity_analysis', {
      vulnerabilities: [
        { id: 'V1', category: 'physical', severity: 'High', description: 'x' },
        { id: 'V2', category: 'social', severity: 'Moderate', description: 'x' }
      ],
      capacities: [
        { id: 'C1', category: 'institutional', strength: 'High', description: 'x' }
      ],
      populationGroups: [{ id: 'G1', group: 'elderly', size: 100, concerns: ['mobility'] }]
    }, ctx);
    assert.strictEqual(r.success, true, `expected success, got errors: ${r.errors?.join('; ')}`);
    const d = r.data as Record<string, unknown>;
    const gaps = d.gapAnalysis as Array<{ category: string; capacityLevel: string; capacityAssessed: boolean }>;
    const physical = gaps.find(g => g.category === 'physical');
    assert.ok(physical, 'physical dimension present');
    assert.strictEqual(physical!.capacityAssessed, false, 'physical capacity must be flagged Not Assessed');
    assert.strictEqual(physical!.capacityLevel, 'Not Assessed', 'capacityLevel must read "Not Assessed"');
  });

  console.log('');
  if (failures > 0) {
    console.error(`\nSELF-TEST FAILED: ${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log('SELF-TEST PASSED: all checks green.');
  process.exit(0);
}

main().catch((e) => {
  console.error('Self-test crashed:', e);
  process.exit(1);
});