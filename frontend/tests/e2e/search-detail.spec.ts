import { test, expect } from "@playwright/test";

const mockExperience = {
  id: "exp-mock",
  name: "Ruta panorámica",
  description: "Explora lagos y montañas en un recorrido guiado.",
  categoryId: "hiking",
  categoryName: "Hiking",
  difficulty: "EASY",
  locationName: "Lagos del Sur",
  region: "Patagonia",
  country: "Argentina",
  coordinates: { lat: -40.0, lon: -71.0 },
  photos: ["https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80"],
  averageRating: 4.8,
  reviewCount: 42,
};

const mockDetail = {
  ...mockExperience,
  estimatedDuration: 180,
  seasonality: ["Oct", "Nov", "Dic"],
  sustainabilityData: {
    certifications: ["EcoTour"],
    carbonOffset: true,
  },
  safetyNotes: "Llevar rompevientos y agua",
  accessRequirements: "Reserva previa",
  highlights: ["Miradores naturales"],
};

const setInitialState = () => {
  window.localStorage.setItem("travelguia.onboardingCompleted", "true");
  window.localStorage.setItem("travelguia.authenticated", "true");
};

test.describe("Search to detail flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(setInitialState);
  });

  test("user can open search results and navigate to detail", async ({ page, baseURL }) => {
    await page.route("**/api/v1/experiences?**", async (route) => {
      await route.fulfill({
        json: {
          data: [mockExperience],
          pagination: { total: 1, page: 1, pageSize: 6 },
        },
      });
    });

    await page.route(`**/api/v1/experiences/${mockExperience.id}`, async (route) => {
      await route.fulfill({ json: mockDetail });
    });

    await page.goto(`${baseURL}/search`);
    await expect(page.getByRole("heading", { name: "Encuentra experiencias de naturaleza" })).toBeVisible();
    await page.getByRole("link", { name: mockExperience.name }).first().click();
    await expect(page.getByRole("heading", { name: mockDetail.name })).toBeVisible();
  });
});
