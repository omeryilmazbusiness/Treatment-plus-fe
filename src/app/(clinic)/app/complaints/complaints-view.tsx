"use client";

import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  LifeBuoy,
  Send,
} from "lucide-react";
import { useState, useTransition } from "react";

import type {
  AdminComplaint,
  ComplaintCategory,
  ComplaintStatus,
} from "@/modules/admin/domain/admin";
import { PANEL_DICT } from "@/ui/i18n/dictionaries/panel";
import { localeToIntl, useUiLocale } from "@/ui/i18n/locale-provider";
import type { Locale } from "@/shared/locale";
import { submitComplaintAction } from "../actions";
import { PageHeaderPortal } from "../header-context-slot";

const CATEGORY_VALUES: ComplaintCategory[] = [
  "complaint",
  "bug",
  "suggestion",
  "billing",
  "general",
];

const STATUS_BADGE: Record<ComplaintStatus, string> = {
  open: "bg-amber-50 text-amber-700 ring-amber-200/80",
  in_progress: "bg-blue-50 text-blue-700 ring-blue-200/80",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
};

interface SupportCopy {
  newTicketTitle: string;
  categoryLabel: string;
  categories: Record<ComplaintCategory, string>;
  statuses: Record<ComplaintStatus, string>;
  subjectLabel: string;
  subjectPlaceholder: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  subjectMinError: string;
  messageMinError: string;
  submitError: string;
  submitSuccess: string;
  yourTicketsTitle: string;
  recordCount: (n: number) => string;
  emptyTitle: string;
  emptyDesc: string;
  adminNotePrefix: string;
}

const SUPPORT_COPY: Record<Locale, SupportCopy> = {
  tr: {
    newTicketTitle: "Yeni Destek Talebi",
    categoryLabel: "Kategori",
    categories: {
      complaint: "Şikayet",
      bug: "Hata Bildirimi",
      suggestion: "Öneri",
      billing: "Fatura / Paket",
      general: "Genel",
    },
    statuses: {
      open: "Bekliyor",
      in_progress: "İncelendi",
      resolved: "Çözüldü",
    },
    subjectLabel: "Konu",
    subjectPlaceholder: "Örn: PDF çıktısında logo hizalama sorunu",
    descriptionLabel: "Açıklama",
    descriptionPlaceholder: "Yaşadığınız sorunu, beklentinizi veya önerinizi detaylı şekilde yazın...",
    submitLabel: "Talebi Gönder",
    submittingLabel: "Gönderiliyor...",
    subjectMinError: "Lütfen en az 2 karakterlik bir konu başlığı girin.",
    messageMinError: "Lütfen en az 5 karakterlik bir açıklama yazın.",
    submitError: "Bildiri gönderilirken bir hata oluştu.",
    submitSuccess: "Destek talebiniz başarıyla iletildi. Ekibimiz en kısa sürede inceleyecektir.",
    yourTicketsTitle: "Destek Talepleriniz",
    recordCount: (n) => `${n} kayıt`,
    emptyTitle: "Henüz bir destek talebi göndermediniz",
    emptyDesc: "Sol taraftaki formu kullanarak destek talebi, hata bildirimi veya önerilerinizi bize ulaştırabilirsiniz.",
    adminNotePrefix: "Yönetici Notu: ",
  },
  en: {
    newTicketTitle: "New Support Request",
    categoryLabel: "Category",
    categories: {
      complaint: "Complaint",
      bug: "Bug Report",
      suggestion: "Suggestion",
      billing: "Billing / Plan",
      general: "General",
    },
    statuses: {
      open: "Pending",
      in_progress: "In Review",
      resolved: "Resolved",
    },
    subjectLabel: "Subject",
    subjectPlaceholder: "e.g., Logo alignment issue in PDF export",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Describe the issue, expectation, or suggestion in detail...",
    submitLabel: "Submit Request",
    submittingLabel: "Submitting...",
    subjectMinError: "Please enter a subject of at least 2 characters.",
    messageMinError: "Please enter a description of at least 5 characters.",
    submitError: "An error occurred while submitting your request.",
    submitSuccess: "Your support request has been submitted. Our team will review it shortly.",
    yourTicketsTitle: "Your Support Requests",
    recordCount: (n) => `${n} ${n === 1 ? "record" : "records"}`,
    emptyTitle: "You haven't submitted any support requests yet",
    emptyDesc: "Use the form on the left to send us a support request, bug report, or suggestion.",
    adminNotePrefix: "Admin Note: ",
  },
  ru: {
    newTicketTitle: "Новое обращение в поддержку",
    categoryLabel: "Категория",
    categories: {
      complaint: "Жалоба",
      bug: "Сообщение об ошибке",
      suggestion: "Предложение",
      billing: "Оплата / Тариф",
      general: "Общее",
    },
    statuses: {
      open: "Ожидает",
      in_progress: "На рассмотрении",
      resolved: "Решено",
    },
    subjectLabel: "Тема",
    subjectPlaceholder: "Напр.: Проблема с выравниванием логотипа в PDF",
    descriptionLabel: "Описание",
    descriptionPlaceholder: "Подробно опишите проблему, пожелание или предложение...",
    submitLabel: "Отправить обращение",
    submittingLabel: "Отправка...",
    subjectMinError: "Пожалуйста, введите тему длиной не менее 2 символов.",
    messageMinError: "Пожалуйста, введите описание длиной не менее 5 символов.",
    submitError: "Произошла ошибка при отправке обращения.",
    submitSuccess: "Ваше обращение успешно отправлено. Наша команда рассмотрит его в ближайшее время.",
    yourTicketsTitle: "Ваши обращения",
    recordCount: (n) => `${n} зап.`,
    emptyTitle: "Вы ещё не отправляли обращений в поддержку",
    emptyDesc: "Используйте форму слева, чтобы отправить запрос в поддержку, сообщить об ошибке или оставить предложение.",
    adminNotePrefix: "Комментарий администратора: ",
  },
  ar: {
    newTicketTitle: "طلب دعم جديد",
    categoryLabel: "الفئة",
    categories: {
      complaint: "شكوى",
      bug: "الإبلاغ عن خطأ",
      suggestion: "اقتراح",
      billing: "الفواتير / الباقة",
      general: "عام",
    },
    statuses: {
      open: "قيد الانتظار",
      in_progress: "قيد المراجعة",
      resolved: "تم الحل",
    },
    subjectLabel: "الموضوع",
    subjectPlaceholder: "مثال: مشكلة محاذاة الشعار في ملف PDF",
    descriptionLabel: "الوصف",
    descriptionPlaceholder: "اكتب تفاصيل المشكلة أو الاقتراح بوضوح...",
    submitLabel: "إرسال الطلب",
    submittingLabel: "جارٍ الإرسال...",
    subjectMinError: "يرجى إدخال موضوع لا يقل عن حرفين.",
    messageMinError: "يرجى إدخال وصف لا يقل عن 5 أحرف.",
    submitError: "حدث خطأ أثناء إرسال الطلب.",
    submitSuccess: "تم إرسال طلب الدعم بنجاح. سيقوم فريقنا بمراجعته في أقرب وقت.",
    yourTicketsTitle: "طلبات الدعم الخاصة بك",
    recordCount: (n) => `${n} سجل`,
    emptyTitle: "لم ترسل أي طلب دعم بعد",
    emptyDesc: "استخدم النموذج للتواصل معنا بشأن طلب دعم أو بلاغ خطأ أو اقتراح.",
    adminNotePrefix: "ملاحظة الإدارة: ",
  },
};

interface FaqEntry {
  question: string;
  answer: string;
}

const FAQ_COPY: Record<
  "tr" | "en" | "ar" | "ru",
  { title: string; subtitle: string; items: FaqEntry[] }
> = {
  tr: {
    title: "Sıkça Sorulan Sorular",
    subtitle: "Treatment+ kullanımıyla ilgili en çok merak edilen konulara hızlı yanıtlar.",
    items: [
      {
        question: "Tedavi planını PDF olarak nasıl indirebilirim?",
        answer:
          "Tedavi planını tamamladıktan sonra Sunum sekmesine geçip \"PDF İndir\" butonuna tıklayabilirsiniz. İndirilen PDF, önizlemede gördüğünüz klinik logosu, renk paleti, odontogram ve seans detaylarıyla birebir aynı şablonda hazırlanır.",
      },
      {
        question: "Hasta ile interaktif 3D web sunumunu nasıl paylaşırım?",
        answer:
          "Sunum sekmesindeki \"Sunum Linki Oluştur\" butonunu kullanarak hastaya özel güvenli bağlantı üretebilirsiniz. Hasta bu bağlantıyı telefon veya bilgisayardan herhangi bir uygulama kurmadan açıp 3D simülasyonu inceleyebilir.",
      },
      {
        question: "Klinik logosu, hekim profili ve belge temasını nereden değiştirebilirim?",
        answer:
          "Ayarlar > Klinik sayfasından kliniğinizin logosunu, kapak ve laboratuvar görsellerini, karşılama metnini ve renk paletini düzenleyebilirsiniz. Hekim bilgilerini ise Ayarlar > Hekimler sekmesinden yönetebilirsiniz.",
      },
      {
        question: "Fiyat listemi ve tedavi kalemlerimi nasıl güncellerim?",
        answer:
          "Ayarlar > Fiyatlar bölümünden tedavi kalemlerinizi, birim fiyatlarınızı ve para birimini tanımlayabilirsiniz. Yeni bir tedavi planı oluştururken tanımlı fiyatlarınız otomatik olarak gelir.",
      },
      {
        question: "Hangi dillerde hasta sunumu ve PDF hazırlayabilirim?",
        answer:
          "Türkçe, İngilizce, Arapça ve Rusça dillerinde hem interaktif web sunumu hem de PDF tedavi planı oluşturabilirsiniz. Plan ayarlarından hedef dili seçmeniz yeterlidir.",
      },
      {
        question: "Paketim ve plan oluşturma haklarımı nereden takip edebilirim?",
        answer:
          "Ayarlar > Paket sekmesinden mevcut abonelik planınızı, kalan kredi/plan haklarınızı ve kullanım özetinizi anlık olarak görebilirsiniz.",
      },
      {
        question: "Hasta verileri güvende mi?",
        answer:
          "Evet. Her kliniğin verileri diğer kliniklerden tamamen izole edilir ve hasta paylaşım bağlantıları yalnızca yetkili token ile erişilebilir şekilde korunur.",
      },
    ],
  },
  en: {
    title: "Frequently Asked Questions",
    subtitle: "Quick answers to the most common questions about using Treatment+.",
    items: [
      {
        question: "How do I download a treatment plan as a PDF?",
        answer:
          "Once your treatment plan is ready, open the Presentation tab and click \"Download PDF\". The exported PDF matches the preview with your clinic logo, palette, odontogram, and visit details.",
      },
      {
        question: "How do I share the interactive 3D web presentation with a patient?",
        answer:
          "Use the \"Create Presentation Link\" button in the Presentation tab to generate a secure patient link. Patients can view the 3D simulation directly in their browser without installing any app.",
      },
      {
        question: "Where can I customize our clinic logo, doctors, and document theme?",
        answer:
          "Go to Settings > Clinic to update your logo, cover/lab imagery, welcome text, and color palette. Manage doctor profiles under Settings > Doctors.",
      },
      {
        question: "How do I update my price list and treatment catalog?",
        answer:
          "Configure your treatments, unit prices, and currency under Settings > Pricing. Your catalog prices are automatically available when building new plans.",
      },
      {
        question: "Which languages are supported for PDFs and presentations?",
        answer:
          "You can generate both interactive web presentations and PDF booklets in Turkish, English, Arabic, and Russian by selecting the target language in the plan settings.",
      },
      {
        question: "Where can I check my subscription and remaining credits?",
        answer:
          "Open Settings > Billing to view your active subscription plan, remaining plan quota/credits, and usage summary.",
      },
    ],
  },
  ar: {
    title: "الأسئلة الشائعة",
    subtitle: "إجابات سريعة على أكثر الأسئلة شيوعاً حول استخدام Treatment+.",
    items: [
      {
        question: "كيف يمكنني تنزيل خطة العلاج بصيغة PDF؟",
        answer:
          "بعد إكمال خطة العلاج، انتقل إلى تبويب العرض التقديمي واضغط على زر تنزيل PDF. يتم إنشاء الملف مطابقاً للمعاينة بشعار العيادة والألوان وتفاصيل الجلسات.",
      },
      {
        question: "كيف أشارك العرض التفاعلي ثلاثي الأبعاد مع المريض؟",
        answer:
          "من تبويب العرض التقديمي اضغط على إنشاء رابط العرض لإرسال رابط آمن للمريض يفتح مباشرة في المتصفح دون الحاجة لتثبيت تطبيق.",
      },
      {
        question: "أين يمكنني تعديل شعار العيادة والأطباء والألوان؟",
        answer:
          "من الإعدادات > العيادة يمكنك تعديل الشعار والصور والألوان، ومن الإعدادات > الأطباء يمكنك إدارة ملفات الأطباء.",
      },
      {
        question: "ما هي اللغات المدعومة في العروض وملفات PDF؟",
        answer:
          "يدعم النظام اللغات العربية والتركية والإنجليزية والروسية لكل من العرض التفاعلي وملفات PDF.",
      },
    ],
  },
  ru: {
    title: "Часто задаваемые вопросы",
    subtitle: "Быстрые ответы на популярные вопросы о работе с Treatment+.",
    items: [
      {
        question: "Как скачать план лечения в формате PDF?",
        answer:
          "После завершения плана откройте вкладку презентации и нажмите «Скачать PDF». Файл формируется точно по шаблону из предпросмотра с логотипом, палитрой и этапами лечения.",
      },
      {
        question: "Как поделиться интерактивной 3D-презентацией с пациентом?",
        answer:
          "Нажмите «Создать ссылку на презентацию» во вкладке презентации. Пациент сможет открыть 3D-симуляцию в браузере без установки приложений.",
      },
      {
        question: "Где настроить логотип клиники, врачей и прайс-лист?",
        answer:
          "Логотип, изображения и цветовую палитру можно изменить в разделе Настройки > Клиника, врачей — в разделе Врачи, а цены — в разделе Прайс-лист.",
      },
      {
        question: "Какие языки поддерживаются для PDF и презентаций?",
        answer:
          "Поддерживаются русский, турецкий, английский и арабский языки как для PDF, так и для веб-презентаций.",
      },
    ],
  },
};

function formatDateTime(iso: string, intlLocale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function ComplaintsView({
  clinicName,
  initialComplaints,
}: {
  clinicName: string;
  initialComplaints: AdminComplaint[];
}) {
  const { locale } = useUiLocale();
  const intlLocale = localeToIntl(locale);
  const nav = PANEL_DICT[locale].nav;
  const t = SUPPORT_COPY[locale] ?? SUPPORT_COPY.tr;

  const [complaints, setComplaints] = useState<AdminComplaint[]>(initialComplaints);
  const [category, setCategory] = useState<ComplaintCategory>("complaint");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const faq = FAQ_COPY[locale] ?? FAQ_COPY.tr;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    if (trimmedSubject.length < 2) {
      setFeedback({ kind: "err", text: t.subjectMinError });
      return;
    }
    if (trimmedMessage.length < 5) {
      setFeedback({ kind: "err", text: t.messageMinError });
      return;
    }

    startTransition(async () => {
      const res = await submitComplaintAction({
        category,
        subject: trimmedSubject,
        message: trimmedMessage,
      });
      if (!res.success || !res.data) {
        setFeedback({
          kind: "err",
          text: res.error || t.submitError,
        });
        return;
      }
      setComplaints((prev) => [res.data!, ...prev]);
      setSubject("");
      setMessage("");
      setCategory("complaint");
      setFeedback({
        kind: "ok",
        text: t.submitSuccess,
      });
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 pb-8">
      <PageHeaderPortal>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{clinicName || nav.settings}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
            {nav.complaints}
          </h1>
        </div>
      </PageHeaderPortal>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Yeni Destek Talebi Formu */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-7 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d]/5 text-[#0b1f4d]">
              <LifeBuoy className="size-5" strokeWidth={1.8} />
            </span>
            <h2 className="text-base font-bold text-[#0b1f4d]">{t.newTicketTitle}</h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                {t.categoryLabel}
              </label>
              <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CATEGORY_VALUES.map((value) => {
                  const active = category === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCategory(value)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[#0b1f4d] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                      }`}
                    >
                      {t.categories[value]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="complaint-subject"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {t.subjectLabel}
              </label>
              <input
                id="complaint-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
                placeholder={t.subjectPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="complaint-message"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {t.descriptionLabel}
              </label>
              <textarea
                id="complaint-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={5000}
                placeholder={t.descriptionPlaceholder}
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1f4d] focus:bg-white focus:outline-none"
                required
              />
              <p className="mt-1 text-right text-[11px] text-slate-400">
                {message.length} / 5000
              </p>
            </div>

            {feedback && (
              <div
                className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  feedback.kind === "ok"
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
                }`}
              >
                {feedback.kind === "ok" ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="tp-btn inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#132f70] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="size-4" />
              <span>{isPending ? t.submittingLabel : t.submitLabel}</span>
            </button>
          </form>
        </section>

        {/* Önceki Destek Talepleri */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 text-base font-bold text-[#0b1f4d]">{t.yourTicketsTitle}</h2>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              {t.recordCount(complaints.length)}
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
              <LifeBuoy className="size-8 text-slate-300" strokeWidth={1.6} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {t.emptyTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                {t.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {complaints.map((c) => {
                const badgeClass = STATUS_BADGE[c.status] ?? STATUS_BADGE.open;
                const statusLabelText = t.statuses[c.status] ?? t.statuses.open;
                return (
                  <article
                    key={c.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:bg-slate-50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                            {t.categories[c.category] ?? c.category}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ${badgeClass}`}
                          >
                            {statusLabelText}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#0b1f4d]">{c.subject}</h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="size-3" />
                        {formatDateTime(c.createdAt, intlLocale)}
                      </span>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                      {c.message}
                    </p>

                    {c.adminNote && (
                      <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-900">
                        <span className="font-semibold">{t.adminNotePrefix}</span>
                        <span className="whitespace-pre-wrap">{c.adminNote}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Sıkça Sorulan Sorular */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_48px_-28px_rgba(15,23,42,0.18)] sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f4d]/5 text-[#0b1f4d]">
            <HelpCircle className="size-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#0b1f4d]">{faq.title}</h2>
            <p className="text-xs text-slate-500">{faq.subtitle}</p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-slate-50/40">
          {faq.items.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question} className="transition-colors">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5"
                >
                  <span className="text-sm font-semibold text-[#0b1f4d]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#0b1f4d]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-0.5 text-xs leading-relaxed text-slate-600 sm:px-5 sm:text-sm">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
