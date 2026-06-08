import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateMockReceipt } from "@/lib/mock-ai";
import { ReceiptPreview } from "@/components/receipt-preview";
import { ReceiptData } from "@/lib/types";
import { useExpenses } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { downloadReceiptAsPng } from "@/lib/download-receipt";
import {
  Loader2, Download, FileText, Plus, Sparkles, ArrowRight, Lock, Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PRESETS = [
  {
    label: "Restaurant",
    prompt: "A Starbucks receipt for 2 Lattes and a Croissant totaling ₹980 with 5% GST from yesterday, paid by UPI.",
  },
  {
    label: "Gas/Fuel",
    prompt: "Shell petrol station receipt for 10 litres of petrol at ₹102.50/litre this morning, paid by Card.",
  },
  {
    label: "Retail/Grocery",
    prompt: "DMart grocery receipt for milk, bread, eggs and snacks totaling ₹320 with 12% GST, paid by Cash.",
  },
  {
    label: "SaaS Subscription",
    prompt: "Monthly AWS hosting bill for EC2 and S3 services totaling ₹2740 with 18% GST, charged to bank account.",
  },
];

export default function Home() {
  useSeo(SEO_PAGES.home);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [generatedData, setGeneratedData] = useState<Partial<ReceiptData> | null>(null);
  const { saveExpense } = useExpenses();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const receiptRef = useRef<HTMLDivElement>(null);

  const isPaidPlan = user?.plan === "pro" || user?.plan === "business";
  const isFreePlan = !isPaidPlan;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 1500));
    const data = generateMockReceipt(prompt);
    setGeneratedData(data);
    setIsGenerating(false);
  };

  const handleSaveExpense = () => {
    if (!generatedData) return;
    saveExpense({
      ...generatedData,
      id: `rec_${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as ReceiptData);
    toast({
      title: "Receipt saved",
      description: "Added to your Expense Dashboard.",
    });
    navigate("/dashboard");
  };

  const handleDownloadPng = async () => {
    if (!receiptRef.current || !generatedData) return;
    setIsDownloading(true);
    try {
      const merchant = generatedData.merchant ?? "receipt";
      const filename = `receiptai-${merchant.toLowerCase().replace(/\s+/g, "-")}.png`;
      await downloadReceiptAsPng(receiptRef.current, filename, isFreePlan);
      if (isFreePlan) {
        toast({
          title: "Downloaded with watermark",
          description: "Upgrade to Pro for a clean, watermark-free receipt.",
        });
      } else {
        toast({ title: "Receipt downloaded!", description: `Saved as ${filename}` });
      }
    } catch {
      toast({ title: "Download failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (isFreePlan) {
      toast({
        title: "PDF export is Pro only",
        description: "Upgrade to Pro to export receipts as PDF.",
      });
      return;
    }
    toast({ title: "PDF export", description: "PDF export requires a connected backend. Upgrade to Pro and connect your API." });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 h-full">
      {/* Left panel */}
      <div className="flex flex-col gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">AI Receipt Creator</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Describe a receipt in plain English and get a pixel-perfect result instantly.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Quick Presets</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                onClick={() => setPrompt(preset.prompt)}
                data-testid={`preset-${preset.label.toLowerCase().replace(/\//g, "-")}`}
                className="text-xs h-7"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        <Textarea
          placeholder={`Describe what you need — e.g. "A Starbucks receipt for 2 Lattes and a Croissant totaling ₹450 with 5% GST from yesterday, paid by UPI"`}
          className="min-h-[180px] text-sm resize-none leading-relaxed"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          data-testid="input-prompt"
        />

        <Button
          size="lg"
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className="w-full"
          data-testid="button-generate"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating receipt...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Receipt
            </>
          )}
        </Button>

        {generatedData && (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              {/* PNG download — free gets watermarked, pro gets clean */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPng}
                disabled={isDownloading}
                data-testid="button-download-png"
                className={cn(isFreePlan && "border-amber-400 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40")}
              >
                {isDownloading ? (
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="mr-2 h-3.5 w-3.5" />
                )}
                {isFreePlan ? "Download (Free)" : "Download PNG"}
              </Button>

              {/* PDF — pro only */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPdf}
                data-testid="button-download-pdf"
                className={cn(isFreePlan && "opacity-60")}
              >
                {isFreePlan ? (
                  <Lock className="mr-2 h-3.5 w-3.5" />
                ) : (
                  <FileText className="mr-2 h-3.5 w-3.5" />
                )}
                Export PDF
                {isFreePlan && (
                  <Badge variant="secondary" className="ml-2 text-[9px] px-1 py-0">Pro</Badge>
                )}
              </Button>
            </div>

            {/* Watermark notice for free users */}
            {isFreePlan && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2.5">
                <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-amber-800 dark:text-amber-300 leading-snug">
                    Free plan — downloads include a watermark
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5 leading-snug">
                    Upgrade to{" "}
                    <button
                      onClick={() => navigate("/pricing")}
                      className="underline underline-offset-2 font-semibold hover:text-amber-900 dark:hover:text-amber-200"
                    >
                      Pro
                    </button>{" "}
                    for watermark-free PNG &amp; PDF export.
                  </p>
                </div>
              </div>
            )}

            <Button
              className="w-full"
              size="sm"
              onClick={handleSaveExpense}
              data-testid="button-save-expense"
            >
              <Plus className="mr-2 h-3.5 w-3.5" />
              Add to Expense Tracker
              <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Right panel — Receipt Preview */}
      <div className="rounded-xl border bg-muted/20 p-4 lg:p-6 flex flex-col items-center justify-center relative min-h-[500px]">
        {generatedData ? (
          <div className="w-full flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
            <div ref={receiptRef} className="w-full max-w-xs mx-auto">
              <ReceiptPreview data={generatedData} watermark={isFreePlan} />
            </div>
            {isFreePlan && (
              <p className="text-[11px] text-muted-foreground text-center max-w-[200px] leading-snug">
                Preview shows watermark · upgrade to remove
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <ReceiptPreview
              data={{
                merchant: "PREVIEW",
                items: [],
                subtotal: 0,
                tax: 0,
                total: 0,
              }}
            />
            <p className="text-xs text-muted-foreground">
              Your generated receipt will appear here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
