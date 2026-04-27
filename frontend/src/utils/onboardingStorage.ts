export const ONBOARDING_STORAGE_KEY = "travelguia.onboardingCompleted";

export function markOnboardingComplete() {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
  } catch (error) {
    // Ignore failure: fallback handled by callers via fail-safe defaults
  }
}

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
  } catch (error) {
    return false;
  }
}
