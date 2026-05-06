import { access, mkdir, writeFile } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import { spawn } from "node:child_process";
import { join, relative } from "node:path";
import { inferArchetype, selectRecipes } from "./plan.js";

export function defaultOutputDir({ scaffold, product }) {
  const name = scaffold.mode === "mvp" ? product.product?.name : "poiesis-app";
  return join("generated", slugify(name || "poiesis-app"));
}

export function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "poiesis-app";
}

export async function writeCodexPrompt({ scaffold, product, plan, runDir, outputDir }) {
  const prompt = createCodexPrompt({ scaffold, product, plan, runDir, outputDir });
  const promptPath = join(runDir, "codex-generation-prompt.md");
  await writeFile(promptPath, prompt, "utf8");
  return { prompt, promptPath };
}

export async function runCodexGeneration({ prompt, cwd = process.cwd() }) {
  await ensureCodexAvailable();

  return new Promise((resolve, reject) => {
    const child = spawn("codex", ["exec", "-"], {
      cwd,
      stdio: ["pipe", "inherit", "inherit"],
      env: process.env
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`Codex generation exited with code ${code}.`));
    });
    child.stdin.write(prompt);
    child.stdin.end();
  });
}

async function ensureCodexAvailable() {
  const pathParts = (process.env.PATH || "").split(":");
  for (const pathPart of pathParts) {
    const candidate = join(pathPart, "codex");
    try {
      await access(candidate, fsConstants.X_OK);
      return;
    } catch {
      // Keep looking.
    }
  }
  throw new Error("Could not find `codex` in PATH.");
}

function createCodexPrompt({ scaffold, product, plan, runDir, outputDir }) {
  const recipes = selectRecipes(scaffold);
  const archetype = scaffold.mode === "mvp" ? inferArchetype(product) : "none";
  const productBlock = scaffold.mode === "mvp"
    ? [
        `Product name: ${product.product.name}`,
        `Product summary: ${product.product.summary}`,
        `Product domain: ${product.product.domain}`,
        `Audience: ${product.audience.primary}`,
        `Roles: ${product.audience.roles.join(", ")}`,
        `Goals: ${product.goals.join("; ")}`,
        `Core flows: ${product.coreFlows.join("; ")}`,
        `Entities: ${product.entities.join(", ")}`,
        `Tone: ${product.tone.preset}${product.tone.custom ? ` (${product.tone.custom})` : ""}`
      ].join("\n")
    : "No product brief; generate a scaffold-only app.";

  return `# Poiesis.ia Codex Construction Prompt

You are Codex acting as the construction engine for Poiesis.ia.

Build a new Next.js application in:

\`\`\`txt
${outputDir}
\`\`\`

Use this run context:

- Run directory: \`${runDir}\`
- Scaffold blueprint: \`${join(runDir, "scaffold.yml")}\`
- Product brief: \`${scaffold.mode === "mvp" ? join(runDir, "product.yml") : "none"}\`
- Generation plan: \`${join(runDir, "generation-plan.md")}\`

Read the repository docs before generating:

- \`docs/architecture.md\`
- \`docs/guardrails.md\`
- \`docs/generated-app-structure.md\`
- \`docs/component-guidelines.md\`
- \`docs/design-system-rules.md\`
- \`docs/data-access-rules.md\`
- \`docs/data-flow-rules.md\`
- \`docs/storybook-rules.md\`
- \`docs/testing-rules.md\`
- \`docs/recipe-authoring.md\`

## Validated Summary

- Mode: \`${scaffold.mode}\`
- Router: \`${scaffold.router}\`
- Package manager: \`${scaffold.packageManager}\`
- Unit tests: \`${scaffold.testing.unit}\`
- Storybook: \`${scaffold.testing.storybook ? "enabled" : "disabled"}\`
- Auth: \`${scaffold.auth.enabled ? scaffold.auth.provider : "disabled"}\`
- Data access: \`${scaffold.dataAccess.enabled ? `${scaffold.dataAccess.backend}/${scaffold.dataAccess.source}/${scaffold.dataAccess.delivery}` : "disabled"}\`
- Server state: \`${scaffold.dataAccess.state.server}\`
- Client state: \`${scaffold.dataAccess.state.client}\`
- Archetype: \`${archetype}\`

## Product Context

${productBlock}

## Selected Recipes

${recipes.map((recipe) => `- \`${recipe}\``).join("\n")}

## Construction Rules

- Create files under \`${outputDir}\` only.
- Do not modify this Poiesis.ia repository except the requested output app directory.
- Start from the shared base: \`base-next\`, \`tailwind\`, \`shadcn\`, \`schemas-zod\`, and \`readme\`.
- Use Next.js, TypeScript, Tailwind CSS, shadcn-compatible primitives, and Zod.
- Keep shadcn primitive names intact.
- Use atomic folders: \`src/components/atoms\`, \`src/components/molecules\`, \`src/components/organisms\`.
- Use \`src/data\` for data contracts, adapters, fixtures, and client entrypoint when data access is enabled.
- Keep data access behind a service-layer adapter.
- Generate a mocked auth feature only when auth is enabled and provider is \`mocked\`.
- Generate Storybook stories only for atoms, molecules, and organisms when Storybook is enabled.
- Generate unit test setup for the selected testing preset.
- Write a generated app README with setup, architecture notes, selected recipes, and next commands.
- Do not install dependencies. Write package scripts and print install/run commands in the final response.

## Existing Plan

${indent(plan)}

Now construct the app files.
`;
}

function indent(value) {
  return value
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

export async function ensureRunDir(runDir) {
  await mkdir(runDir, { recursive: true });
}

export function relativePath(path) {
  return relative(process.cwd(), path) || ".";
}
