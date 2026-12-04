"use client";

import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { logoutClinicAction } from "@/app/login/actions";
import type {
  AdminAuditEntry,
  AdminDocument,
  AdminFreeTrial,
  AdminOverview,
  AdminPage,
  AdminPlan,
  AdminUserSummary,
} from "@/modules/admin/domain/admin";
import { Mark } from "@/ui/mark";
import {
  createAdminAccountAction,
  fetchAdminAuditLogAction,
  fetchAdminDocumentsAction,
  fetchAdminOverviewAction,
  fetchAdminPlansAction,
  fetchAdminUsersAction,
  updateAdminFreeTrialAction,
  type AdminBootstrapData,
} from "./actions";
import {
  auditActionLabel,
  docStatusLabel,
  formatDateTimeTR,
  formatDateTR,
  formatMoneyCents,
  formatQuota,
  roleLabel,
  subStatusLabel,
} from "./admin-helpers";
import { PlanEditorModal } from "./plan-editor-modal";
import { UserDetailModal } from "./user-detail-modal";

type TabKey = "overview" | "users" | "plans" | "documents" | "admins";

const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { key: "users", label: "Kullanıcılar", icon: Users },
  { key: "plans", label: "Paketler & Haklar", icon: Package },
  { key: "documents", label: "Belgeler", icon: FileText },
  { key: "admins", label: "Yöneticiler & Kayıtlar", icon: ShieldCheck },
];

export function AdminPanelClient({ initialData }: { initialData: AdminBootstrapData }) {
  const [tab, setTab] = useState<TabKey>("overview");
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Core state
  const [overview, setOverview] = useState<AdminOverview>(initialData.overview);
  const [plans, setPlans] = useState<AdminPlan[]>(initialData.plans);
  const [freeTrial, setFreeTrial] = useState<AdminFreeTrial>(initialData.freeTrial);
  const [freeTrialInput, setFreeTrialInput] = useState(String(initialData.freeTrial.credits));
  const [savingTrial, setSavingTrial] = useState(false);

  // Users tab state
  const [usersPage, setUsersPage] = useState<AdminPage<AdminUserSummary>>(initialData.users);
  const [userQuery, setUserQuery] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userPlanId, setUserPlanId] = useState("");
  const [userAccount, setUserAccount] = useState("");
  const [userSort, setUserSort] = useState("created_at");
  const [userOffset, setUserOffset] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Plans tab modal
  const [editingPlan, setEditingPlan] = useState<AdminPlan | null | undefined>(undefined);
  // undefined = closed, null = create new, AdminPlan = edit

  // Documents tab state
  const [docsPage, setDocsPage] = useState<AdminPage<AdminDocument>>({
    items: [],
    total: 0,
    limit: 25,
    offset: 0,
  });
  const [docQuery, setDocQuery] = useState("");
  const [docStatus, setDocStatus] = useState("");
  const [docKind, setDocKind] = useState("");
  const [docOffset, setDocOffset] = useState(0);
  const [docsLoading, setDocsLoading] = useState(false);

  // Admins & Audit tab state
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [auditPage, setAuditPage] = useState<AdminPage<AdminAuditEntry>>({
    items: [],
    total: 0,
    limit: 50,
    offset: 0,
  });
  const [auditOffset, setAuditOffset] = useState(0);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const notify = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    setToast({ kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadOverviewAndPlans = useCallback(async () => {
    const [ovRes, plRes] = await Promise.all([
      fetchAdminOverviewAction(),
      fetchAdminPlansAction(),
    ]);
    if (ovRes.success && ovRes.data) setOverview(ovRes.data);
    if (plRes.success && plRes.data) setPlans(plRes.data);
  }, []);

  const loadUsers = useCallback(
    async (offsetOverride?: number) => {
      setUsersLoading(true);
      const off = offsetOverride ?? userOffset;
      const res = await fetchAdminUsersAction({
        q: userQuery || undefined,
        role: userRole || undefined,
        planId: userPlanId || undefined,
        account: userAccount || undefined,
        sort: userSort,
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
    [userQuery, userRole, userPlanId, userAccount, userSort, userOffset, notify]
  );

  const loadDocuments = useCallback(
    async (offsetOverride?: number) => {
      setDocsLoading(true);
      const off = offsetOverride ?? docOffset;
      const res = await fetchAdminDocumentsAction({
        q: docQuery || undefined,
        status: docStatus || undefined,
        kind: docKind || undefined,
        limit: 25,
        offset: off,
      });
      setDocsLoading(false);
      if (res.success && res.data) {
        setDocsPage(res.data);
      } else if (res.error) {
        notify(res.error, "err");
      }
    },
    [docQuery, docStatus, docKind, docOffset, notify]
  );

  const loadAdminsAndAudit = useCallback(
    async (offsetOverride?: number) => {
      const off = offsetOverride ?? auditOffset;
      const [admRes, audRes] = await Promise.all([
        fetchAdminUsersAction({ role: "admin", limit: 100, offset: 0 }),
        fetchAdminAuditLogAction(30, off),
      ]);
      if (admRes.success && admRes.data) setAdminUsers(admRes.data.items);
      if (audRes.success && audRes.data) setAuditPage(audRes.data);
    },
    [auditOffset]
  );

  useEffect(() => {
    if (tab === "documents") void loadDocuments();
    if (tab === "admins") void loadAdminsAndAudit();
  }, [tab, loadDocuments, loadAdminsAndAudit]);

  const handleGlobalRefresh = async () => {
    setRefreshing(true);
    await loadOverviewAndPlans();
    if (tab === "users") await loadUsers();
    if (tab === "documents") await loadDocuments();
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

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    const res = await createAdminAccountAction({
      name: newAdminName.trim(),
      email: newAdminEmail.trim(),
      password: newAdminPassword,
    });
    setCreatingAdmin(false);
    if (!res.success) {
      notify(res.error || "Yeni admin eklenemedi.", "err");
      return;
    }
    setNewAdminName("");
    setNewAdminEmail("");
    setNewAdminPassword("");
    await Promise.all([loadAdminsAndAudit(0), loadOverviewAndPlans()]);
    notify("Yeni admin hesabı oluşturuldu.");
  };

  const maxBreakdown = Math.max(
    1,
    ...overview.planBreakdown.map((item) => item.users)
  );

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

        <nav className="flex items-center justify-around gap-1 lg:flex-1 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`tp-nav-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold lg:text-sm ${
                  active
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="hidden truncate lg:inline">{item.label}</span>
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
      <div className="relative flex min-h-dvh flex-col gap-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-3 lg:pb-8 lg:pl-[17.5rem] lg:pr-6 lg:pt-5">
        {/* Top Bar */}
        <header className="relative z-20 flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-2.5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:px-6">
          <div>
            <h1 className="text-base font-bold text-slate-900 sm:text-lg">
              {NAV_ITEMS.find((i) => i.key === tab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              Tüm kullanıcı hesapları, paketler, haklar ve platform yönetimi
            </p>
          </div>
          <div className="flex items-center gap-2">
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
            className={`fixed right-5 top-5 z-[80] rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${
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
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Toplam Hesap"
                value={overview.totalUsers}
                sub={`${overview.clinicUsers} Klinik · ${overview.personalUsers} Bireysel · ${overview.adminUsers} Admin`}
                badge={`+${overview.newUsers7d} (7g)`}
              />
              <StatCard
                label="Toplam Belge"
                value={overview.documentsTotal}
                sub={`${overview.documentsReady} hazır · +${overview.documents30d} (30g)`}
                badge={`+${overview.documents7d} (7g)`}
              />
              <StatCard
                label="Aktif Ücretli / Deneme"
                value={`${overview.paidUsers} / ${overview.trialUsers}`}
                sub={`${overview.expiredSubscriptions} süresi dolmuş · ${overview.noSubscriptionUsers} paketsiz`}
              />
              <StatCard
                label="Askıdaki Hesaplar"
                value={overview.disabledUsers}
                sub={`+${overview.newUsers30d} yeni hesap (30g)`}
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {/* Plan breakdown */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
                <h2 className="text-sm font-bold text-slate-900">Paket Dağılımı</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Kayıtlı hesapların kullandığı paketlere göre dağılımı
                </p>
                <div className="mt-4 space-y-3">
                  {overview.planBreakdown.map((item) => {
                    const pct = Math.round((item.users / maxBreakdown) * 100);
                    return (
                      <div key={item.planId}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">
                            {item.planName}{" "}
                            <span className="text-slate-400">({item.planId})</span>
                          </span>
                          <span className="font-bold text-slate-900">
                            {item.users} hesap
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0b1f4d]"
                            style={{ width: `${Math.max(item.users > 0 ? 4 : 0, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Free Trial Credits */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#0b1f4d]/10 text-[#0b1f4d]">
                    <Gift className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      İlk Kayıt Ücretsiz Hakkı
                    </h2>
                    <p className="text-xs text-slate-500">
                      Şu an: <strong>{freeTrial.credits} ücretsiz hak</strong>
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Yeni kaydolan hesaplara otomatik tanımlanan ücretsiz tedavi planı hakkı.
                  Değişiklik mevcut deneme hesaplarına da anında yansır.
                </p>
                <form onSubmit={handleSaveFreeTrial} className="mt-4 flex gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={freeTrialInput}
                    onChange={(e) => setFreeTrialInput(e.target.value)}
                    className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingTrial}
                    className="tp-btn flex-1 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
                  >
                    {savingTrial ? "Güncelleniyor..." : "Hakkı Güncelle"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB: USERS */}
        {tab === "users" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div className="relative lg:col-span-2">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="E-posta veya klinik adı ara..."
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setUserOffset(0);
                        void loadUsers(0);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#0b1f4d] focus:outline-none"
                  />
                </div>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                >
                  <option value="">Tüm Roller</option>
                  <option value="clinic">Klinik</option>
                  <option value="personal">Bireysel</option>
                  <option value="admin">Admin</option>
                </select>
                <select
                  value={userPlanId}
                  onChange={(e) => setUserPlanId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                >
                  <option value="">Tüm Paketler</option>
                  <option value="none">Paketsiz</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={userAccount}
                  onChange={(e) => setUserAccount(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                >
                  <option value="">Tüm Hesaplar</option>
                  <option value="active">Aktif</option>
                  <option value="disabled">Askıda</option>
                </select>
                <div className="flex gap-2">
                  <select
                    value={userSort}
                    onChange={(e) => setUserSort(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                  >
                    <option value="created_at">Yeni Kayıt</option>
                    <option value="documents">Belge Sayısı</option>
                    <option value="used">Kullanılan Hak</option>
                    <option value="name">İsim</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setUserOffset(0);
                      void loadUsers(0);
                    }}
                    className="rounded-xl bg-[#0b1f4d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14306e]"
                  >
                    Filtrele
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Hesap / E-posta</th>
                      <th className="px-4 py-3 font-semibold">Rol</th>
                      <th className="px-4 py-3 font-semibold">Paket</th>
                      <th className="px-4 py-3 font-semibold">Haklar (Kalan / Toplam)</th>
                      <th className="px-4 py-3 font-semibold">Belgeler</th>
                      <th className="px-4 py-3 font-semibold">Kayıt</th>
                      <th className="px-4 py-3 text-right font-semibold">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersLoading ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                          Kullanıcılar yükleniyor...
                        </td>
                      </tr>
                    ) : usersPage.items.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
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
                          <td className="px-4 py-3">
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
                          <td className="px-4 py-3">
                            {u.role === "admin" ? (
                              <span className="text-slate-400">—</span>
                            ) : u.subscription ? (
                              <div>
                                <div className="font-semibold text-slate-800">
                                  {u.subscription.planName}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-medium ${
                                      u.subscription.isExpired
                                        ? "bg-rose-50 text-rose-700"
                                        : u.subscription.isTrial
                                          ? "bg-amber-50 text-amber-700"
                                          : "bg-emerald-50 text-emerald-700"
                                    }`}
                                  >
                                    {u.subscription.isExpired
                                      ? "Süresi Doldu"
                                      : subStatusLabel(u.subscription.status)}
                                  </span>
                                  <span className="text-slate-400">
                                    {formatDateTR(u.subscription.currentPeriodEnd)}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">Paketsiz</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {u.subscription ? (
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {formatQuota(u.subscription.quotaRemaining)} kalan{" "}
                                  <span className="font-normal text-slate-400">
                                    / {formatQuota(u.subscription.planQuota)}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Kullanılan: {u.subscription.plansCreatedCount}
                                  {u.subscription.bonusPlanQuota > 0
                                    ? ` · Bonus: +${u.subscription.bonusPlanQuota}`
                                    : ""}
                                  {u.subscription.webPresentationQuota !== 0
                                    ? ` · Web: ${u.subscription.webPresentationsCreatedCount}/${formatQuota(u.subscription.webPresentationQuota)}`
                                    : ""}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              {u.documentsTotal} belge
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {u.documentsReady} hazır · {u.patientsCount} hasta
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {formatDateTR(u.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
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
          <div className="space-y-5">
            {/* Free trial box */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#0b1f4d]/15 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d]/10 text-[#0b1f4d]">
                  <Gift className="size-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    İlk Kayıt Ücretsiz Deneme Hakkı
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Yeni kaydolan hesaplar otomatik <strong>{freeTrial.credits} ücretsiz belge hakkı</strong> ile başlar.
                    Değiştirdiğinizde mevcut deneme kullanıcılarının limiti de güncellenir.
                  </p>
                </div>
              </div>
              <form onSubmit={handleSaveFreeTrial} className="flex shrink-0 items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={freeTrialInput}
                  onChange={(e) => setFreeTrialInput(e.target.value)}
                  className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#0b1f4d] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingTrial}
                  className="tp-btn rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e] disabled:opacity-50"
                >
                  {savingTrial ? "Kaydediliyor..." : "Güncelle"}
                </button>
              </form>
            </div>

            {/* Packages catalog header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Paket Kataloğu ({plans.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Fiyat, aylık hak, web sunumu ve özellikleri buradan düzenleyebilirsiniz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="tp-btn inline-flex items-center gap-1.5 rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e]"
              >
                <Plus className="size-4" /> Yeni Paket Ekle
              </button>
            </div>

            {/* Plans grid */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ${
                    p.isActive ? "border-slate-200/80" : "border-dashed border-slate-300 opacity-85"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              p.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {p.isActive ? "Satışta" : "Pasif / Sistem"}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {p.id} · {p.tier}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingPlan(p)}
                        className="tp-icon-btn rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-[#0b1f4d] hover:text-[#0b1f4d]"
                        title="Paketi Düzenle"
                      >
                        <Edit3 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-slate-900">
                        {formatMoneyCents(p.priceCents, p.currency)}
                      </span>
                      <span className="text-xs text-slate-400">
                        / {p.billingInterval === "year" ? "yıl" : "ay"}
                      </span>
                    </div>

                    {p.description && (
                      <p className="mt-2 text-xs text-slate-500">{p.description}</p>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                      <div>
                        <div className="text-slate-400">Belge Hakkı</div>
                        <div className="font-bold text-slate-900">
                          {formatQuota(p.planQuota)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Web Sunumu</div>
                        <div className="font-bold text-slate-900">
                          {p.webPresentationQuota === 0
                            ? "Yok"
                            : formatQuota(p.webPresentationQuota)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      {p.has3dViz && (
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                          3D Simülasyon
                        </span>
                      )}
                      {p.hasPatientPortal && (
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                          Hasta Portalı
                        </span>
                      )}
                      {p.hasTelemetry && (
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-700">
                          Analitik
                        </span>
                      )}
                      {p.hasDigitalSignature && (
                        <span className="rounded-md bg-purple-50 px-2 py-0.5 font-medium text-purple-700">
                          Dijital İmza
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>
                      Aktif kullanıcı: <strong className="text-slate-900">{p.subscribers}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingPlan(p)}
                      className="font-semibold text-[#0b1f4d] hover:underline"
                    >
                      Düzenle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: DOCUMENTS */}
        {tab === "documents" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="relative lg:col-span-2">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Belge başlığı, klinik veya e-posta ara..."
                    value={docQuery}
                    onChange={(e) => setDocQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setDocOffset(0);
                        void loadDocuments(0);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#0b1f4d] focus:outline-none"
                  />
                </div>
                <select
                  value={docStatus}
                  onChange={(e) => setDocStatus(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                >
                  <option value="">Tüm Durumlar</option>
                  <option value="draft">Taslak</option>
                  <option value="ready">Hazır</option>
                  <option value="sent">Gönderildi</option>
                  <option value="viewed">Görüntülendi</option>
                  <option value="accepted">Onaylandı</option>
                  <option value="expired">Süresi Doldu</option>
                </select>
                <select
                  value={docKind}
                  onChange={(e) => setDocKind(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                >
                  <option value="">Tüm Türler</option>
                  <option value="classic">Classic</option>
                  <option value="ultimate">Ultimate</option>
                  <option value="both">Both</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setDocOffset(0);
                    void loadDocuments(0);
                  }}
                  className="rounded-xl bg-[#0b1f4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14306e]"
                >
                  Filtrele
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Belge</th>
                      <th className="px-4 py-3 font-semibold">Klinik / Hesap</th>
                      <th className="px-4 py-3 font-semibold">Tür</th>
                      <th className="px-4 py-3 font-semibold">Durum</th>
                      <th className="px-4 py-3 font-semibold">Tutar</th>
                      <th className="px-4 py-3 font-semibold">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {docsLoading ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Belgeler yükleniyor...
                        </td>
                      </tr>
                    ) : docsPage.items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Belge bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      docsPage.items.map((d) => (
                        <tr key={d.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {d.title || "İsimsiz Plan"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-800">{d.workspaceName}</div>
                            <div className="text-[11px] text-slate-400">{d.ownerEmail}</div>
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-600">{d.kind}</td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                              {docStatusLabel(d.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {formatMoneyCents(d.totalsGrand, d.currency)}
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {formatDateTimeTR(d.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                total={docsPage.total}
                limit={docsPage.limit}
                offset={docsPage.offset}
                onChange={(nextOffset) => {
                  setDocOffset(nextOffset);
                  void loadDocuments(nextOffset);
                }}
              />
            </div>
          </div>
        )}

        {/* TAB: ADMINS & AUDIT LOG */}
        {tab === "admins" && (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Admin list */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900">
                  Admin Hesapları ({adminUsers.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ana admin diğer adminleri ekleyebilir ve yönetebilir.
                </p>
                <div className="mt-4 divide-y divide-slate-100">
                  {adminUsers.map((a) => (
                    <div
                      key={a.userId}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900">
                            {a.name}
                          </span>
                          {a.isRootAdmin && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              Ana Admin
                            </span>
                          )}
                          {a.disabled && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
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
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0b1f4d]"
                        >
                          Yönet
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Create new admin (root admin only) */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <UserPlus className="size-4 text-[#0b1f4d]" />
                  <h2 className="text-sm font-bold text-slate-900">Yeni Admin Ekle</h2>
                </div>
                {!initialData.isRootAdmin ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Yeni admin hesabı yalnızca <strong>Ana Admin</strong> tarafından
                    oluşturulabilir.
                  </p>
                ) : (
                  <form onSubmit={handleCreateAdmin} className="mt-4 space-y-3">
                    <input
                      required
                      placeholder="Ad Soyad"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder="E-posta adresi"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0b1f4d] focus:outline-none"
                    />
                    <input
                      required
                      type="password"
                      minLength={8}
                      placeholder="Şifre (en az 8 karakter)"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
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
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
                <Activity className="size-4 text-[#0b1f4d]" />
                <h2 className="text-sm font-bold text-slate-900">
                  İşlem Kayıtları ({auditPage.total})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Tarih</th>
                      <th className="px-4 py-3 font-semibold">Admin</th>
                      <th className="px-4 py-3 font-semibold">İşlem</th>
                      <th className="px-4 py-3 font-semibold">Hedef Hesap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditPage.items.length === 0 ? (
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
          onClose={() => setEditingPlan(undefined)}
          onSaved={(msg) => {
            setEditingPlan(undefined);
            notify(msg);
            void loadOverviewAndPlans();
          }}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  badge,
}: {
  label: string;
  value: string | number;
  sub: string;
  badge?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        {badge && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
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
    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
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
