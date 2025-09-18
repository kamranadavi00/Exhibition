// src/components/MakeQr.tsx
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function MakeQr({ text }: { text: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(text, { margin: 1, width: 512, errorCorrectionLevel: "M" })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [text]);

  if (!dataUrl) return <div className="text-sm text-red-600">ساخت QR ناموفق بود</div>;

  return (
    <div className="w-full bg-white/80 backdrop-blur rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">برای ورود به سامانه پرسش و پاسخ اسکن کنید</h2>
          <p className="text-sm text-slate-600 mb-3 break-words">{text}</p>
          <a
            href={dataUrl}
            download="qr.png"
            className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-white text-sm font-medium shadow hover:bg-slate-800"
          >
            دانلود QR (PNG)
          </a>
        </div>
        <div className="w-full sm:w-[260px] md:w-[300px]">
          <img src={dataUrl} alt="QR code" className="w-full h-auto rounded-xl border border-slate-200 shadow" />
        </div>
      </div>
    </div>
  );
}
