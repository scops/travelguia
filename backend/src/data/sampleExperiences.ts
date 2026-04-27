export interface SampleExperience {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  difficultyLevel: "EASY" | "MODERATE" | "CHALLENGING" | "EXPERT";
  locationName: string;
  region: string | null;
  country: string;
  coordinates: { lat: number; lon: number };
  photos: string[];
  averageRating: number;
  reviewCount: number;
  estimatedDuration?: number;
  seasonality?: string[];
  sustainabilityData?: {
    certifications?: string[];
    carbonOffset?: boolean;
    communityImpact?: string;
  } | null;
  safetyNotes?: string;
  accessRequirements?: string;
}

export const sampleExperiences: SampleExperience[] = [
  {
    id: "exp-camino",
    name: "Sendero de los Pinares",
    description: "Ruta circular entre bosques mediterráneos con miradores naturales.",
    categoryId: "hiking",
    categoryName: "Hiking",
    difficultyLevel: "MODERATE",
    locationName: "Sierra de Guadarrama",
    region: "Madrid",
    country: "España",
    coordinates: { lat: 40.785, lon: -3.99 },
    photos: ["https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.7,
    reviewCount: 125,
    estimatedDuration: 240,
    seasonality: ["Abril", "Mayo", "Septiembre", "Octubre"],
    sustainabilityData: {
      certifications: ["EU EcoTrail"],
      carbonOffset: true,
      communityImpact: "Parte de la tarifa financia la reforestación local.",
    },
    safetyNotes: "Lleva agua suficiente y protección solar.",
    accessRequirements: "Reserva previa para aparcamiento.",
  },
  {
    id: "exp-delta",
    name: "Kayak al amanecer",
    description: "Recorrido guiado para observar aves en el delta.",
    categoryId: "water",
    categoryName: "Water Sports",
    difficultyLevel: "EASY",
    locationName: "Delta del Ebro",
    region: "Tarragona",
    country: "España",
    coordinates: { lat: 40.715, lon: 0.809 },
    photos: ["https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.8,
    reviewCount: 89,
    estimatedDuration: 120,
    seasonality: ["Todo el año"],
    sustainabilityData: {
      certifications: ["Blue Flag"],
      carbonOffset: false,
      communityImpact: "Apoya cooperativas de pescadores locales.",
    },
    safetyNotes: "Usa chaleco salvavidas en todo momento.",
    accessRequirements: "No apto para menores de 12 años.",
  },
  {
    id: "exp-selva",
    name: "Selva nubosa guiada",
    description: "Senderismo avanzado con interpretación botánica y miradores nubosos.",
    categoryId: "wildlife",
    categoryName: "Wildlife",
    difficultyLevel: "CHALLENGING",
    locationName: "Monteverde",
    region: "Puntarenas",
    country: "Costa Rica",
    coordinates: { lat: 10.3, lon: -84.83 },
    photos: ["https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.9,
    reviewCount: 230,
    estimatedDuration: 300,
    seasonality: ["Junio", "Julio", "Agosto"],
    sustainabilityData: {
      certifications: ["EcoTour"],
      carbonOffset: true,
      communityImpact: "Las guías son cooperativas locales.",
    },
    safetyNotes: "Senderos resbaladizos: lleva calzado impermeable.",
    accessRequirements: "Reserva previa con 72h.",
  },
  {
    id: "exp-aurora",
    name: "Auroras en Laponia",
    description: "Expedición nocturna con trineo de perros y fotografía de auroras boreales.",
    categoryId: "wildlife",
    categoryName: "Wildlife",
    difficultyLevel: "MODERATE",
    locationName: "Abisko",
    region: "Laponia",
    country: "Suecia",
    coordinates: { lat: 68.35, lon: 18.82 },
    photos: ["https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.95,
    reviewCount: 310,
    estimatedDuration: 180,
    seasonality: ["Noviembre", "Diciembre", "Enero", "Febrero"],
    sustainabilityData: {
      certifications: ["Nordic Eco"],
      carbonOffset: true,
      communityImpact: "Parte del ingreso financia centros de rescate de fauna ártica.",
    },
    safetyNotes: "Temperaturas bajo cero: ropa térmica obligatoria.",
    accessRequirements: "No recomendado para menores de 10 años.",
  },
  {
    id: "exp-surf",
    name: "Surf eco en Costa Vicentina",
    description: "Clases de surf y limpieza de playas para principiantes.",
    categoryId: "water",
    categoryName: "Water Sports",
    difficultyLevel: "EASY",
    locationName: "Aljezur",
    region: "Algarve",
    country: "Portugal",
    coordinates: { lat: 37.32, lon: -8.8 },
    photos: ["https://images.unsplash.com/photo-1500534314630-0e7b44b6c4c7?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.5,
    reviewCount: 56,
    estimatedDuration: 150,
    seasonality: ["Marzo", "Abril", "Mayo", "Septiembre"],
    sustainabilityData: {
      certifications: ["Ocean Care"],
      carbonOffset: true,
      communityImpact: "Se organiza limpieza de playas tras cada sesión.",
    },
    safetyNotes: "Usa protector solar resistente al agua.",
    accessRequirements: "Saber nadar y firmar exención de responsabilidad.",
  },
  {
    id: "exp-andes",
    name: "Ascenso al Nevado del Tolima",
    description: "Trekking de varios días con acampadas y guía local certificado.",
    categoryId: "climbing",
    categoryName: "Climbing",
    difficultyLevel: "EXPERT",
    locationName: "Parque Nacional Los Nevados",
    region: "Tolima",
    country: "Colombia",
    coordinates: { lat: 4.66, lon: -75.32 },
    photos: ["https://images.unsplash.com/photo-1456428199391-a3b1cb5e93ab?auto=format&fit=crop&w=600&q=80"],
    averageRating: 4.6,
    reviewCount: 64,
    estimatedDuration: 720,
    seasonality: ["Enero", "Febrero", "Junio", "Julio"],
    sustainabilityData: {
      certifications: ["Andes Consciente"],
      carbonOffset: true,
      communityImpact: "Contrata porteadores y guías locales certificados.",
    },
    safetyNotes: "Altura superior a 5.000 m, requiere aclimatación previa.",
    accessRequirements: "Seguro de montaña obligatorio.",
  },
];

export const findSampleExperience = (id: string) => sampleExperiences.find((item) => item.id === id);

interface SampleSearchFilters {
  q?: string;
  category?: string;
  difficulty?: string;
  lat?: number;
  lon?: number;
  radius?: number;
}

const normalize = (value?: string | null) => value?.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") ?? "";

const withinRadius = (exp: SampleExperience, lat: number, lon: number, radiusKm: number) => {
  const earthRadiusKm = 6371;
  const dLat = ((exp.coordinates.lat - lat) * Math.PI) / 180;
  const dLon = ((exp.coordinates.lon - lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) * Math.cos((exp.coordinates.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c <= radiusKm;
};

export const searchSampleExperiences = (filters: SampleSearchFilters) => {
  let results = sampleExperiences.slice();

  if (filters.q) {
    const query = normalize(filters.q.trim());
    results = results.filter((experience) => {
      const haystack = [experience.name, experience.description, experience.locationName, experience.region, experience.country]
        .map((value) => normalize(value))
        .join(" ");
      return haystack.includes(query);
    });
  }

  if (filters.category) {
    results = results.filter((experience) => experience.categoryId === filters.category);
  }

  if (filters.difficulty) {
    results = results.filter((experience) => experience.difficultyLevel === filters.difficulty);
  }

  if (
    typeof filters.lat === "number" &&
    typeof filters.lon === "number" &&
    typeof filters.radius === "number" &&
    filters.radius > 0
  ) {
    results = results.filter((experience) => withinRadius(experience, filters.lat!, filters.lon!, filters.radius!));
  }

  results.sort((a, b) => {
    const ratingDiff = (b.averageRating ?? 0) - (a.averageRating ?? 0);
    if (ratingDiff !== 0) return ratingDiff;
    return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
  });

  return results;
};
