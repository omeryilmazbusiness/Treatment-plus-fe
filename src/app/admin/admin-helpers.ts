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
      return "Klinik";
    case "personal":
      return "Bireysel";
    default:
      return role;
  }
}

export function subStatusLabel(status: string): string {
  switch (status) {
    case "active":
      return "Aktif";
    case "trialing":
      return "Deneme";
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
  switch (status) {
    case "draft":
      return "Taslak";
    case "ready":
      return "Hazır";
    case "sent":
      return "Gönderildi";
    case "viewed":
      return "Görüntülendi";
    case "accepted":
      return "Onaylandı";
    case "expired":
      return "Süresi Doldu";
    default:
      return status;
  }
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
    case "settings.free_trial":
      return "İlk Kayıt Ücretsiz Hak Değiştirildi";
    case "admin.create":
      return "Yeni Admin Eklendi";
    default:
      return action;
  }
}
