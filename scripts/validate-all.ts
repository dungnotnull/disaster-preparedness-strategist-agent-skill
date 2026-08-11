#!/usr/bin/env node
/**
 * Validate every example assessment in examples/assessment-*.json.
 * Exits non-zero if any validation fails. Mirrors `npm run validate:all`.
 */
import { readdirSync, existsSync, readFileSync } from 'fs';
import { resolve, join } from 'path';

// Dynamic require of the compiled validator when run from dist/, else fall back to source loader.
function loadValidator(): { DrrDataValidator: new () => { validateAssessmentData: (d: unknown) => { valid: boolean; errors: { path: string; message: string; severity: string }[]; warnings: string[] } } } {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require(resolve(__dirname, 'validate.js'));
  return mod as { DrrDataValidator: new () => { validateAssessmentData: (d: unknown) => { valid: boolean; errors: { path: string; message: string; severity: string }[]; warnings: string[] } } };
}

function main(): void {
  const examplesDir = resolve(__dirname, '..', '..', 'examples');
  if (!existsSync(examplesDir)) {
    console.error(`Examples directory not found: ${examplesDir}`);
    process.exit(1);
  }
  const files = readdirSync(examplesDir).filter(f => f.startsWith('assessment-') && f.endsWith('.json'));
  if (files.length === 0) {
    console.error('No assessment-*.json files found in examples/');
    process.exit(1);
  }
  const { DrrDataValidator } = loadValidator();
  const validator = new DrrDataValidator();
  let failures = 0;
  for (const file of files) {
    const data = JSON.parse(readFileSync(join(examplesDir, file), 'utf-8'));
    const result = validator.validateAssessmentData(data);
    const errCount = result.errors.filter(e => e.severity === 'error').length;
    const status = result.valid ? 'PASS' : 'FAIL';
    console.log(`[${status}]  ${file}  (errors: ${errCount}, warnings: ${result.warnings.length})`);
    if (!result.valid) failures++;
  }
  console.log('');
  console.log(failures === 0
    ? `All ${files.length} assessments validated successfully.`
    : `${failures} of ${files.length} assessments failed validation.`);
  process.exit(failures === 0 ? 0 : 1);
}

main();