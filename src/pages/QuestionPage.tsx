// src/pages/QuestionPage.tsx
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../lib/auth";
import { getQuestionByBooth, submitAttempt } from "../lib/mock-api";

type BoothCode = `BE-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;

type QuestionVm = {
  id: string;
  booth: BoothCode;
  stem: string;
  options: string[];
  basePoints: number;
  timeDecayS: number;
};

export default function QuestionPage() {
  const loc = useLocation();
  const nav = useNavigate();
  const params = new URLSearchParams(loc.search);
  const booth = params.get("booth") as BoothCode | null;

  const user = getCurrentUser();

  const [q, setQ] = useState<QuestionVm | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // تایمر
  const startedAtRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const rafRef = useRef<number | null>(null);

  // مودال نتیجه
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<{ isCorrect: boolean; points: number; totalPoints: number } | null>(null);

  // گرفتن سؤال
  useEffect(() => {
    if (!booth) {
      setError("کد غرفه (booth) در لینک پیدا نشد.");
      setLoading(false);
      return;
    }
    if (!user) {
      // هدایت برای ورود و بازگشت
      const next = encodeURIComponent(`/question?booth=${booth}`);
      nav(`/login?next=${next}`, { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await getQuestionByBooth(booth);
        if (cancelled) return;
        setQ(data);
        startedAtRef.current = Date.now();
        // شروع تایمر با RAF
        const tick = () => {
          if (startedAtRef.current) setElapsedMs(Date.now() - startedAtRef.current);
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        if (!cancelled) setError("دریافت سؤال ناموفق بود.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [booth, nav, user]);

  // ارسال پاسخ
  const onAnswer = async (idx: number) => {
    if (!user || !q || !booth) return;
    setSubmitting(true);
    try {
      const elapsed = Date.now() - (startedAtRef.current ?? Date.now());
      const res = await submitAttempt(user, booth, q.id, idx, elapsed);
      setResult(res);
      setShowResult(true);
    } catch {
      setError("ارسال پاسخ ناموفق بود.");
    } finally {
      setSubmitting(false);
    }
  };

  // بستن مودال → رفتن به لیدربرد
  const closeResult = () => {
    setShowResult(false);
    nav("/leaderboard", { replace: true });
  };

  return (
    <div className="">
      <div className="w-full max-w-3xl bg-white/90 backdrop-blur rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* هدر کارت */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold">سؤال غرفه</h1>
              <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                {booth ? `کد غرفه: ${booth}` : "—"}
              </p>
            </div>
            <div className="text-xs sm:text-sm">
              زمان سپری‌شده:{" "}
              <b className="font-semibold">{(elapsedMs / 1000).toFixed(1)} ثانیه</b>
            </div>
          </div>
        </div>

        {/* بدنه */}
        <div className="p-5 sm:p-6">
          {loading && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
              در حال دریافت سؤال…
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
              {error}
            </div>
          )}

          {q && !loading && !error && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <h2 className="text-base sm:text-lg md:text-xl font-semibold text-slate-900 leading-relaxed">
                  {q.stem}
                </h2>
                <div className="text-xs sm:text-sm text-slate-500 shrink-0">
                  امتیاز پایه: <b className="text-slate-700">{q.basePoints}</b>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => onAnswer(i)}
                    disabled={submitting}
                    className={[
                      "text-right w-full rounded-xl border bg-white px-4 py-3 text-slate-800",
                      "border-slate-300 shadow-sm hover:bg-slate-50 hover:border-slate-400",
                      "active:scale-[0.99] transition disabled:opacity-60",
                    ].join(" ")}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-slate-500">
                امتیاز نهایی بر اساس درستیِ پاسخ و زمانی که صرف می‌کنید محاسبه می‌شود.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal نتیجه */}
      {showResult && result && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            <div className={`px-5 py-4 ${result.isCorrect ? "bg-emerald-500" : "bg-rose-500"} text-white`}>
              <h3 className="text-lg font-semibold">
                {result.isCorrect ? "آفرین! پاسخ درست" : "پاسخ نادرست"}
              </h3>
              <p className="text-xs text-white/80 mt-0.5">
                زمان: {(elapsedMs / 1000).toFixed(1)} ثانیه
              </p>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">امتیاز این غرفه</span>
                <b className="text-slate-900">{result.points}</b>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">مجموع امتیازات شما</span>
                <b className="text-slate-900">{result.totalPoints}</b>
              </div>

              <button
                onClick={closeResult}
                className="mt-2 w-full rounded-xl bg-slate-900 text-white text-sm font-medium py-2.5 shadow hover:bg-slate-800"
              >
                تایید و بازگشت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
