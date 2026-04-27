import type { ExperienceDetail } from "../types/experience";
import { mockExperiences } from "../mocks/experiences";
import { mockExperienceDetails } from "../mocks/experienceDetail";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

const buildMockDetail = (id: string): ExperienceDetail => {
  const base = mockExperiences.find((experience) => experience.id === id);
  if (!base) {
    throw new Error("No pudimos obtener los detalles de la experiencia");
  }
  return {
    ...base,
    ...mockExperienceDetails[id],
  };
};

export async function fetchExperienceDetail(id: string): Promise<ExperienceDetail> {
  try {
    const response = await fetch(`${API_BASE_URL}/experiences/${id}`);
    if (!response.ok) {
      throw new Error("Response not ok");
    }
    return response.json();
  } catch (error) {
    console.warn("Falling back to mock detail due to API error", error);
    return buildMockDetail(id);
  }
}

export async function fetchExperienceAudio(id: string): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/experiences/${id}/audio`, {
    headers: {
      Accept: "audio/mpeg",
    },
  });

  if (!response.ok) {
    throw new Error("No pudimos generar el audio");
  }

  return response.blob();
}
