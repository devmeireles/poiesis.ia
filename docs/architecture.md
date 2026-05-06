# Architecture

Poiesis.ia uses a validated blueprint and feature recipe system to produce deterministic Next.js applications.

## Main Pieces

- Intake: accepts `scaffold.yml`, interactive answers, or natural language.
- Normalizer: converts every input mode into the same internal blueprint shape.
- Validator: checks support, guardrails, required fields, and incompatible choices.
- Inference engine: derives app archetype and screen plan from `product.yml`.
- Recipe planner: selects feature recipes.
- Generator: writes files using recipes, templates, and approved transforms.
- Installer: runs package installation when allowed by the selected package manager.
- Verifier: optionally runs typecheck, unit tests, and Storybook build.
- Reporter: summarizes what was generated and suggests next steps.

## Determinism

The same validated input must produce the same output. AI-generated code may only be used inside recipe-defined boundaries and must not change core architecture files unless explicitly permitted by the recipe.

## Design-System Spine

Every generated app includes the same conceptual UI spine:

```txt
tokens -> Tailwind mapping -> shadcn primitives -> atomic compositions -> product screens
```

This keeps MVP generation fast while still giving developers a stable place to extend visual identity later.

The spine should produce product-specific results. The same tokens and component layers can support different domains, but the generated navigation, hierarchy, fixture data, workflows, and visual emphasis must come from the product brief.

## Feature Acceptance

`requiredFeatures` is the delivery contract for MVP mode. Inference may add helpful screens or data operations, but it must not replace or dilute the explicit feature list. Each required feature should have an implementation path through route, feature, component, data, test, and documentation layers when those layers apply.

## Data-Access Spine

Generated features should depend on stable typed data operations, not on a specific backend shape.

```txt
features -> data adapter -> fixtures | Next handlers | MSW | external HTTP
```

The default MVP can be backendless with local fixtures. Users can later replace the adapter with a real service without rewriting UI components.

## State Responsibility

State management is selected by responsibility:

- component state stays local
- shareable view state goes in the URL
- forms use the selected form layer
- async server state uses a query layer only when needed
- cross-cutting low-frequency state uses providers or context
- complex client-only workspaces may use a small store
