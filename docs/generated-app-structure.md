# Generated App Structure

Default generated apps use this shape.

```txt
generated-app/
  src/
    app/                  # App Router projects only
      providers.tsx       # Only when provider wiring is needed
    pages/                # Pages Router projects only
      _app.tsx            # Only when provider wiring is needed
    components/
      ui/                 # shadcn/ui primitives
      atoms/
      molecules/
      organisms/
    features/
      auth/
      dashboard/
    data/
      contracts/
      adapters/
        fixture-adapter.ts
        http-adapter.ts    # Only when source is http-client
      fixtures/
      client.ts
      hooks.ts            # Only when delivery needs client query behavior
    lib/
      utils.ts
    schemas/
    styles/
      globals.css
      tokens.css
    tests/
  stories/                # Only when Storybook is enabled
    atoms/
    molecules/
    organisms/
  public/
  .env.example
  README.md
```

## Notes

- `src/app` is generated for App Router.
- `src/pages` is generated for Pages Router.
- MVP screens come from `product.yml` inference.
- Required MVP features from `product.yml` must map to routes, feature modules, components, data contracts, fixtures, tests, or an explicit reported blocker.
- Rich product briefs may imply role-specific route groups such as customer-facing routes and admin or operator routes. Keep those route groups explicit in the generated app structure.
- Storybook stories are generated for atoms, molecules, and organisms only.
- Token setup is generated for every app.
- Data access files depend on the selected backend and source.
- Auth feature files depend on the selected provider.
- Provider files are generated only when selected features require provider wiring.
- The tree shows conditional files; recipes generate only the files required by the selected blueprint.
