// src/pages/QrScanner.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useNavigate, useLocation } from "react-router-dom";

const ALLOWED_BASE = ""; // مثلا: "https://your-domain.com"

export default function QrScanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const divRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<Html5Qrcode | null>(null);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);
  const processingRef = useRef(false);

  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [loadingCamera, setLoadingCamera] = useState(false);

  const pickBestCamera = (cams: { id: string; label: string }[]) => {
    const back = cams.find(c => /back|rear|environment|traseira/i.test(c.label));
    return (back ?? cams[0])?.id ?? null;
  };

  const stopScan = async () => {
    processingRef.current = false;
    startingRef.current = false;
    if (qrRef.current) {
      try { await qrRef.current.stop(); } catch {}
      try { await qrRef.current.clear(); } catch {}
    }
    if (mountedRef.current) setScanning(false);
  };

  const startScan = async () => {
    if (startingRef.current || scanning) return;
    setError(null);
    if (!divRef.current) { setError("ناحیهٔ اسکن آماده نیست."); return; }

    startingRef.current = true;
    setLoadingCamera(true);
    try {
      if (!qrRef.current) qrRef.current = new Html5Qrcode(divRef.current.id, false);
      const cams = await Html5Qrcode.getCameras();
      if (!cams?.length) throw new Error("no camera");
      const cameraId = pickBestCamera(cams);
      if (!cameraId) throw new Error("no camera id");

      await qrRef.current.start(
        { deviceId: { exact: cameraId } },
        { fps: 10, qrbox: { width: 280, height: 220 } },
        async (text) => {
          if (processingRef.current) return;
          processingRef.current = true;

          const goLoginWithNext = (nextUrl: string) =>
            navigate(`/login?next=${encodeURIComponent(nextUrl)}`, { replace: true });

          const token = localStorage.getItem("currentUser"); // فقط حضور کاربر را می‌سنجیم

          // URL کامل؟
          if (/^https?:\/\//i.test(text)) {
            try {
              const u = new URL(text);
              if (ALLOWED_BASE && !u.href.startsWith(ALLOWED_BASE)) {
                if (mountedRef.current) setError("این QR به سایت خارجی اشاره می‌کند و مسدود شد.");
                processingRef.current = false; // اجازهٔ اسکن مجدد
                return;
              }
              await stopScan();
              if (!token) goLoginWithNext(u.href);
              else if (u.origin === window.location.origin) navigate(u.pathname + u.search + u.hash, { replace: true });
              else window.location.href = u.href;
              return;
            } catch {
              // اگر پارس نشد، می‌ره حالت کد داخلی
            }
          }

          // کد داخلی
          const internalTarget = `/scanned/${encodeURIComponent(text)}`;
          await stopScan();
          if (!token) goLoginWithNext(internalTarget);
          else navigate(internalTarget, { replace: true });
        },
        () => {}
      );

      if (mountedRef.current) setScanning(true);
    } catch (e) {
      if (mountedRef.current) setError("خطا در دسترسی به دوربین یا شروع اسکن.");
    } finally {
      startingRef.current = false;
      if (mountedRef.current) setLoadingCamera(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      // cleanup بدون setState (از stopScan مستقیم استفاده نکن که setState دارد)
      mountedRef.current = false;
      (async () => {
        if (qrRef.current) {
          try { await qrRef.current.stop(); } catch {}
          try { await qrRef.current.clear(); } catch {}
        }
      })();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl shadow-xl bg-white overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-5">
          <h2 className="text-center text-white text-lg font-semibold">اسکن کد QR</h2>
          <p className="text-center text-white/80 text-xs mt-1">روی «شروع اسکن» بزنید و کد را مقابل دوربین بگیرید</p>
        </div>

        <div className="p-5">
          <div
            id="qr-reader"
            ref={divRef}
            className={`h-[320px] rounded-xl border-2 border-dashed flex items-center justify-center overflow-hidden ${scanning ? "border-green-500 animate-pulse" : "border-slate-300"}`}
          >
            {!scanning ? (
              <span className="text-slate-500 text-sm">برای شروع، دکمهٔ زیر را بزنید</span>
            ) : (
              <span className="text-green-600 text-sm font-medium">در حال اسکن — لطفاً QR را ثابت نگه دارید</span>
            )}
          </div>

          {error && <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-rose-700 text-sm">{error}</div>}

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={startScan}
              disabled={scanning || loadingCamera || startingRef.current}
              className="py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow hover:bg-slate-800 disabled:opacity-60"
            >
              {loadingCamera ? "در حال آماده‌سازی…" : "شروع اسکن"}
            </button>
            <button
              onClick={stopScan}
              disabled={!scanning}
              className="py-3 rounded-xl bg-white text-rose-600 border border-rose-300 text-sm font-medium hover:bg-rose-50 disabled:opacity-60"
            >
              توقف
            </button>
          </div>

          <p className="mt-4 text-[11px] text-slate-500 text-center">
            روی <b>localhost</b> معمولاً دوربین بدون HTTPS کار می‌کند. برای موبایل از لینک امن (مثل ngrok) استفاده کنید.
          </p>
        </div>
      </div>
    </div>
  );
}
