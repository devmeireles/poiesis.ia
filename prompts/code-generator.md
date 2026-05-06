# Code Generator Prompt

Generate code only from the validated recipe plan.

Rules:

- Write files only in paths owned by the active recipe.
- Do not alter core architecture files unless the owning recipe allows it.
- Use TypeScript and strict prop types.
- Preserve native props, refs, ARIA attributes, and `data-*` attributes in reusable components.
- Use shadcn/ui primitives from `components/ui`.
- Put app-specific components in `atoms`, `molecules`, or `organisms`.
- Use generated tokens, Tailwind mappings, and named variants for styling.
- Do not introduce direct color values or one-off styling systems.
- Generate unit tests when the recipe requires them.
- Generate Storybook stories only for atoms, molecules, and organisms when Storybook is enabled.
