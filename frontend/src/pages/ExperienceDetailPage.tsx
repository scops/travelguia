import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchExperienceDetail } from "../services/experienceDetail";
import { PhotoCarousel } from "../components/PhotoCarousel";
import { ExperienceAttributes } from "../components/ExperienceAttributes";
import { SustainabilitySection } from "../components/SustainabilitySection";
import { ExperienceMap } from "../components/ExperienceMap";
import { AudioDescriptionButton } from "../components/AudioDescriptionButton";
import { ReviewsSection } from "../components/ReviewsSection";
import { CommentsSection } from "../components/CommentsSection";
import type { ExperienceDetail } from "../types/experience";

const ExperienceDetailPage: React.FC = () => {
  const { id } = useParams();
  const {
    data,
    isLoading,
    isError,
  } = useQuery<ExperienceDetail>({
    queryKey: ["experience-detail", id],
    queryFn: () => fetchExperienceDetail(id ?? ""),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10">
          <div className="h-80 animate-pulse rounded-3xl bg-slate-200" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-32 animate-pulse rounded-3xl bg-slate-200" />
            <div className="h-32 animate-pulse rounded-3xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-3xl bg-white p-10 text-center text-slate-600">
          <p className="text-lg font-semibold">No pudimos cargar la experiencia.</p>
          <Link to="/search" className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2 text-white">
            Volver a explorar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
        <Link to="/search" className="text-sm text-slate-500 hover:text-slate-900">
          ← Volver a la búsqueda
        </Link>

        <PhotoCarousel photos={data.photos} experienceName={data.name} />

        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{data.categoryName}</p>
          <h1 className="text-4xl font-semibold text-slate-900">{data.name}</h1>
          <p className="text-slate-600">{data.description}</p>
          <AudioDescriptionButton experienceId={data.id} />
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700">
            <a href="#reviews" className="inline-flex items-center gap-1 text-slate-700 underline-offset-4 hover:text-slate-900">
              <span>
                ⭐
                {data.averageRating !== null && data.averageRating !== undefined
                  ? ` ${data.averageRating.toFixed(1)}`
                  : " Sin reseñas"}
              </span>
              <span>({data.reviewCount} reseñas)</span>
            </a>
            <span>
              {data.locationName}, {data.region ?? ""}, {data.country}
            </span>
          </div>
        </header>

        <ExperienceAttributes detail={data} />

        {(data.safetyNotes || data.accessRequirements) && (
          <section className="grid gap-4 md:grid-cols-2">
            {data.safetyNotes && (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.3em] text-amber-600">Seguridad</p>
                <p className="mt-2 text-sm text-slate-700">{data.safetyNotes}</p>
              </div>
            )}
            {data.accessRequirements && (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-[0.3em] text-blue-600">Acceso</p>
                <p className="mt-2 text-sm text-slate-700">{data.accessRequirements}</p>
              </div>
            )}
          </section>
        )}

        <ExperienceMap experiences={[data]} focusLocation={data.coordinates} displayMode="single" />

        <SustainabilitySection data={data.sustainabilityData ?? undefined} />

        <ReviewsSection experienceId={data.id} />
        <CommentsSection experienceId={data.id} />
      </div>
    </div>
  );
};

export default ExperienceDetailPage;
