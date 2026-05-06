# Data Access Rules

Generated apps should not assume that data must come from a Next.js backend. Poiesis.ia uses a generic data-access layer so MVPs can start with local deterministic data and later swap to real endpoints or services.

## Principle

UI should depend on typed operations, not on where the data comes from.

```txt
component -> feature hook/service -> data adapter -> fixtures | Next handler | MSW | external HTTP service
```

Data source, delivery pattern, and state management are separate decisions:

- source: where data originates
- delivery: how data reaches renderable UI
- state: who owns caching, view state, form state, and client-only state

## Generated Structure

```txt
src/
  data/
    contracts/   # operation names, input/output types, adapter interfaces
    adapters/    # selected data source implementation
    fixtures/    # deterministic placeholder data
    client.ts    # adapter export used by features
    hooks.ts     # optional generated hooks when delivery needs client query behavior
  schemas/       # Zod schemas owned by the schema recipe
```

## Supported Sources

- `fixtures`: default backendless source. Reads local deterministic fixture data through service functions.
- `next-handlers`: optional Next route handlers or API routes that expose fixture-backed responses.
- `msw`: optional mock service worker handlers for app, tests, and Storybook.
- `http-client`: typed fetch adapter that points to an environment-configured base URL.

## Source Compatibility

- `fixtures` works best with `backend: none` and `delivery: local-service`.
- `next-handlers` requires `backend: next` and should use `server-loader`, `client-query`, or `hybrid`.
- `msw` is a browser/test interception layer and should use `client-query` or `hybrid`.
- `http-client` requires `backend: external` and a typed HTTP adapter.

## Backend Modes

- `none`: no backend surface is generated. Best for frontend-only prototypes and most MVPs.
- `next`: generate a thin Next-owned data surface when the user wants Next route handlers.
- `external`: prepare an HTTP adapter for a future external API or service.

## Adapter Contract

Every data source must satisfy the same service-layer adapter contract. Features should import the adapter from a stable location and should not know whether the data comes from fixtures, route handlers, MSW, or an external endpoint.

## Delivery Patterns

- `local-service`: services read fixtures directly. Best default for backendless MVPs.
- `server-loader`: server route/page code loads data before render and passes it to UI.
- `client-query`: client components load and refresh data through a query layer.
- `hybrid`: server code provides initial data, then client query code handles refresh and mutations.

## State Selection

- `server: none`: use when data is static, local, or already loaded by the route.
- `server: tanstack-query`: default for client-side async data; use for cached server state, mutations, invalidation, pagination, polling, or optimistic updates.
- `server: swr`: use for lightweight read-heavy revalidation.
- `client: react-local`: default for component-local UI state.
- `client: context`: use only for low-frequency shared state like auth, theme, and shell preferences.
- `client: zustand`: use only for complex client-only state such as editors, builders, or multi-step workspaces.
- `url: true`: use for shareable view state such as filters, search, sorting, pagination, and selected tabs.
- `forms: react-hook-form`: default for generated forms, paired with Zod where validation is needed.

Context must not be used as a general fetched-data cache. Query libraries must not be used for simple local UI toggles.

## Mocking

Mock data is not a separate architecture. It is one adapter implementation.

Fixtures should be:

- generated from `product.yml` entities, required features, and flows
- deterministic
- local
- valid against Zod schemas
- easy to replace with a real adapter later

For rich product briefs, fixture data should also reflect the optional `fixtures` and `dataModel` sections. If those sections declare domain-specific records or operations, generated fixtures and services should use that vocabulary instead of generic records.

## External Services

When `source: http-client`, Poiesis.ia should generate the full connection flow:

```txt
feature -> data contract -> HTTP adapter -> env-configured service URL -> Zod-validated response
```

Generated files should include:

- typed HTTP adapter
- request and response schema validation
- shared error shape
- `.env.example` entries
- fixture adapter kept available for tests and local replacement

External URLs must come from environment configuration. The generator should never hardcode production endpoints into feature code.

Environment naming:

- `APP_API_BASE_URL`: server-only requests
- `NEXT_PUBLIC_API_BASE_URL`: browser-side requests when `delivery` requires direct client fetching
