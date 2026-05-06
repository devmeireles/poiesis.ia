# Component Guidelines

Generated apps should feel like they have a real component system from the first run. Poiesis.ia uses shadcn/ui as the primitive base, then builds app-specific UI through typed composition.

## Component Layers

```txt
src/
  components/
    ui/          # shadcn/ui primitives, kept close to upstream naming
    atoms/       # small app-specific elements made from primitives or native HTML
    molecules/   # reusable groups such as search fields, metric cards, auth forms
    organisms/   # larger sections such as nav shells, tables, dashboards, settings panels
```

## Core Rules

- Keep shadcn component names intact in `components/ui`.
- Do not rename primitives into app-branded aliases like `AppButton`.
- Add app-specific composition in `atoms`, `molecules`, and `organisms`.
- Use TypeScript for every component and exported prop type.
- Prefer explicit unions and inferred generics over loose strings, `any`, or nullable props.
- Components that render native elements must accept native element props.
- Components that render DOM or wrap Radix primitives must forward refs.
- Components must pass through ARIA, `data-*`, event handlers, and form-related native props.
- Merge classes with the project `cn()` helper.
- Use CVA or an equivalent recipe-owned variant pattern for visual variants.
- Icon-only controls must require an accessible name.
- Business logic belongs in features, hooks, services, or route handlers, not primitive wrappers.

## shadcn And Radix Policy

Use Radix-backed shadcn components for behavior-heavy UI: dialogs, dropdowns, popovers, tooltips, tabs, accordions, selects, command menus, switches, checkboxes, sliders, and radio groups.

Build simple or visual components directly when native HTML is enough: buttons, inputs, badges, cards, avatars, labels, empty states, metric tiles, and layout shells.

Radix wrappers must stay thin:

- Preserve the Radix composition model.
- Preserve the primitive behavior and ARIA behavior.
- Forward the primitive props and ref.
- Style through class variants and Radix data attributes.
- Keep display names useful for debugging.
- Avoid custom state machines unless a recipe explicitly owns that behavior.

## Styling Policy

Generated components should consume the design-system layer instead of inventing local styling.

- Use semantic Tailwind tokens for color, background, border, text, spacing, and radius.
- Do not generate direct hex values, raw HSL values, or one-off palette decisions in components.
- Avoid arbitrary Tailwind values for spacing, layout, and visual identity.
- Fixed dimensions are allowed for stable UI mechanics such as icon size, avatar size, and control height when the component contract requires them.
- If a primitive does not support a needed appearance, add a named variant in the component recipe instead of applying ad hoc overrides at every call site.
- Do not invent animations, hover behavior, or interaction states beyond what the selected recipe or component contract defines.

## Composition Rules

Atoms should have narrow responsibility. Molecules should combine atoms and primitives into repeatable interactions. Organisms should express product-level regions while still avoiding backend assumptions.

Examples:

- Atom: `StatusBadge`, `AvatarStack`, `CurrencyValue`
- Molecule: `SearchField`, `AuthForm`, `MetricCard`, `FilterBar`
- Organism: `DashboardShell`, `DataTableSection`, `SettingsPanel`

MVP screens may assemble organisms directly, but reusable sections should not be trapped inside page files.

## Product Feature Mapping

Required product features should become explicit component and feature boundaries. A requested questionnaire, admin manager, comparison table, recommendation panel, or export action should not be reduced to a static card unless the brief only asks for read-only presentation.

Keep responsibilities clear:

- Product workflow state belongs in feature components or hooks.
- Reusable layout and display pieces belong in atoms, molecules, and organisms.
- Data loading and mutation details belong behind the service-layer adapter.
- Auth decisions stay in the auth feature boundary.

When a rich brief includes `componentPlan`, treat it as guidance for useful app-specific atoms, molecules, and organisms. Suggested components should guide composition without replacing shadcn primitives or recipe ownership.

## State Rules

- Prefer controlled component APIs when the parent needs ownership.
- Support uncontrolled defaults only when it is part of the component contract.
- Always notify change callbacks when state changes, even if the component owns the local state.
- Use Radix primitives for complex focus, keyboard, portal, and collision behavior.
- Keep server/client boundaries explicit in Next.js projects.

## Test Contract

Generated unit tests should cover:

- Rendering and accessible roles.
- Native prop passthrough for key components.
- Ref forwarding where applicable.
- Variant classes or visible state changes.
- User events for interactive atoms and molecules.
- Controlled and uncontrolled paths when both are supported.

When Storybook is enabled, stories should cover atoms, molecules, and organisms. Pages do not get stories.
