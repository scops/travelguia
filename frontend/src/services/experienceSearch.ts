import type { Experience, ExperienceSearchFilters, ExperienceSearchResponse } from "../types/experience";
import { mockCategories, mockExperiences } from "../mocks/experiences";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";
const EARTH_RADIUS_KM = 6371;

function normalizeText(value?: string | null) {
  return value?.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") ?? "";
}

function withinRadius(lat1: number, lon1: number, lat2: number, lon2: number, radiusKm: number) {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;
  return distance <= radiusKm;
}

async function fetchExperiencesFromApi(
  filters: ExperienceSearchFilters & { page?: number; pageSize?: number }
): Promise<ExperienceSearchResponse> {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query.trim());
  if (filters.categoryId) params.set("category", filters.categoryId);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.location) {
    params.set("lat", String(filters.location.lat));
    params.set("lon", String(filters.location.lon));
    params.set("radius", String(filters.location.radiusKm));
  }
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.pageSize ?? 10));

  const response = await fetch(`${API_BASE_URL}/experiences?${params.toString()}`);
  if (!response.ok) {
    throw new Error("API search failed");
  }
  const payload = await response.json();
  return {
    results: payload.data as Experience[],
    total: payload.pagination.total,
    page: payload.pagination.page,
    pageSize: payload.pagination.pageSize,
  };
}

function searchExperiencesFallback(
  filters: ExperienceSearchFilters & { page?: number; pageSize?: number }
): ExperienceSearchResponse {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.max(1, filters.pageSize ?? 10);
  const query = normalizeText(filters.query?.trim());

  let filtered = mockExperiences.slice();

  if (query) {
    filtered = filtered.filter((experience) => {
      const haystack = [
        experience.name,
        experience.description,
        experience.locationName,
        experience.region,
        experience.country,
      ]
        .map((value) => normalizeText(value))
        .join(" ");
      return haystack.includes(query);
    });
  }

  if (filters.categoryId) {
    filtered = filtered.filter((experience) => experience.categoryId === filters.categoryId);
  }

  if (filters.difficulty) {
    filtered = filtered.filter((experience) => experience.difficulty === filters.difficulty);
  }

  if (filters.location) {
    filtered = filtered.filter((experience) =>
      withinRadius(
        experience.coordinates.lat,
        experience.coordinates.lon,
        filters.location!.lat,
        filters.location!.lon,
        filters.location!.radiusKm
      )
    );
  }

  filtered.sort((a, b) => {
    const ratingDiff = (b.averageRating ?? 0) - (a.averageRating ?? 0);
    if (ratingDiff !== 0) return ratingDiff;
    return b.reviewCount - a.reviewCount;
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const results = filtered.slice(start, start + pageSize);

  return {
    results,
    total,
    page,
    pageSize,
  };
}

export async function searchExperiences(
  filters: ExperienceSearchFilters & { page?: number; pageSize?: number }
): Promise<ExperienceSearchResponse> {
  try {
    return await fetchExperiencesFromApi(filters);
  } catch (error) {
    console.warn("Falling back to mock search due to API error", error);
    return searchExperiencesFallback(filters);
  }
}

export function getCategories() {
  return mockCategories;
}
