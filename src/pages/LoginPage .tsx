import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

type User = {
  id: string;
  name: string;
  email: string;
  message?: string;
};

type Props = {
  onSuccess?: (user: User) => void;
  redirectTo?: string;
};

export default function LoginPage({
  onSuccess,
  redirectTo = "/dashboard",
}: Props) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "ایمیل معتبر وارد کنید";
    if (!password.trim() || password.length < 6)
      e.password = "رمز عبور باید حداقل ۶ کاراکتر باشد";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const normalizeResponse = (data: any): { user?: User; message?: string } => {
    if (!data) return {};
    if (data.player && data.player.id && data.player.email) {
      const u = data.player as User;
      return { user: u, message: data.message };
    }
    if (data.id && data.email) {
      const u = {
        id: data.id,
        name: data.name,
        email: data.email,
        message: data.message,
      } as User;
      return { user: u, message: data.message };
    }
    return {};
  };

  const loginRequest = async (email: string, password: string) => {
    const resp = await fetch("http://localhost:8080/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    let data: any = null;
    try {
      data = await resp.json();
    } catch {}

    if (!resp.ok) {
      const msg =
        data?.message || data?.error || `Login failed (${resp.status})`;
      throw new Error(msg);
    }

    const { user, message } = normalizeResponse(data);
    if (!user) {
      throw new Error("پاسخ سرور نامعتبر است (ساختار کاربر پیدا نشد).");
    }
    return { user, message };
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFormError(null);
    setServerMessage(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { user, message } = await loginRequest(email.trim(), password);
      localStorage.setItem("user", JSON.stringify(user));
      if (message) setServerMessage(message);

      toast.success(message || "با موفقیت وارد شدید");
      onSuccess?.(user);

      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      const msg = err?.message || "خطا در ورود. دوباره تلاش کنید.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="h-screen w-screen grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
      <section className="hidden lg:flex relative items-center justify-center h-screen">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600" />
        <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative z-10 max-w-md text-center px-10 text-white">
          <h2 className="text-4xl font-semibold">خوش آمدید 👋</h2>
          <p className="mt-3 text-white/85">
            برای ادامه، ایمیل و رمز عبور خود را وارد کنید.
          </p>
        </div>
      </section>

      <section className="h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg">
          <div className="rounded-2xl shadow-2xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-8 py-6 border-b text-right">
              <h3 className="font-semibold text-2xl text-slate-900">
                ورود به حساب کاربری
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                لطفاً ایمیل و رمز عبور خود را وارد کنید
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="px-8 py-8 space-y-6 text-right"
            >
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700"
                >
                  ایمیل
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="example@email.com"
                  dir="ltr"
                  className={`mt-1 w-full rounded-xl border bg-white px-4 py-3 text-base text-black shadow-sm focus:outline-none focus:ring-2 ${
                    errors?.email
                      ? "border-rose-300 focus:ring-rose-300"
                      : "border-slate-300 focus:ring-indigo-400"
                  }`}
                />
                {errors?.email && (
                  <p className="mt-2 text-xs text-rose-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  رمز عبور
                </label>
                <div className="mt-1 relative">
                  <input
                    id="password"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="******"
                    className={`w-full rounded-xl border bg-white text-black px-4 py-3 pr-12 text-base shadow-sm focus:outline-none focus:ring-2 ${
                      errors?.password
                        ? "border-rose-300 focus:ring-rose-300"
                        : "border-slate-300 focus:ring-indigo-400"
                    }`}
                  />
                </div>
                {errors?.password && (
                  <p className="mt-2 text-xs text-rose-600">
                    {errors.password}
                  </p>
                )}
              </div>

              {formError && (
                <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {formError}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 text-white py-3 text-base font-semibold hover:bg-indigo-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
              >
                {submitting ? "در حال ورود…" : "ورود"}
              </button>
              {serverMessage && (
                <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  {serverMessage}
                </div>
              )}
              <div className="flex items-center justify-between text-[13px] text-slate-500">
                <a href="/forgot" className="hover:text-slate-700">
                  فراموشی رمز عبور
                </a>
                <a href="/signup" className="hover:text-slate-700">
                  حساب ندارید؟ ثبت‌نام
                </a>
              </div>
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
