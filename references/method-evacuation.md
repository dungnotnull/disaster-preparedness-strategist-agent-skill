# Evacuation Planning Reference

Grounded in: Quarantelli (1998); Davis (1978) *Shelter After Disaster*; Twigg (2015); IASC vulnerability principles; UNDRR Sendai Priority 4.

## 1. Core Principle

Evacuation planning is a chain that must hold end-to-end: **decision -> warning -> movement -> shelter -> care -> re-entry**. A failure at any link produces avoidable harm. Plans must account explicitly for **vulnerable populations** and for the **most-restrictive-case** movement, not just average able-bodied adults.

## 2. Vulnerable-First Principle

Move vulnerable groups first, before general evacuation, because:
- They move slower and require more support.
- Transport capacity for them is scarcer (ambulances, accessible buses).
- Their lead-time margin is smaller.

Vulnerable groups include (non-exhaustive): hospitals and care homes, dialysis / oxygen-dependent residents, mobility-impaired, elderly living alone, pregnant women, infants, prisoners, tourists, non-local-language speakers.

## 3. Evacuation Phasing (used by `plan_evacuation` tool)

| Phase | Action |
|-------|--------|
| 1. Pre-positioning | Mobilise vulnerable-group transport and shelter supplies before general order |
| 2. Vulnerable-first evacuation | Evacuate vulnerable groups first |
| 3. General evacuation | Clear remaining population within safe-window |
| 4. Shelter management | Register evacuees; provide WASH, food, medical, psychosocial support |
| 5. Re-entry | Re-enter only after official all-clear; structural / utility safety checks first |

## 4. Shelter Planning (rules of thumb used by the tool)

- Estimated shelter demand: ~15% of at-risk population (not all evacuate to shelters).
- Minimum space: ~4 m^2 per person.
- Shelter must be **outside** the credible hazard envelope (use 100-yr + climate freeboard for flood; credible run-up for tsunami; alert-level radius for volcano).
- Shelters must be accessible to people with disabilities.
- Pre-positioned: water, food, medical, WASH, communications backup, psychosocial support.

## 5. Transport and Clearance Time

- Default throughput assumption: 1,000 people per hour per route (conservative).
- Clearance time = population / (routes x throughput).
- Vulnerable-group share increases clearance time (tool adjusts by group count).
- Clearance time > 12 h requires **pre-emptive evacuation** before the safe window closes.
- Single evacuation route = chokepoint risk; identify secondary routes.

## 6. Contraflow and Staging

- Contraflow (reverse all lanes outbound) recommended when clearance > 6 h and >= 2 routes exist.
- Staging points: 1 per ~500 evacuees for fuel, water, and rest.

## 7. Re-Entry Conditions

- Official all-clear issued by designated authority.
- Structural safety checks (red / yellow / green tagging).
- Utility safety checks (gas, power, water).
- Hazard-specific clearance (e.g., receding flood water, ash-load roof safety, lahar risk).

## 8. Disclaimers and Boundaries (mandatory)

- Evacuation orders are issued **only** by designated official authorities.
- This skill produces a **planning framework**, not orders.
- Always integrate with official shelter management and emergency services.

## 9. Transport Assignment Rules (used by the tool)

| Need | Transport |
|------|-----------|
| Wheelchair / mobility / bedridden | Accessible transport (ambulance / wheelchair-accessible bus) |
| Medical / oxygen / dialysis | Medical transport with escort |
| Hospital / care home | Coordinated facility evacuation convoy |
| Default | Private vehicle + bus (if vehicle access >= 30%) or bus + walking assembly |

## 10. Common Pitfalls

- Single evacuation route (chokepoint).
- Shelter inside hazard envelope.
- No vulnerable-first phasing (most-restrictive cases arrive last).
- Clearance time > safe window without pre-emptive evacuation.
- Re-entry before official all-clear.
- Shelters not accessible to people with disabilities.

## 11. Operational Reference Citations

- Quarantelli, E. L. (1998). *Disaster Preparedness and Response*. Encyclopedia of Public Health.
- Davis, I. (1978). *Shelter After Disaster*. Oxford Polytechnic Press.
- Twigg, J. (2015). *Disaster Risk Reduction*. ODI Good Practice Review.
- UNDRR (2015). *Sendai Framework for Disaster Risk Reduction 2015-2030* (Priority 4).

## Quantitative Research Anchors

- **Evacuation compliance varies ~20-80%** with perceived risk and warning quality (Baker, 1991; Dash & Gladwin, 2007). Plan for partial compliance - assume not everyone who is warned will leave, which is why the vulnerable-first phasing and pre-positioning matter.
- **Clearance-time modeling** (Lindell & Prater, 2007, 2010): this skill uses a conservative throughput of ~1,000 people per hour per route; the most-restrictive cases (vulnerable groups) move slowest and need the most lead time, hence the vulnerable-group adjustment factor in `plan_evacuation`.
- **Social capital speeds evacuation and recovery** (Aldrich, 2012; Norris et al., 2008): pre-existing community networks materially improve outcomes - invest in community-network capacity as part of preparedness, not only in hardware.