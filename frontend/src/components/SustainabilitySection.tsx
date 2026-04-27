import React from "react";

interface Props {
  data?: {
    certifications?: string[];
    carbonOffset?: boolean;
    communityImpact?: string;
  };
}

export const SustainabilitySection: React.FC<Props> = ({ data }) => {
  if (!data) return null;
  return (
    <section className="rounded-3xl bg-emerald-50 p-6">
      <p className="text-xs uppercase tracking-[0.2em] text-emerald-600">Sostenibilidad</p>
      <div className="mt-4 space-y-3 text-sm text-slate-700">
        {data.certifications && data.certifications.length > 0 && (
          <div>
            <p className="font-semibold text-slate-800">Certificaciones</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {data.certifications.map((cert) => (
                <li key={cert}>{cert}</li>
              ))}
            </ul>
          </div>
        )}
        {typeof data.carbonOffset === "boolean" && (
          <p>
            Offset de carbono: <span className="font-semibold">{data.carbonOffset ? "Sí" : "No"}</span>
          </p>
        )}
        {data.communityImpact && (
          <p>
            Impacto comunitario: <span className="font-semibold">{data.communityImpact}</span>
          </p>
        )}
      </div>
    </section>
  );
};
