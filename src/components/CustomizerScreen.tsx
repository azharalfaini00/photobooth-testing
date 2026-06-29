/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { Sparkles, Sliders, Type, Palette, ArrowRight, ArrowLeft, Plus, Trash2, Cpu, Smile } from "lucide-react";
import { CaptureMode, FrameTheme, BackgroundPattern, Sticker, AIAnalysisResult } from "../types";
import { FILTERS, FRAMES, PATTERNS, STICKER_OPTIONS } from "../constants/templates";

interface CustomizerScreenProps {
  photos: string[];
  captureMode: CaptureMode;
  onFinished: (compositeImage: string) => void;
  onBackToCamera: () => void;
}

export default function CustomizerScreen({
  photos,
  captureMode,
  onFinished,
  onBackToCamera,
}: CustomizerScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // States for customization
  const [selectedFilter, setSelectedFilter] = useState("warm-retro");
  const [selectedFrame, setSelectedFrame] = useState<FrameTheme>(FRAMES[0]);
  const [selectedPattern, setSelectedPattern] = useState<BackgroundPattern>(PATTERNS[0]);
  const [captionText, setCaptionText] = useState("Happy Moments ✨");
  const [fontSize, setFontSize] = useState(24);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [activeStickerId, setActiveStickerId] = useState<string | null>(null);

  // Slider controls for manual/AI filters
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(110);
  const [saturation, setSaturation] = useState(115);
  const [sepia, setSepia] = useState(10);
  const [hueRotate, setHueRotate] = useState(0);

  // AI Beautify state
  const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);
  const [aiResult, setAIResult] = useState<AIAnalysisResult | null>(null);

  // Regeneate composite on setting changes
  useEffect(() => {
    generateComposite();
  }, [
    photos,
    captureMode,
    selectedFilter,
    selectedFrame,
    selectedPattern,
    captionText,
    fontSize,
    stickers,
    brightness,
    contrast,
    saturation,
    sepia,
    hueRotate,
  ]);

  // Generate the composite photobooth layout on canvas
  const generateComposite = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Establish canvas size based on mode
    let canvasWidth = 400;
    let canvasHeight = 1100;

    if (captureMode === "single") {
      canvasWidth = 600;
      canvasHeight = 720;
    } else if (captureMode === "grid") {
      canvasWidth = 720;
      canvasHeight = 840;
    } else {
      // vertical 4-strip
      canvasWidth = 360;
      canvasHeight = 1140;
    }

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // 2. Draw outer frame background pattern/color
    ctx.fillStyle = selectedFrame.bgColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw customized frame border styling
    ctx.strokeStyle = selectedFrame.borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, canvasWidth - 14, canvasHeight - 14);

    // 3. Load and draw all photos with active filters
    const loadAndProcessImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
      });
    };

    const loadedImages = await Promise.all(photos.map(loadAndProcessImage));

    // Compile filter string
    const filterStr = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${sepia}%) hue-rotate(${hueRotate}deg)`;

    // Draw images inside frame boundaries
    if (captureMode === "single" && loadedImages[0]) {
      const img = loadedImages[0];
      const marginX = 40;
      const marginY = 40;
      const imgW = canvasWidth - marginX * 2;
      const imgH = 500;

      // Draw photo container background / drop shadow
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(marginX, marginY, imgW, imgH);

      // Draw photo with active CSS filter modifications
      ctx.save();
      ctx.filter = filterStr;
      ctx.drawImage(img, marginX, marginY, imgW, imgH);
      ctx.restore();

      // Border around photo
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      ctx.lineWidth = 3;
      ctx.strokeRect(marginX, marginY, imgW, imgH);
    } 
    else if (captureMode === "grid") {
      const marginX = 35;
      const marginY = 35;
      const gap = 20;
      const imgW = (canvasWidth - marginX * 2 - gap) / 2;
      const imgH = 320;

      const positions = [
        { x: marginX, y: marginY },
        { x: marginX + imgW + gap, y: marginY },
        { x: marginX, y: marginY + imgH + gap },
        { x: marginX + imgW + gap, y: marginY + imgH + gap },
      ];

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          ctx.save();
          ctx.filter = filterStr;
          ctx.drawImage(img, positions[i].x, positions[i].y, imgW, imgH);
          ctx.restore();

          ctx.strokeStyle = "rgba(0,0,0,0.1)";
          ctx.lineWidth = 3;
          ctx.strokeRect(positions[i].x, positions[i].y, imgW, imgH);
        }
      }
    } 
    else {
      // classic vertical strip
      const marginX = 25;
      const startY = 25;
      const gap = 15;
      const imgW = canvasWidth - marginX * 2;
      const imgH = 220;

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          const y = startY + i * (imgH + gap);
          ctx.save();
          ctx.filter = filterStr;
          ctx.drawImage(img, marginX, y, imgW, imgH);
          ctx.restore();

          ctx.strokeStyle = "rgba(0,0,0,0.1)";
          ctx.lineWidth = 3;
          ctx.strokeRect(marginX, y, imgW, imgH);
        }
      }
    }

    // 4. Draw customized caption text at the bottom
    ctx.fillStyle = selectedFrame.textColor;
    ctx.textAlign = "center";
    ctx.font = `bold ${fontSize}px "Space Grotesk", sans-serif`;

    const bottomY = canvasHeight - 65;
    ctx.fillText(captionText, canvasWidth / 2, bottomY);

    // Draw metadata timestamp at bottom edge
    ctx.fillStyle = `${selectedFrame.textColor}80`; // opacity 50%
    ctx.font = '10px "JetBrains Mono", monospace';
    const dateStr = new Date().toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    ctx.fillText(`INSTABOOTH AI • ${dateStr}`, canvasWidth / 2, canvasHeight - 30);

    // 5. Draw overlay stickers
    stickers.forEach((sticker) => {
      const sx = (sticker.x / 100) * canvasWidth;
      const sy = (sticker.y / 100) * canvasHeight;
      ctx.font = `${36 * sticker.scale}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sticker.emoji, sx, sy);

      // If sticker is active/selected, draw a subtle helper circle around it
      if (sticker.id === activeStickerId) {
        ctx.strokeStyle = "#D4AF37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  };

  // Trigger server-side Gemini AI Beautification
  const handleAIBeautify = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsAIAnalyzing(true);
    setAIResult(null);

    try {
      // Fetch a snapshot of current canvas state to send to Gemini
      const dataUrl = canvas.toDataURL("image/png");

      const response = await fetch("/api/gemini/beautify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });

      if (!response.ok) {
        throw new Error("Gagal menghubungi server AI");
      }

      const data: AIAnalysisResult = await response.json();
      setAIResult(data);

      // Automatically apply recommended enhancements and stickers!
      if (data.filterRecommendations) {
        setBrightness(data.filterRecommendations.brightness);
        setContrast(data.filterRecommendations.contrast);
        setSaturation(data.filterRecommendations.saturation);
        setSepia(data.filterRecommendations.sepia);
        setHueRotate(data.filterRecommendations.hueRotate);
      }
      if (data.caption) {
        setCaptionText(data.caption);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAIAnalyzing(false);
    }
  };

  // Add a decorative sticker to the composite
  const addSticker = (emoji: string) => {
    // Generate a sticker positioned near the center of the frame
    const newSticker: Sticker = {
      id: Math.random().toString(),
      emoji,
      x: 40 + Math.random() * 20, // range 40 - 60
      y: 75 + Math.random() * 15, // bottom area
      scale: 1.0,
    };
    setStickers([...stickers, newSticker]);
    setActiveStickerId(newSticker.id);
  };

  // Remove active sticker
  const removeActiveSticker = () => {
    if (!activeStickerId) return;
    setStickers(stickers.filter((s) => s.id !== activeStickerId));
    setActiveStickerId(null);
  };

  // Adjust scale of active sticker
  const scaleActiveSticker = (amount: number) => {
    if (!activeStickerId) return;
    setStickers(
      stickers.map((s) => {
        if (s.id === activeStickerId) {
          return { ...s, scale: Math.max(0.5, Math.min(2.5, s.scale + amount)) };
        }
        return s;
      })
    );
  };

  const handleDragSticker = (dir: "up" | "down" | "left" | "right", step = 3) => {
    if (!activeStickerId) return;
    setStickers(
      stickers.map((s) => {
        if (s.id === activeStickerId) {
          let nx = s.x;
          let ny = s.y;
          if (dir === "left") nx -= step;
          if (dir === "right") nx += step;
          if (dir === "up") ny -= step;
          if (dir === "down") ny += step;
          return { ...s, x: Math.max(5, Math.min(95, nx)), y: Math.max(5, Math.min(95, ny)) };
        }
        return s;
      })
    );
  };

  // Pass completed image strip to parent
  const handleSaveAndNext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onFinished(canvas.toDataURL("image/png"));
  };

  return (
    <div
      id="customizer-screen-container"
      className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl mx-auto items-stretch"
    >
      {/* Live Preview Column */}
      <div className="flex-1 flex flex-col items-center justify-center bg-[#050505] border border-white/10 rounded-2xl p-6 shadow-2xl relative min-h-[460px] lg:min-h-[600px]">
        {/* Background Canvas Visual */}
        <div className="absolute inset-0 bg-[#050505] overflow-hidden rounded-2xl pointer-events-none opacity-30">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
        </div>

        {/* Scrollable Canvas area for long filmstrips */}
        <div className="relative max-h-[500px] lg:max-h-[580px] overflow-y-auto p-4 border border-white/10 bg-black rounded-xl shadow-inner scrollbar-thin scrollbar-thumb-[#D4AF37]">
          <canvas
            ref={canvasRef}
            className="shadow-2xl mx-auto rounded-lg max-w-full max-h-[520px] object-contain cursor-pointer"
            onClick={() => setActiveStickerId(null)}
          />
        </div>

        <p className="text-[10px] text-slate-500 font-mono mt-3">
          Ukuran Output: {captureMode === "single" ? "600x720px" : captureMode === "grid" ? "720x840px" : "360x1140px"} • format PNG
        </p>
      </div>

      {/* Editor Controls Column */}
      <div className="w-full lg:w-96 flex flex-col gap-5">
        {/* AI Beautifier Panel */}
        <div className="bg-gradient-to-br from-[#D4AF37]/10 via-[#0A0A0A] to-[#050505] border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
              <Cpu size={14} className="text-[#D4AF37] animate-spin-slow" />
              <span>AI Smart Beautifier</span>
            </h3>
            {aiResult && (
              <span className="bg-[#D4AF37] text-black font-bold text-xs px-2.5 py-0.5 rounded-full shadow-[0_0_10px_rgba(212,175,55,0.4)]">
                GRADE: {aiResult.aiGrade}
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-400 leading-normal mb-4">
            Ubah foto estetikmu jadi mahakarya! Gemini AI akan menganalisis sudut pandang, ekspresi, dan warna untuk memberikan setting filter & slogan yang sempurna secara otomatis.
          </p>

          {!aiResult ? (
            <button
              id="btn-ai-beautify"
              onClick={handleAIBeautify}
              disabled={isAIAnalyzing}
              className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F2D06B] text-black text-xs font-bold shadow-lg shadow-[#D4AF37]/10 transition duration-200 active:scale-95"
            >
              {isAIAnalyzing ? "Menganalisis Foto Anda..." : "Sempurnakan dengan AI ✨"}
            </button>
          ) : (
            <div className="bg-black border border-white/10 p-3 rounded-xl flex flex-col gap-2">
              <div className="flex items-start gap-2 text-xs">
                <Smile size={16} className="text-[#D4AF37] shrink-0 mt-0.5" />
                <p className="text-slate-200 italic leading-relaxed">
                  "{aiResult.comment}"
                </p>
              </div>
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">AI Filter Terpasang</span>
                <button
                  id="btn-reset-ai"
                  onClick={() => {
                    setAIResult(null);
                    setBrightness(100);
                    setContrast(100);
                    setSaturation(100);
                    setSepia(0);
                    setHueRotate(0);
                  }}
                  className="text-[10px] text-[#D4AF37] hover:text-[#F2D06B] font-bold hover:underline transition"
                >
                  Reset Manual
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Customization Tabs */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
          {/* Slogan Text input */}
          <div className="flex flex-col gap-2">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <Type size={12} className="text-[#D4AF37]" />
              <span>Slogan & Tulisan Frame</span>
            </h4>
            <input
              id="input-caption"
              type="text"
              maxLength={30}
              value={captionText}
              onChange={(e) => setCaptionText(e.target.value)}
              placeholder="Tulis tulisan frame..."
              className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#D4AF37] font-sans"
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500">Ukuran Tulisan:</span>
              <div className="flex items-center gap-1.5">
                {[18, 24, 30].map((size) => (
                  <button
                    key={size}
                    onClick={() => setFontSize(size)}
                    className={`h-6 px-2 text-[10px] rounded border font-semibold transition ${
                      fontSize === size
                        ? "bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]"
                        : "border-white/10 text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    {size}px
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Color Frame Selector */}
          <div className="flex flex-col gap-2">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <Palette size={12} className="text-[#D4AF37]" />
              <span>Gaya Frame Klasik</span>
            </h4>
            <div className="grid grid-cols-4 gap-1.5">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFrame(f)}
                  className={`h-11 rounded-lg border flex flex-col items-center justify-center p-1 transition overflow-hidden ${
                    selectedFrame.id === f.id
                      ? "border-[#D4AF37] shadow-lg shadow-[#D4AF37]/10"
                      : "border-white/10 hover:border-white/20"
                  }`}
                  style={{ backgroundColor: f.bgColor }}
                >
                  <span
                    className="text-[9px] font-extrabold truncate w-full text-center"
                    style={{ color: f.textColor }}
                  >
                    {f.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Filters Adjusters sliders */}
          <div className="flex flex-col gap-2.5 border-t border-white/5 pt-3">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <Sliders size={12} className="text-[#D4AF37]" />
              <span>Manual Color Adjustments</span>
            </h4>

            {/* Brightness */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Kecerahan (Brightness)</span>
                <span className="font-mono text-slate-500">{brightness}%</span>
              </div>
              <input
                id="slider-brightness"
                type="range"
                min="80"
                max="130"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>

            {/* Contrast */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Kontras (Contrast)</span>
                <span className="font-mono text-slate-500">{contrast}%</span>
              </div>
              <input
                id="slider-contrast"
                type="range"
                min="80"
                max="130"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>

            {/* Saturation */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Saturasi (Saturate)</span>
                <span className="font-mono text-slate-500">{saturation}%</span>
              </div>
              <input
                id="slider-saturation"
                type="range"
                min="70"
                max="150"
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>

            {/* Sepia */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Filter Sepia Vintage</span>
                <span className="font-mono text-slate-500">{sepia}%</span>
              </div>
              <input
                id="slider-sepia"
                type="range"
                min="0"
                max="100"
                value={sepia}
                onChange={(e) => setSepia(Number(e.target.value))}
                className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>
          </div>

          {/* Stickers Section */}
          <div className="flex flex-col gap-2 border-t border-white/5 pt-3">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
              <Smile size={12} className="text-[#D4AF37]" />
              <span>Tempel Stiker Lucu</span>
            </h4>
            <div className="flex flex-wrap gap-1.5 max-h-[70px] overflow-y-auto p-1.5 bg-black rounded-lg">
              {STICKER_OPTIONS.map((emoji, i) => (
                <button
                  key={i}
                  onClick={() => addSticker(emoji)}
                  className="text-lg hover:scale-125 transition active:scale-95"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Sticker Editor controls if sticker is selected */}
            {activeStickerId && (
              <div className="bg-black border border-white/10 p-2.5 rounded-lg flex flex-col gap-2 mt-1">
                <span className="text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider">Atur Letak Stiker</span>
                <div className="flex items-center justify-between">
                  <div className="grid grid-cols-3 gap-1">
                    <span />
                    <button onClick={() => handleDragSticker("up")} className="p-1 border border-white/10 rounded hover:bg-white/5 text-slate-400">▲</button>
                    <span />
                    <button onClick={() => handleDragSticker("left")} className="p-1 border border-white/10 rounded hover:bg-white/5 text-slate-400">◀</button>
                    <button onClick={() => handleDragSticker("down")} className="p-1 border border-white/10 rounded hover:bg-white/5 text-slate-400">▼</button>
                    <button onClick={() => handleDragSticker("right")} className="p-1 border border-white/10 rounded hover:bg-white/5 text-slate-400">▶</button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex gap-1.5">
                      <button onClick={() => scaleActiveSticker(0.15)} className="px-2 py-0.5 border border-white/10 hover:bg-white/5 rounded text-xs text-slate-300">Scale +</button>
                      <button onClick={() => scaleActiveSticker(-0.15)} className="px-2 py-0.5 border border-white/10 hover:bg-white/5 rounded text-xs text-slate-300">Scale -</button>
                    </div>
                    <button
                      onClick={removeActiveSticker}
                      className="flex items-center justify-center gap-1 py-1 px-2 border border-rose-950 bg-rose-950/20 text-[10px] text-rose-400 hover:text-rose-300 rounded transition font-bold"
                    >
                      <Trash2 size={10} />
                      Hapus Stiker
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation Action */}
        <div className="flex items-center justify-between mt-2">
          <button
            id="btn-back-camera"
            onClick={onBackToCamera}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 text-xs font-bold transition"
          >
            <ArrowLeft size={14} />
            <span>Foto Ulang</span>
          </button>

          <button
            id="btn-finish-custom"
            onClick={handleSaveAndNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#F2D06B] text-black text-xs font-bold shadow-lg shadow-[#D4AF37]/15 transition duration-200 active:scale-95"
          >
            <span>Cetak & Simpan Strip</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
