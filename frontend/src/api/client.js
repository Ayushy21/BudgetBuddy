const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

async function fetchWithRetry(url, options = {}, { retries = 2, backoffMs = 400 } = {}) {
  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.status >= 500 && attempt < retries) {
        attempt += 1;
        await new Promise((resolve) => setTimeout(resolve, backoffMs * attempt));
        continue;
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (attempt >= retries) {
        throw error;
      }

      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, backoffMs * attempt));
    }
  }
}

async function parseJsonResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function createExpense(payload, idempotencyKey) {
  const response = await fetchWithRetry(`${API_BASE_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function fetchExpenses({ category = "", sort = "date_desc" } = {}) {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (sort) {
    params.set("sort", sort);
  }

  const response = await fetchWithRetry(`${API_BASE_URL}/expenses?${params.toString()}`, {
    method: "GET"
  });

  return parseJsonResponse(response);
}
