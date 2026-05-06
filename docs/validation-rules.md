# Validation Rules

Validation happens after normalization and before recipe planning.

## Required Technical Fields

- `mode`
- `router`
- `packageManager`
- `ui`
- `typescript`
- `tailwind`
- `ui.componentStructure`
- `designSystem.tokens`
- `testing.unit`
- `schemas.library`

## Conditional Fields

- `product.yml` is required for `mvp` mode.
- MVP product briefs require `product`, `audience`, `goals`, `requiredFeatures`, `coreFlows`, and `entities`.
- `storybook` options are required only when Storybook is enabled.
- Auth provider options are required only when auth is enabled.
- Data access is required when generated screens need data operations.
- Storybook build verification is valid only when Storybook is enabled.
- Auth screens require either `auth.enabled: true` or an explicit mocked flow decision.
- MVP data screens require Zod schemas and one data-access source.

## Supported Values

- `mode`: `scaffold`, `mvp`
- `router`: `app`, `pages`
- `packageManager`: `yarn`, `npm`, `pnpm`, `bun`
- `ui.library`: `shadcn`
- `ui.componentStructure`: `atomic`
- `schemas.library`: `zod`
- `auth.provider`: `mocked`, `nextauth`, `clerk`, `supabase`
- `dataAccess.backend`: `none`, `next`, `external`
- `dataAccess.source`: `fixtures`, `next-handlers`, `msw`, `http-client`
- `dataAccess.adapter`: `service-layer`
- `dataAccess.delivery`: `local-service`, `server-loader`, `client-query`, `hybrid`
- `dataAccess.state.server`: `none`, `tanstack-query`, `swr`
- `dataAccess.state.client`: `react-local`, `context`, `zustand`
- `dataAccess.state.forms`: `react-hook-form`, `native`
- `testing.unit`: `vitest`, `jest`
- `testing.storybookStories`: `atoms`, `molecules`, `organisms`
- `product.tone.preset`: `professional`, `friendly`, `bold`, `calm`, `analytical`, `premium`, `playful`, `developer-first`

## Design-System Validation

- Token infrastructure must be enabled for every generated app.
- Component recipes must consume tokens or named variants.
- Component files must not introduce direct color palettes.
- Dark mode settings must be reflected in generated token files when enabled.
- The default theme must be editable after generation.
- Atomic component folders must be present when local component generation is enabled.

## Data-Access Validation

- Feature UI must consume data through the service-layer adapter.
- Backendless apps must not generate unnecessary Next route handlers.
- `source: next-handlers` requires `backend: next`.
- `source: next-handlers` should use `delivery: server-loader`, `client-query`, or `hybrid`, not `local-service`.
- `source: msw` should use `delivery: client-query` or `hybrid`.
- `source: http-client` requires `backend: external`.
- `source: fixtures` is valid with any backend mode, but defaults to `backend: none`.
- External base URLs must be environment-driven when provided.
- `source: http-client` must generate a typed adapter, response validation, error shape, and `.env.example` entries.
- Browser-side HTTP requests require a public environment variable.
- `delivery: local-service` should pair with `source: fixtures` unless the user explicitly chooses otherwise.
- `delivery: client-query` or `hybrid` requires `dataAccess.state.server` to be `tanstack-query` or `swr`.
- `delivery: client-query` or `hybrid` defaults to `dataAccess.state.server: tanstack-query` unless the user explicitly chooses `swr`.
- `dataAccess.state.server: none` is invalid with `delivery: client-query`.
- `dataAccess.state.server: none` is valid for `delivery: local-service` and `delivery: server-loader`.
- `dataAccess.state.client: context` must not be used as a fetched-data cache.
- `dataAccess.state.client: zustand` requires a product flow with complex client-only state.
- URL state should be enabled for filterable, sortable, paginated, or tabbed screens.

## Recipe Validation

- Each selected option must map to exactly one recipe or known recipe group.
- Recipes must not claim the same generated file unless one declares an explicit transform point.
- AI-enabled recipes must list allowed output paths.
- UI recipes must declare test and Storybook behavior.

## Storybook Validation

- Storybook stories must live in the central `stories/` folder.
- Storybook story groups may include `atoms`, `molecules`, and `organisms`.
- Storybook story groups must not include pages.

## Product Validation

- MVP product briefs must include enough `coreFlows` and `entities` for screen, schema, fixture, and operation inference.
- `tone.preset` must use one of the supported values.
- `tone.custom` is optional and may refine generated copy.
- `tone.custom` must not override architecture, providers, data access, visual-system rules, or MVP scope.
- `requiredFeatures` must include at least one explicit feature and each item must be non-empty.
- `requiredFeatures` must not use vague catch-all items such as `etc`, `dashboard`, `app`, or `make it modern`.
- `screens` is optional, but when provided each item must be non-empty.
- `design.direction` is optional but recommended to prevent generic output; it guides token and layout decisions without overriding architecture.
- Rich optional sections such as `personas`, `application`, `featureAreas`, `dataModel`, `fixtures`, `visualDesign`, `componentPlan`, `acceptanceCriteria`, and `outOfScope` are allowed as generation context.
- Rich optional sections must not contradict validated scaffold choices, add unsupported providers, request live external services in fixture mode, or move responsibilities outside recipe-owned boundaries.

## Failure Behavior

- Broken or unsupported inputs are rejected.
- Missing fields trigger interactive follow-up questions.
- Validation feedback should explain what to fix and suggest valid values.
- Non-critical omissions may produce warnings only when generation can still remain deterministic.
