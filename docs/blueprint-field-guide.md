# Blueprint Field Guide

Poiesis.ia should explain blueprint sections before asking users to choose them. The agent must not assume that field names are self-explanatory.

## Rule

When a field is shown in an interactive prompt, include:

- what the field controls
- the default value
- when the user should change it
- valid values when the field is constrained

## Technical Blueprint: `scaffold.yml`

### `mode`

Controls the generation depth.

- `scaffold`: creates the project spine, tooling, UI foundation, testing setup, and docs.
- `mvp`: creates a first-run product prototype with screens, auth when selected, schemas, data access, fixtures, and feature UI.

### `router`

Controls which Next.js routing model is generated.

- `app`: App Router.
- `pages`: Pages Router.

### `packageManager`

Controls install and script commands.

- default: `yarn`
- values: `yarn`, `npm`, `pnpm`, `bun`

### `designSystem`

Controls theme, tokens, dark mode, responsive spacing, and styling strictness.

The default theme is `poiesis-default`. It gives the generated app a polished first-run appearance while keeping token files editable after generation.

### `ui`

Controls the component foundation.

- `library: shadcn`: uses shadcn/ui primitives.
- `componentStructure: atomic`: app-specific UI goes into atoms, molecules, and organisms.
- `localComponentLibrary`: generates reusable app-specific components on top of shadcn primitives.

### `testing`

Controls component unit test and Storybook setup.

- `unit`: `vitest` or `jest`
- `storybook`: when true, stories are generated in the central `stories/` folder for atoms, molecules, and organisms.

### `dataAccess`

Controls how data reaches the UI.

Main choices:

- `backend`: whether the app has no backend surface, a thin Next backend surface, or an external service.
- `source`: where the data implementation comes from.
- `adapter`: the stable contract used by features.
- `delivery`: how data reaches renderable UI.
- `state`: how server state, client state, URL state, and form state are owned.

The default MVP path is backendless:

```yaml
dataAccess:
  backend: none
  source: fixtures
  adapter: service-layer
  delivery: local-service
```

This means components call typed services, and those services read deterministic local fixture data. The same service contract can later be implemented with Next handlers, MSW, or an external HTTP service.

Fixed backend options:

- `none`: no backend surface; best default for frontend-only MVPs.
- `next`: generate a thin Next route/API surface.
- `external`: prepare a typed adapter for an external service.

Fixed source options:

- `fixtures`: deterministic local data.
- `next-handlers`: fixture-backed Next handlers.
- `msw`: mock service worker handlers for browser/test/Storybook flows.
- `http-client`: typed external HTTP adapter with Zod validation.

Fixed delivery options:

- `local-service`: direct typed service functions over local fixtures.
- `server-loader`: server route/page code loads data before render.
- `client-query`: client-side query layer owns loading and refresh.
- `hybrid`: server initial data plus client refresh/mutations.

The agent should recommend `local-service` for most backendless MVPs and `client-query` with TanStack Query when external async data is selected.

For external services, Poiesis.ia generates the connection path instead of only leaving a placeholder:

```yaml
dataAccess:
  backend: external
  source: http-client
  adapter: service-layer
  delivery: client-query
  state:
    server: tanstack-query
```

The generated app uses environment variables for service URLs and keeps direct network calls out of components.

When `delivery` is `client-query` or `hybrid`, Poiesis.ia defaults to TanStack Query for server state. The agent should present these fixed choices:

- `tanstack-query`: recommended default for cache, mutations, invalidation, pagination, polling, optimistic updates, and external APIs.
- `swr`: simpler read-heavy revalidation.
- `none`: only for `local-service` or `server-loader`.

Client-state choices:

- `react-local`: default for component-only UI state.
- `context`: low-frequency shared state such as auth, theme, or shell preferences.
- `zustand`: complex client-only workflows such as builders, editors, or multi-step workspaces.

Form-state choices:

- `react-hook-form`: default for generated forms.
- `native`: basic browser form behavior for very small forms.

### `auth`

Controls the authentication provider and generated auth flow.

- `mocked`: local first-run auth for frontend-only MVPs.
- `nextauth`: NextAuth/Auth.js integration.
- `clerk`: Clerk integration.
- `supabase`: Supabase auth integration.

### `verification`

Controls whether Poiesis.ia runs checks after generation.

Verification is optional and may include typecheck, unit tests, and Storybook build.

## Product Blueprint: `product.yml`

### `product`

Names and describes the product the MVP should express.

### `audience`

Defines who the app is for. This affects screen priorities, empty states, navigation language, and placeholder data.

### `goals`

Defines what the MVP must help users accomplish. Goals should drive screen inference.

### `requiredFeatures`

Defines the concrete feature commitments the generated MVP must deliver. These are acceptance criteria, not loose inspiration.

Good examples:

- Traveler preference questionnaire.
- Budget, date, and party-size filters.
- Admin destination manager with assignable tags.
- Auto-generated travel suggestions from user preferences.

Avoid vague catch-all items such as `etc`, `dashboard`, or `make it modern`.

### `coreFlows`

Defines the primary user journeys, such as sign in, review dashboard, create item, filter records, or export report.

### `entities`

Defines the domain objects the UI should model, such as users, tasks, invoices, metrics, messages, customers, projects, or reports.

### `screens`

Optional explicit screen list. If omitted, Poiesis.ia infers screens from goals, flows, and entities.

### `design`

Defines product-specific visual direction while keeping the implementation inside the token system.

```yaml
design:
  direction: modern travel workspace with destination imagery, itinerary comparison, and crisp admin tools
```

Use this for visual tone, density, layout posture, and product atmosphere. Do not use it to request unsupported libraries, providers, backend behavior, or architecture changes.

### Rich Optional Sections

Flagship examples may include additional product detail when the app needs stronger generation context:

- `personas`: user motivations, needs, permissions, and success signals
- `application`: site areas, route groups, navigation, and role boundaries
- `featureAreas`: detailed feature requirements, states, and interactions
- `dataModel`: entity fields, relationships, and service operations
- `fixtures`: deterministic sample data that should shape first-run content
- `visualDesign`: product-specific visual principles and constraints
- `componentPlan`: expected atoms, molecules, and organisms
- `acceptanceCriteria`: end-to-end delivery checks
- `outOfScope`: explicit non-goals for the MVP

These sections should add implementation clarity without changing supported stack choices.

When writing a rich product brief, preserve this order:

1. Required delivery contract: `requiredFeatures`
2. User journeys: `coreFlows`
3. Domain objects: `entities` and `dataModel`
4. Route and role structure: `screens` and `application`
5. Implementation detail: `featureAreas`, `fixtures`, and `componentPlan`
6. Product feel and boundaries: `design`, `visualDesign`, `tone`, `acceptanceCriteria`, and `outOfScope`

### `tone`

Controls the language and product feeling of generated copy. It does not replace the design system and should not invent a totally new brand.

Use a fixed preset for deterministic output, with optional custom guidance for nuance:

```yaml
tone:
  preset: professional
  custom: concise, work-focused, and useful for operations teams
```

Preset options:

- `professional`: clear, neutral, work-focused
- `friendly`: warm and approachable
- `bold`: confident, high-energy
- `calm`: quiet and reassuring
- `analytical`: precise and data-oriented
- `premium`: refined and polished
- `playful`: casual and expressive
- `developer-first`: technical and direct

Default: `professional`.

`custom` is optional. It can refine the copy style, but it must not change architecture, supported providers, visual system rules, or product scope.
