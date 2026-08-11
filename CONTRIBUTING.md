# Contributing

Thank you for considering a contribution to the Disaster Risk Reduction & Preparedness Strategist. This project follows an evidence-based methodology: every methodology and hazard module must be grounded in a cited, authoritative source, and every tool must be a real implementation (no stubs).

## How to contribute

1. **Methodology / hazard changes**: edit the relevant file in `references/`, update `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` with the source and the operational principle applied, and update the relevant `config/tools.ts` handler if the change alters computation.
2. **New hazard**: follow `SKILL_REGISTRY.md` -> "Adding a New Hazard".
3. **New tool**: follow `SKILL_REGISTRY.md` -> "Adding a New Tool"; the handler must be fully implemented and covered by a CLI mirror or the self-test.
4. **Bug fixes**: add or update an example in `/examples` that reproduces the bug, then fix.

## Development workflow

```bash
npm install                 # install dev dependencies (typescript, @types/node)
npm run typecheck           # tsc --noEmit (must pass with zero errors)
npm test                   # run the integration self-test (exercises all output tools)
npm run validate:all       # validate every example assessment
npm run risk:all           # compute the composite risk for every example assessment
npm run build              # emit dist/ JavaScript
```

## Acceptance criteria for any change

- `npm run typecheck` passes with zero errors.
- `npm test` passes (all four tools return `success: true` with disclaimers).
- `npm run validate:all` passes with zero errors on every example.
- No `TODO`, `FIXME`, stub handlers, or placeholder return values.
- New claims cite an authoritative source listed in `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` (or flag the claim as unsourced).
- The standing professional-referral disclaimer is preserved.

## Disclaimer for contributors

This project provides general/analytical information only. Contributions must not weaken the professional-referral disclaimers or present outputs as certified determinations, guaranteed forecasts, or substitutes for official early-warning systems.