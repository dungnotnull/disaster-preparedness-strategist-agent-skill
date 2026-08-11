/**
 * Configuration Management System
 * Type-safe configuration with validation, environment variable support, and runtime safety
 * for the Disaster Risk Reduction & Preparedness Strategist skill.
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// ==================== Configuration Interfaces ====================

interface LLMConfig {
  provider: 'anthropic' | 'openai' | 'custom';
  model: string;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
  retry: {
    maxAttempts: number;
    backoffMs: number;
    exponentialBase: number;
  };
}

interface SystemConfig {
  name: string;
  environment: 'development' | 'staging' | 'production';
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  debugMode: boolean;
}

/** Feature flags toggling each DRR capability family. */
interface FeaturesConfig {
  enableHazardAssessment: boolean;
  enableVulnerabilityCapacity: boolean;
  enableEarlyWarning: boolean;
  enableEvacuationPlanning: boolean;
  enableResilientInfrastructure: boolean;
  enableLandUsePlanning: boolean;
  enableRecoveryBuildBackBetter: boolean;
  enableDroughtMitigation: boolean;
  enableCbdrm: boolean;
  enableProfessionalReferral: boolean;
}

interface HazardTypeConfig {
  supportedHazards: string[];
  defaultAssessmentDepth: 'rapid' | 'standard' | 'comprehensive';
  includeClimateProjections: boolean;
}

interface ValidationConfig {
  strictMode: boolean;
  requireProfessionalDisclaimer: boolean;
  maxHazardsPerAssessment: number;
  maxVulnerabilityFactors: number;
  maxPopulationGroups: number;
  minEvidenceForConfidence: number;
}

interface OutputConfig {
  format: 'structured' | 'narrative' | 'both';
  includeMetadata: boolean;
  includeConfidenceScores: boolean;
  includeSourceAttribution: boolean;
  timestampFormat: 'ISO8601' | 'Unix' | 'RFC2822';
  language: string;
}

interface SecurityConfig {
  sanitizeInputs: boolean;
  maxInputLength: number;
  rateLimiting: {
    enabled: boolean;
    maxRequestsPerMinute: number;
  };
  redactPersonallyIdentifiableInformation: boolean;
}

interface GuardrailsConfig {
  forbidDefinitiveForecasts: boolean;
  forbidNamedIndividualJudgments: boolean;
  alwaysRecommendOfficialChannels: boolean;
  requireEngineeringReferralForStructural: boolean;
  requireProfessionalDisclaimer: boolean;
}

export interface Config {
  version: string;
  system: SystemConfig;
  llm: LLMConfig;
  features: FeaturesConfig;
  hazardTypes: HazardTypeConfig;
  validation: ValidationConfig;
  output: OutputConfig;
  security: SecurityConfig;
  guardrails: GuardrailsConfig;
}

// ==================== Configuration Manager ====================

class ConfigManager {
  private config: Config | null = null;
  private configPath: string;

  constructor(configPath: string = './config/settings.json') {
    this.configPath = resolve(configPath);
  }

  load(): Config {
    if (this.config) {
      return this.config;
    }

    if (!existsSync(this.configPath)) {
      throw new Error(`Configuration file not found: ${this.configPath}`);
    }

    try {
      const rawConfig = readFileSync(this.configPath, 'utf-8');
      this.config = JSON.parse(rawConfig) as Config;
      this.validate(this.config);
      this.applyEnvironmentOverrides(this.config);
      return this.config;
    } catch (error) {
      throw new Error(
        `Failed to load configuration: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  private validate(config: Config): void {
    if (!config.version || !/^\d+\.\d+\.\d+$/.test(config.version)) {
      throw new Error('Invalid version format. Expected semantic versioning (e.g., 1.0.0)');
    }

    if (!config.system?.name || !config.system?.environment) {
      throw new Error('System configuration must include name and environment');
    }

    if (!config.llm?.provider || !config.llm?.model) {
      throw new Error('LLM configuration must include provider and model');
    }

    if (config.llm.temperature < 0 || config.llm.temperature > 2) {
      throw new Error('LLM temperature must be between 0 and 2');
    }

    if (config.features === undefined) {
      throw new Error('Features configuration is required');
    }

    if (
      !config.hazardTypes?.supportedHazards ||
      config.hazardTypes.supportedHazards.length === 0
    ) {
      throw new Error('At least one supported hazard type must be configured');
    }

    if (config.guardrails?.requireProfessionalDisclaimer && !config.validation?.requireProfessionalDisclaimer) {
      throw new Error('Guardrails require professional disclaimer but validation does not enforce it');
    }
  }

  private applyEnvironmentOverrides(config: Config): void {
    if (process.env.LLM_MODEL) {
      config.llm.model = process.env.LLM_MODEL;
    }
    if (process.env.LLM_TEMPERATURE) {
      config.llm.temperature = parseFloat(process.env.LLM_TEMPERATURE);
    }
    if (process.env.LOG_LEVEL) {
      config.system.logLevel = process.env.LOG_LEVEL as SystemConfig['logLevel'];
    }
    if (process.env.ENVIRONMENT) {
      config.system.environment = process.env.ENVIRONMENT as SystemConfig['environment'];
    }
    if (process.env.OUTPUT_LANGUAGE) {
      config.output.language = process.env.OUTPUT_LANGUAGE;
    }
  }

  reload(): Config {
    this.config = null;
    return this.load();
  }

  get(): Config {
    if (!this.config) {
      return this.load();
    }
    return this.config;
  }

  isProduction(): boolean {
    return this.get().system.environment === 'production';
  }

  isDevelopment(): boolean {
    return this.get().system.environment === 'development';
  }

  getLLMConfig(): LLMConfig {
    return this.get().llm;
  }

  getFeatures(): FeaturesConfig {
    return this.get().features;
  }

  getGuardrails(): GuardrailsConfig {
    return this.get().guardrails;
  }

  isHazardSupported(hazard: string): boolean {
    return this.get().hazardTypes.supportedHazards.includes(hazard.toLowerCase());
  }
}

// ==================== Singleton Access ====================

let configManager: ConfigManager | null = null;

export function getConfigManager(configPath?: string): ConfigManager {
  if (!configManager) {
    configManager = new ConfigManager(configPath);
  }
  return configManager;
}

export function getConfig(configPath?: string): Config {
  return getConfigManager(configPath).get();
}

export function resetConfigManager(): void {
  configManager = null;
}
