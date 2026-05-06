import { access, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { constants as fsConstants, createWriteStream } from "node:fs";
import { spawn } from "node:child_process";
import { join, relative } from "node:path";
import { inferArchetype, selectRecipes } from "./plan.js";
import { toYaml } from "./yaml.js";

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

export async function runCodexGeneration({ prompt, cwd = process.cwd(), logPath, streamOutput = false }) {
  await ensureCodexAvailable();

  return new Promise((resolve, reject) => {
    const logStream = logPath ? createWriteStream(logPath, { flags: "a" }) : null;
    let settled = false;
    const child = spawn("codex", ["exec", "-"], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"],
      env: process.env
    });

    if (logStream) {
      logStream.write(`# Poiesis.ia Codex construction log\n`);
      logStream.write(`# Started at ${new Date().toISOString()}\n\n`);
    }

    child.stdout?.on("data", (chunk) => {
      logStream?.write(chunk);
      if (streamOutput) process.stdout.write(chunk);
    });
    child.stderr?.on("data", (chunk) => {
      logStream?.write(chunk);
      if (streamOutput) process.stderr.write(chunk);
    });

    child.on("error", (error) => {
      finishOnce(() => {
        finishLog(logStream, `\n# Failed to start Codex: ${error.message}\n`, () => reject(error));
      });
    });
    child.on("close", (code) => {
      finishOnce(() => {
        finishLog(logStream, `\n# Finished at ${new Date().toISOString()} with exit code ${code}.\n`, () => {
          if (code === 0) {
            resolve();
            return;
          }
          reject(new Error(`Codex generation exited with code ${code}.`));
        });
      });
    });
    child.stdin.write(prompt);
    child.stdin.end();

    function finishOnce(callback) {
      if (settled) return;
      settled = true;
      callback();
    }
  });
}

function finishLog(logStream, finalLine, callback) {
  if (!logStream) {
    callback();
    return;
  }
  logStream.write(finalLine);
  logStream.end(callback);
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
    ? `${[
        `Product name: ${product.product.name}`,
        `Product summary: ${product.product.summary}`,
        `Product domain: ${product.product.domain ?? "unspecified"}`,
        `Audience: ${product.audience.primary}`,
        `Roles: ${(product.audience.roles ?? []).join(", ") || "unspecified"}`,
        `Goals: ${product.goals.join("; ")}`,
        `Required features: ${(product.requiredFeatures ?? []).join("; ")}`,
        `Core flows: ${product.coreFlows.join("; ")}`,
        `Entities: ${product.entities.join(", ")}`,
        `Explicit screens: ${Array.isArray(product.screens) && product.screens.length > 0 ? product.screens.join(", ") : "infer from required features, flows, and entities"}`,
        `Design direction: ${product.design?.direction ?? "derive a domain-specific visual direction from product context"}`,
        `Tone: ${product.tone?.preset ?? "professional"}${product.tone?.custom ? ` (${product.tone.custom})` : ""}`
      ].join("\n")}${formatAdditionalProductContext(product)}`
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

Read the repository docs before generating. Extract the constraints you need; do not restate or paste the docs in your response:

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

## Product And Feature Contract

- Treat every required feature, core flow, explicit screen, and declared entity as an acceptance criterion.
- Before writing files, make a concise internal checklist that maps each required feature to routes, components, data contracts, fixtures, tests, and docs when applicable.
- Implement 100% of the required features. If a required feature conflicts with validated stack choices, say so explicitly in the final response instead of silently omitting it.
- Do not replace product-specific workflows with generic dashboards, generic cards, or placeholder-only pages.
- Keep domains and responsibilities separate: product workflows live in \`src/features\`, reusable UI in \`src/components\`, data contracts/adapters/fixtures in \`src/data\`, schemas in \`src/schemas\`, and provider wiring only where the selected stack requires it.
- Use product vocabulary in routes, navigation, component names, fixtures, empty states, and README notes.

## Design Contract

- Act as both product designer and software engineer.
- Create a coherent product-specific visual direction from the product domain, audience, tone, and design direction.
- Use the token system for brand expression; add semantic tokens or named variants when the product needs a distinct identity.
- Keep layouts polished, responsive, accessible, and useful on first run.
- Avoid one-note palettes, generic SaaS filler, decorative-only surfaces, and domain-mismatched UI patterns.

## Efficiency Contract

- Be token-conscious: inspect only the files needed, avoid repeating large context, and keep progress/final reporting concise.
- Prefer focused, complete implementation over exploratory rewrites.
- Do not add unrelated features or dependencies.

## Final Response Contract

Return a short report with:

- generated app path and status
- elapsed time if available from your runtime context
- required features implemented and any skipped item
- verification run status
- estimated or reported token usage when available
- next commands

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

function formatAdditionalProductContext(product) {
  const summarizedKeys = new Set([
    "product",
    "audience",
    "goals",
    "requiredFeatures",
    "coreFlows",
    "entities",
    "screens",
    "design",
    "tone"
  ]);
  const extraEntries = Object.entries(product).filter(([key]) => !summarizedKeys.has(key));
  if (extraEntries.length === 0) return "";
  return `\n\nAdditional product detail:\n\`\`\`yaml\n${toYaml(Object.fromEntries(extraEntries))}\n\`\`\``;
}

export async function ensureRunDir(runDir) {
  await mkdir(runDir, { recursive: true });
}

export function relativePath(path) {
  return relative(process.cwd(), path) || ".";
}

export function estimateTokenCount(value) {
  return Math.ceil(String(value).length / 4);
}

export async function writeConstructionReport({
  scaffold,
  product,
  runDir,
  outputDir,
  prompt,
  durationMs,
  status,
  logPath,
  error
}) {
  const output = await summarizeGeneratedOutput(outputDir);
  const promptTokens = estimateTokenCount(prompt);
  const actualTokens = await readCodexTokenUsage(logPath);
  const duration = formatDuration(durationMs);
  const recipes = selectRecipes(scaffold);
  const reportPath = join(runDir, "construction-report.md");
  const productName = scaffold.mode === "mvp" ? product.product.name : "Scaffold";
  const commands = packageCommands(scaffold.packageManager, outputDir);
  const requiredFeatures = scaffold.mode === "mvp" ? product.requiredFeatures ?? [] : [];
  const explicitScreens = scaffold.mode === "mvp" ? product.screens ?? [] : [];

  const lines = [
    "# Poiesis.ia Construction Report",
    "",
    "## Summary",
    "",
    `- Status: ${status}`,
    `- App: ${productName}`,
    `- Mode: ${scaffold.mode}`,
    `- Output directory: \`${outputDir}\``,
    `- Duration: ${duration}`,
    `- Initial prompt estimate: ~${promptTokens.toLocaleString("en-US")} tokens (${prompt.length.toLocaleString("en-US")} chars)`,
    `- Actual Codex token usage: ${actualTokens === null ? "not reported" : actualTokens.toLocaleString("en-US")}`,
    `- Raw Codex log: ${logPath ? `\`${logPath}\`` : "not captured"}`,
    `- Generated files detected: ${output.exists ? output.fileCount : "output directory not found"}`,
    `- Generated directories detected: ${output.exists ? output.directoryCount : "output directory not found"}`
  ];

  if (error) {
    lines.push(`- Error: ${error.message}`);
  }

  lines.push("");
  lines.push("## Implemented Blueprint");
  lines.push("");
  lines.push(`- Router: ${scaffold.router}`);
  lines.push(`- Package manager: ${scaffold.packageManager}`);
  lines.push(`- UI stack: ${scaffold.ui.library}, ${scaffold.ui.componentStructure}, token-backed Tailwind`);
  lines.push(`- Tests: ${scaffold.testing.unit}`);
  lines.push(`- Storybook: ${scaffold.testing.storybook ? "enabled" : "disabled"}`);
  lines.push(`- Auth: ${scaffold.auth.enabled ? scaffold.auth.provider : "disabled"}`);
  lines.push(`- Data access: ${scaffold.dataAccess.enabled ? `${scaffold.dataAccess.backend}/${scaffold.dataAccess.source}/${scaffold.dataAccess.delivery}` : "disabled"}`);
  lines.push(`- Recipes: ${recipes.join(", ")}`);

  if (requiredFeatures.length > 0) {
    lines.push("");
    lines.push("## Required Feature Checklist");
    lines.push("");
    for (const feature of requiredFeatures) {
      lines.push(`- ${feature}`);
    }
  }

  if (explicitScreens.length > 0) {
    lines.push("");
    lines.push("## Explicit Screens");
    lines.push("");
    for (const screen of explicitScreens) {
      lines.push(`- ${screen}`);
    }
  }

  lines.push("");
  lines.push("## Next Commands");
  lines.push("");
  lines.push("```bash");
  lines.push(commands.install);
  lines.push(commands.dev);
  lines.push("```");

  const report = `${lines.join("\n")}\n`;
  await writeFile(reportPath, report, "utf8");

  return {
    reportPath,
    status,
    duration,
    promptTokens,
    actualTokens,
    output
  };
}

async function readCodexTokenUsage(logPath) {
  if (!logPath) return null;
  try {
    const source = await readFile(logPath, "utf8");
    return parseCodexTokenUsage(source);
  } catch {
    return null;
  }
}

export function parseCodexTokenUsage(source) {
  const clean = String(source).replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, "");
  const matches = [...clean.matchAll(/tokens used\s*([\d,]+)/gi)];
  if (matches.length > 0) {
    const value = matches.at(-1)?.[1]?.replace(/,/g, "");
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const jsonMatches = [...clean.matchAll(/"total_tokens"\s*:\s*(\d+)/gi)];
  if (jsonMatches.length > 0) {
    const parsed = Number(jsonMatches.at(-1)?.[1]);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

async function summarizeGeneratedOutput(outputDir) {
  try {
    await access(outputDir, fsConstants.F_OK);
  } catch {
    return { exists: false, fileCount: 0, directoryCount: 0 };
  }

  const ignoredDirectories = new Set([".git", ".next", "coverage", "dist", "node_modules", "storybook-static"]);
  let fileCount = 0;
  let directoryCount = 0;

  async function walk(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (ignoredDirectories.has(entry.name)) continue;
        directoryCount += 1;
        await walk(join(directory, entry.name));
        continue;
      }
      if (entry.isFile()) {
        fileCount += 1;
      }
    }
  }

  await walk(outputDir);
  return { exists: true, fileCount, directoryCount };
}

function formatDuration(durationMs) {
  if (!Number.isFinite(durationMs)) return "unknown";
  if (durationMs < 1000) return `${durationMs}ms`;
  const totalSeconds = Math.round(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

function packageCommands(packageManager, outputDir) {
  const prefix = `cd ${outputDir}`;
  if (packageManager === "npm") {
    return { install: `${prefix} && npm install`, dev: "npm run dev" };
  }
  if (packageManager === "pnpm") {
    return { install: `${prefix} && pnpm install`, dev: "pnpm dev" };
  }
  if (packageManager === "bun") {
    return { install: `${prefix} && bun install`, dev: "bun dev" };
  }
  return { install: `${prefix} && yarn install`, dev: "yarn dev" };
}
