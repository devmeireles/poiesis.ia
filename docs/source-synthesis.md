# Source Synthesis

This file records the perspective extracted from the source notes without copying them into Poiesis.ia.

## What The Source Material Proposes

The source docs describe a mature frontend agent posture: preserve the platform, build components as a design-system layer, use Radix for complex behavior, enforce token discipline, and make Storybook a living contract for component states.

## Poiesis.ia Interpretation

For Poiesis.ia, these ideas become scaffolding rules:

- A generated app must include a design-system spine, not just installed UI packages.
- shadcn/ui stays recognizable so users can still rely on upstream docs.
- App-specific UI grows through atoms, molecules, and organisms.
- Recipes own architectural decisions and prevent freeform AI drift.
- Tokens and variants are the only normal path for visual identity.
- Storybook, when enabled, documents generated reusable UI rather than pages.
- Tests verify component contracts that matter for future work: roles, refs, variants, events, and state.
- Data access should be adapter-based so mock data, Next handlers, MSW, or external services can be swapped without rewriting UI.
- Product tone should use fixed presets with optional copy guidance to keep output repeatable.

## Resulting Rule Areas

- `design-system-rules.md`
- `component-guidelines.md`
- `storybook-rules.md`
- `guardrails.md`
- `recipe-authoring.md`
- `validation-rules.md`
- `data-access-rules.md`
