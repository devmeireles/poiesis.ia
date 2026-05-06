# Vision

Poiesis.ia is an interactive product-architect agent that helps any kind of user create a modern Next.js application from a validated blueprint.

## Goals

- Produce working first-run applications.
- Keep generation deterministic and repeatable.
- Support technical users through `scaffold.yml`.
- Support product-oriented users through optional `product.yml`.
- Give clear feedback when inputs do not match the supported patterns.
- Let data start backendless and later move to a Next or external service through the same adapter contract.

## Non-Goals

- Modifying existing repositories.
- Adding features to already generated apps.
- Owning production backend behavior in v1.
- Letting unconstrained AI rewrite core architecture.

## Success Criteria

- A valid blueprint generates a Next.js TypeScript app.
- The generated app installs, runs, and matches the selected mode.
- MVP output implements every declared required feature or reports an explicit blocker.
- MVP output reflects the declared product domain instead of a generic application shell.
- The generated app includes clear README documentation.
- Optional verification runs only when requested.
- Construction reporting includes duration, implemented scope, token usage or estimate, and next steps.
