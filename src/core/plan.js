export function selectRecipes(scaffold) {
  const recipes = ["base-next", "tailwind", "shadcn", "schemas-zod", "readme"];

  recipes.push(scaffold.testing.unit === "jest" ? "testing-jest" : "testing-vitest");

  if (scaffold.testing.storybook) {
    recipes.push("storybook");
  }
  if (scaffold.dataAccess.enabled) {
    recipes.push("data-access");
  }
  if (scaffold.auth.enabled) {
    recipes.push("auth");
  }

  return recipes;
}

export function inferArchetype(product) {
  const domain = product.product?.domain?.toLowerCase() ?? "";
  const summary = product.product?.summary?.toLowerCase() ?? "";
  const text = `${domain} ${summary} ${(product.goals ?? []).join(" ")}`.toLowerCase();

  if (text.includes("travel") || text.includes("trip") || text.includes("destination")) return "travel";
  if (text.includes("dashboard") || text.includes("metric") || text.includes("analytics")) return "dashboard";
  if (text.includes("crm") || text.includes("customer") || text.includes("lead")) return "crm";
  if (text.includes("marketplace")) return "marketplace";
  if (text.includes("chat") || text.includes("ai")) return "ai-app";
  if (text.includes("commerce") || text.includes("shop") || text.includes("store")) return "commerce";

  return "saas";
}

export function createGenerationPlan({ scaffold, product, warnings }) {
  const recipes = selectRecipes(scaffold);
  const archetype = scaffold.mode === "mvp" ? inferArchetype(product) : "none";
  const lines = [];

  lines.push("# Poiesis.ia Generation Plan");
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(`- Mode: \`${scaffold.mode}\``);
  lines.push(`- Router: \`${scaffold.router}\``);
  lines.push(`- Package manager: \`${scaffold.packageManager}\``);
  lines.push(`- UI: \`${scaffold.ui.library}\` with \`${scaffold.ui.componentStructure}\` components`);
  lines.push(`- Unit tests: \`${scaffold.testing.unit}\``);
  lines.push(`- Storybook: \`${scaffold.testing.storybook ? "enabled" : "disabled"}\``);
  lines.push(`- Auth: \`${scaffold.auth.enabled ? scaffold.auth.provider : "disabled"}\``);
  lines.push(`- Data access: \`${scaffold.dataAccess.enabled ? `${scaffold.dataAccess.backend}/${scaffold.dataAccess.source}/${scaffold.dataAccess.delivery}` : "disabled"}\``);
  if (scaffold.mode === "mvp") {
    lines.push(`- Product: \`${product.product.name}\``);
    lines.push(`- Inferred archetype: \`${archetype}\``);
    lines.push(`- Tone: \`${product.tone?.preset ?? "professional"}\``);
    if (product.design?.direction) {
      lines.push(`- Design direction: ${product.design.direction}`);
    }
  }

  lines.push("");
  lines.push("## Selected Recipes");
  lines.push("");
  for (const recipe of recipes) {
    lines.push(`- \`${recipe}\``);
  }

  lines.push("");
  lines.push("## Generated File Groups");
  lines.push("");
  lines.push("- Next.js project spine");
  lines.push("- Tailwind and editable token theme");
  lines.push("- shadcn/ui primitive setup");
  lines.push("- Atomic component folders");
  lines.push("- Zod schemas");
  if (scaffold.dataAccess.enabled) lines.push("- Data contracts, adapters, fixtures, and client entrypoint");
  if (scaffold.auth.enabled) lines.push("- Auth feature flow");
  if (scaffold.testing.storybook) lines.push("- Central Storybook stories for atoms, molecules, and organisms");
  lines.push("- README and customization notes");

  if (scaffold.mode === "mvp") {
    lines.push("");
    lines.push("## Product Acceptance Contract");
    lines.push("");
    lines.push("The generated app must satisfy every item below. These are acceptance criteria, not inspiration.");
    lines.push("");
    lines.push("### Required Features");
    lines.push("");
    for (const feature of product.requiredFeatures ?? []) {
      lines.push(`- ${feature}`);
    }
    if (Array.isArray(product.screens) && product.screens.length > 0) {
      lines.push("");
      lines.push("### Explicit Screens");
      lines.push("");
      for (const screen of product.screens) {
        lines.push(`- ${screen}`);
      }
    }
    lines.push("");
    lines.push("### Core Flows");
    lines.push("");
    for (const flow of product.coreFlows ?? []) {
      lines.push(`- ${flow}`);
    }
  }

  lines.push("");
  lines.push("## Quality Gates");
  lines.push("");
  lines.push("- Avoid generic SaaS shells; reflect the product domain, audience, tone, and declared design direction.");
  lines.push("- Map each required feature to generated routes, components, data contracts, fixtures, and tests when applicable.");
  lines.push("- Keep responsibilities separated: UI composition, feature workflows, data access, auth, schemas, and provider wiring stay in their owning folders.");
  lines.push("- Report any unsupported or skipped required feature explicitly instead of silently omitting it.");

  if (warnings.length > 0) {
    lines.push("");
    lines.push("## Warnings");
    lines.push("");
    for (const warning of warnings) {
      lines.push(`- ${warning}`);
    }
  }

  lines.push("");
  lines.push("## Codex Construction Step");
  lines.push("");
  lines.push("Poiesis.ia will write a Codex construction prompt from this plan and can run `codex exec` to create the app files in the selected output directory.");

  return `${lines.join("\n")}\n`;
}
