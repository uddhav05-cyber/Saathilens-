export type ImageQualityIssue = "good" | "blurry" | "dark" | "bright" | "small";

export interface ImageQualityReport {
  status: ImageQualityIssue;
  sharpness: number;
  brightness: number;
  width: number;
  height: number;
}

export interface QueuedPage {
  id: string;
  fileName: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
  dataBase64: string;
  previewUrl: string;
  quality: ImageQualityReport | null;
}

const MAX_RAW_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export function analyzeCanvasQuality(canvas: HTMLCanvasElement): ImageQualityReport {
  const width = canvas.width;
  const height = canvas.height;
  if (width < 420 || height < 320) {
    return { status: "small", sharpness: 0, brightness: 128, width, height };
  }

  // Sample onto a small analysis canvas for fast Laplacian sharpness + brightness
  const sampleW = 240;
  const sampleH = Math.max(120, Math.round((height / width) * sampleW));
  const off = document.createElement("canvas");
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { status: "good", sharpness: 100, brightness: 140, width, height };
  }

  ctx.drawImage(canvas, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const gray = new Float32Array(sampleW * sampleH);

  let sumLum = 0;
  for (let i = 0; i < gray.length; i += 1) {
    const idx = i * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    gray[i] = lum;
    sumLum += lum;
  }
  const brightness = sumLum / gray.length;

  // Laplacian variance on center 70% region (where document usually sits)
  const x0 = Math.floor(sampleW * 0.15);
  const x1 = Math.ceil(sampleW * 0.85) - 1;
  const y0 = Math.floor(sampleH * 0.15);
  const y1 = Math.ceil(sampleH * 0.85) - 1;

  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;

  for (let y = y0 + 1; y < y1; y += 1) {
    for (let x = x0 + 1; x < x1; x += 1) {
      const idx = y * sampleW + x;
      const lap =
        gray[idx - 1] +
        gray[idx + 1] +
        gray[idx - sampleW] +
        gray[idx + sampleW] -
        4 * gray[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      count += 1;
    }
  }

  const meanLap = count > 0 ? lapSum / count : 0;
  const variance = count > 0 ? lapSqSum / count - meanLap * meanLap : 0;

  let status: ImageQualityIssue = "good";
  if (brightness < 55) {
    status = "dark";
  } else if (brightness > 242) {
    status = "bright";
  } else if (variance < 68) {
    status = "blurry";
  }

  return {
    status,
    sharpness: Math.round(variance),
    brightness: Math.round(brightness),
    width,
    height,
  };
}

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image."));
    img.src = url;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read file."));
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export async function processUploadedFile(
  file: File,
  lowBandwidth: boolean
): Promise<QueuedPage> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("UNSUPPORTED_FILE");
  }
  if (file.size > MAX_RAW_FILE_BYTES && file.type === "application/pdf") {
    throw new Error("UNSUPPORTED_FILE");
  }

  const id = `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (file.type === "application/pdf") {
    const dataUrl = await readFileAsDataUrl(file);
    return {
      id,
      fileName: file.name,
      mimeType: "application/pdf",
      dataBase64: dataUrl,
      previewUrl: "",
      quality: null,
    };
  }

  // Image file: decode & compress cleanly on canvas
  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(rawUrl);
    const maxDim = lowBandwidth ? 1024 : 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable.");
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const quality = analyzeCanvasQuality(canvas);
    const jpegQuality = lowBandwidth ? 0.68 : 0.84;
    const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality);

    return {
      id,
      fileName: file.name,
      mimeType: "image/jpeg",
      dataBase64: dataUrl,
      previewUrl: dataUrl,
      quality,
    };
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}

export async function rotateQueuedImage(
  page: QueuedPage,
  degrees: number = 90
): Promise<QueuedPage> {
  if (page.mimeType === "application/pdf" || !page.previewUrl) {
    return page;
  }
  const img = await loadImageFromUrl(page.previewUrl);
  const rad = (degrees * Math.PI) / 180;
  const swap = Math.abs(degrees % 180) === 90;
  const canvas = document.createElement("canvas");
  canvas.width = swap ? img.height : img.width;
  canvas.height = swap ? img.width : img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return page;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
  const quality = analyzeCanvasQuality(canvas);
  return {
    ...page,
    mimeType: "image/jpeg",
    dataBase64: dataUrl,
    previewUrl: dataUrl,
    quality,
  };
}
