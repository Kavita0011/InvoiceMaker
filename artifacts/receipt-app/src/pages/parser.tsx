import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseMockReceipt } from "@/lib/mock-ai";
import { ReceiptData } from "@/lib/types";
import { useExpenses } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, CheckCircle2, ShieldCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

const EXTRACTION_STEPS = [
  "Scanning text...",
  "Matching merchant...",
  "Calculating taxes...",
  "Formatting items..."
];

export default function Parser() {
  const [isDragging, setIsDragging] = useState(false);
  const [extractionStep, setExtractionStep] = useState<number>(-1);
  const [parsedData, setParsedData] = useState<Partial<ReceiptData> | null>(null);
  const { saveExpense } = useExpenses();
  const { toast } = useToast();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async () => {
    setIsDragging(false);
    setParsedData(null);
    
    // Simulate extraction steps
    for (let i = 0; i < EXTRACTION_STEPS.length; i++) {
      setExtractionStep(i);
      await new Promise(r => setTimeout(r, 700));
    }
    
    setExtractionStep(EXTRACTION_STEPS.length);
    const data = parseMockReceipt();
    setParsedData(data);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    processFile();
  };

  const handleSave = () => {
    if (!parsedData) return;
    saveExpense({
      ...parsedData,
      id: `rec_parsed_${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as ReceiptData);
    toast({
      title: "Saved successfully",
      description: "Receipt parsed and added to expenses",
    });
    setParsedData(null);
    setExtractionStep(-1);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 h-full">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Receipt Parser</h1>
          <p className="text-muted-foreground">Upload a receipt and let AI extract the structured data instantly.</p>
        </div>

        <div
          className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-12 transition-colors duration-200 cursor-pointer min-h-[400px] ${
            isDragging ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={extractionStep === -1 ? processFile : undefined}
          data-testid="dropzone"
        >
          {extractionStep === -1 ? (
            <>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <UploadCloud className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-1">Drop your receipt here</h3>
              <p className="text-sm text-muted-foreground text-center">
                Supports PNG, JPG, or PDF up to 10MB
              </p>
            </>
          ) : extractionStep < EXTRACTION_STEPS.length ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="text-lg font-medium animate-pulse">{EXTRACTION_STEPS[extractionStep]}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="text-lg font-medium">Extraction Complete</p>
              <Button variant="outline" onClick={() => { setExtractionStep(-1); setParsedData(null); }} size="sm">
                Upload Another
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card rounded-xl border p-4 lg:p-6 shadow-sm flex flex-col">
        {parsedData ? (
          <ScrollArea className="h-[calc(100vh-200px)] pr-4">
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Extracted Data</h2>
                <div className="flex items-center gap-1.5 text-sm text-green-600 bg-green-100 dark:bg-green-900/30 px-2.5 py-1 rounded-full font-medium">
                  <ShieldCheck className="h-4 w-4" />
                  99.4% Accuracy
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Merchant Name</Label>
                  <Input value={parsedData.merchant || ""} onChange={(e) => setParsedData({...parsedData, merchant: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={parsedData.date || ""} onChange={(e) => setParsedData({...parsedData, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={parsedData.category || ""} onValueChange={(val) => setParsedData({...parsedData, category: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Food">Food</SelectItem>
                      <SelectItem value="Travel">Travel</SelectItem>
                      <SelectItem value="Tech">Tech</SelectItem>
                      <SelectItem value="Utilities">Utilities</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Line Items</Label>
                <div className="border rounded-md divide-y">
                  {parsedData.items?.map((item, i) => (
                    <div key={i} className="flex gap-2 p-2 items-center">
                      <Input value={item.description} className="flex-1 h-8" readOnly />
                      <Input value={item.qty} className="w-16 h-8 text-center" readOnly />
                      <Input value={item.total.toFixed(2)} className="w-20 h-8 text-right" readOnly />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${parsedData.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>${parsedData.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center font-bold text-lg pt-2">
                  <span>Total Amount</span>
                  <span>${parsedData.total?.toFixed(2)}</span>
                </div>
              </div>

              <Button onClick={handleSave} className="w-full" size="lg" data-testid="button-save-parsed">
                Save to Expense Tracker
              </Button>
            </div>
          </ScrollArea>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-center p-8">
            <div>
              <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>Upload a receipt to view and edit extracted data here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
