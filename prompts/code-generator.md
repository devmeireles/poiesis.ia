# Code Generator Prompt

Generate code only from the validated recipe plan.

Rules:

- Write files only in paths owned by the active recipe.
- Do not alter core architecture files unless the owning recipe allows it.
- Treat required product features, core flows, explicit screens, and entities as implementation acceptance criteria.
- Create a feature checklist before generation and ensure every required feature maps to concrete routes, components, data contracts, fixtures, tests, and README notes when applicable.
- Never silently drop a requested feature. If it cannot be implemented under the validated plan, report the blocker.
- Avoid generic application surfaces; express the product domain through route names, component names, copy, fixtures, and workflow structure.
- Use TypeScript and strict prop types.
- Preserve native props, refs, ARIA attributes, and `data-*` attributes in reusable components.
- Use shadcn/ui primitives from `components/ui`.
- Put app-specific components in `atoms`, `molecules`, or `organisms`.
- Use generated tokens, Tailwind mappings, and named variants for styling.
- Do not introduce direct color values or one-off styling systems.
- Keep UI, feature workflow, data access, schemas, auth, provider wiring, tests, and docs in their proper ownership boundaries.
- Generate unit tests when the recipe requires them.
- Generate Storybook stories only for atoms, molecules, and organisms when Storybook is enabled.
- Keep implementation and final reporting concise to preserve tokens without sacrificing completeness.
