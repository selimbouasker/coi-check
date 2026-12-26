/** Makes a clean page look like a scan or a fax. Works with any canvas, in the browser or in Node. */

export type PaperLook = "clean" | "scan" | "fax";

export type CanvasFactory = (width: number, height: number) => HTMLCanvasElement;

const DEGREES = Math.PI / 180;
const FAX_THRESHOLD = 170;

export function wearPaper(
  page: HTMLCanvasElement,
  look: Exclude<PaperLook, "clean">,
  createCanvas: CanvasFactory,
): HTMLCanvasElement {
  return look === "scan" ? toScan(page, createCanvas) : toFax(page, createCanvas);
}

/** An office scan: tilted, grey on one side, stamped on arrival. */
function toScan(page: HTMLCanvasElement, createCanvas: CanvasFactory): HTMLCanvasElement {
  const { canvas, context } = tilt(page, 1.4, 0.75, createCanvas);
  context.globalCompositeOperation = "multiply";
  drawStamp(context, canvas.width * 0.52, canvas.height * 0.8, canvas.width / 1100);

  const light = context.createLinearGradient(0, 0, canvas.width, 0);
  light.addColorStop(0, "#f6f6f4");
  light.addColorStop(0.8, "#f1f1ef");
  light.addColorStop(1, "#cfcfcd");
  context.fillStyle = light;
  context.fillRect(0, 0, canvas.width, canvas.height);

  speckle(context, 1500, "rgba(60, 60, 60, 0.6)");
  return canvas;
}

/** A fax: coarse, in pure black and white, with a transmission line on top. */
function toFax(page: HTMLCanvasElement, createCanvas: CanvasFactory): HTMLCanvasElement {
  const { canvas, context } = tilt(page, -0.9, 0.62, createCanvas);
  speckle(context, 700, "black");
  context.fillStyle = "black";
  context.font = `bold ${canvas.width / 62}px "Courier New", monospace`;
  context.fillText("10:42AM   JUNIPER ST INS   510 555 0142   P. 01/01", canvas.width * 0.05, canvas.height * 0.017);

  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = (image.data[i] ?? 0) > FAX_THRESHOLD ? 255 : 0;
    image.data.fill(value, i, i + 3);
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** Rotates the page. Drawing it smaller loses detail, as a real scanner does. */
function tilt(page: HTMLCanvasElement, degrees: number, scale: number, createCanvas: CanvasFactory) {
  const canvas = createCanvas(Math.round(page.width * scale), Math.round(page.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw the page.");
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(degrees * DEGREES);
  context.drawImage(page, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
  context.restore();
  return { canvas, context };
}

function drawStamp(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.save();
  context.translate(x, y);
  context.rotate(-9 * DEGREES);
  context.scale(size, size);
  context.strokeStyle = context.fillStyle = "#b22a30";
  context.lineWidth = 5;
  context.strokeRect(-150, -42, 300, 84);
  context.font = 'bold 46px "Courier New", monospace';
  context.textAlign = "center";
  context.fillText("RECEIVED", 0, 15);
  context.restore();
}

function speckle(context: CanvasRenderingContext2D, amount: number, color: string) {
  context.fillStyle = color;
  for (let i = 0; i < amount; i++) {
    context.fillRect(Math.random() * context.canvas.width, Math.random() * context.canvas.height, 1.5, 1.5);
  }
}
