import { useState } from "react";
import { useLocation } from "wouter";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseMockReceipt } from "@/lib/mock-ai";
import { ReceiptData, ReceiptItem } from "@/lib/types";
import { useExpenses } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import {
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Trash2,
  ArrowRight,
  ScanText,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

const EXTRACTION_STEPS = [
  { label: "Scanning text...", duration: 800 },
  { label: "Matching merchant...", duration: 700 },
  { label: "Calculating taxes...", duration: 700 },
  { label: "Formatting items...", duration: 600 },
];

export default function Parser() {
  useSeo(SEO_PAGES.parser);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [extractionStep, setExtractionStep] = useState<number>(-1);
  const [parsedData, setParsedData] = useState<Partial<ReceiptData> | null>(null);
  const { saveExpense } = useExpenses();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const processFile = async (name?: string) => {
    setIsDragging(false);
    setParsedData(null);
    if (name) setFileName(name);

    for (let i = 0; i < EXTRACTION_STEPS.length; i++) {
      setExtractionStep(i);
      await new Promise((r) => setTimeout(r, EXTRACTION_STEPS[i].duration));
    }
    setExtractionStep(EXTRACTION_STEPS.length);
    const data = parseMockReceipt();
    setParsedData(data);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    processFile(file?.name);
  };
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file.name);
  };

  const handleReset = () => {
    setExtractionStep(-1);
    setParsedData(null);
    setFileName(null);
  };

  const handleSave = () => {
    if (!parsedData) return;
    saveExpense({
      ...parsedData,
      id: `rec_parsed_${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as ReceiptData);
    toast({
      title: "Receipt saved",
      description: "Parsed data added to your Expense Dashboard.",
    });
    navigate("/dashboard");
  };

  const updateItem = (index: number, field: keyof ReceiptItem, value: string) => {
    if (!parsedData?.items) return;
    const items = [...parsedData.items];
    const item = { ...items[index] };
    if (field === "description") item.description = value;
    else {
      const n = parseFloat(value) || 0;
      (item as any)[field] = n;
      if (field === "qty" || field === "unitPrice") {
        item.total = parseFloat((item.qty * item.unitPrice).toFixed(2));
      }
    }
    items[index] = item;
    const subtotal = parseFloat(items.reduce((s, it) => s + it.total, 0).toFixed(2));
    const taxRate = parsedData.subtotal ? (parsedData.tax || 0) / parsedData.subtotal : 0.05;
    const tax = parseFloat((subtotal * taxRate).toFixed(2));
    setParsedData({ ...parsedData, items, subtotal, tax, total: subtotal + tax });
  };

  const addItem = () => {
    if (!parsedData) return;
    const items = [...(parsedData.items || []), { description: "New Item", qty: 1, unitPrice: 0, total: 0 }];
    setParsedData({ ...parsedData, items });
  };

  const removeItem = (index: number) => {
    if (!parsedData?.items) return;
    const items = parsedData.items.filter((_, i) => i !== index);
    const subtotal = parseFloat(items.reduce((s, it) => s + it.total, 0).toFixed(2));
    const taxRate = parsedData.subtotal ? (parsedData.tax || 0) / parsedData.subtotal : 0.05;
    const tax = parseFloat((subtotal * taxRate).toFixed(2));
    setParsedData({ ...parsedData, items, subtotal, tax, total: subtotal + tax });
  };

  const fmt = (n?: number) =>
    n !== undefined
      ? `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : "₹0.00";

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 h-full">
      {/* Left — Upload */}
      <div className="flex flex-col gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ScanText className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">AI Receipt Parser</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Upload any receipt photo or PDF and get clean, structured data in seconds.
          </p>
        </div>

        <label
          htmlFor="file-upload"
          className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-10 transition-all duration-200 cursor-pointer min-h-[360px] ${
            isDragging
              ? "border-primary bg-primary/5 scale-[0.99]"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          data-testid="dropzone"
        >
          <input
            id="file-upload"
            type="file"
            accept=".png,.jpg,.jpeg,.pdf"
            className="hidden"
            onChange={handleFileInput}
            data-testid="input-file-upload"
          />

          {extractionStep === -1 && (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <UploadCloud className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-base">Drop your receipt here</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse files</p>
              </div>
              <div className="flex gap-2 mt-1">
                {["PNG", "JPG", "PDF"].map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px] px-2">
                    {t}
                  </Badge>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">Max 10MB</p>
            </div>
          )}

          {extractionStep >= 0 && extractionStep < EXTRACTION_STEPS.length && (
            <div className="flex flex-col items-center gap-5 text-center pointer-events-none">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin" />
              </div>
              <div>
                {fileName && (
                  <p className="text-xs text-muted-foreground mb-2 truncate max-w-[200px]">
                    {fileName}
                  </p>
                )}
                <p className="font-semibold text-base animate-pulse">
                  {EXTRACTION_STEPS[extractionStep].label}
                </p>
                <div className="flex gap-1 justify-center mt-3">
                  {EXTRACTION_STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 w-6 rounded-full transition-all ${
                        i <= extractionStep ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {extractionStep === EXTRACTION_STEPS.length && (
            <div className="flex flex-col items-center gap-3 text-center pointer-events-none">
              <div className="w-16 h-16 rounded-2xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <p className="font-semibold text-base">Extraction Complete</p>
                {fileName && (
                  <p className="text-xs text-muted-foreground mt-1 truncate max-w-[200px]">
                    {fileName}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  handleReset();
                }}
                className="pointer-events-auto"
                data-testid="button-upload-another"
              >
                Upload Another
              </Button>
            </div>
          )}
        </label>
      </div>

      {/* Right — Extracted Data */}
      <div className="bg-card rounded-xl border shadow-sm flex flex-col overflow-hidden">
        {parsedData ? (
          <ScrollArea className="flex-1">
            <div className="p-5 flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Extracted Data</h2>
                <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 px-2.5 py-1 rounded-full font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  99.4% Accuracy
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <Label className="text-xs">Merchant Name</Label>
                  <Input
                    value={parsedData.merchant || ""}
                    onChange={(e) => setParsedData({ ...parsedData, merchant: e.target.value })}
                    data-testid="input-merchant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Date</Label>
                  <Input
                    type="date"
                    value={parsedData.date || ""}
                    onChange={(e) => setParsedData({ ...parsedData, date: e.target.value })}
                    data-testid="input-date"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Category</Label>
                  <Select
                    value={parsedData.category || ""}
                    onValueChange={(v) => setParsedData({ ...parsedData, category: v })}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      {["Food", "Travel", "Tech", "Utilities", "Other"].map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {parsedData.taxId !== undefined && (
                  <div className="col-span-2 flex flex-col gap-1.5">
                    <Label className="text-xs">GSTIN / Tax ID</Label>
                    <Input
                      value={parsedData.taxId || ""}
                      onChange={(e) => setParsedData({ ...parsedData, taxId: e.target.value })}
                      className="font-mono text-xs"
                      data-testid="input-taxid"
                    />
                  </div>
                )}
              </div>

              {/* Line items */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Line Items</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs px-2"
                    onClick={addItem}
                    data-testid="button-add-item"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Row
                  </Button>
                </div>
                <div className="border rounded-lg overflow-hidden divide-y divide-border">
                  <div className="grid grid-cols-[1fr_44px_60px_24px] gap-1 px-2 py-1 bg-muted/40 text-[10px] font-semibold uppercase text-muted-foreground tracking-wide">
                    <span>Description</span>
                    <span className="text-center">Qty</span>
                    <span className="text-right">Total</span>
                    <span />
                  </div>
                  {parsedData.items?.map((item, i) => (
                    <div key={i} className="grid grid-cols-[1fr_44px_60px_24px] gap-1 px-2 py-1.5 items-center">
                      <Input
                        value={item.description}
                        onChange={(e) => updateItem(i, "description", e.target.value)}
                        className="h-6 text-xs border-0 bg-transparent px-0 focus-visible:ring-0"
                        data-testid={`input-item-desc-${i}`}
                      />
                      <Input
                        value={item.qty}
                        onChange={(e) => updateItem(i, "qty", e.target.value)}
                        className="h-6 text-xs text-center border-0 bg-transparent px-0 focus-visible:ring-0"
                        data-testid={`input-item-qty-${i}`}
                      />
                      <span className="text-xs text-right tabular-nums">{fmt(item.total)}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(i)}
                        data-testid={`button-remove-item-${i}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="border-t pt-3 flex flex-col gap-1.5">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{fmt(parsedData.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>GST / Tax</span>
                  <span className="tabular-nums">{fmt(parsedData.tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-base mt-1 pt-2 border-t">
                  <span>Total</span>
                  <span className="tabular-nums">{fmt(parsedData.total)}</span>
                </div>
              </div>

              <Button
                onClick={handleSave}
                className="w-full"
                data-testid="button-save-parsed"
              >
                <Plus className="mr-2 h-4 w-4" />
                Save to Expense Tracker
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </ScrollArea>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 text-muted-foreground opacity-40" />
            </div>
            <div>
              <p className="font-medium text-foreground">Awaiting upload</p>
              <p className="text-sm text-muted-foreground mt-1">
                Drop a receipt on the left to see extracted data here.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
