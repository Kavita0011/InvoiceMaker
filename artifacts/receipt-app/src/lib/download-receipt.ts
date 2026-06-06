import html2canvas from "html2canvas";

export async function downloadReceiptAsPng(
  element: HTMLElement,
  filename: string,
  watermark: boolean
): Promise<void> {
  const canvas = await html2canvas(element, {
    backgroundColor: "#F8F5EF",
    scale: 3,
    useCORS: true,
    logging: false,
  });

  if (watermark) {
    stampWatermark(canvas);
  }

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function stampWatermark(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  ctx.save();

  // Diagonal repeating text
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 5);

  const text = "ReceiptAI Free";
  const fontSize = Math.round(W * 0.06);
  ctx.font = `bold ${fontSize}px monospace`;
  ctx.fillStyle = "rgba(0, 0, 0, 0.09)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const colSpacing = W * 0.7;
  const rowSpacing = fontSize * 3.5;
  const rows = Math.ceil(H * 1.6 / rowSpacing) + 2;
  const cols = Math.ceil(W * 1.6 / colSpacing) + 2;

  for (let r = -rows; r <= rows; r++) {
    for (let c = -cols; c <= cols; c++) {
      ctx.fillText(text, c * colSpacing, r * rowSpacing);
    }
  }

  ctx.restore();

  // Centre stamp box
  ctx.save();
  const stampW = W * 0.62;
  const stampH = fontSize * 2.2;
  const stampX = (W - stampW) / 2;
  const stampY = (H - stampH) / 2;

  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 9);
  ctx.translate(-W / 2, -H / 2);

  ctx.strokeStyle = "rgba(99,102,241,0.38)";
  ctx.lineWidth = Math.max(2, W * 0.005);
  ctx.fillStyle = "rgba(99,102,241,0.06)";
  roundRect(ctx, stampX, stampY, stampW, stampH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.font = `bold ${Math.round(fontSize * 0.9)}px monospace`;
  ctx.fillStyle = "rgba(99,102,241,0.45)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "3px";
  ctx.fillText("ReceiptAI Free", W / 2, H / 2);

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
