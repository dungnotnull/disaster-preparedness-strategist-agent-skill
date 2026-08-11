# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-08-03

### Added
- `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` expanded to 35 authoritative sources with concrete, quantitative findings and explicit "applied in" mappings to tools, reference files, and templates.
- Open-source packaging: `package.json`, `tsconfig.json`, `.gitignore`, `LICENSE` (MIT), `CONTRIBUTING.md`, this `CHANGELOG.md`.
- `npm` scripts: `build`, `typecheck`, `validate`, `risk`, `validate:all`, `risk:all`, `test`, `test:strict`.
- Integration self-test (`scripts/self-test.ts`) upgraded to assertion-based with `node:assert` and a non-zero exit on any failure.
- Quantitative research anchors embedded in the tools (multi-channel warning receipt from Mileti & Sorensen 1990; vulnerable-first share adjustment from Baker 1991 / Dash & Gladwin 2007; resilience-investment ROI from Hallegatte et al. 2017).

### Changed
- `assess_risk` now computes **per-hazard** composite risk and reports the dominant (most-restrictive) hazard rather than averaging hazard scores, aligning with the multi-hazard "most-restrictive rule" in `method-land-use.md`.
- `vulnerability_capacity_analysis` now distinguishes **"Not Assessed"** capacity (no capacity data for a dimension) from **"Very Low"** capacity, so gaps are honest rather than silently inflated.
- Confidence calibration tightened: High requires >= 6 distinct factors **and** at least 2 capacity dimensions assessed.

### Fixed
- TypeScript compiles cleanly under `tsc --strict` with `@types/node` (zero errors) across `config/` and `scripts/`.

## [1.0.0] - 2026-08-03

### Added
- Initial production release: modular skill-registry architecture with a chain-of-thought router and 8 sub-advisors.
- Six fully-implemented tools: `assess_risk`, `vulnerability_capacity_analysis`, `design_early_warning_protocol`, `plan_evacuation`, `score_recovery_build_back_better`, `flag_professional_referral`.
- Ten methodology references and six hazard-type reference modules.
- Five output templates, six validated hazard-assessment examples plus three tool-input examples.
- Configuration system (`config/index.ts`, `schema.json`, `settings.json`), hooks (`config/hooks.ts`), tools (`config/tools.ts`).
- Validation and risk-calculator CLIs (`scripts/validate.ts`, `scripts/risk-calculator.ts`).
- `SKILL.md`, `SKILL_REGISTRY.md` with full JSON schemas, `README.md`, `CLAUDE.md`, `PROJECT-DEVELOPMENT-PHASE-TRACKING.md`, `memory/DEVELOPMENT-TRACKING.md`.