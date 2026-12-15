import { recogniseLandmark } from "@/lib/ai.functions";
import { getActiveUiLang } from "@/lib/languages";
import type { Lang, VisionResult } from "@/lib/ai-types";

export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export class VisionInputError extends Error {}

/** Validates, downscales and encodes a user-supplied image for the vision model. */
export async function fileToDataUrl(file: File): Promise<string> {
  if (!ACCEPTED.includes(file.type.toLowerCase())) {
    throw new VisionInputError("unsupported");
  }
  if (file.size > MAX_IMAGE_BYTES) throw new VisionInputError("too_large");
  const raw = await readAsDataUrl(file);
  return downscale(raw);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new VisionInputError("unreadable"));
    reader.readAsDataURL(file);
  });
}

/** Keeps the longest edge at 1024px so uploads stay small and fast. */
export function downscale(dataUrl: string, max = 1024): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/** Grabs the current frame of a live camera feed as a JPEG data URL. */
export function captureVideoFrame(video: HTMLVideoElement): string {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth || 1024;
  canvas.height = video.videoHeight || 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new VisionInputError("capture_failed");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export async function identifyLandmark(image: string, lang: Lang): Promise<VisionResult> {
  return recogniseLandmark({ data: { image, lang, uiLang: getActiveUiLang() } });
}

/** Loads a bundled sample photo (or any same-origin URL) as a downscaled data URL. */
export async function urlToDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new VisionInputError("unreadable");
  const blob = await res.blob();
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new VisionInputError("unreadable"));
    reader.readAsDataURL(blob);
  });
  return downscale(raw);
}

/** Starts a rear-facing camera stream, or throws "denied" / "unavailable". */
export async function startCamera(facing: "environment" | "user" = "environment"): Promise<MediaStream> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new VisionInputError("unavailable");
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
  } catch (err) {
    const name = (err as Error).name;
    throw new VisionInputError(
      name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable",
    );
  }
}
