/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { Camera, Layers, Check, Sparkles, BookOpen } from "lucide-react";
import { CaptureMode } from "./types";
import CameraScreen from "./components/CameraScreen";
import CustomizerScreen from "./components/CustomizerScreen";
import SharePrintScreen from "./components/SharePrintScreen";
import ShareView from "./components/ShareView";
import NavigationGuide from "./components/NavigationGuide";

export default function App() {
  // Simple URL search parameter routing
  const [shareId, setShareId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareParam = params.get("share");
    if (shareParam) {
      setShareId(shareParam);
    }
  }, []);

  // Main Photobooth Application States
  const [step, setStep] = useState<"camera" | "customize" | "share-print">("camera");
  const [captureMode, setCaptureMode] = useState<CaptureMode>("strip");
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [compositeImage, setCompositeImage] = useState<string>("");

  // If we are in public sharing mode, render the ShareView immediately
  if (shareId) {
    return <ShareView shareId={shareId} />;
  }

  return (
    <div
      id="app-root-container"
      className="min-h-screen bg-[#050505] text-[#E2E2E2] flex flex-col font-sans relative"
    >
      {/* Dynamic ambient backgrounds */}
      <div className="absolute top-0 inset-x-0 h-[640px] bg-gradient-to-b from-[#D4AF37]/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-10 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Header / Navigation bar */}
      <header
        id="app-header-navigation"
        className="h-16 border-b border-white/10 bg-[#0A0A0A] sticky top-0 z-40 px-6 md:px-8 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#D4AF37] to-[#F2D06B] flex items-center justify-center shadow-lg shadow-[#D4AF37]/20">
            <div className="w-3 h-3 bg-black rounded-sm"></div>
          </div>
          <div>
            <h1 className="text-md font-light tracking-widest text-white uppercase flex items-center gap-1.5">
              <span>Lumina Booth</span>
              <span className="text-[#D4AF37] text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37]/10 border border-[#D4AF37]/20 tracking-normal">
                AI
              </span>
            </h1>
          </div>
        </div>

        {/* Dynamic Stepper indicators */}
        <div className="flex items-center gap-1 md:gap-4 text-xs font-semibold bg-[#050505] p-1 rounded-xl border border-white/10">
          {/* Step 1: Camera */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
              step === "camera"
                ? "bg-[#D4AF37] text-black font-bold shadow-lg shadow-[#D4AF37]/20"
                : "text-slate-400"
            }`}
          >
            <span className={`h-4 w-4 rounded-full text-[10px] flex items-center justify-center font-bold ${step === "camera" ? "bg-black/10 text-black" : "bg-white/10 text-white"}`}>
              1
            </span>
            <span className="hidden sm:inline">Ambil Foto</span>
          </div>

          {/* Stepper Divider */}
          <div className="h-px w-4 bg-white/10 hidden sm:block" />

          {/* Step 2: Customize */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
              step === "customize"
                ? "bg-[#D4AF37] text-black font-bold shadow-lg shadow-[#D4AF37]/20"
                : capturedPhotos.length > 0
                ? "text-[#D4AF37]"
                : "text-slate-500"
            }`}
          >
            <span className={`h-4 w-4 rounded-full text-[10px] flex items-center justify-center font-bold ${step === "customize" ? "bg-black/10 text-black" : "bg-white/10 text-white"}`}>
              2
            </span>
            <span className="hidden sm:inline">Hias Frame</span>
          </div>

          <div className="h-px w-4 bg-white/10 hidden sm:block" />

          {/* Step 3: Print / Share */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
              step === "share-print"
                ? "bg-[#D4AF37] text-black font-bold shadow-lg shadow-[#D4AF37]/20"
                : "text-slate-500"
            }`}
          >
            <span className={`h-4 w-4 rounded-full text-[10px] flex items-center justify-center font-bold ${step === "share-print" ? "bg-black/10 text-black" : "bg-white/10 text-white"}`}>
              3
            </span>
            <span className="hidden sm:inline">Cetak & Share</span>
          </div>
        </div>

        {/* Navigation Walkthrough guide */}
        <div className="flex items-center gap-3">
          <NavigationGuide />
        </div>
      </header>

      {/* Main Content View Frame */}
      <main id="app-main-content-area" className="flex-1 p-6 md:p-8 flex items-center justify-center z-20">
        {step === "camera" && (
          <CameraScreen
            captureMode={captureMode}
            setCaptureMode={setCaptureMode}
            onPhotosCaptured={(photos) => {
              setCapturedPhotos(photos);
              setStep("customize");
            }}
          />
        )}

        {step === "customize" && (
          <CustomizerScreen
            photos={capturedPhotos}
            captureMode={captureMode}
            onFinished={(composite) => {
              setCompositeImage(composite);
              setStep("share-print");
            }}
            onBackToCamera={() => {
              setCapturedPhotos([]);
              setStep("camera");
            }}
          />
        )}

        {step === "share-print" && (
          <SharePrintScreen
            compositeImage={compositeImage}
            onReset={() => {
              setCapturedPhotos([]);
              setCompositeImage("");
              setStep("camera");
            }}
          />
        )}
      </main>

      {/* Footer Branding credits */}
      <footer className="border-t border-slate-900 bg-slate-950/50 py-4 px-6 text-center text-[10px] text-slate-500 font-mono tracking-wider z-10">
        <span>© 2026 INSTABOOTH AI STUDIO • POWERED BY GEMINI 3.5 FLASH • ALL RIGHTS RESERVED</span>
      </footer>
    </div>
  );
}
