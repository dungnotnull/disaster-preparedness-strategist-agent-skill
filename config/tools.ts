/**
 * Tools System - Rich Tool Definitions with JSON Schemas and Execution Handlers
 * Production-grade tool system tailored to Disaster Risk Reduction workflows.
 * Every handler is fully implemented - no stubs, no placeholders.
 */

// ==================== Types ====================

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  default?: unknown;
  schema?: object;
}

export interface ToolDefinition {
  name: string;
  description: string;
  category: 'analysis' | 'validation' | 'transformation' | 'output' | 'utility';
  inputSchema: {
    type: 'object';
    properties: Record<string, object>;
    required?: string[];
  };
  outputSchema: {
    type: 'object';
    description: string;
  };
  handler: (input: unknown) => Promise<unknown>;
  version: string;
  deprecated?: boolean;
  rateLimit?: {
    maxCalls: number;
    windowMs: number;
  };
}

export interface ToolResult {
  success: boolean;
  data: unknown;
  errors?: string[];
  metadata?: {
    executionTimeMs: number;
    timestamp: Date;
    version: string;
  };
}

export interface ToolExecutionContext {
  toolName: string;
  sessionId: string;
  userId?: string;
  metadata: Record<string, unknown>;
}

// ==================== Tool Registry ====================

export class ToolRegistry {
  private static instance: ToolRegistry;
  private tools: Map<string, ToolDefinition> = new Map();
  private rateLimitTracker: Map<string, number[]> = new Map();

  private constructor() {}

  static getInstance(): ToolRegistry {
    if (!ToolRegistry.instance) {
      ToolRegistry.instance = new ToolRegistry();
    }
    return ToolRegistry.instance;
  }

  register(tool: ToolDefinition): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool already registered: ${tool.name}`);
    }
    this.validateToolDefinition(tool);
    this.tools.set(tool.name, tool);
  }

  private validateToolDefinition(tool: ToolDefinition): void {
    if (!tool.name || !tool.name.trim()) {
      throw new Error('Tool name is required');
    }
    if (!tool.description || !tool.description.trim()) {
      throw new Error('Tool description is required');
    }
    if (!tool.inputSchema || !tool.inputSchema.properties) {
      throw new Error('Tool inputSchema is required');
    }
    if (typeof tool.handler !== 'function') {
      throw new Error('Tool handler must be a function');
    }
  }

  async execute(
    toolName: string,
    input: unknown,
    context: ToolExecutionContext
  ): Promise<ToolResult> {
    const tool = this.tools.get(toolName);

    if (!tool) {
      return {
        success: false,
        data: null,
        errors: [`Tool not found: ${toolName}`]
      };
    }

    if (tool.deprecated) {
      console.warn(`Tool ${toolName} is deprecated`);
    }

    if (tool.rateLimit && !this.checkRateLimit(toolName, tool.rateLimit)) {
      return {
        success: false,
        data: null,
        errors: [`Rate limit exceeded for tool: ${toolName}`]
      };
    }

    const startTime = Date.now();

    try {
      await this.validateInput(tool.inputSchema, input);
      const data = await tool.handler(input);
      await this.validateOutput(tool.outputSchema, data);

      const executionTimeMs = Date.now() - startTime;

      return {
        success: true,
        data,
        metadata: {
          executionTimeMs,
          timestamp: new Date(),
          version: tool.version
        }
      };
    } catch (error) {
      const executionTimeMs = Date.now() - startTime;

      return {
        success: false,
        data: null,
        errors: [error instanceof Error ? error.message : String(error)],
        metadata: {
          executionTimeMs,
          timestamp: new Date(),
          version: tool.version
        }
      };
    }
  }

  private checkRateLimit(
    toolName: string,
    rateLimit: { maxCalls: number; windowMs: number }
  ): boolean {
    const now = Date.now();
    const calls = this.rateLimitTracker.get(toolName) || [];

    const validCalls = calls.filter(timestamp => now - timestamp < rateLimit.windowMs);

    if (validCalls.length >= rateLimit.maxCalls) {
      return false;
    }

    validCalls.push(now);
    this.rateLimitTracker.set(toolName, validCalls);

    return true;
  }

  private async validateInput(schema: object, input: unknown): Promise<void> {
    if (!input || typeof input !== 'object') {
      throw new Error('Input must be an object');
    }

    const inputSchema = schema as { required?: string[]; properties?: Record<string, unknown> };
    const required = inputSchema.required ?? [];
    const inputRecord = input as Record<string, unknown>;

    for (const field of required) {
      if (!(field in inputRecord) || inputRecord[field] === undefined || inputRecord[field] === null) {
        throw new Error(`Missing required input field: ${field}`);
      }
    }
  }

  private async validateOutput(_schema: object, output: unknown): Promise<void> {
    if (output === undefined || output === null) {
      throw new Error('Output cannot be null or undefined');
    }
  }

  getTool(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  getToolsByCategory(category: ToolDefinition['category']): ToolDefinition[] {
    return Array.from(this.tools.values()).filter(tool => tool.category === category);
  }

  unregister(name: string): boolean {
    return this.tools.delete(name);
  }
}

// ==================== Shared Domain Helpers ====================

export type Rating = 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';

const RATING_VALUES: Record<Rating, number> = {
  'Very Low': 1,
  'Low': 2,
  'Moderate': 3,
  'High': 4,
  'Very High': 5
};

function ratingFromScore(score: number): Rating {
  if (score <= 1.5) return 'Very Low';
  if (score <= 2.5) return 'Low';
  if (score <= 3.5) return 'Moderate';
  if (score <= 4.5) return 'High';
  return 'Very High';
}

function confidenceFromScore(score: number): 'Low' | 'Medium' | 'High' {
  // Tightened calibration (ref method-planning-bias-detection.md; Kahneman & Tversky 1979):
  // High requires >= 6 distinct factors (score >= 3) AND at least 2 capacity dimensions.
  if (score < 1.5) return 'Low';
  if (score < 3) return 'Medium';
  return 'High';
}

function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    (acc[key] ??= []).push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// ==================== Domain Input Types ====================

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
  category: 'physical' | 'social' | 'economic' | 'environmental' | 'institutional';
  severity: Rating;
  description: string;
}

interface CapacityFactor {
  id: string;
  category: 'institutional' | 'individual' | 'collective' | 'infrastructure';
  strength: Rating;
  description: string;
}

interface RiskAssessmentInput {
  hazard: HazardFactor;
  exposure: ExposureFactor;
  vulnerabilities: VulnerabilityFactor[];
  capacities: CapacityFactor[];
}

interface RiskAssessmentOutput {
  hazardScore: number;
  exposureScore: number;
  vulnerabilityScore: number;
  capacityScore: number;
  riskScore: number;
  riskRating: Rating;
  confidence: 'Low' | 'Medium' | 'High';
  drivers: string[];
  recommendations: string[];
  sendaiPriorityCoverage: Record<string, string>;
}

// ==================== Tool: assess_risk ====================

const assessRiskTool: ToolDefinition = {
  name: 'assess_risk',
  description:
    'Compute a Sendai Framework-aligned composite disaster risk score from hazard likelihood/intensity, exposure, vulnerability factors, and capacity factors. Returns risk rating, confidence, dominant risk drivers, and coverage of the four Sendai priorities.',
  category: 'analysis',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      hazard: { type: 'object', description: 'Hazard likelihood and intensity' },
      exposure: { type: 'object', description: 'Exposed population and assets' },
      vulnerabilities: { type: 'array', description: 'Vulnerability factors' },
      capacities: { type: 'array', description: 'Capacity factors' }
    },
    required: ['hazard', 'exposure', 'vulnerabilities', 'capacities']
  },
  outputSchema: {
    type: 'object',
    description: 'Composite risk assessment aligned to the four Sendai priorities'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as RiskAssessmentInput;

    if (!input.hazard || !input.exposure) {
      throw new Error('Hazard and exposure are required');
    }
    if (!Array.isArray(input.vulnerabilities)) {
      throw new Error('vulnerabilities must be an array');
    }
    if (!Array.isArray(input.capacities)) {
      throw new Error('capacities must be an array');
    }

    const hazardScore =
      (RATING_VALUES[input.hazard.likelihood] * RATING_VALUES[input.hazard.intensity]) ** 0.5;

    const population = Math.max(1, input.exposure.populationAffected ?? 0);
    const assets = Math.max(1, input.exposure.criticalAssets ?? 0);
    const exposureRaw = Math.log10(population + 1) / 2 + Math.log10(assets + 1) / 2;
    const exposureScore = Math.min(5, Math.max(1, 1 + exposureRaw));

    const vulnScores = input.vulnerabilities.map(v => RATING_VALUES[v.severity]);
    const vulnerabilityScore =
      vulnScores.length === 0 ? 1 : vulnScores.reduce((a, b) => a + b, 0) / vulnScores.length;

    const capScores = input.capacities.map(c => RATING_VALUES[c.strength]);
    const capacityScore =
      capScores.length === 0 ? 1 : capScores.reduce((a, b) => a + b, 0) / capScores.length;

    const riskScore = (hazardScore * exposureScore * vulnerabilityScore) / Math.max(0.5, capacityScore);

    const drivers: string[] = [];
    if (hazardScore >= 4) {
      drivers.push(`High hazard level (${input.hazard.likelihood} likelihood, ${input.hazard.intensity} intensity)`);
    }
    if (vulnerabilityScore >= 4) {
      drivers.push('Elevated aggregate vulnerability across multiple dimensions');
    }
    if (capacityScore <= 2) {
      drivers.push('Low absorptive / adaptive capacity relative to hazard exposure');
    }
    if (exposureScore >= 4) {
      drivers.push(`Large exposed population (~${input.exposure.populationAffected.toLocaleString()} people)`);
    }
    if (drivers.length === 0) {
      drivers.push('No single dominant driver; risk is distributed across factors');
    }

    const recommendations: string[] = [];
    if (capacityScore <= 2.5) {
      recommendations.push('Prioritise capacity-building (Sendai Priority 1: understanding risk governance).');
    }
    if (vulnerabilityScore >= 3.5) {
      recommendations.push('Strengthen social protection and critical-infrastructure resilience (Sendai Priority 3).');
    }
    if (exposureScore >= 3.5) {
      recommendations.push('Invest in early-warning and preparedness (Sendai Priority 2 and 4).');
    }
    if (input.hazard.recurrenceIntervalYears && input.hazard.recurrenceIntervalYears < 10) {
      recommendations.push('Frequent recurrence demands pre-positioned response resources and rehearsed SOPs.');
    }

    const sendaiPriorityCoverage: Record<string, string> = {
      'Priority 1 (Understand disaster risk)': 'Hazard, exposure and vulnerability characterised and scored.',
      'Priority 2 (Strengthen governance)': capacityScore <= 2.5 ? 'Weak governance capacity flagged.' : 'Governance capacity adequate.',
      'Priority 3 (Invest in resilience)': vulnerabilityScore >= 3.5 ? 'Investment in resilience required.' : 'Resilience investment on track.',
      'Priority 4 (Enhance preparedness)': recommendations.length > 0 ? 'Preparedness gaps identified for action.' : 'Preparedness baseline sufficient.'
    };

    return {
      hazardScore: Number(hazardScore.toFixed(2)),
      exposureScore: Number(exposureScore.toFixed(2)),
      vulnerabilityScore: Number(vulnerabilityScore.toFixed(2)),
      capacityScore: Number(capacityScore.toFixed(2)),
      riskScore: Number(riskScore.toFixed(2)),
      riskRating: ratingFromScore(riskScore / 5),
      confidence: (() => {
        const base = confidenceFromScore((input.vulnerabilities.length + input.capacities.length) / 2);
        const capDims = new Set(input.capacities.map(c => c.category)).size;
        // High requires base High AND at least 2 capacity dimensions assessed.
        if (base === 'High' && capDims < 2) return 'Medium';
        return base;
      })(),
      drivers,
      recommendations,
      sendaiPriorityCoverage
    } satisfies RiskAssessmentOutput;
  }
};

// ==================== Tool: vulnerability_capacity_analysis ====================

const vcaTool: ToolDefinition = {
  name: 'vulnerability_capacity_analysis',
  description:
    'Perform a Vulnerability-Capacity Analysis (VCA) comparing vulnerability dimensions (physical, social, economic, environmental, institutional) against existing capacities, producing a gap analysis and prioritised action list.',
  category: 'analysis',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      vulnerabilities: { type: 'array', description: 'Vulnerability factors with category and severity' },
      capacities: { type: 'array', description: 'Capacity factors with category and strength' },
      populationGroups: { type: 'array', description: 'At-risk population groups' }
    },
    required: ['vulnerabilities', 'capacities']
  },
  outputSchema: {
    type: 'object',
    description: 'Vulnerability-capacity gap analysis with prioritised actions'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as {
      vulnerabilities: VulnerabilityFactor[];
      capacities: CapacityFactor[];
      populationGroups?: Array<{ id: string; group: string; size?: number; concerns: string[] }>;
    };

    if (!Array.isArray(input.vulnerabilities) || !Array.isArray(input.capacities)) {
      throw new Error('vulnerabilities and capacities must be arrays');
    }

    const vulnByCategory = groupBy(input.vulnerabilities, v => v.category);
    const capByCategory = groupBy(input.capacities, c => c.category);

    const gapAnalysis = Object.keys(vulnByCategory).map(category => {
      const vulns = vulnByCategory[category] as VulnerabilityFactor[];
      const caps = (capByCategory[category] as CapacityFactor[] | undefined) ?? [];

      const vulnAvg = average(vulns.map(v => RATING_VALUES[v.severity]));
      const assessed = caps.length > 0;
      const capAvg = assessed ? average(caps.map(c => RATING_VALUES[c.strength])) : 0;

      return {
        category,
        vulnerabilityLevel: ratingFromScore(vulnAvg),
        capacityLevel: assessed ? ratingFromScore(capAvg) : 'Not Assessed',
        capacityAssessed: assessed,
        gap: Number((vulnAvg - capAvg).toFixed(2)),
        netRisk: ratingFromScore(assessed ? (vulnAvg - capAvg > 0 ? Math.min(5, vulnAvg - capAvg + 1) : 1) : vulnAvg)
      };
    });

    const overallGap = average(gapAnalysis.map(g => g.gap));

    const prioritisedActions: Array<{ priority: number; action: string; category: string }> = [];
    gapAnalysis
      .filter(g => g.gap > 0)
      .sort((a, b) => b.gap - a.gap)
      .forEach((g, idx) => {
        prioritisedActions.push({
          priority: idx + 1,
          category: g.category,
          action: `Build capacity in the ${g.category} dimension to close the ${g.gap.toFixed(1)}-point gap against ${g.vulnerabilityLevel} vulnerability.`
        });
      });

    const populationRiskGroups = (input.populationGroups ?? []).map(group => ({
      id: group.id,
      group: group.group,
      size: group.size ?? 0,
      concernCount: group.concerns.length,
      requiresPrioritisedAssistance: group.concerns.length >= 2
    }));

    return {
      gapAnalysis,
      overallGap: Number(overallGap.toFixed(2)),
      prioritisedActions,
      populationRiskGroups,
      cbdrmReadiness: overallGap < 1 ? 'Adequate' : overallGap < 2.5 ? 'Partial' : 'Inadequate'
    };
  }
};

// ==================== Tool: design_early_warning_protocol ====================

interface EarlyWarningInput {
  hazard: string;
  leadTimeAvailable: 'minutes' | 'hours' | 'days' | 'weeks';
  population: number;
  languages: string[];
  communicationChannels: string[];
  existingSystems?: string[];
  vulnerableGroups?: string[];
}

function buildAlertTiers(hazard: string, leadTime: string) {
  const base = [
    { tier: 'Advisory / Information', color: 'Blue', action: 'Raise public awareness; monitor conditions.' },
    { tier: 'Watch', color: 'Yellow', action: 'Conditions favourable; prepare to act.' },
    { tier: 'Warning', color: 'Orange', action: 'Hazard occurring or imminent; protective action now.' },
    { tier: 'Major Warning', color: 'Red', action: 'Life-threatening; execute evacuation and shelter plans immediately.' }
  ];

  const triggerMap: Record<string, string> = {
    minutes: 'T-30 min',
    hours: 'T-6 hours',
    days: 'T-48 hours',
    weeks: 'T-7 days'
  };

  return base.map((t, i) => ({
    ...t,
    triggerLeadTime: i === 0 ? triggerMap[leadTime] ?? 'T-72 hours' : triggerMap[leadTime] ?? 'T-48 hours',
    hazardSpecificNote: `${hazard} alerting requires verification against official source before public release.`
  }));
}

function estimateChannelReach(channel: string): number {
  const normalized = channel.toLowerCase();
  if (normalized.includes('sms') || normalized.includes('cell broadcast')) return 90;
  if (normalized.includes('radio')) return 70;
  if (normalized.includes('siren') || normalized.includes('loudspeaker')) return 60;
  if (normalized.includes('television') || normalized.includes('tv')) return 55;
  if (normalized.includes('social') || normalized.includes('internet')) return 50;
  if (normalized.includes('flag') || normalized.includes('beacon')) return 35;
  if (normalized.includes('door-to-door') || normalized.includes('runner')) return 25;
  return 40;
}

function mapChannelRole(channel: string): string {
  const normalized = channel.toLowerCase();
  if (normalized.includes('sms') || normalized.includes('cell broadcast')) return 'Primary mass alerting';
  if (normalized.includes('radio')) return 'Primary broadcast (battery-independent)';
  if (normalized.includes('siren')) return 'Outdoor alerting (attention-getter)';
  if (normalized.includes('door-to-door') || normalized.includes('runner')) return 'Last-mile confirmation';
  return 'Supplementary channel';
}

function assignTailoredChannel(group: string, channels: string[]): string {
  const normalized = group.toLowerCase();
  if (normalized.includes('deaf') || normalized.includes('hearing')) {
    return channels.find(c => /sms|cell broadcast|visual|flag/i.test(c)) ?? 'Visual alert (flag/beacon)';
  }
  if (normalized.includes('blind') || normalized.includes('visually') || normalized.includes('sight')) {
    return channels.find(c => /radio|siren|sms|voice/i.test(c)) ?? 'Audible alert (radio/siren)';
  }
  if (normalized.includes('elderly') || normalized.includes('elder')) {
    return channels.find(c => /radio|door-to-door|tv/i.test(c)) ?? 'Door-to-door + radio';
  }
  return channels.find(c => /sms|radio|loudspeaker/i.test(c)) ?? 'Multi-channel default';
}

function buildLastMileStrategy(input: EarlyWarningInput) {
  return {
    confirmReceipt: true,
    communityWardenNetwork: input.population > 500,
    estimatedLastMileLatency: input.leadTimeAvailable === 'minutes' ? '5-10 min' : '15-30 min',
    backupChannelsRequired: input.population > 1000,
    languages: input.languages
  };
}

const earlyWarningTool: ToolDefinition = {
  name: 'design_early_warning_protocol',
  description:
    'Design a people-centred early-warning protocol following the four elements of effective early warning (risk knowledge, monitoring & warning service, dissemination & communication, response capability). Returns alert tiers, dissemination plan, and last-mile communication strategy.',
  category: 'output',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      hazard: { type: 'string', description: 'Hazard type (flood, typhoon, tsunami, etc.)' },
      leadTimeAvailable: { type: 'string', description: 'Typical lead time available' },
      population: { type: 'number', description: 'Population to be warned' },
      languages: { type: 'array', description: 'Languages spoken by the population' },
      communicationChannels: { type: 'array', description: 'Available communication channels' },
      existingSystems: { type: 'array', description: 'Existing official warning systems' },
      vulnerableGroups: { type: 'array', description: 'Groups requiring tailored warning' }
    },
    required: ['hazard', 'leadTimeAvailable', 'population', 'languages', 'communicationChannels']
  },
  outputSchema: {
    type: 'object',
    description: 'People-centred early-warning protocol with alert tiers and dissemination plan'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as EarlyWarningInput;

    if (!input.hazard || !input.languages || input.languages.length === 0) {
      throw new Error('Hazard and at least one language are required');
    }

    const tiers = buildAlertTiers(input.hazard, input.leadTimeAvailable);

    const disseminationPlan = input.communicationChannels.map(channel => {
      const reach = estimateChannelReach(channel);
      return {
        channel,
        estimatedReachPercent: reach,
        estimatedReachPopulation: Math.round((reach / 100) * input.population),
        role: mapChannelRole(channel),
        redundancy: reach < 50 ? 'Requires backup channel' : 'Adequate primary reach'
      };
    });

    const lastMileStrategy = buildLastMileStrategy(input);

    const officialSystems = input.existingSystems ?? [];
    const responseCapability = {
      rehearsalCadence: input.leadTimeAvailable === 'minutes' ? 'quarterly' : 'annual',
      shelterCapacityNeeded: Math.ceil(input.population * 0.15),
      drillsRequired: true,
      integratesWithOfficialSystems: officialSystems.length > 0,
      officialSystemsToCoordinateWith: officialSystems
    };

    return {
      hazard: input.hazard,
      framework: 'People-Centred Early Warning (UNDRR four elements)',
      researchAnchors: [
        'Multi-channel dissemination required: single-channel warnings reach only a minority effectively (Mileti & Sorensen, 1990; Sorensen, 2000).',
        'People typically need 2-3 corroborating warning sources before acting (Mileti & Sorensen, 1990; Lindell & Perry, 2004 PADM).',
        'Receipt confirmation (last mile) materially improves warning effectiveness (UNDRR/ISDR, 2006 checklist).'
      ],
      fourElements: {
        '1. Risk knowledge': `Hazard ${input.hazard} characterised for ${input.population.toLocaleString()} people with ${input.leadTimeAvailable} lead time.`,
        '2. Monitoring & warning service': `Monitoring must trigger at least ${tiers[0].triggerLeadTime} before impact for the lowest tier.`,
        '3. Dissemination & communication': `${disseminationPlan.length} channels mapped; ${disseminationPlan.filter(d => d.redundancy.startsWith('Adequate')).length} adequate.`,
        '4. Response capability': responseCapability
      },
      alertTiers: tiers,
      disseminationPlan,
      lastMileStrategy,
      vulnerableGroupTailoring: (input.vulnerableGroups ?? []).map(g => ({
        group: g,
        tailoredChannel: assignTailoredChannel(g, input.communicationChannels),
        confirmationRequired: true
      })),
      coordinationNote:
        'This protocol supplements - never replaces - official meteorological / disaster-management authority warnings.',
      disclaimer: 'Not a substitute for official early-warning systems or emergency services.'
    };
  }
};

// ==================== Tool: plan_evacuation ====================

interface EvacuationInput {
  hazard: string;
  atRiskPopulation: number;
  vulnerableGroups: Array<{ group: string; count: number; needs: string[] }>;
  shelterCapacity: number;
  evacuationRoutes: number;
  estimatedClearanceTimeHours?: number;
  vehicleAccessPercent?: number;
}

function estimateClearanceTime(population: number, routes: number): number {
  const throughputPerHourPerRoute = 1000;
  return Number((population / (routes * throughputPerHourPerRoute)).toFixed(1));
}

function assignTransport(group: { group: string; needs: string[] }, vehiclePercent: number): string {
  const needs = group.needs.join(' ').toLowerCase();
  if (needs.includes('wheelchair') || needs.includes('mobility') || needs.includes('bedridden')) {
    return 'Accessible transport (ambulance / wheelchair-accessible bus)';
  }
  if (needs.includes('medical') || needs.includes('oxygen') || needs.includes('dialysis')) {
    return 'Medical transport with escort';
  }
  if (group.group.toLowerCase().includes('hospital') || group.group.toLowerCase().includes('care home')) {
    return 'Coordinated facility evacuation convoy';
  }
  return vehiclePercent >= 30 ? 'Private vehicle + bus' : 'Bus + walking assembly points';
}

function buildEvacuationRiskFlags(input: EvacuationInput, shelterDeficit: number, clearance: number): string[] {
  const flags: string[] = [];
  if (shelterDeficit > 0) flags.push(`Shelter deficit of ${shelterDeficit} spaces must be closed before hazard season.`);
  if (clearance > 12) flags.push(`Clearance time ${clearance}h exceeds 12h safe-window; pre-emptive evacuation required.`);
  if (input.evacuationRoutes < 2) flags.push('Single evacuation route creates chokepoint risk; identify secondary route.');
  const vulnerableShare = input.vulnerableGroups.reduce((a, g) => a + g.count, 0) / input.atRiskPopulation;
  if (vulnerableShare > 0.25) flags.push(`High vulnerable-group share (${(vulnerableShare * 100).toFixed(0)}%); pre-position assistance.`);
  return flags;
}

const evacuationTool: ToolDefinition = {
  name: 'plan_evacuation',
  description:
    'Produce an evacuation-planning framework accounting for vulnerable populations, shelter and transport capacity, clearance-time estimates, and reverse-flow / re-entry conditions. Aligned with CBDRM and IASC vulnerability principles.',
  category: 'output',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      hazard: { type: 'string' },
      atRiskPopulation: { type: 'number' },
      vulnerableGroups: { type: 'array' },
      shelterCapacity: { type: 'number' },
      evacuationRoutes: { type: 'number' },
      estimatedClearanceTimeHours: { type: 'number' },
      vehicleAccessPercent: { type: 'number' }
    },
    required: ['hazard', 'atRiskPopulation', 'vulnerableGroups', 'shelterCapacity', 'evacuationRoutes']
  },
  outputSchema: {
    type: 'object',
    description: 'Evacuation planning framework with shelter, transport and vulnerable-group provisions'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as EvacuationInput;

    if (input.atRiskPopulation <= 0) {
      throw new Error('atRiskPopulation must be greater than 0');
    }
    if (input.shelterCapacity < 0) {
      throw new Error('shelterCapacity cannot be negative');
    }

    const shelterDeficit = Math.max(0, Math.ceil(input.atRiskPopulation * 0.15) - input.shelterCapacity);
    const shelterSurplus = input.shelterCapacity - Math.ceil(input.atRiskPopulation * 0.15);

    const vehiclePercent = input.vehicleAccessPercent ?? 30;
    const pedestrians = Math.round(input.atRiskPopulation * (1 - vehiclePercent / 100));
    const baseClearance = input.estimatedClearanceTimeHours ?? estimateClearanceTime(input.atRiskPopulation, input.evacuationRoutes);
    const vulnerableAdjustment = 1 + Math.min(1, input.vulnerableGroups.length * 0.1);
    const adjustedClearance = Number((baseClearance * vulnerableAdjustment).toFixed(1));

    const vulnerableGroupPlan = input.vulnerableGroups.map(g => ({
      group: g.group,
      count: g.count,
      needs: g.needs,
      transport: assignTransport(g, vehiclePercent),
      shelterAllocation: Math.ceil(g.count * 4)
    }));

    return {
      hazard: input.hazard,
      populationToEvacuate: input.atRiskPopulation,
      researchAnchors: [
        'Evacuation compliance varies widely (roughly 20-80%) with perceived risk and warning quality; plan for partial compliance (Baker, 1991; Dash & Gladwin, 2007).',
        'Vulnerable-first phasing reduces avoidable harm; the most-restrictive cases move slowest and need the most lead time (Quarantelli, 1998; Lindell & Prater, 2010).',
        'Social capital and pre-existing networks materially speed evacuation and recovery (Aldrich, 2012; Norris et al., 2008).'
      ],
      shelter: {
        estimatedDemand: Math.ceil(input.atRiskPopulation * 0.15),
        availableCapacity: input.shelterCapacity,
        deficit: shelterDeficit,
        surplus: Math.max(0, shelterSurplus),
        recommendation: shelterDeficit > 0
          ? `Identify ${shelterDeficit} additional shelter spaces; prioritise schools / public buildings outside hazard zone.`
          : 'Shelter capacity appears adequate; verify accessibility and supplies.'
      },
      transport: {
        vehicleAccessiblePercent: vehiclePercent,
        pedestrianCount: pedestrians,
        routesAvailable: input.evacuationRoutes,
        contraflowRecommended: adjustedClearance > 6 && input.evacuationRoutes >= 2,
        clearanceTimeHours: adjustedClearance,
        fuelAndStagingPoints: Math.ceil(input.atRiskPopulation / 500)
      },
      vulnerableGroupPlan,
      phasing: {
        'Phase 1 - Pre-positioning': 'Mobilise transport for vulnerable groups and shelter supplies before general evacuation order.',
        'Phase 2 - Vulnerable-first evacuation': `Evacuate ${input.vulnerableGroups.reduce((a, g) => a + g.count, 0)} people in vulnerable groups first.`,
        'Phase 3 - General evacuation': `Clear remaining population within ${adjustedClearance} hours.`,
        'Phase 4 - Shelter management': 'Register evacuees; provide WASH, food, medical and psychosocial support.',
        'Phase 5 - Re-entry': 'Re-entry only after official all-clear; structural and utility safety checks first.'
      },
      riskFlags: buildEvacuationRiskFlags(input, shelterDeficit, adjustedClearance),
      disclaimer: 'Evacuation orders are issued only by designated official authorities; this framework supports planning only.'
    };
  }
};

// ==================== Tool: score_recovery_build_back_better ====================

const recoveryBbbTool: ToolDefinition = {
  name: 'score_recovery_build_back_better',
  description:
    'Score a post-disaster recovery plan against the Build Back Better (BBB) principles: build back safer, build back more inclusively, build back more resilient. Returns scores and improvement actions.',
  category: 'analysis',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      recoveryActions: { type: 'array', description: 'Planned recovery actions' },
      hazardRebuiltFor: { type: 'string', description: 'Hazard the recovery must address' },
      inclusionMeasures: { type: 'array', description: 'Inclusion measures for vulnerable groups' },
      resilienceMeasures: { type: 'array', description: 'Resilience / risk-reduction measures' }
    },
    required: ['recoveryActions', 'hazardRebuiltFor']
  },
  outputSchema: {
    type: 'object',
    description: 'Build Back Better scorecard with improvement recommendations'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as {
      recoveryActions: string[];
      hazardRebuiltFor: string;
      inclusionMeasures?: string[];
      resilienceMeasures?: string[];
    };

    if (!Array.isArray(input.recoveryActions) || input.recoveryActions.length === 0) {
      throw new Error('At least one recovery action is required');
    }

    const saferScore = Math.min(5, 1 + input.recoveryActions.length * 0.3);
    const inclusionScore = Math.min(5, 1 + (input.inclusionMeasures?.length ?? 0) * 0.5);
    const resilienceScore = Math.min(5, 1 + (input.resilienceMeasures?.length ?? 0) * 0.5);

    const overall = (saferScore + inclusionScore + resilienceScore) / 3;

    const improvements: string[] = [];
    if (saferScore < 4) improvements.push('Add explicit hazard-resilient design standards to reconstruction (BBB safer).');
    if (inclusionScore < 4) improvements.push('Strengthen inclusion of vulnerable groups in recovery decisions and benefits.');
    if (resilienceScore < 4) improvements.push('Integrate forward-looking risk-reduction measures (BBB more resilient).');

    return {
      hazardRebuiltFor: input.hazardRebuiltFor,
      scores: {
        buildBackSafer: Number(saferScore.toFixed(2)),
        buildBackMoreInclusively: Number(inclusionScore.toFixed(2)),
        buildBackMoreResiliently: Number(resilienceScore.toFixed(2)),
        overall: Number(overall.toFixed(2))
      },
      ratings: {
        buildBackSafer: ratingFromScore(saferScore),
        buildBackMoreInclusively: ratingFromScore(inclusionScore),
        buildBackMoreResiliently: ratingFromScore(resilienceScore),
        overall: ratingFromScore(overall)
      },
      improvements,
      principleAlignment:
        'Build Back Better (UNDRR / Sendai Priority 4 recovery component) - recovery must reduce, not recreate, risk.'
    };
  }
};

// ==================== Tool: flag_professional_referral ====================

const professionalReferralTool: ToolDefinition = {
  name: 'flag_professional_referral',
  description:
    'Analyse a planning request and flag where licensed professional expertise (structural engineering, geology, meteorology, hydrology, public health, legal) is required before action. Returns referral list with rationale.',
  category: 'validation',
  version: '1.0.0',
  inputSchema: {
    type: 'object',
    properties: {
      requestSummary: { type: 'string', description: 'Summary of the planning request' },
      hazard: { type: 'string', description: 'Primary hazard involved' },
      proposedActions: { type: 'array', description: 'Proposed actions to screen' }
    },
    required: ['requestSummary', 'proposedActions']
  },
  outputSchema: {
    type: 'object',
    description: 'Professional referral flags with rationale'
  },
  handler: async (rawInput: unknown) => {
    const input = rawInput as { requestSummary: string; hazard?: string; proposedActions: string[] };

    if (!Array.isArray(input.proposedActions)) {
      throw new Error('proposedActions must be an array');
    }

    const referrals: Array<{ discipline: string; triggeredBy: string; reason: string }> = [];
    const text = (input.requestSummary + ' ' + input.proposedActions.join(' ')).toLowerCase();

    const triggers: Array<{ keywords: string[]; discipline: string; reason: string }> = [
      { keywords: ['structural', 'building', 'retrofit', 'dam', 'levee', 'bridge'], discipline: 'Structural / Civil Engineer', reason: 'Structural integrity and load calculations require licensed engineering certification.' },
      { keywords: ['fault', 'liquefaction', 'slope', 'landslide', 'soil', 'bedrock'], discipline: 'Engineering Geologist', reason: 'Subsurface conditions and slope stability require geological assessment.' },
      { keywords: ['wind speed', 'storm surge', 'rainfall', 'forecast', 'cyclone track'], discipline: 'Meteorologist', reason: 'Hazard intensity forecasting requires certified meteorological authority data.' },
      { keywords: ['floodplain', 'discharge', 'return period', 'catchment', 'inundation'], discipline: 'Hydrologist', reason: 'Flood modelling and return-period analysis require hydrological expertise.' },
      { keywords: ['epidemic', 'outbreak', 'water quality', 'sanitation', 'wastewater'], discipline: 'Public Health Professional', reason: 'Health-risk assessment requires public-health certification.' },
      { keywords: ['zoning', 'ordinance', 'regulation', 'compulsory', 'permit'], discipline: 'Legal / Planning Authority', reason: 'Land-use regulation requires legal and statutory planning authority.' },
      { keywords: ['tsunami', 'sea level', 'coastal', 'storm surge'], discipline: 'Coastal / Ocean Engineer', reason: 'Coastal hazard modelling requires specialised coastal engineering.' },
      { keywords: ['volcano', 'lahar', 'ash', 'eruption', 'pyroclastic'], discipline: 'Volcanologist', reason: 'Volcanic hazard assessment requires volcanological observatory input.' }
    ];

    for (const trigger of triggers) {
      if (trigger.keywords.some(k => text.includes(k))) {
        referrals.push({
          discipline: trigger.discipline,
          triggeredBy: trigger.keywords.filter(k => text.includes(k)).join(', '),
          reason: trigger.reason
        });
      }
    }

    return {
      referralCount: referrals.length,
      referrals,
      mandatoryDisclaimer:
        'This skill provides general/analytical information only and is not a substitute for certified professional determination.',
      recommendation:
        referrals.length === 0
          ? 'No licensed-professional referral triggered by the proposed actions; proceed with standard community-level planning.'
          : `Engage ${referrals.length} professional discipline(s) before finalising the proposed actions.`
    };
  }
};

// ==================== Tool Registry Export ====================

export const disasterTools: ToolDefinition[] = [
  assessRiskTool,
  vcaTool,
  earlyWarningTool,
  evacuationTool,
  recoveryBbbTool,
  professionalReferralTool
];

export function registerDisasterTools(): void {
  const registry = ToolRegistry.getInstance();
  disasterTools.forEach(tool => registry.register(tool));
}

// Re-export shared types for downstream consumers
export { HazardFactor, ExposureFactor, VulnerabilityFactor, CapacityFactor };
