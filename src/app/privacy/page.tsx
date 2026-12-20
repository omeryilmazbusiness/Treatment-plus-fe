import type { Metadata } from "next";

import { DocPage, H1, H2 } from "@/ui/legal/doc-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Treatment Plus",
  description: "How Treatment Plus collects, uses, stores and deletes data, including data handled through the Claude connector.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "20 December 2026";

export default function PrivacyPage() {
  return (
    <DocPage>
      <H1>Privacy Policy</H1>
      <p>Last updated: {UPDATED} · <a href="#tr">Türkçe için aşağıya bakın</a></p>

      <H2>Who we are</H2>
      <p>
        Treatment Plus (&ldquo;we&rdquo;) provides software that dental clinics use to prepare treatment plans for their patients.
        Address: Büyükdere Cad. No: 199, Levent / İstanbul, Türkiye. Contact: through the contact details on{" "}
        <a href="https://www.treatment-plus.com">www.treatment-plus.com</a>. For personal data the clinic enters about its
        patients, the clinic is the data controller and Treatment Plus acts as its processor.
      </p>

      <H2>What we collect</H2>
      <ul>
        <li>Account data of clinic owners and staff: name, e-mail, hashed password, clinic profile, role.</li>
        <li>Treatment plan data entered by the clinic or by an authorised connector: patient name, optional contact details and country,
          diagnoses, treatments, teeth, prices and visit notes.</li>
        <li>Usage and security logs: sign-in events, IP address, and an audit entry for every Claude connector action (tool name and outcome only, never patient content).</li>
        <li>Plan view analytics when a clinic shares a plan link with a patient.</li>
      </ul>

      <H2>Claude (MCP) connector</H2>
      <p>
        When a clinic owner connects Treatment Plus to Claude, Claude can read the clinic&rsquo;s treatments, plans and credit balance and can
        create draft plans, finalize a plan (which uses one of the clinic&rsquo;s own plan credits and requires explicit confirmation) and create share
        links. The connector cannot add, buy or change credits, packages or billing. Only the account owner can connect; staff and admin accounts cannot.
        Access uses OAuth 2.0 with PKCE. Access tokens expire after one hour; refresh tokens after 30 days and are rotated on each use. The owner can
        disconnect Claude at any time in Claude&rsquo;s connector settings, or by revoking all connections in Treatment Plus, which takes effect immediately.
      </p>
      <p>
        Information you give Claude is also processed by Anthropic under Anthropic&rsquo;s own terms and privacy policy. The clinic is responsible for
        informing patients and obtaining any consent required by law (KVKK, GDPR) before sharing their data with Claude. Share only what is needed for the plan.
      </p>

      <H2>How we use data</H2>
      <p>To provide the service (build, store, present and export treatment plans), to secure accounts, to enforce plan limits and prevent abuse,
        and to support clinics. We do not sell personal data, use patient data for advertising, or train models on it.</p>

      <H2>Sharing</H2>
      <p>Infrastructure providers that host the service (cloud hosting and database in the provider&rsquo;s data centres), Anthropic when the owner uses the
        Claude connector, and authorities where the law requires it. Patient-facing plan links are visible only to people who hold the link.</p>

      <H2>Security</H2>
      <p>Encrypted transport (HTTPS), hashed passwords, encrypted patient contact fields, tenant isolation by clinic, hashed OAuth tokens,
        rate limits and daily caps on connector actions, and audit logging.</p>

      <H2>Retention and deletion</H2>
      <p>Clinic data is kept while the account is active. Connector audit entries are deleted after 180 days; expired OAuth codes and tokens are purged automatically.
        A clinic can ask us to delete its account and data; we complete deletion within 30 days unless the law requires us to keep specific records.</p>

      <H2>Your rights</H2>
      <p>You may ask to access, correct, delete or restrict personal data, and to object to processing, and you may complain to your data protection authority
        (in Türkiye, the KVKK Board). Patients should contact their clinic first, because the clinic is the controller.</p>

      <H2>Changes</H2>
      <p>We will update this page when practices change and show the date above.</p>

      <hr style={{ margin: "40px 0" }} />

      <H1>Gizlilik Politikası</H1>
      <div id="tr">
        <p>Son güncelleme: {UPDATED}</p>
        <H2>Biz kimiz</H2>
        <p>Treatment Plus, diş kliniklerinin hastaları için tedavi planı hazırladığı bir yazılımdır. Adres: Büyükdere Cad. No: 199, Levent / İstanbul.
          İletişim: <a href="https://www.treatment-plus.com">www.treatment-plus.com</a> üzerindeki iletişim bilgileri. Kliniğin hastaları hakkında girdiği kişisel veriler bakımından
          veri sorumlusu kliniktir; Treatment Plus veri işleyendir.</p>
        <H2>Hangi verileri işleriz</H2>
        <ul>
          <li>Klinik sahibi ve çalışan hesap verileri: ad, e-posta, şifre özeti (hash), klinik profili, rol.</li>
          <li>Klinik veya yetkili bağlayıcı tarafından girilen plan verileri: hasta adı, isteğe bağlı iletişim ve ülke, tanılar, tedaviler, dişler, fiyatlar, seans notları.</li>
          <li>Güvenlik kayıtları: giriş olayları, IP adresi ve Claude bağlayıcısının her işlemi için denetim kaydı (yalnızca araç adı ve sonuç, hasta içeriği asla).</li>
          <li>Klinik hastaya plan bağlantısı paylaştığında görüntüleme istatistikleri.</li>
        </ul>
        <H2>Claude (MCP) bağlayıcısı</H2>
        <p>Klinik sahibi Treatment Plus&rsquo;ı Claude&rsquo;a bağladığında Claude tedavi listesini, planları ve kredi durumunu okuyabilir; taslak plan oluşturabilir, planı kesinleştirebilir
          (kliniğin kendi plan kredisinden 1 düşer ve açık onay gerekir) ve paylaşım bağlantısı oluşturabilir. Bağlayıcı kredi, paket veya fatura bilgisini artıramaz, satın alamaz, değiştiremez.
          Yalnızca hesap sahibi bağlanabilir. Erişim OAuth 2.0 + PKCE ile verilir; erişim anahtarı 1 saat, yenileme anahtarı 30 gün geçerlidir ve her kullanımda yenilenir.
          Sahibi bağlantıyı Claude ayarlarından ya da Treatment Plus&rsquo;taki &ldquo;tüm bağlantıları kes&rdquo; ile anında sonlandırabilir.</p>
        <p>Claude&rsquo;a verdiğiniz bilgiler Anthropic tarafından da kendi koşulları ve gizlilik politikası kapsamında işlenir. Hastaları bilgilendirmek ve gerekli açık rızayı (KVKK, GDPR) almak kliniğin sorumluluğundadır;
          yalnızca plan için gerekli bilgiyi paylaşın.</p>
        <H2>Kullanım amacı, paylaşım, saklama</H2>
        <p>Veriler hizmeti sunmak, hesapları korumak, plan sınırlarını uygulamak ve destek vermek için kullanılır; satılmaz, reklam için kullanılmaz, model eğitiminde kullanılmaz.
          Barındırma sağlayıcıları, bağlayıcı kullanıldığında Anthropic ve yasal zorunluluk halinde yetkili makamlarla paylaşılabilir. Klinik verisi hesap aktif olduğu sürece saklanır; bağlayıcı denetim kayıtları 180 gün sonra silinir.
          Silme talebi 30 gün içinde sonuçlandırılır (yasal saklama yükümlülükleri hariç).</p>
        <H2>Haklarınız</H2>
        <p>Erişim, düzeltme, silme, kısıtlama ve itiraz haklarınız vardır; KVKK Kurulu&rsquo;na şikâyet edebilirsiniz. Hastalar önce kliniğe başvurmalıdır.</p>
      </div>
    </DocPage>
  );
}
