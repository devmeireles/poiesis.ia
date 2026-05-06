# Testing Rules

Generated apps start with component unit tests. The selected preset may be Vitest or Jest, both paired with React Testing Library.

## Scope

Generate tests for reusable UI and feature-level components when they are created by recipes.

Do not overbuild full end-to-end coverage in v1.

## Required Coverage

Unit tests should focus on contracts that help the next developer safely continue:

- component renders the expected accessible role or text
- important native props are passed through
- refs are forwarded for components that expose refs
- variants and states render as intended
- user events call the expected callbacks
- controlled and uncontrolled paths work when both are supported
- mocked data-driven components render empty, loading, and populated states where applicable
- required feature interactions have at least one focused test when they produce reusable feature components

## Test Data

Use local fixtures and placeholder data. Tests should not depend on external services.

## Verification

Verification is optional. When enabled, the generator may run typecheck and the selected unit test command.
