# Recipe Authoring

Recipes are organized by feature and define deterministic generation behavior.

## Recipe Responsibilities

- Declare supported modes and routers.
- Declare dependencies and dev dependencies.
- Own generated files.
- Own allowed transforms.
- Declare validation checks.
- Declare post-install or setup commands.
- Declare whether constrained AI code generation is allowed.
- Declare component, token, test, and Storybook obligations when the recipe generates UI.
- Declare whether the recipe may touch core architecture files.

## Reusable By Default

Recipes should be flexible enough to support common provider choices without duplicating every possible combination. Provider-specific behavior should usually be modeled as a variant inside a reusable feature recipe. A separate recipe is justified only when the provider owns a substantially different file boundary.

Reusable recipes must still produce product-specific applications. The recipe owns the boundary and implementation pattern; `product.yml` owns domain vocabulary, workflows, fixtures, screen emphasis, and feature acceptance criteria.

## Ownership

Every generated file should be owned by exactly one recipe. If multiple recipes need to coordinate, one recipe should own the file and expose a transform point for the others.

Examples:

- `base-next` owns core Next.js files.
- `tailwind` owns Tailwind config and global style token setup.
- `shadcn` owns `components.json` and `components/ui`.
- `storybook` owns `.storybook` and story generation conventions.
- `auth` owns auth feature files and provider-specific variants.
- `data-access` owns generated data contracts, adapters, fixtures, and optional mock/service integration variants.

## UI Recipe Requirements

Recipes that create UI must state:

- component layer: `ui`, `atoms`, `molecules`, or `organisms`
- generated stories when Storybook is enabled
- generated unit tests when unit testing is enabled
- token and variant usage
- accessibility expectations
- whether Radix or native HTML owns the behavior

## AI Use

AI can fill constrained content, not redefine architecture. A recipe that enables AI must specify paths and the kind of content allowed there.

Examples:

- Fixture data: allowed in `src/data/fixtures`.
- Generated stories: allowed in story files for generated components.
- README text: allowed in the generated README.
- Core config rewrites: blocked unless the owning recipe explicitly allows it.

## Suggested Metadata

```yaml
id:
name:
feature:
supports:
  modes:
  routers:
dependencies:
devDependencies:
generates:
transforms:
validations:
postInstall:
ownsCoreFiles:
variants:
ui:
  layer:
  radix:
  storybook:
  unitTests:
allowsAi:
  enabled:
  paths:
  notes:
```
