export async function apiClient(endpoint: string, options: RequestInit = {}) {
  const baseUrl = "/api";
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
