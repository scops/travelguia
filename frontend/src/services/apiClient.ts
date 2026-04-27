const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as ApiErrorBody;
      if (body?.error?.message) {
        message = body.error.message;
      }
    } catch (error) {
      // ignore json parse errors
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}
