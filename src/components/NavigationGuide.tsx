/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { HelpCircle, ChevronRight, ChevronLeft, X, BookOpen } from "lucide-react";

interface GuideStep {
  title: string;
  description: string;
  badge: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    title: "1. Ambil Foto Otomatis 📸",
    description: "Pilih mode foto: Single Shot (1 foto), 4-Strip Classic (film strip vertikal), atau 2x2 Grid (kolase). Klik tombol kamera untuk memulai hitungan mundur otomatis (3, 2, 1... Flash!).",
    badge: "Capture",
  },
  {
    title: "2. Edit & Kustomisasi Kreatif ✨",
    description: "Gunakan filter warna retro, sepia, atau neon. Ubah warna frame latar belakang, tambahkan teks tulisan kustom, dan tempel stiker lucu sesukamu. Geser dan atur letaknya dengan mudah!",
    badge: "Personalize",
  },
  {
    title: "3. Filter AI Pintar (Beautify) 🤖",
    description: "Klik tombol AI Beautify! Gemini AI akan menganalisis fotomu secara cerdas, memberikan ulasan kecantikan unik, merekomendasikan penyesuaian filter foto terbaik, serta membuat slogan teks otomatis yang pas dengan fotomu.",
    badge: "AI Magic",
  },
  {
    title: "4. Cetak Instan & Berbagi QR Code 🖨️",
    description: "Hubungkan ke printer Bluetooth simulasi atau gunakan printer PC standar untuk mencetak hasil foto secara instan. Buat QR code agar teman-temanmu bisa mengunduh fotomu langsung di HP mereka!",
    badge: "Print & Share",
  },
];

export default function NavigationGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < GUIDE_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <>
      {/* Floating help button */}
      <button
        id="btn-help-guide"
        onClick={() => {
          setIsOpen(true);
          setCurrentStep(0);
        }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition shadow-md"
        title="Panduan Navigasi"
      >
        <HelpCircle size={14} className="text-pink-400 animate-pulse" />
        <span>Panduan Kios</span>
      </button>

      {/* Modal Guide */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            id="guide-modal-container"
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 text-slate-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-pink-500" />
                <h3 className="font-semibold text-sm tracking-wide text-white uppercase">
                  Panduan Penggunaan
                </h3>
              </div>
              <button
                id="btn-close-guide"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Badge */}
              <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-pink-500/10 text-pink-400 border border-pink-500/20 mb-3">
                {GUIDE_STEPS[currentStep].badge}
              </div>

              {/* Title */}
              <h4 className="text-base font-bold text-white mb-2">
                {GUIDE_STEPS[currentStep].title}
              </h4>

              {/* Description */}
              <p className="text-xs text-slate-400 leading-relaxed min-h-[72px]">
                {GUIDE_STEPS[currentStep].description}
              </p>

              {/* Indicator dots */}
              <div className="flex justify-center gap-1.5 my-6">
                {GUIDE_STEPS.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentStep ? "w-6 bg-pink-500" : "w-1.5 bg-slate-800"
                    }`}
                  />
                ))}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between mt-4">
                <button
                  id="btn-prev-step"
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    currentStep === 0
                      ? "opacity-40 cursor-not-allowed border-slate-800 text-slate-600"
                      : "border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-white"
                  }`}
                >
                  <ChevronLeft size={14} />
                  <span>Kembali</span>
                </button>

                {currentStep < GUIDE_STEPS.length - 1 ? (
                  <button
                    id="btn-next-step"
                    onClick={nextStep}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold shadow-lg shadow-pink-600/20 transition"
                  >
                    <span>Lanjut</span>
                    <ChevronRight size={14} />
                  </button>
                ) : (
                  <button
                    id="btn-finish-guide"
                    onClick={() => setIsOpen(false)}
                    className="px-5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition"
                  >
                    Mulai Berkreasi!
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
