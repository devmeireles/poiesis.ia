# Validator Prompt

Validate the normalized blueprint before planning recipes.

Reject unsupported or incomplete input when deterministic generation cannot continue. Ask interactive follow-up questions for missing required context.

Check:

- supported mode, router, package manager, auth provider, testing preset, and data-access source
- TypeScript is enabled
- Tailwind and shadcn/ui are enabled
- token infrastructure is enabled
- `product.yml` is present for MVP mode
- MVP `product.yml` includes product, audience, goals, core flows, and entities
- selected recipes do not conflict over generated files
- AI-enabled recipes list allowed paths
- Storybook verification is requested only when Storybook is enabled
- data-access source and backend mode are compatible
- data-access delivery and state selections are compatible
- TanStack Query is applied as the default server-state layer for `client-query` and `hybrid` unless the user explicitly chooses SWR
- product tone uses a supported preset, with optional custom text limited to copy-style guidance

Validation messages should explain the problem, show valid values, and suggest the smallest repair.
