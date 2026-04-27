export type DifficultyLevel = "EASY" | "MODERATE" | "CHALLENGING" | "EXPERT";

export interface Experience {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  difficulty: DifficultyLevel;
  locationName: string;
  region?: string | null;
  country: string;
  coordinates: { lat: number; lon: number };
  photos: string[];
  averageRating: number | null;
  reviewCount: number;
}

export interface ExperienceDetail extends Experience {
  seasonality?: string[];
  estimatedDuration?: number;
  sustainabilityData?: {
    certifications?: string[];
    carbonOffset?: boolean;
    communityImpact?: string;
  } | null;
  safetyNotes?: string;
  accessRequirements?: string;
}

export interface ExperienceSearchFilters {
  query?: string;
  categoryId?: string;
  difficulty?: DifficultyLevel;
  location?: { lat: number; lon: number; radiusKm: number };
  page?: number;
  pageSize?: number;
}

export interface ExperienceSearchResponse {
  results: Experience[];
  total: number;
  page: number;
  pageSize: number;
}
