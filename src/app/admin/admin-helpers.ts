export function formatDateTR(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeTR(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatMoneyCents(cents: number, currency = "USD"): string {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatQuota(q: number): string {
  return q < 0 ? "Sınırsız" : String(q);
}

export function roleLabel(role: string): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "clinic":
    case "personal":
      return "Klinik";
    default:
      return role;
  }
}

export function subStatusLabel(status: string): string {
  switch (status) {
    case "active":
      return "Aktif";
    case "trialing":
      return "Ücretsiz";
    case "past_due":
      return "Gecikmiş";
    case "canceled":
      return "İptal";
    case "paused":
      return "Duraklatıldı";
    default:
      return status;
  }
}

export function docStatusLabel(status: string): string {
  return status === "draft" ? "Taslak" : "Hazır";
}

export function auditActionLabel(action: string): string {
  switch (action) {
    case "subscription.update":
      return "Abonelik / Hak Güncellendi";
    case "user.suspend":
      return "Hesap Askıya Alındı";
    case "user.reactivate":
      return "Hesap Aktifleştirildi";
    case "user.reset_password":
      return "Şifre Sıfırlandı";
    case "plan.create":
      return "Yeni Paket Oluşturuldu";
    case "plan.update":
      return "Paket Güncellendi";
    case "addon.create":
      return "Yeni Ek Paket Oluşturuldu";
    case "addon.update":
      return "Ek Paket Güncellendi";
    case "settings.free_trial":
      return "İlk Kayıt Ücretsiz Hak Değiştirildi";
    case "settings.whatsapp":
      return "WhatsApp Numarası Değiştirildi";
    case "admin.create":
      return "Yeni Admin Eklendi";
    case "complaint.update":
      return "Destek Talebi Güncellendi";
    default:
      return action;
  }
}

export function complaintCategoryLabel(category: string): string {
  switch (category) {
    case "complaint":
      return "Şikayet";
    case "bug":
      return "Hata Bildirimi";
    case "suggestion":
      return "Öneri";
    case "billing":
      return "Fatura / Paket";
    case "general":
      return "Genel";
    default:
      return category;
  }
}

export function complaintStatusLabel(status: string): string {
  switch (status) {
    case "open":
      return "Bekliyor";
    case "in_progress":
      return "İncelendi";
    case "resolved":
      return "Çözüldü";
    default:
      return status;
  }
}
