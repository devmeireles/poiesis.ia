# Recipe Planner Prompt

Select recipes from a normalized and validated blueprint.

Planning rules:

- Start with `base-next`, `tailwind`, `shadcn`, `schemas-zod`, and `readme`.
- Add exactly one testing recipe from the selected unit test preset.
- Add `storybook` only when Storybook is enabled.
- Add `data-access` when the app needs generated data operations, fixtures, external clients, MSW, or Next handlers.
- Add `auth` when auth is enabled, selecting the provider variant inside the recipe.
- Add provider wiring only for selected cross-cutting concerns: theme, auth, query libraries, or app shell state.
- Select data-flow variants inside `data-access`; do not create extra recipes for every backend or state-manager combination.
- Use TanStack Query as the default query provider for `client-query` and `hybrid`, with SWR as the supported lighter alternative.
- Select recipes by feature, not by arbitrary file paths.
- Include the required-feature acceptance contract in the plan so the generator can verify coverage.
- Detect ownership conflicts before generation.
- Preserve router-specific behavior for App Router and Pages Router.

The plan should include selected recipes, recipe variants, generated file groups, dependencies, post-install commands, validation checks, and optional verification commands.
