# Disaster Risk Reduction & Preparedness Strategist

> Evidence-based disaster-risk-reduction strategy support for flood, typhoon, tsunami, earthquake, volcano, and drought-prone regions.

**Category:** Disaster Risk Management

> **Disclaimer:** This skill provides general, educational/analytical information only. It is not a substitute for advice from a qualified professional (engineering, geological, meteorological, hydrological, public-health, legal, or otherwise, as applicable). It is not a substitute for official early-warning systems or emergency services. Always verify with a qualified professional before making decisions based on its output.

## Overview

A skill supporting local authorities, NGOs, and community planners with disaster-risk-reduction strategy for flood/typhoon, tsunami, earthquake, volcanic, and drought-prone regions, grounded in the **Sendai Framework** and established disaster-management research. It is **not** a substitute for official early-warning systems or emergency services.

The skill uses a modular **skill-registry architecture** with a chain-of-thought router resolving specialised sub-advisors (Hazard Assessment, Vulnerability-Capacity, Early-Warning, Evacuation, Infrastructure & Land-Use, Recovery/BBB, Drought Mitigation, and a mandatory Professional-Referral Screener). Six fully-implemented tools perform the actual computation; five output templates keep deliverables consistent and auditable.

## Core Capabilities

- Assess hazard exposure and vulnerability per the Sendai Framework's four priorities
- Design people-centred early-warning and community-alert protocol recommendations
- Draft evacuation-planning frameworks accounting for vulnerable populations
- Recommend resilient-infrastructure and land-use planning principles
- Design post-disaster recovery and "build back better" strategy outlines (and score recovery plans)
- Support drought / water-scarcity mitigation planning
- Flag where professional engineering / geological / meteorological / hydrological / public-health / legal expertise is required

## Key Methodologies & Frameworks

- **Sendai Framework for Disaster Risk Reduction 2015-2030 (UNDRR)**
- **Hyogo Framework legacy principles**
- **Community-Based Disaster Risk Management (CBDRM)**
- **Build Back Better recovery principle**
- **Vulnerability-Capacity Analysis (VCA) + Social Vulnerability Index (SoVI)**
- **People-Centred Early Warning (UNDRR four elements)**

Each methodology is operationalised as concrete steps, checklists, and templates in `/references` and as executable logic in `/config/tools.ts`.

## Project Structure

```
disaster-preparedness-strategist/
 +-- SKILL.md                       # Main skill definition (orchestrator + decision tree)
 +-- SKILL_REGISTRY.md              # Registry: sub-advisors, tools, templates, JSON schemas
 +-- CLAUDE.md                      # Operating instructions for Claude
 +-- PROJECT-detail.md              # Functional specification
 +-- DEVELOPMENT-TASK-BY-PHASES.md  # Original phased build plan (marked complete)
 +-- PROJECT-DEVELOPMENT-PHASE-TRACKING.md  # Phase tracking (100% complete)
 +-- SECOND-BRAIN-KNOWLEDGE-PAPER.md        # Curated source list (20 sources)
 +-- RESEARCH-PAPER-KNOWLEDGE-BRAIN.md      # Source -> operational principle matrix
 +-- README.md                      # This file
 +-- config/
 |   +-- index.ts                   # Type-safe configuration manager
 |   +-- schema.json                # Configuration JSON schema
 |   +-- settings.example.json      # Example / default configuration
 |   +-- settings.json              # Active configuration
 |   +-- hooks.ts                   # Lifecycle, state machine, event bus, hook factories
 |   +-- tools.ts                   # Tool registry + 6 fully-implemented DRR tools
 +-- references/
 |   +-- method-sendai-assessment.md
 |   +-- method-vulnerability-capacity-analysis.md
 |   +-- method-cbdrm.md
 |   +-- method-early-warning.md
 |   +-- method-evacuation.md
 |   +-- method-resilient-infrastructure.md
 |   +-- method-land-use.md
 |   +-- method-build-back-better.md
 |   +-- method-drought-mitigation.md
 |   +-- method-planning-bias-detection.md
 |   +-- hazard-flood.md, hazard-typhoon.md, hazard-tsunami.md,
 |       hazard-earthquake.md, hazard-volcano.md, hazard-drought.md
 +-- assets/templates/
 |   +-- assessment-report.md, early-warning-protocol.md,
 |       evacuation-plan.md, recovery-plan.md, hazard-profile.md
 +-- scripts/
 |   +-- validate.ts                # Assessment-data validation CLI
 |   +-- risk-calculator.ts         # Sendai-aligned composite risk CLI
 |   +-- README.md                  # Scripts documentation
 +-- examples/
 |   +-- assessment-flood-riverside.json, assessment-typhoon-coastal.json,
 |       assessment-earthquake-urban.json, assessment-drought-rainfed.json,
 |       assessment-tsunami-coastal.json, assessment-volcano-flank.json,
 |       evacuation-flood-riverside.json, early-warning-typhoon-coastal.json,
 |       recovery-earthquake-urban.json
 +-- memory/
     +-- DEVELOPMENT-TRACKING.md    # Development session memory
```

## Quick Start

```bash
npm install                 # install dev dependencies (typescript, @types/node)

npm run typecheck           # tsc --noEmit (must pass with zero errors)
npm test                   # build + integration self-test (all four output tools)
npm run validate:all       # build + validate every example assessment
npm run risk:all           # build + compute composite risk for every example
npm run build              # emit dist/ JavaScript

# Single-file CLIs (after npm run build):
node dist/scripts/validate.js examples/assessment-flood-riverside.json
node dist/scripts/risk-calculator.js examples/assessment-flood-riverside.json --json
```

The TypeScript sources in `config/` and `scripts/` compile cleanly under `tsc --strict` with `@types/node`. See `scripts/README.md` for full usage.

## Status

**Production-ready, open-source standard. 100% complete (v1.1.0).** See `PROJECT-DEVELOPMENT-PHASE-TRACKING.md` for phase tracking and `memory/DEVELOPMENT-TRACKING.md` for development session memory.