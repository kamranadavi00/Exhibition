
import { useState } from "react";
import type { User } from "../lib/auth";

type Props = { onLogin?: (user: User) => void };

const genId = () =>
  (globalThis.crypto?.randomUUID?.() ?? null) ||
  `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export default function SignInPage({ onLogin }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = "نام لازم است";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "ایمیل معتبر وارد کنید";
    if (!password.trim() || password.length < 6)
      e.password = "رمز عبور باید حداقل ۶ کاراکتر باشد";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user: User = {
        id: genId() as string,
        name: name.trim(),
        phone: email.trim(), 
        specialty: password.trim(), 
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem("currentUser", JSON.stringify(user));
      onLogin?.(user);
      alert(`ورود موفق! شناسه: ${user.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
  
      <section className="hidden lg:flex relative items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600" />
        <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative z-10 max-w-md text-center px-10 text-white">
          <h2 className="text-4xl font-semibold">خوش آمدید به فن‌افزا 👋</h2>
          <p className="mt-3 text-white/85">
            لطفاً اطلاعات خود را برای ثبت‌نام وارد کنید.
          </p>
        </div>
      </section>

     
      <section className="h-full flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg">
          <div className="rounded-2xl shadow-2xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-8 py-6 border-b text-right">
              <h3 className="font-semibold text-2xl text-slate-900">
                ایجاد حساب کاربری
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                لطفاً نام، ایمیل و رمز عبور خود را وارد کنید
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="px-8 py-8 space-y-6 text-right"
            >
             
              <Field
                label="نام و نام خانوادگی"
                error={!!errors.name}
                help={errors.name}
              >
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="سارا احمدی"
                  className={`text-right mt-1 w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.name
                      ? "border-rose-300 focus:ring-rose-300"
                      : "border-slate-300 focus:ring-indigo-400"
                  }`}
                />
              </Field>

             
              <Field label="ایمیل" error={!!errors.email} help={errors.email}>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="example@email.com"
                  dir="ltr"
                  className={`mt-1 w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-rose-300 focus:ring-rose-300"
                      : "border-slate-300 focus:ring-indigo-400"
                  }`}
                />
              </Field>

             
              <Field
                label="رمز عبور"
                error={!!errors.password}
                help={errors.password}
              >
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="******"
                  className={`text-right mt-1 w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.password
                      ? "border-rose-300 focus:ring-rose-300"
                      : "border-slate-300 focus:ring-indigo-400"
                  }`}
                />
              </Field>

             
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 text-white py-3 text-base font-semibold hover:bg-indigo-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
              >
                {submitting ? "در حال ثبت…" : "ثبت نام"}
              </button>

             
              <p className="text-[11px] text-slate-500 text-center">
                با ثبت‌نام شما با قوانین و حریم خصوصی موافقت می‌کنید
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  error,
  help,
  children,
}: {
  label: string;
  error?: boolean;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{help}</p>}
    </div>
  );
}
