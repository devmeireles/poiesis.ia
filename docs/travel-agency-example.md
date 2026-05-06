# Travel Agency Example

`blueprints/examples/product.travel-agency.yml` is a bundled product blueprint sample for Poiesis.ia. Use it as a reference model for writing rich MVP briefs that produce specific applications instead of generic shells.

## What It Models

The sample describes `TravelBuddy`, a travel agency application with two clear product areas:

- Traveler site: public landing experience, mocked auth, profile onboarding, travel preference questionnaire, personalized suggestions, destination explorer, and destination details.
- Admin panel: dashboard, tag management, destination management, traveler insights, and suggestion review.

This split is intentional. It shows how a single MVP can include multiple roles while keeping responsibilities separated by route, navigation, copy, data operations, and feature modules.

## How To Use It

Use the sample when you need a strong `product.yml` shape:

1. Start with the required top-level fields: `product`, `audience`, `goals`, `requiredFeatures`, `coreFlows`, and `entities`.
2. Add `screens` when the product needs explicit route or view coverage.
3. Add `design.direction` and `tone` so the generated UI has a product-specific visual and copy direction.
4. Add rich optional sections only when they clarify implementation: `personas`, `application`, `featureAreas`, `dataModel`, `fixtures`, `visualDesign`, `componentPlan`, `acceptanceCriteria`, and `outOfScope`.
5. Keep every requested capability in `requiredFeatures`; do not bury feature commitments only inside prose.

The construction prompt preserves the rich optional sections and passes them to Codex as additional product context. Required features remain the delivery contract.

## Recommended Scaffold Pairing

For this sample, use MVP mode with mocked auth and fixture-backed data access:

```yaml
mode: mvp
router: app
packageManager: yarn
testing:
  unit: vitest
  storybook: true
dataAccess:
  enabled: true
  backend: none
  source: fixtures
  adapter: service-layer
  delivery: local-service
auth:
  enabled: true
  provider: mocked
schemas:
  library: zod
```

That setup keeps the generated app runnable on first start while still producing typed contracts, deterministic data, and replaceable service-layer boundaries.

## Section Guide

`requiredFeatures` is the most important section. In the TravelBuddy sample it commits the generator to traveler auth, profile onboarding, preference capture, suggestions, destination browsing, and admin content management.

`application` defines role boundaries and route groups. Use it when an MVP has distinct surfaces such as `/` for customers and `/admin` for operators.

`featureAreas` expands each required feature into concrete states, requirements, and interaction details. This helps the generator decide which components, fixtures, service functions, empty states, and tests are needed.

`dataModel` turns product nouns into implementation contracts. It should list entities, important fields, and service operations.

`fixtures` gives first-run content enough realism to make the generated UI useful immediately.

`visualDesign` prevents vague visual direction. It should say what the interface should feel like, what surfaces are preferred, and what patterns to avoid.

`componentPlan` is a suggestion layer for atoms, molecules, and organisms. It should guide reusable UI without overriding recipe ownership.

`acceptanceCriteria` gives the final generated app a concrete checklist. Use this for end-to-end outcomes that should be visible in the generated product.

`outOfScope` prevents the MVP from drifting into unsupported or expensive features such as production auth, payment processing, or live external APIs.

## Adaptation Pattern

To adapt the sample for another product:

- Rename the product and domain first.
- Replace personas with the real user roles.
- Rewrite `requiredFeatures` as concrete, testable capabilities.
- Replace route groups in `application` with the product's surfaces.
- Rewrite `featureAreas` so each required feature has states and requirements.
- Replace entities and operations in `dataModel`.
- Add realistic fixtures that demonstrate the intended UI.
- Keep `acceptanceCriteria` focused on observable generated behavior.

Good product briefs are explicit but bounded. They describe the product deeply enough for generation while keeping stack choices, backend mode, auth provider, and recipe ownership in the scaffold blueprint.

## Generation Expectations

A generated app based on this sample should:

- show TravelBuddy as a travel product in the first viewport
- separate traveler and admin experiences clearly
- guide new travelers to complete a profile before suggestions
- show ranked destination suggestions with match reasons
- provide destination browsing and detail views
- let admins manage tags and destinations
- include typed schemas, service operations, and fixtures for the declared entities
- report any skipped or blocked required feature explicitly
