# Disaster Risk Assessment Report Template

> Use this template for every `assess_risk` / `vulnerability_capacity_analysis` deliverable so outputs stay consistent and auditable across sessions.

## 1. Report Metadata

- **Assessment ID**: [unique id]
- **Date**: [YYYY-MM-DD]
- **Jurisdiction / Area**: [community, district, catchment, coast]
- **Hazards in scope**: [flood, typhoon, ...] (multi-hazard where applicable)
- **Assessment depth**: [rapid | standard | comprehensive]
- **Prepared by**: [name / role]
- **Framework applied**: Sendai Framework for Disaster Risk Reduction 2015-2030 (priorities 1-4)
- **Confidence level**: [Low | Medium | High]

## 2. Mandatory Disclaimer

This assessment provides general, educational/analytical information only. It is not a substitute for certified professional determination (engineering, geological, meteorological, hydrological, public-health, legal, or otherwise). It is not a substitute for official early-warning systems or emergency services. Verify with a qualified professional before decisions with real consequences.

## 3. Hazard Characterisation

For each hazard in scope (use `references/hazard-*.md`):

| Hazard | Likelihood | Intensity | Recurrence interval | Notes |
|--------|------------|-----------|----------------------|-------|
| [hazard] | [Very Low..Very High] | [Very Low..Very High] | [years] | [scenario, climate-adjusted note] |

## 4. Exposure

| Element | Quantity / Value | Source |
|---------|------------------|--------|
| Population affected | [number] | [source] |
| Critical assets | [count] | [source] |
| Economic value at risk | [value] | [source] |
| Ecosystems at risk | [area / type] | [source] |

## 5. Vulnerability-Capacity Analysis

Use the `vulnerability_capacity_analysis` tool output. For each dimension:

| Dimension | Vulnerability level | Capacity level | Gap | Net risk | Prioritised action |
|-----------|---------------------|----------------|-----|----------|--------------------|
| Physical | [rating] | [rating] | [number] | [rating] | [action] |
| Social | [rating] | [rating] | [number] | [rating] | [action] |
| Economic | [rating] | [rating] | [number] | [rating] | [action] |
| Environmental | [rating] | [rating] | [number] | [rating] | [action] |
| Institutional | [rating] | [rating] | [number] | [rating] | [action] |

**At-risk population groups** (SoVI-style):
| Group | Size | Concerns | Requires prioritised assistance? |
|-------|------|----------|----------------------------------|
| [group] | [number] | [concerns] | [Yes/No] |

## 6. Composite Risk Score

Use the `assess_risk` tool output:

- **Hazard score**: [number]
- **Exposure score**: [number]
- **Vulnerability score**: [number]
- **Capacity score**: [number]
- **Risk score**: [number]
- **Risk rating**: [Very Low | Low | Moderate | High | Very High]
- **Confidence**: [Low | Medium | High]

## 7. Dominant Risk Drivers

- [driver 1]
- [driver 2]

## 8. Sendai Priority Coverage

| Priority | How this assessment advances it | Gap / action |
|---------|--------------------------------|--------------|
| 1 - Understand disaster risk | [statement] | [action] |
| 2 - Strengthen governance | [statement] | [action] |
| 3 - Invest in resilience | [statement] | [action] |
| 4 - Enhance preparedness | [statement] | [action] |

## 9. Recommendations

1. [priority 1 recommendation]
2. [priority 2 recommendation]
3. [priority 3 recommendation]

## 10. Professional Referral Flags

Use the `flag_professional_referral` tool output:

| Discipline | Triggered by | Reason |
|------------|--------------|--------|
| [discipline] | [keywords] | [reason] |

## 11. Limitations and Information Gaps

- [limitation 1]
- [information gap 1]

## 12. Sources

- [source 1 - cite reference file or named framework]
- [source 2]

## Quality Check (before delivery)

- [ ] Methodology named (Sendai + VCA)
- [ ] Disclaimer present
- [ ] Multi-hazard where relevant
- [ ] Confidence calibrated to evidence volume
- [ ] Limitations stated
- [ ] Professional referral screened
- [ ] Sendai priority coverage recorded
