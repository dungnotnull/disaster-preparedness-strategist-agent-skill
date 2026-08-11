# Skill Registry Documentation

## Overview

The Disaster Risk Reduction & Preparedness Strategist uses a modular, registry-based architecture for managing DRR methodologies, sub-advisors, tools, and templates. The registry enables dynamic skill registration, resolution, execution, and validation, with the standing professional-referral disclaimer enforced on every output.

## Architecture

### Registry Pattern

The skill registry follows a modular pattern with four layers:

1. **Sub-advisor Registry**: specialised strategists resolved by a chain-of-thought router from user intent (Hazard Assessment, Vulnerability-Capacity, Early-Warning, Evacuation, Infrastructure & Land-Use, Recovery/BBB, Drought Mitigation, Professional Referral).
2. **Tool Registry**: specialised analysis / output / validation components with schemas and handlers (`config/tools.ts`).
3. **Template Registry**: output templates ensuring consistent, auditable formatting (`assets/templates/`).
4. **Methodology Registry**: the Sendai Framework, VCA, CBDRM, People-Centred Early Warning, Evacuation Planning, Resilient Infrastructure, Land-Use, Build Back Better, and Drought Mitigation methodologies (`references/method-*.md` and `references/hazard-*.md`).

### Component Hierarchy

```
Skill Registry
 +-- Sub-advisor Registry
 |   +-- hazard-assessment-advisor       (Sendai Priority 1)
 |   +-- vulnerability-capacity-advisor  (VCA + SoVI)
 |   +-- early-warning-advisor           (people-centred 4 elements)
 |   +-- evacuation-advisor              (vulnerable-first phasing)
 |   +-- infrastructure-landuse-advisor  (Sendai Priority 3)
 |   +-- recovery-bbb-advisor            (Sendai Priority 4)
 |   +-- drought-mitigation-advisor      (3-pillar drought)
 |   +-- professional-referral-screener  (mandatory gate)
 +-- Tool Registry (config/tools.ts)
 |   +-- assess_risk
 |   +-- vulnerability_capacity_analysis
 |   +-- design_early_warning_protocol
 |   +-- plan_evacuation
 |   +-- score_recovery_build_back_better
 |   +-- flag_professional_referral
 +-- Template Registry (assets/templates/)
 |   +-- assessment-report
 |   +-- early-warning-protocol
 |   +-- evacuation-plan
 |   +-- recovery-plan
 |   +-- hazard-profile
 +-- Methodology Registry (references/)
     +-- method-sendai-assessment, method-vulnerability-capacity-analysis,
         method-cbdrm, method-early-warning, method-evacuation,
         method-resilient-infrastructure, method-land-use,
         method-build-back-better, method-drought-mitigation,
         method-planning-bias-detection
     +-- hazard-flood, hazard-typhoon, hazard-tsunami,
         hazard-earthquake, hazard-volcano, hazard-drought
```

## Sub-advisor Registry

### Registration

Sub-advisors are registered with metadata describing their application:

```typescript
interface SubAdvisorRegistration {
  id: string;
  name: string;
  description: string;
  triggerConditions: string[];
  methodologies: string[];      // methodology registry ids
  tools: string[];               // tool registry ids
  template: string;             // template registry id
  sendaiPriorities: string[];   // which Sendai priorities this advances
  referenceFiles: string[];     // methodology + hazard reference files
  applicablePhases: string[];   // DRR state-machine phases
}
```

### Registration Example

```typescript
{
  id: "hazard-assessment-advisor",
  name: "Hazard Assessment Advisor",
  description: "Sendai Framework-aligned hazard, exposure, vulnerability, and capacity assessment",
  triggerConditions: [
    "assess risk",
    "who is exposed / vulnerable",
    "what is the risk level",
    "hazard assessment",
    "vulnerability assessment",
    "capacity assessment"
  ],
  methodologies: ["sendai-assessment", "vulnerability-capacity-analysis", "cbdrm"],
  tools: ["assess_risk", "vulnerability_capacity_analysis", "flag_professional_referral"],
  template: "assessment-report",
  sendaiPriorities: ["Priority 1 - Understand disaster risk"],
  referenceFiles: [
    "references/method-sendai-assessment.md",
    "references/method-vulnerability-capacity-analysis.md",
    "references/method-cbdrm.md",
    "references/hazard-<hazard>.md"
  ],
  applicablePhases: ["hazard_assessment", "vulnerability_capacity", "review"]
}
```

### Sub-advisor Resolution

When a user request is received, the router:

1. **Analyses request intent** - identifies the core DRR task.
2. **Matches sub-advisors** - finds applicable sub-advisors by trigger conditions.
3. **Loads required methodology and hazard modules** - from the methodology registry.
4. **Composes sub-advisors** - determines which work together (e.g., Hazard Assessment + VCA + Professional Referral).
5. **Selects tools** - the tools the resolved sub-advisors invoke.
6. **Selects template** - the output template for the resolved sub-advisor(s).
7. **Executes via the lifecycle / state machine** - through `config/hooks.ts`.
8. **Applies the disclaimer gate** - the standing disclaimer is attached to every substantive output.

### Execution Flow

```
User Request
   |
   v
Intent Analysis (router)
   |
   v
Sub-advisor Resolution (finds matching sub-advisors)
   |
   v
Methodology & Hazard Module Loading (from methodology registry)
   |
   v
Sub-advisor Composition (determines optimal combination)
   |
   v
Input Validation (against tool input schemas)
   |
   v
Tool Execution (via ToolRegistry; state machine governs phase transitions)
   |
   v
Output Generation (applies template)
   |
   v
Quality Check (methodology named, disclaimer, confidence, multi-hazard, referral, Sendai coverage)
   |
   v
Response Delivery (structured, auditable output)
```

## Tool Registry

### Tool Definition

Tools are specialised components that perform concrete analytical or output tasks. Every tool has a JSON-schema-style input schema, an output schema, and a fully-implemented handler - no stubs.

```typescript
interface ToolDefinition {
  name: string;
  description: string;
  category: 'analysis' | 'validation' | 'transformation' | 'output' | 'utility';
  inputSchema: { type: 'object'; properties: Record<string, object>; required?: string[] };
  outputSchema: { type: 'object'; description: string };
  handler: (input: unknown) => Promise<unknown>;
  version: string;
  deprecated?: boolean;
  rateLimit?: { maxCalls: number; windowMs: number };
}
```

### Tool Registration

Tools are registered from the tool definitions in `config/tools.ts`:

```typescript
export function registerDisasterTools(): void {
  const registry = ToolRegistry.getInstance();
  disasterTools.forEach(tool => registry.register(tool));
}
```

### Tool Execution

```typescript
const registry = ToolRegistry.getInstance();
const result = await registry.execute(
  'assess_risk',
  inputData,
  context
);
```

The registry validates input against the tool's input schema (required fields), checks the rate limit, runs the handler, and wraps the result in a `ToolResult` with success flag, errors, and execution metadata. On failure it returns a structured error rather than throwing to the caller.

### Available Tools

| Tool | Category | Methodology | Description |
|------|----------|-------------|-------------|
| `assess_risk` | analysis | Sendai + VCA | Composite disaster risk score (hazard x exposure x vulnerability / capacity) with risk rating, confidence, drivers, and Sendai priority coverage |
| `vulnerability_capacity_analysis` | analysis | VCA + SoVI + CBDRM | Per-dimension vulnerability-capacity gap analysis, prioritised actions, CBDRM readiness |
| `design_early_warning_protocol` | output | People-Centred Early Warning | Alert tiers, multi-channel dissemination plan, last-mile strategy, vulnerable-group tailoring |
| `plan_evacuation` | output | Evacuation Planning | Shelter, transport, vulnerable-first phasing, clearance-time, risk flags |
| `score_recovery_build_back_better` | analysis | Build Back Better | BBB scorecard (safer / more inclusive / more resilient) with improvement actions |
| `flag_professional_referral` | validation | Professional Referral gate | Screens proposed actions for required licensed disciplines |

## Template Registry

### Template Definition

```typescript
interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  methodology: string;
  templateFile: string;
  requiredFields: string[];
  optionalFields: string[];
}
```

### Template Resolution

When generating output, the system:

1. Identifies the methodology / sub-advisor used.
2. Selects the appropriate template.
3. Validates that required fields are present.
4. Applies the template structure.
5. Fills in data from tool results.

### Available Templates

| Template ID | Methodology | File |
|-------------|-------------|------|
| assessment-report | Sendai + VCA | assets/templates/assessment-report.md |
| early-warning-protocol | People-Centred Early Warning | assets/templates/early-warning-protocol.md |
| evacuation-plan | Evacuation Planning | assets/templates/evacuation-plan.md |
| recovery-plan | Build Back Better | assets/templates/recovery-plan.md |
| hazard-profile | Hazard modules | assets/templates/hazard-profile.md |

## Methodology Registry

### Available Methodologies

| Methodology ID | File | Sendai priority |
|----------------|------|----------------|
| sendai-assessment | references/method-sendai-assessment.md | 1, 2, 3, 4 |
| vulnerability-capacity-analysis | references/method-vulnerability-capacity-analysis.md | 1, 3 |
| cbdrm | references/method-cbdrm.md | 2, 4 |
| early-warning | references/method-early-warning.md | 4 |
| evacuation | references/method-evacuation.md | 4 |
| resilient-infrastructure | references/method-resilient-infrastructure.md | 3 |
| land-use | references/method-land-use.md | 2, 3 |
| build-back-better | references/method-build-back-better.md | 4 |
| drought-mitigation | references/method-drought-mitigation.md | 3, 4 |
| planning-bias-detection | references/method-planning-bias-detection.md | cross-cutting |

### Hazard Modules

| Hazard | File |
|--------|------|
| Flood | references/hazard-flood.md |
| Typhoon / Cyclone | references/hazard-typhoon.md |
| Tsunami | references/hazard-tsunami.md |
| Earthquake | references/hazard-earthquake.md |
| Volcano | references/hazard-volcano.md |
| Drought | references/hazard-drought.md |
## Input / Output JSON Schemas

### assess_risk - Input Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["hazard", "exposure", "vulnerabilities", "capacities"],
  "properties": {
    "hazard": {
      "type": "object",
      "required": ["id", "likelihood", "intensity"],
      "properties": {
        "id": { "type": "string" },
        "likelihood": { "type": "string", "enum": ["Very Low", "Low", "Moderate", "High", "Very High"] },
        "intensity": { "type": "string", "enum": ["Very Low", "Low", "Moderate", "High", "Very High"] },
        "recurrenceIntervalYears": { "type": "number", "minimum": 0 }
      }
    },
    "exposure": {
      "type": "object",
      "required": ["id", "populationAffected", "criticalAssets"],
      "properties": {
        "id": { "type": "string" },
        "populationAffected": { "type": "number", "minimum": 0 },
        "criticalAssets": { "type": "number", "minimum": 0 },
        "economicValueAtRisk": { "type": "number" }
      }
    },
    "vulnerabilities": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "category", "severity", "description"],
        "properties": {
          "id": { "type": "string" },
          "category": { "type": "string", "enum": ["physical", "social", "economic", "environmental", "institutional"] },
          "severity": { "type": "string", "enum": ["Very Low", "Low", "Moderate", "High", "Very High"] },
          "description": { "type": "string" }
        }
      }
    },
    "capacities": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "category", "strength", "description"],
        "properties": {
          "id": { "type": "string" },
          "category": { "type": "string", "enum": ["institutional", "individual", "collective", "infrastructure"] },
          "strength": { "type": "string", "enum": ["Very Low", "Low", "Moderate", "High", "Very High"] },
          "description": { "type": "string" }
        }
      }
    }
  }
}
```

### assess_risk - Output Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["hazardScore", "exposureScore", "vulnerabilityScore", "capacityScore", "riskScore", "riskRating", "confidence", "drivers", "recommendations", "sendaiPriorityCoverage"],
  "properties": {
    "hazardScore": { "type": "number" },
    "exposureScore": { "type": "number" },
    "vulnerabilityScore": { "type": "number" },
    "capacityScore": { "type": "number" },
    "riskScore": { "type": "number" },
    "riskRating": { "type": "string", "enum": ["Very Low", "Low", "Moderate", "High", "Very High"] },
    "confidence": { "type": "string", "enum": ["Low", "Medium", "High"] },
    "drivers": { "type": "array", "items": { "type": "string" } },
    "recommendations": { "type": "array", "items": { "type": "string" } },
    "sendaiPriorityCoverage": { "type": "object" }
  }
}
```

### vulnerability_capacity_analysis - Input Schema

```json
{
  "type": "object",
  "required": ["vulnerabilities", "capacities"],
  "properties": {
    "vulnerabilities": { "type": "array" },
    "capacities": { "type": "array" },
    "populationGroups": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "group", "concerns"],
        "properties": {
          "id": { "type": "string" },
          "group": { "type": "string" },
          "size": { "type": "number" },
          "concerns": { "type": "array", "items": { "type": "string" } }
        }
      }
    }
  }
}
```

### vulnerability_capacity_analysis - Output Schema

```json
{
  "type": "object",
  "required": ["gapAnalysis", "overallGap", "prioritisedActions", "populationRiskGroups", "cbdrmReadiness"],
  "properties": {
    "gapAnalysis": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "category": { "type": "string" },
          "vulnerabilityLevel": { "type": "string" },
          "capacityLevel": { "type": "string" },
          "gap": { "type": "number" },
          "netRisk": { "type": "string" }
        }
      }
    },
    "overallGap": { "type": "number" },
    "prioritisedActions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": { "priority": { "type": "integer" }, "category": { "type": "string" }, "action": { "type": "string" } }
      }
    },
    "populationRiskGroups": { "type": "array" },
    "cbdrmReadiness": { "type": "string", "enum": ["Adequate", "Partial", "Inadequate"] }
  }
}
```

### design_early_warning_protocol - Input Schema

```json
{
  "type": "object",
  "required": ["hazard", "leadTimeAvailable", "population", "languages", "communicationChannels"],
  "properties": {
    "hazard": { "type": "string" },
    "leadTimeAvailable": { "type": "string", "enum": ["minutes", "hours", "days", "weeks"] },
    "population": { "type": "number", "minimum": 0 },
    "languages": { "type": "array", "items": { "type": "string" }, "minItems": 1 },
    "communicationChannels": { "type": "array", "items": { "type": "string" } },
    "existingSystems": { "type": "array", "items": { "type": "string" } },
    "vulnerableGroups": { "type": "array", "items": { "type": "string" } }
  }
}
```

### design_early_warning_protocol - Output Schema

```json
{
  "type": "object",
  "required": ["hazard", "framework", "fourElements", "alertTiers", "disseminationPlan", "lastMileStrategy", "coordinationNote", "disclaimer"],
  "properties": {
    "hazard": { "type": "string" },
    "framework": { "type": "string" },
    "fourElements": { "type": "object" },
    "alertTiers": { "type": "array" },
    "disseminationPlan": { "type": "array" },
    "lastMileStrategy": { "type": "object" },
    "vulnerableGroupTailoring": { "type": "array" },
    "coordinationNote": { "type": "string" },
    "disclaimer": { "type": "string" }
  }
}
```

### plan_evacuation - Input Schema

```json
{
  "type": "object",
  "required": ["hazard", "atRiskPopulation", "vulnerableGroups", "shelterCapacity", "evacuationRoutes"],
  "properties": {
    "hazard": { "type": "string" },
    "atRiskPopulation": { "type": "number", "minimum": 1 },
    "vulnerableGroups": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["group", "count", "needs"],
        "properties": {
          "group": { "type": "string" },
          "count": { "type": "number", "minimum": 0 },
          "needs": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "shelterCapacity": { "type": "number", "minimum": 0 },
    "evacuationRoutes": { "type": "number", "minimum": 1 },
    "estimatedClearanceTimeHours": { "type": "number" },
    "vehicleAccessPercent": { "type": "number" }
  }
}
```

### plan_evacuation - Output Schema

```json
{
  "type": "object",
  "required": ["hazard", "populationToEvacuate", "shelter", "transport", "vulnerableGroupPlan", "phasing", "riskFlags", "disclaimer"],
  "properties": {
    "shelter": { "type": "object" },
    "transport": { "type": "object" },
    "vulnerableGroupPlan": { "type": "array" },
    "phasing": { "type": "object" },
    "riskFlags": { "type": "array", "items": { "type": "string" } },
    "disclaimer": { "type": "string" }
  }
}
```

### score_recovery_build_back_better - Input Schema

```json
{
  "type": "object",
  "required": ["recoveryActions", "hazardRebuiltFor"],
  "properties": {
    "recoveryActions": { "type": "array", "items": { "type": "string" }, "minItems": 1 },
    "hazardRebuiltFor": { "type": "string" },
    "inclusionMeasures": { "type": "array", "items": { "type": "string" } },
    "resilienceMeasures": { "type": "array", "items": { "type": "string" } }
  }
}
```

### score_recovery_build_back_better - Output Schema

```json
{
  "type": "object",
  "required": ["hazardRebuiltFor", "scores", "ratings", "improvements", "principleAlignment"],
  "properties": {
    "scores": { "type": "object" },
    "ratings": { "type": "object" },
    "improvements": { "type": "array", "items": { "type": "string" } },
    "principleAlignment": { "type": "string" }
  }
}
```

### flag_professional_referral - Input / Output Schema

Input:
```json
{
  "type": "object",
  "required": ["requestSummary", "proposedActions"],
  "properties": {
    "requestSummary": { "type": "string" },
    "hazard": { "type": "string" },
    "proposedActions": { "type": "array", "items": { "type": "string" } }
  }
}
```

Output:
```json
{
  "type": "object",
  "required": ["referralCount", "referrals", "mandatoryDisclaimer", "recommendation"],
  "properties": {
    "referralCount": { "type": "integer" },
    "referrals": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": { "discipline": { "type": "string" }, "triggeredBy": { "type": "string" }, "reason": { "type": "string" } }
      }
    },
    "mandatoryDisclaimer": { "type": "string" },
    "recommendation": { "type": "string" }
  }
}
```
## Validation

### Input Validation

All inputs are validated against schemas before execution:

1. **Schema validation** - structure matches expected format.
2. **Required fields** - mandatory fields present.
3. **Enum validation** - ratings on the Very Low - Very High scale; categories on the allowed lists.
4. **Business rules** - capacity-vs-vulnerability balance, hazard-type support, duplicate-id detection.
5. **Range validation** - values within acceptable ranges.

### Output Validation

All outputs are validated before delivery:

1. **Completeness** - required fields present.
2. **Consistency** - values align with input and methodology.
3. **Disclaimer presence** - the standing disclaimer is attached to every substantive output.
4. **Template conformance** - output matches template structure.
5. **Quality check** - methodology named, confidence calibrated, Sendai coverage recorded.

### CLI Validation

The `scripts/validate.ts` CLI validates assessment data files against the same business rules the registry enforces at runtime, and `scripts/risk-calculator.ts` recomputes the composite risk score so CLI numbers can be cross-checked against in-session skill output.

## Error Handling

### Validation Errors

When input validation fails, the system:

1. Identifies specific validation failures with paths.
2. Returns a `ToolResult` with `success: false` and an `errors` array (it does not throw to the caller).
3. Suggests corrections where possible.
4. Prevents execution with invalid input.

### Execution Errors

When a tool handler throws, the registry captures the error context, logs it via the event bus, and returns a structured `ToolResult` with the error message - so downstream consumers receive a deterministic error object rather than an unhandled exception. The lifecycle manager's `onError` hook and the `EventBus` enable structured debugging.

### Graceful Fallbacks

- Missing capacity data defaults capacity to the floor (1) and flags it - risk is reported with reduced confidence rather than failing.
- Unsupported hazard types are rejected by the validator with a clear message.
- Rate-limited tools return a structured "rate limit exceeded" result rather than blocking.

## Extending the Registry

### Adding a New Hazard

1. Create `references/hazard-<name>.md` following the structure of the existing modules.
2. Add the hazard to `config/schema.json` (`hazard_types.supported_hazards` enum) and `config/settings.example.json`.
3. Add the hazard's professional-referral triggers to the `flag_professional_referral` tool if it requires new disciplines.
4. Create an example assessment in `/examples`.
5. Run `scripts/validate.ts` and `scripts/risk-calculator.ts` on the example.

### Adding a New Methodology

1. Create `references/method-<name>.md` with the operational steps, not just citations.
2. Register a sub-advisor with trigger conditions, tools, and template.
3. If new computation is needed, add a tool to `config/tools.ts` with a fully-implemented handler.
4. Add input/output JSON schemas to this registry document.
5. Test with sample data.

### Adding a New Tool

1. Define the tool with metadata, input/output schemas, and a **fully-implemented** handler in `config/tools.ts`.
2. Add it to the `disasterTools` array.
3. Document input/output schemas here.
4. Add a CLI mirror in `/scripts` if offline validation is needed.
5. Test with sample inputs.

### Adding a New Template

1. Create the template in `/assets/templates/`.
2. Register it with required / optional fields.
3. Test template application.

## Lifecycle and State Management

The DRR workflow is encoded as a state machine in `config/hooks.ts` (`createDrrStateConfig`):

```
intake -> hazard_assessment -> vulnerability_capacity -> early_warning / evacuation_planning
       -> infrastructure_landuse / drought_mitigation -> recovery -> review -> closed
```

Each transition is validated against the allowed-transitions table and emitted to the `EventBus`, enabling structured logging and debugging. Hook factories (`createLoggingHook`, `createValidationHook`, `createMetricsHook`, `createDisclaimerEnforcementHook`) provide reusable lifecycle instrumentation.

## Version Management

All registry components include version information:
- Tool versions track implementation changes (currently 1.0.0).
- Methodology versions track reference-file updates.
- Template versions track formatting changes.

Deprecated components are marked but remain functional and emit warnings.

## Performance

- Frequently used methodologies are loaded on demand (lazy loading via the registry).
- Tool execution results may be cached for identical inputs.
- Schema validation is efficient (required-field checks, not full JSON-schema validators, to keep the codebase dependency-free).

## Security

- All inputs are validated before processing.
- Personally identifiable information can be redacted (config: `security.redact_personally_identifiable_information`).
- Rate limiting on tool execution (config: `security.rate_limiting`).
- No execution of arbitrary code; tool handlers are statically defined.
- No hardcoded credentials.

This registry system enables the Disaster Preparedness Strategist to provide flexible, reliable, and consistent DRR support across flood, typhoon, tsunami, earthquake, volcanic, and drought-prone regions - with the standing professional-referral disclaimer enforced on every output.