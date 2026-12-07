"use client";

import {
  Activity,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Edit3,
  FileText,
  Gift,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { logoutClinicAction } from "@/app/login/actions";
import type {
  AdminAddonPack,
  AdminAuditEntry,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminUserSummary,
} from "@/modules/admin/domain/admin";
import { isFreeStarterPlan } from "@/modules/subscription/domain/subscription";
import { COUNTRY_OPTIONS } from "@/shared/countries";
import { Mark } from "@/ui/mark";
import {
  createAdminAccountAction,
  fetchAdminAddonsAction,
  fetchAdminAuditLogAction,
  fetchAdminOverviewAction,
  fetchAdminPlansAction,
  fetchAdminUsersAction,
  updateAdminFreeTrialAction,
  updateAdminSalesWhatsAppAction,
  type AdminBootstrapData,
} from "./actions";
import { AddonEditorModal } from "./addon-editor-modal";
import {
  auditActionLabel,
  formatDateTimeTR,
  formatDateTR,
  formatMoneyCents,
  formatQuota,
  roleLabel,
} from "./admin-helpers";
import { AdminComplaintsTab } from "./admin-complaints-tab";
import { AdminOverviewTab } from "./admin-overview-tab";
import { PlanEditorModal } from "./plan-editor-modal";
import { AdminSelect, type AdminSelectOption } from "./admin-select";
import { UserDetailModal } from "./user-detail-modal";

const WHATSAPP_DIAL_OPTIONS: readonly AdminSelectOption[] = (() => {
  const seen = new Set<string>();
  const out: AdminSelectOption[] = [];
  for (const c of COUNTRY_OPTIONS) {
    if (!c.dial || seen.has(c.dial)) continue;
    seen.add(c.dial);
    out.push({
      value: c.dial,
      label: c.dial,
      hint: c.dial === "+1" ? "ABD / Kanada" : c.name,
    });
  }
  return out;
})();

const DIAL_CODES_DESC = [...WHATSAPP_DIAL_OPTIONS]
  .map((o) => o.value)
  .sort((a, b) => b.length - a.length);

function splitWhatsAppNumber(raw: string): { dial: string; local: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { dial: "+90", local: "" };
  const normalized = trimmed.startsWith("+") ? trimmed : `+${trimmed.replace(/\D/g, "")}`;
  for (const dial of DIAL_CODES_DESC) {
    if (normalized.startsWith(dial)) {
      return { dial, local: normalized.slice(dial.length).replace(/\D/g, "") };
    }
  }
  return { dial: "+90", local: trimmed.replace(/\D/g, "") };
}

type TabKey = "overview" | "users" | "plans" | "complaints" | "admins";

const NAV_ITEMS: Array<{
  key: TabKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { key: "users", label: "Kullanıcılar", icon: Users },
  { key: "plans", label: "Paketler & Haklar", icon: Package },
  { key: "complaints", label: "Destek", icon: LifeBuoy },
  { key: "admins", label: "Yöneticiler & Kayıtlar", icon: ShieldCheck },
];

export function AdminPanelClient({
  initialData,
  initialTab = "overview",
}: {
  initialData: AdminBootstrapData;
  initialTab?: TabKey;
}) {
  const [tab, setTab] = useState<TabKey>(initialTab);

  const handleTabChange = useCallback((nextTab: TabKey) => {
    setTab(nextTab);
    const url = new URL(window.location.href);
    if (nextTab === "overview") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", nextTab);
    }
    window.history.replaceState(null, "", url.toString());
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = new URLSearchParams(window.location.search).get("tab") as TabKey | null;
      if (next && NAV_ITEMS.some((item) => item.key === next)) {
        setTab(next);
      } else {
        setTab("overview");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [complaintsRefreshSignal, setComplaintsRefreshSignal] = useState(0);

  // Core state
  const [overview, setOverview] = useState<AdminOverview>(initialData.overview);
  const [plans, setPlans] = useState<AdminPlan[]>(initialData.plans);
  const [addons, setAddons] = useState<AdminAddonPack[]>(initialData.addons);
  const [freeTrial, setFreeTrial] = useState<AdminFreeTrial>(initialData.freeTrial);
  const [freeTrialInput, setFreeTrialInput] = useState(String(initialData.freeTrial.credits));
  const [savingTrial, setSavingTrial] = useState(false);
  const [salesWhatsApp, setSalesWhatsApp] = useState(initialData.salesWhatsAppNumber ?? "");
  const initialSplitWhatsApp = splitWhatsAppNumber(initialData.salesWhatsAppNumber ?? "");
  const [salesWhatsAppDial, setSalesWhatsAppDial] = useState(initialSplitWhatsApp.dial);
  const [salesWhatsAppLocal, setSalesWhatsAppLocal] = useState(initialSplitWhatsApp.local);
  const [savingWhatsApp, setSavingWhatsApp] = useState(false);

  // Users tab state
  const [usersPage, setUsersPage] = useState<AdminPage<AdminUserSummary>>(initialData.users);
  const [userQuery, setUserQuery] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userPlanId, setUserPlanId] = useState("");
  const [userAccount, setUserAccount] = useState("");
  const [userOffset, setUserOffset] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Plans tab state & modals
  const [planCatalogTab, setPlanCatalogTab] = useState<"month" | "year" | "addons">("month");
  const [editingPlan, setEditingPlan] = useState<AdminPlan | null | undefined>(undefined);
  const [editingAddon, setEditingAddon] = useState<AdminAddonPack | null | undefined>(undefined);
  // undefined = closed, null = create new, AdminPlan/AdminAddonPack = edit

  // Admins & Audit tab state
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [auditPage, setAuditPage] = useState<AdminPage<AdminAuditEntry>>({
    items: [],
    total: 0,
    limit: 30,
    offset: 0,
  });
  const [auditOffset, setAuditOffset] = useState(0);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [createAdminError, setCreateAdminError] = useState<string | null>(null);

  const notify = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    setToast({ kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadOverviewAndPlans = useCallback(async () => {
    const [ovRes, plRes, adRes] = await Promise.all([
      fetchAdminOverviewAction(),
      fetchAdminPlansAction(),
      fetchAdminAddonsAction(),
    ]);
    if (ovRes.success && ovRes.data) setOverview(ovRes.data);
    if (plRes.success && plRes.data) setPlans(plRes.data);
    if (adRes.success && adRes.data) setAddons(adRes.data);
  }, []);

  const loadUsers = useCallback(
    async (
      offsetOverride?: number,
      overrides?: {
        q?: string;
        role?: string;
        planId?: string;
        account?: string;
      }
    ) => {
      setUsersLoading(true);
      const off = offsetOverride ?? userOffset;
      const q = overrides?.q ?? userQuery;
      const role = overrides?.role ?? userRole;
      const planId = overrides?.planId ?? userPlanId;
      const account = overrides?.account ?? userAccount;
      const res = await fetchAdminUsersAction({
        q: q || undefined,
        role: role || undefined,
        planId: planId || undefined,
        account: account || undefined,
        sort: "created_at",
        order: "desc",
        limit: 25,
        offset: off,
      });
      setUsersLoading(false);
      if (res.success && res.data) {
        setUsersPage(res.data);
      } else if (res.error) {
        notify(res.error, "err");
      }
    },
    [userQuery, userRole, userPlanId, userAccount, userOffset, notify]
  );

  const loadAdminsAndAudit = useCallback(
    async (offsetOverride?: number) => {
      setAdminsLoading(true);
      const off = offsetOverride ?? auditOffset;
      const [admRes, audRes] = await Promise.all([
        fetchAdminUsersAction({ role: "admin", limit: 100, offset: 0 }),
        fetchAdminAuditLogAction(30, off),
      ]);
      setAdminsLoading(false);
      if (admRes.success && admRes.data) {
        setAdminUsers(admRes.data.items);
      } else if (admRes.error) {
        notify(admRes.error, "err");
      }
      if (audRes.success && audRes.data) {
        setAuditPage(audRes.data);
      } else if (audRes.error) {
        notify(audRes.error, "err");
      }
    },
    [auditOffset, notify]
  );

  const loadAdminsAndAuditRef = useRef(loadAdminsAndAudit);

  useEffect(() => {
    loadAdminsAndAuditRef.current = loadAdminsAndAudit;
  }, [loadAdminsAndAudit]);

  useEffect(() => {
    if (tab === "admins") void loadAdminsAndAuditRef.current();
  }, [tab]);

  const userSearchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (userSearchTimerRef.current) window.clearTimeout(userSearchTimerRef.current);
    };
  }, []);

  const hasUserFilters = Boolean(userQuery || userRole || userPlanId || userAccount);
  const activeSelectFilterCount = [userRole, userPlanId, userAccount].filter(Boolean).length;

  const handleGlobalRefresh = async () => {
    setRefreshing(true);
    await loadOverviewAndPlans();
    if (tab === "users") await loadUsers();
    if (tab === "complaints") setComplaintsRefreshSignal((n) => n + 1);
    if (tab === "admins") await loadAdminsAndAudit();
    setRefreshing(false);
    notify("Veriler yenilendi.");
  };

  const handleSaveFreeTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    const credits = Number(freeTrialInput);
    if (Number.isNaN(credits) || credits < 0) {
      notify("Geçerli bir hak sayısı girin (0 veya üzeri).", "err");
      return;
    }
    setSavingTrial(true);
    const res = await updateAdminFreeTrialAction(credits);
    setSavingTrial(false);
    if (!res.success || !res.data) {
      notify(res.error || "Ücretsiz hak güncellenemedi.", "err");
      return;
    }
    setFreeTrial(res.data);
    setFreeTrialInput(String(res.data.credits));
    await loadOverviewAndPlans();
    if (tab === "users") await loadUsers();
    notify(`İlk kayıt ücretsiz hakkı ${res.data.credits} olarak güncellendi.`);
  };

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    const localDigits = salesWhatsAppLocal.replace(/\D/g, "").replace(/^0+/, "");
    const combined = localDigits ? `${salesWhatsAppDial}${localDigits}` : "";
    setSavingWhatsApp(true);
    const res = await updateAdminSalesWhatsAppAction(combined);
    setSavingWhatsApp(false);
    if (!res.success || !res.data) {
      notify(res.error || "WhatsApp numarası güncellenemedi.", "err");
      return;
    }
    setSalesWhatsApp(res.data.whatsappNumber);
    const next = splitWhatsAppNumber(res.data.whatsappNumber);
    setSalesWhatsAppDial(next.dial);
    setSalesWhatsAppLocal(next.local);
    notify(
      res.data.whatsappNumber
        ? `WhatsApp yönlendirme numarası ${res.data.whatsappNumber} olarak güncellendi.`
        : "WhatsApp yönlendirme numarası temizlendi."
    );
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateAdminError(null);

    const trimmedName = newAdminName.trim();
    const trimmedEmail = newAdminEmail.trim();
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      const msg = "Ad soyad 2 ile 120 karakter arasında olmalıdır.";
      setCreateAdminError(msg);
      notify(msg, "err");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      const msg = "Geçerli bir e-posta adresi girin.";
      setCreateAdminError(msg);
      notify(msg, "err");
      return;
    }
    if (newAdminPassword.length < 8 || newAdminPassword.length > 128) {
      const msg = "Şifre 8 ile 128 karakter arasında olmalıdır.";
      setCreateAdminError(msg);
      notify(msg, "err");
      return;
    }

    setCreatingAdmin(true);
    const res = await createAdminAccountAction({
      name: trimmedName,
      email: trimmedEmail,
      password: newAdminPassword,
    });
    setCreatingAdmin(false);
    if (!res.success) {
      const msg = res.error || "Yeni admin eklenemedi.";
      setCreateAdminError(msg);
      notify(msg, "err");
      return;
    }
    setNewAdminName("");
    setNewAdminEmail("");
    setNewAdminPassword("");
    setAuditOffset(0);
    await Promise.all([loadAdminsAndAudit(0), loadOverviewAndPlans()]);
    notify("Yeni admin hesabı oluşturuldu.");
  };

  const monthlyPlans = plans.filter(
    (p) => !isFreeStarterPlan(p.id) && p.billingInterval === "month"
  );
  const yearlyPlans = plans.filter(
    (p) => !isFreeStarterPlan(p.id) && p.billingInterval === "year"
  );
  const activeCatalogPlans = planCatalogTab === "month" ? monthlyPlans : yearlyPlans;

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#f7f8fa]">
      <div className="pointer-events-none fixed -left-40 -top-40 size-[26rem] rounded-full bg-[#0b1f4d]/[0.05] blur-3xl" />
      <div className="pointer-events-none fixed -bottom-48 right-0 size-[28rem] rounded-full bg-slate-300/25 blur-3xl" />

      {/* Sidebar */}
      <aside className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 rounded-2xl bg-[#0a0a0a] p-1.5 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.55)] lg:inset-y-0 lg:left-0 lg:right-auto lg:bottom-0 lg:z-[55] lg:flex lg:w-64 lg:flex-col lg:rounded-none lg:border-r lg:border-white/5 lg:p-4 lg:shadow-none">
        <div className="mb-6 hidden items-center justify-between px-1 pt-1 lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white">
              <Mark className="size-6" />
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-white">
                Treatment<span className="text-[#8eb4ff]">+</span>
              </div>
              <div className="text-[11px] font-medium text-slate-400">
                Admin Paneli
              </div>
            </div>
          </div>
        </div>

        <nav className="grid grid-cols-5 gap-1 lg:flex lg:flex-1 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={() => handleTabChange(item.key)}
                className={`tp-nav-item relative flex items-center justify-center rounded-xl px-1.5 py-2.5 text-center text-[10px] font-semibold lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-2.5 lg:text-left lg:text-sm ${
                  active
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-5 shrink-0 lg:size-4" />
                <span className="hidden truncate lg:inline">{item.label}</span>
                {item.key === "complaints" && overview.openComplaints > 0 && (
                  <span
                    className={`absolute right-1.5 top-1 inline-flex min-w-4 items-center justify-center rounded-full px-1 py-0.5 text-[9px] font-bold leading-none lg:static lg:ml-auto lg:px-1.5 lg:text-[10px] ${
                      active ? "bg-amber-500 text-white" : "bg-amber-400/20 text-amber-300"
                    }`}
                  >
                    {overview.openComplaints}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 hidden border-t border-white/10 pt-4 lg:block">
          <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Shield className="size-3.5 text-[#8eb4ff]" />
              {initialData.isRootAdmin ? "Ana Admin" : "Admin"}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-slate-400">
              {initialData.adminEmail}
            </div>
          </div>
          <form action={logoutClinicAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="size-4" />
              Çıkış Yap
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative flex min-h-dvh w-full min-w-0 flex-col gap-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-3 lg:pb-8 lg:pl-[17.5rem] lg:pr-6 lg:pt-5">
        {/* Top Bar */}
        <header className="relative z-20 flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-2.5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
              {NAV_ITEMS.find((i) => i.key === tab)?.label}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Tüm kullanıcı hesapları, paketler, haklar ve platform yönetimi
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              disabled={refreshing}
              className="tp-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Yenile</span>
            </button>
            <form action={logoutClinicAction} className="lg:hidden">
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600"
                aria-label="Çıkış Yap"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </header>

        {/* Toast */}
        {toast && (
          <div
            className={`fixed inset-x-3 top-3 z-[80] rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl sm:inset-x-auto sm:right-5 sm:top-5 ${
              toast.kind === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* TAB: OVERVIEW */}
        {tab === "overview" && (
          <AdminOverviewTab
            overview={overview}
            plans={plans}
            onNavigateUsers={(account) => {
              const nextAccount = account ?? "";
              setUserQuery("");
              setUserRole("");
              setUserPlanId("");
              setUserAccount(nextAccount);
              setUserOffset(0);
              handleTabChange("users");
              void loadUsers(0, {
                q: "",
                role: "",
                planId: "",
                account: nextAccount,
              });
            }}
            onNavigateComplaints={() => handleTabChange("complaints")}
          />
        )}

        {/* TAB: USERS */}
        {tab === "users" && (
          <div className="min-w-0 space-y-4">
            {/* Filters */}
            <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
              <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="E-posta veya klinik adı ara..."
                      value={userQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setUserQuery(val);
                        if (userSearchTimerRef.current) {
                          window.clearTimeout(userSearchTimerRef.current);
                        }
                        userSearchTimerRef.current = window.setTimeout(() => {
                          setUserOffset(0);
                          void loadUsers(0, { q: val });
                        }, val ? 250 : 0);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (userSearchTimerRef.current) {
                            window.clearTimeout(userSearchTimerRef.current);
                          }
                          setUserOffset(0);
                          void loadUsers(0, { q: userQuery });
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((v) => !v)}
                    aria-expanded={mobileFiltersOpen}
                    aria-label="Filtreleri aç veya kapat"
                    className={`relative inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition sm:hidden ${
                      mobileFiltersOpen || activeSelectFilterCount > 0
                        ? "border-[#0b1f4d] bg-[#0b1f4d]/5 text-[#0b1f4d]"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <SlidersHorizontal className="size-3.5" />
                    <span>Filtre</span>
                    {activeSelectFilterCount > 0 && (
                      <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#0b1f4d] text-[10px] font-bold text-white">
                        {activeSelectFilterCount}
                      </span>
                    )}
                  </button>
                </div>

                <div className={mobileFiltersOpen ? "block" : "hidden sm:block"}>
                  <AdminSelect
                    ariaLabel="Rol filtresi"
                    value={userRole}
                    onChange={(next) => {
                      setUserRole(next);
                      setUserOffset(0);
                      void loadUsers(0, { role: next });
                    }}
                    options={[
                      { value: "", label: "Tüm Roller" },
                      { value: "clinic", label: "Klinik" },
                      { value: "admin", label: "Admin" },
                    ]}
                  />
                </div>
                <div className={mobileFiltersOpen ? "block" : "hidden sm:block"}>
                  <AdminSelect
                    ariaLabel="Paket filtresi"
                    value={userPlanId}
                    onChange={(next) => {
                      setUserPlanId(next);
                      setUserOffset(0);
                      void loadUsers(0, { planId: next });
                    }}
                    options={[
                      { value: "", label: "Tüm Paketler" },
                      ...plans
                        .filter(
                          (p) =>
                            !isFreeStarterPlan(p.id) &&
                            !p.id.startsWith("test_") &&
                            p.isActive
                        )
                        .map((p) => ({ value: p.id, label: p.name })),
                    ]}
                  />
                </div>
                <div className={mobileFiltersOpen ? "block" : "hidden sm:block"}>
                  <AdminSelect
                    ariaLabel="Hesap durumu filtresi"
                    value={userAccount}
                    onChange={(next) => {
                      setUserAccount(next);
                      setUserOffset(0);
                      void loadUsers(0, { account: next });
                    }}
                    options={[
                      { value: "", label: "Tüm Hesaplar" },
                      { value: "active", label: "Aktif" },
                      { value: "disabled", label: "Askıda" },
                    ]}
                  />
                </div>
                <button
                  type="button"
                  disabled={!hasUserFilters}
                  title="Filtreleri sıfırla"
                  aria-label="Filtreleri sıfırla"
                  onClick={() => {
                    if (userSearchTimerRef.current) {
                      window.clearTimeout(userSearchTimerRef.current);
                    }
                    setUserQuery("");
                    setUserRole("");
                    setUserPlanId("");
                    setUserAccount("");
                    setUserOffset(0);
                    void loadUsers(0, { q: "", role: "", planId: "", account: "" });
                  }}
                  className={`${
                    mobileFiltersOpen ? "inline-flex" : "hidden sm:inline-flex"
                  } h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span className="lg:hidden">Sıfırla</span>
                </button>
              </div>
            </div>

            {/* Table / Mobile Cards */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              {/* Mobile list */}
              <div className="divide-y divide-slate-100 md:hidden">
                {usersLoading ? (
                  <div className="px-4 py-10 text-center text-xs text-slate-400">
                    Kullanıcılar yükleniyor...
                  </div>
                ) : usersPage.items.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-slate-400">
                    Kriterlere uygun kullanıcı bulunamadı.
                  </div>
                ) : (
                  usersPage.items.map((u) => (
                    <div key={u.userId} className="p-3.5">
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-slate-900">
                              {u.name}
                            </span>
                            {u.isRootAdmin && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                Ana Admin
                              </span>
                            )}
                            {u.disabled && (
                              <span className="shrink-0 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                Askıda
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-slate-500">{u.email}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedUserId(u.userId)}
                          className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d] hover:text-[#0b1f4d]"
                        >
                          Yönet
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Hesap / E-posta</th>
                      <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">Rol</th>
                      <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">Paket</th>
                      <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">Haklar (Kalan / Toplam)</th>
                      <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">Kayıt</th>
                      <th className="whitespace-nowrap px-4 py-3 text-center font-semibold">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersLoading ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Kullanıcılar yükleniyor...
                        </td>
                      </tr>
                    ) : usersPage.items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Kriterlere uygun kullanıcı bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      usersPage.items.map((u) => (
                        <tr key={u.userId} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">{u.name}</span>
                              {u.isRootAdmin && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  Ana Admin
                                </span>
                              )}
                              {u.disabled && (
                                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                  Askıda
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                u.role === "admin"
                                  ? "bg-slate-900 text-white"
                                  : u.role === "clinic"
                                    ? "bg-[#0b1f4d]/10 text-[#0b1f4d]"
                                    : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {roleLabel(u.role)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {u.role === "admin" ? (
                              <span className="text-slate-400">—</span>
                            ) : u.subscription ? (
                              <div className="font-semibold text-slate-800">
                                {u.subscription.planName}
                              </div>
                            ) : (
                              <span className="text-slate-400">Ücretsiz</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {u.subscription ? (
                              <div className="font-semibold text-slate-900">
                                {formatQuota(u.subscription.quotaRemaining)}{" "}
                                <span className="font-normal text-slate-400">
                                  / {formatQuota(u.subscription.planQuota)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center text-slate-500">
                            {formatDateTR(u.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => setSelectedUserId(u.userId)}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d] hover:text-[#0b1f4d]"
                            >
                              Yönet
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <PaginationBar
                total={usersPage.total}
                limit={usersPage.limit}
                offset={usersPage.offset}
                onChange={(nextOffset) => {
                  setUserOffset(nextOffset);
                  void loadUsers(nextOffset);
                }}
              />
            </div>
          </div>
        )}

        {/* TAB: PLANS & FREE TRIAL */}
        {tab === "plans" && (
          <div className="min-w-0 space-y-4 sm:space-y-5">
            {/* Free trial & WhatsApp contact boxes */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[#0b1f4d]/15 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d]/10 text-[#0b1f4d]">
                    <Gift className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900">
                      İlk Kayıt Ücretsiz Hakkı
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Yeni kaydolan hesaplar otomatik <strong>{freeTrial.credits} ücretsiz belge hakkı</strong> ile başlar.
                      Değiştirdiğinizde mevcut ücretsiz kullanıcıların limiti de güncellenir.
                    </p>
                  </div>
                </div>
                <form onSubmit={handleSaveFreeTrial} className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={freeTrialInput}
                    onChange={(e) => setFreeTrialInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#0b1f4d] focus:outline-none sm:w-24 sm:flex-initial"
                  />
                  <button
                    type="submit"
                    disabled={savingTrial}
                    className="tp-btn shrink-0 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
                  >
                    {savingTrial ? "Kaydediliyor..." : "Güncelle"}
                  </button>
                </form>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-emerald-600/20 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <MessageCircle className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900">
                      WhatsApp Yönlendirme Numarası
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Kullanıcılar paket seçtiğinde açılan onay penceresinden bu numaraya yönlendirilir.
                      {salesWhatsApp ? (
                        <>
                          {" "}
                          Aktif: <strong className="text-slate-800">{salesWhatsApp}</strong>
                        </>
                      ) : (
                        <>
                          {" "}
                          <span className="font-semibold text-amber-600">Henüz tanımlanmadı.</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <form
                  onSubmit={handleSaveWhatsApp}
                  className="flex w-full items-center gap-1.5 sm:gap-2"
                >
                  <AdminSelect
                    value={salesWhatsAppDial}
                    onChange={setSalesWhatsAppDial}
                    options={WHATSAPP_DIAL_OPTIONS}
                    ariaLabel="Ülke kodu"
                    className="w-[62px] shrink-0 sm:w-[82px]"
                    triggerClassName="!px-2 !gap-0.5 text-xs sm:!px-3 sm:!gap-1.5 sm:text-sm"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={salesWhatsAppLocal}
                    onChange={(e) => setSalesWhatsAppLocal(e.target.value)}
                    placeholder="555 123 45 67"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none sm:px-3"
                  />
                  <button
                    type="submit"
                    disabled={savingWhatsApp}
                    className="tp-btn shrink-0 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-4"
                  >
                    {savingWhatsApp ? "..." : "Güncelle"}
                  </button>
                </form>
              </div>
            </div>

            {/* Packages catalog tabs & add button */}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="Paket kataloğu sekmeleri"
                className="flex w-full rounded-2xl bg-slate-200/70 p-1 ring-1 ring-slate-900/[0.04] sm:inline-flex sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={planCatalogTab === "month"}
                  onClick={() => setPlanCatalogTab("month")}
                  className={`flex-1 cursor-pointer rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition sm:flex-initial sm:px-3.5 sm:text-xs ${
                    planCatalogTab === "month"
                      ? "bg-white text-[#0b1f4d] shadow-xs"
                      : "text-slate-600 hover:text-[#0b1f4d]"
                  }`}
                >
                  Aylık ({monthlyPlans.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={planCatalogTab === "year"}
                  onClick={() => setPlanCatalogTab("year")}
                  className={`flex-1 cursor-pointer rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition sm:flex-initial sm:px-3.5 sm:text-xs ${
                    planCatalogTab === "year"
                      ? "bg-white text-[#0b1f4d] shadow-xs"
                      : "text-slate-600 hover:text-[#0b1f4d]"
                  }`}
                >
                  Yıllık ({yearlyPlans.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={planCatalogTab === "addons"}
                  onClick={() => setPlanCatalogTab("addons")}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition sm:flex-initial sm:gap-1.5 sm:px-3.5 sm:text-xs ${
                    planCatalogTab === "addons"
                      ? "bg-white text-[#0b1f4d] shadow-xs"
                      : "text-slate-600 hover:text-[#0b1f4d]"
                  }`}
                >
                  <Zap className="size-3 shrink-0 text-amber-500 sm:size-3.5" strokeWidth={2.3} />
                  <span className="truncate">Ek Paket ({addons.length})</span>
                </button>
              </div>

              {planCatalogTab === "addons" ? (
                <button
                  type="button"
                  onClick={() => setEditingAddon(null)}
                  className="tp-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e] sm:w-auto"
                >
                  <Plus className="size-4" /> Yeni Ek Paket Ekle
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="tp-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e] sm:w-auto"
                >
                  <Plus className="size-4" /> Yeni Paket Ekle
                </button>
              )}
            </div>

            {planCatalogTab === "addons" ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 px-4 py-3 text-xs text-slate-600">
                  <strong className="font-semibold text-slate-900">
                    Tek Seferlik Aylık Ek Kredi Paketleri:
                  </strong>{" "}
                  Aktif aboneliği olan klinikler tarafından satın alınabilir. Yüklenen ek
                  krediler yalnızca ilgili kullanım ayında geçerlidir ve otomatik yenilenmez.
                </div>
                {addons.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                    Henüz tanımlı ek kredi paketi bulunmuyor.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {addons.map((pack) => {
                      const perCreditMinor =
                        pack.credits > 0 ? Math.round(pack.priceCents / pack.credits) : 0;
                      return (
                        <article
                          key={pack.id}
                          className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white p-5 text-[#0b1f4d] transition ${
                            !pack.isActive
                              ? "opacity-65 ring-1 ring-dashed ring-slate-300 shadow-xs"
                              : "shadow-[0_10px_28px_-20px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.06]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-base font-black tracking-tight text-[#0b1f4d]">
                                {pack.label}
                              </h3>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {!pack.isActive && (
                                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                                    Askıda
                                  </span>
                                )}
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                  Tek Seferlik
                                </span>
                              </div>
                            </div>

                            <div className="mt-3">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black tracking-tight tabular-nums text-[#0b1f4d]">
                                  {formatMoneyCents(pack.priceCents, pack.currency)}
                                </span>
                                <span className="text-xs font-semibold text-slate-400">
                                  / tek seferlik
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] font-bold tabular-nums text-slate-500">
                                {formatMoneyCents(perCreditMinor, pack.currency)} / kredi
                              </p>
                            </div>

                            <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                              <li className="flex items-center gap-2">
                                <Check
                                  className="size-3.5 shrink-0 text-emerald-600"
                                  strokeWidth={2.6}
                                />
                                <span>Bu aya özel +{pack.credits} tedavi planı kredisi</span>
                              </li>
                              <li className="flex items-center gap-2">
                                <Check
                                  className="size-3.5 shrink-0 text-emerald-600"
                                  strokeWidth={2.6}
                                />
                                <span>Anında mevcut kotanıza tanımlanır</span>
                              </li>
                            </ul>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                              <Zap className="size-3.5 text-amber-500" />
                              Satın alınma:{" "}
                              <strong className="text-slate-900">{pack.purchaseCount}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingAddon(pack)}
                              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0b1f4d] px-3.5 text-xs font-bold text-white shadow-sm shadow-[#0b1f4d]/20 transition hover:bg-[#132f6e]"
                            >
                              <Edit3 className="size-3.5" />
                              <span>Düzenle</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div>
                {activeCatalogPlans.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                    Bu faturalama dönemi için tanımlı paket bulunmuyor.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {activeCatalogPlans.map((p) => {
                      const isPro = p.hasPatientPortal;
                      const badgeText =
                        p.has3dViz && p.hasPatientPortal
                          ? "PDF + Web Sunumu"
                          : p.hasPatientPortal
                            ? "Web Sunumu"
                            : "Sadece PDF Sunumu";
                      const quotaLine =
                        p.planQuota < 0
                          ? "Sınırsız belge hakkı"
                          : `Aylık ${p.planQuota} kredi`;

                      if (isPro) {
                        return (
                          <article
                            key={p.id}
                            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1f4d] via-[#13295e] to-[#1e3a78] p-5 text-white shadow-[0_18px_44px_-22px_rgba(11,31,77,0.55)] ${
                              !p.isActive ? "opacity-65 ring-1 ring-dashed ring-rose-300/60" : ""
                            }`}
                          >
                            <div
                              aria-hidden
                              className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-amber-300/15 blur-3xl"
                            />
                            <div className="relative">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#fff7dc] to-[#ffe6a3] text-[#b8860b] shadow-sm">
                                  <Crown className="size-4.5" strokeWidth={2.1} />
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {!p.isActive && (
                                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-200 ring-1 ring-rose-300/30">
                                      Askıda
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 ring-1 ring-white/20">
                                    <Sparkles className="size-3" />
                                    {badgeText}
                                  </span>
                                </div>
                              </div>

                              <h3 className="mt-4 text-lg font-black tracking-tight text-white">
                                {p.name}
                              </h3>
                              {p.description && (
                                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                  {p.description}
                                </p>
                              )}

                              <div className="mt-4 flex items-baseline gap-1">
                                <span className="text-2xl font-black tracking-tight tabular-nums text-white">
                                  {formatMoneyCents(p.priceCents, p.currency)}
                                </span>
                                <span className="text-xs font-semibold text-slate-300/80">
                                  / {p.billingInterval === "year" ? "yıl" : "ay"}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] font-bold text-amber-200">
                                {quotaLine}
                              </p>

                              {p.features.length > 0 && (
                                <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                                  {p.features.map((feat, idx) => (
                                    <li
                                      key={`${p.id}-feat-${idx}`}
                                      className="flex items-start gap-2 text-slate-100"
                                    >
                                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-amber-300">
                                        <Check className="size-2.5" strokeWidth={2.8} />
                                      </span>
                                      <span>{feat}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            <div className="relative mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                                <Users className="size-3.5 text-amber-200" />
                                Aktif kullanıcı:{" "}
                                <strong className="text-white">{p.subscribers}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingPlan(p)}
                                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f5d07a] via-[#f0c56a] to-[#e4ae3d] px-3.5 text-xs font-extrabold text-[#3d2b05] shadow-sm shadow-amber-500/20 transition hover:brightness-105"
                              >
                                <Edit3 className="size-3.5" />
                                Düzenle
                              </button>
                            </div>
                          </article>
                        );
                      }

                      return (
                        <article
                          key={p.id}
                          className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white p-5 transition ${
                            !p.isActive
                              ? "opacity-65 ring-1 ring-dashed ring-slate-300 shadow-xs"
                              : "shadow-[0_14px_36px_-22px_rgba(15,23,42,0.2)] ring-1 ring-slate-900/[0.06]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-[#0b1f4d]">
                                <FileText className="size-4.5" strokeWidth={2} />
                              </div>
                              <div className="flex items-center gap-1.5">
                                {!p.isActive && (
                                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-600">
                                    Askıda
                                  </span>
                                )}
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                  {badgeText}
                                </span>
                              </div>
                            </div>

                            <h3 className="mt-4 text-lg font-black tracking-tight text-[#0b1f4d]">
                              {p.name}
                            </h3>
                            {p.description && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {p.description}
                              </p>
                            )}

                            <div className="mt-4 flex items-baseline gap-1">
                              <span className="text-2xl font-black tracking-tight tabular-nums text-[#0b1f4d]">
                                {formatMoneyCents(p.priceCents, p.currency)}
                              </span>
                              <span className="text-xs font-semibold text-slate-400">
                                / {p.billingInterval === "year" ? "yıl" : "ay"}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] font-bold text-slate-500">
                              {quotaLine}
                            </p>

                            {p.features.length > 0 && (
                              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                                {p.features.map((feat, idx) => (
                                  <li
                                    key={`${p.id}-feat-${idx}`}
                                    className="flex items-start gap-2 text-slate-700"
                                  >
                                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                      <Check className="size-2.5" strokeWidth={2.8} />
                                    </span>
                                    <span>{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                              <Users className="size-3.5 text-[#0b1f4d]" />
                              Aktif kullanıcı:{" "}
                              <strong className="text-slate-900">{p.subscribers}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingPlan(p)}
                              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0b1f4d] px-3.5 text-xs font-bold text-white shadow-sm shadow-[#0b1f4d]/20 transition hover:bg-[#132f6e]"
                            >
                              <Edit3 className="size-3.5" />
                              Düzenle
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB: COMPLAINTS */}
        {tab === "complaints" && (
          <AdminComplaintsTab
            refreshSignal={complaintsRefreshSignal}
            onNotify={notify}
            onOverviewChange={() => void loadOverviewAndPlans()}
          />
        )}

        {/* TAB: ADMINS & AUDIT LOG */}
        {tab === "admins" && (
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <div className="grid min-w-0 gap-4 sm:gap-5 lg:grid-cols-2">
              {/* Admin list */}
              <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                <h2 className="text-sm font-bold text-slate-900">
                  Admin Hesapları ({adminUsers.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ana admin diğer adminleri ekleyebilir ve yönetebilir.
                </p>
                <div className="mt-4 divide-y divide-slate-100">
                  {adminsLoading && adminUsers.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Admin hesapları yükleniyor...
                    </div>
                  ) : adminUsers.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Admin hesabı bulunamadı.
                    </div>
                  ) : (
                    adminUsers.map((a) => (
                      <div
                        key={a.userId}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-slate-900">
                              {a.name}
                            </span>
                            {a.isRootAdmin && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                Ana Admin
                              </span>
                            )}
                            {a.disabled && (
                              <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                Askıda
                              </span>
                            )}
                          </div>
                          <div className="truncate text-xs text-slate-500">{a.email}</div>
                        </div>
                        {initialData.isRootAdmin && !a.isRootAdmin && (
                          <button
                            type="button"
                            onClick={() => setSelectedUserId(a.userId)}
                            className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d]"
                          >
                            Yönet
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Create new admin (root admin only) */}
              <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-2">
                  <UserPlus className="size-4 text-[#0b1f4d]" />
                  <h2 className="text-sm font-bold text-slate-900">Yeni Admin Ekle</h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Sistemde kayıtlı olmayan yeni bir e-posta adresiyle alt admin hesabı oluşturur.
                </p>
                {!initialData.isRootAdmin ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Yeni admin hesabı yalnızca <strong>Ana Admin</strong> tarafından
                    oluşturulabilir.
                  </p>
                ) : (
                  <form
                    onSubmit={handleCreateAdmin}
                    autoComplete="off"
                    noValidate
                    className="mt-4 space-y-3"
                  >
                    {createAdminError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                      >
                        {createAdminError}
                      </div>
                    )}
                    <input
                      required
                      name="new-admin-name"
                      autoComplete="off"
                      minLength={2}
                      maxLength={120}
                      placeholder="Ad Soyad"
                      value={newAdminName}
                      onChange={(e) => {
                        setNewAdminName(e.target.value);
                        if (createAdminError) setCreateAdminError(null);
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                    <input
                      required
                      name="new-admin-email"
                      type="email"
                      autoComplete="off"
                      placeholder="E-posta adresi"
                      value={newAdminEmail}
                      onChange={(e) => {
                        setNewAdminEmail(e.target.value);
                        if (createAdminError) setCreateAdminError(null);
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                    <input
                      required
                      name="new-admin-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      placeholder="Şifre (en az 8 karakter)"
                      value={newAdminPassword}
                      onChange={(e) => {
                        setNewAdminPassword(e.target.value);
                        if (createAdminError) setCreateAdminError(null);
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={creatingAdmin}
                      className="tp-btn w-full rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
                    >
                      {creatingAdmin ? "Oluşturuluyor..." : "Admin Hesabı Oluştur"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Audit log */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5 sm:py-4">
                <Activity className="size-4 text-[#0b1f4d]" />
                <h2 className="text-sm font-bold text-slate-900">
                  İşlem Kayıtları ({auditPage.total})
                </h2>
              </div>

              {/* Mobile list */}
              <div className="divide-y divide-slate-100 md:hidden">
                {adminsLoading && auditPage.items.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-400">
                    İşlem kayıtları yükleniyor...
                  </div>
                ) : auditPage.items.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-400">
                    Henüz işlem kaydı yok.
                  </div>
                ) : (
                  auditPage.items.map((a) => (
                    <div key={a.id} className="space-y-1 p-3.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {auditActionLabel(a.action)}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {formatDateTimeTR(a.createdAt)}
                        </span>
                      </div>
                      <div className="truncate text-slate-700">
                        <span className="text-slate-400">Admin:</span>{" "}
                        {a.adminEmail || a.adminUserId}
                      </div>
                      {a.targetEmail && (
                        <div className="truncate text-slate-500">
                          <span className="text-slate-400">Hedef:</span> {a.targetEmail}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3 font-semibold">Tarih</th>
                      <th className="whitespace-nowrap px-4 py-3 font-semibold">Admin</th>
                      <th className="whitespace-nowrap px-4 py-3 font-semibold">İşlem</th>
                      <th className="whitespace-nowrap px-4 py-3 font-semibold">Hedef Hesap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminsLoading && auditPage.items.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                          İşlem kayıtları yükleniyor...
                        </td>
                      </tr>
                    ) : auditPage.items.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                          Henüz işlem kaydı yok.
                        </td>
                      </tr>
                    ) : (
                      auditPage.items.map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-2.5 text-slate-500">
                            {formatDateTimeTR(a.createdAt)}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-slate-800">
                            {a.adminEmail || a.adminUserId}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">
                            {auditActionLabel(a.action)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-500">
                            {a.targetEmail || "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                total={auditPage.total}
                limit={auditPage.limit}
                offset={auditPage.offset}
                onChange={(nextOffset) => {
                  setAuditOffset(nextOffset);
                  void loadAdminsAndAudit(nextOffset);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedUserId && (
        <UserDetailModal
          userId={selectedUserId}
          currentAdminId={initialData.adminUserId}
          isRootAdmin={initialData.isRootAdmin}
          plans={plans}
          onClose={() => setSelectedUserId(null)}
          onChanged={(msg) => {
            notify(msg);
            void loadOverviewAndPlans();
            void loadUsers();
            if (tab === "admins") void loadAdminsAndAudit();
          }}
        />
      )}

      {editingPlan !== undefined && (
        <PlanEditorModal
          plan={editingPlan ?? undefined}
          defaultBillingInterval={planCatalogTab === "year" ? "year" : "month"}
          onClose={() => setEditingPlan(undefined)}
          onSaved={(msg) => {
            setEditingPlan(undefined);
            notify(msg);
            void loadOverviewAndPlans();
          }}
        />
      )}

      {editingAddon !== undefined && (
        <AddonEditorModal
          addon={editingAddon ?? undefined}
          onClose={() => setEditingAddon(undefined)}
          onSaved={(msg) => {
            setEditingAddon(undefined);
            notify(msg);
            void loadOverviewAndPlans();
          }}
        />
      )}
    </div>
  );
}

function PaginationBar({
  total,
  limit,
  offset,
  onChange,
}: {
  total: number;
  limit: number;
  offset: number;
  onChange: (nextOffset: number) => void;
}) {
  if (total <= limit) return null;
  const from = offset + 1;
  const to = Math.min(total, offset + limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
      <span>
        {from}–{to} / {total} kayıt
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={offset <= 0}
          onClick={() => onChange(Math.max(0, offset - limit))}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="size-3.5" /> Önceki
        </button>
        <button
          type="button"
          disabled={offset + limit >= total}
          onClick={() => onChange(offset + limit)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          Sonraki <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
