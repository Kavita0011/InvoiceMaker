import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateMockReceipt } from "@/lib/mock-ai";
import { ReceiptPreview } from "@/components/receipt-preview";
import { ReceiptData } from "@/lib/types";
import { useExpenses } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Download, Save, Plus } from "lucide-react";

const PRESETS = [
  { label: "Restaurant", prompt: "A Starbucks receipt for 2 Lattes and a croissant totaling $15.50 with 8% tax from yesterday paid by Card." },
  { label: "Gas/Fuel", prompt: "A Shell Gas Station receipt for 12 gallons of Regular fuel at $3.50/gal from this morning." },
  { label: "Retail/Grocery", prompt: "Walmart receipt for eggs, milk, bread, and some paper towels total $24.00." },
  { label: "SaaS Subscription", prompt: "Monthly receipt from AWS for $45.20 for hosting services, charged to Visa ending in 1234." },
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState<Partial<ReceiptData> | null>(null);
  const { saveExpense } = useExpenses();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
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
      title: "Success",
      description: "Receipt saved to Expense Tracker",
    });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 h-full">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create Receipt</h1>
          <p className="text-muted-foreground">Describe the receipt you need and our AI will generate a pixel-perfect mockup.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant="secondary"
              size="sm"
              onClick={() => setPrompt(preset.prompt)}
              data-testid={`preset-${preset.label.toLowerCase()}`}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <Textarea
          placeholder="Describe what you need (e.g., 'A Starbucks receipt for 2 Lattes and a croissant totaling $15.50 with 8% tax from yesterday')"
          className="min-h-[200px] text-base resize-none"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          data-testid="input-prompt"
        />

        <Button
          size="lg"
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className="w-full text-lg"
          data-testid="button-generate"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Receipt"
          )}
        </Button>
      </div>

      <div className="bg-muted/30 rounded-xl border p-4 lg:p-8 flex flex-col items-center justify-center relative min-h-[500px]">
        {generatedData ? (
          <div className="w-full max-w-sm flex flex-col gap-4 animate-in fade-in zoom-in duration-500">
            <ReceiptPreview data={generatedData} />
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Button variant="outline" className="w-full" disabled>
                <Download className="mr-2 h-4 w-4" /> PNG
              </Button>
              <Button variant="outline" className="w-full" disabled>
                <Save className="mr-2 h-4 w-4" /> PDF
              </Button>
              <Button className="w-full col-span-2" onClick={handleSaveExpense} data-testid="button-save-expense">
                <Plus className="mr-2 h-4 w-4" /> Add to Expense Tracker
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">
            <ReceiptPreview
              data={{
                merchant: "Preview",
                items: [],
                subtotal: 0,
                tax: 0,
                total: 0,
              }}
            />
            <p className="mt-4 text-sm">Your generated receipt will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
