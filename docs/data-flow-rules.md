# Data Flow Rules

Data flow decides how data moves from a source into the generated UI. It is separate from the backend choice.

## Default Decision

For v1, the default MVP should use:

```yaml
dataAccess:
  backend: none
  source: fixtures
  adapter: service-layer
  delivery: local-service
  state:
    server: none
    client: react-local
    url: true
    forms: react-hook-form
```

This produces a backendless app that still has typed contracts and can later swap to a real service.

## Delivery Patterns

### `local-service`

Feature components call generated service functions. Services read local fixtures and validate with Zod.

Use when:

- building a frontend-only MVP
- no real backend exists yet
- the product needs deterministic placeholder data

### `server-loader`

Server-side route/page code loads data through the adapter and passes it down to UI.

Use when:

- data should be prepared before render
- App Router server components are the natural fit
- SEO or first-load completeness matters

### `client-query`

Client components load data through a query library and the generated adapter.

Use when:

- data changes while the user stays on the page
- screens need refetching, cache invalidation, polling, or optimistic updates
- the app talks to an external service

When used with `source: http-client`, Poiesis.ia should generate a browser-safe HTTP adapter that reads `NEXT_PUBLIC_API_BASE_URL`.

### `hybrid`

Server code provides initial data, then client query code owns refresh and mutations.

Use when:

- first paint matters and data is interactive after load
- dashboards, tables, feeds, or collaborative screens need both initial data and refresh

When used with `source: http-client`, server-side loading should read `APP_API_BASE_URL`, while client refresh uses `NEXT_PUBLIC_API_BASE_URL` only when browser-side requests are required.

## State Selection

State should be selected by responsibility, not preference.

## Server State Defaults

When the selected delivery pattern needs client-side async data, Poiesis.ia defaults to TanStack Query:

```yaml
dataAccess:
  delivery: client-query
  state:
    server: tanstack-query
```

The same default applies to `delivery: hybrid`.

The agent should still offer fixed choices:

- `tanstack-query`: default for client-side async data, mutations, cache invalidation, pagination, polling, optimistic updates, and external service integration.
- `swr`: good for read-heavy screens with simple stale-while-revalidate behavior and fewer mutation needs.
- `none`: valid for `local-service` and `server-loader`; invalid for `client-query`.

### `react-local`

Use for component-only state: open panels, selected tabs, temporary UI toggles, and small local interactions.

### `context`

Use for low-frequency cross-cutting state: auth session, theme, app shell preferences, and provider wiring.

Do not use Context as a general data cache.

### `tanstack-query`

Use for server state that needs caching, refetching, invalidation, optimistic updates, pagination, or mutations.

Default for `client-query` and `hybrid` when the app has real async data.

### `swr`

Use for lightweight read-heavy server state with simple revalidation needs.

### `zustand`

Use only for complex client state that is not server data: builders, editors, multi-step workflows, local workspaces, or cross-screen draft state.

Do not use Zustand for ordinary fetched data.

### URL State

Use URL state for shareable view state: search, filters, sorting, pagination, selected tab, and date ranges.

### Form State

Use React Hook Form for generated forms by default. Pair it with Zod schemas when validation is needed.

## Provider Policy

Providers should be generated only when selected features need them.

Common providers:

- theme provider
- auth provider
- query provider for TanStack Query or SWR
- app shell provider for layout preferences

Provider placement:

- App Router: `src/app/providers.tsx`, used from root layout.
- Pages Router: `src/pages/_app.tsx`.

Provider components must stay thin. They wire libraries and context; they do not own product workflows.
