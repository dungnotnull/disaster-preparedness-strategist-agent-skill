/**
 * Hooks System - Lifecycle Management, State Synchronization, Event Emission
 * Production-grade hook system tailored to the DRR workflow phases.
 */

import { EventEmitter } from 'events';

// ==================== Types ====================

export interface HookContext {
  timestamp: Date;
  sessionId: string;
  userId?: string;
  hazardType?: string;
  planningPhase?: DrrPhase;
  metadata: Record<string, unknown>;
}

export type DrrPhase =
  | 'intake'
  | 'hazard_assessment'
  | 'vulnerability_capacity'
  | 'early_warning'
  | 'evacuation_planning'
  | 'infrastructure_landuse'
  | 'recovery'
  | 'drought_mitigation'
  | 'review'
  | 'closed';

export interface LifecycleHooks {
  beforeInitialization?: (context: HookContext) => Promise<void> | void;
  afterInitialization?: (context: HookContext) => Promise<void> | void;
  beforeExecution?: (context: HookContext, input: unknown) => Promise<void> | void;
  afterExecution?: (context: HookContext, output: unknown) => Promise<void> | void;
  onError?: (context: HookContext, error: Error) => Promise<void> | void;
  beforeShutdown?: (context: HookContext) => Promise<void> | void;
  afterShutdown?: (context: HookContext) => Promise<void> | void;
}

export interface StateTransition {
  from: DrrPhase;
  to: DrrPhase;
  timestamp: Date;
  trigger: string;
}

export interface StateConfig {
  initialState: DrrPhase;
  states: Record<
    DrrPhase,
    {
      onEnter?: (context: HookContext) => Promise<void> | void;
      onExit?: (context: HookContext) => Promise<void> | void;
      allowedTransitions: DrrPhase[];
    }
  >;
}

// ==================== Event Bus ====================

export class EventBus extends EventEmitter {
  private static instance: EventBus;
  private eventHistory: Array<{ event: string; data: unknown; timestamp: Date }> = [];
  private maxHistorySize = 1000;

  private constructor() {
    super();
    this.setMaxListeners(100);
  }

  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  emit(event: string, ...args: unknown[]): boolean {
    const timestamp = new Date();
    const result = super.emit(event, ...args);

    this.eventHistory.push({
      event,
      data: args[0],
      timestamp
    });

    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    return result;
  }

  getEventHistory(limit?: number): Array<{ event: string; data: unknown; timestamp: Date }> {
    if (limit) {
      return this.eventHistory.slice(-limit);
    }
    return [...this.eventHistory];
  }

  clearHistory(): void {
    this.eventHistory = [];
  }
}

// ==================== Lifecycle Manager ====================

export class LifecycleManager {
  private hooks: LifecycleHooks = {};
  private context: HookContext;
  private eventBus: EventBus;

  constructor(sessionId: string) {
    this.context = {
      timestamp: new Date(),
      sessionId,
      metadata: {},
      planningPhase: 'intake'
    };
    this.eventBus = EventBus.getInstance();
  }

  registerHooks(hooks: LifecycleHooks): void {
    this.hooks = { ...this.hooks, ...hooks };
  }

  private async executeHook(
    hookName: keyof LifecycleHooks,
    ...args: unknown[]
  ): Promise<void> {
    const hook = this.hooks[hookName] as ((context: HookContext, ...args: unknown[]) => Promise<void> | void) | undefined;
    if (typeof hook === 'function') {
      try {
        await hook(this.context, ...args);
      } catch (error) {
        this.eventBus.emit('hook.error', {
          hook: hookName,
          error: error instanceof Error ? error.message : String(error),
          context: this.context
        });
        throw error;
      }
    }
  }

  async initialize(): Promise<void> {
    this.eventBus.emit('lifecycle.initialize.starting', this.context);
    await this.executeHook('beforeInitialization');
    await this.executeHook('afterInitialization');
    this.eventBus.emit('lifecycle.initialize.completed', this.context);
  }

  async execute<T>(input: unknown, work: () => Promise<T>): Promise<T> {
    this.eventBus.emit('lifecycle.execute.starting', { context: this.context, input });
    await this.executeHook('beforeExecution', input);

    let output: T;
    try {
      output = await work();
      await this.executeHook('afterExecution', output);
      this.eventBus.emit('lifecycle.execute.completed', {
        context: this.context,
        input,
        output
      });
      return output;
    } catch (error) {
      await this.executeHook('onError', error as Error);
      this.eventBus.emit('lifecycle.execute.failed', {
        context: this.context,
        input,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    this.eventBus.emit('lifecycle.shutdown.starting', this.context);
    await this.executeHook('beforeShutdown');
    await this.executeHook('afterShutdown');
    this.eventBus.emit('lifecycle.shutdown.completed', this.context);
  }

  updateContext(updates: Partial<HookContext>): void {
    this.context = { ...this.context, ...updates };
  }

  getContext(): HookContext {
    return { ...this.context };
  }
}

// ==================== DRR State Machine ====================

/**
 * Encodes the canonical DRR planning workflow. Each phase may only transition
 * to downstream phases that make sense given the previous analysis, while
 * still allowing the user to jump back for re-assessment.
 */
export function createDrrStateConfig(): StateConfig {
  return {
    initialState: 'intake',
    states: {
      intake: {
        allowedTransitions: ['hazard_assessment', 'closed']
      },
      hazard_assessment: {
        allowedTransitions: ['vulnerability_capacity', 'early_warning', 'evacuation_planning', 'review', 'closed']
      },
      vulnerability_capacity: {
        allowedTransitions: ['early_warning', 'evacuation_planning', 'infrastructure_landuse', 'review', 'closed']
      },
      early_warning: {
        allowedTransitions: ['evacuation_planning', 'review', 'closed']
      },
      evacuation_planning: {
        allowedTransitions: ['infrastructure_landuse', 'recovery', 'review', 'closed']
      },
      infrastructure_landuse: {
        allowedTransitions: ['recovery', 'drought_mitigation', 'review', 'closed']
      },
      drought_mitigation: {
        allowedTransitions: ['recovery', 'review', 'closed']
      },
      recovery: {
        allowedTransitions: ['review', 'closed']
      },
      review: {
        allowedTransitions: ['hazard_assessment', 'vulnerability_capacity', 'closed']
      },
      closed: {
        allowedTransitions: ['intake']
      }
    }
  };
}

export class StateMachine {
  private currentState: DrrPhase;
  private config: StateConfig;
  private transitions: StateTransition[] = [];
  private eventBus: EventBus;

  constructor(config: StateConfig) {
    this.config = config;
    this.currentState = config.initialState;
    this.eventBus = EventBus.getInstance();
  }

  getCurrentState(): DrrPhase {
    return this.currentState;
  }

  canTransitionTo(newState: DrrPhase): boolean {
    const currentConfig = this.config.states[this.currentState];
    return currentConfig?.allowedTransitions.includes(newState) ?? false;
  }

  async transitionTo(
    newState: DrrPhase,
    trigger: string,
    context?: HookContext
  ): Promise<void> {
    if (!this.canTransitionTo(newState)) {
      throw new Error(
        `Invalid state transition from ${this.currentState} to ${newState}`
      );
    }

    const transition: StateTransition = {
      from: this.currentState,
      to: newState,
      timestamp: new Date(),
      trigger
    };

    const currentConfig = this.config.states[this.currentState];
    if (currentConfig?.onExit && context) {
      await currentConfig.onExit(context);
    }

    this.currentState = newState;
    this.transitions.push(transition);

    this.eventBus.emit('state.changed', transition);

    const newConfig = this.config.states[newState];
    if (newConfig?.onEnter && context) {
      await newConfig.onEnter(context);
    }
  }

  getTransitions(): StateTransition[] {
    return [...this.transitions];
  }

  reset(): void {
    this.currentState = this.config.initialState;
    this.transitions = [];
  }
}

// ==================== Hook Factories ====================

export function createLoggingHook(eventNamePrefix: string): LifecycleHooks {
  const eventBus = EventBus.getInstance();

  return {
    beforeExecution: (context, input) => {
      eventBus.emit(`${eventNamePrefix}.before`, { context, input });
    },
    afterExecution: (context, output) => {
      eventBus.emit(`${eventNamePrefix}.after`, { context, output });
    },
    onError: (context, error) => {
      eventBus.emit(`${eventNamePrefix}.error`, { context, error });
    }
  };
}

export function createValidationHook<T>(
  validator: (input: T) => { valid: boolean; errors: string[] }
): LifecycleHooks {
  return {
    beforeExecution: (_context, input) => {
      const result = validator(input as T);
      if (!result.valid) {
        throw new Error(`Validation failed: ${result.errors.join(', ')}`);
      }
    }
  };
}

export function createMetricsHook(metricName: string): LifecycleHooks {
  const eventBus = EventBus.getInstance();
  const startTime = Date.now();

  return {
    beforeExecution: () => {
      eventBus.emit('metric.start', { name: metricName, startTime });
    },
    afterExecution: () => {
      const duration = Date.now() - startTime;
      eventBus.emit('metric.complete', { name: metricName, duration, startTime });
    },
    onError: () => {
      const duration = Date.now() - startTime;
      eventBus.emit('metric.failed', { name: metricName, duration, startTime });
    }
  };
}

/**
 * Disclaimer enforcement hook - ensures no substantive response leaves the
 * skill without the standing DRR professional-referral disclaimer attached.
 */
export function createDisclaimerEnforcementHook(
  disclaimer: string
): LifecycleHooks {
  return {
    afterExecution: (_context, output) => {
      if (output && typeof output === 'object' && !Array.isArray(output)) {
        const record = output as Record<string, unknown>;
        if (record.disclaimer !== disclaimer) {
          record.disclaimer = disclaimer;
        }
      }
    }
  };
}
