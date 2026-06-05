import { ReceiptData } from "@/lib/types";
import { format } from "date-fns";

export function ReceiptPreview({ data }: { data: Partial<ReceiptData> }) {
  if (!data) return null;

  return (
    <div className="receipt-bg w-full max-w-sm mx-auto p-6 rounded-sm shadow-md font-mono text-sm relative overflow-hidden">
      {/* Sawtooth top and bottom via CSS or simple SVG could go here, but a clean card is fine too */}
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold uppercase mb-1">{data.merchant || "MERCHANT NAME"}</h2>
        <p className="text-xs opacity-75">123 Business Rd, City, State</p>
        <p className="text-xs opacity-75">Tel: (555) 123-4567</p>
        {data.taxId && <p className="text-xs opacity-75">Tax ID: {data.taxId}</p>}
      </div>

      <div className="flex justify-between text-xs mb-4">
        <span>{data.date ? format(new Date(data.date), "MMM dd, yyyy") : "Date: --"}</span>
        <span>{data.id || `REC-${Math.floor(Math.random() * 10000)}`}</span>
      </div>

      <div className="border-t-2 border-dashed border-gray-300 dark:border-gray-600 my-4"></div>

      <div className="min-h-[150px]">
        {data.items && data.items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex justify-between font-bold text-xs uppercase mb-2">
              <span className="flex-1">Item</span>
              <span className="w-12 text-right">Qty</span>
              <span className="w-16 text-right">Price</span>
            </div>
            {data.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span className="flex-1 pr-2 truncate">{item.description}</span>
                <span className="w-12 text-right">{item.qty}</span>
                <span className="w-16 text-right">{item.total.toFixed(2)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full opacity-50">
            No items to display
          </div>
        )}
      </div>

      <div className="border-t-2 border-dashed border-gray-300 dark:border-gray-600 my-4"></div>

      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{data.subtotal?.toFixed(2) || "0.00"}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{data.tax?.toFixed(2) || "0.00"}</span>
        </div>
        {!!data.tip && (
          <div className="flex justify-between">
            <span>Tip</span>
            <span>{data.tip.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
          <span>Total</span>
          <span>{data.total?.toFixed(2) || "0.00"}</span>
        </div>
      </div>

      <div className="text-center mt-8 text-xs space-y-4">
        <p>Payment: {data.paymentMode || "Card"}</p>
        <div className="flex justify-center h-12 w-full overflow-hidden opacity-50 px-4">
          {/* Simulated barcode */}
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="bg-current h-full"
              style={{ width: `${Math.max(1, Math.random() * 4)}px`, marginRight: `${Math.random() * 3}px` }}
            ></div>
          ))}
        </div>
        <p className="font-bold uppercase tracking-wider">Thank You!</p>
      </div>
    </div>
  );
}
