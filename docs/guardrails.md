# Guardrails

## Hard Rules

- Generate new projects only.
- Use TypeScript only.
- Use Next.js as the app engine.
- Use Tailwind CSS by default.
- Use shadcn/ui as the UI primitive base.
- Keep shadcn component names intact.
- Generate Zod schemas for domain models and mocked operations.
- Do not mutate core architecture files from AI output unless a recipe explicitly allows it.
- Do not generate untyped components, loose `any` props, or avoidable nullable types.
- Do not invent unsupported providers, package managers, routers, or test frameworks.
- Do not skip validation.
- Do not bypass recipes when creating files owned by a recipe.
- Do not generate direct component-level color palettes or one-off styling systems.
- Do not add Storybook stories for pages.

## Supported Modes

- `scaffold`: base app structure and selected foundations.
- `mvp`: working first-run MVP inferred from `product.yml` using scaffolded foundations.

## AI Boundaries

AI may generate content only inside recipe-owned paths and only for the purpose declared by that recipe.

Allowed examples:

- placeholder fixture data from `product.yml`
- Zod schemas from declared product entities
- README prose
- Storybook examples for generated atoms, molecules, and organisms
- screen copy and empty-state content for MVP flows
- fixture data that satisfies the data-access adapter contract

Blocked examples:

- changing the app router strategy after validation
- replacing the component architecture
- rewriting auth integration outside the selected auth recipe
- adding unsupported dependencies
- changing core build, lint, TypeScript, or Tailwind config without recipe permission
- hardcoding live backend endpoints into feature components

## Component Guardrails

- Native-like components must preserve native props, events, refs, ARIA, and `data-*` attributes.
- Radix-backed wrappers must not alter Radix behavior.
- App-specific components should live in atomic folders, not in `components/ui`.
- Reusable sections should not be buried inside page files.
- Missing visual variants should become named variants, not scattered call-site overrides.

## Styling Guardrails

- Use generated tokens and Tailwind mappings for component styling.
- Avoid arbitrary Tailwind values for normal visual identity, spacing, typography, and layout.
- Do not generate direct hex or HSL values in component files.
- Do not invent hover effects, transitions, or animations unless a recipe declares them.
- Fixed mechanical dimensions are allowed for things like icons, avatars, and control affordances.

## Data Guardrails

- UI and feature components must consume data through the generated service-layer adapter.
- Mock data must be treated as one replaceable adapter, not as a permanent architecture.
- Backendless apps must not generate Next route handlers by default.
- External service URLs must come from environment configuration.
- External HTTP mode must generate a typed adapter and validation path, not direct `fetch` calls inside components.
- Zod schemas remain the shared runtime contract for fixtures, mocks, and external responses.
- Context must not be used as a generic cache for fetched data.
- Zustand must not be generated for ordinary server data.
- Query libraries must not be generated for simple local UI state.
- Provider trees must stay thin and only wire selected cross-cutting concerns.

## Warning-Level Rules

Warnings may be used for non-critical gaps, weak product context, missing optional docs, skipped verification, or Storybook disabled on a component-heavy MVP.
