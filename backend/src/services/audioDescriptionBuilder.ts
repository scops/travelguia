import type { Prisma } from "@prisma/client";

interface ExperienceForNarration {
  name: string;
  description: string;
  categoryName: string;
  locationName: string;
  region: string | null;
  country: string;
  estimatedDuration: number | null;
  difficultyLevel: string;
  seasonality: string[] | null;
  sustainabilityData: Prisma.JsonValue | null;
  safetyNotes: string | null;
  accessRequirements: string | null;
}

const formatDuration = (minutes: number | null): string | null => {
  if (!minutes) return null;
  if (minutes < 60) {
    return `${minutes} minutos`;
  }
  const hours = minutes / 60;
  if (Number.isInteger(hours)) {
    return `${hours} horas`;
  }
  return `${hours.toFixed(1)} horas`;
};

const listValues = (values: string[]): string => {
  if (values.length === 1) return values[0];
  const last = values[values.length - 1];
  const rest = values.slice(0, -1).join(", ");
  return `${rest} y ${last}`;
};

export const buildAudioScript = (experience: ExperienceForNarration): string => {
  const parts: string[] = [];
  parts.push(
    `Estás escuchando la guía sonora de ${experience.name}, una experiencia de ${experience.categoryName} en ${experience.locationName}, ${experience.region ?? ""} ${experience.country}.`
  );
  parts.push(experience.description);

  if (experience.estimatedDuration) {
    parts.push(`La duración aproximada es de ${formatDuration(experience.estimatedDuration)}.`);
  }

  if (experience.seasonality && experience.seasonality.length) {
    parts.push(`La mejor época para visitarlo es ${listValues(experience.seasonality)}.`);
  }

  parts.push(`Nivel de dificultad declarado: ${experience.difficultyLevel.toLowerCase()}.`);

  if (experience.safetyNotes) {
    parts.push(`Recomendaciones de seguridad: ${experience.safetyNotes}`);
  }

  if (experience.accessRequirements) {
    parts.push(`Requisitos de acceso: ${experience.accessRequirements}`);
  }

  if (experience.sustainabilityData && typeof experience.sustainabilityData === "object") {
    const data = experience.sustainabilityData as Record<string, unknown>;
    if (data.certifications && Array.isArray(data.certifications) && data.certifications.length) {
      parts.push(`Cuenta con certificaciones de sostenibilidad como ${listValues(data.certifications)}.`);
    }
    if (data.communityImpact && typeof data.communityImpact === "string") {
      parts.push(`Impacto en comunidad local: ${data.communityImpact}`);
    }
  }

  parts.push("Esperamos que disfrutes esta experiencia de naturaleza responsable. Buen viaje.");

  return parts.join(" ").replace(/\s+/g, " ").trim();
};
