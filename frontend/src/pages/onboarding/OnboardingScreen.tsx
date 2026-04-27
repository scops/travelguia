import React from "react";
import { useNavigate } from "react-router-dom";
import { hasCompletedOnboarding, markOnboardingComplete as persistOnboarding } from "../../utils/onboardingStorage";
import { isAuthenticated } from "../../utils/authStorage";

const slides = [
  {
    id: "amplio",
    heading: "La vida es corta y el mundo es",
    highlight: "amplio",
    body:
      "En Friends tours y viajes, personalizamos tours educativos confiables e interesantes para descubrir el mundo",
    cta: "Empezar",
    image: "https://www.figma.com/api/mcp/asset/77f4ea80-2d53-4a2c-82da-ac80dc6e0662",
    alt: "Velero navegando en un mar tranquilo",
  },
  {
    id: "explorar",
    heading: "Es un mundo grande, ve a",
    highlight: "explorar",
    body:
      "Para obtener lo mejor de tu aventura, solo necesitas irte a donde quieras. Nosotros esperamos por ti",
    cta: "Siguiente",
    image: "https://www.figma.com/api/mcp/asset/c19fc6fd-af54-4712-9652-e9ce12fb30a3",
    alt: "Persona remando en un lago rodeado de montañas",
  },
  {
    id: "planificar",
    heading: "Planifica momentos llenos de",
    highlight: "naturaleza",
    body:
      "Guarda rutas, agenda eventos y recibe recordatorios personalizados para que cada salida eco-friendly esté organizada.",
    cta: "Comenzar",
    image: "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=800&q=80",
    alt: "Bosque iluminado por el sol",
  },
];

type ImageState = "loading" | "loaded" | "error";

const OnboardingScreen: React.FC = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [imageState, setImageState] = React.useState<Record<string, ImageState>>(() =>
    slides.reduce<Record<string, ImageState>>((acc, slide) => {
      acc[slide.id] = "loading";
      return acc;
    }, {})
  );
  const touchStartX = React.useRef<number | null>(null);

  const markOnboardingComplete = React.useCallback(() => {
    persistOnboarding();
    navigate("/", { replace: true });
  }, [navigate]);

  React.useEffect(() => {
    if (hasCompletedOnboarding()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const goToNext = React.useCallback(() => {
    if (activeIndex === slides.length - 1) {
      markOnboardingComplete();
      return;
    }
    setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
  }, [activeIndex, markOnboardingComplete]);

  const goToPrevious = React.useCallback(() => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current == null) return;
    const deltaX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = deltaX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(diff) < 40) return;

    if (diff < 0) {
      goToNext();
    } else {
      goToPrevious();
    }
  };

  const onImageLoad = (slideId: string) => {
    setImageState((prev) => ({ ...prev, [slideId]: "loaded" }));
  };

  const onImageError = (slideId: string) => {
    setImageState((prev) => ({ ...prev, [slideId]: "error" }));
  };

  const activeSlide = slides[activeIndex];

  return (
    <div className="relative min-h-screen bg-white text-slate-900" data-testid="onboarding-screen">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-8 py-4 text-xs font-medium text-slate-700">
        <span>9:41</span>
        <div className="flex items-center gap-1" aria-hidden>
          <span className="inline-block h-3 w-4 rounded-full border border-slate-700" />
          <span className="inline-block h-2 w-1 rounded-full bg-slate-700" />
        </div>
      </div>

      <button
        type="button"
        onClick={markOnboardingComplete}
        className="absolute right-6 top-16 text-sm text-slate-500 transition hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        Saltar
      </button>

      <div
        className="flex min-h-screen flex-col"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-live="polite"
      >
        <div className="relative h-[380px] overflow-hidden rounded-b-[40px] bg-slate-100">
          {imageState[activeSlide.id] !== "loaded" && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 via-slate-100 to-white" aria-hidden />
          )}
          <img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={activeSlide.alt}
            className="h-full w-full object-cover"
            onLoad={() => onImageLoad(activeSlide.id)}
            onError={() => onImageError(activeSlide.id)}
          />
        </div>

        <div className="flex flex-1 flex-col px-8 pt-12">
          <div className="max-w-md space-y-4">
            <p id={`onboarding-slide-${activeSlide.id}`} className="text-4xl font-semibold leading-tight text-slate-900">
              {activeSlide.heading}
              <span className="text-[#ff6900]"> {activeSlide.highlight}</span>
            </p>
            <p className="text-base leading-relaxed text-slate-500">{activeSlide.body}</p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Progreso de onboarding">
            {slides.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`onboarding-slide-${slide.id}`}
                  aria-label={`Paso ${index + 1} de ${slides.length}`}
                  className={`rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    isActive ? "h-1.5 w-8 bg-[#155dfc]" : "h-1.5 w-1.5 bg-slate-300"
                  }`}
                  onClick={() => setActiveIndex(index)}
                  type="button"
                />
              );
            })}
          </div>

          <div className="mt-auto pb-10">
            <button
              type="button"
              onClick={goToNext}
              className="w-full rounded-2xl bg-[#155dfc] py-4 text-center text-sm font-semibold text-white shadow-lg transition hover:bg-[#0f45c0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f45c0]"
            >
              {activeIndex === slides.length - 1 ? "Empezar" : activeSlide.cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingScreen;
