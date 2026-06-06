import { ReceiptData } from "@/lib/types";
import { format } from "date-fns";
import { useMemo } from "react";

const RECEIPT_ID_PREFIX = "REC";

function generateReceiptNum(id?: string) {
  if (id) {
    const num = id.replace(/\D/g, "").slice(-6).padStart(4, "0");
    return `${RECEIPT_ID_PREFIX}-${num}`;
  }
  return `${RECEIPT_ID_PREFIX}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
}

function Barcode() {
  const bars = useMemo(() => (
    Array.from({ length: 44 }, (_, i) => ({
      w: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
      h: 60 + (i % 7 === 0 ? 20 : i % 4 === 0 ? 10 : 0),
      gap: i % 4 === 0 ? 3 : 1,
    }))
  ), []);

  return (
    <svg viewBox="0 0 120 52" className="w-32 h-12 mx-auto opacity-70" aria-hidden="true">
      {bars.reduce<{ x: number; elements: JSX.Element[] }>(
        (acc, bar, i) => {
          acc.elements.push(
            <rect key={i} x={acc.x} y={(52 - bar.h) / 2} width={bar.w} height={bar.h} fill="currentColor" />
          );
          acc.x += bar.w + bar.gap;
          return acc;
        },
        { x: 0, elements: [] }
      ).elements}
    </svg>
  );
}

export function ReceiptPreview({
  data,
  watermark = false,
}: {
  data: Partial<ReceiptData>;
  watermark?: boolean;
}) {
  if (!data) return null;

  const fmt = (n?: number) =>
    n !== undefined ? `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "₹0.00";

  const receiptNum = generateReceiptNum(data.id);

  return (
    <div
      className="w-full max-w-xs mx-auto rounded-sm shadow-lg font-mono text-[11px] relative overflow-hidden select-none"
      style={{ background: "#F8F5EF", color: "#1a1a1a" }}
    >
      {/* Perforated top edge */}
      <div className="flex w-full" style={{ height: 8 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="flex-1" style={{
            borderRadius: "0 0 50% 50%",
            background: i % 2 === 0 ? "hsl(var(--background))" : "transparent",
            height: 8,
          }} />
        ))}
      </div>

      <div className="px-5 py-4">
        {/* Header */}
        <div className="text-center mb-4">
          <h2 className="text-sm font-bold uppercase tracking-widest leading-tight">
            {data.merchant || "MERCHANT NAME"}
          </h2>
          <p className="text-[10px] mt-0.5 opacity-60">
            {data.address || "123 Business Rd, City, State"}
          </p>
          {data.phone && (
            <p className="text-[10px] opacity-60">{data.phone}</p>
          )}
          {data.taxId && (
            <p className="text-[10px] opacity-60 mt-0.5">GSTIN: {data.taxId}</p>
          )}
        </div>

        {/* Meta row */}
        <div className="flex justify-between text-[10px] opacity-70 mb-3">
          <span>
            {data.date
              ? format(new Date(data.date + "T00:00:00"), "dd MMM yyyy")
              : "-- --- ----"}
          </span>
          <span>{receiptNum}</span>
        </div>

        <div className="border-t border-dashed border-current opacity-20 my-3" />

        {/* Items */}
        <div className="min-h-[100px]">
          {data.items && data.items.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[9px] uppercase opacity-50 font-bold tracking-wide mb-1">
                <span className="flex-1">Description</span>
                <span className="w-8 text-center">Qty</span>
                <span className="w-16 text-right">Amt</span>
              </div>
              {data.items.map((item, i) => (
                <div key={i} className="flex justify-between gap-1">
                  <span className="flex-1 leading-tight">{item.description}</span>
                  <span className="w-8 text-center opacity-70">{item.qty}</span>
                  <span className="w-16 text-right">{fmt(item.total)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-20 opacity-30 text-[10px]">
              No items to display
            </div>
          )}
        </div>

        <div className="border-t border-dashed border-current opacity-20 my-3" />

        {/* Totals */}
        <div className="flex flex-col gap-1 text-[11px]">
          <div className="flex justify-between opacity-70">
            <span>Subtotal</span>
            <span>{fmt(data.subtotal)}</span>
          </div>
          <div className="flex justify-between opacity-70">
            <span>GST / Tax</span>
            <span>{fmt(data.tax)}</span>
          </div>
          {!!data.tip && (
            <div className="flex justify-between opacity-70">
              <span>Tip / Service</span>
              <span>{fmt(data.tip)}</span>
            </div>
          )}
          <div className="border-t border-current opacity-20 my-1" />
          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL</span>
            <span>{fmt(data.total)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-5 flex flex-col items-center gap-3">
          <p className="text-[10px] opacity-60">
            Payment: <span className="font-semibold">{data.paymentMode || "Card"}</span>
          </p>
          <Barcode />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">
            Thank You for Your Visit!
          </p>
        </div>
      </div>

      {/* Perforated bottom edge */}
      <div className="flex w-full" style={{ height: 8 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="flex-1" style={{
            borderRadius: "50% 50% 0 0",
            background: i % 2 === 0 ? "hsl(var(--background))" : "transparent",
            height: 8,
          }} />
        ))}
      </div>

      {/* Watermark overlay — shown on free plan preview and on downloaded image */}
      {watermark && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          {/* Diagonal repeating pattern */}
          <svg
            className="absolute inset-0 w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="wm-pattern" x="0" y="0" width="160" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
                <text
                  x="0" y="52"
                  fontSize="13"
                  fontFamily="monospace"
                  fontWeight="700"
                  letterSpacing="2"
                  fill="rgba(0,0,0,0.10)"
                >
                  ReceiptAI Free
                </text>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#wm-pattern)" />
          </svg>

          {/* Centre stamp */}
          <div
            className="relative z-10 border-2 rounded px-3 py-1.5 rotate-[-20deg]"
            style={{
              borderColor: "rgba(99,102,241,0.35)",
              background: "rgba(99,102,241,0.06)",
            }}
          >
            <span
              className="text-[11px] font-bold tracking-widest uppercase"
              style={{ color: "rgba(99,102,241,0.45)" }}
            >
              ReceiptAI Free
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
