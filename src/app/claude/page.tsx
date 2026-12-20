import type { Metadata } from "next";

import { Code, DocPage, H1, H2 } from "@/ui/legal/doc-page";

export const metadata: Metadata = {
  title: "Treatment Plus for Claude — setup and usage",
  description: "Connect Treatment Plus to Claude to draft dental treatment plans from a conversation. Setup steps, tools, examples and limits.",
  alternates: { canonical: "/claude" },
};

const tools: [string, string, string][] = [
  ["get_account_status", "Read-only", "Shows the subscription tier, plan credits remaining and the connector's daily limits."],
  ["list_treatments", "Read-only", "Lists the clinic's active treatments with catalogue prices (minor currency units)."],
  ["list_plans", "Read-only", "Lists the clinic's recent treatment plans."],
  ["get_plan", "Read-only", "Returns one plan with its items and visits."],
  ["create_treatment_plan_draft", "Write", "Creates a draft plan for a patient. Costs no credit."],
  ["finalize_treatment_plan", "Write (uses 1 credit)", "Locks a draft so it can be sent to the patient. Needs confirm=true and uses one of the clinic's own credits."],
  ["create_share_link", "Write", "Creates a patient-facing web link for a finalized plan (Professional tier)."],
];

export default function ClaudeDocsPage() {
  return (
    <DocPage>
      <H1>Treatment Plus for Claude</H1>
      <p>Prepare dental treatment plans by talking to Claude. Claude drafts the plan in your Treatment Plus account; you review it there.
        <a href="#tr"> Türkçe rehber aşağıda.</a></p>

      <H2>Requirements</H2>
      <ul>
        <li>A Treatment Plus clinic-owner account (staff and admin accounts cannot connect) signed in with e-mail and password.</li>
        <li>A paid Claude plan that supports connectors.</li>
      </ul>

      <H2>Set up</H2>
      <ol>
        <li>In Claude, open Settings → Connectors and add Treatment Plus (or add a custom connector with the URL <Code>https://www.treatment-plus.com/mcp</Code>).</li>
        <li>Click <b>Connect</b>. The Treatment Plus sign-in page opens.</li>
        <li>Sign in with your clinic-owner e-mail and password and press <b>Authorize</b>. The page lists what Claude can and cannot do.</li>
        <li>Back in Claude, ask for a plan. To disconnect, remove the connector in Claude or revoke all connections in Treatment Plus.</li>
      </ol>

      <H2>Examples</H2>
      <ol>
        <li><b>&ldquo;Create a treatment plan for Ms. Anna Keller from Germany: implants on 36 and 46 and a zirconia crown on 24.&rdquo;</b>
          Claude looks up your treatments and prices and creates a draft plan.</li>
        <li><b>&ldquo;How many plan credits do I have left this month?&rdquo;</b> Claude reads your account status.</li>
        <li><b>&ldquo;Finalize the Keller plan and create a link I can send her.&rdquo;</b> After you confirm, Claude finalizes (one credit) and creates the link.</li>
      </ol>

      <H2>Tools</H2>
      <ul>
        {tools.map(([name, kind, desc]) => (
          <li key={name}><Code>{name}</Code> — <i>{kind}.</i> {desc}</li>
        ))}
      </ul>

      <H2>Safety limits</H2>
      <ul>
        <li>The connector cannot add, buy or change credits, packages or billing. When your credits are used up, finalizing is refused.</li>
        <li>Per clinic and day: up to 25 drafts, 15 finalizations and 50 share links through the connector; 60 calls per minute.</li>
        <li>Drafts are free; finalizing requires explicit confirmation.</li>
        <li>Patient information you give Claude is also processed by Anthropic; inform patients and obtain required consent. See the <a href="/privacy">Privacy Policy</a>.</li>
      </ul>

      <H2>Support</H2>
      <p>E-mail: <a href="mailto:treatmentplus.info@gmail.com">treatmentplus.info@gmail.com</a></p>

      <H2>Troubleshooting</H2>
      <ul>
        <li>&ldquo;Only the clinic owner account can be connected&rdquo;: sign in with the owner account, not a staff account.</li>
        <li>&ldquo;daily_limit&rdquo;: the day&rsquo;s connector limit was reached; continue in Treatment Plus or try tomorrow.</li>
        <li>Credit refusal when finalizing: your monthly plan credits are used up.</li>
      </ul>

      <hr style={{ margin: "40px 0" }} />
      <div id="tr">
        <H1>Claude için Treatment Plus</H1>
        <p>Claude ile konuşarak diş tedavi planı hazırlayın. Claude taslağı Treatment Plus hesabınızda oluşturur, siz orada inceleyip onaylarsınız.</p>
        <H2>Kurulum</H2>
        <ol>
          <li>Claude&rsquo;da Ayarlar → Bağlayıcılar bölümünden Treatment Plus&rsquo;ı ekleyin (ya da özel bağlayıcı olarak <Code>https://www.treatment-plus.com/mcp</Code> adresini girin).</li>
          <li><b>Connect</b>&rsquo;e basın; Treatment Plus giriş sayfası açılır.</li>
          <li>Klinik sahibi e-posta ve şifrenizle giriş yapıp <b>Yetkilendir</b>&rsquo;e basın.</li>
          <li>Claude&rsquo;a &ldquo;bu hasta için tedavi planı oluştur&rdquo; deyin. Bağlantıyı Claude&rsquo;dan kaldırarak ya da Treatment Plus&rsquo;ta tüm bağlantıları keserek sonlandırabilirsiniz.</li>
        </ol>
        <H2>Destek</H2>
        <p>E-posta: <a href="mailto:treatmentplus.info@gmail.com">treatmentplus.info@gmail.com</a></p>
        <H2>Güvenlik</H2>
        <ul>
          <li>Bağlayıcı kredi ekleyemez, satın alamaz, paket değiştiremez. Krediniz bittiğinde kesinleştirme reddedilir.</li>
          <li>Klinik başına günlük: 25 taslak, 15 kesinleştirme, 50 paylaşım linki; dakikada 60 çağrı.</li>
          <li>Taslak ücretsizdir; kesinleştirme açık onay ister ve 1 kredi kullanır.</li>
          <li>Claude&rsquo;a verdiğiniz hasta bilgileri Anthropic tarafından da işlenir; hastaları bilgilendirin. <a href="/privacy#tr">Gizlilik Politikası</a>.</li>
        </ul>
      </div>
    </DocPage>
  );
}
