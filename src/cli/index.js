#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { join } from "node:path";
import {
  choices,
  dataSourceDescriptions,
  defaultDataSourceForBackend,
  defaultDeliveryForSource,
  defaultServerStateForDelivery,
  deliveryDescriptions,
  toneDescriptions
} from "../core/constants.js";
import { defaultOutputDir, runCodexGeneration, writeCodexPrompt, writeConstructionReport } from "../core/codex-generator.js";
import { createGenerationPlan } from "../core/plan.js";
import { validateProduct, validateScaffold } from "../core/validation.js";
import { fromYaml, toYaml } from "../core/yaml.js";

const argv = process.argv.slice(2);
const args = new Set(argv);

if (args.has("--self-test")) {
  await runSelfTest();
  process.exit(0);
}

if (args.has("--help") || args.has("-h")) {
  printHelp();
  process.exit(0);
}

try {
  await runInteractiveAgent();
} catch (error) {
  if (error?.code === "ABORT_ERR") {
    console.log("\nSession cancelled.");
    process.exit(130);
  }
  throw error;
}

async function runInteractiveAgent() {
  const rl = createInterface({ input, output });
  let readlineClosed = false;

  try {
    sayHeader();
    const productInput = await loadProductInput();
    if (productInput) {
      console.log(`Using product brief from ${productInput.path}`);
    }

    const scaffold = {};
    scaffold.mode = productInput ? "mvp" : await choose(rl, {
      label: "What do you want to create?",
      description: "scaffold creates the project spine; mvp creates a first-run product prototype.",
      options: choices.modes,
      defaultValue: "mvp"
    });

    scaffold.router = await choose(rl, {
      label: "Which Next.js router should be used?",
      description: "App Router is the modern default; Pages Router is available for older project patterns.",
      options: choices.routers,
      defaultValue: "app"
    });

    scaffold.packageManager = await choose(rl, {
      label: "Which package manager should the generated app use?",
      description: "Poiesis.ia defaults to yarn but keeps npm, pnpm, and bun available.",
      options: choices.packageManagers,
      defaultValue: "yarn"
    });

    scaffold.typescript = true;
    scaffold.tailwind = true;
    scaffold.designSystem = {
      theme: { preset: "poiesis-default", editable: true },
      tokens: true,
      strictTokenUsage: true,
      darkMode: true,
      responsiveTokens: true,
      allowArbitraryValues: false
    };

    scaffold.ui = {
      library: "shadcn",
      componentStructure: "atomic",
      localComponentLibrary: await confirm(rl, {
        label: "Generate a local component composition layer?",
        description: "This keeps shadcn primitives intact and adds atoms, molecules, and organisms.",
        defaultValue: scaffold.mode === "mvp"
      })
    };

    scaffold.testing = {
      unit: await choose(rl, {
        label: "Which unit test preset should be used?",
        description: "Both presets use React Testing Library for generated component tests.",
        options: choices.unitTests,
        defaultValue: "vitest"
      }),
      storybook: await confirm(rl, {
        label: "Enable Storybook?",
        description: "Stories are generated centrally for atoms, molecules, and organisms.",
        defaultValue: scaffold.mode === "mvp"
      }),
      storybookStories: ["atoms", "molecules", "organisms"]
    };

    scaffold.dataAccess = await collectDataAccess(rl, scaffold.mode);
    scaffold.auth = await collectAuth(rl, scaffold.mode);
    scaffold.verification = await collectVerification(rl, scaffold.testing.storybook);
    scaffold.schemas = { library: "zod" };

    const product = scaffold.mode === "mvp" ? productInput?.product ?? await collectProduct(rl) : {};
    const validation = validateAll(scaffold, product);

    if (validation.errors.length > 0) {
      console.log("\nValidation failed:");
      for (const error of validation.errors) console.log(`- ${error}`);
      console.log("\nNo files were written. Re-run the agent and adjust the answers above.");
      return;
    }

    const plan = createGenerationPlan({ scaffold, product, warnings: validation.warnings });

    console.log("\nPlan preview\n");
    console.log(plan);

    const shouldWrite = await confirm(rl, {
      label: "Write blueprint files and generation plan?",
      description: "This creates a timestamped folder under .poiesis/runs/.",
      defaultValue: true
    });

    if (!shouldWrite) {
      console.log("No files written. Session complete.");
      return;
    }

    const runDir = await writeRun({ scaffold, product, plan });
    console.log(`\nDone. Wrote Poiesis.ia run files to ${runDir}`);

    const outputDir = await text(rl, {
      label: "Where should the generated app be created?",
      description: "Codex will create files under this directory.",
      defaultValue: defaultOutputDir({ scaffold, product })
    });

    const { prompt, promptPath } = await writeCodexPrompt({ scaffold, product, plan, runDir, outputDir });
    console.log(`Wrote Codex construction prompt to ${promptPath}`);
    const constructionLogPath = join(runDir, "codex-construction.log");

    if (args.has("--plan-only")) {
      console.log("Plan-only mode enabled. Skipping Codex construction.");
      return;
    }

    const shouldConstruct = await confirm(rl, {
      label: "Start constructing the app with Codex now?",
      description: "This runs `codex exec` with the generated construction prompt.",
      defaultValue: true
    });

    if (!shouldConstruct) {
      console.log("Construction skipped. You can run the prompt manually later:");
      console.log(`codex exec - < ${promptPath}`);
      return;
    }

    rl.close();
    readlineClosed = true;

    const verboseCodex = args.has("--verbose-codex");
    const progress = verboseCodex ? null : startConstructionProgress({ logPath: constructionLogPath });
    if (verboseCodex) {
      console.log("\nStarting Codex construction in verbose mode...\n");
    }
    const startedAt = Date.now();
    try {
      await runCodexGeneration({
        prompt,
        logPath: constructionLogPath,
        streamOutput: verboseCodex
      });
      progress?.succeed("Codex construction finished.");
      const report = await writeConstructionReport({
        scaffold,
        product,
        runDir,
        outputDir,
        prompt,
        durationMs: Date.now() - startedAt,
        status: "completed",
        logPath: constructionLogPath
      });
      console.log(`\nConstruction complete. Generated app target: ${outputDir}`);
      console.log(`Construction report: ${report.reportPath}`);
      console.log(`Codex construction log: ${constructionLogPath}`);
      console.log(`Duration: ${report.duration}`);
      console.log(`Initial prompt estimate: ~${report.promptTokens.toLocaleString("en-US")} tokens`);
      console.log(`Actual Codex tokens: ${report.actualTokens === null ? "not reported" : report.actualTokens.toLocaleString("en-US")}`);
      console.log(`Generated files detected: ${report.output.exists ? report.output.fileCount : "output directory not found"}`);
    } catch (error) {
      progress?.fail("Codex construction failed.");
      const report = await writeConstructionReport({
        scaffold,
        product,
        runDir,
        outputDir,
        prompt,
        durationMs: Date.now() - startedAt,
        status: "failed",
        logPath: constructionLogPath,
        error
      });
      console.log("\nCodex construction did not complete.");
      console.log(error.message);
      console.log(`The construction prompt is still available at ${promptPath}.`);
      console.log(`Codex construction log: ${constructionLogPath}`);
      console.log(`Construction report: ${report.reportPath}`);
      process.exitCode = 1;
    }
  } finally {
    if (!readlineClosed) {
      rl.close();
    }
  }
}

function startConstructionProgress({ logPath }) {
  const phases = [
    "Preparing construction context",
    "Running Codex generation",
    "Writing application files",
    "Waiting for final report"
  ];
  const frames = ["-", "\\", "|", "/"];
  const startedAt = Date.now();
  let tick = 0;

  console.log("\nConstruction progress");
  console.log(`Raw Codex output is being saved to ${logPath}`);

  const render = () => {
    const phaseIndex = Math.min(Math.floor(tick / 10), phases.length - 1);
    const line = `${frames[tick % frames.length]} [${phaseIndex + 1}/${phases.length}] ${phases[phaseIndex]} (${formatElapsed(Date.now() - startedAt)})`;
    if (process.stdout.isTTY) {
      process.stdout.write(`\r${line}`);
    } else if (tick % 10 === 0) {
      console.log(line);
    }
    tick += 1;
  };

  const interval = setInterval(render, 1000);
  render();

  return {
    succeed(message) {
      clearInterval(interval);
      clearProgressLine();
      console.log(`[done] ${message}`);
    },
    fail(message) {
      clearInterval(interval);
      clearProgressLine();
      console.log(`[failed] ${message}`);
    }
  };
}

function clearProgressLine() {
  if (process.stdout.isTTY) {
    process.stdout.write("\r");
    process.stdout.clearLine?.(0);
  }
}

function formatElapsed(durationMs) {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

async function loadProductInput() {
  const productPath = optionValue("--product");
  const example = optionValue("--example");

  if (productPath && example) {
    throw new Error("Use either --product or --example, not both.");
  }

  const path = productPath ?? exampleProductPath(example);
  if (!path) return null;

  try {
    const source = await readFile(path, "utf8");
    return { path, product: fromYaml(source) };
  } catch (error) {
    throw new Error(`Could not read product blueprint at ${path}: ${error.message}`);
  }
}

function optionValue(name) {
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === name) {
      const next = argv[index + 1];
      if (!next || next.startsWith("--")) {
        throw new Error(`${name} requires a value.`);
      }
      return next;
    }
    if (value.startsWith(`${name}=`)) {
      return value.slice(name.length + 1);
    }
  }
  return undefined;
}

function exampleProductPath(example) {
  if (!example) return undefined;
  if (example.includes("/") || example.endsWith(".yml") || example.endsWith(".yaml")) {
    return example;
  }
  return join("blueprints", "examples", `product.${example}.yml`);
}

async function collectDataAccess(rl, mode) {
  const enabled = await confirm(rl, {
    label: "Enable data access?",
    description: "Data access creates typed contracts, adapters, fixtures, and a stable feature-facing client.",
    defaultValue: mode === "mvp"
  });

  if (!enabled) {
    return {
      enabled: false,
      backend: "none",
      source: "fixtures",
      adapter: "service-layer",
      delivery: "local-service",
      state: { server: "none", client: "react-local", url: true, forms: "react-hook-form" },
      generateFixtures: false
    };
  }

  const backend = await choose(rl, {
    label: "Where should the app's data surface live?",
    description: "none keeps the app backendless; next adds a thin Next surface; external prepares an HTTP service adapter.",
    options: choices.backends,
    defaultValue: mode === "mvp" ? "none" : "none"
  });

  const source = await choose(rl, {
    label: "Which data source should be used first?",
    description: describeOptions(dataSourceDescriptions),
    options: choices.dataSources,
    defaultValue: defaultDataSourceForBackend(backend)
  });

  const delivery = await choose(rl, {
    label: "How should data reach the UI?",
    description: describeOptions(deliveryDescriptions),
    options: choices.deliveries,
    defaultValue: defaultDeliveryForSource(source)
  });

  const serverDefault = defaultServerStateForDelivery(delivery);
  const server = await choose(rl, {
    label: "Which server-state layer should be used?",
    description: "tanstack-query is the default for async client data; swr is lighter for read-heavy screens; none is for local-service/server-loader.",
    options: choices.serverState,
    defaultValue: serverDefault
  });

  const client = await choose(rl, {
    label: "Which client-state approach should be used?",
    description: "react-local is the default. context is for low-frequency shared state. zustand is for complex client-only workflows.",
    options: choices.clientState,
    defaultValue: "react-local"
  });

  const url = await confirm(rl, {
    label: "Store filters/search/sort/pagination in the URL when screens need it?",
    description: "URL state keeps views shareable and reload-safe.",
    defaultValue: true
  });

  const forms = await choose(rl, {
    label: "Which form-state approach should be used?",
    description: "React Hook Form is the default for generated forms and pairs well with Zod.",
    options: choices.formState,
    defaultValue: "react-hook-form"
  });

  return {
    enabled: true,
    backend,
    source,
    adapter: "service-layer",
    delivery,
    state: { server, client, url, forms },
    env: source === "http-client" ? { serverBaseUrl: "APP_API_BASE_URL", publicBaseUrl: "NEXT_PUBLIC_API_BASE_URL" } : undefined,
    generateFixtures: true
  };
}

async function collectAuth(rl, mode) {
  const enabled = await confirm(rl, {
    label: "Enable auth?",
    description: "mocked auth works on first run; provider variants stay behind the auth feature boundary.",
    defaultValue: mode === "mvp"
  });

  if (!enabled) return { enabled: false, provider: "mocked" };

  const provider = await choose(rl, {
    label: "Which auth provider should be scaffolded?",
    description: "mocked is best for a frontend-only MVP. nextauth, clerk, and supabase prepare provider-specific flows.",
    options: choices.authProviders,
    defaultValue: "mocked"
  });

  return { enabled, provider };
}

async function collectVerification(rl, storybookEnabled) {
  const enabled = await confirm(rl, {
    label: "Run verification after generation when available?",
    description: "Poiesis.ia records the desired checks. After Codex construction, run the generated app's typecheck, tests, and Storybook build when available.",
    defaultValue: false
  });

  return {
    enabled,
    typecheck: true,
    unitTests: true,
    storybookBuild: Boolean(storybookEnabled && enabled)
  };
}

async function collectProduct(rl) {
  console.log("\nProduct brief\n");
  console.log("These answers let Poiesis.ia infer screens, schemas, fixtures, and copy.\n");

  const product = {
    product: {
      name: await text(rl, { label: "Product name", defaultValue: "Signal Board" }),
      summary: await text(rl, {
        label: "One-sentence product summary",
        defaultValue: "Analytics dashboard for monitoring product health."
      }),
      domain: await text(rl, { label: "Product domain", defaultValue: "dashboard" })
    },
    audience: {
      primary: await text(rl, { label: "Primary audience", defaultValue: "product teams" }),
      roles: await list(rl, { label: "User roles", defaultValue: ["product manager", "analyst"] })
    },
    goals: await list(rl, {
      label: "Product goals",
      defaultValue: ["Monitor important metrics", "Compare trends", "Inspect recent events"]
    }),
    requiredFeatures: await list(rl, {
      label: "Required product features",
      defaultValue: ["Dashboard overview", "Filter and compare records", "Detail view for a selected record"]
    }),
    coreFlows: await list(rl, {
      label: "Core user flows",
      defaultValue: ["Open dashboard", "Filter metrics", "Inspect a metric detail"]
    }),
    entities: await list(rl, {
      label: "Domain entities",
      defaultValue: ["metric", "event", "report"]
    }),
    screens: await optionalList(rl, {
      label: "Explicit screens to generate",
      description: "Optional. Leave blank to infer screens from features, flows, and entities."
    }),
    design: {
      direction: await text(rl, {
        label: "Product design direction",
        description: "Describe the domain-specific visual feel. Keep it concise; tokens and components will carry the design.",
        defaultValue: "Polished, domain-specific application UI with a distinctive but restrained visual identity."
      })
    }
  };

  const preset = await choose(rl, {
    label: "Copy tone preset",
    description: describeOptions(toneDescriptions),
    options: choices.tonePresets,
    defaultValue: "professional"
  });
  const custom = await text(rl, {
    label: "Optional tone guidance",
    description: "This refines copy only; it must not change architecture, providers, or scope.",
    defaultValue: ""
  });
  product.tone = custom ? { preset, custom } : { preset };

  return product;
}

async function choose(rl, { label, description, options, defaultValue }) {
  while (true) {
    console.log(`\n${label}`);
    if (description) console.log(description);
    options.forEach((option, index) => {
      const marker = option === defaultValue ? " (default)" : "";
      console.log(`  ${index + 1}. ${option}${marker}`);
    });

    const answer = (await rl.question("> ")).trim();
    if (!answer) return defaultValue;

    const index = Number(answer);
    if (Number.isInteger(index) && index >= 1 && index <= options.length) {
      return options[index - 1];
    }

    const match = options.find((option) => option.toLowerCase() === answer.toLowerCase());
    if (match) return match;

    console.log(`Please choose one of: ${options.join(", ")}.`);
  }
}

async function confirm(rl, { label, description, defaultValue }) {
  const suffix = defaultValue ? "Y/n" : "y/N";
  while (true) {
    console.log(`\n${label}`);
    if (description) console.log(description);
    const answer = (await rl.question(`${suffix} > `)).trim().toLowerCase();
    if (!answer) return defaultValue;
    if (["y", "yes"].includes(answer)) return true;
    if (["n", "no"].includes(answer)) return false;
    console.log("Please answer yes or no.");
  }
}

async function text(rl, { label, description, defaultValue = "" }) {
  console.log(`\n${label}`);
  if (description) console.log(description);
  const suffix = defaultValue ? ` (${defaultValue})` : "";
  const answer = await rl.question(`${suffix} > `);
  return answer.trim() || defaultValue;
}

async function list(rl, { label, defaultValue }) {
  const defaultText = defaultValue.join(", ");
  const answer = await text(rl, {
    label,
    description: "Use comma-separated values.",
    defaultValue: defaultText
  });
  return answer
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

async function optionalList(rl, { label, description, defaultValue = [] }) {
  console.log(`\n${label}`);
  if (description) console.log(description);
  const suffix = defaultValue.length > 0 ? ` (${defaultValue.join(", ")})` : "";
  const answer = (await rl.question(`${suffix} > `)).trim();
  const value = answer || defaultValue.join(", ");
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function validateAll(scaffold, product) {
  const scaffoldResult = validateScaffold(scaffold);
  const productResult = validateProduct(product, scaffold.mode);
  return {
    errors: [...scaffoldResult.errors, ...productResult.errors],
    warnings: [...scaffoldResult.warnings, ...productResult.warnings]
  };
}

async function writeRun({ scaffold, product, plan }) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const runDir = join(".poiesis", "runs", stamp);
  await mkdir(runDir, { recursive: true });
  await writeFile(join(runDir, "scaffold.yml"), `${toYaml(scaffold)}\n`, "utf8");
  if (scaffold.mode === "mvp") {
    await writeFile(join(runDir, "product.yml"), `${toYaml(product)}\n`, "utf8");
  }
  await writeFile(join(runDir, "generation-plan.md"), plan, "utf8");
  return runDir;
}

function describeOptions(map) {
  return Object.entries(map)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

function sayHeader() {
  console.log("");
  console.log("Poiesis.ia");
  console.log("Interactive product-architect agent for Next.js app scaffolds.");
  console.log("Answer with a number, an exact option, or press Enter for the default.");
}

function printHelp() {
  console.log(`
Poiesis.ia

Usage:
  npm start
  npm start -- --plan-only
  npm start -- --product blueprints/examples/product.travel-agency.yml
  npm start -- --example travel-agency

Options:
  --product <path>   Load an MVP product blueprint from a YAML file.
  --example <name>   Load blueprints/examples/product.<name>.yml.
                     Example: --example travel-agency loads product.travel-agency.yml.
  --plan-only        Write run files and construction prompt without running Codex.
  --verbose-codex    Stream raw Codex construction output to the terminal.
  --self-test        Run the CLI smoke check.
  --help             Show this help.
`);
}

async function runSelfTest() {
  const scaffold = {
    mode: "mvp",
    router: "app",
    packageManager: "yarn",
    typescript: true,
    tailwind: true,
    designSystem: {
      theme: { preset: "poiesis-default", editable: true },
      tokens: true,
      strictTokenUsage: true,
      darkMode: true,
      responsiveTokens: true,
      allowArbitraryValues: false
    },
    ui: { library: "shadcn", componentStructure: "atomic", localComponentLibrary: true },
    testing: { unit: "vitest", storybook: true, storybookStories: ["atoms", "molecules", "organisms"] },
    dataAccess: {
      enabled: true,
      backend: "none",
      source: "fixtures",
      adapter: "service-layer",
      delivery: "local-service",
      state: { server: "none", client: "react-local", url: true, forms: "react-hook-form" },
      generateFixtures: true
    },
    auth: { enabled: true, provider: "mocked" },
    verification: { enabled: false, typecheck: true, unitTests: true, storybookBuild: false },
    schemas: { library: "zod" }
  };
  const product = {
    product: { name: "Signal Board", summary: "Analytics dashboard for monitoring product health.", domain: "dashboard" },
    audience: { primary: "product teams", roles: ["product manager", "analyst"] },
    goals: ["Monitor important metrics"],
    requiredFeatures: ["Dashboard overview", "Metric filter controls", "Metric detail drilldown"],
    coreFlows: ["Open dashboard"],
    entities: ["metric", "event"],
    screens: ["Dashboard", "Metric detail"],
    design: { direction: "Analytical dashboard UI with dense comparison surfaces and clear status hierarchy." },
    tone: { preset: "analytical" }
  };
  const validation = validateAll(scaffold, product);
  if (validation.errors.length > 0) {
    throw new Error(validation.errors.join("\n"));
  }
  const plan = createGenerationPlan({ scaffold, product, warnings: validation.warnings });
  if (!plan.includes("Poiesis.ia Generation Plan")) {
    throw new Error("Self-test failed to create a generation plan.");
  }
  const travelBlueprint = fromYaml(await readFile(join("blueprints", "examples", "product.travel-agency.yml"), "utf8"));
  const travelValidation = validateProduct(travelBlueprint, "mvp");
  if (travelValidation.errors.length > 0) {
    throw new Error(travelValidation.errors.join("\n"));
  }
  console.log("Self-test passed.");
}
