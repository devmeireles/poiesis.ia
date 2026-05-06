# Poiesis.ia

Poiesis.ia is an interactive product-architect agent for scaffolding deterministic, modern Next.js applications.

It asks questions, validates answers, writes `scaffold.yml` and `product.yml`, produces a generation plan, and can hand the validated plan to Codex to construct the app files.

![Poiesis.ia presentation](./docs/images/presentation.gif)

## What It Builds

Poiesis.ia supports two creation modes:

- `scaffold`: a clean application spine for developers starting a new project.
- `mvp`: a working product prototype with required feature coverage, inferred screens, schemas, fixtures, optional auth, data access, tests, docs, and optional Storybook.

The output is intentionally repeatable: the same valid input should produce the same app.

## Core Pattern

Poiesis.ia follows the **Validated Blueprint + Recipe Pipeline**:

```txt
Intake -> Normalize -> Validate -> Infer -> Select Recipes -> Generate -> Install -> Verify -> Report
```

Every input path should become the same internal blueprint before generation:

- `scaffold.yml`
- interactive answers
- natural-language prompt converted into YAML for approval

## Setup

Poiesis.ia is a Node.js CLI that writes blueprint files and can pass the validated construction prompt to Codex.

Prerequisites:

- Node.js 20+
- npm, yarn, pnpm, or bun for generated apps
- Codex CLI installed and authenticated when you want Poiesis.ia to construct the app files

Clone the repository and install local dependencies:

```bash
git clone https://github.com/devmeireles/poiesis.ia.git
cd poiesis.ia
npm install
```

Run the smoke check:

```bash
npm run check
```

Start the interactive agent:

```bash
npm start
```

The agent asks for technical setup, product scope, required features, design direction, auth, data access, testing, and verification preferences. It validates the blueprint, previews a generation plan, writes run files, then asks whether to start construction with Codex.

To use an existing product blueprint, pass it with `--product`. This skips the product-brief questions and uses the YAML as the MVP structure:

```bash
npm start -- --product blueprints/examples/product.travel-agency.yml
```

You can also load bundled product examples by name:

```bash
npm start -- --example travel-agency
```

The example name maps to a file in `blueprints/examples/` using this pattern:

```txt
--example <name> -> blueprints/examples/product.<name>.yml
```

So `--example travel-agency` loads `blueprints/examples/product.travel-agency.yml`.

To stop after blueprint and plan generation:

```bash
npm start -- --plan-only
```

Flags can be combined. For example, this loads the bundled product sample, writes the plan and prompt, and skips Codex construction:

```bash
npm start -- --example travel-agency --plan-only
```

Each run writes:

```txt
.poiesis/
  runs/
    <timestamp>/
      scaffold.yml
      product.yml
      generation-plan.md
      codex-generation-prompt.md
```

If construction is enabled, Poiesis.ia asks for an output directory such as `generated/signal-board` and runs `codex exec` with the generated construction prompt.
During construction, the terminal shows a concise progress view instead of streaming the full Codex session. Raw Codex output is saved to `codex-construction.log` inside the run directory. After construction, Poiesis.ia also writes `construction-report.md` with status, duration, implemented blueprint, initial prompt estimate, actual Codex token usage when reported, generated file count, log path, and next commands.

To see the raw Codex stream in the terminal while still saving the log:

```bash
npm start -- --verbose-codex
```

## Generated App Workflow

After construction finishes, open the run report:

```bash
cat .poiesis/runs/<timestamp>/construction-report.md
```

If construction fails or you need the full agent transcript, inspect:

```bash
cat .poiesis/runs/<timestamp>/codex-construction.log
```

Then install and run the generated app from its output directory. The exact commands depend on the selected package manager:

```bash
cd generated/<app-slug>
yarn install
yarn dev
```

Common follow-up checks inside the generated app:

```bash
yarn test
yarn typecheck
yarn storybook
```

Use the scripts printed in the generated app README when they differ from the examples above.

## Generated MVP Reference

See [poiesis-nextjs-mvp](https://github.com/devmeireles/poiesis-nextjs-mvp) for a generated Next.js MVP produced with Poiesis.ia. Use it as an output reference when evaluating app structure, generated feature coverage, and first-run product polish.

## Bundled Example

The bundled product sample is [blueprints/examples/product.travel-agency.yml](./blueprints/examples/product.travel-agency.yml). It describes a full TravelBuddy application with two product areas:

- Traveler site: public destination-led site, mocked auth, onboarding profile, travel preference questionnaire, destination explorer, and personalized suggestions.
- Admin panel: operational dashboard, tag management, destination management, traveler insights, and suggestion review.

Use this file as a reference for writing rich `product.yml` briefs. It is a sample, not a core rule source: core docs stay product-agnostic, while the sample demonstrates how to write enough detail for a specific app. The required top-level fields keep generation deterministic, while optional sections such as `featureAreas`, `dataModel`, `fixtures`, `componentPlan`, and `acceptanceCriteria` give Codex enough detail to build a specific product instead of a generic shell.

Read [docs/travel-agency-example.md](./docs/travel-agency-example.md) for the guided walkthrough. It explains how to adapt the sample, which scaffold choices pair best with it, and how each rich section influences generation.

Generate from the bundled example:

```bash
npm start -- --example travel-agency
```

For a first pass, accept App Router, `yarn`, local component library, Vitest, Storybook, fixture-backed data access, mocked auth, and use `--plan-only` if you want to inspect the generated prompt before construction. Loading a product blueprint with `--product` or `--example` automatically uses MVP mode.

## Blueprint Example

The interactive agent writes a technical blueprint shaped like this:

```yaml
mode: mvp
router: app
packageManager: yarn
typescript: true
tailwind: true

designSystem:
  theme:
    preset: poiesis-default
    editable: true
  tokens: true
  strictTokenUsage: true
  darkMode: true
  responsiveTokens: true
  allowArbitraryValues: false

ui:
  library: shadcn
  componentStructure: atomic
  localComponentLibrary: true

testing:
  unit: vitest
  storybook: true
  storybookStories:
    - atoms
    - molecules
    - organisms

dataAccess:
  enabled: true
  backend: none
  source: fixtures
  adapter: service-layer
  delivery: local-service
  state:
    server: none
    client: react-local
    url: true
    forms: react-hook-form
  generateFixtures: true

auth:
  enabled: true
  provider: mocked

verification:
  enabled: true
  typecheck: true
  unitTests: true
  storybookBuild: true

schemas:
  library: zod
```

Optionally add a product brief:

```yaml
product:
  name: Signal Board
  summary: Analytics dashboard for monitoring product health.
  domain: dashboard

audience:
  primary: product teams
  roles:
    - product manager
    - analyst

goals:
  - Monitor important metrics.
  - Compare trends.
  - Inspect recent events.

requiredFeatures:
  - Dashboard overview.
  - Metric comparison filters.
  - Metric detail drilldown.

coreFlows:
  - Open dashboard.
  - Filter metrics.
  - Inspect a metric detail.

entities:
  - metric
  - event
  - report

screens:
  - Dashboard
  - Metric detail

design:
  direction: analytical dashboard UI with dense comparison surfaces and clear status hierarchy

tone:
  preset: analytical
  custom: clear metric language with minimal hype
```

## Showcase

### Frontend-Only MVP

Best for validating a product idea before a real backend exists.

```yaml
mode: mvp
dataAccess:
  backend: none
  source: fixtures
  delivery: local-service
```

Produces typed service functions over local deterministic fixtures. The UI does not know whether data comes from fixtures, Next handlers, MSW, or an external API later.

### External API App

Best when a backend or service already exists.

```yaml
dataAccess:
  backend: external
  source: http-client
  adapter: service-layer
  delivery: client-query
  state:
    server: tanstack-query
```

Produces a typed HTTP adapter, `.env.example`, Zod response validation, a shared error shape, and TanStack Query provider wiring.

### Next-Integrated Prototype

Best when the app should include a thin Next route/API surface.

```yaml
dataAccess:
  backend: next
  source: next-handlers
  delivery: server-loader
```

Produces Next-owned handlers backed by fixtures and keeps the same service-layer contract.

### Component System Starter

Best for teams starting with a design-system-ready frontend.

```yaml
mode: scaffold
ui:
  library: shadcn
  componentStructure: atomic
  localComponentLibrary: true
testing:
  storybook: true
```

Produces shadcn primitives, atomic folders, token setup, component tests, and central Storybook stories for atoms, molecules, and organisms.

## Architecture Decisions

- Runtime engine: Next.js App Router or Pages Router
- Language: TypeScript only
- UI foundation: Tailwind CSS and shadcn/ui
- Component structure: `ui`, `atoms`, `molecules`, `organisms`
- Styling: editable token system with `poiesis-default`
- Schemas: Zod
- Unit tests: Vitest or Jest with React Testing Library
- Storybook: optional, central `stories/` folder
- Data access: swappable service-layer adapter
- Server state: TanStack Query by default for `client-query` and `hybrid`; SWR available for simpler read-heavy screens
- Auth providers: `mocked`, `nextauth`, `clerk`, `supabase`

## Recipe Model

Recipes are feature-level and reusable by default. Provider and backend choices are variants inside recipes, not a recipe explosion. The generated app still uses the product brief to create domain-specific workflows, data, copy, and design.

Current recipe set:

- `base-next`
- `tailwind`
- `shadcn`
- `schemas-zod`
- `data-access`
- `auth`
- `testing-vitest`
- `testing-jest`
- `storybook`
- `readme`

AI generation is allowed only inside recipe-owned paths and only for the purpose declared by that recipe.

## Generated App Shape

```txt
generated-app/
  src/
    app/ or pages/
    components/
      ui/
      atoms/
      molecules/
      organisms/
    features/
    data/
      contracts/
      adapters/
      fixtures/
      client.ts
      hooks.ts
    schemas/
    styles/
      globals.css
      tokens.css
    tests/
  stories/
    atoms/
    molecules/
    organisms/
  .env.example
  README.md
```

Conditional files are generated only when the selected blueprint needs them.

## Rule Documents

- `docs/blueprint-field-guide.md`: explains every user-facing blueprint field
- `docs/travel-agency-example.md`: guided walkthrough for the bundled TravelBuddy product sample
- `docs/validation-rules.md`: supported values, compatibility checks, and failure behavior
- `docs/architecture.md`: pipeline, determinism, design-system spine, and data-access spine
- `docs/design-system-rules.md`: theme, tokens, Tailwind mapping, dark mode, and styling discipline
- `docs/component-guidelines.md`: shadcn, Radix, atomic design, refs, props, accessibility, and tests
- `docs/data-access-rules.md`: fixtures, Next handlers, MSW, external HTTP, and adapter contracts
- `docs/data-flow-rules.md`: delivery patterns, providers, and state-management choices
- `docs/storybook-rules.md`: central Storybook stories for atoms, molecules, and organisms
- `docs/testing-rules.md`: generated unit test expectations
- `docs/guardrails.md`: hard boundaries for deterministic generation
- `docs/recipe-authoring.md`: recipe ownership, variants, transforms, and AI boundaries
- `docs/voice-and-interaction.md`: product-architect agent tone

## Validation Guarantees

Poiesis.ia should reject unsupported or incomplete input before generation. It validates:

- required technical fields
- supported routers, package managers, auth providers, testing presets, and data sources
- `product.yml` requirements for MVP mode
- required-feature coverage for MVP mode
- data-access compatibility
- Storybook scope
- design-system rules
- recipe ownership
- AI output boundaries

When something is missing, the agent asks follow-up questions. When something is unsupported, it explains what to fix and suggests valid values.
