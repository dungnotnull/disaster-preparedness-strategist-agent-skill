# Sendai Framework Assessment Reference

Grounded in: UNDRR (2015) *Sendai Framework for Disaster Risk Reduction 2015-2030*; UNISDR (2005) *Hyogo Framework*; UNDRR (2019) *GAR2019*; Twigg (2015).

## 1. Core Principle

The Sendai Framework operationalises disaster risk reduction through **four priorities** and **seven global targets**. Assessment under this skill is structured so that every output demonstrably advances one or more priorities rather than producing generic advice.

## 2. The Four Sendai Priorities (operationalised)

### Priority 1 - Understand disaster risk
- Develop, update, and disseminate hazard, exposure, vulnerability, and capacity information.
- Apply risk information across all sectors and scales.
- Make risk knowledge accessible to at-risk communities.
- **This skill's `assess_risk` and `vulnerability_capacity_analysis` tools implement Priority 1.**

### Priority 2 - Strengthen disaster-risk governance
- Mainstream DRR across sectors and line ministries.
- Clarify roles, responsibilities, and coordination mechanisms.
- Empower local government and communities.
- **This skill flags governance gaps (weak zoning enforcement, fragmented basin governance, missing drought plan).**

### Priority 3 - Invest in disaster-risk reduction for resilience
- Strengthen critical infrastructure and social protection.
- Promote nature-based / ecosystem-based solutions.
- Risk-inform public and private investment.
- **This skill identifies investment priorities (retrofits, mangroves, water storage).**

### Priority 4 - Enhance disaster preparedness for effective response and to build back better in recovery
- Develop and rehearse early-warning, evacuation, and response plans.
- Pre-position response resources.
- Integrate "build back better" into recovery.
- **This skill's `design_early_warning_protocol`, `plan_evacuation`, and `score_recovery_build_back_better` tools implement Priority 4.**

## 3. The Seven Global Targets (reference)

1. Substantially reduce global disaster mortality by 2030.
2. Substantially reduce affected population.
3. Reduce direct economic loss.
4. Substantially reduce damage to critical infrastructure and disruption of services.
5. Substantially increase countries with DRR strategies.
6. Substantially enhance international cooperation.
7. Increase multi-hazard early-warning access and disaster-risk information.

## 4. Assessment Workflow (always follow)

1. **Intake**: clarify hazards in scope, jurisdiction, depth (rapid / standard / comprehensive).
2. **Hazard characterisation**: select relevant hazard module(s) from `/references/hazard-*.md`.
3. **Exposure mapping**: population, critical assets, economic value, ecosystems.
4. **Vulnerability-capacity analysis**: apply `vulnerability_capacity_analysis` tool across five dimensions.
5. **Composite risk scoring**: apply `assess_risk` tool; record score and rating.
6. **Sendai priority coverage**: record how outputs advance each priority.
7. **Professional-referral screening**: apply `flag_professional_referral` to proposed actions.
8. **Output**: deliver structured assessment using the template in `/assets/templates/assessment-report.md`.

## 5. Risk Rating Scale (consistent across outputs)

| Rating | Score band (normalised 1-5) | Interpretation |
|--------|------------------------------|----------------|
| Very Low | <= 1.5 | Routine; manage within normal operations |
| Low | 1.6 - 2.5 | Limited; monitor and maintain capacity |
| Moderate | 2.6 - 3.5 | Action required within planning cycle |
| High | 3.6 - 4.5 | Priority action; allocate resources |
| Very High | > 4.5 | Urgent; escalate and treat as priority risk |

## 6. Confidence Calibration

Confidence is set by evidence volume, not by optimism:
- **High**: >= 6 distinct evidence sources across vulnerability and capacity.
- **Medium**: 3-5 evidence sources.
- **Low**: < 3 evidence sources - explicitly flag and request more information rather than overstate.

## 7. Integration with Other Methodologies

- **VCA**: ref `references/method-vulnerability-capacity-analysis.md`
- **CBDRM**: ref `references/method-cbdrm.md`
- **Early warning**: ref `references/method-early-warning.md`
- **Evacuation**: ref `references/method-evacuation.md`
- **Infrastructure / land use**: ref `references/method-resilient-infrastructure.md` and `references/method-land-use.md`
- **Recovery / BBB**: ref `references/method-build-back-better.md`
- **Drought**: ref `references/method-drought-mitigation.md`

## 8. Common Pitfalls

- Treating hazard likelihood as risk (risk = hazard x exposure x vulnerability / capacity).
- Ignoring capacities and producing an unrealistically high risk rating.
- Reporting a single hazard when the area is multi-hazard.
- Dropping the Sendai priority mapping so output cannot be audited against the framework.
- Confusing "preparedness" (Priority 4) with "prevention" embedded in infrastructure (Priority 3).

## 9. Operational Reference Citations

- UNDRR (2015). *Sendai Framework for Disaster Risk Reduction 2015-2030*.
- UNISDR (2005). *Hyogo Framework for Action 2005-2015*.
- UNDRR (2019). *Global Assessment Report* (GAR2019).
- Twigg, J. (2015). *Disaster Risk Reduction*. ODI Good Practice Review.
