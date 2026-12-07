import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminComplaint,
  AdminComplaintFilter,
  AdminComplaintPage,
  AdminCreateAddonInput,
  AdminCreateAdminInput,
  AdminCreatePlanInput,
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
  CreateComplaintInput,
} from "../domain/admin";

export interface AdminGateway {
  overview(accessToken: string): Promise<AdminOverview>;
  listUsers(filter: AdminUserFilter, accessToken: string): Promise<AdminPage<AdminUserSummary>>;
  getUser(userId: string, accessToken: string): Promise<AdminUserDetail>;
  setUserStatus(userId: string, disabled: boolean, accessToken: string): Promise<void>;
  resetUserPassword(userId: string, newPassword: string, accessToken: string): Promise<void>;
  updateUserSubscription(
    userId: string,
    patch: AdminSubscriptionPatch,
    accessToken: string
  ): Promise<AdminSubscriptionInfo>;
  listPlans(accessToken: string): Promise<AdminPlan[]>;
  createPlan(input: AdminCreatePlanInput, accessToken: string): Promise<AdminPlan>;
  updatePlan(planId: string, patch: AdminUpdatePlanPatch, accessToken: string): Promise<AdminPlan>;
  listAddons(accessToken: string): Promise<AdminAddonPack[]>;
  createAddon(input: AdminCreateAddonInput, accessToken: string): Promise<AdminAddonPack>;
  updateAddon(
    packId: string,
    patch: AdminUpdateAddonPatch,
    accessToken: string
  ): Promise<AdminAddonPack>;
  getFreeTrial(accessToken: string): Promise<AdminFreeTrial>;
  setFreeTrial(credits: number, accessToken: string): Promise<AdminFreeTrial>;
  getSalesWhatsApp(accessToken: string): Promise<AdminWhatsAppSettings>;
  setSalesWhatsApp(whatsappNumber: string, accessToken: string): Promise<AdminWhatsAppSettings>;
  createAdmin(
    input: AdminCreateAdminInput,
    accessToken: string
  ): Promise<{ userId: string; workspaceId: string; email: string; role: string }>;
  listAudit(
    limit: number | undefined,
    offset: number | undefined,
    accessToken: string
  ): Promise<AdminPage<AdminAuditEntry>>;
  createComplaint(input: CreateComplaintInput, accessToken: string): Promise<AdminComplaint>;
  listMyComplaints(
    limit: number | undefined,
    offset: number | undefined,
    accessToken: string
  ): Promise<AdminPage<AdminComplaint>>;
  listComplaints(
    filter: AdminComplaintFilter,
    accessToken: string
  ): Promise<AdminComplaintPage>;
  updateComplaint(
    complaintId: string,
    patch: AdminUpdateComplaintPatch,
    accessToken: string
  ): Promise<AdminComplaint>;
}
