# Design System Rules

Poiesis.ia should generate applications with a token-backed styling spine, even for MVPs. The goal is not to create a large brand system on day one; the goal is to prevent scattered one-off styling before the product has a chance to mature.

## Layer Model

Generated apps use four conceptual layers:

```txt
foundation tokens -> semantic tokens -> Tailwind utilities -> components
```

## Foundation Tokens

Foundation tokens describe raw design values:

- color scales
- font families and sizes
- spacing scale
- radius scale
- shadow scale
- z-index scale when needed

These values should live in global CSS and Tailwind config, not inside component files.

## Default Theme

Generated apps should start with a `poiesis-default` theme. The theme should be polished enough for a first run, but simple enough for users to edit manually after generation.

The default theme should include:

- light and dark token values
- accessible foreground/background contrast
- neutral surfaces
- one restrained primary accent
- semantic status colors
- predictable radius, spacing, typography, and focus-ring defaults

Theme values are defaults, not locked product decisions. Users can change the token files directly after generation without changing component architecture.

## Semantic Tokens

Semantic tokens describe purpose:

- `background`
- `surface`
- `foreground`
- `muted`
- `primary`
- `secondary`
- `accent`
- `destructive`
- `border`
- `input`
- `ring`
- status tokens for success, warning, error, and info

The generator should prefer shadcn-compatible token names where possible so generated components remain familiar to shadcn users.

## Tailwind Mapping

Tailwind maps tokens into stable utility names. Component recipes must consume those utilities instead of hardcoded color or spacing values.

For app-specific token extensions, prefer names that describe intent rather than color:

- Good: `bg-surface`, `text-muted-foreground`, `border-subtle`
- Avoid: `bg-blue-product`, `text-gray-450`, `border-random`

## Dark Mode

If dark mode is enabled, generated apps must define both light and dark token values. Dark mode should alter tokens, not duplicate component implementations.

## Responsive Tokens

Typography and spacing may compress at smaller breakpoints through CSS variables. Components should not hardcode separate mobile spacing unless the layout recipe owns that responsive behavior.

## Styling Discipline

- Components consume tokens, variants, and recipes.
- Component files should not contain direct hex values or raw HSL values.
- Arbitrary Tailwind values should not be generated for normal spacing, sizing, color, typography, or layout.
- Stable mechanical sizes are allowed for icons, avatars, focus rings, and known control dimensions.
- If the design needs a new visual identity, add a token or named variant through a recipe.
- Generated apps should not be dominated by a single hue unless the product brief explicitly requires it.

## Scaffold Mode

`scaffold` mode should create the token infrastructure and a minimal example showing how to consume it.

## MVP Mode

`mvp` mode should infer enough product flavor to set placeholder copy and layout hierarchy, but it should still use the same token system. Product-specific polish may change token values, not component architecture.

## Product-Specific Design

Generated MVPs should use `product.domain`, `audience`, `tone`, and `design.direction` to create a coherent first-run interface. This should show up in navigation labels, information hierarchy, fixture content, empty states, and component composition.

Avoid generic output patterns:

- the same dashboard layout for every product
- decorative hero sections when the app needs an operational workspace
- domain-mismatched nouns, metrics, filters, or admin actions
- visual identity that is only a color swap over the default theme

Distinctive design still goes through tokens, semantic variants, and reusable components. Do not bypass the design-system spine for product flavor.
