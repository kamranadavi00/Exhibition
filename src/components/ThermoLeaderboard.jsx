import React from "react";
import { Trophy, Zap, Flame, Clock } from "lucide-react";

export default function ThermoLeaderboard({
  title = "۱۰ نفر برتر",
  entries = [],
  highlightName,
  rtl = true, // چون فارسیه، پیش‌فرض rtl
}) {
  const prepared = [...entries]
    .sort((a, b) => {
      if (a.rank != null && b.rank != null) return a.rank - b.rank;
      return b.final_score - a.final_score;
    })
    .slice(0, 10);

  const max = prepared[0]?.final_score ?? 1;
  const clamp = (n, min = 0, max = 100) =>
    Math.max(min, Math.min(max, n));

  return (
    <section
      className={`w-full max-w-5xl mx-auto p-4 sm:p-6 ${
        rtl ? "direction-rtl" : ""
      }`}
    >
      {/* هدر */}
      <header
        className={`mb-5 sm:mb-7 flex items-center justify-between ${
          rtl ? "flex-row-reverse" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {title}
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
          <Flame className="h-4 w-4" />
          <span>مقیاس بر اساس نفر اول</span>
        </div>
      </header>

      {/* لیست */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4">
        {prepared.map((p, idx) => {
          const rank = p.rank ?? idx + 1;
          const pct = clamp((p.final_score / max) * 100);
          const isLeader = rank === 1;
          const isHighlighted =
            highlightName &&
            p.player_name.toLowerCase() === highlightName.toLowerCase();

          return (
            <article
              key={`${p.player_name}-${rank}`}
              className={`relative rounded-2xl border bg-white shadow-sm p-4 sm:p-5 overflow-hidden ${
                isHighlighted
                  ? "ring-2 ring-indigo-500/70"
                  : "border-slate-200"
              }`}
            >
              {/* شماره رتبه */}
              <div
                className={`absolute top-3 ${rtl ? "right-3" : "left-3"}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                    isLeader
                      ? "bg-yellow-400 text-yellow-950"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {rank}
                </span>
              </div>

              {/* نام و امتیاز */}
              <div
                className={`flex items-center gap-3 ${
                  rtl ? "justify-end text-right" : ""
                }`}
              >
                <img
                  src={`https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(
                    p.player_name
                  )}`}
                  alt={p.player_name}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                  loading="lazy"
                />
                <div className={`${rtl ? "" : "flex-1"}`}>
                  <div
                    className={`text-base sm:text-lg font-semibold text-slate-900 ${
                      isLeader ? "flex items-center gap-2" : ""
                    }`}
                  >
                    {p.player_name}
                    {isLeader && (
                      <span className="inline-flex items-center gap-1 text-yellow-600 text-xs font-medium">
                        <Trophy className="h-4 w-4" />
                        نفر اول
                      </span>
                    )}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500">
                    {p.final_score.toLocaleString()} امتیاز
                  </div>
                </div>
              </div>

              {/* دماسنج */}
              <div className="mt-4 sm:mt-5">
                <div
                  className="relative h-5 sm:h-6 rounded-full bg-slate-100 border border-slate-200 overflow-hidden"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={max}
                  aria-valuenow={p.final_score}
                  aria-label={`امتیاز ${p.player_name}`}
                >
                  <div
                    className="h-full transition-[width] duration-700 ease-out will-change-[width] bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
                    style={{ width: `${pct}%` }}
                  />
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-500 shadow border border-white/60 ${
                      rtl ? "-right-1" : "-left-1"
                    }`}
                  />
                </div>

                {/* درصد و نسبت */}
                <div
                  className={`mt-2 flex items-center justify-between ${
                    rtl ? "flex-row-reverse" : ""
                  }`}
                >
                  <span className="text-xs sm:text-sm text-slate-500">
                    {(Math.round(pct * 10) / 10).toFixed(1)}٪
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-slate-500">
                    <Zap className="h-4 w-4" />
                    {(
                      p.final_score / (max || 1)
                    ).toFixed(2)}{" "}
                    برابر نفر اول
                  </span>
                </div>
              </div>

              {/* زمان و تاریخ */}
              {(p.completion_time || p.achieved_at) && (
                <div
                  className={`mt-3 text-xs sm:text-[13px] text-slate-500 flex items-center gap-2 ${
                    rtl ? "justify-end" : ""
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  {p.completion_time && (
                    <span>زمان: {p.completion_time}</span>
                  )}
                  {p.achieved_at && (
                    <span className="opacity-80">
                      · {new Date(p.achieved_at).toLocaleString("fa-IR")}
                    </span>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
