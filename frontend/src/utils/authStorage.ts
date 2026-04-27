const AUTH_KEY = "travelguia.authenticated";

export function markLoggedIn() {
  try {
    localStorage.setItem(AUTH_KEY, "true");
  } catch (error) {
    // ignore storage errors
  }
}

export function isAuthenticated(): boolean {
  try {
    return localStorage.getItem(AUTH_KEY) === "true";
  } catch (error) {
    return false;
  }
}

export function logout() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch (error) {
    // ignore
  }
}
