import type { BackendGateway } from "@/platform/http/types";

import type { SubscriptionReader, SubscriptionWriter } from "../../application/ports";
import {
  Tier,
  type BillingInterval,
  type CreditAddonPack,
  type PlanCatalogItem,
  type Subscription,
  type SubscriptionStatus,
} from "../../domain/subscription";

type RawAddonPack = {
  id: string;
  label?: string;
  description?: string;
  credits?: number;
  price_cents?: number;
  currency?: string;
  popular?: boolean;
  sort_order?: number;
  is_active?: boolean;
};

type RawPlan = {
  id: string;
  tier: string;
  name?: string;
  description?: string;
  billing_interval?: string;
  price_cents?: number;
  currency?: string;
  plan_quota?: number;
  web_presentation_quota?: number;
  has_3d_viz?: boolean;
  has_patient_portal?: boolean;
  has_telemetry?: boolean;
  has_digital_signature?: boolean;
  has_onboarding_session?: boolean;
  features?: string[];
  is_active?: boolean;
};

type RawSubscription = {
  plan_id: string;
  tier: string;
  status: string;
  billing_interval?: string;
  current_period_end: string;
  days_remaining?: number;
  cancel_at_period_end?: boolean;
  plans_created_count?: number;
  web_presentations_created_count?: number;
  plan_quota?: number;
  base_plan_quota?: number;
  bonus_plan_quota?: number;
  quota_remaining?: number;
  web_presentation_quota?: number;
  web_quota_remaining?: number;
  usage_period_end?: string;
  usage_days_remaining?: number;
  plan?: RawPlan;
};

const STATUSES: readonly SubscriptionStatus[] = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "paused",
];

function toTier(raw: string): Tier {
  return raw === Tier.ULTIMATE || raw === Tier.ENTERPRISE ? raw : Tier.CLASSIC;
}

function toInterval(raw?: string): BillingInterval {
  return raw === "year" ? "year" : "month";
}

function toStatus(raw: string): SubscriptionStatus {
  return (STATUSES as readonly string[]).includes(raw) ? (raw as SubscriptionStatus) : "active";
}

function toPlan(raw: RawPlan): PlanCatalogItem {
  return {
    id: raw.id,
    tier: toTier(raw.tier),
    name: raw.name ?? raw.id,
    description: raw.description ?? "",
    interval: toInterval(raw.billing_interval),
    priceMinor: raw.price_cents ?? 0,
    currency: raw.currency ?? "USD",
    quota: raw.plan_quota ?? -1,
    webQuota: raw.web_presentation_quota ?? 0,
    has3dViz: Boolean(raw.has_3d_viz),
    hasPatientPortal: Boolean(raw.has_patient_portal),
    hasTelemetry: Boolean(raw.has_telemetry),
    hasDigitalSignature: Boolean(raw.has_digital_signature),
    hasOnboardingSession: Boolean(raw.has_onboarding_session),
    features: Array.isArray(raw.features)
      ? raw.features.filter((f): f is string => typeof f === "string" && f.trim().length > 0)
      : [],
    isActive: raw.is_active ?? true,
  };
}

function toSubscription(raw: RawSubscription): Subscription {
  return {
    planId: raw.plan_id,
    planName: raw.plan?.name,
    tier: toTier(raw.tier),
    status: toStatus(raw.status),
    interval: toInterval(raw.billing_interval),
    periodEnd: raw.current_period_end,
    daysRemaining: raw.days_remaining ?? 0,
    cancelAtPeriodEnd: Boolean(raw.cancel_at_period_end),
    plansUsed: raw.plans_created_count ?? 0,
    quota: raw.plan_quota ?? -1,
    baseQuota: raw.base_plan_quota ?? raw.plan?.plan_quota,
    bonusQuota: raw.bonus_plan_quota ?? 0,
    remaining: raw.quota_remaining ?? -1,
    webUsed: raw.web_presentations_created_count ?? 0,
    webQuota: raw.web_presentation_quota ?? raw.plan?.web_presentation_quota ?? 0,
    webRemaining: raw.web_quota_remaining ?? 0,
    usagePeriodEnd: raw.usage_period_end ?? raw.current_period_end,
    usageDaysRemaining: raw.usage_days_remaining ?? raw.days_remaining ?? 0,
    priceMinor: raw.plan?.price_cents ?? 0,
    currency: raw.plan?.currency ?? "USD",
    has3dViz: raw.plan?.has_3d_viz,
    hasPatientPortal: raw.plan?.has_patient_portal,
  };
}

export class SubscriptionHttpGateway implements SubscriptionReader, SubscriptionWriter {
  constructor(private readonly http: BackendGateway) {}

  async getCurrent(accessToken?: string): Promise<Subscription | null> {
    const raw = await this.http.request<RawSubscription | null>({
      path: "/v1/subscriptions/current",
      accessToken,
    });
    if (!raw?.plan_id) return null;
    return toSubscription(raw);
  }

  async changeTier(planId: string, accessToken?: string): Promise<Subscription> {
    const raw = await this.http.request<RawSubscription>({
      path: "/v1/subscriptions/change-tier",
      method: "POST",
      accessToken,
      body: { plan_id: planId },
    });
    return toSubscription(raw);
  }

  async purchaseAddon(packId: string, accessToken?: string): Promise<Subscription> {
    const raw = await this.http.request<RawSubscription>({
      path: "/v1/subscriptions/addons",
      method: "POST",
      accessToken,
      body: { pack_id: packId },
    });
    return toSubscription(raw);
  }

  async listPlans(accessToken?: string): Promise<PlanCatalogItem[]> {
    const res = await this.http.request<{ plans: RawPlan[] }>({
      path: "/v1/subscriptions/plans",
      accessToken,
    });
    return (res.plans ?? []).map(toPlan);
  }

  async listAddons(accessToken?: string): Promise<CreditAddonPack[]> {
    const res = await this.http.request<{ addons: RawAddonPack[] }>({
      path: "/v1/subscriptions/addons",
      accessToken,
    });
    return (res.addons ?? []).map((raw) => ({
      id: raw.id,
      label: raw.label ?? raw.id,
      description: raw.description ?? "",
      credits: raw.credits ?? 0,
      priceMinor: raw.price_cents ?? 0,
      currency: raw.currency ?? "USD",
      popular: Boolean(raw.popular),
      sortOrder: raw.sort_order ?? 0,
      isActive: raw.is_active ?? true,
    }));
  }

  async getSalesWhatsApp(accessToken?: string): Promise<string> {
    const res = await this.http.request<{ whatsapp_number?: string }>({
      path: "/v1/subscriptions/whatsapp",
      accessToken,
    });
    return (res.whatsapp_number ?? "").trim();
  }
}
