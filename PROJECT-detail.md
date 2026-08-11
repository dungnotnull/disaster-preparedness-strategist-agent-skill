# PROJECT-detail.md — Disaster Risk Reduction & Preparedness Strategist

## 1. Problem Statement

A skill supporting local authorities, NGOs, and community planners with disaster-risk-reduction strategy for flood/typhoon, tsunami, earthquake, volcanic, and drought-prone regions, grounded in the Sendai Framework and established disaster-management research. Not a substitute for official early-warning systems or emergency services.

## 2. Target Users

Describe the primary user personas for this skill (fill in based on real usage once built): e.g., students, professionals, hobbyists, or practitioners in the relevant domain.

## 3. Functional Specification

### 3.1 Core Capabilities

- Assess hazard exposure and vulnerability per the Sendai Framework's four priorities
- Design early-warning and community-alert protocol recommendations
- Draft evacuation-planning frameworks accounting for vulnerable populations
- Recommend resilient-infrastructure and land-use planning principles
- Design post-disaster recovery and 'build back better' strategy outlines
- Support drought/water-scarcity mitigation planning
- Flag where professional engineering/geological/meteorological expertise is required

### 3.2 Key Methodologies & Frameworks Applied

- **Sendai Framework for Disaster Risk Reduction 2015-2030 (UNDRR)**
- **Hyogo Framework legacy principles**
- **Community-Based Disaster Risk Management (CBDRM)**
- **Build Back Better recovery principle**
- **Vulnerability-Capacity Analysis framework**

Each framework above should be operationalized as a concrete step, checklist, or template inside the skill's SKILL.md and reference files once this scaffold is turned into a runnable skill (see `DEVELOPMENT-TASK-BY-PHASES.md`).

### 3.3 Expected Input

Typical user requests this skill should handle (fill in with real example prompts during development and testing).

### 3.4 Expected Output Format

Define the structured output format(s) this skill should produce (e.g., structured report, checklist, scored recommendation, memo). Align with the methodologies above so outputs are consistent and auditable.

## 4. Out of Scope / Guardrails

- Always include the standing disclaimer for this domain (see CLAUDE.md).
- Never present output as a certified/professional determination (e.g., not a diagnosis, not a legal opinion, not a guaranteed forecast).
- Where the skill involves a named third party (e.g., a partner, a suspect, a specific person), do not produce a definitive judgment about that individual — stay at the level of general, population-based information and structured reasoning support.
- Flag explicitly when a licensed professional (doctor, lawyer, engineer, certified analyst, etc.) should be consulted.

## 5. Knowledge Base Dependency

This skill's reasoning quality depends on the research foundations catalogued in `SECOND-BRAIN-KNOWLEDGE-PAPER.md`. When building the actual skill (SKILL.md + references/), extract the operational principles from each paper into concrete reference files rather than leaving them as a flat reading list.

## 6. Success Criteria

- Output correctly applies the named methodologies rather than generic reasoning.
- Output is well-structured and consistent across repeated runs on similar inputs.
- Domain-appropriate guardrails/disclaimers are respected in every response.
- Test prompts (see `DEVELOPMENT-TASK-BY-PHASES.md`, Phase 5) produce outputs a subject-matter-competent reviewer would rate as sound.
