#!/usr/bin/env node

/**
 * Data Validation Script
 * Validates DRR assessment data against JSON schemas and business rules.
 * Production-grade validation with detailed error reporting.
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// ==================== Types ====================

interface ValidationIssue {
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: string[];
}

type Rating = 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
const VALID_RATINGS: Rating[] = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];
const VALID_VULN_CATEGORIES = ['physical', 'social', 'economic', 'environmental', 'institutional'];
const VALID_CAP_CATEGORIES = ['institutional', 'individual', 'collective', 'infrastructure'];
const SUPPORTED_HAZARDS = ['flood', 'typhoon', 'tsunami', 'earthquake', 'volcano', 'drought', 'landslide', 'wildfire'];

interface HazardFactor {
  id: string;
  likelihood: Rating;
  intensity: Rating;
  recurrenceIntervalYears?: number;
}

interface ExposureFactor {
  id: string;
  populationAffected: number;
  criticalAssets: number;
  economicValueAtRisk?: number;
}

interface VulnerabilityFactor {
  id: string;
  category: typeof VALID_VULN_CATEGORIES[number];
  severity: Rating;
  description: string;
}

interface CapacityFactor {
  id: string;
  category: typeof VALID_CAP_CATEGORIES[number];
  strength: Rating;
  description: string;
}

interface VulnerableGroup {
  group: string;
  count: number;
  needs: string[];
}

interface AssessmentData {
  assessmentId: string;
  hazards: HazardFactor[];
  exposure: ExposureFactor[];
  vulnerabilities: VulnerabilityFactor[];
  capacities: CapacityFactor[];
  vulnerableGroups?: VulnerableGroup[];
  hazardTypes?: string[];
}

// ==================== Validator ====================

class DrrDataValidator {
  validateAssessmentData(data: unknown): ValidationResult {
    const issues: ValidationIssue[] = [];
    const warnings: string[] = [];

    try {
      const d = data as AssessmentData;

      this.validateStructure(d, issues);
      this.validateHazards(d.hazards, issues, warnings);
      this.validateExposure(d.exposure, issues);
      this.validateVulnerabilities(d.vulnerabilities, issues);
      this.validateCapacities(d.capacities, issues);
      if (d.vulnerableGroups) this.validateVulnerableGroups(d.vulnerableGroups, issues);
      this.validateBusinessRules(d, warnings);
      this.validateHazardTypes(d.hazardTypes, issues);
    } catch (error) {
      issues.push({
        path: 'root',
        message: error instanceof Error ? error.message : String(error),
        severity: 'error'
      });
    }

    const valid = issues.filter(i => i.severity === 'error').length === 0;
    return { valid, errors: issues, warnings };
  }

  private validateStructure(d: AssessmentData, issues: ValidationIssue[]): void {
    if (!d.assessmentId || typeof d.assessmentId !== 'string') {
      issues.push({ path: 'assessmentId', message: 'assessmentId is required and must be a string', severity: 'error' });
    }
    if (!Array.isArray(d.hazards)) {
      issues.push({ path: 'hazards', message: 'hazards must be an array', severity: 'error' });
    }
    if (!Array.isArray(d.exposure)) {
      issues.push({ path: 'exposure', message: 'exposure must be an array', severity: 'error' });
    }
    if (!Array.isArray(d.vulnerabilities)) {
      issues.push({ path: 'vulnerabilities', message: 'vulnerabilities must be an array', severity: 'error' });
    }
    if (!Array.isArray(d.capacities)) {
      issues.push({ path: 'capacities', message: 'capacities must be an array', severity: 'error' });
    }
  }

  private validateHazards(hazards: HazardFactor[], issues: ValidationIssue[], warnings: string[]): void {
    if (!Array.isArray(hazards)) return;
    if (hazards.length === 0) {
      issues.push({ path: 'hazards', message: 'At least one hazard factor is required', severity: 'error' });
      return;
    }
    if (hazards.length > 6) {
      warnings.push('More than 6 hazards may be difficult to assess simultaneously; consider sub-assessments.');
    }
    const ids = new Set<string>();
    hazards.forEach((h, i) => {
      const base = `hazards[${i}]`;
      if (!h.id) issues.push({ path: `${base}.id`, message: 'Hazard id is required', severity: 'error' });
      else if (ids.has(h.id)) issues.push({ path: `${base}.id`, message: `Duplicate hazard id: ${h.id}`, severity: 'error' });
      else ids.add(h.id);
      if (!VALID_RATINGS.includes(h.likelihood)) issues.push({ path: `${base}.likelihood`, message: `likelihood must be one of ${VALID_RATINGS.join(', ')}`, severity: 'error' });
      if (!VALID_RATINGS.includes(h.intensity)) issues.push({ path: `${base}.intensity`, message: `intensity must be one of ${VALID_RATINGS.join(', ')}`, severity: 'error' });
      if (h.recurrenceIntervalYears !== undefined && (h.recurrenceIntervalYears <= 0 || !Number.isFinite(h.recurrenceIntervalYears))) {
        issues.push({ path: `${base}.recurrenceIntervalYears`, message: 'recurrenceIntervalYears must be a positive number', severity: 'error' });
      }
    });
  }

  private validateExposure(exposure: ExposureFactor[], issues: ValidationIssue[]): void {
    if (!Array.isArray(exposure)) return;
    if (exposure.length === 0) {
      issues.push({ path: 'exposure', message: 'At least one exposure entry is required', severity: 'error' });
      return;
    }
    const ids = new Set<string>();
    exposure.forEach((e, i) => {
      const base = `exposure[${i}]`;
      if (!e.id) issues.push({ path: `${base}.id`, message: 'Exposure id is required', severity: 'error' });
      else if (ids.has(e.id)) issues.push({ path: `${base}.id`, message: `Duplicate exposure id: ${e.id}`, severity: 'error' });
      else ids.add(e.id);
      if (typeof e.populationAffected !== 'number' || e.populationAffected < 0) {
        issues.push({ path: `${base}.populationAffected`, message: 'populationAffected must be a non-negative number', severity: 'error' });
      }
      if (typeof e.criticalAssets !== 'number' || e.criticalAssets < 0) {
        issues.push({ path: `${base}.criticalAssets`, message: 'criticalAssets must be a non-negative number', severity: 'error' });
      }
      if (e.economicValueAtRisk !== undefined && typeof e.economicValueAtRisk !== 'number') {
        issues.push({ path: `${base}.economicValueAtRisk`, message: 'economicValueAtRisk must be a number', severity: 'error' });
      }
    });
  }

  private validateVulnerabilities(vulnerabilities: VulnerabilityFactor[], issues: ValidationIssue[]): void {
    if (!Array.isArray(vulnerabilities)) return;
    if (vulnerabilities.length === 0) {
      issues.push({ path: 'vulnerabilities', message: 'At least one vulnerability factor is required', severity: 'error' });
      return;
    }
    const ids = new Set<string>();
    const categoriesPresent = new Set<string>();
    vulnerabilities.forEach((v, i) => {
      const base = `vulnerabilities[${i}]`;
      if (!v.id) issues.push({ path: `${base}.id`, message: 'Vulnerability id is required', severity: 'error' });
      else if (ids.has(v.id)) issues.push({ path: `${base}.id`, message: `Duplicate vulnerability id: ${v.id}`, severity: 'error' });
      else ids.add(v.id);
      if (!VALID_VULN_CATEGORIES.includes(v.category)) {
        issues.push({ path: `${base}.category`, message: `category must be one of ${VALID_VULN_CATEGORIES.join(', ')}`, severity: 'error' });
      } else {
        categoriesPresent.add(v.category);
      }
      if (!VALID_RATINGS.includes(v.severity)) {
        issues.push({ path: `${base}.severity`, message: `severity must be one of ${VALID_RATINGS.join(', ')}`, severity: 'error' });
      }
      if (!v.description || typeof v.description !== 'string') {
        issues.push({ path: `${base}.description`, message: 'description is required', severity: 'error' });
      }
    });
    const missingCategories = VALID_VULN_CATEGORIES.filter(c => !categoriesPresent.has(c));
    if (missingCategories.length > 0) {
      issues.push({
        path: 'vulnerabilities',
        message: `VCA incomplete: missing dimensions [${missingCategories.join(', ')}]`,
        severity: 'warning'
      });
    }
  }

  private validateCapacities(capacities: CapacityFactor[], issues: ValidationIssue[]): void {
    if (!Array.isArray(capacities)) return;
    if (capacities.length === 0) {
      issues.push({ path: 'capacities', message: 'At least one capacity factor is required (else risk is overstated)', severity: 'error' });
      return;
    }
    const ids = new Set<string>();
    capacities.forEach((c, i) => {
      const base = `capacities[${i}]`;
      if (!c.id) issues.push({ path: `${base}.id`, message: 'Capacity id is required', severity: 'error' });
      else if (ids.has(c.id)) issues.push({ path: `${base}.id`, message: `Duplicate capacity id: ${c.id}`, severity: 'error' });
      else ids.add(c.id);
      if (!VALID_CAP_CATEGORIES.includes(c.category)) {
        issues.push({ path: `${base}.category`, message: `category must be one of ${VALID_CAP_CATEGORIES.join(', ')}`, severity: 'error' });
      }
      if (!VALID_RATINGS.includes(c.strength)) {
        issues.push({ path: `${base}.strength`, message: `strength must be one of ${VALID_RATINGS.join(', ')}`, severity: 'error' });
      }
      if (!c.description || typeof c.description !== 'string') {
        issues.push({ path: `${base}.description`, message: 'description is required', severity: 'error' });
      }
    });
  }

  private validateVulnerableGroups(groups: VulnerableGroup[], issues: ValidationIssue[]): void {
    groups.forEach((g, i) => {
      const base = `vulnerableGroups[${i}]`;
      if (!g.group) issues.push({ path: `${base}.group`, message: 'group name is required', severity: 'error' });
      if (typeof g.count !== 'number' || g.count < 0) {
        issues.push({ path: `${base}.count`, message: 'count must be a non-negative number', severity: 'error' });
      }
      if (!Array.isArray(g.needs)) {
        issues.push({ path: `${base}.needs`, message: 'needs must be an array', severity: 'error' });
      }
    });
  }

  private validateHazardTypes(hazardTypes: string[] | undefined, issues: ValidationIssue[]): void {
    if (!hazardTypes) return;
    if (!Array.isArray(hazardTypes)) {
      issues.push({ path: 'hazardTypes', message: 'hazardTypes must be an array', severity: 'error' });
      return;
    }
    hazardTypes.forEach((h, i) => {
      if (!SUPPORTED_HAZARDS.includes(h.toLowerCase())) {
        issues.push({ path: `hazardTypes[${i}]`, message: `Unsupported hazard type: ${h}. Supported: ${SUPPORTED_HAZARDS.join(', ')}`, severity: 'error' });
      }
    });
  }

  private validateBusinessRules(d: AssessmentData, warnings: string[]): void {
    // Capacity-vs-vulnerability balance
    if (d.capacities.length < d.vulnerabilities.length / 2) {
      warnings.push('Few capacity factors relative to vulnerabilities - risk may be overstated; add capacity data.');
    }
    // High likelihood with no recurrence interval
    d.hazards?.forEach(h => {
      if ((h.likelihood === 'High' || h.likelihood === 'Very High') && h.recurrenceIntervalYears === undefined) {
        warnings.push(`Hazard ${h.id} has ${h.likelihood} likelihood but no recurrenceIntervalYears - consider providing one.`);
      }
    });
    // Exposure with zero population
    d.exposure?.forEach(e => {
      if (e.populationAffected === 0 && e.criticalAssets === 0) {
        warnings.push(`Exposure ${e.id} has zero population and zero critical assets - verify intent.`);
      }
    });
    // Vulnerable groups vs population
    if (d.vulnerableGroups && d.exposure) {
      const totalPop = d.exposure.reduce((a, e) => a + (e.populationAffected || 0), 0);
      const vulnerablePop = d.vulnerableGroups.reduce((a, g) => a + (g.count || 0), 0);
      if (totalPop > 0 && vulnerablePop / totalPop > 1) {
        warnings.push('Sum of vulnerable-group counts exceeds exposed population - check for double counting.');
      }
    }
  }
}

// ==================== CLI ====================

function main(): void {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: validate.ts <assessment-file.json>');
    process.exit(1);
  }
  const dataPath = resolve(args[0]);
  if (!existsSync(dataPath)) {
    console.error(`Error: File not found: ${dataPath}`);
    process.exit(1);
  }

  try {
    const data = JSON.parse(readFileSync(dataPath, 'utf-8'));
    const validator = new DrrDataValidator();
    const result = validator.validateAssessmentData(data);

    console.log('\n=== DRR Assessment Validation Results ===\n');
    console.log(`Valid: ${result.valid ? 'PASS' : 'FAIL'}`);
    const errorCount = result.errors.filter(e => e.severity === 'error').length;
    const warnCount = result.errors.filter(e => e.severity === 'warning').length + result.warnings.length;
    console.log(`Errors: ${errorCount}`);
    console.log(`Warnings: ${warnCount}\n`);

    const errors = result.errors.filter(e => e.severity === 'error');
    const ruleWarnings = result.errors.filter(e => e.severity === 'warning');

    if (errors.length > 0) {
      console.log('Errors:');
      errors.forEach(e => console.log(`  [${e.path}] ${e.message}`));
      console.log('');
    }
    if (ruleWarnings.length > 0 || result.warnings.length > 0) {
      console.log('Warnings:');
      [...ruleWarnings, ...result.warnings.map(w => ({ path: '-', message: w, severity: 'warning' as const }))].forEach(w => console.log(`  [${w.path}] ${w.message}`));
      console.log('');
    }

    process.exit(result.valid ? 0 : 1);
  } catch (error) {
    console.error('Error processing file:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { DrrDataValidator, ValidationResult, AssessmentData };
