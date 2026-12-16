"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  QrCode,
  Download,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AppUser } from "@/components/layout/AppShell";

export default function QrClient({ user }: { user: AppUser }) {
  const canScan = user.role === "admin" || user.role === "ustadz";
  const [mode, setMode] = useState<"camera" | "manual">("camera");
  const [scanning, setScanning] = useState(false);
  const [nis, setNis] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<{
    nis: string;
    nama: string;
    status: "ok" | "error";
    pesan: string;
  } | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startScanRef = useRef<() => Promise<void>>(async () => {});
  const modeRef = useRef(mode);
  const qrSvgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const stopScan = useCallback(async () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => {
      void stopScan();
    };
  }, [stopScan]);

  const playBeep = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 1200;
      gain.gain.value = 0.1;
      osc.start();
      setTimeout(() => {
        osc.stop();
        void ctx.close();
      }, 250);
    } catch {
      // Audio not supported
    }
  };

  const submitPresensi = useCallback(
    async (rawCode: string, fromCamera = false) => {
      const cleanNis = rawCode.trim();
      if (!cleanNis) return;
      setSubmitting(true);
      try {
        const res = await fetch("/api/presensi-santri", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nis: cleanNis }),
        });
        const json = await res.json();
        if (res.ok) {
          playBeep();
          const nama = json.santri?.namaLengkap || cleanNis;
          toast.success(`Presensi ${nama} berhasil!`);
          setLastResult({
            nis: cleanNis.toUpperCase(),
            nama,
            status: "ok",
            pesan: "Presensi tercatat",
          });
          setNis("");
        } else {
          toast.error(json.message || "Gagal presensi.");
          setLastResult({
            nis: cleanNis.toUpperCase(),
            nama: cleanNis.toUpperCase(),
            status: "error",
            pesan: json.message || "Gagal presensi",
          });
        }
      } catch {
        toast.error("Gagal terhubung ke server.");
      } finally {
        setSubmitting(false);
        if (fromCamera && modeRef.current === "camera") {
          restartTimerRef.current = setTimeout(() => {
            void startScanRef.current();
          }, 1500);
        }
      }
    },
    []
  );

  const startScan = useCallback(async () => {
    await stopScan();
    setScanning(true);
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void stopScan().then(() => submitPresensi(decodedText, true));
        },
        () => {}
      );
    } catch {
      setScanning(false);
      toast.error(
        "Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan Input Manual."
      );
    }
  }, [stopScan, submitPresensi]);

  useEffect(() => {
    startScanRef.current = startScan;
  }, [startScan]);

  const handleModeChange = (nextMode: "camera" | "manual") => {
    if (nextMode !== "camera") {
      void stopScan();
    }
    setMode(nextMode);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitPresensi(nis, false);
  };

  const handleDownloadQr = () => {
    const svg = qrSvgRef.current?.querySelector("svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 400, 400);
        ctx.drawImage(img, 20, 20, 360, 360);
      }
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${user.santri?.nis || user.username}.png`;
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const qrValue = user.santri?.nis || user.ustadz?.niu || user.username;

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold text-slate-800 text-center">
        {canScan ? "Scan QR Presensi Santri" : "QR Code Saya"}
      </h2>

      {canScan ? (
        <Card className="px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => handleModeChange("camera")}
              className={`flex items-center justify-center py-2 rounded-xl text-xs font-semibold transition ${
                mode === "camera"
                  ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Kamera
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("manual")}
              className={`flex items-center justify-center py-2 rounded-xl text-xs font-semibold transition ${
                mode === "manual"
                  ? "bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Manual
            </button>
          </div>

          {mode === "camera" ? (
            <div className="space-y-3">
              <div className="relative w-full h-[300px] rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner">
                <div
                  id="qr-reader"
                  className="w-full h-full [&_video]:!w-full [&_video]:!h-full [&_video]:!object-cover [&_#qr-shaded-region]:!hidden"
                />

                {scanning ? (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full bg-slate-950/75 backdrop-blur-md px-3 py-1 text-[10px] font-semibold tracking-wide text-white border border-white/15">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      SCAN QR PRESENSI
                    </div>

                    <div
                      className="relative w-52 h-52 rounded-2xl"
                      style={{
                        boxShadow: "0 0 0 9999px rgba(2, 6, 23, 0.55)",
                      }}
                    >
                      <span className="absolute -top-0.5 -left-0.5 w-7 h-7 border-t-[3.5px] border-l-[3.5px] border-[#20B5E8] rounded-tl-2xl" />
                      <span className="absolute -top-0.5 -right-0.5 w-7 h-7 border-t-[3.5px] border-r-[3.5px] border-[#20B5E8] rounded-tr-2xl" />
                      <span className="absolute -bottom-0.5 -left-0.5 w-7 h-7 border-b-[3.5px] border-l-[3.5px] border-[#20B5E8] rounded-bl-2xl" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 border-b-[3.5px] border-r-[3.5px] border-[#20B5E8] rounded-br-2xl" />

                      <div className="absolute left-2.5 right-2.5 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[#20B5E8] to-transparent shadow-[0_0_12px_2px_rgba(32,181,232,0.9)] animate-qris-scan" />
                    </div>

                    <p className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-slate-950/70 backdrop-blur-md px-3 py-1 text-[11px] text-white/90">
                      Arahkan kode QR ke dalam kotak
                    </p>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 p-4 space-y-3 pointer-events-none">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#20B5E8]/60 rounded-tl-xl" />
                      <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#20B5E8]/60 rounded-tr-xl" />
                      <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#20B5E8]/60 rounded-bl-xl" />
                      <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#20B5E8]/60 rounded-br-xl" />
                      <QrCode className="w-11 h-11 text-[#20B5E8]/80" />
                    </div>
                    <p className="text-xs text-slate-300">
                      Tekan tombol untuk mengaktifkan kamera
                    </p>
                  </div>
                )}
              </div>

              {scanning ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  onClick={() => void stopScan()}
                >
                  Stop
                </Button>
              ) : (
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => void startScan()}
                  disabled={submitting}
                >
                  {submitting ? "Memproses..." : "Scan"}
                </Button>
              )}
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <p className="text-xs text-slate-500 text-center">
                Masukkan NIS atau gunakan scanner barcode USB.
              </p>
              <Input
                placeholder="Contoh: PA01 atau PI01"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                autoFocus
                required
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Menyimpan..." : "Simpan"}
              </Button>
            </form>
          )}

          {lastResult && (
            <div
              className={`rounded-2xl px-3 py-2.5 text-xs flex items-center justify-between ${
                lastResult.status === "ok"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              <div>
                <p className="font-bold">{lastResult.nama}</p>
                <p className="opacity-80">{lastResult.pesan}</p>
              </div>
              <span className="font-mono font-bold">{lastResult.nis}</span>
            </div>
          )}
        </Card>
      ) : (
        <Card className="px-5 py-5 text-center space-y-3">
          <div
            ref={qrSvgRef}
            className="inline-flex p-4 rounded-3xl bg-white border border-slate-100 shadow-sm mx-auto"
          >
            <QRCodeSVG value={qrValue} size={180} level="M" />
          </div>
          <div>
            <p className="font-bold text-base text-slate-800">
              {user.santri?.namaLengkap || user.username}
            </p>
            <p className="text-sm font-mono font-bold text-[#3D7ABA]">
              NIS: {qrValue}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleDownloadQr}
          >
            <Download className="w-4 h-4" />
            Unduh QR Code
          </Button>
        </Card>
      )}
    </div>
  );
}
