export const choices = {
  modes: ["scaffold", "mvp"],
  routers: ["app", "pages"],
  packageManagers: ["yarn", "npm", "pnpm", "bun"],
  unitTests: ["vitest", "jest"],
  authProviders: ["mocked", "nextauth", "clerk", "supabase"],
  backends: ["none", "next", "external"],
  dataSources: ["fixtures", "next-handlers", "msw", "http-client"],
  deliveries: ["local-service", "server-loader", "client-query", "hybrid"],
  serverState: ["none", "tanstack-query", "swr"],
  clientState: ["react-local", "context", "zustand"],
  formState: ["react-hook-form", "native"],
  tonePresets: [
    "professional",
    "friendly",
    "bold",
    "calm",
    "analytical",
    "premium",
    "playful",
    "developer-first"
  ]
};

export const toneDescriptions = {
  professional: "clear, neutral, work-focused",
  friendly: "warm and approachable",
  bold: "confident and high-energy",
  calm: "quiet and reassuring",
  analytical: "precise and data-oriented",
  premium: "refined and polished",
  playful: "casual and expressive",
  "developer-first": "technical and direct"
};

export const dataSourceDescriptions = {
  fixtures: "deterministic local data through typed services",
  "next-handlers": "thin Next route/API surface backed by fixtures",
  msw: "browser/test/Storybook request interception",
  "http-client": "typed external HTTP adapter with Zod validation"
};

export const deliveryDescriptions = {
  "local-service": "feature code calls local typed services",
  "server-loader": "server route/page code loads data before render",
  "client-query": "client query layer owns loading, refresh, and cache",
  hybrid: "server initial data plus client refresh and mutations"
};

export function defaultDataSourceForBackend(backend) {
  if (backend === "next") return "next-handlers";
  if (backend === "external") return "http-client";
  return "fixtures";
}

export function defaultDeliveryForSource(source) {
  if (source === "next-handlers") return "server-loader";
  if (source === "msw" || source === "http-client") return "client-query";
  return "local-service";
}

export function defaultServerStateForDelivery(delivery) {
  if (delivery === "client-query" || delivery === "hybrid") return "tanstack-query";
  return "none";
}

