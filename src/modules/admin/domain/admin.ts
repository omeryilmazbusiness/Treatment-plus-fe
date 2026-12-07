export type AdminSubscriptionInfo = {
  planId: string;
  planName: string;
  tier: string;
  billingInterval: string;
  status: string;
  isTrial: boolean;
  isExpired: boolean;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  usagePeriodStart: string;
  usagePeriodEnd: string;
  basePlanQuota: number;
  bonusPlanQuota: number;
  planQuota: number;
  plansCreatedCount: number;
  quotaRemaining: number;
  webPresentationQuota: number;
  webPresentationsCreatedCount: number;
  webQuotaRemaining: number;
};

export type AdminUserSummary = {
  userId: string;
  workspaceId: string;
  email: string;
  name: string;
  role: string;
  isRootAdmin: boolean;
  disabled: boolean;
  disabledAt?: string;
  createdAt: string;
  lastActiveAt?: string;
  documentsTotal: number;
  documentsReady: number;
  lastDocumentAt?: string;
  patientsCount: number;
  subscription?: AdminSubscriptionInfo;
  termsVersion?: string;
  termsAcceptedAt?: string;
};

export type AdminClinicContact = {
  phone: string;
  email: string;
  website: string;
  address: string;
};

export type AdminDocument = {
  id: string;
  workspaceId: string;
  ownerEmail: string;
  workspaceName: string;
  title: string;
  kind: string;
  status: string;
  currency: string;
  totalsGrand: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminUserDetail = AdminUserSummary & {
  contact: AdminClinicContact;
  recentDocuments: AdminDocument[];
};

export type AdminPlanCount = {
  planId: string;
  planName: string;
  users: number;
};

export type AdminDailyMetric = {
  date: string;
  newUsers: number;
  documents: number;
};

export type AdminOverview = {
  totalUsers: number;
  clinicUsers: number;
  personalUsers: number;
  adminUsers: number;
  disabledUsers: number;
  newUsers7d: number;
  newUsers30d: number;
  documentsTotal: number;
  documentsReady: number;
  documents7d: number;
  documents30d: number;
  patientsTotal: number;
  freeUsers: number;
  paidUsers: number;
  expiredSubscriptions: number;
  openComplaints: number;
  planBreakdown: AdminPlanCount[];
  dailyActivity: AdminDailyMetric[];
};

export type AdminPlan = {
  id: string;
  tier: string;
  name: string;
  description: string;
  billingInterval: string;
  priceCents: number;
  currency: string;
  planQuota: number;
  webPresentationQuota: number;
  has3dViz: boolean;
  hasPatientPortal: boolean;
  hasTelemetry: boolean;
  hasDigitalSignature: boolean;
  hasOnboardingSession: boolean;
  features: string[];
  isActive: boolean;
  createdAt: string;
  subscribers: number;
};

export type AdminFreeTrial = {
  planId: string;
  credits: number;
  name: string;
};

export type AdminWhatsAppSettings = {
  whatsappNumber: string;
};

export type AdminAuditEntry = {
  id: string;
  adminUserId: string;
  adminEmail?: string;
  action: string;
  targetUserId?: string;
  targetEmail?: string;
  details: Record<string, unknown>;
  createdAt: string;
};

export type AdminPage<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
};

export type AdminUserFilter = {
  q?: string;
  role?: string;
  planId?: string;
  subscriptionStatus?: string;
  account?: string;
  sort?: string;
  order?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type AdminSubscriptionPatch = {
  planId?: string;
  status?: string;
  periodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  bonusPlanQuota?: number;
  addCredits?: number;
  plansCreatedCount?: number;
  webPresentationsCreatedCount?: number;
  resetUsage?: boolean;
};

export type AdminCreatePlanInput = {
  id: string;
  tier: string;
  name: string;
  description: string;
  billingInterval: string;
  priceCents: number;
  currency: string;
  planQuota: number;
  webPresentationQuota: number;
  has3dViz: boolean;
  hasPatientPortal: boolean;
  hasTelemetry: boolean;
  hasDigitalSignature: boolean;
  hasOnboardingSession: boolean;
  features: string[];
  isActive: boolean;
};

export type AdminUpdatePlanPatch = Partial<Omit<AdminCreatePlanInput, "id">>;

export type AdminAddonPack = {
  id: string;
  label: string;
  description: string;
  credits: number;
  priceCents: number;
  currency: string;
  popular: boolean;
  sortOrder: number;
  isActive: boolean;
  purchaseCount: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminCreateAddonInput = {
  id: string;
  label: string;
  description: string;
  credits: number;
  priceCents: number;
  currency: string;
  popular: boolean;
  sortOrder: number;
  isActive: boolean;
};

export type AdminUpdateAddonPatch = Partial<Omit<AdminCreateAddonInput, "id">>;

export type AdminCreateAdminInput = {
  name: string;
  email: string;
  password: string;
};

export type ComplaintCategory = "complaint" | "bug" | "suggestion" | "billing" | "general";
export type ComplaintStatus = "open" | "in_progress" | "resolved";

export type AdminComplaint = {
  id: string;
  userId: string;
  workspaceId: string;
  userEmail?: string;
  userName?: string;
  clinicName?: string;
  category: ComplaintCategory;
  subject: string;
  message: string;
  status: ComplaintStatus;
  adminNote: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminComplaintCounts = {
  all: number;
  open: number;
  inProgress: number;
  resolved: number;
};

export type AdminComplaintPage = AdminPage<AdminComplaint> & {
  counts: AdminComplaintCounts;
};

export type AdminComplaintFilter = {
  q?: string;
  status?: string;
  category?: string;
  limit?: number;
  offset?: number;
};

export type CreateComplaintInput = {
  category: ComplaintCategory;
  subject: string;
  message: string;
};

export type AdminUpdateComplaintPatch = {
  status?: ComplaintStatus;
  adminNote?: string;
};
