import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { hasCompletedOnboarding } from "../utils/onboardingStorage";

const featuredDestinations = [
  {
    id: "niladri",
    name: "Niladri Reservoir",
    location: "Tekergat, Sunamganj",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "darma",
    name: "Darma Reservoir",
    location: "Darma, Kuningan",
    rating: 4.5,
    image:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80",
  },
];

const navItems = [
  { label: "Inicio", route: "/", icon: "🏠" },
  { label: "Calendario", route: null, icon: "📅" },
  { label: "Buscar", route: "/search", icon: "🔎" },
  { label: "Mensajes", route: null, icon: "💬" },
  { label: "Perfil", route: null, icon: "👤" },
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [canRender, setCanRender] = React.useState(false);

  React.useEffect(() => {
    if (!hasCompletedOnboarding()) {
      navigate("/onboarding", { replace: true });
      return;
    }
    setCanRender(true);
  }, [navigate]);

  if (!canRender) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <p className="text-sm">Preparando tu próxima aventura...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-24">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 py-8">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>9:41</span>
          <div className="flex items-center gap-4">
            <button type="button" className="text-lg">⏽</button>
            <button type="button" aria-label="Abrir notificaciones" className="text-lg">
              🔔
            </button>
          </div>
        </div>

        <header className="rounded-3xl bg-white p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 text-3xl text-white shadow-md">
              L
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Leonardo</p>
              <p className="text-sm text-slate-500">Cuenta exploradora</p>
            </div>
          </div>
          <div className="mt-5 space-y-1">
            <p className="text-3xl font-semibold text-slate-900">
              Explora el <span className="text-[#ff6900]">hermoso</span> mundo!
            </p>
            <p className="text-sm text-slate-500">Encuentra destinos sustentables curados por guías locales.</p>
          </div>
          <div className="mt-6 flex flex-col gap-3 md:flex-row">
            <Link
              to="/search"
              className="inline-flex items-center justify-center rounded-2xl bg-[#155dfc] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
            >
              Ver destinos
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5"
            >
              Inicia sesión para guardar favoritos
            </Link>
          </div>
        </header>

        <section>
          <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>Mejor destino</span>
            <Link to="/search" className="text-blue-600">
              Ver todo
            </Link>
          </div>
          <div className="space-y-5">
            {featuredDestinations.map((destination) => (
              <article key={destination.id} className="rounded-3xl bg-white shadow-lg">
                <div className="relative h-56 overflow-hidden rounded-3xl">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-orange-500 shadow"
                    aria-label="Guardar destino"
                  >
                    ★
                  </button>
                </div>
                <div className="space-y-1 px-6 py-4 text-slate-700">
                  <p className="text-lg font-semibold text-slate-900">{destination.name}</p>
                  <p className="text-sm text-slate-500">📍 {destination.location}</p>
                  <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-600">
                    ⭐ {destination.rating.toFixed(1)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-md items-center justify-between rounded-t-3xl bg-white px-6 py-4 shadow-[0_-10px_30px_rgba(15,23,42,0.08)]">
        {navItems.map((item) => {
          const isActive = item.route != null && item.route === location.pathname;
          const isSearch = item.label === "Buscar";
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                if (item.route) {
                  navigate(item.route);
                }
              }}
              className={`flex flex-1 flex-col items-center text-xs font-semibold ${
                isActive ? "text-[#155dfc]" : "text-slate-400"
              }`}
              aria-disabled={!item.route}
            >
              <span
                className={`mb-1 inline-flex h-10 w-10 items-center justify-center rounded-full ${
                  isSearch ? "bg-[#155dfc] text-white shadow-lg" : ""
                }`}
              >
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default HomePage;
