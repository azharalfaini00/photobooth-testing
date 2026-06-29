/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Printer, Share2, Mail, Download, RefreshCw, Check, ArrowLeft, Wifi, AlertCircle, Copy } from "lucide-react";
import { playPrintSound } from "../utils/audio";

interface SharePrintScreenProps {
  compositeImage: string;
  onReset: () => void;
}

export default function SharePrintScreen({ compositeImage, onReset }: SharePrintScreenProps) {
  // Sharing States
  const [shareId, setShareId] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Email States
  const [email, setEmail] = useState("");
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);

  // Bluetooth Printer states
  const [btConnected, setBtConnected] = useState(false);
  const [isBtScanning, setIsBtScanning] = useState(false);
  const [selectedBtDevice, setSelectedBtDevice] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [printCopies, setPrintCopies] = useState(1);
  const [printDensity, setPrintDensity] = useState("high-contrast");

  // Simulated Bluetooth Printer List
  const MOCK_BT_DEVICES = [
    "POS-58BT Thermal Printer",
    "Paperang P2 Pocket Printer",
    "PeriPage A6 Mini BT",
    "MPT-II Mobile Receipt Printer",
  ];

  // Upload to sharing server on mount
  useEffect(() => {
    uploadImageForSharing();
  }, [compositeImage]);

  const uploadImageForSharing = async () => {
    setIsUploading(true);
    try {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: compositeImage }),
      });

      if (!response.ok) throw new Error("Gagal mengunggah foto");

      const data = await response.json();
      setShareId(data.id);
      
      const origin = window.location.origin || "https://ai.studio/build";
      const generatedUrl = `${origin}/?share=${data.id}`;
      setShareUrl(generatedUrl);
    } catch (err) {
      console.error("Error sharing:", err);
    } finally {
      setIsUploading(false);
    }
  };

  // Standard PC/System print trigger
  const handleSystemPrint = () => {
    // Open print window specifically for the photo strip
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Cetak Photobooth Studio</title>
          <style>
            body {
              margin: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              background-color: white;
            }
            img {
              max-width: 100%;
              max-height: 100vh;
              object-contain: contain;
            }
            @media print {
              body, html {
                height: 100%;
                width: 100%;
              }
              img {
                width: auto;
                height: 100%;
                page-break-after: avoid;
              }
            }
          </style>
        </head>
        <body onload="window.print();window.close();">
          <img src="${compositeImage}" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Bluetooth Printer Connection Simulator
  const handleScanBluetooth = () => {
    setIsBtScanning(true);
    setSelectedBtDevice(null);
    setBtConnected(false);

    setTimeout(() => {
      setIsBtScanning(false);
      setSelectedBtDevice(MOCK_BT_DEVICES[0]);
    }, 2000);
  };

  const handleConnectBluetooth = () => {
    if (!selectedBtDevice) return;
    setIsBtScanning(true);
    setTimeout(() => {
      setIsBtScanning(false);
      setBtConnected(true);
    }, 1500);
  };

  // Simulated printing animation sequence
  const handleBluetoothPrint = () => {
    if (isPrinting) return;
    setIsPrinting(true);
    setPrintProgress(0);
    playPrintSound();

    const interval = setInterval(() => {
      setPrintProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsPrinting(false);
          }, 800);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  // Copy Sharing Link to Clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Simulated Email dispatch
  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsEmailSending(true);
    setEmailSuccess(false);

    setTimeout(() => {
      setIsEmailSending(false);
      setEmailSuccess(true);
      setEmail("");
      setTimeout(() => setEmailSuccess(false), 3000);
    }, 1800);
  };

  return (
    <div
      id="share-print-container"
      className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl mx-auto items-stretch"
    >
      {/* Photo Output & Bluetooth Printer Animation Column */}
      <div className="flex-1 bg-[#050505] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden min-h-[460px] lg:min-h-[580px]">
        {/* Animated Printer slot at the top when printing is active */}
        {isPrinting && (
          <div className="absolute top-0 inset-x-0 bg-[#0A0A0A] border-b border-white/10 py-3 px-4 z-40 animate-slide-in flex flex-col items-center shadow-lg">
            <div className="w-48 h-2 bg-black rounded-full border border-white/10 relative overflow-hidden">
              <div
                className="h-full bg-[#D4AF37] animate-pulse transition-all duration-100"
                style={{ width: `${printProgress}%` }}
              />
            </div>
            <span className="text-[9px] font-mono text-[#D4AF37] mt-1 uppercase tracking-wider animate-pulse">
              Sedang Mencetak Strip ({printProgress}%)
            </span>
          </div>
        )}

        {/* Outer thermal printer feed mockup */}
        <div className="relative flex flex-col items-center">
          {/* Print Feed animation wrapper */}
          <div
            className={`transition-all duration-300 ${
              isPrinting ? "overflow-hidden border border-neutral-850 shadow-xl animate-pulse" : ""
            }`}
            style={{
              maxHeight: isPrinting ? `${(printProgress / 100) * 480}px` : "480px",
              opacity: isPrinting ? 0.3 + (printProgress / 100) * 0.7 : 1,
            }}
          >
            <img
              src={compositeImage}
              alt="Hasil Photobooth"
              className="max-h-[460px] md:max-h-[480px] rounded-lg shadow-xl cursor-pointer object-contain"
            />
          </div>

          {/* Dotted cutting-edge paper mockup when printing is done */}
          {isPrinting && printProgress === 100 && (
            <div className="w-full text-center border-t border-dashed border-white/20 text-slate-550 font-mono text-[10px] mt-2 animate-bounce">
              ✄------------------ Gunting di sini
            </div>
          )}
        </div>

        {/* Downloader Button overlay */}
        <a
          href={compositeImage}
          download="photobooth-instabooth.png"
          className="flex items-center gap-2 px-5 py-2 rounded-xl bg-black hover:bg-white/5 border border-white/10 text-slate-200 text-xs font-bold transition mt-5 shadow-lg"
        >
          <Download size={14} className="text-[#D4AF37]" />
          <span>Unduh File Gambar (PNG)</span>
        </a>
      </div>

      {/* Sharing & Printing Control Panel Column */}
      <div className="w-full lg:w-96 flex flex-col gap-5">
        {/* QR Code & Online Sharing panel */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Share2 size={14} className="text-[#D4AF37]" />
            <span>Bagikan Lewat QR Code</span>
          </h3>

          {isUploading ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2">
              <RefreshCw className="text-[#D4AF37] animate-spin" size={24} />
              <span className="text-xs text-slate-400 font-mono">Menyiapkan QR Code sharing...</span>
            </div>
          ) : shareUrl ? (
            <div className="flex flex-col items-center gap-3">
              {/* Genuine scan QR code from Free QR Server API */}
              <div className="bg-white p-2 rounded-xl shadow-lg border border-slate-200 animate-in zoom-in duration-300">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                    shareUrl
                  )}`}
                  alt="QR Code"
                  className="w-40 h-40"
                />
              </div>

              <p className="text-[11px] text-center text-slate-400 leading-relaxed max-w-[280px]">
                Scan QR Code di atas dengan kamera HP-mu untuk melihat, mengunduh, dan membagikan hasil foto langsung secara online!
              </p>

              {/* Share URL copy area */}
              <div className="w-full flex items-center gap-1.5 bg-black border border-white/10 rounded-xl p-1.5 mt-1.5">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="bg-transparent border-none outline-none text-[10px] text-slate-400 font-mono px-2 flex-1 truncate"
                />
                <button
                  id="btn-copy-link"
                  onClick={handleCopyLink}
                  className="p-1.5 rounded-lg bg-[#050505] border border-white/10 hover:bg-white/5 hover:text-white text-slate-400 transition"
                  title="Salin Link"
                >
                  {isCopied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                </button>
              </div>

              {/* Social anchors sharing icons */}
              <div className="flex justify-center gap-2 mt-2 w-full">
                {/* Whatsapp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `📸 Gila, tengok hasil foto photobooth AI saya yang gokil abis! Unduh di sini: ${shareUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-1.5 rounded-lg bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white text-emerald-400 text-[10px] font-bold text-center transition"
                >
                  WhatsApp
                </a>
                {/* Twitter */}
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
                    "Hasil photobooth AI retro saya sangat keren! 📸✨"
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white hover:text-black text-slate-300 text-[10px] font-bold text-center transition"
                >
                  Twitter (X)
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/20 border border-rose-950/40 p-3 rounded-xl">
              <AlertCircle size={14} className="shrink-0" />
              <span>Gagal memuat link sharing. Cek koneksi internet Anda.</span>
            </div>
          )}
        </div>

        {/* Simulated Bluetooth Printing controls */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Printer size={14} className="text-[#D4AF37]" />
            <span>Cetak Instan Bluetooth</span>
          </h3>

          {!btConnected ? (
            <div className="flex flex-col gap-3">
              <p className="text-[11px] text-slate-400 leading-normal">
                Sambungkan kios photobooth ini ke Printer Bluetooth termal portabel (ukuran 58mm/Paperang) untuk cetak fisik instan.
              </p>

              {isBtScanning ? (
                <div className="flex items-center justify-center gap-2 py-2 bg-black border border-white/10 rounded-xl text-xs text-[#D4AF37] font-semibold">
                  <Wifi className="animate-ping" size={14} />
                  <span>Mencari Printer Bluetooth...</span>
                </div>
              ) : selectedBtDevice ? (
                <div className="flex flex-col gap-2">
                  <div className="p-2.5 bg-black border border-white/10 rounded-xl flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold">{selectedBtDevice}</span>
                    <span className="text-[9px] font-mono text-[#D4AF37] font-bold uppercase tracking-wider">Siap Dipasangkan</span>
                  </div>
                  <button
                    id="btn-connect-bt"
                    onClick={handleConnectBluetooth}
                    className="w-full py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F2D06B] text-black text-xs font-bold shadow-lg transition"
                  >
                    Hubungkan & Sandingkan Device
                  </button>
                </div>
              ) : (
                <button
                  id="btn-scan-bt"
                  onClick={handleScanBluetooth}
                  className="w-full py-2 border border-white/10 hover:bg-black text-slate-300 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Wifi size={14} className="text-[#D4AF37]" />
                  <span>Scan Device Printer BT</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              <div className="p-2.5 bg-emerald-950/20 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs text-emerald-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Check size={14} />
                  <span>Terhubung ke {selectedBtDevice?.split(" ")[0]}</span>
                </span>
                <button
                  id="btn-disconnect-bt"
                  onClick={() => setBtConnected(false)}
                  className="text-[9px] hover:underline font-bold"
                >
                  Putus
                </button>
              </div>

              {/* Advanced print configuration */}
              <div className="flex flex-col gap-2 bg-black p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Densitas Cetak:</span>
                  <div className="flex gap-1">
                    {["normal", "dark", "high-contrast"].map((dens) => (
                      <button
                        key={dens}
                        onClick={() => setPrintDensity(dens)}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border transition ${
                          printDensity === dens
                            ? "bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]"
                            : "border-white/10 text-slate-500 hover:text-slate-400"
                        }`}
                      >
                        {dens}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                  <span>Jumlah Cetak:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPrintCopies(Math.max(1, printCopies - 1))}
                      className="w-5 h-5 bg-[#050505] border border-white/10 rounded hover:bg-white/5 text-xs font-bold text-slate-300"
                    >
                      -
                    </button>
                    <span className="font-mono text-slate-200 text-xs w-3 text-center">{printCopies}</span>
                    <button
                      onClick={() => setPrintCopies(Math.min(5, printCopies + 1))}
                      className="w-5 h-5 bg-[#050505] border border-white/10 rounded hover:bg-white/5 text-xs font-bold text-slate-300"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <button
                id="btn-print-bt"
                onClick={handleBluetoothPrint}
                disabled={isPrinting}
                className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#F2D06B] text-black disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-1.5"
              >
                <Printer size={14} />
                <span>{isPrinting ? `Sedang Mencetak...` : `Cetak Strip Termal Sekarang`}</span>
              </button>
            </div>
          )}

          {/* Standard system printing backup */}
          <button
            id="btn-print-system"
            onClick={handleSystemPrint}
            className="w-full py-2 text-slate-400 hover:text-slate-200 border-t border-white/5 pt-2 text-xs font-semibold hover:underline transition text-center cursor-pointer"
          >
            Atau cetak menggunakan Printer PC Standar 🖨️
          </button>
        </div>

        {/* Simulated Email capture panel */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-5 shadow-xl">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2.5">
            <Mail size={14} className="text-[#D4AF37]" />
            <span>Kirim via Email</span>
          </h3>

          <form onSubmit={handleSendEmail} className="flex flex-col gap-2">
            <input
              id="input-email-share"
              type="email"
              required
              placeholder="Masukkan alamat email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              id="btn-send-email"
              type="submit"
              disabled={isEmailSending}
              className="w-full py-1.5 bg-white hover:bg-neutral-200 text-black text-xs font-bold rounded-lg disabled:opacity-50 transition cursor-pointer"
            >
              {isEmailSending ? "Mengirim email..." : "Kirim Foto ke Email"}
            </button>
          </form>

          {emailSuccess && (
            <div className="mt-2.5 flex items-center gap-1.5 p-2 bg-emerald-950/20 border border-emerald-500/20 rounded-lg text-emerald-400 text-[10px] font-medium animate-bounce">
              <Check size={12} />
              <span>Selesai! Hasil photobooth Anda sukses terkirim ke email.</span>
            </div>
          )}
        </div>

        {/* Action navigation trigger */}
        <button
          id="btn-start-over"
          onClick={onReset}
          className="w-full py-3 rounded-xl border border-white/10 bg-[#0A0A0A] hover:bg-white/5 text-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
        >
          <ArrowLeft size={14} className="text-[#D4AF37]" />
          <span>Selesai & Ambil Foto Baru</span>
        </button>
      </div>
    </div>
  );
}
