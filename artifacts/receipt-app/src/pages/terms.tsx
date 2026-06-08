import { useLocation } from "wouter";
import { ArrowLeft, FileText } from "lucide-react";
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

export default function Terms() {
  useSeo(SEO_PAGES.terms);
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-8">
        <Button variant="ghost" size="sm" className="self-start gap-2 -ml-2" onClick={() => navigate(-1 as any)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <FileText className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Legal</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Terms & Conditions</h1>
          <p className="text-sm text-muted-foreground">Last updated: 5 June 2026 · Effective: 5 June 2026</p>
        </div>

        <div className="rounded-xl border bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
          Please read these Terms carefully before using ReceiptAI. By creating an account or using the service you agree to be bound by these Terms. If you do not agree, do not use the service.
        </div>

        <div className="flex flex-col gap-8 divide-y divide-border">
          <Section title="1. About ReceiptAI">
            <p>ReceiptAI ("we", "us", "our") is a software-as-a-service platform that provides AI-powered receipt generation, receipt parsing, and expense-tracking tools targeted at businesses and individuals in India.</p>
            <p>Our registered address is: ReceiptAI Technologies Pvt. Ltd., 4th Floor, Tech Park, Whitefield, Bengaluru, Karnataka 560066, India. GST IN: 29AABCR1234A1Z5.</p>
          </Section>

          <Section title="2. Eligibility">
            <p className="pt-4">You must be at least 18 years of age and legally capable of entering into a binding contract under Indian law to use ReceiptAI. By registering, you represent that you meet these requirements.</p>
          </Section>

          <Section title="3. Account Registration">
            <p className="pt-4">You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. Notify us immediately at support@receiptai.com if you suspect unauthorised access.</p>
            <p>You may not share your account with others or create accounts using false information.</p>
          </Section>

          <Section title="4. Acceptable Use">
            <p className="pt-4">You agree not to use ReceiptAI to:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Create fraudulent, misleading, or counterfeit receipts for illegal purposes.</li>
              <li>Violate any applicable law, including the Income Tax Act 1961, GST Act 2017, or Indian IT Act 2000.</li>
              <li>Reverse-engineer, scrape, or attempt to extract our AI models or proprietary systems.</li>
              <li>Transmit malware, spam, or any harmful code.</li>
              <li>Attempt to gain unauthorised access to any system or network.</li>
            </ul>
            <p>We reserve the right to terminate accounts that violate this policy without notice or refund.</p>
          </Section>

          <Section title="5. Subscription & Payments">
            <p className="pt-4">Paid plans (Pro and Business) are billed monthly or annually in Indian Rupees (₹) inclusive of applicable GST. Payments are processed via Stripe or Razorpay.</p>
            <p>Subscriptions auto-renew unless cancelled before the renewal date. You may cancel at any time from your account settings; access continues until the end of the current billing period.</p>
            <p>All prices are listed on our Pricing page and may change with 30 days' notice. Existing subscribers will not be affected until their next renewal.</p>
          </Section>

          <Section title="6. Refund Policy">
            <p className="pt-4">We offer a <strong>7-day money-back guarantee</strong> on first-time paid subscriptions. Requests must be made within 7 days of the initial charge by emailing billing@receiptai.com with your registered email and order ID.</p>
            <p>Refunds are not available for subsequent billing cycles, partial months, or annual plans after 7 days.</p>
          </Section>

          <Section title="7. Intellectual Property">
            <p className="pt-4">All content, software, AI models, and trademarks within ReceiptAI are the exclusive property of ReceiptAI Technologies Pvt. Ltd. or its licensors. You may not reproduce, modify, or distribute any part of our platform without written consent.</p>
            <p>Receipts you generate using our tools remain your property. You grant us a limited licence to process your data solely to deliver the service.</p>
          </Section>

          <Section title="8. Data & Privacy">
            <p className="pt-4">We collect and process personal data as described in our Privacy & Copyright Policy. By using ReceiptAI you consent to this processing. We comply with the Digital Personal Data Protection Act 2023 (DPDP Act).</p>
          </Section>

          <Section title="9. Disclaimer of Warranties">
            <p className="pt-4">ReceiptAI is provided "as is" without warranties of any kind. We do not guarantee that the service will be error-free, uninterrupted, or that AI-generated content will be accurate. You are responsible for verifying all generated receipts before use for legal or tax purposes.</p>
          </Section>

          <Section title="10. Limitation of Liability">
            <p className="pt-4">To the maximum extent permitted by Indian law, ReceiptAI's total liability to you for any claim arising out of or related to these Terms shall not exceed the amount you paid us in the three months preceding the claim.</p>
            <p>We are not liable for indirect, incidental, consequential, or punitive damages.</p>
          </Section>

          <Section title="11. Governing Law & Disputes">
            <p className="pt-4">These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Bengaluru, Karnataka.</p>
            <p>Before initiating legal proceedings, you agree to attempt to resolve disputes informally by contacting us at legal@receiptai.com for at least 30 days.</p>
          </Section>

          <Section title="12. Changes to Terms">
            <p className="pt-4">We may update these Terms at any time. We will notify you of material changes via email or an in-app notice at least 14 days before they take effect. Continued use after changes constitutes acceptance.</p>
          </Section>

          <Section title="13. Contact Us">
            <p className="pt-4">For questions about these Terms: <strong>legal@receiptai.com</strong><br />For billing queries: <strong>billing@receiptai.com</strong><br />General support: <strong>support@receiptai.com</strong></p>
          </Section>
        </div>
      </div>
    </div>
  );
}
