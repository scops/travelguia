import React from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { searchExperiences, getCategories } from "../services/experienceSearch";
import type { DifficultyLevel, Experience } from "../types/experience";
import { ExperienceCard } from "../components/ExperienceCard";
import { useDebounce } from "../hooks/useDebounce";
import { ExperienceMap } from "../components/ExperienceMap";

interface LocationSuggestion {
  displayName: string;
  lat: number;
  lon: number;
}

const difficultyOptions: { label: string; value: DifficultyLevel }[] = [
  { label: "Fácil", value: "EASY" },
  { label: "Moderada", value: "MODERATE" },
  { label: "Retadora", value: "CHALLENGING" },
  { label: "Experta", value: "EXPERT" },
];

const PAGE_SIZE = 6;

const SearchPage: React.FC = () => {
  const categories = React.useMemo(() => [{ id: "all", name: "Todas" }, ...getCategories()], []);

  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, 400);
  const [categoryId, setCategoryId] = React.useState("all");
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel | null>(null);
  const [selectedLocation, setSelectedLocation] = React.useState<LocationSuggestion | null>(null);
  const [radiusKm, setRadiusKm] = React.useState(50);
  const [locationInput, setLocationInput] = React.useState("");
  const [locationSuggestions, setLocationSuggestions] = React.useState<LocationSuggestion[]>([]);
  const [isGeocoding, setIsGeocoding] = React.useState(false);
  const [geocodeError, setGeocodeError] = React.useState<string | null>(null);
  const [focusLocation, setFocusLocation] = React.useState<{ lat: number; lon: number } | null>(null);

  const searchFilters = React.useMemo(
    () => ({
      query: debouncedQuery || undefined,
      categoryId: categoryId === "all" ? undefined : categoryId,
      difficulty: difficulty ?? undefined,
      location: selectedLocation
        ? { lat: selectedLocation.lat, lon: selectedLocation.lon, radiusKm }
        : undefined,
    }),
    [debouncedQuery, categoryId, difficulty, selectedLocation, radiusKm]
  );

  const experiencesQuery = useInfiniteQuery({
    queryKey: ["experiences", searchFilters],
    queryFn: ({ pageParam = 1 }) =>
      searchExperiences({ ...searchFilters, page: pageParam, pageSize: PAGE_SIZE }),
    getNextPageParam: (lastPage, allPages) => {
      const fetched = allPages.reduce((sum, page) => sum + page.results.length, 0);
      if (fetched >= lastPage.total) return undefined;
      return lastPage.page + 1;
    },
  });

  const experiences = experiencesQuery.data?.pages.flatMap((page) => page.results) ?? [];
  const total = experiencesQuery.data?.pages[0]?.total ?? 0;

  const handleLoadMore = () => {
    if (experiencesQuery.hasNextPage) {
      experiencesQuery.fetchNextPage();
    }
  };

  const handleDifficultySelect = (value: DifficultyLevel) => {
    setDifficulty((prev) => (prev === value ? null : value));
  };

  const handleGeocode = async () => {
    if (!locationInput.trim()) {
      setGeocodeError("Ingresa una ciudad o región.");
      return;
    }
    setIsGeocoding(true);
    setGeocodeError(null);
    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("format", "json");
      url.searchParams.set("addressdetails", "1");
      url.searchParams.set("limit", "5");
      url.searchParams.set("q", locationInput.trim());

      const response = await fetch(url.toString(), {
        headers: {
          "Accept-Language": "es",
          "User-Agent": "travelguia-mvp/0.1 (+https://travelguia.example)",
        },
      });

      if (!response.ok) {
        throw new Error("Geocode request failed");
      }

      const data: Array<{ display_name: string; lat: string; lon: string }> = await response.json();
      setLocationSuggestions(
        data.map((item) => ({
          displayName: item.display_name,
          lat: Number(item.lat),
          lon: Number(item.lon),
        }))
      );
      if (data.length === 0) {
        setGeocodeError("Sin resultados. Prueba otra ubicación.");
      }
    } catch (error) {
      setGeocodeError("No pudimos buscar la ubicación.");
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleLocationSelect = (suggestion: LocationSuggestion) => {
    setSelectedLocation(suggestion);
    setLocationInput(suggestion.displayName);
    setLocationSuggestions([]);
    setFocusLocation({ lat: suggestion.lat, lon: suggestion.lon });
  };

  const clearLocation = () => {
    setSelectedLocation(null);
    setLocationInput("");
    setLocationSuggestions([]);
    setFocusLocation(null);
  };


  const handleMapViewportChange = React.useCallback(
    ({ center, radiusKm }: { center: { lat: number; lon: number }; radiusKm: number }) => {
      const label = `Mapa (${center.lat.toFixed(2)}, ${center.lon.toFixed(2)})`;
      setSelectedLocation({ displayName: label, lat: center.lat, lon: center.lon });
      setLocationInput(label);
      setLocationSuggestions([]);
      setRadiusKm(Math.max(10, Math.round(radiusKm)));
      setFocusLocation(null);
    },
    []
  );

  const isInitialLoading = experiencesQuery.isLoading;
  const isRefetching = experiencesQuery.isFetching && !experiencesQuery.isFetchingNextPage;
  const isEmptyState = !isInitialLoading && experiences.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Explora</p>
          <h1 className="text-4xl font-semibold text-slate-900">Encuentra experiencias de naturaleza</h1>
          <p className="text-base text-slate-600">
            Filtra por categoría, dificultad o región y planifica tu próxima salida eco-friendly.
          </p>
        </header>

        <section className="grid gap-6 rounded-3xl bg-white p-6 shadow-lg lg:grid-cols-[280px,1fr]">
          <div className="space-y-6">
            <div>
              <label htmlFor="query" className="text-sm font-semibold text-slate-700">
                ¿Qué quieres explorar?
              </label>
              <input
                id="query"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rutas, reservas, eventos..."
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">Categoría</p>
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">Dificultad</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {difficultyOptions.map((option) => {
                  const isActive = difficulty === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleDifficultySelect(option.value)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        isActive
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Ubicación</p>
                {selectedLocation && (
                  <button
                    type="button"
                    onClick={clearLocation}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Limpiar
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(event) => setLocationInput(event.target.value)}
                    placeholder="Ej: Madrid, Patagonia..."
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleGeocode}
                    className="rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white"
                  >
                    {isGeocoding ? "Buscando..." : "Buscar"}
                  </button>
                </div>
                {geocodeError && <p className="text-xs text-rose-600">{geocodeError}</p>}
                {locationSuggestions.length > 0 && (
                  <ul className="max-h-40 space-y-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                    {locationSuggestions.map((suggestion) => (
                      <li key={suggestion.displayName}>
                        <button
                          type="button"
                          className="w-full text-left hover:text-blue-600"
                          onClick={() => handleLocationSelect(suggestion)}
                        >
                          {suggestion.displayName}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {selectedLocation && (
                  <div className="space-y-1 rounded-2xl bg-slate-100 p-3 text-sm text-slate-700">
                    <p className="font-medium">{selectedLocation.displayName}</p>
                    <p className="text-xs text-slate-500">Radio estimado: {radiusKm} km (ajustable moviendo o acercando el mapa).</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Mapa</p>
                {selectedLocation && <span className="text-xs text-slate-500">Centrado en tu búsqueda</span>}
              </div>
              {isInitialLoading ? (
                <div className="h-[480px] animate-pulse rounded-3xl bg-slate-200" />
              ) : (
                <ExperienceMap
                  experiences={experiences}
                  focusLocation={focusLocation}
                  onViewportChange={handleMapViewportChange}
                />
              )}
            </div>

            {experiencesQuery.isError && (
              <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
                No pudimos cargar experiencias. Intenta de nuevo.
              </div>
            )}

            {isInitialLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                  <div key={index} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
                ))}
              </div>
            ) : isEmptyState ? (
              <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                No experiences found. Try adjusting your filters.
              </div>
            ) : (
              <>
                {isRefetching && <p className="text-xs text-slate-500">Actualizando resultados...</p>}
                <div className="grid gap-4 md:grid-cols-2">
                  {experiences.map((experience: Experience) => (
                    <ExperienceCard key={experience.id} experience={experience} />
                  ))}
                </div>
                {experiencesQuery.hasNextPage && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                      disabled={experiencesQuery.isFetchingNextPage}
                    >
                      {experiencesQuery.isFetchingNextPage ? "Cargando..." : "Cargar más"}
                    </button>
                  </div>
                )}
                <p className="text-center text-xs text-slate-500">
                  Mostrando {experiences.length} de {total} experiencias
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SearchPage;
