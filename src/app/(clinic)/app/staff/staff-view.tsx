"use client";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState, useTransition } from "react";

import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { useUiLocale } from "@/ui/i18n/locale-provider";

type UiLocale = keyof typeof PANEL_DICT;
import { PageHeaderPortal } from "../header-context-slot";
import {
  createStaffAction,
  deleteStaffAction,
  updateStaffAction,
  type StaffMember,
} from "./actions";

const STAFF_COPY: Record<
  UiLocale,
  {
    dateLocale: string;
    counterSuffix: string;
    addBtn: string;
    addBtnShort: string;
    infoTitle: string;
    infoBody: (max: number) => string;
    emptyTitle: string;
    emptyBody: (max: number) => string;
    emptyCta: string;
    unnamed: string;
    active: string;
    passive: string;
    addedPrefix: string;
    editBtn: string;
    activateBtn: string;
    deactivateBtn: string;
    deleteBtn: string;
    limitNote: (max: number) => string;
    createTitle: string;
    createSub: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    titleLabel: string;
    titlePlaceholder: string;
    passwordLabel: string;
    generatePwd: string;
    copyPwd: string;
    passwordHint: string;
    cancel: string;
    creating: string;
    createSubmit: string;
    editTitle: string;
    newPasswordLabel: string;
    newPasswordPlaceholder: string;
    saving: string;
    save: string;
    deleteTitle: string;
    deleteConfirm: (name: string, email: string) => string;
    deleting: string;
    deleteConfirmBtn: string;
    createdMsg: (name: string, email: string) => string;
    updatedMsg: (name: string) => string;
    disabledMsg: (name: string) => string;
    enabledMsg: (name: string) => string;
    deletedMsg: (name: string) => string;
    close: string;
  }
> = {
  tr: {
    dateLocale: "tr-TR",
    counterSuffix: "Çalışan",
    addBtn: "Yeni Çalışan Ekle",
    addBtnShort: "Ekle",
    infoTitle: "Çalışan Hesapları ve Yetki Kapsamı",
    infoBody: (max) =>
      `Kliniğiniz için en fazla ${max} farklı çalışan hesabı oluşturabilirsiniz. Çalışanlar aynı kliniğin tedavi planlarını oluşturabilir, düzenleyebilir ve paylaşabilir. Klinik ayarları, hekimler, fiyat listesi, abonelik paketleri ve çalışan yönetimi yalnızca klinik sahibine açıktır.`,
    emptyTitle: "Henüz çalışan hesabı eklenmemiş",
    emptyBody: (max) =>
      `Ekibinizdeki hekim veya koordinatörler için en fazla ${max} ayrı kullanıcı hesabı oluşturarak tedavi planlarını birlikte yönetebilirsiniz.`,
    emptyCta: "İlk Çalışanı Ekle",
    unnamed: "İsimsiz Çalışan",
    active: "Aktif",
    passive: "Pasif",
    addedPrefix: "Eklendi",
    editBtn: "Düzenle / Şifre",
    activateBtn: "Aktifleştir",
    deactivateBtn: "Pasife Al",
    deleteBtn: "Sil",
    limitNote: (max) =>
      `Maksimum ${max} çalışan limitine ulaştınız. Yeni bir çalışan eklemek için mevcut çalışanlardan birini silebilirsiniz.`,
    createTitle: "Yeni Çalışan Ekle",
    createSub: "Çalışanınız bu e-posta ve şifre ile giriş ekranından doğrudan oturum açabilir.",
    nameLabel: "Ad Soyad *",
    namePlaceholder: "Örn. Dt. Ayşe Yılmaz",
    emailLabel: "E-posta *",
    emailPlaceholder: "ayse@klinik.com",
    titleLabel: "Görev / Unvan (Opsiyonel)",
    titlePlaceholder: "Örn. Hasta Koordinatörü, Diş Hekimi",
    passwordLabel: "Geçici Şifre *",
    generatePwd: "Yeni Şifre Üret",
    copyPwd: "Şifreyi Kopyala",
    passwordHint: "En az 8 karakter. Oluşturduktan sonra bu şifreyi çalışanınızla paylaşın.",
    cancel: "Vazgeç",
    creating: "Oluşturuluyor...",
    createSubmit: "Çalışanı Oluştur",
    editTitle: "Çalışanı Düzenle",
    newPasswordLabel: "Yeni Şifre (Opsiyonel)",
    newPasswordPlaceholder: "Değiştirmek istemiyorsanız boş bırakın",
    saving: "Kaydediliyor...",
    save: "Kaydet",
    deleteTitle: "Çalışanı Sil",
    deleteConfirm: (name, email) =>
      `${name} (${email}) hesabını silmek istediğinize emin misiniz? Bu işlem geri alınamaz; çalışan oturumu kapatılır ve kontenjanda yeni yer açılır.`,
    deleting: "Siliniyor...",
    deleteConfirmBtn: "Evet, Sil",
    createdMsg: (name, email) =>
      `${name} (${email}) çalışan olarak eklendi. Giriş bilgilerini çalışanınızla paylaşabilirsiniz.`,
    updatedMsg: (name) => `${name} bilgileri güncellendi.`,
    disabledMsg: (name) => `${name} pasife alındı ve aktif oturumu kapatıldı.`,
    enabledMsg: (name) => `${name} tekrar aktifleştirildi.`,
    deletedMsg: (name) => `${name} silindi. Çalışan kontenjanında yeni yer açıldı.`,
    close: "Kapat",
  },
  en: {
    dateLocale: "en-US",
    counterSuffix: "Staff",
    addBtn: "Add Staff Member",
    addBtnShort: "Add",
    infoTitle: "Staff Accounts & Permissions",
    infoBody: (max) =>
      `You can create up to ${max} separate staff accounts for your clinic. Staff members can create, edit, and share treatment plans within your clinic workspace. Clinic settings, doctors, pricing, billing, and team management remain owner-only.`,
    emptyTitle: "No staff members yet",
    emptyBody: (max) =>
      `Create up to ${max} separate accounts for your doctors or coordinators to collaborate on treatment plans.`,
    emptyCta: "Add First Staff Member",
    unnamed: "Unnamed Staff",
    active: "Active",
    passive: "Suspended",
    addedPrefix: "Added",
    editBtn: "Edit / Password",
    activateBtn: "Activate",
    deactivateBtn: "Suspend",
    deleteBtn: "Delete",
    limitNote: (max) =>
      `You have reached the maximum of ${max} staff accounts. Delete an existing member to free up a seat.`,
    createTitle: "Add Staff Member",
    createSub: "Your staff member can sign in directly on the login page using this email and password.",
    nameLabel: "Full Name *",
    namePlaceholder: "e.g. Dr. Jane Doe",
    emailLabel: "Email *",
    emailPlaceholder: "jane@clinic.com",
    titleLabel: "Role / Title (Optional)",
    titlePlaceholder: "e.g. Patient Coordinator, Dentist",
    passwordLabel: "Temporary Password *",
    generatePwd: "Generate Password",
    copyPwd: "Copy Password",
    passwordHint: "At least 8 characters. Share this password with your staff member after creating the account.",
    cancel: "Cancel",
    creating: "Creating...",
    createSubmit: "Create Staff",
    editTitle: "Edit Staff Member",
    newPasswordLabel: "New Password (Optional)",
    newPasswordPlaceholder: "Leave blank to keep current password",
    saving: "Saving...",
    save: "Save",
    deleteTitle: "Delete Staff Member",
    deleteConfirm: (name, email) =>
      `Are you sure you want to delete ${name} (${email})? This cannot be undone; active sessions will be revoked and the seat will be freed.`,
    deleting: "Deleting...",
    deleteConfirmBtn: "Yes, Delete",
    createdMsg: (name, email) => `${name} (${email}) has been added. You can now share the credentials.`,
    updatedMsg: (name) => `${name} has been updated.`,
    disabledMsg: (name) => `${name} has been suspended and signed out.`,
    enabledMsg: (name) => `${name} has been reactivated.`,
    deletedMsg: (name) => `${name} has been deleted and a staff seat is now available.`,
    close: "Close",
  },
  ar: {
    dateLocale: "ar-SA",
    counterSuffix: "موظفين",
    addBtn: "إضافة موظف جديد",
    addBtnShort: "إضافة",
    infoTitle: "حسابات الموظفين والصلاحيات",
    infoBody: (max) =>
      `يمكنك إنشاء ما يصل إلى ${max} حسابات موظفين للعيادة. يمكن للموظفين إنشاء خطط العلاج وتعديلها ومشاركتها. تبقى إعدادات العيادة والأطباء والأسعار والاشتراك وإدارة الموظفين لمالك العيادة فقط.`,
    emptyTitle: "لا يوجد موظفون بعد",
    emptyBody: (max) =>
      `أنشئ ما يصل إلى ${max} حسابات منفصلة للأطباء أو المنسقين للتعاون في خطط العلاج.`,
    emptyCta: "إضافة أول موظف",
    unnamed: "موظف بدون اسم",
    active: "نشط",
    passive: "موقوف",
    addedPrefix: "تاريخ الإضافة",
    editBtn: "تعديل / كلمة المرور",
    activateBtn: "تفعيل",
    deactivateBtn: "إيقاف",
    deleteBtn: "حذف",
    limitNote: (max) =>
      `وصلت إلى الحد الأقصى وهو ${max} موظفين. احذف موظفًا حاليًا لإتاحة مقعد جديد.`,
    createTitle: "إضافة موظف جديد",
    createSub: "يمكن للموظف تسجيل الدخول مباشرة باستخدام هذا البريد الإلكتروني وكلمة المرور.",
    nameLabel: "الاسم الكامل *",
    namePlaceholder: "مثال: د. سارة أحمد",
    emailLabel: "البريد الإلكتروني *",
    emailPlaceholder: "sara@clinic.com",
    titleLabel: "المسمى الوظيفي (اختياري)",
    titlePlaceholder: "مثال: منسق مرضى، طبيب أسنان",
    passwordLabel: "كلمة مرور مؤقتة *",
    generatePwd: "إنشاء كلمة مرور",
    copyPwd: "نسخ كلمة المرور",
    passwordHint: "8 أحرف على الأقل. شارك كلمة المرور مع الموظف بعد إنشاء الحساب.",
    cancel: "إلغاء",
    creating: "جارٍ الإنشاء...",
    createSubmit: "إنشاء الحساب",
    editTitle: "تعديل بيانات الموظف",
    newPasswordLabel: "كلمة مرور جديدة (اختياري)",
    newPasswordPlaceholder: "اتركه فارغًا للاحتفاظ بكلمة المرور الحالية",
    saving: "جارٍ الحفظ...",
    save: "حفظ",
    deleteTitle: "حذف الموظف",
    deleteConfirm: (name, email) =>
      `هل أنت متأكد من حذف ${name} (${email})؟ لا يمكن التراجع عن هذا الإجراء وسيتم إنهاء الجلسات النشطة وتحرير المقعد.`,
    deleting: "جارٍ الحذف...",
    deleteConfirmBtn: "نعم، حذف",
    createdMsg: (name, email) => `تمت إضافة ${name} (${email}) بنجاح.`,
    updatedMsg: (name) => `تم تحديث بيانات ${name}.`,
    disabledMsg: (name) => `تم إيقاف ${name} وإنهاء جلسته.`,
    enabledMsg: (name) => `تم إعادة تفعيل ${name}.`,
    deletedMsg: (name) => `تم حذف ${name} وتحرير مقعد جديد.`,
    close: "إغلاق",
  },
  ru: {
    dateLocale: "ru-RU",
    counterSuffix: "Сотрудники",
    addBtn: "Добавить сотрудника",
    addBtnShort: "Добавить",
    infoTitle: "Аккаунты сотрудников и права доступа",
    infoBody: (max) =>
      `Вы можете создать до ${max} отдельных аккаунтов сотрудников. Сотрудники могут создавать, редактировать и отправлять планы лечения. Настройки клиники, врачи, прайс-лист, тариф и управление командой доступны только владельцу.`,
    emptyTitle: "Сотрудников пока нет",
    emptyBody: (max) =>
      `Создайте до ${max} отдельных аккаунтов для врачей или координаторов для совместной работы над планами лечения.`,
    emptyCta: "Добавить первого сотрудника",
    unnamed: "Без имени",
    active: "Активен",
    passive: "Отключён",
    addedPrefix: "Добавлен",
    editBtn: "Изменить / Пароль",
    activateBtn: "Активировать",
    deactivateBtn: "Отключить",
    deleteBtn: "Удалить",
    limitNote: (max) =>
      `Достигнут лимит в ${max} сотрудника. Удалите одного из текущих, чтобы освободить место.`,
    createTitle: "Новый сотрудник",
    createSub: "Сотрудник сможет войти на странице входа с этим email и паролем.",
    nameLabel: "Имя и фамилия *",
    namePlaceholder: "Напр., Д-р Анна Иванова",
    emailLabel: "Email *",
    emailPlaceholder: "anna@clinic.com",
    titleLabel: "Должность (необязательно)",
    titlePlaceholder: "Напр., Координатор, Стоматолог",
    passwordLabel: "Временный пароль *",
    generatePwd: "Сгенерировать",
    copyPwd: "Копировать пароль",
    passwordHint: "Минимум 8 символов. Передайте этот пароль сотруднику после создания.",
    cancel: "Отмена",
    creating: "Создание...",
    createSubmit: "Создать",
    editTitle: "Редактировать сотрудника",
    newPasswordLabel: "Новый пароль (необязательно)",
    newPasswordPlaceholder: "Оставьте пустым, чтобы не менять",
    saving: "Сохранение...",
    save: "Сохранить",
    deleteTitle: "Удалить сотрудника",
    deleteConfirm: (name, email) =>
      `Удалить аккаунт ${name} (${email})? Это действие необратимо; активные сессии будут завершены, а место освободится.`,
    deleting: "Удаление...",
    deleteConfirmBtn: "Да, удалить",
    createdMsg: (name, email) => `Сотрудник ${name} (${email}) добавлен.`,
    updatedMsg: (name) => `Данные сотрудника ${name} обновлены.`,
    disabledMsg: (name) => `Сотрудник ${name} отключён, сессия завершена.`,
    enabledMsg: (name) => `Сотрудник ${name} снова активирован.`,
    deletedMsg: (name) => `Сотрудник ${name} удалён. Слот освобождён.`,
    close: "Закрыть",
  },
};

function generatePassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  const arr = new Uint32Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * chars.length);
    }
  }
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

function formatDate(iso: string, dateLocale: string): string {
  try {
    return new Intl.DateTimeFormat(dateLocale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function StaffView({
  initialMembers,
  maxStaff,
}: {
  initialMembers: StaffMember[];
  maxStaff: number;
}) {
  const { locale } = useUiLocale();
  const nav = PANEL_DICT[locale].nav;
  const t = STAFF_COPY[locale];

  const [members, setMembers] = useState<StaffMember[]>(initialMembers);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [password, setPassword] = useState("");
  const [copiedPwd, setCopiedPwd] = useState(false);

  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [editName, setEditName] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [copiedEditPwd, setCopiedEditPwd] = useState(false);

  const [deleting, setDeleting] = useState<StaffMember | null>(null);

  const count = members.length;
  const limitReached = count >= maxStaff;

  function openCreateModal() {
    setFeedback(null);
    setName("");
    setEmail("");
    setTitle("");
    setPassword(generatePassword());
    setCopiedPwd(false);
    setCreateOpen(true);
  }

  function openEditModal(m: StaffMember) {
    setFeedback(null);
    setEditing(m);
    setEditName(m.name);
    setEditTitle(m.title);
    setEditPassword("");
    setCopiedEditPwd(false);
  }

  async function copyText(text: string, onDone: () => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // ignore clipboard errors
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createStaffAction({ name, email, password, title });
      if (!res.success || !res.data) {
        setFeedback({ type: "err", text: res.error || "Error" });
        return;
      }
      setMembers((prev) => [...prev, res.data!]);
      setCreateOpen(false);
      setFeedback({ type: "ok", text: t.createdMsg(res.data.name, res.data.email) });
    });
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateStaffAction(editing.id, {
        name: editName,
        title: editTitle,
        password: editPassword.trim() ? editPassword : undefined,
      });
      if (!res.success || !res.data) {
        setFeedback({ type: "err", text: res.error || "Error" });
        return;
      }
      setMembers((prev) => prev.map((m) => (m.id === res.data!.id ? res.data! : m)));
      setEditing(null);
      setFeedback({ type: "ok", text: t.updatedMsg(res.data.name) });
    });
  }

  function handleToggleDisabled(m: StaffMember) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateStaffAction(m.id, { disabled: !m.disabled });
      if (!res.success || !res.data) {
        setFeedback({ type: "err", text: res.error || "Error" });
        return;
      }
      setMembers((prev) => prev.map((item) => (item.id === res.data!.id ? res.data! : item)));
      setFeedback({
        type: "ok",
        text: res.data.disabled ? t.disabledMsg(res.data.name) : t.enabledMsg(res.data.name),
      });
    });
  }

  function handleDelete() {
    if (!deleting) return;
    setFeedback(null);
    const target = deleting;
    startTransition(async () => {
      const res = await deleteStaffAction(target.id);
      if (!res.success) {
        setFeedback({ type: "err", text: res.error || "Error" });
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== target.id));
      setDeleting(null);
      setFeedback({ type: "ok", text: t.deletedMsg(target.name) });
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 pb-6">
      <PageHeaderPortal>
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400">{nav.settings}</p>
            <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
              {nav.staff}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${
                limitReached
                  ? "bg-amber-50 text-amber-700 ring-amber-200/80"
                  : "bg-slate-100 text-[#0b1f4d] ring-slate-200/80"
              }`}
            >
              <Users className="size-3.5" />
              {count} / {maxStaff} {t.counterSuffix}
            </span>

            <button
              type="button"
              onClick={openCreateModal}
              disabled={limitReached || isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142d6b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">{t.addBtn}</span>
              <span className="sm:hidden">{t.addBtnShort}</span>
            </button>
          </div>
        </div>
      </PageHeaderPortal>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
              : "border-rose-200 bg-rose-50/80 text-rose-700"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
          )}
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current/60 hover:text-current"
            aria-label={t.close}
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-24px_rgba(15,23,42,0.16)] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d]/[0.06] text-[#0b1f4d]">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#0b1f4d]">{t.infoTitle}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {t.infoBody(maxStaff)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-6">
        {members.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#0b1f4d] shadow-xs ring-1 ring-slate-200/80">
              <UserPlus className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0b1f4d]">{t.emptyTitle}</h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">{t.emptyBody(maxStaff)}</p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142d6b]"
            >
              <Plus className="size-4" />
              {t.emptyCta}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#0b1f4d] text-sm font-bold text-white">
                    {(m.name || m.email).slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-[#0b1f4d]">
                        {m.name || t.unnamed}
                      </p>
                      {m.title && (
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                          {m.title}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${
                          m.disabled
                            ? "bg-rose-50 text-rose-700 ring-rose-200/80"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
                        }`}
                      >
                        {m.disabled ? t.passive : t.active}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {m.email} · {t.addedPrefix}: {formatDate(m.created_at, t.dateLocale)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEditModal(m)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/90 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Pencil className="size-3.5" />
                    {t.editBtn}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleDisabled(m)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition disabled:opacity-50 ${
                      m.disabled
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80 hover:bg-emerald-100/70"
                        : "bg-amber-50 text-amber-800 ring-amber-200/80 hover:bg-amber-100/70"
                    }`}
                  >
                    {m.disabled ? (
                      <>
                        <UserCheck className="size-3.5" />
                        {t.activateBtn}
                      </>
                    ) : (
                      <>
                        <UserMinus className="size-3.5" />
                        {t.deactivateBtn}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleting(m)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 ring-1 ring-rose-200/80 transition hover:bg-rose-100/70 disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                    {t.deleteBtn}
                  </button>
                </div>
              </div>
            ))}

            {limitReached && (
              <p className="mt-1 text-xs font-medium text-amber-700">{t.limitNote(maxStaff)}</p>
            )}
          </div>
        )}
      </section>

      {createOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0b1f4d]">{t.createTitle}</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label={t.close}
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">{t.createSub}</p>

            <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.nameLabel}</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.titleLabel}</label>
                <input
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.titlePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">{t.passwordLabel}</label>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword(generatePassword());
                      setCopiedPwd(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#0b1f4d] hover:underline"
                  >
                    <RefreshCw className="size-3" />
                    {t.generatePwd}
                  </button>
                </div>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setCopiedPwd(false);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(password, () => setCopiedPwd(true))}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    title={t.copyPwd}
                  >
                    {copiedPwd ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{t.passwordHint}</p>
              </div>

              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142d6b] disabled:opacity-50"
                >
                  <UserPlus className="size-4" />
                  {isPending ? t.creating : t.createSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0b1f4d]">{t.editTitle}</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label={t.close}
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">{editing.email}</p>

            <form onSubmit={handleUpdate} className="mt-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.nameLabel}</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.titleLabel}</label>
                <input
                  type="text"
                  maxLength={80}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <KeyRound className="size-3.5" />
                    {t.newPasswordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEditPassword(generatePassword());
                      setCopiedEditPwd(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#0b1f4d] hover:underline"
                  >
                    <RefreshCw className="size-3" />
                    {t.generatePwd}
                  </button>
                </div>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    minLength={editPassword ? 8 : undefined}
                    maxLength={128}
                    value={editPassword}
                    onChange={(e) => {
                      setEditPassword(e.target.value);
                      setCopiedEditPwd(false);
                    }}
                    placeholder={t.newPasswordPlaceholder}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-[#0b1f4d]"
                  />
                  {editPassword && (
                    <button
                      type="button"
                      onClick={() => copyText(editPassword, () => setCopiedEditPwd(true))}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      title={t.copyPwd}
                    >
                      {copiedEditPwd ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="cursor-pointer rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142d6b] disabled:opacity-50"
                >
                  {isPending ? t.saving : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-[#0b1f4d]">{t.deleteTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {t.deleteConfirm(deleting.name, deleting.email)}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDelete}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
              >
                {isPending ? t.deleting : t.deleteConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
