# Build Back Better (BBB) Recovery Reference

Grounded in: Davis (1978) *Shelter After Disaster*; UNDRR Sendai Priority 4 (recovery component); Alexander (2000); UNDRR GAR2019.

## 1. Core Principle

Build Back Better means recovery must **reduce, not recreate**, disaster risk. Reconstruction that merely restores pre-event conditions recreates pre-event risk. BBB integrates risk reduction into every recovery decision.

## 2. Three BBB Pillars (used by `score_recovery_build_back_better` tool)

1. **Build back safer** - reconstruct to upgraded hazard-resilient standards, not pre-event standards.
2. **Build back more inclusively** - recovery benefits and decisions include vulnerable groups, not just the visible majority.
3. **Build back more resiliently** - integrate forward-looking risk-reduction measures (climate, land-use, infrastructure).

The tool scores each pillar (1-5) and returns ratings plus improvement actions.

## 3. BBB Process

1. **Post-event damage and needs assessment** (PDNA) - assess damage, needs, and risk-reduction opportunities simultaneously.
2. **Recovery vision with communities** - set BBB goals with affected communities (CBDRM link), not for them.
3. **Risk-informed reconstruction standards** - adopt upgraded codes for all reconstruction.
4. **Relocate where necessary and consent-based** - for repeat-loss settlements, plan relocation with compensation.
5. **Restore ecosystems** - rebuild wetlands, mangroves, reefs, dunes, catchments as part of recovery.
6. **Strengthen governance** - upgrade code enforcement and land-use in recovery.
7. **Risk-transfer** - expand insurance / contingency finance.
8. **Monitor BBB outcomes** - track risk reduction, not just outputs (houses built).

## 4. BBB Scorecard (output of `score_recovery_build_back_better`)

| Pillar | Scoring basis |
|--------|---------------|
| Build back safer | Number of explicit hazard-resilient design-standard actions in the recovery plan |
| Build back more inclusively | Number of inclusion measures for vulnerable groups |
| Build back more resiliently | Number of forward-looking risk-reduction measures |
| Overall | Average of the three pillars |

Each pillar scored 1-5; ratings mapped via the standard scale (Very Low to Very High). Improvement actions returned for any pillar < 4.

## 5. Relocation Decision Logic

Relocation is a last resort, not a default:
- Reconstruct in place with upgraded standards when feasible and risk is acceptable.
- Relocate when in-place reconstruction recreates unacceptable risk AND relocation is consent-based and compensated.
- Forced relocation violates rights and often fails (creates new displacement vulnerability).

## 6. Common Pitfalls

- Like-for-like reconstruction (recreates risk).
- Speed-first recovery without upgraded standards (recreates risk faster).
- Excluding affected communities from recovery design (lowers ownership and inclusion).
- Treating relocation as default (creates displacement harm).
- Measuring outputs (houses built) not outcomes (risk reduced).
- Dropping ecosystem restoration (leaves attenuation capacity degraded).

## 7. Disclaimers and Boundaries (mandatory)

- Recovery decisions involve significant policy, legal, and engineering determinations.
- Structural reconstruction requires licensed engineering certification.
- Relocation requires legal / planning authority engagement and consent.
- The `flag_professional_referral` tool flags required disciplines automatically.

## 8. Integration with Other Methodologies

- **Sendai Priority 4**: BBB is the recovery component of Priority 4.
- **Resilient infrastructure**: BBB rebuilds resilient infrastructure (ref `method-resilient-infrastructure.md`).
- **Land-use**: BBB uses land-use to relocate / zone (ref `method-land-use.md`).
- **CBDRM**: recovery design with communities, not for them (ref `method-cbdrm.md`).

## 9. Operational Reference Citations

- Davis, I. (1978). *Shelter After Disaster*. Oxford Polytechnic Press.
- UNDRR (2015). *Sendai Framework for Disaster Risk Reduction 2015-2030* (Priority 4 recovery component).
- Alexander, D. (2000). *Confronting Catastrophe*. Oxford University Press.
- UNDRR (2019). *Global Assessment Report* (GAR2019).
