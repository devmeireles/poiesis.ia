import { choices } from "./constants.js";

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim().length > 0;
}

function requireChoice(errors, label, value, allowed) {
  if (!allowed.includes(value)) {
    errors.push(`${label} must be one of: ${allowed.join(", ")}.`);
  }
}

export function validateScaffold(scaffold) {
  const errors = [];
  const warnings = [];

  requireChoice(errors, "mode", scaffold.mode, choices.modes);
  requireChoice(errors, "router", scaffold.router, choices.routers);
  requireChoice(errors, "packageManager", scaffold.packageManager, choices.packageManagers);

  if (scaffold.typescript !== true) {
    errors.push("typescript must be true.");
  }
  if (scaffold.tailwind !== true) {
    errors.push("tailwind must be true.");
  }
  if (scaffold.ui?.library !== "shadcn") {
    errors.push("ui.library must be shadcn.");
  }
  if (scaffold.ui?.componentStructure !== "atomic") {
    errors.push("ui.componentStructure must be atomic.");
  }
  if (scaffold.schemas?.library !== "zod") {
    errors.push("schemas.library must be zod.");
  }

  requireChoice(errors, "testing.unit", scaffold.testing?.unit, choices.unitTests);

  if (scaffold.auth?.enabled) {
    requireChoice(errors, "auth.provider", scaffold.auth.provider, choices.authProviders);
  }

  if (scaffold.dataAccess?.enabled) {
    const data = scaffold.dataAccess;
    requireChoice(errors, "dataAccess.backend", data.backend, choices.backends);
    requireChoice(errors, "dataAccess.source", data.source, choices.dataSources);
    requireChoice(errors, "dataAccess.delivery", data.delivery, choices.deliveries);
    requireChoice(errors, "dataAccess.state.server", data.state?.server, choices.serverState);
    requireChoice(errors, "dataAccess.state.client", data.state?.client, choices.clientState);
    requireChoice(errors, "dataAccess.state.forms", data.state?.forms, choices.formState);

    if (data.source === "next-handlers" && data.backend !== "next") {
      errors.push("dataAccess.source next-handlers requires dataAccess.backend next.");
    }
    if (data.source === "http-client" && data.backend !== "external") {
      errors.push("dataAccess.source http-client requires dataAccess.backend external.");
    }
    if (data.source === "msw" && data.delivery === "local-service") {
      errors.push("dataAccess.source msw requires delivery client-query or hybrid.");
    }
    if (data.source === "next-handlers" && data.delivery === "local-service") {
      errors.push("dataAccess.source next-handlers should not use delivery local-service.");
    }
    if ((data.delivery === "client-query" || data.delivery === "hybrid") && data.state?.server === "none") {
      errors.push("client-query and hybrid delivery require tanstack-query or swr server state.");
    }
    if (data.state?.client === "context") {
      warnings.push("Use context only for low-frequency shared state, not fetched-data caching.");
    }
    if (data.state?.client === "zustand") {
      warnings.push("Use zustand only for complex client-only workflows, not ordinary server data.");
    }
  }

  if (scaffold.testing?.storybook && scaffold.verification?.storybookBuild !== true) {
    warnings.push("Storybook is enabled but verification.storybookBuild is not enabled.");
  }

  return { errors, warnings };
}

export function validateProduct(product, mode) {
  const errors = [];
  const warnings = [];

  if (mode !== "mvp") {
    return { errors, warnings };
  }

  if (!hasValue(product.product?.name)) errors.push("product.name is required for MVP mode.");
  if (!hasValue(product.product?.summary)) errors.push("product.summary is required for MVP mode.");
  if (!hasValue(product.audience?.primary)) errors.push("audience.primary is required for MVP mode.");
  if (!Array.isArray(product.goals) || product.goals.length === 0) {
    errors.push("goals must include at least one product goal.");
  }
  if (!Array.isArray(product.coreFlows) || product.coreFlows.length === 0) {
    errors.push("coreFlows must include at least one user flow.");
  }
  if (!Array.isArray(product.entities) || product.entities.length === 0) {
    errors.push("entities must include at least one domain object.");
  }
  if (product.tone?.preset) {
    requireChoice(errors, "tone.preset", product.tone.preset, choices.tonePresets);
  }

  return { errors, warnings };
}

