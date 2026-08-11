#!/usr/bin/env node

/**
 * DRR Risk Calculator
 * Computes Sendai-aligned composite disaster risk from assessment JSON data.
 *
 * Multi-hazard handling: computes a **per-hazard** composite risk and reports the
 * dominant (most-restrictive) hazard, rather than averaging hazard scores. This
 * follows the multi-hazard "most-restrictive rule" documented in
 * `references/method-land-use.md` and the integrated multi-hazard governance
 * literature (Scolobig et al., 2017; UNDRR GAR2022).
 *
 * Mirrors the assess_risk / vulnerability_capacity_analysis tool logic so the CLI
 * produces the same numbers the skill would, for offline validation.
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// ==================== Types ====================

type Rating = 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';

const RATING_VALUES: Record<Rating, number> = {
  'Very Low': 1, 'Low': 2, 'Moderate': 3, 'High': 4, 'Very High': 5
};

function ratingFromScore(score: number): Rating {
  if (score <= 1.5) return 'Very Low';
  if (score <= 2.5) return 'Low';
  if (score <= 3.5) return 'Moderate';
  if (score <= 4.5) return 'High';
  return 'Very High';
}

/**
 * Confidence calibration (tightened, ref method-planning-bias-detection.md;
 * Kahneman & Tversky 1979 overconfidence research):
 * - High requires >= 6 distinct factors AND at least 2 capacity dimensions assessed.
 * - Medium: 3-5 factors or < 2 capacity dimensions.
 * - Low: < 3 factors.
 */
function confidenceFromEvidence(
  factorCount: number,
  capacityDimensionsAssessed: number
): 'Low' | 'Medium' | 'High' {
  if (factorCount >= 6 && capacityDimensionsAssessed >= 2) return 'High';
  if (factorCount >= 3) return 'Medium';
  return 'Low';
}

interface HazardFactor { id: string; likelihood: Rating; intensity: Rating; recurrenceIntervalYears?: number; }
interface ExposureFactor { id: string; populationAffected: number; criticalAssets: number; economicValueAtRisk?: number; }
interface VulnerabilityFactor { id: string; category: string; severity: Rating; description: string; }
interface CapacityFactor { id: string; category: string; strength: Rating; description: string; }

interface AssessmentData {
  assessmentId: string;
  hazards: HazardFactor[];
  exposure: ExposureFactor[];
  vulnerabilities: VulnerabilityFactor[];
  capacities: CapacityFactor[];
}

interface PerHazardResult {
  id: string;
  likelihood: Rating;
  intensity: Rating;
  hazardScore: number;
  riskScore: number;
  riskRating: Rating;
}

interface RiskResult {
  assessmentId: string;
  dominantHazardId: string;
  hazardScore: number;
  exposureScore: number;
  vulnerabilityScore: number;
  capacityScore: number;
  riskScore: number;
  riskRating: Rating;
  confidence: 'Low' | 'Medium' | 'High';
  drivers: string[];
  recommendations: string[];
  perHazard: PerHazardResult[];
  gapAnalysis: Array<{
    category: string;
    vulnerabilityLevel: Rating;
    capacityLevel: Rating | 'Not Assessed';
    capacityAssessed: boolean;
    gap: number;
  }>;
  overallGap: number;
  sendaiPriorityCoverage: Record<string, string>;
}

// ==================== Calculator ====================

class DrrRiskCalculator {
  calculate(data: AssessmentData): RiskResult {
    if (!data.hazards?.length) throw new Error('At least one hazard factor is required');
    if (!data.exposure?.length) throw new Error('At least one exposure entry is required');
    if (!Array.isArray(data.vulnerabilities)) throw new Error('vulnerabilities must be an array');
    if (!Array.isArray(data.capacities)) throw new Error('capacities must be an array');

    // Aggregate exposure across entries (population + critical assets)
    const totalPopulation = data.exposure.reduce((a, e) => a + (e.populationAffected || 0), 0);
    const totalAssets = data.exposure.reduce((a, e) => a + (e.criticalAssets || 0), 0);
    const exposureRaw = Math.log10(Math.max(1, totalPopulation) + 1) / 2 + Math.log10(Math.max(1, totalAssets) + 1) / 2;
    const exposureScore = Math.min(5, Math.max(1, 1 + exposureRaw));

    // Vulnerability and capacity averages
    const vulnScores = data.vulnerabilities.map(v => RATING_VALUES[v.severity]);
    const vulnerabilityScore = vulnScores.length === 0 ? 1 : average(vulnScores);
    const capScores = data.capacities.map(c => RATING_VALUES[c.strength]);
    const capacityScore = capScores.length === 0 ? 1 : average(capScores);

    // Per-hazard composite risk (most-restrictive rule for multi-hazard).
    const perHazard: PerHazardResult[] = data.hazards.map(h => {
      const hs = Math.sqrt(RATING_VALUES[h.likelihood] * RATING_VALUES[h.intensity]);
      const rs = (hs * exposureScore * vulnerabilityScore) / Math.max(0.5, capacityScore);
      return {
        id: h.id,
        likelihood: h.likelihood,
        intensity: h.intensity,
        hazardScore: round(hs),
        riskScore: round(rs),
        riskRating: ratingFromScore(rs / 5)
      };
    });
    const dominant = perHazard.reduce((a, b) => (b.riskScore > a.riskScore ? b : a), perHazard[0]);

    // Vulnerability-capacity gap analysis by dimension.
    // "Not Assessed" is distinguished from "Very Low" so gaps are honest
    // (ref method-vulnerability-capacity-analysis.md; Wisner et al. 2004).
    const vulnByCat = groupBy(data.vulnerabilities, v => v.category);
    const capByCat = groupBy(data.capacities, c => c.category);
    const gapAnalysis = Object.keys(vulnByCat).map(category => {
      const vulns = vulnByCat[category];
      const caps = capByCat[category] ?? [];
      const vulnAvg = average(vulns.map((v: VulnerabilityFactor) => RATING_VALUES[v.severity]));
      const assessed = caps.length > 0;
      const capAvg = assessed ? average(caps.map((c: CapacityFactor) => RATING_VALUES[c.strength])) : 0;
      return {
        category,
        vulnerabilityLevel: ratingFromScore(vulnAvg),
        capacityLevel: (assessed ? ratingFromScore(capAvg) : 'Not Assessed') as Rating | 'Not Assessed',
        capacityAssessed: assessed,
        gap: Number((vulnAvg - capAvg).toFixed(2))
      };
    });
    const overallGap = average(gapAnalysis.map(g => g.gap));

    // Drivers
    const drivers: string[] = [];
    if (dominant.hazardScore >= 4) drivers.push(`High hazard level for dominant hazard ${dominant.id} (${dominant.likelihood} likelihood, ${dominant.intensity} intensity)`);
    if (vulnerabilityScore >= 4) drivers.push('Elevated aggregate vulnerability across multiple dimensions');
    if (capacityScore <= 2) drivers.push('Low absorptive / adaptive capacity relative to exposure');
    if (exposureScore >= 4) drivers.push(`Large exposed population (~${totalPopulation.toLocaleString()})`);
    if (perHazard.length > 1) drivers.push(`Multi-hazard context: ${perHazard.length} hazards assessed; dominant is ${dominant.id}`);
    if (drivers.length === 0) drivers.push('No single dominant driver; risk distributed across factors');

    // Recommendations
    const recommendations: string[] = [];
    if (capacityScore <= 2.5) recommendations.push('Prioritise capacity-building (Sendai Priority 1).');
    if (vulnerabilityScore >= 3.5) recommendations.push('Strengthen social protection and critical-infrastructure resilience (Sendai Priority 3).');
    if (exposureScore >= 3.5) recommendations.push('Invest in early-warning and preparedness (Sendai Priority 2 and 4).');
    if (perHazard.length > 1) recommendations.push('Apply the most-restrictive rule across hazards for land-use and infrastructure decisions (Scolobig et al., 2017).');

    // Confidence (tightened calibration)
    const capDimensionsAssessed = new Set(data.capacities.map(c => c.category)).size;
    const confidence = confidenceFromEvidence(
      data.vulnerabilities.length + data.capacities.length,
      capDimensionsAssessed
    );

    return {
      assessmentId: data.assessmentId,
      dominantHazardId: dominant.id,
      hazardScore: dominant.hazardScore,
      exposureScore: round(exposureScore),
      vulnerabilityScore: round(vulnerabilityScore),
      capacityScore: round(capacityScore),
      riskScore: dominant.riskScore,
      riskRating: dominant.riskRating,
      confidence,
      drivers,
      recommendations,
      perHazard,
      gapAnalysis,
      overallGap: round(overallGap),
      sendaiPriorityCoverage: {
        'Priority 1 (Understand disaster risk)': 'Hazard, exposure and vulnerability characterised and scored per hazard.',
        'Priority 2 (Strengthen governance)': capacityScore <= 2.5 ? 'Weak governance capacity flagged.' : 'Governance capacity adequate.',
        'Priority 3 (Invest in resilience)': vulnerabilityScore >= 3.5 ? 'Investment in resilience required (Hallegatte et al., 2017: USD 1 invested saves ~USD 4-7 in losses).' : 'Resilience investment on track.',
        'Priority 4 (Enhance preparedness)': recommendations.length > 0 ? 'Preparedness gaps identified for action.' : 'Preparedness baseline sufficient.'
      }
    };
  }

  format(result: RiskResult): string {
    let out = '\n# Disaster Risk Assessment - Composite Score\n\n';
    out += `**Assessment ID**: ${result.assessmentId}\n`;
    out += `**Dominant hazard**: ${result.dominantHazardId} (most-restrictive across ${result.perHazard.length} hazard(s))\n\n`;
    out += '## Per-Hazard Risk\n\n';
    out += '| Hazard | Likelihood | Intensity | Hazard score | Risk score | Risk rating |\n';
    out += '|--------|------------|-----------|---------------|------------|-------------|\n';
    result.perHazard.forEach(h => {
      const mark = h.id === result.dominantHazardId ? ' (dominant)' : '';
      out += `| ${h.id}${mark} | ${h.likelihood} | ${h.intensity} | ${h.hazardScore} | ${h.riskScore} | ${h.riskRating} |\n`;
    });
    out += '\n## Aggregate Component Scores\n\n';
    out += `| Component | Score |\n|-----------|-------|\n`;
    out += `| Exposure | ${result.exposureScore} |\n`;
    out += `| Vulnerability | ${result.vulnerabilityScore} |\n`;
    out += `| Capacity | ${result.capacityScore} |\n`;
    out += `| **Risk (dominant hazard)** | **${result.riskScore}** |\n\n`;
    out += `**Risk rating**: ${result.riskRating}\n`;
    out += `**Confidence**: ${result.confidence}\n\n`;

    out += '## Dominant Risk Drivers\n\n';
    result.drivers.forEach(d => (out += `- ${d}\n`));
    out += '\n';

    out += '## Vulnerability-Capacity Gap Analysis\n\n';
    out += '| Category | Vulnerability | Capacity | Assessed? | Gap |\n|----------|---------------|----------|----------|-----|\n';
    result.gapAnalysis.forEach(g => (out += `| ${g.category} | ${g.vulnerabilityLevel} | ${g.capacityLevel} | ${g.capacityAssessed ? 'Yes' : 'No'} | ${g.gap} |\n`));
    out += `\n**Overall gap**: ${result.overallGap}\n\n`;

    out += '## Recommendations\n\n';
    result.recommendations.forEach(r => (out += `- ${r}\n`));
    if (result.recommendations.length === 0) out += '- No priority recommendations; maintain baseline capacity.\n';
    out += '\n';

    out += '## Sendai Priority Coverage\n\n';
    for (const [p, s] of Object.entries(result.sendaiPriorityCoverage)) {
      out += `- **${p}**: ${s}\n`;
    }
    out += '\n_This output provides general/analytical information only and is not a substitute for certified professional determination._\n';
    return out;
  }
}

// ==================== Helpers ====================

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}
function round(n: number): number { return Number(n.toFixed(2)); }
function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    (acc[key] ??= []).push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

// ==================== CLI ====================

function main(): void {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: risk-calculator.ts <assessment-file.json> [--json]');
    process.exit(1);
  }
  const dataPath = resolve(args[0]);
  if (!existsSync(dataPath)) {
    console.error(`Error: File not found: ${dataPath}`);
    process.exit(1);
  }
  try {
    const data = JSON.parse(readFileSync(dataPath, 'utf-8')) as AssessmentData;
    const calc = new DrrRiskCalculator();
    const result = calc.calculate(data);
    console.log(calc.format(result));
    if (args.includes('--json')) {
      console.log('\n=== JSON Output ===\n');
      console.log(JSON.stringify(result, null, 2));
    }
    process.exit(0);
  } catch (error) {
    console.error('Error processing file:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { DrrRiskCalculator, AssessmentData, RiskResult };