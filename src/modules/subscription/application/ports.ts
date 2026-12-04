import type { PlanCatalogItem, Subscription } from "../domain/subscription";

export interface SubscriptionReader {
  getCurrent(accessToken?: string): Promise<Subscription | null>;
  listPlans(accessToken?: string): Promise<PlanCatalogItem[]>;
}

export interface SubscriptionWriter {
  changeTier(planId: string, accessToken?: string): Promise<Subscription>;
  purchaseAddon(packId: string, accessToken?: string): Promise<Subscription>;
}
