/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { Download, Share2, Sparkles, RefreshCw, AlertCircle, Camera } from "lucide-react";

interface ShareViewProps {
  shareId: string;
}

export default function ShareView({ shareId }: ShareViewProps) {
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSharedPhoto();
  }, [shareId]);

  const fetchSharedPhoto = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/share/${shareId}`);
      if (!response.ok) {
        throw new Error("Foto tidak ditemukan atau sudah kedaluwarsa.");
      }
      const data = await response.json();
      setPhotoData(data.image);
      setCreatedAt(data.createdAt);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal memuat foto.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToMain = () => {
    // Clear search query to go back to the applet
    window.location.search = "";
  };

  if (loading) {
    return (
      <div
        id="share-view-loading"
        className="min-h-screen bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center text-slate-200 p-4"
      >
        <RefreshCw className="text-pink-500 animate-spin mb-3" size={32} />
        <p className="text-sm font-semibold tracking-wide uppercase font-mono text-slate-400">
          Mengunduh Foto Strip Anda...
        </p>
      </div>
    );
  }

  if (error || !photoData) {
    return (
      <div
        id="share-view-error"
        className="min-h-screen bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center text-slate-200 p-4"
      >
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col items-center text-center gap-4">
          <AlertCircle size={48} className="text-rose-500 animate-bounce" />
          <h2 className="text-lg font-bold text-white uppercase">Foto Tidak Ditemukan</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Maaf, foto strip photobooth tidak ditemukan atau sesi penyimpanan sementara di server kami telah kedaluwarsa.
          </p>
          <button
            id="btn-error-main"
            onClick={handleGoToMain}
            className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs transition uppercase tracking-wider"
          >
            Mulai Buat Foto Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="share-view-container"
      className="min-h-screen bg-gradient-to-b from-slate-950 via-neutral-900 to-indigo-950 text-slate-200 flex flex-col items-center p-4 md:p-8"
    >
      <div className="w-full max-w-lg flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-300">
        {/* Page Header branding */}
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-2.5">
            <Sparkles size={10} className="animate-pulse" />
            <span>InstaBooth AI Studio</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight uppercase flex items-center gap-2">
            <Camera size={24} className="text-pink-500" />
            <span>Hasil Photobooth Anda!</span>
          </h1>
          {createdAt && (
            <p className="text-[10px] text-slate-500 font-mono mt-1">
              Diambil pada {new Date(createdAt).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })}
            </p>
          )}
        </div>

        {/* Display image wrapper */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-2xl max-w-sm relative">
          <div className="absolute -top-3 -right-3 bg-pink-600 text-white font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-pink-600/30">
            Aesthetic Strip ✨
          </div>
          <img
            src={photoData}
            alt="Shared Photobooth"
            className="max-h-[500px] rounded-lg shadow-lg object-contain cursor-pointer mx-auto"
          />
        </div>

        {/* Direct Actions Card */}
        <div className="w-full max-w-md bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl flex flex-col gap-3">
          <a
            href={photoData}
            download={`instabooth-${shareId}.png`}
            className="w-full py-3 bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-bold text-sm rounded-xl text-center transition flex items-center justify-center gap-2 shadow-lg shadow-pink-600/20"
          >
            <Download size={16} />
            <span>Unduh & Simpan ke Galeri HP</span>
          </a>

          {/* Social share options */}
          <div className="flex justify-center gap-2.5 mt-1.5">
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `📸 Tengok hasil photobooth AI saya yang gokil abis! Unduh fotonya di sini: ${window.location.href}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-lg bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white text-emerald-400 text-xs font-bold text-center transition flex items-center justify-center gap-1"
            >
              <Share2 size={12} />
              <span>WhatsApp</span>
            </a>

            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                window.location.href
              )}&text=${encodeURIComponent("Gaya photobooth AI saya retro abis! 📸✨")}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-lg bg-sky-600/10 border border-sky-500/20 hover:bg-sky-600 hover:text-white text-sky-400 text-xs font-bold text-center transition flex items-center justify-center gap-1"
            >
              <Share2 size={12} />
              <span>Twitter (X)</span>
            </a>
          </div>

          <div className="border-t border-slate-850 my-2 pt-4">
            <button
              id="btn-share-create-own"
              onClick={handleGoToMain}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 text-slate-300 text-xs font-bold rounded-xl border border-slate-800 transition text-center uppercase tracking-wider"
            >
              Buat Photobooth Kamu Sendiri! ⚡
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
