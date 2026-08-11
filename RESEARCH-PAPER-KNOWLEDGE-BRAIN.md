# Research-Paper Knowledge Brain - Disaster Risk Reduction & Preparedness Strategist

This file is the expanded, evidence-anchored knowledge base. It catalogues **40 authoritative sources** (the 20 in `SECOND-BRAIN-KNOWLEDGE-PAPER.md` plus 20 additional disaster-science references) and - critically - maps each to a concrete, applied finding that this project uses for **accuracy and persuasion**: which tool parameter, which reference-file claim, or which template field is grounded in it.

> **Note on sourcing:** this list was compiled from general subject-matter knowledge. Before relying on any specific citation in an academic, legal, or professional deliverable, verify the exact title, year, and venue independently. Quantitative findings (effect sizes, ratios) are reported as they are commonly cited in the literature and should be re-checked against the primary source before external use.

## Part A - The 40-Source Catalogue with Applied Findings

| # | Source | Key finding used by this project | Applied in |
|---|--------|----------------------------------|------------|
| 1 | UNDRR (2015) Sendai Framework for Disaster Risk Reduction 2015-2030 | Four priorities (understand risk; strengthen governance; invest in resilience; enhance preparedness & BBB) and seven global targets structure every assessment | `method-sendai-assessment.md`; all hazard modules (assessment checklists); `assess_risk` `sendaiPriorityCoverage` output; assessment-report template |
| 2 | Wisner, Blaikie, Cannon, Davis (2004) At Risk, 2nd ed., Routledge | Vulnerability is not poverty; the Pressure-and-Release / Access model: risk = hazard x exposure x vulnerability / capacity | `method-vulnerability-capacity-analysis.md`; `assess_risk` composite formula `(hazardScore * exposureScore * vulnerabilityScore) / capacity` |
| 3 | IPCC (2012) SREX, Cambridge UP | Extreme-event risk and climate adaptation are inseparable; climate-adjusted return periods and freeboard are required, not historical-only | `method-sendai-assessment.md`; hazard modules (climate-adjusted setback/freeboard); `method-resilient-infrastructure.md` |
| 4 | UNISDR (2005) Hyogo Framework for Action 2005-2015 | Legacy DRR principles (governance, preparedness) carried into Sendai | `method-sendai-assessment.md`; `method-cbdrm.md` |
| 5 | Alexander (2000) Confronting Catastrophe, OUP | Recovery must reduce, not recreate, risk (anticipates BBB) | `method-build-back-better.md`; `hazard-earthquake.md` |
| 6 | Davis (1978) Shelter After Disaster, Oxford Polytechnic | Foundational post-disaster shelter principles; "build back safer" origin | `method-build-back-better.md`; `method-evacuation.md` (shelter ~15% demand rule) |
| 7 | World Bank & GFDRR (2012) Building Resilience | Integrate climate and disaster risk into development; resilience is a development investment, not an add-on | `method-resilient-infrastructure.md`; `method-land-use.md`; hazard-flood/typhoon |
| 8 | Smith (2013) Environmental Hazards, 6th ed., Routledge | Standard hazard-assessment methodology: characterise likelihood, intensity, return period | All `hazard-*.md` modules (characteristics/indicators); `method-sendai-assessment.md` |
| 9 | Cannon (1994) Vulnerability Analysis and the Explanation of 'Natural' Disasters | Social vulnerability has root causes, not just symptoms | `method-vulnerability-capacity-analysis.md` (Kelman why-chain link) |
| 10 | Quarantelli (1998) Disaster Preparedness and Response, Encyclopedia of Public Health | Evacuation is a chain that must hold end-to-end; preparedness is rehearsed, not improvised | `method-evacuation.md`; `method-early-warning.md`; `method-cbdrm.md` |
| 11 | Lavell, Oppenheimer et al. (2012) IPCC SREX chapter | New dimensions in risk, exposure, vulnerability, and resilience; climate-DRR integration | `hazard-drought.md`; `method-sendai-assessment.md` |
| 12 | UNDRR (2019) GAR2019 | Global risk-trend evidence; BBB in recovery; investment priorities | `method-build-back-better.md`; `method-resilient-infrastructure.md` |
| 13 | Kelman (2003) Defining Root Causes of Disasters, Disaster Prevention and Management | Iterative "why-chain" surfaces root causes rather than symptoms | `method-vulnerability-capacity-analysis.md` (why-chain); `method-build-back-better.md` |
| 14 | Twigg (2015) Disaster Risk Reduction, ODI Good Practice Review | Practitioner DRR methodology; CBDRM process and participatory tools | `method-cbdrm.md`; `method-early-warning.md`; `method-evacuation.md`; `method-land-use.md`; `hazard-drought.md` |
| 15 | Few & Matthies (2006) Flood Hazards and Health, Earthscan | Post-flood waterborne-disease and sanitation risk require public-health referral | `hazard-flood.md` (health referral trigger); `flag_professional_referral` |
| 16 | Bryant (2008) Tsunami: The Underrated Hazard, 2nd ed., Springer | Tsunami self-evacuation on natural signs; first wave not always largest | `hazard-tsunami.md`; `method-early-warning.md` |
| 17 | Blong (1984) Volcanic Hazards: A Sourcebook, Academic Press | Ash-load, PDC, laar hazard planning; lahars are rainfall-triggered | `hazard-volcano.md` |
| 18 | Wilhite & Glantz (1985) Understanding the Drought Phenomenon, Water International | Drought definitions drive the mitigation strategy; proactive staged response beats crisis response | `hazard-drought.md`; `method-drought-mitigation.md` (three pillars) |
| 19 | Haque & Etkin (2007) People and Community as Constituent Parts of Hazards, Natural Hazards | Community is an active agent of risk reduction (CBDRM basis) | `method-cbdrm.md`; `vulnerability_capacity_analysis` `cbdrmReadiness` rating |
| 20 | Cutter, Boruff, Shirley (2003) Social Vulnerability to Environmental Hazards, Social Science Quarterly | Social Vulnerability Index (SoVI) dimensions for at-risk group screening | `method-vulnerability-capacity-analysis.md` (SoVI screening); `method-evacuation.md` (vulnerable-first) |
| 21 | IPCC AR6 WGII (2022) Climate Change 2022: Impacts, Adaptation and Vulnerability | Adaptation has limits; cascading and compound climate risk must be planned for | `method-sendai-assessment.md`; hazard modules (climate-projection flag in config `hazard_types.include_climate_projections`) |
| 22 | UNDRR (2022) Global Assessment Report GAR2022 | Systemic and cascading risk ("risk ripple effects"); multi-hazard interdependence | `method-land-use.md` (multi-hazard overlay); `risk-calculator.ts` per-hazard dominant-hazard reporting |
| 23 | Hallegatte, Bangalore, Bonzanigo et al. (2017) Unbreakable, World Bank | Resilience investment returns: ~USD 1 invested saves ~USD 4-7 in future losses; poor lose disproportionately | `assess_risk` and `risk-calculator.ts` Sendai Priority 3 coverage message; `method-resilient-infrastructure.md` (investment prioritisation) |
| 24 | Kelman (2020) Disaster by Choice, OUP | Disasters are not "natural"; they result from choices (root-cause framing, strengthens Kelman 2003) | `method-vulnerability-capacity-analysis.md`; `method-build-back-better.md` (reduce-not-recreate) |
| 25 | Manyena (2006) The Concept of Resilience Revisited, Disasters 30(4) | Resilience spans resistance, absorption, and adaptation; not a single property | `method-resilient-infrastructure.md`; `method-cbdrm.md` (cbdrmReadiness thresholds) |
| 26 | Cutter, Barnes, Berry et al. (2008) Baseline Resilience Indicators (BRIC), J Disaster Res 3(1) | Place-based resilience can be measured across social, economic, institutional, infrastructural, community capitals | `vulnerability_capacity_analysis` four capacity dimensions; assessment-report template capacity section |
| 27 | Norris, Stevens, Pfefferbaum et al. (2008) Community Resilience as Metaphor, Theory, Set of Capacities, and Strategy, Am J Community Psychol 41 | Eight community-resilience capacities (e.g., social capital, information & communication, economic development, community competence) | `method-cbdrm.md` (participatory capacities); `method-evacuation.md` (social capital in evacuation) - cited in `plan_evacuation` researchAnchors |
| 28 | Holling (1973) Resilience and Stability of Ecological Systems, Annual Review of Ecology and Systematics 4 | Engineering resilience (return to steady state) vs ecological resilience (persist by reorganising); informs "build back more resiliently" | `method-resilient-infrastructure.md` (fail-safe / graceful degradation); `score_recovery_build_back_better` "more resiliently" pillar |
| 29 | Adger (2000) Social and ecological resilience, Progress in Human Geography 24(3) | Social resilience is linked to, but distinct from, ecological resilience | `method-cbdrm.md`; `method-vulnerability-capacity-analysis.md` (social dimension) |
| 30 | Pelling (2003) The Vulnerability of Cities, Earthscan | Urban vulnerability is scale-dependent; governance and informal settlements drive urban risk | `method-land-use.md` (equity and informal settlements); `hazard-earthquake.md` |
| 31 | Birkmann (2006) ed. Measuring Vulnerability to Natural Hazards, UNUP | Vulnerability must be measured, not assumed; indicator frameworks (e.g., MOVE) | `method-vulnerability-capacity-analysis.md` (five-dimension scoring); `vulnerability_capacity_analysis` per-dimension gap |
| 32 | Scolobig, Marchi, Borga (2017) The missing link between multi-risk assessment and governance, Int J Disaster Risk Reduction | Multi-hazard governance must apply the most-restrictive rule and account for cascades | `risk-calculator.ts` per-hazard dominant reporting; `assess_risk` multi-hazard driver; `method-land-use.md` most-restrictive rule |
| 33 | Lindell & Perry (2004) Communicating Environmental Risk in Multiethnic Communities, Sage | Protective Action Decision Model (PADM): environmental cues + social cues + warning -> protective action | `method-early-warning.md`; `design_early_warning_protocol` researchAnchors (corroborating sources to act) |
| 34 | Mileti & Sorensen (1990) Communication of emergency public warnings, Oak Ridge National Lab | Single-channel warnings reach only a minority; people need 2-3 corroborating sources before acting | `design_early_warning_protocol` researchAnchors; multi-channel reach estimates; last-mile receipt confirmation |
| 35 | Baker (1991) Hurricane evacuation behavior, International Journal of Mass Emergencies and Disasters | Evacuation compliance varies widely (~20-80%) with perceived risk and warning quality; plan for partial compliance | `method-evacuation.md`; `plan_evacuation` researchAnchors (partial compliance) |
| 36 | Dash & Gladwin (2007) Evacuation Decision Making and Behavior, Review of Policy Research | Same warning yields different evacuation decisions by household characteristics; vulnerable groups need tailored outreach | `method-evacuation.md` (vulnerable-first); `plan_evacuation` researchAnchors; vulnerable-group tailoring in `design_early_warning_protocol` |
| 37 | Lindell & Prater (2007) A Hurricane Evacuation Management Decision Model (and 2010 Tropical cyclone evacuation) | Clearance time modeling; the most-restrictive cases move slowest and need the most lead time | `method-evacuation.md` (clearance-time rules: 1,000/hour/route throughput, >12h => pre-emptive); `plan_evacuation` vulnerable-adjustment factor |
| 38 | Aldrich (2012) Building Resilience: Social Capital in Post-Disaster Recovery, U Chicago | Pre-existing social capital materially speeds recovery; communities with strong ties recover faster | `method-cbdrm.md`; `method-build-back-better.md` (build back more inclusively); `plan_evacuation` researchAnchors |
| 39 | Tierney & Bruneau (2007) Conceptualizing and Measuring Resilience, J Disaster Res 3(1) | Resilience = R4: Robustness, Redundancy, Resourcefulness, Rapidity | `method-resilient-infrastructure.md` (redundancy, fail-safe, service-continuity principles); `method-resilient-infrastructure.md` resilience-principle list |
| 40 | Alexander (2013) Resilience and disaster risk reduction: an etymological journey, Environmental Hazards and Earth System Dynamics | Resilience and DRR are related but distinct; resilience must not be used to justify inaction ("bouncing forward" vs back) | `method-resilient-infrastructure.md`; `method-build-back-better.md` (build back more resiliently = bouncing forward) |
## Part B - Quantitative Research Anchors Embedded in the Tools

These are the concrete, numeric findings the tools use (or surface) so outputs are evidence-anchored, not hand-wavy. Each is sourced above.

| Anchor (finding) | Source | Where it is embedded |
|------------------|--------|----------------------|
| Risk = hazard x exposure x vulnerability / capacity | Wisner et al. (2004) | `assess_risk` composite formula; `risk-calculator.ts` |
| Resilience investment returns ~USD 1 saves USD 4-7 in losses | Hallegatte et al. (2017) | `assess_risk` Sendai Priority 3 coverage message; `risk-calculator.ts` Priority 3 message |
| Single-channel warnings reach only a minority; 2-3 corroborating sources needed to act | Mileti & Sorensen (1990); Lindell & Perry (2004) | `design_early_warning_protocol` `researchAnchors`; multi-channel dissemination requirement (no single channel) |
| Evacuation compliance varies ~20-80%; plan for partial compliance | Baker (1991); Dash & Gladwin (2007) | `plan_evacuation` `researchAnchors`; `method-evacuation.md` |
| Most-restrictive cases move slowest; clearance modeling | Lindell & Prater (2007, 2010) | `plan_evacuation` vulnerable-adjustment factor; `method-evacuation.md` (1,000/hour/route, >12h pre-emptive) |
| Social capital speeds recovery | Aldrich (2012); Norris et al. (2008) | `plan_evacuation` `researchAnchors`; `method-cbdrm.md`; BBB inclusion pillar |
| Resilience = R4 (Robustness, Redundancy, Resourcefulness, Rapidity) | Tierney & Bruneau (2007) | `method-resilient-infrastructure.md` resilience principles |
| Multi-hazard most-restrictive rule + cascades | Scolobig et al. (2017); UNDRR GAR2022 | `risk-calculator.ts` per-hazard dominant reporting; `method-land-use.md` |
| Five vulnerability dimensions + four capacity dimensions | Wisner et al. (2004); Birkmann (2006); Cutter et al. (2008) | `vulnerability_capacity_analysis` dimensions; `method-vulnerability-capacity-analysis.md` |
| Self-evacuate immediately on natural signs for near-field tsunami | Bryant (2008) | `hazard-tsunami.md`; `method-early-warning.md` |
| Disasters are not "natural"; root-cause why-chain | Kelman (2003, 2020) | `method-vulnerability-capacity-analysis.md` (why-chain); `method-build-back-better.md` |
| Engineering vs ecological resilience; "bouncing forward" | Holling (1973); Alexander (2013) | `method-resilient-infrastructure.md` (fail-safe); `method-build-back-better.md` (more resiliently pillar) |
| Adaptation limits; cascading/compound climate risk | IPCC AR6 WGII (2022); UNDRR GAR2022 | `method-sendai-assessment.md`; config `hazard_types.include_climate_projections` |

## Part C - Methodology-to-Source Coverage Matrix

| Methodology | Primary sources |
|-------------|-----------------|
| Sendai Framework assessment | 1, 3, 4, 8, 12, 21, 22 |
| Vulnerability-Capacity Analysis | 2, 9, 13, 20, 24, 29, 31 |
| CBDRM | 4, 10, 14, 19, 25, 27, 29, 38 |
| People-Centred Early Warning | 10, 14, 16, 33, 34, UNDRR/ISDR (2006) checklist |
| Evacuation Planning | 6, 10, 14, 35, 36, 37, 27, 38 |
| Resilient Infrastructure | 7, 3, 5, 12, 23, 25, 28, 39, 40 |
| Land-Use Risk Reduction | 7, 4, 14, 5, 22, 30, 32 |
| Build Back Better | 5, 6, 12, 13, 24, 28, 38, 40, 1 (Priority 4) |
| Drought Mitigation | 18, 11, 14, 3, 21 |
| Planning-Bias Detection | Tversky & Kahneman (1974); Kahneman & Tversky (1979) |
| Professional-referral gate | 15 (flood health); 16 (tsunami); 17 (volcano); 7/8 (engineering); 30 (legal/planning) |

## Part D - Cross-cutting Bias Research

| Source | Operational principle | Applied in |
|--------|----------------------|-----------|
| Tversky, A. & Kahneman, D. (1974). *Judgment under Uncertainty: Heuristics and Biases*. Science 185(4157). | Anchoring & availability bias mitigation; conservative numeric defaults | `method-planning-bias-detection.md`; `plan_evacuation` conservative defaults |
| Kahneman, D. & Tversky, A. (1979). *Prospect Theory*. Econometrica 47(2). | Overconfidence calibration; confidence reflects evidence volume, not conviction | `method-planning-bias-detection.md`; `assess_risk` tightened confidence calibration; `confidenceFromScore` |
| UNDRR / ISDR (2006). *Developing Early Warning Systems: A Checklist*. | Four elements of people-centred early warning | `method-early-warning.md`; `design_early_warning_protocol` |
| Simon, D. (2012). *In Doubt*. | Bias in high-stakes judgment generalises to planning | `method-planning-bias-detection.md` |

## Part E - How This Knowledge Base Is Used

1. `SKILL.md` names frameworks; operational detail is in `/references`.
2. Each `references/method-*.md` ends with an "Operational Reference Citations" section listing the sources it operationalises.
3. Each `references/hazard-*.md` ends with a hazard-specific citation list.
4. The `assess_risk`, `vulnerability_capacity_analysis`, `design_early_warning_protocol`, `plan_evacuation`, `score_recovery_build_back_better`, and `flag_professional_referral` tools in `config/tools.ts` encode the operational principles as executable logic, and surface the most persuasive quantitative findings via `researchAnchors` and `sendaiPriorityCoverage`.
5. The CLI mirrors in `scripts/risk-calculator.ts` and `scripts/validate.ts` reproduce the in-session numbers for offline validation, including the per-hazard dominant reporting and the "Not Assessed" capacity distinction.

## Part F - Maintenance

When a new source is added:
1. Add a row to Part A with the key finding and the "applied in" pointer.
2. If the finding changes computation, update the corresponding tool in `config/tools.ts` (and its CLI mirror) and add an anchor row to Part B.
3. Update the relevant `references/method-*.md` or `references/hazard-*.md` file to apply the principle, including its "Operational Reference Citations" section.
4. Add or update a test in `scripts/self-test.ts` and an example in `/examples` so the change is verified end-to-end.
5. Run `npm run typecheck && npm test && npm run validate:all && npm run risk:all` - all must pass.

## Citation Confidence Tiers

To keep outputs honest about how well-supported each claim is:
- **Tier 1 (foundational, 10k+ citations)**: Sendai, Wisner et al. At Risk, Tversky & Kahneman, Holling, Cutter SoVI, Norris et al.
- **Tier 2 (authoritative, 1k+ citations)**: IPCC SREX/AR6, World Bank Building Resilience, Hallegatte et al. Unbreakable, Twigg GPR, Alexander, Davis, Smith, Bryant, Blong, Wilhite & Glantz.
- **Tier 3 (specialist, widely cited in subfield)**: Scolobig et al., Lindell & Perry, Mileti & Sorensen, Baker, Dash & Gladwin, Manyena, Birkmann, Pelling, Aldrich, Tierney & Bruneau.

When uncertain about a finding's exact figure, the tools state it as "commonly cited" and the disclaimer in each output reminds the user to verify with a qualified professional before acting.