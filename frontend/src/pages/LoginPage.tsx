import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasCompletedOnboarding } from "../utils/onboardingStorage";
import { isAuthenticated, markLoggedIn } from "../utils/authStorage";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!hasCompletedOnboarding()) {
      navigate("/onboarding", { replace: true });
      return;
    }
    if (isAuthenticated()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Ingresa tus credenciales");
      return;
    }
    markLoggedIn();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex w-full max-w-lg flex-col px-6 pb-10 pt-14">
        <div className="mb-6 flex items-center justify-between text-xs text-slate-500">
          <span>9:41</span>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-10 items-center justify-center rounded-full border border-slate-400">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
            </span>
            <span className="inline-flex h-5 w-10 items-center justify-center rounded-full border border-slate-400">
              <span className="h-2.5 w-2 rounded bg-slate-400" />
            </span>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 text-4xl text-white shadow-lg">
              🌿
            </div>
            <h1 className="text-3xl font-semibold text-slate-900">Bienvenido</h1>
            <p className="text-sm text-slate-500">Inicia sesión para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Correo electrónico
              </label>
              <div className="mt-2 flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 shadow-inner">
                <span role="img" aria-hidden className="text-lg text-slate-400">
                  ✉️
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  placeholder="tucorreo@ejemplo.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Contraseña
              </label>
              <div className="mt-2 flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 shadow-inner">
                <span role="img" aria-hidden className="text-lg text-slate-400">
                  🔒
                </span>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  placeholder="••••••••"
                />
                <span role="img" aria-hidden className="text-lg text-slate-400">
                  👁️
                </span>
              </div>
            </div>

            {error && <p className="text-sm text-rose-600">{error}</p>}

            <div className="flex justify-end">
              <button type="button" className="text-sm font-semibold text-blue-600">
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#155dfc] py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#0f45c0]"
            >
              Iniciar sesión
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            O continúa con
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-sm font-semibold text-slate-600">
            {[
              { label: "Google", accentClass: "text-red-500", icon: "G" },
              { label: "Facebook", accentClass: "text-blue-600", icon: "f" },
              { label: "Apple", accentClass: "text-slate-900", icon: String.fromCodePoint(0xf8ff) },
            ].map((provider) => (
              <button
                key={provider.label}
                type="button"
                className="rounded-2xl border border-slate-200 bg-white py-3 shadow-sm transition hover:-translate-y-0.5"
              >
                <span className={`text-lg font-semibold ${provider.accentClass}`} aria-hidden>
                  {provider.icon}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3 text-center text-sm text-slate-500">
            <p>
              ¿No tienes cuenta?{" "}
              <Link to="/onboarding" className="font-semibold text-blue-600">
                Regístrate
              </Link>
            </p>
            <button
              type="button"
              onClick={() => navigate("/", { replace: false })}
              className="w-full rounded-2xl border border-slate-200 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5"
            >
              Descubre la app sin iniciar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
