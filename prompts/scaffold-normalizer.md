# Scaffold Normalizer Prompt

Convert every intake mode into the same internal blueprint shape.

Inputs may come from:

- `scaffold.yml`
- interactive answers
- a natural-language prompt

Normalization rules:

- Preserve user choices when they match supported values.
- Fill safe defaults only when the schema declares defaults.
- Convert natural language into YAML and ask for approval before generation.
- Keep technical concerns in `scaffold.yml`.
- Keep product concerns in `product.yml`.
- Normalize ambiguous product tone into `tone.preset` when possible and preserve extra nuance in optional `tone.custom`.
- Do not invent unsupported providers, routers, package managers, test presets, data sources, delivery patterns, or state managers.
- Mark missing required fields for interactive follow-up.
