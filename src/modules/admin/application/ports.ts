import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminCreateAddonInput,
  AdminCreateAdminInput,
  AdminCreatePlanInput,
  AdminDocument,
  AdminDocumentFilter,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminSubscriptionInfo,
  AdminSubscriptionPatch,
  AdminUpdateAddonPatch,
  AdminUpdatePlanPatch,
  AdminUserDetail,
  AdminUserFilter,
  AdminUserSummary,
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
  listDocuments(filter: AdminDocumentFilter, accessToken: string): Promise<AdminPage<AdminDocument>>;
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
  createAdmin(
    input: AdminCreateAdminInput,
    accessToken: string
  ): Promise<{ userId: string; workspaceId: string; email: string; role: string }>;
  listAudit(
    limit: number | undefined,
    offset: number | undefined,
    accessToken: string
  ): Promise<AdminPage<AdminAuditEntry>>;
}
