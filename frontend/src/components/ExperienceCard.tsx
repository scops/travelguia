import React from "react";
import { Link } from "react-router-dom";
import type { Experience } from "../types/experience";

interface Props {
  experience: Experience;
}

const difficultyStyles: Record<string, string> = {
  EASY: "bg-emerald-100 text-emerald-700",
  MODERATE: "bg-sky-100 text-sky-700",
  CHALLENGING: "bg-amber-100 text-amber-700",
  EXPERT: "bg-rose-100 text-rose-700",
};

export const ExperienceCard: React.FC<Props> = ({ experience }) => {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <Link to={`/experiences/${experience.id}`} className="block h-48 w-full overflow-hidden">
        <img
          src={experience.photos[0]}
          alt={experience.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      </Link>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>
            {experience.locationName}, {experience.region}
          </span>
          <span>{experience.country}</span>
        </div>
        <Link to={`/experiences/${experience.id}`} className="text-xl font-semibold text-slate-900">
          {experience.name}
        </Link>
        <p className="text-sm text-slate-600">{experience.description}</p>
        <div className="flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${difficultyStyles[experience.difficulty]} `}
          >
            {experience.difficulty}
          </span>
          <span className="text-sm font-medium text-slate-700">
            ⭐ {experience.averageRating ? experience.averageRating.toFixed(1) : "–"} · {experience.reviewCount} reseñas
          </span>
        </div>
      </div>
    </article>
  );
};
