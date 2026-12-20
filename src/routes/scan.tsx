import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Camera,
  CameraOff,
  Clock,
  Info,
  Loader2,
  MessageSquareText,
  ScanLine,
  Sparkles,
  Square,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { PlaceMapButton, useVerifiedPlace, VerifiedNote } from "@/components/VerifiedPlace";
import type { VisionResult } from "@/lib/ai-types";
import { landmarks } from "@/lib/jordan-data";
import { speak, stopSpeaking, ttsSupported } from "@/lib/services/ttsService";
import {
  captureVideoFrame,
  fileToDataUrl,
  identifyLandmark,
  startCamera,
  urlToDataUrl,
  VisionInputError,
} from "@/lib/services/visionService";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Smart Vision Scanning — ExploreJO" },
      {
        name: "description",
        content:
          "Point your camera at any Jordanian landmark for instant AI identification, deep history, architecture notes and an audio guide.",
      },
      { property: "og:title", content: "Smart Vision Scanning — ExploreJO" },
      {
        property: "og:description",
        content: "Identify Petra, Jerash, Ajloun and the Roman Theater with live AI vision.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/scan" },
    ],
    links: [{ rel: "canonical", href: "/scan" }],
  }),
  component: Scan,
});

function ScanPlaceVerification({ name, area }: { name: string; area: string }) {
  const { t } = useApp();
  const check = useVerifiedPlace(name, area);
  return (
    <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
      <VerifiedNote status={check.status} place={check.place} />
      <PlaceMapButton href={check.mapsUrl} label={t("viewOnMaps")} />
    </div>
  );
}
function Scan() {
  const { t, lang, recordScan } = useApp();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  useEffect(() => () => {
    stopStream();
    stopSpeaking();
  }, []);

  const messageFor = (code: string) =>
    code === "too_large"
      ? t("imageTooLarge")
      : code === "unsupported"
        ? t("imageUnsupported")
        : code === "denied"
          ? t("cameraDenied")
          : code === "unavailable"
            ? t("cameraUnavailable")
            : t("visionFailed");

  const openCamera = async () => {
    setError(null);
    try {
      const stream = await startCamera();
      streamRef.current = stream;
      setCameraOn(true);
      setPreview(null);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch (err) {
      setError(messageFor(err instanceof VisionInputError ? err.message : "unavailable"));
    }
  };

  const analyse = async (image: string) => {
    setPreview(image);
    setResult(null);
    setError(null);
    setScanning(true);
    stopSpeaking();
    setSpeaking(false);
    try {
      const res = await identifyLandmark(image, lang);
      setResult(res);
      if (res.source === "ai" && res.landmarkId !== "unknown" && res.confidence >= 0.45) {
        recordScan({
          landmarkId: res.landmarkId,
          name: res.landmarkName,
          site: res.location,
          confidence: res.confidence,
          summary: res.description,
          lang,
        });
      }
    } catch (err) {
      setError(messageFor(err instanceof VisionInputError ? err.message : "failed"));
    } finally {
      setScanning(false);
    }
  };

  const capture = async () => {
    if (!videoRef.current) return;
    try {
      const frame = captureVideoFrame(videoRef.current);
      stopStream();
      await analyse(frame);
    } catch {
      setError(t("visionFailed"));
    }
  };

  const onFile = async (file: File) => {
    try {
      const data = await fileToDataUrl(file);
      stopStream();
      await analyse(data);
    } catch (err) {
      setError(messageFor(err instanceof VisionInputError ? err.message : "failed"));
    }
  };

  const onSample = async (url: string) => {
    try {
      const data = await urlToDataUrl(url);
      stopStream();
      await analyse(data);
    } catch {
      setError(t("visionFailed"));
    }
  };

  const isVerifiedResult = Boolean(
    result && result.source === "ai" && result.landmarkId !== "unknown" && result.confidence >= 0.45,
  );
  const narration = result && isVerifiedResult
    ? [
        result.landmarkName,
        result.historicalPeriod,
        result.description,
        result.architecturalFeatures.join(". "),
        result.tips.join(". "),
      ].join(". ")
    : "";

  const toggleAudio = () => {
    if (!isVerifiedResult || !narration) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!ttsSupported()) {
      setError(t("ttsUnsupported"));
      return;
    }
    setSpeaking(true);
    speak(narration, lang, { onEnd: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 pt-5 lg:grid-cols-2">
      <div className="space-y-4">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">{t("scanTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("scanSub")}</p>
        </header>

        <div
          className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-black"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) void onFile(file);
          }}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className={`size-full object-cover ${cameraOn ? "" : "hidden"}`}
          />
          {!cameraOn && preview && (
            <img src={preview} alt={result?.landmarkName ?? t("uploadImage")} className="size-full object-cover" />
          )}
          {!cameraOn && !preview && (
            <div className="bedouin-pattern flex size-full flex-col items-center justify-center gap-2 bg-hero-gradient">
              <Camera className="size-10 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">{t("dropHint")}</p>
            </div>
          )}

          <div className="pointer-events-none absolute inset-6">
            {[
              "start-0 top-0 border-s-2 border-t-2",
              "end-0 top-0 border-e-2 border-t-2",
              "start-0 bottom-0 border-s-2 border-b-2",
              "end-0 bottom-0 border-e-2 border-b-2",
            ].map((c) => (
              <span key={c} className={`absolute size-8 rounded-md border-accent ${c}`} />
            ))}
            {scanning && <span className="absolute inset-x-0 top-0 h-0.5 animate-scan bg-accent shadow-glow" />}
          </div>

          {scanning && (
            <span className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 text-xs font-medium text-accent">
              <Loader2 className="size-3.5 animate-spin" /> {t("analyzing")}
            </span>
          )}

          {result && !scanning && (
            <div className="absolute inset-x-3 top-3 flex animate-rise items-center justify-between rounded-xl bg-black/70 px-3 py-2 backdrop-blur">
              <span className="text-xs font-semibold text-white">{result.landmarkName}</span>
              <Badge className="bg-accent-gradient text-accent-foreground">{result.confidence}%</Badge>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {cameraOn ? (
            <>
              <Button className="flex-1 rounded-full shadow-glow" disabled={scanning} onClick={() => void capture()}>
                <ScanLine className="size-4" /> {t("capture")}
              </Button>
              <Button variant="outline" className="rounded-full" onClick={stopStream}>
                <CameraOff className="size-4" /> {t("closeCamera")}
              </Button>
            </>
          ) : (
            <>
              <Button
                className="flex-1 rounded-full shadow-glow"
                disabled={scanning}
                onClick={() => void openCamera()}
              >
                <Camera className="size-4" /> {t("openCamera")}
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                disabled={scanning}
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="size-4" /> {t("uploadImage")}
              </Button>
            </>
          )}
          {preview && !cameraOn && (
            <Button
              variant="ghost"
              className="rounded-full"
              onClick={() => {
                setPreview(null);
                setResult(null);
                setError(null);
                stopSpeaking();
                setSpeaking(false);
              }}
            >
              <X className="size-4" /> {t("retake")}
            </Button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void onFile(file);
            }}
          />
        </div>

        {error && (
          <p className="flex items-start gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" /> {error}
          </p>
        )}

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {t("testSamples")}
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {landmarks.map((l) => (
              <button
                key={l.id}
                onClick={() => void onSample(l.image)}
                disabled={scanning}
                className={`overflow-hidden rounded-xl border transition-all ${
                  result?.landmarkId === l.id ? "border-accent shadow-glow" : "border-border"
                }`}
              >
                <img
                  src={l.image}
                  alt={l.name.en}
                  loading="lazy"
                  width={400}
                  height={400}
                  className="aspect-square w-full object-cover"
                />
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-4">
        {result ? (
          <section className="animate-rise space-y-4 rounded-3xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-accent">
                  {isVerifiedResult ? t("identified") : t("notIdentified")}
                </p>
                <h2 className="text-xl font-bold">
                  {isVerifiedResult ? result.landmarkName : t("notIdentified")}
                </h2>
                {isVerifiedResult && (
                  <p className="text-xs text-muted-foreground">
                    {result.landmarkNameAr} · {result.location}
                  </p>
                )}
              </div>
              <Badge variant="secondary" className="shrink-0 text-[10px]">
                {isVerifiedResult ? t("poweredByAi") : t("notIdentified")}
              </Badge>
            </div>

            {isVerifiedResult ? (
              <>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <Badge variant="outline">{result.category}</Badge>
                  <Badge variant="outline">{result.historicalPeriod}</Badge>
                  <Badge variant="outline" className="gap-1">
                    <Clock className="size-3" /> {result.suggestedMinutes} {t("min")}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{result.description}</p>
              </>
            ) : (
              <p className="rounded-xl border border-dashed border-amber-500/40 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-300">
                {t("visionNotVerified")}
              </p>
            )}
            {isVerifiedResult && (
              <ScanPlaceVerification name={result.landmarkName} area={result.location} />
            )}

            {isVerifiedResult && result.architecturalFeatures.length > 0 && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold">
                  <Sparkles className="size-3.5 text-accent" /> {t("architecture")}
                </p>
                <ul className="space-y-1">
                  {result.architecturalFeatures.map((f) => (
                    <li key={f} className="text-xs text-muted-foreground">
                      • {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isVerifiedResult && result.tips.length > 0 && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold">
                  <Info className="size-3.5 text-accent" /> {t("tips")}
                </p>
                <ul className="space-y-1">
                  {result.tips.map((tip) => (
                    <li key={tip} className="text-xs text-muted-foreground">
                      • {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {isVerifiedResult && (
                <Button variant="outline" className="rounded-full" onClick={toggleAudio}>
                  {speaking ? <Square className="size-4" /> : <Volume2 className="size-4" />}
                  {speaking ? t("stopAudio") : t("audioGuide")}
                </Button>
              )}
              <Button asChild className="rounded-full">
                <Link
                  to="/assistant"
                  search={{
                    q: isVerifiedResult
                      ? (lang === "en"
                          ? `Tell me more about ${result.landmarkName} and what to do nearby.`
                          : `احكيلي أكثر عن ${result.landmarkName} وشو أعمل بالقرب منها.`)
                      : (lang === "en"
                          ? "My photo could not be identified. How can I recognise this place safely?"
                          : "ما قدرنا نحدد الصورة. كيف أقدر أتعرف على المكان بطريقة صحيحة؟"),
                  }}
                >
                  <MessageSquareText className="size-4" /> {t("askAi")}
                </Link>
              </Button>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-dashed border-border bg-card/40 p-6 text-center">
            <ScanLine className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-2 text-sm font-semibold">{t("scanTitle")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("scanSub")}</p>
          </section>
        )}
      </div>
    </div>
  );
}
