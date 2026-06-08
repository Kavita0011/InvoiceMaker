import { useLocation } from "wouter";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSeo, SEO_PAGES } from "@/lib/seo";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed flex flex-col gap-2">{children}</div>
    </section>
  );
}

export default function Privacy() {
  useSeo(SEO_PAGES.privacy);
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-8">
        <Button variant="ghost" size="sm" className="self-start gap-2 -ml-2" onClick={() => navigate(-1 as any)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Legal</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Privacy Policy & Copyright Notice</h1>
          <p className="text-sm text-muted-foreground">Last updated: 5 June 2026 · Effective: 5 June 2026</p>
        </div>

        <div className="rounded-xl border bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
          ReceiptAI is committed to protecting your personal data. This policy explains what data we collect, how we use it, how we protect it, and your rights under the Digital Personal Data Protection Act 2023 (DPDP Act) and other applicable Indian laws.
        </div>

        <div className="flex flex-col gap-8 divide-y divide-border">
          <Section title="1. Copyright Notice">
            <p className="pt-4">© 2026 ReceiptAI Technologies Pvt. Ltd. All rights reserved.</p>
            <p>All text, graphics, user interfaces, visual interfaces, photographs, trademarks, logos, sounds, artwork, and computer code (collectively "Content") including but not limited to the design, structure, selection, coordination, expression, "look and feel", and arrangement of such Content, contained on this platform is owned, controlled, or licensed by ReceiptAI Technologies Pvt. Ltd.</p>
            <p>No part of this platform and no Content may be copied, reproduced, republished, uploaded, posted, publicly displayed, encoded, translated, transmitted, or distributed in any way to any other computer, server, website, or other medium for publication or distribution without ReceiptAI's express prior written consent.</p>
          </Section>

          <Section title="2. Data We Collect">
            <p className="pt-4">We collect the following categories of information:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li><strong>Account data:</strong> Name, email address, password (hashed), plan type.</li>
              <li><strong>Usage data:</strong> Receipts generated, receipts parsed, expense entries, timestamps.</li>
              <li><strong>Payment data:</strong> Billing address, last 4 digits of card (stored by Stripe/Razorpay — we never store full card numbers).</li>
              <li><strong>Device data:</strong> Browser type, IP address, operating system, referral URL.</li>
              <li><strong>Communications:</strong> Emails you send to our support team.</li>
            </ul>
          </Section>

          <Section title="3. How We Use Your Data">
            <p className="pt-4">We use your data to:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Provide and improve the ReceiptAI service.</li>
              <li>Process payments and send billing notifications.</li>
              <li>Respond to support requests.</li>
              <li>Send transactional emails (receipt confirmations, plan expiry reminders).</li>
              <li>Send product updates and tips (you may opt out in Settings → Notifications).</li>
              <li>Comply with legal obligations under Indian law.</li>
            </ul>
            <p>We do not sell, rent, or trade your personal data to third parties for marketing purposes.</p>
          </Section>

          <Section title="4. Data Storage & Security">
            <p className="pt-4">Your data is stored on servers located in India (Mumbai region) operated by AWS. We use industry-standard encryption (TLS 1.3 in transit, AES-256 at rest).</p>
            <p>Access to personal data is restricted to authorised employees who need it to operate, develop, or improve our service. All employees with data access are bound by confidentiality obligations.</p>
            <p>We retain account data for the duration of your subscription plus 3 years for tax and compliance purposes. You may request deletion earlier (see Section 7).</p>
          </Section>

          <Section title="5. Cookies & Tracking">
            <p className="pt-4">We use cookies and similar technologies as described in our Cookie Policy. You may manage cookie preferences from the Cookie Settings link in our footer.</p>
          </Section>

          <Section title="6. Third-Party Services">
            <p className="pt-4">We use the following third-party services that may receive some of your data:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li><strong>Stripe & Razorpay</strong> — payment processing.</li>
              <li><strong>AWS</strong> — cloud hosting and storage.</li>
              <li><strong>Postmark</strong> — transactional email delivery.</li>
              <li><strong>Sentry</strong> — error monitoring (anonymised stack traces only).</li>
            </ul>
            <p>Each third party is contractually bound to protect your data and may only use it for the stated purpose.</p>
          </Section>

          <Section title="7. Your Rights (DPDP Act 2023)">
            <p className="pt-4">Under the Digital Personal Data Protection Act 2023, you have the right to:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li><strong>Access</strong> — request a copy of the personal data we hold about you.</li>
              <li><strong>Correction</strong> — request correction of inaccurate or incomplete data.</li>
              <li><strong>Erasure</strong> — request deletion of your data (subject to legal retention requirements).</li>
              <li><strong>Grievance redressal</strong> — raise a complaint with our Data Protection Officer.</li>
            </ul>
            <p>To exercise any of these rights, email <strong>privacy@receiptai.com</strong>. We will respond within 30 days.</p>
            <p><strong>Data Protection Officer:</strong> Kavya Rao · privacy@receiptai.com</p>
          </Section>

          <Section title="8. Children's Privacy">
            <p className="pt-4">ReceiptAI is not directed at children under 18. We do not knowingly collect personal data from minors. If we learn we have collected data from a minor, we will delete it promptly.</p>
          </Section>

          <Section title="9. Changes to This Policy">
            <p className="pt-4">We may update this policy periodically. We will notify you of significant changes by email or in-app notice. Continued use of ReceiptAI after changes constitutes acceptance of the updated policy.</p>
          </Section>

          <Section title="10. Contact">
            <p className="pt-4"><strong>Data Protection Officer:</strong> privacy@receiptai.com<br /><strong>General enquiries:</strong> support@receiptai.com<br /><strong>Address:</strong> ReceiptAI Technologies Pvt. Ltd., 4th Floor, Tech Park, Whitefield, Bengaluru 560066</p>
          </Section>
        </div>
      </div>
    </div>
  );
}
