
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Centralized API request handler.
 *
 * - Sends HTTP-only authentication cookies.
 * - Handles JSON responses.
 * - Handles empty responses.
 * - Normalizes backend and network errors.
 */
export async function apiRequest(
  endpoint,
  {
    method = "GET",
    body,
    headers = {},
    ...options
  } = {}
) {
  if (typeof endpoint !== "string" || !endpoint.startsWith("/")) {
    throw new Error("API endpoint must start with '/'.");
  }

  const requestHeaders = new Headers(headers);

  requestHeaders.set("Accept", "application/json");

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      method,
      headers: requestHeaders,
      credentials: "include",
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch (error) {
    throw new ApiError(
      "Unable to connect to the server. Please check your connection.",
      0,
      { cause: error.message }
    );
  }

  const contentType = response.headers.get("content-type") || "";

  let responseData = null;

  if (response.status !== 204) {
    if (contentType.includes("application/json")) {
      try {
        responseData = await response.json();
      } catch {
        throw new ApiError(
          "The server returned an invalid JSON response.",
          response.status
        );
      }
    } else {
      const responseText = await response.text();

      responseData = responseText
        ? { message: responseText }
        : null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      responseData?.message || `Request failed (${response.status}).`,
      response.status,
      responseData
    );
  }

  return responseData;
}

// Common HTTP methods

export function apiGet(endpoint, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: "GET",
  });
}

export function apiPost(endpoint, body, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: "POST",
    body,
  });
}

export function apiPut(endpoint, body, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: "PUT",
    body,
  });
}

export function apiPatch(endpoint, body, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: "PATCH",
    body,
  });
}

export function apiDelete(endpoint, options = {}) {
  return apiRequest(endpoint, {
    ...options,
    method: "DELETE",
  });
}
