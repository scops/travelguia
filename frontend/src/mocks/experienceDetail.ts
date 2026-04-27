import type { ExperienceDetail } from "../types/experience";

export const mockExperienceDetails: Record<string, Partial<ExperienceDetail>> = {
  "exp-camino": {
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
  "exp-delta": {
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
  "exp-selva": {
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
  "exp-aurora": {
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
  "exp-surf": {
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
  "exp-andes": {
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
};
