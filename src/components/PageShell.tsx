// src/components/PageShell.tsx
import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";

type PageShellProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  /** کلاس اضافه برای روت */
  className?: string;
  /** اگر بدی، لینک بازگشت نمایش داده می‌شود */
  backHref?: string;
  /** اگر هندلر بدی، به‌جای لینک، دکمه بازگشت اجرا می‌شود */
  onBack?: () => void;
  /** پیش‌فرض: true — عنوان تب مرورگر را ست می‌کند */
  setDocumentTitle?: boolean;
  /** جهت صفحه؛ پیش‌فرض rtl */
  dir?: "rtl" | "ltr" | "auto";
  /** اگر بخوای نام اپ هم به تایتل اضافه بشه */
  appNameForTitle?: string;
};

export default function PageShell({
  title,
  subtitle,
  actions,
  children,
  className,
  backHref,
  onBack,
  setDocumentTitle = true,
  dir = "rtl",
  appNameForTitle,
}: PageShellProps) {
  useEffect(() => {
    if (setDocumentTitle) {
      document.title = appNameForTitle ? `${title} | ${appNameForTitle}` : title;
    }
  }, [title, setDocumentTitle, appNameForTitle]);

  const rootCls = [
    "mx-auto max-w-5xl px-3 sm:px-4 md:px-6 py-6",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");

  const BackControl = () => {
    if (onBack) {
      return (
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          ← بازگشت
        </button>
      );
    }
    if (backHref) {
      return (
        <Link
          to={backHref}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          ← بازگشت
        </Link>
      );
    }
    return null;
  };

  return (
    <div className={rootCls} dir={dir}>
      <header className="mb-4 sm:mb-6">
        <div className="flex items-center justify-between gap-3 mb-2">
          <BackControl />
          {actions ? <div className="flex items-center gap-2">{actions}</div> : <span />}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
            )}
          </div>
          {/* می‌تونی اکشن‌ها رو اینجا هم بیاری اگر بالا نمی‌خوای */}
          {/* {actions && <div className="flex items-center gap-2">{actions}</div>} */}
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
