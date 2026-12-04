import "server-only";

import { AdminHttpGateway } from "@/modules/admin/adapters/http/gateway";
import { CatalogHttpGateway } from "@/modules/catalog/adapters/http/gateway";
import { ClinicHttpGateway } from "@/modules/clinic/adapters/http/gateway";
import { PlanHttpGateway } from "@/modules/plan/adapters/http/gateway";
import { SubscriptionHttpGateway } from "@/modules/subscription/adapters/http/gateway";
import { loadConfig, type Config } from "@/platform/config/env";
import { BackendClient } from "@/platform/http/client";
import type { BackendGateway } from "@/platform/http/types";
import { createLogger, type Logger } from "@/platform/logger/logger";

/**
 * Composition root. Only `src/app` imports this package.
 * Use-cases receive ports; they never construct fetch or cookies.
 */
export type AppRuntime = {
  config: Config;
  backend: BackendGateway;
  clinic: ClinicHttpGateway;
  catalog: CatalogHttpGateway;
  plan: PlanHttpGateway;
  subscription: SubscriptionHttpGateway;
  admin: AdminHttpGateway;
  log: Logger;
};

let runtime: AppRuntime | undefined;

export function getRuntime(): AppRuntime {
  if (runtime) return runtime;
  const config = loadConfig();
  const backend = new BackendClient(config);
  runtime = {
    config,
    backend,
    clinic: new ClinicHttpGateway(backend),
    catalog: new CatalogHttpGateway(backend),
    plan: new PlanHttpGateway(backend),
    subscription: new SubscriptionHttpGateway(backend),
    admin: new AdminHttpGateway(backend),
    log: createLogger(config.app.name),
  };
  return runtime;
}
