/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, Layers, Grid, Sparkles, AlertCircle, Play } from "lucide-react";
import { CaptureMode } from "../types";
import { playBeep, playShutterSound } from "../utils/audio";

interface CameraScreenProps {
  captureMode: CaptureMode;
  setCaptureMode: (mode: CaptureMode) => void;
  onPhotosCaptured: (photos: string[]) => void;
}

export default function CameraScreen({
  captureMode,
  setCaptureMode,
  onPhotosCaptured,
}: CameraScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simCanvasRef = useRef<HTMLCanvasElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  
  // Capturing state tracking
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [currentCaptureIndex, setCurrentCaptureIndex] = useState(0);
  const [flashActive, setFlashActive] = useState(false);

  // Simulation variables for canvas drawing
  const simAnimationFrame = useRef<number | null>(null);
  const [simFilterColor, setSimFilterColor] = useState("#D4AF37"); // Gold
  const [simPose, setSimPose] = useState(50); // slider control for "strike a pose"

  // Initialize camera or fallback to simulation
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Simulation canvas animation loop
  useEffect(() => {
    if (isSimulated) {
      const renderSim = () => {
        const canvas = simCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Background gradient
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#050505"); // Elegant dark
        grad.addColorStop(1, "#0F0F10"); // Charcoal grey
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Draw retro sun or geometric grid
        ctx.strokeStyle = "rgba(212, 175, 55, 0.12)";
        ctx.lineWidth = 1.5;
        const cols = 20;
        const rows = 15;
        for (let i = 0; i <= cols; i++) {
          const x = (w / cols) * i;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let j = 0; j <= rows; j++) {
          const y = (h / rows) * j;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Draw simulated subject (Avatar/Face)
        const poseOffset = (simPose - 50) * 1.5;
        const centerX = w / 2 + poseOffset;
        const centerY = h / 2 + 15;

        // Draw shadow of head
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 70, 0, Math.PI * 2);
        ctx.fill();

        // Draw neck
        ctx.fillStyle = "#E5C158"; // Golden elegant skin tone
        ctx.fillRect(centerX - 18, centerY + 50, 36, 40);

        // Draw head
        ctx.fillStyle = "#F3D887"; // Lighter golden skin tone
        ctx.beginPath();
        ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
        ctx.fill();

        // Draw hair based on filter selection
        ctx.fillStyle = simFilterColor;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 25, 65, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(centerX - 65, centerY - 25, 130, 45);

        // Draw eyes
        ctx.fillStyle = "#111111";
        ctx.beginPath();
        // Left eye
        ctx.arc(centerX - 20, centerY - 5, 8, 0, Math.PI * 2);
        // Right eye
        ctx.arc(centerX + 20, centerY - 5, 8, 0, Math.PI * 2);
        ctx.fill();

        // Eye highlights
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(centerX - 18, centerY - 7, 3, 0, Math.PI * 2);
        ctx.arc(centerX + 22, centerY - 7, 3, 0, Math.PI * 2);
        ctx.fill();

        // Smile
        ctx.strokeStyle = "#856404";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        // Adjust smile based on pose slider
        ctx.arc(centerX, centerY + 10, 15, 0, Math.PI);
        ctx.stroke();

        // Blushing cheeks
        ctx.fillStyle = "rgba(212, 175, 55, 0.25)";
        ctx.beginPath();
        ctx.arc(centerX - 35, centerY + 15, 10, 0, Math.PI * 2);
        ctx.arc(centerX + 35, centerY + 15, 10, 0, Math.PI * 2);
        ctx.fill();

        // Fun floating sparkles
        const time = Date.now() * 0.002;
        ctx.fillStyle = "#D4AF37";
        for (let i = 0; i < 3; i++) {
          const sx = centerX + Math.sin(time + i * 2) * 110 + (i - 1) * 20;
          const sy = centerY - 80 + Math.cos(time + i * 1.5) * 30;
          ctx.font = "16px sans-serif";
          ctx.fillText("✨", sx, sy);
        }

        // Guide text overlay inside frame
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.font = "bold 11px font-mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("KAMERA SIMULATOR AKTIF", w / 2, 30);
        ctx.fillText("GESER POSE DI BAWAH!", w / 2, h - 20);

        simAnimationFrame.current = requestAnimationFrame(renderSim);
      };

      simAnimationFrame.current = requestAnimationFrame(renderSim);
    } else {
      if (simAnimationFrame.current) {
        cancelAnimationFrame(simAnimationFrame.current);
      }
    }

    return () => {
      if (simAnimationFrame.current) {
        cancelAnimationFrame(simAnimationFrame.current);
      }
    };
  }, [isSimulated, simFilterColor, simPose]);

  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    setIsSimulated(false);

    try {
      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setCameraError(
        "Gagal mengakses kamera. Kemungkinan izin ditolak atau kamera sedang digunakan aplikasi lain."
      );
      switchToSimulation();
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const switchToSimulation = () => {
    stopCamera();
    setIsSimulated(true);
    setCameraError(null);
  };

  // Capture a single frame (from real video or simulated canvas)
  const captureFrame = (): string => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    // Set high-res output dimensions
    canvas.width = 800;
    canvas.height = 600;

    // Flip horizontally for a mirror effect (which is natural for photobooths)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);

    if (isSimulated) {
      const simCanvas = simCanvasRef.current;
      if (simCanvas) {
        // Redraw mirrored sim on capture canvas
        ctx.drawImage(simCanvas, 0, 0, canvas.width, canvas.height);
      }
    } else {
      const video = videoRef.current;
      if (video) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }
    }

    // Reset transform
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    return canvas.toDataURL("image/png");
  };

  // Launch the automated photobooth sequencing
  const startCaptureSequence = () => {
    if (isCapturing) return;

    setIsCapturing(true);
    setCapturedPhotos([]);
    setCurrentCaptureIndex(0);

    const totalPhotosNeeded = captureMode === "single" ? 1 : 4;
    executeSingleCapture(0, totalPhotosNeeded, []);
  };

  const executeSingleCapture = (
    index: number,
    total: number,
    accumulatedPhotos: string[]
  ) => {
    setCurrentCaptureIndex(index);
    let currentCountdown = 3;
    setCountdown(currentCountdown);
    playBeep(800, 0.1);

    const interval = setInterval(() => {
      currentCountdown -= 1;
      if (currentCountdown > 0) {
        setCountdown(currentCountdown);
        playBeep(800, 0.1);
      } else {
        clearInterval(interval);
        setCountdown(null);

        // Flash screen trigger
        setFlashActive(true);
        playShutterSound();

        setTimeout(() => {
          setFlashActive(false);
          const photoData = captureFrame();
          const updatedPhotos = [...accumulatedPhotos, photoData];
          setCapturedPhotos(updatedPhotos);

          const nextIndex = index + 1;
          if (nextIndex < total) {
            // Wait 2.5 seconds for the user to change pose, then take next photo
            setTimeout(() => {
              executeSingleCapture(nextIndex, total, updatedPhotos);
            }, 2500);
          } else {
            // Done capturing all! Let's pass to customization screen
            setTimeout(() => {
              setIsCapturing(false);
              onPhotosCaptured(updatedPhotos);
            }, 800);
          }
        }, 150);
      }
    }, 1000);
  };

  return (
    <div
      id="camera-screen-container"
      className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto"
    >
      {/* Capture Section */}
      <div className="flex-1 bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col justify-between min-h-[460px] lg:min-h-[520px]">
        {/* Shutter flash screen element */}
        {flashActive && (
          <div className="absolute inset-0 z-40 bg-white animate-flash-out pointer-events-none" />
        )}

        {/* Live Preview Container */}
        <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
          {isSimulated ? (
            <canvas
              ref={simCanvasRef}
              width={640}
              height={480}
              className="w-full h-full object-cover scale-x-[-1]"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
          )}

          {/* Hidden utility canvas for frame extraction */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Countdown Display overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-35 backdrop-blur-sm">
              <div className="text-center animate-bounce">
                <span className="text-8xl md:text-9xl font-black text-[#D4AF37] drop-shadow-[0_4px_16px_rgba(212,175,55,0.5)]">
                  {countdown}
                </span>
                <p className="text-[#F2D06B] font-bold uppercase tracking-widest text-sm mt-3 animate-pulse">
                  Bersiap!
                </p>
              </div>
            </div>
          )}

          {/* Status overlay when capturing multi-shots */}
          {isCapturing && countdown === null && (
            <div className="absolute top-4 left-4 z-30 bg-[#D4AF37] text-black font-bold text-xs px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 uppercase tracking-wider animate-pulse">
              <Sparkles size={12} />
              <span>
                Mengambil Foto {currentCaptureIndex + 1} dari{" "}
                {captureMode === "single" ? 1 : 4}...
              </span>
            </div>
          )}

          {/* Camera feedback / Simulation controls */}
          {isSimulated && (
            <div className="absolute bottom-4 right-4 z-30 bg-[#050505]/90 backdrop-blur-md px-4 py-3 border border-white/10 rounded-xl flex flex-col gap-2 max-w-[200px] text-xs">
              <span className="font-semibold text-slate-300">Ganti Pose & Gaya:</span>
              <input
                id="input-sim-pose"
                type="range"
                min="10"
                max="90"
                value={simPose}
                onChange={(e) => setSimPose(Number(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Kiri</span>
                <span>Tengah</span>
                <span>Kanan</span>
              </div>
              <div className="flex gap-1 mt-1">
                {["#D4AF37", "#3b82f6", "#10b981", "#f59e0b", "#a855f7"].map((color) => (
                  <button
                    key={color}
                    onClick={() => setSimFilterColor(color)}
                    style={{ backgroundColor: color }}
                    className={`h-4 w-4 rounded-full border transition ${
                      simFilterColor === color ? "border-white scale-110" : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Capture Bar Controls */}
        <div className="bg-[#0A0A0A]/95 border-t border-white/10 p-4 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
          <div className="flex flex-col text-center sm:text-left">
            <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5 justify-center sm:justify-start">
              <Camera size={18} className="text-[#D4AF37]" />
              <span>Studio Lensa Photobooth</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isSimulated ? "Berpose di depan kamera virtual simulator!" : "Kamera aktif. Pilih mode dan klik ambil foto!"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {cameraError ? (
              <button
                id="btn-retry-camera"
                onClick={startCamera}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300 text-xs font-semibold transition"
              >
                <RefreshCw size={12} />
                <span>Coba Kamera Lagi</span>
              </button>
            ) : (
              <button
                id="btn-switch-simulation"
                onClick={isSimulated ? startCamera : switchToSimulation}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300 text-xs font-semibold transition"
              >
                <RefreshCw size={12} className="text-[#D4AF37]" />
                <span>{isSimulated ? "Gunakan Kamera Asli" : "Pakai Kamera Virtual"}</span>
              </button>
            )}

            <button
              id="btn-start-capture"
              onClick={startCaptureSequence}
              disabled={isCapturing}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold shadow-[0_0_30px_rgba(255,255,255,0.2)] transition active:scale-95"
            >
              <Play size={16} fill="black" />
              <span>{isCapturing ? "Sedang Mengambil..." : "Ambil Foto Sekarang"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode & Instruction Panel */}
      <div className="w-full lg:w-80 flex flex-col gap-4">
        {/* Mode Selector Card */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
          <h3 className="text-[10px] uppercase tracking-widest opacity-40">
            Pilih Format Capture
          </h3>

          <div className="flex flex-col gap-2">
            {/* Single Shot Mode */}
            <button
              id="btn-mode-single"
              onClick={() => setCaptureMode("single")}
              disabled={isCapturing}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition ${
                captureMode === "single"
                  ? "bg-[#D4AF37]/10 border-[#D4AF37] text-white"
                  : "bg-white/5 border-white/10 hover:border-white/20 text-slate-400 hover:text-slate-300"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  captureMode === "single" ? "bg-[#D4AF37] text-black" : "bg-white/10 text-slate-400"
                }`}
              >
                <Camera size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200">Single Shot</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  Ambil satu foto tunggal berkualitas tinggi untuk dicetak atau dibagikan.
                </p>
              </div>
            </button>

            {/* 4-Strip Classic Mode */}
            <button
              id="btn-mode-strip"
              onClick={() => setCaptureMode("strip")}
              disabled={isCapturing}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition ${
                captureMode === "strip"
                  ? "bg-[#D4AF37]/10 border-[#D4AF37] text-white"
                  : "bg-white/5 border-white/10 hover:border-white/20 text-slate-400 hover:text-slate-300"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  captureMode === "strip" ? "bg-[#D4AF37] text-black" : "bg-white/10 text-slate-400"
                }`}
              >
                <Layers size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200">4-Strip Classic</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  4 pose berbeda dalam satu film strip vertikal legendaris gaya mall 2000an!
                </p>
              </div>
            </button>

            {/* 2x2 Collage Grid Mode */}
            <button
              id="btn-mode-grid"
              onClick={() => setCaptureMode("grid")}
              disabled={isCapturing}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition ${
                captureMode === "grid"
                  ? "bg-[#D4AF37]/10 border-[#D4AF37] text-white"
                  : "bg-white/5 border-white/10 hover:border-white/20 text-slate-400 hover:text-slate-300"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  captureMode === "grid" ? "bg-[#D4AF37] text-black" : "bg-white/10 text-slate-400"
                }`}
              >
                <Grid size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200">2x2 Collage Grid</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  4 foto kolase dalam tata letak kisi modern yang cocok untuk profil media sosial.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Quick Instructions Card */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col gap-3 text-xs">
          <h4 className="font-bold text-slate-300 flex items-center gap-1.5">
            <AlertCircle size={14} className="text-[#D4AF37]" />
            <span>Petunjuk Berpose</span>
          </h4>
          <ul className="flex flex-col gap-2 text-slate-400 leading-normal font-sans pl-1">
            <li className="flex items-start gap-1.5">
              <span className="text-[#D4AF37] font-bold">•</span>
              <span>Kamu memiliki waktu 3 detik di setiap pose sebelum kamera mengambil gambar.</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-[#D4AF37] font-bold">•</span>
              <span>Pastikan pencahayaan cukup dan wajahmu menghadap langsung ke kamera.</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-[#D4AF37] font-bold">•</span>
              <span>Dalam mode Strip/Grid, nikmati jeda 2.5 detik antar pose untuk mengganti gayamu!</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
