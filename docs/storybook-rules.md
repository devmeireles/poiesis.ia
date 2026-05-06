# Storybook Rules

Storybook is optional, but when `testing.storybook: true`, it becomes part of the generated app contract.

## Scope

Generate stories for:

- atoms
- molecules
- organisms

Do not generate stories for:

- shadcn primitives
- pages
- route handlers
- API mocks as standalone stories
- implementation-only hooks or services

## Story Taxonomy

Use titles that match the generated component layer:

```txt
Atoms/StatusBadge
Molecules/AuthForm
Organisms/DashboardShell
```

If the app includes reusable copy-paste examples that are not components, place them under `Patterns/*` only when a recipe explicitly creates a pattern story.

## Required Coverage

Each generated story set should include the relevant parts of this checklist:

- default usage
- variants
- sizes
- disabled, loading, error, empty, and active states
- long text or dense data edge cases
- composition examples
- required-feature component states when a reusable component owns part of a requested workflow
- keyboard-relevant interaction examples
- responsive preview where layout changes matter

Stories should use placeholder data generated from the product brief or recipe fixtures. They should not depend on live services.

## Documentation

Story docs should explain when to use the component, important accessibility notes, and composition constraints. Keep docs practical and short.

## Accessibility

Interactive components should expose stories that make keyboard and screen-reader behavior testable. Icon-only controls must show accessible labels in their examples.

## Verification

If verification is enabled and Storybook is enabled, `storybookBuild` may be selected. This should build Storybook as a static artifact and fail on broken stories.
