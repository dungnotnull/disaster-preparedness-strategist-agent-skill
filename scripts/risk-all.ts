#!/usr/bin/env node
/**
 * Compute the Sendai-aligned composite risk for every example assessment in
 * examples/assessment-*.json. Mirrors `npm run risk:all`.
 */
import { readdirSync, existsSync, readFileSync } from 'fs';
import { resolve, join } from 'path';

function loadCalculator(): { DrrRiskCalculator: new () => { calculate: (d: unknown) => { assessmentId: string; dominantHazardId: string; riskScore: number; riskRating: string; confidence: string }; format: (r: unknown) => string } } {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require(resolve(__dirname, 'risk-calculator.js'));
  return mod as { DrrRiskCalculator: new () => { calculate: (d: unknown) => { assessmentId: string; dominantHazardId: string; riskScore: number; riskRating: string; confidence: string }; format: (r: unknown) => string } };
}

function main(): void {
  const examplesDir = resolve(__dirname, '..', '..', 'examples');
  if (!existsSync(examplesDir)) {
    console.error(`Examples directory not found: ${examplesDir}`);
    process.exit(1);
  }
  const files = readdirSync(examplesDir).filter(f => f.startsWith('assessment-') && f.endsWith('.json')).sort();
  if (files.length === 0) {
    console.error('No assessment-*.json files found in examples/');
    process.exit(1);
  }
  const { DrrRiskCalculator } = loadCalculator();
  const calc = new DrrRiskCalculator();
  console.log('\n=== Risk summary across all example assessments ===\n');
  console.log('| File | Dominant hazard | Risk score | Risk rating | Confidence |');
  console.log('|------|-----------------|------------|-------------|------------|');
  for (const file of files) {
    const data = JSON.parse(readFileSync(join(examplesDir, file), 'utf-8'));
    const result = calc.calculate(data) as { assessmentId: string; dominantHazardId: string; riskScore: number; riskRating: string; confidence: string };
    console.log(`| ${file} | ${result.dominantHazardId} | ${result.riskScore} | ${result.riskRating} | ${result.confidence} |`);
  }
  console.log('');
  process.exit(0);
}

main();