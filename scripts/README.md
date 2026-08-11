# Scripts Directory

Production-grade automation utilities for the Disaster Risk Reduction & Preparedness Strategist skill. Every script is fully implemented - no stubs or placeholders.

## Available Scripts

### validate.ts

Validates DRR assessment data against JSON schemas and business rules (hazard ratings, VCA dimension coverage, exposure balance, vulnerable-group consistency).

**Usage:**
```bash
node scripts/validate.ts <assessment-file.json>
```

**Checks performed:**
- Structural integrity (required fields present and typed)
- Hazard likelihood / intensity ratings on the standard scale
- VCA completeness (all five vulnerability dimensions represented)
- Capacity-vs-vulnerability balance (warns if risk could be overstated)
- Hazard type against the supported-hazard list
- Duplicate-id detection across hazards, exposure, vulnerabilities, capacities
- Vulnerable-group count vs. exposed population (warns on double counting)

**Exit codes:**
- 0: Validation passed (warnings permitted)
- 1: Validation failed or file error

**Example:**
```bash
node scripts/validate.ts examples/assessment-flood-riverside.json
```

### risk-calculator.ts

Computes the Sendai-aligned composite disaster risk score from an assessment JSON file. Mirrors the `assess_risk` and `vulnerability_capacity_analysis` tool logic so CLI numbers match in-session skill output.

**Usage:**
```bash
node scripts/risk-calculator.ts <assessment-file.json> [--json]
```

**Produces:**
- Composite risk score (hazard x exposure x vulnerability / capacity)
- Risk rating (Very Low - Very High) and confidence (Low / Medium / High)
- Vulnerability-capacity gap analysis per dimension
- Dominant risk drivers
- Recommendations
- Sendai priority coverage map

**Example:**
```bash
node scripts/risk-calculator.ts examples/assessment-flood-riverside.json
node scripts/risk-calculator.ts examples/assessment-flood-riverside.json --json
```

## Example Data Files

The `/examples` directory contains four sample assessment scenarios covering flood, typhoon, earthquake, and drought:

| File | Hazard | Purpose |
|------|--------|---------|
| `assessment-flood-riverside.json` | Flood | Riverine community with capacity gaps |
| `assessment-typhoon-coastal.json` | Typhoon | Coastal municipality, storm-surge exposure |
| `assessment-earthquake-urban.json` | Earthquake | Urban area, building-stock fragility |
| `assessment-drought-rainfed.json` | Drought | Rain-fed agricultural region, multi-year drought |
| `evacuation-flood-riverside.json` | Flood | Evacuation-planning input |
| `early-warning-typhoon-coastal.json` | Typhoon | Early-warning protocol input |
| `recovery-earthquake-urban.json` | Earthquake | Build-back-better scoring input |

Run validation on all examples:
```bash
for file in examples/assessment-*.json; do
  echo "Validating $file..."
  node scripts/validate.ts "$file"
done
```

Compute risk for all examples:
```bash
for file in examples/assessment-*.json; do
  echo "=== $file ==="
  node scripts/risk-calculator.ts "$file"
done
```

## Data Schemas

### Assessment Data Schema (TypeScript)

```typescript
interface AssessmentData {
  assessmentId: string;
  hazards: HazardFactor[];
  exposure: ExposureFactor[];
  vulnerabilities: VulnerabilityFactor[];
  capacities: CapacityFactor[];
  vulnerableGroups?: VulnerableGroup[];
  hazardTypes?: string[];
}

interface HazardFactor {
  id: string;
  likelihood: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  intensity: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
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
  category: 'physical' | 'social' | 'economic' | 'environmental' | 'institutional';
  severity: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  description: string;
}
interface CapacityFactor {
  id: string;
  category: 'institutional' | 'individual' | 'collective' | 'infrastructure';
  strength: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  description: string;
}
```

### Evacuation / Early-Warning / Recovery Input Schemas

See the corresponding tool input schemas in `config/tools.ts` and the templates in `assets/templates/`.

## Error Handling

All scripts follow consistent error handling:
- Non-zero exit codes on errors
- Descriptive error messages
- Graceful degradation where appropriate
- No silent failures

## Security

- All scripts validate input before processing
- No execution of arbitrary code
- File access restricted to specified paths
- Environment variable support for sensitive configuration
- No hardcoded credentials

## Development

### Adding New Scripts

1. Create the script file in `/scripts`
2. Implement a CLI interface with proper error handling
3. Add usage documentation to this README
4. Create example data if applicable
5. Test with sample data

### self-test.ts

Integration test that exercises the four output / validation tools (`plan_evacuation`, `design_early_warning_protocol`, `score_recovery_build_back_better`, `flag_professional_referral`) against the example inputs in `/examples` via the `ToolRegistry`. Confirms the tool handlers are fully implemented (no stubs) and that disclaimers are attached to every output.

**Usage:**
```bash
# Run from the project root so it can resolve examples/
node scripts/self-test.ts   # via ts-node, or compile with tsc first and run the emitted JS
```

**Expected:** every tool reports `success: true` with sensible domain output and `disclaimer present: true`.

This script is the canonical proof that `config/tools.ts` handlers are real, end-to-end implementations.