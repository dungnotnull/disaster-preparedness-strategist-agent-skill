# People-Centred Early-Warning Reference

Grounded in: UNDRR / ISDR (2006) *Developing Early Warning Systems: A Checklist*; Bryant (2008); Smith (2013); Quarantelli (1998).

## 1. Core Principle

An early-warning system is only effective if the people at risk **receive, understand, and act on** the warning in time. The four elements of people-centred early warning are:

1. **Risk knowledge** - systematically collect and assess hazard, exposure, and vulnerability data.
2. **Monitoring and warning service** - detect the hazard and issue a warning.
3. **Dissemination and communication** - get the warning to at-risk people.
4. **Response capability** - people must be able and willing to act.

A failure in any element breaks the chain.

## 2. Alert Tiers (used by `design_early_warning_protocol` tool)

| Tier | Colour | Trigger | Public action |
|------|--------|---------|---------------|
| Advisory / Information | Blue | Conditions possible | Raise awareness; monitor |
| Watch | Yellow | Conditions favourable | Prepare to act |
| Warning | Orange | Imminent or occurring | Protective action now |
| Major Warning | Red | Life-threatening | Execute evacuation / shelter immediately |

Trigger lead time is hazard-specific and set from the `leadTimeAvailable` input.

## 3. Dissemination Channel Reach (estimates used by the tool)

| Channel | Estimated reach % | Role |
|---------|--------------------|------|
| SMS / cell broadcast | 90 | Primary mass alerting |
| Radio | 70 | Primary broadcast (battery-independent) |
| Siren / loudspeaker | 60 | Outdoor attention-getter |
| Television | 55 | Supplementary broadcast |
| Social / internet | 50 | Supplementary (depends on connectivity) |
| Flag / beacon | 35 | Visual signal (rural / historical) |
| Door-to-door / runner | 25 | Last-mile confirmation |

Multi-channel dissemination is mandatory; no single channel reaches everyone.

## 4. Last-Mile Strategy

- Community wardens confirm receipt (and re-warn isolated households).
- Backup channels required for large populations (> 1000).
- Receipt-confirmation drills at least quarterly for short-lead-time hazards.
- Vulnerable-group tailoring (deaf / blind / elderly / non-local-language) - the tool assigns tailored channels.

## 5. Disclaimers and Boundaries (mandatory)

- This skill's protocols **supplement, never replace**, official meteorological / disaster-management authority warnings.
- Public release of any alert must be verified against the official source first.
- Evacuation orders are issued **only** by designated official authorities; this skill supports planning.

## 6. Vulnerable-Group Tailoring Rules (operationalised by the tool)

| Group | Tailored channel |
|-------|------------------|
| Deaf / hard of hearing | Visual alert (flag / beacon / SMS / cell broadcast) |
| Blind / visually impaired | Audible alert (radio / siren / SMS voice) |
| Elderly | Door-to-door + radio |
| Default | Multi-channel (SMS / radio / loudspeaker) |

## 7. Step-by-Step Protocol Design

1. Characterise hazard and typical lead time (select hazard module for specifics).
2. Define alert tiers and trigger lead times.
3. Map available communication channels and estimate reach.
4. Identify last-mile mechanism (wardens, backup channels, receipt confirmation).
5. Tailor dissemination for vulnerable groups.
6. Define response capability (drills, shelter, pre-positioned supplies).
7. Integrate with official warning systems.
8. Rehearse and iterate; record drill performance.

## 8. Common Pitfalls

- Single-channel dissemination (always fails for some).
- No receipt confirmation (warning sent != warning received).
- No rehearsal (people do not act on unfamiliar warnings).
- Alert fatigue from false alarms (calibrate thresholds).
- Bypassing official authorities (creates conflicting warnings).
- Ignoring vulnerable-group tailoring.

## 9. Operational Reference Citations

- UNDRR / ISDR (2006). *Developing Early Warning Systems: A Checklist*.
- Bryant, E. (2008). *Tsunami: The Underrated Hazard*, 2nd ed., Springer.
- Smith, K. (2013). *Environmental Hazards*, 6th ed., Routledge.
- Quarantelli, E. L. (1998). *Disaster Preparedness and Response*. Encyclopedia of Public Health.

## Quantitative Research Anchors

- **Multi-channel receipt**: single-channel warnings reach only a minority of recipients effectively; people typically need 2-3 corroborating warning sources before acting (Mileti & Sorensen, 1990; Lindell & Perry, 2004 PADM). This is why multi-channel dissemination is mandatory in this skill, not optional.
- **Protective Action Decision Model (PADM)** (Lindell & Perry, 2004): environmental cues + social cues + official warnings drive protective action. Informal community confirmation is part of the cue chain - hence the last-mile receipt-confirmation requirement.
- **Receipt confirmation** (UNDRR/ISDR, 2006 checklist): the warning is not complete until receipt is confirmed; the last mile is where most warning systems fail.
- **Alert-fatigue trade-off** (Sorensen, 2000): false alarms erode future compliance - calibrate tier thresholds so the Major Warning tier is reserved for genuinely life-threatening conditions.