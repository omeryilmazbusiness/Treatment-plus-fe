import type { BackendGateway } from "@/platform/http/types";

import type { AdminGateway } from "../../application/ports";
import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminComplaint,
  AdminComplaintFilter,
  AdminComplaintPage,
  AdminCreateAddonInput,
  AdminCreateAdminInput,
  AdminCreatePlanInput,
  AdminDocument,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminSubscriptionInfo,
  AdminSubscriptionPatch,
  AdminUpdateAddonPatch,
  AdminUpdateComplaintPatch,
  AdminUpdatePlanPatch,
  AdminUserDetail,
  AdminUserFilter,
  AdminUserSummary,
  AdminWhatsAppSettings,
  ComplaintCategory,
  ComplaintStatus,
  CreateComplaintInput,
} from "../../domain/admin";

type RawAddonPack = {
  id: string;
  label: string;
  description?: string;
  credits: number;
  price_cents: number;
  currency: string;
  popular: boolean;
  sort_order: number;
  is_active: boolean;
  purchase_count?: number;
  created_at: string;
  updated_at: string;
};

type RawSubscriptionInfo = {
  plan_id: string;
  plan_name: string;
  tier: string;
  billing_interval: string;
  status: string;
  is_trial: boolean;
  is_expired: boolean;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  usage_period_start: string;
  usage_period_end: string;
  base_plan_quota: number;
  bonus_plan_quota: number;
  plan_quota: number;
  plans_created_count: number;
  quota_remaining: number;
  web_presentation_quota: number;
  web_presentations_created_count: number;
  web_quota_remaining: number;
};

type RawUserSummary = {
  user_id: string;
  workspace_id: string;
  email: string;
  name: string;
  role: string;
  is_root_admin: boolean;
  disabled: boolean;
  disabled_at?: string;
  created_at: string;
  last_active_at?: string;
  documents_total: number;
  documents_ready: number;
  last_document_at?: string;
  patients_count: number;
  subscription?: RawSubscriptionInfo;
  terms_version?: string;
  terms_accepted_at?: string;
};

type RawDocument = {
  id: string;
  workspace_id: string;
  owner_email: string;
  workspace_name: string;
  title: string;
  kind: string;
  status: string;
  currency: string;
  totals_grand: number;
  created_at: string;
  updated_at: string;
};

type RawUserDetail = RawUserSummary & {
  contact: { phone: string; email: string; website: string; address: string };
  recent_documents: RawDocument[];
};

type RawOverview = {
  total_users: number;
  clinic_users: number;
  personal_users: number;
  admin_users: number;
  disabled_users: number;
  new_users_7d: number;
  new_users_30d: number;
  documents_total: number;
  documents_ready: number;
  documents_7d: number;
  documents_30d: number;
  patients_total?: number;
  free_users?: number;
  trial_users?: number;
  paid_users: number;
  no_subscription_users?: number;
  expired_subscriptions: number;
  open_complaints?: number;
  plan_breakdown: Array<{ plan_id: string; plan_name: string; users: number }>;
  daily_activity?: Array<{ date: string; new_users: number; documents: number }>;
};

type RawPlan = {
  id: string;
  tier: string;
  name: string;
  description: string;
  billing_interval: string;
  price_cents: number;
  currency: string;
  plan_quota: number;
  web_presentation_quota: number;
  has_3d_viz: boolean;
  has_patient_portal: boolean;
  has_telemetry: boolean;
  has_digital_signature: boolean;
  has_onboarding_session: boolean;
  features: string[];
  is_active: boolean;
  created_at: string;
  subscribers?: number;
};

type RawAuditEntry = {
  id: string;
  admin_user_id: string;
  admin_email?: string;
  action: string;
  target_user_id?: string;
  target_email?: string;
  details: Record<string, unknown>;
  created_at: string;
};

type RawComplaint = {
  id: string;
  user_id: string;
  workspace_id: string;
  user_email?: string;
  user_name?: string;
  clinic_name?: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_note?: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
};

function toComplaint(r: RawComplaint): AdminComplaint {
  return {
    id: r.id,
    userId: r.user_id,
    workspaceId: r.workspace_id,
    userEmail: r.user_email,
    userName: r.user_name,
    clinicName: r.clinic_name,
    category: (r.category as ComplaintCategory) || "general",
    subject: r.subject,
    message: r.message,
    status: (r.status as ComplaintStatus) || "open",
    adminNote: r.admin_note ?? "",
    resolvedAt: r.resolved_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toSubInfo(r: RawSubscriptionInfo): AdminSubscriptionInfo {
  return {
    planId: r.plan_id,
    planName: r.plan_name,
    tier: r.tier,
    billingInterval: r.billing_interval,
    status: r.status,
    isTrial: Boolean(r.is_trial),
    isExpired: Boolean(r.is_expired),
    currentPeriodStart: r.current_period_start,
    currentPeriodEnd: r.current_period_end,
    cancelAtPeriodEnd: Boolean(r.cancel_at_period_end),
    usagePeriodStart: r.usage_period_start,
    usagePeriodEnd: r.usage_period_end,
    basePlanQuota: r.base_plan_quota,
    bonusPlanQuota: r.bonus_plan_quota,
    planQuota: r.plan_quota,
    plansCreatedCount: r.plans_created_count,
    quotaRemaining: r.quota_remaining,
    webPresentationQuota: r.web_presentation_quota,
    webPresentationsCreatedCount: r.web_presentations_created_count,
    webQuotaRemaining: r.web_quota_remaining,
  };
}

function toUserSummary(r: RawUserSummary): AdminUserSummary {
  return {
    userId: r.user_id,
    workspaceId: r.workspace_id,
    email: r.email,
    name: r.name,
    role: r.role,
    isRootAdmin: Boolean(r.is_root_admin),
    disabled: Boolean(r.disabled),
    disabledAt: r.disabled_at,
    createdAt: r.created_at,
    lastActiveAt: r.last_active_at,
    documentsTotal: r.documents_total,
    documentsReady: r.documents_ready,
    lastDocumentAt: r.last_document_at,
    patientsCount: r.patients_count,
    subscription: r.subscription ? toSubInfo(r.subscription) : undefined,
    termsVersion: r.terms_version,
    termsAcceptedAt: r.terms_accepted_at,
  };
}

function toDocument(r: RawDocument): AdminDocument {
  return {
    id: r.id,
    workspaceId: r.workspace_id,
    ownerEmail: r.owner_email,
    workspaceName: r.workspace_name,
    title: r.title,
    kind: r.kind,
    status: r.status,
    currency: r.currency,
    totalsGrand: r.totals_grand,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toPlan(r: RawPlan): AdminPlan {
  return {
    id: r.id,
    tier: r.tier,
    name: r.name,
    description: r.description ?? "",
    billingInterval: r.billing_interval,
    priceCents: r.price_cents,
    currency: r.currency,
    planQuota: r.plan_quota,
    webPresentationQuota: r.web_presentation_quota,
    has3dViz: Boolean(r.has_3d_viz),
    hasPatientPortal: Boolean(r.has_patient_portal),
    hasTelemetry: Boolean(r.has_telemetry),
    hasDigitalSignature: Boolean(r.has_digital_signature),
    hasOnboardingSession: Boolean(r.has_onboarding_session),
    features: r.features ?? [],
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
    subscribers: r.subscribers ?? 0,
  };
}

function toAudit(r: RawAuditEntry): AdminAuditEntry {
  return {
    id: r.id,
    adminUserId: r.admin_user_id,
    adminEmail: r.admin_email,
    action: r.action,
    targetUserId: r.target_user_id,
    targetEmail: r.target_email,
    details: r.details ?? {},
    createdAt: r.created_at,
  };
}

function toAddonPack(r: RawAddonPack): AdminAddonPack {
  return {
    id: r.id,
    label: r.label,
    description: r.description ?? "",
    credits: r.credits,
    priceCents: r.price_cents,
    currency: r.currency,
    popular: Boolean(r.popular),
    sortOrder: r.sort_order ?? 0,
    isActive: Boolean(r.is_active),
    purchaseCount: r.purchase_count ?? 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export class AdminHttpGateway implements AdminGateway {
  constructor(private readonly http: BackendGateway) {}

  async overview(accessToken: string): Promise<AdminOverview> {
    const r = await this.http.request<RawOverview>({
      path: "/v1/admin/overview",
      accessToken,
    });
    return {
      totalUsers: r.total_users,
      clinicUsers: r.clinic_users,
      personalUsers: r.personal_users,
      adminUsers: r.admin_users,
      disabledUsers: r.disabled_users,
      newUsers7d: r.new_users_7d,
      newUsers30d: r.new_users_30d,
      documentsTotal: r.documents_total,
      documentsReady: r.documents_ready,
      documents7d: r.documents_7d,
      documents30d: r.documents_30d,
      patientsTotal: r.patients_total ?? 0,
      freeUsers: r.free_users ?? (r.trial_users ?? 0) + (r.no_subscription_users ?? 0),
      paidUsers: r.paid_users,
      expiredSubscriptions: r.expired_subscriptions,
      openComplaints: r.open_complaints ?? 0,
      planBreakdown: (r.plan_breakdown ?? []).map((p) => ({
        planId: p.plan_id,
        planName: p.plan_name,
        users: p.users,
      })),
      dailyActivity: (r.daily_activity ?? []).map((d) => ({
        date: d.date,
        newUsers: d.new_users,
        documents: d.documents,
      })),
    };
  }

  async listUsers(
    filter: AdminUserFilter,
    accessToken: string
  ): Promise<AdminPage<AdminUserSummary>> {
    const query = qs({
      q: filter.q,
      role: filter.role,
      plan_id: filter.planId,
      subscription_status: filter.subscriptionStatus,
      account: filter.account,
      sort: filter.sort,
      order: filter.order,
      limit: filter.limit,
      offset: filter.offset,
    });
    const r = await this.http.request<AdminPage<RawUserSummary>>({
      path: `/v1/admin/users${query}`,
      accessToken,
    });
    return {
      items: (r.items ?? []).map(toUserSummary),
      total: r.total,
      limit: r.limit,
      offset: r.offset,
    };
  }

  async getUser(userId: string, accessToken: string): Promise<AdminUserDetail> {
    const r = await this.http.request<RawUserDetail>({
      path: `/v1/admin/users/${encodeURIComponent(userId)}`,
      accessToken,
    });
    return {
      ...toUserSummary(r),
      contact: r.contact ?? { phone: "", email: "", website: "", address: "" },
      recentDocuments: (r.recent_documents ?? []).map(toDocument),
    };
  }

  async setUserStatus(
    userId: string,
    disabled: boolean,
    accessToken: string
  ): Promise<void> {
    await this.http.request({
      path: `/v1/admin/users/${encodeURIComponent(userId)}/status`,
      method: "PATCH",
      accessToken,
      body: { disabled },
    });
  }

  async resetUserPassword(
    userId: string,
    newPassword: string,
    accessToken: string
  ): Promise<void> {
    await this.http.request({
      path: `/v1/admin/users/${encodeURIComponent(userId)}/reset-password`,
      method: "POST",
      accessToken,
      body: { new_password: newPassword },
    });
  }

  async updateUserSubscription(
    userId: string,
    patch: AdminSubscriptionPatch,
    accessToken: string
  ): Promise<AdminSubscriptionInfo> {
    const body: Record<string, unknown> = {};
    if (patch.planId !== undefined) body.plan_id = patch.planId;
    if (patch.status !== undefined) body.status = patch.status;
    if (patch.periodEnd !== undefined) body.period_end = patch.periodEnd;
    if (patch.cancelAtPeriodEnd !== undefined)
      body.cancel_at_period_end = patch.cancelAtPeriodEnd;
    if (patch.bonusPlanQuota !== undefined) body.bonus_plan_quota = patch.bonusPlanQuota;
    if (patch.addCredits !== undefined) body.add_credits = patch.addCredits;
    if (patch.plansCreatedCount !== undefined)
      body.plans_created_count = patch.plansCreatedCount;
    if (patch.webPresentationsCreatedCount !== undefined)
      body.web_presentations_created_count = patch.webPresentationsCreatedCount;
    if (patch.resetUsage) body.reset_usage = true;

    const r = await this.http.request<RawSubscriptionInfo>({
      path: `/v1/admin/users/${encodeURIComponent(userId)}/subscription`,
      method: "PUT",
      accessToken,
      body,
    });
    return toSubInfo(r);
  }

  async listPlans(accessToken: string): Promise<AdminPlan[]> {
    const r = await this.http.request<{ plans: RawPlan[] }>({
      path: "/v1/admin/plans",
      accessToken,
    });
    return (r.plans ?? []).map(toPlan);
  }

  async createPlan(input: AdminCreatePlanInput, accessToken: string): Promise<AdminPlan> {
    const r = await this.http.request<RawPlan>({
      path: "/v1/admin/plans",
      method: "POST",
      accessToken,
      body: {
        id: input.id,
        tier: input.tier,
        name: input.name,
        description: input.description,
        billing_interval: input.billingInterval,
        price_cents: input.priceCents,
        currency: input.currency,
        plan_quota: input.planQuota,
        web_presentation_quota: input.webPresentationQuota,
        has_3d_viz: input.has3dViz,
        has_patient_portal: input.hasPatientPortal,
        has_telemetry: input.hasTelemetry,
        has_digital_signature: input.hasDigitalSignature,
        has_onboarding_session: input.hasOnboardingSession,
        features: input.features,
        is_active: input.isActive,
      },
    });
    return toPlan(r);
  }

  async updatePlan(
    planId: string,
    patch: AdminUpdatePlanPatch,
    accessToken: string
  ): Promise<AdminPlan> {
    const body: Record<string, unknown> = {};
    if (patch.tier !== undefined) body.tier = patch.tier;
    if (patch.name !== undefined) body.name = patch.name;
    if (patch.description !== undefined) body.description = patch.description;
    if (patch.billingInterval !== undefined) body.billing_interval = patch.billingInterval;
    if (patch.priceCents !== undefined) body.price_cents = patch.priceCents;
    if (patch.currency !== undefined) body.currency = patch.currency;
    if (patch.planQuota !== undefined) body.plan_quota = patch.planQuota;
    if (patch.webPresentationQuota !== undefined)
      body.web_presentation_quota = patch.webPresentationQuota;
    if (patch.has3dViz !== undefined) body.has_3d_viz = patch.has3dViz;
    if (patch.hasPatientPortal !== undefined)
      body.has_patient_portal = patch.hasPatientPortal;
    if (patch.hasTelemetry !== undefined) body.has_telemetry = patch.hasTelemetry;
    if (patch.hasDigitalSignature !== undefined)
      body.has_digital_signature = patch.hasDigitalSignature;
    if (patch.hasOnboardingSession !== undefined)
      body.has_onboarding_session = patch.hasOnboardingSession;
    if (patch.features !== undefined) body.features = patch.features;
    if (patch.isActive !== undefined) body.is_active = patch.isActive;

    const r = await this.http.request<RawPlan>({
      path: `/v1/admin/plans/${encodeURIComponent(planId)}`,
      method: "PATCH",
      accessToken,
      body,
    });
    return toPlan(r);
  }

  async listAddons(accessToken: string): Promise<AdminAddonPack[]> {
    const r = await this.http.request<{ addons: RawAddonPack[] }>({
      path: "/v1/admin/addons",
      accessToken,
    });
    return (r.addons ?? []).map(toAddonPack);
  }

  async createAddon(
    input: AdminCreateAddonInput,
    accessToken: string
  ): Promise<AdminAddonPack> {
    const r = await this.http.request<RawAddonPack>({
      path: "/v1/admin/addons",
      method: "POST",
      accessToken,
      body: {
        id: input.id,
        label: input.label,
        description: input.description,
        credits: input.credits,
        price_cents: input.priceCents,
        currency: input.currency,
        popular: input.popular,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      },
    });
    return toAddonPack(r);
  }

  async updateAddon(
    packId: string,
    patch: AdminUpdateAddonPatch,
    accessToken: string
  ): Promise<AdminAddonPack> {
    const body: Record<string, unknown> = {};
    if (patch.label !== undefined) body.label = patch.label;
    if (patch.description !== undefined) body.description = patch.description;
    if (patch.credits !== undefined) body.credits = patch.credits;
    if (patch.priceCents !== undefined) body.price_cents = patch.priceCents;
    if (patch.currency !== undefined) body.currency = patch.currency;
    if (patch.popular !== undefined) body.popular = patch.popular;
    if (patch.sortOrder !== undefined) body.sort_order = patch.sortOrder;
    if (patch.isActive !== undefined) body.is_active = patch.isActive;

    const r = await this.http.request<RawAddonPack>({
      path: `/v1/admin/addons/${encodeURIComponent(packId)}`,
      method: "PATCH",
      accessToken,
      body,
    });
    return toAddonPack(r);
  }

  async getFreeTrial(accessToken: string): Promise<AdminFreeTrial> {
    const r = await this.http.request<{ plan_id: string; credits: number; name: string }>({
      path: "/v1/admin/settings/free-trial",
      accessToken,
    });
    return { planId: r.plan_id, credits: r.credits, name: r.name };
  }

  async setFreeTrial(credits: number, accessToken: string): Promise<AdminFreeTrial> {
    const r = await this.http.request<{ plan_id: string; credits: number; name: string }>({
      path: "/v1/admin/settings/free-trial",
      method: "PUT",
      accessToken,
      body: { credits },
    });
    return { planId: r.plan_id, credits: r.credits, name: r.name };
  }

  async getSalesWhatsApp(accessToken: string): Promise<AdminWhatsAppSettings> {
    const r = await this.http.request<{ whatsapp_number: string }>({
      path: "/v1/admin/settings/whatsapp",
      accessToken,
    });
    return { whatsappNumber: r.whatsapp_number ?? "" };
  }

  async setSalesWhatsApp(
    whatsappNumber: string,
    accessToken: string
  ): Promise<AdminWhatsAppSettings> {
    const r = await this.http.request<{ whatsapp_number: string }>({
      path: "/v1/admin/settings/whatsapp",
      method: "PUT",
      accessToken,
      body: { whatsapp_number: whatsappNumber },
    });
    return { whatsappNumber: r.whatsapp_number ?? "" };
  }

  async createAdmin(
    input: AdminCreateAdminInput,
    accessToken: string
  ): Promise<{ userId: string; workspaceId: string; email: string; role: string }> {
    const r = await this.http.request<{
      user_id: string;
      workspace_id: string;
      email: string;
      role: string;
    }>({
      path: "/v1/admin/admins",
      method: "POST",
      accessToken,
      body: input,
    });
    return {
      userId: r.user_id,
      workspaceId: r.workspace_id,
      email: r.email,
      role: r.role,
    };
  }

  async listAudit(
    limit: number | undefined,
    offset: number | undefined,
    accessToken: string
  ): Promise<AdminPage<AdminAuditEntry>> {
    const r = await this.http.request<AdminPage<RawAuditEntry>>({
      path: `/v1/admin/audit-log${qs({ limit, offset })}`,
      accessToken,
    });
    return {
      items: (r.items ?? []).map(toAudit),
      total: r.total,
      limit: r.limit,
      offset: r.offset,
    };
  }

  async createComplaint(input: CreateComplaintInput, accessToken: string): Promise<AdminComplaint> {
    const r = await this.http.request<RawComplaint>({
      path: "/v1/complaints",
      method: "POST",
      accessToken,
      body: {
        category: input.category,
        subject: input.subject,
        message: input.message,
      },
    });
    return toComplaint(r);
  }

  async listMyComplaints(
    limit: number | undefined,
    offset: number | undefined,
    accessToken: string
  ): Promise<AdminPage<AdminComplaint>> {
    const r = await this.http.request<AdminPage<RawComplaint>>({
      path: `/v1/complaints${qs({ limit, offset })}`,
      accessToken,
    });
    return {
      items: (r.items ?? []).map(toComplaint),
      total: r.total,
      limit: r.limit,
      offset: r.offset,
    };
  }

  async listComplaints(
    filter: AdminComplaintFilter,
    accessToken: string
  ): Promise<AdminComplaintPage> {
    const r = await this.http.request<
      AdminPage<RawComplaint> & {
        counts?: { all?: number; open?: number; in_progress?: number; resolved?: number };
      }
    >({
      path: `/v1/admin/complaints${qs({
        q: filter.q,
        status: filter.status,
        category: filter.category,
        limit: filter.limit,
        offset: filter.offset,
      })}`,
      accessToken,
    });
    return {
      items: (r.items ?? []).map(toComplaint),
      total: r.total,
      limit: r.limit,
      offset: r.offset,
      counts: {
        all: r.counts?.all ?? r.total,
        open: r.counts?.open ?? 0,
        inProgress: r.counts?.in_progress ?? 0,
        resolved: r.counts?.resolved ?? 0,
      },
    };
  }

  async updateComplaint(
    complaintId: string,
    patch: AdminUpdateComplaintPatch,
    accessToken: string
  ): Promise<AdminComplaint> {
    const body: Record<string, unknown> = {};
    if (patch.status !== undefined) body.status = patch.status;
    if (patch.adminNote !== undefined) body.admin_note = patch.adminNote;
    const r = await this.http.request<RawComplaint>({
      path: `/v1/admin/complaints/${encodeURIComponent(complaintId)}`,
      method: "PATCH",
      accessToken,
      body,
    });
    return toComplaint(r);
  }
}
