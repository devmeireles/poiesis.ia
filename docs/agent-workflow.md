# Agent Workflow

## Pipeline

```txt
Intake -> Normalize -> Validate -> Infer -> Select Recipes -> Generate -> Install -> Verify -> Report
```

## Intake

Supported start modes:

- `scaffold.yml`
- `product.yml` loaded with `--product`
- bundled product examples loaded with `--example`
- Interactive questions
- Natural-language prompt converted into YAML for approval

Rich MVP intake may include required features, role-specific app areas, data models, realistic fixtures, component guidance, and acceptance criteria.

## Normalize

Every start mode must become the same internal blueprint before planning.

When normalizing a rich product brief, preserve the required top-level fields and pass rich optional sections through as product context. Do not flatten `featureAreas`, `dataModel`, or `acceptanceCriteria` into vague prose.

## Validate

The validator rejects unsupported stacks, missing required fields, incompatible options, and broken guardrails. Incomplete inputs should trigger interactive follow-up questions.

Validation also checks that selected recipes can satisfy the design-system, component, data-access, auth, testing, and Storybook contracts.

## Infer

When `product.yml` is present, the agent infers product archetype, MVP screens, user flows, and placeholder data.

`requiredFeatures` is treated differently from inferred context: each item is an acceptance criterion that must be mapped to generated UI, data, tests, docs, or an explicit reported blocker.

For multi-role briefs, inference should respect role boundaries. Customer-facing workflows and admin or operator workflows should become separate route groups and feature boundaries when the product brief asks for that separation.

## Select Recipes

Recipes are selected by feature and mode. Recipes own their generated files, dependencies, transforms, and validation checks.

## Generate

Generation writes the app directly. There is no review step before file writes in v1.

Generated UI must follow the token, component, and Storybook rules declared in `docs/`.

Generated MVPs must feel like the declared product domain. A travel planner, CRM, admin console, marketplace, and analytics dashboard should not collapse into the same generic SaaS layout with renamed labels.

## Install

The agent runs install commands and leaves the generated app ready for its run command.

## Verify

Verification is optional and may include typecheck, tests, and Storybook build.

## Report

The final output must be written in the product-architect voice and include duration, generated features, required-feature coverage, actual token usage when reported, initial prompt estimate, commands, warnings, and next steps.
