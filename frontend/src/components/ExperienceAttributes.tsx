import React from "react";
import type { ExperienceDetail } from "../types/experience";

interface Props {
  detail: ExperienceDetail;
}

const difficultyColors: Record<string, string> = {
  EASY: "bg-emerald-100 text-emerald-800",
  MODERATE: "bg-sky-100 text-sky-800",
  CHALLENGING: "bg-amber-100 text-amber-800",
  EXPERT: "bg-rose-100 text-rose-800",
};

export const ExperienceAttributes: React.FC<Props> = ({ detail }) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl bg-slate-100 p-4">
        <p className="text-xs uppercase tracking-wide text-slate-500">Dificultad</p>
        <p className={`mt-2 inline-flex rounded-full px-4 py-1 text-sm font-semibold ${difficultyColors[detail.difficulty]}`}>
          {detail.difficulty}
        </p>
      </div>
      {detail.estimatedDuration && (
        <div className="rounded-2xl bg-slate-100 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Duración estimada</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">{formatDuration(detail.estimatedDuration)}</p>
        </div>
      )}
      {detail.seasonality && detail.seasonality.length > 0 && (
        <div className="rounded-2xl bg-slate-100 p-4 md:col-span-2">
          <p className="text-xs uppercase tracking-wide text-slate-500">Mejores meses</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {detail.seasonality.map((month) => (
              <span key={month} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                {month}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const formatDuration = (minutes: number) => {
  if (!Number.isFinite(minutes) || minutes <= 0) return "-";
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours > 0 && remaining > 0) {
    return `${hours} h ${remaining} min`;
  }
  if (hours > 0) {
    return `${hours} h`;
  }
  return `${remaining} min`;
};
