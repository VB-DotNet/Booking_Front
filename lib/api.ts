// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://192.168.1.163:3010/api";



// const getRequestHeaders = (
//   additionalHeaders?: HeadersInit,
// ): Headers => {
//   const headers = new Headers(additionalHeaders);

//   headers.set("Accept", "application/json");

//   // Origin is automatically supplied by the browser.
//   // Do not manually set it: fetch forbids this header.

//   return headers;
// };

// // =====================================================
// // AUTH STATE (ACCESS TOKEN IN MEMORY ONLY)
// // =====================================================

// let accessToken: string | null = null;
// let refreshPromise: Promise<boolean> | null = null;

// export type AuthUser = {
//   id: string;
//   email: string;
//   organizationId: string | null;
//   isDev: boolean;
// };

// export type AuthResponse = {
//   accessToken: string;
//   tokenType: "Bearer";
//   expiresIn: number;
//   user: AuthUser;
// };

// // =====================================================
// // TOKEN MANAGEMENT
// // =====================================================

// export function setAccessToken(token: string | null) {
//   accessToken = token;
// }

// export function getAccessToken() {
//   return accessToken;
// }

// export function clearAuth() {
//   accessToken = null;
// }

// // =====================================================
// // ERROR HANDLING
// // =====================================================

// async function errorMessage(response: Response): Promise<string> {
//   try {
//     const payload = await response.json();

//     if (Array.isArray(payload?.message)) {
//       return payload.message.join(", ");
//     }

//     if (typeof payload?.message === "string") {
//       return payload.message;
//     }
//   } catch {
//     // Response does not contain JSON.
//   }

//   return `Request failed (${response.status})`;
// }

// // =====================================================
// // LOGIN
// // =====================================================

// export async function login(
//   identifier: string,
//   password: string,
// ): Promise<AuthResponse> {
// const response = await fetch(`${API_BASE_URL}/auth/login`, {
//   method: "POST",
//   credentials: "include",
//   headers: getRequestHeaders({
//     "Content-Type": "application/json",
//   }),
//   body: JSON.stringify({
//     email: identifier,
//     password,
//   }),
//   cache: "no-store",
// });

//   if (!response.ok) {
//     throw new Error(await errorMessage(response));
//   }

//   const data = (await response.json()) as AuthResponse;

//   if (!data.accessToken) {
//     throw new Error("Access token was not returned by the server.");
//   }

//   // Keep only the access token in memory.
//   // The refresh token must be set by the backend as an HttpOnly cookie.
//   setAccessToken(data.accessToken);

//   return data;
// }

// // =====================================================
// // REFRESH SESSION
// // =====================================================

// export async function refreshSession(): Promise<boolean> {
//   // All requests that receive 401 at the same time share one refresh call.
//   if (refreshPromise) {
//     return refreshPromise;
//   }

//   refreshPromise = (async () => {
//     try {
//     const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
//   method: "POST",
//   credentials: "include",
//   headers: getRequestHeaders(),
//   cache: "no-store",
// });

//       if (!response.ok) {
//         clearAuth();
//         return false;
//       }

//       const data = (await response.json()) as Partial<AuthResponse>;

//       if (!data.accessToken) {
//         clearAuth();
//         return false;
//       }

//       setAccessToken(data.accessToken);
//       return true;
//     } catch (error) {
//       console.error("[AUTH REFRESH ERROR]", error);
//       clearAuth();
//       return false;
//     }
//   })();

//   try {
//     return await refreshPromise;
//   } finally {
//     refreshPromise = null;
//   }
// }

// // =====================================================
// // LOGOUT
// // =====================================================

// export async function logout(): Promise<void> {
//   try {
//    await fetch(`${API_BASE_URL}/auth/logout`, {
//   method: "POST",
//   credentials: "include",
//   headers: getRequestHeaders(
//     accessToken
//       ? { Authorization: `Bearer ${accessToken}` }
//       : undefined,
//   ),
//   cache: "no-store",
// });
//   } catch (error) {
//     // Local logout must still complete if the network is unavailable.
//     console.error("[AUTH LOGOUT ERROR]", error);
//   } finally {
//     clearAuth();

//     if (typeof window !== "undefined") {
//       window.location.assign("/login");
//     }
//   }
// }

// // =====================================================
// // API REQUEST
// // =====================================================

// const AUTH_ENDPOINTS = ["/auth/login", "/auth/refresh", "/auth/logout"];

// function isAuthEndpoint(path: string) {
//   return AUTH_ENDPOINTS.some(
//     (endpoint) => path === endpoint || path.startsWith(`${endpoint}?`),
//   );
// }

// export async function apiRequest<T>(
//   path: string,
//   options: RequestInit = {},
//   retry = true,
// ): Promise<T> {
//   const headers = getRequestHeaders(options.headers);
//   const requestAccessToken = accessToken;

//   // Attach the current access token automatically.
//   if (requestAccessToken) {
//     headers.set("Authorization", `Bearer ${requestAccessToken}`);
//   } else {
//     headers.delete("Authorization");
//   }

//   // Handle JSON and FormData without setting a JSON content type for FormData.
//   const isFormData =
//     typeof FormData !== "undefined" && options.body instanceof FormData;

//   if (options.body && !isFormData && !headers.has("Content-Type")) {
//     headers.set("Content-Type", "application/json");
//   }

//   const response = await fetch(`${API_BASE_URL}${path}`, {
//     ...options,
//     headers,
//     // Required for the browser to send the HttpOnly refresh-token cookie.
//     credentials: "include",
//   });

//   // ===================================================
//   // AUTOMATIC TOKEN REFRESH + ORIGINAL REQUEST RETRY
//   // ===================================================

//   if (response.status === 401 && retry && !isAuthEndpoint(path)) {
//     // If another request refreshed the token while this request was in flight,
//     // retry with that new token without starting another refresh operation.
//     if (accessToken && accessToken !== requestAccessToken) {
//       return apiRequest<T>(path, options, false);
//     }

//     const refreshed = await refreshSession();

//     if (refreshed) {
//       // Retry the original request once with the newly issued access token.
//       return apiRequest<T>(path, options, false);
//     }

//     // Refresh token is expired/invalid (or refresh failed): end the session.
//     clearAuth();

//     if (
//       typeof window !== "undefined" &&
//       window.location.pathname !== "/login"
//     ) {
//       window.location.assign("/login");
//     }

//     throw new Error("Your session has expired. Please log in again.");
//   }

//   // ===================================================
//   // RESPONSE HANDLING
//   // ===================================================

//   if (!response.ok) {
//     throw new Error(await errorMessage(response));
//   }

//   if (response.status === 204) {
//     return undefined as T;
//   }

//   const contentType = response.headers.get("content-type") ?? "";

//   if (contentType.includes("application/json")) {
//     return (await response.json()) as T;
//   }

//   return (await response.blob()) as T;
// }

// // =====================================================
// // HELPERS
// // =====================================================

// export const jsonBody = (value: unknown) => JSON.stringify(value);











// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_BASE_URL ??
//   "http://192.168.1.163:3010/api";

// const ACCESS_TOKEN_KEY = "blue_horizon_access_token";

// const getRequestHeaders = (
//   additionalHeaders?: HeadersInit,
// ): Headers => {
//   const headers = new Headers(additionalHeaders);
//   headers.set("Accept", "application/json");
//   return headers;
// };

// // =====================================================
// // AUTH STATE
// // ACCESS TOKEN: localStorage
// // REFRESH TOKEN: HttpOnly cookie (backend only)
// // =====================================================

// let accessToken: string | null = null;
// let refreshPromise: Promise<boolean> | null = null;

// export type AuthUser = {
//   id: string;
//   email: string;
//   organizationId: string | null;
//   isDev: boolean;
// };

// export type AuthResponse = {
//   accessToken: string;
//   tokenType: "Bearer";
//   expiresIn: number;
//   user: AuthUser;
// };

// // =====================================================
// // TOKEN MANAGEMENT
// // =====================================================

// function getStoredAccessToken(): string | null {
//   if (typeof window === "undefined") return null;

//   try {
//     return localStorage.getItem(ACCESS_TOKEN_KEY);
//   } catch {
//     return null;
//   }
// }

// export function setAccessToken(token: string | null) {
//   accessToken = token;

//   if (typeof window === "undefined") return;

//   try {
//     if (token) {
//       localStorage.setItem(ACCESS_TOKEN_KEY, token);
//     } else {
//       localStorage.removeItem(ACCESS_TOKEN_KEY);
//     }
//   } catch (error) {
//     console.error("[AUTH] Unable to update access token storage", error);
//   }
// }

// export function getAccessToken(): string | null {
//   if (!accessToken) {
//     accessToken = getStoredAccessToken();
//   }

//   return accessToken;
// }

// export function clearAuth() {
//   accessToken = null;

//   if (typeof window !== "undefined") {
//     try {
//       localStorage.removeItem(ACCESS_TOKEN_KEY);
//     } catch (error) {
//       console.error("[AUTH] Unable to clear access token", error);
//     }
//   }
// }

// // =====================================================
// // ERROR HANDLING
// // =====================================================

// async function errorMessage(response: Response): Promise<string> {
//   try {
//     const payload = await response.json();

//     if (Array.isArray(payload?.message)) {
//       return payload.message.join(", ");
//     }

//     if (typeof payload?.message === "string") {
//       return payload.message;
//     }
//   } catch {
//     // Response is not JSON.
//   }

//   return `Request failed (${response.status})`;
// }

// // =====================================================
// // LOGIN
// // =====================================================

// export async function login(
//   identifier: string,
//   password: string,
// ): Promise<AuthResponse> {
//   const response = await fetch(`${API_BASE_URL}/auth/login`, {
//     method: "POST",
//     credentials: "include",
//     headers: getRequestHeaders({
//       "Content-Type": "application/json",
//     }),
//     body: JSON.stringify({
//       email: identifier,
//       password,
//     }),
//     cache: "no-store",
//   });

//   if (!response.ok) {
//     throw new Error(await errorMessage(response));
//   }

//   const data = (await response.json()) as AuthResponse;

//   if (!data.accessToken) {
//     throw new Error("Access token was not returned by the server.");
//   }

//   // Store access token in localStorage.
//   // Backend independently sets the HttpOnly refresh cookie.
//   setAccessToken(data.accessToken);

//   return data;
// }

// // =====================================================
// // REFRESH SESSION
// // =====================================================

// export async function refreshSession(): Promise<boolean> {
//   if (refreshPromise) {
//     return refreshPromise;
//   }

//   refreshPromise = (async () => {
//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/auth/refresh`,
//         {
//           method: "POST",
//           credentials: "include",
//           headers: getRequestHeaders(),
//           cache: "no-store",
//         },
//       );

//       if (!response.ok) {
//         console.error("[AUTH REFRESH FAILED]", {
//           status: response.status,
//           message: await errorMessage(response),
//         });

//         clearAuth();
//         return false;
//       }

//       const data = (await response.json()) as Partial<AuthResponse>;

//       if (!data.accessToken) {
//         clearAuth();
//         return false;
//       }

//       // Replace old access token with the new one.
//       setAccessToken(data.accessToken);

//       console.log("[AUTH] Access token refreshed successfully.");

//       return true;
//     } catch (error) {
//       console.error("[AUTH REFRESH ERROR]", error);
//       clearAuth();
//       return false;
//     }
//   })();

//   try {
//     return await refreshPromise;
//   } finally {
//     refreshPromise = null;
//   }
// }

// // =====================================================
// // LOGOUT
// // =====================================================

// export async function logout(): Promise<void> {
//   try {
//     await fetch(`${API_BASE_URL}/auth/logout`, {
//       method: "POST",
//       credentials: "include",
//       headers: getRequestHeaders(
//         getAccessToken()
//           ? {
//               Authorization: `Bearer ${getAccessToken()}`,
//             }
//           : undefined,
//       ),
//       cache: "no-store",
//     });
//   } catch (error) {
//     console.error("[AUTH LOGOUT ERROR]", error);
//   } finally {
//     clearAuth();

//     if (typeof window !== "undefined") {
//       window.location.assign("/login");
//     }
//   }
// }

// // =====================================================
// // API REQUEST
// // =====================================================

// const AUTH_ENDPOINTS = [
//   "/auth/login",
//   "/auth/refresh",
//   "/auth/logout",
// ];

// function isAuthEndpoint(path: string) {
//   return AUTH_ENDPOINTS.some(
//     (endpoint) =>
//       path === endpoint || path.startsWith(`${endpoint}?`),
//   );
// }

// export async function apiRequest<T>(
//   path: string,
//   options: RequestInit = {},
//   retry = true,
// ): Promise<T> {
//   const headers = getRequestHeaders(options.headers);

//   const requestAccessToken = getAccessToken();

//   // Automatically attach access token.
//   if (requestAccessToken) {
//     headers.set(
//       "Authorization",
//       `Bearer ${requestAccessToken}`,
//     );
//   } else {
//     headers.delete("Authorization");
//   }

//   const isFormData =
//     typeof FormData !== "undefined" &&
//     options.body instanceof FormData;

//   if (
//     options.body &&
//     !isFormData &&
//     !headers.has("Content-Type")
//   ) {
//     headers.set("Content-Type", "application/json");
//   }

//   const response = await fetch(`${API_BASE_URL}${path}`, {
//     ...options,
//     headers,
//     credentials: "include",
//   });

//   // ===================================================
//   // AUTOMATIC REFRESH + RETRY
//   // ===================================================

//   if (
//     response.status === 401 &&
//     retry &&
//     !isAuthEndpoint(path)
//   ) {
//     const currentAccessToken = getAccessToken();

//     // Another request may already have refreshed the token.
//     if (
//       currentAccessToken &&
//       currentAccessToken !== requestAccessToken
//     ) {
//       return apiRequest<T>(path, options, false);
//     }

//     const refreshed = await refreshSession();

//     if (refreshed) {
//       return apiRequest<T>(path, options, false);
//     }

//     clearAuth();

//     if (
//       typeof window !== "undefined" &&
//       window.location.pathname !== "/login"
//     ) {
//       window.location.assign("/login");
//     }

//     throw new Error(
//       "Your session has expired. Please log in again.",
//     );
//   }

//   // ===================================================
//   // RESPONSE HANDLING
//   // ===================================================

//   if (!response.ok) {
//     throw new Error(await errorMessage(response));
//   }

//   if (response.status === 204) {
//     return undefined as T;
//   }

//   const contentType =
//     response.headers.get("content-type") ?? "";

//   if (contentType.includes("application/json")) {
//     return (await response.json()) as T;
//   }

//   return (await response.blob()) as T;
// }

// // =====================================================
// // HELPERS
// // =====================================================

// export const jsonBody = (value: unknown) =>
//   JSON.stringify(value);




const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://baking-visible-agency.ngrok-free.dev/booking/api";

const ACCESS_TOKEN_KEY = "blue_horizon_access_token";

const getRequestHeaders = (
  additionalHeaders?: HeadersInit,
): Headers => {
  const headers = new Headers(additionalHeaders);
  headers.set("Accept", "application/json");
  return headers;
};

// =====================================================
// AUTH STATE
// ACCESS TOKEN: localStorage
// REFRESH TOKEN: HttpOnly cookie (backend only)
// =====================================================

let accessToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export type AuthUser = {
  id: string;
  email: string;
  organizationId: string | null;
  isDev: boolean;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: AuthUser;
};

// =====================================================
// TOKEN MANAGEMENT
// =====================================================

function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token;

  if (typeof window === "undefined") return;

  try {
    if (token) {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  } catch (error) {
    console.error("[AUTH] Unable to update access token storage", error);
  }
}

export function getAccessToken(): string | null {
  if (!accessToken) {
    accessToken = getStoredAccessToken();
  }

  return accessToken;
}

export function clearAuth() {
  accessToken = null;

  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    } catch (error) {
      console.error("[AUTH] Unable to clear access token", error);
    }
  }
}

// =====================================================
// ERROR HANDLING
// =====================================================

async function errorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json();

    if (Array.isArray(payload?.message)) {
      return payload.message.join(", ");
    }

    if (typeof payload?.message === "string") {
      return payload.message;
    }
  } catch {
    // Response is not JSON.
  }

  return `Request failed (${response.status})`;
}

// =====================================================
// LOGIN
// =====================================================

export async function login(
  identifier: string,
  password: string,
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: getRequestHeaders({
      "Content-Type": "application/json",}),
    body: JSON.stringify({
      email: identifier,
      password,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const data = (await response.json()) as AuthResponse;

  if (!data.accessToken) {
    throw new Error("Access token was not returned by the server.");
  }

  // Store access token in localStorage.
  // Backend independently sets the HttpOnly refresh cookie.
  setAccessToken(data.accessToken);

  return data;
}

// =====================================================
// REFRESH SESSION
// =====================================================

export async function refreshSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
          headers: getRequestHeaders(),
          cache: "no-store",
        },
      );

      if (!response.ok) {
        console.error("[AUTH REFRESH FAILED]", {
          status: response.status,
          message: await errorMessage(response),
        });

        clearAuth();
        return false;
      }

      const data = (await response.json()) as Partial<AuthResponse>;

      if (!data.accessToken) {
        clearAuth();
        return false;
      }

      // Replace old access token with the new one.
      setAccessToken(data.accessToken);

      console.log("[AUTH] Access token refreshed successfully.");

      return true;
    } catch (error) {
      console.error("[AUTH REFRESH ERROR]", error);
      clearAuth();
      return false;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

// =====================================================
// LOGOUT
// =====================================================

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: getRequestHeaders(
        getAccessToken()
          ? {
              Authorization: `Bearer ${getAccessToken()}`,
            }
          : undefined,
      ),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[AUTH LOGOUT ERROR]", error);
  } finally {
    clearAuth();

    if (typeof window !== "undefined") {
      window.location.assign("/login");
    }
  }
}

// =====================================================
// API REQUEST
// =====================================================

const AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
];

function isAuthEndpoint(path: string) {
  return AUTH_ENDPOINTS.some(
    (endpoint) =>
      path === endpoint || path.startsWith(`${endpoint}?`),
  );
}
const inFlightGetRequests = new Map<string, Promise<unknown>>();

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();

  // Mutating requests must never be deduplicated.
  if (method !== "GET") {
    return performApiRequest<T>(path, options, retry);
  }

  const token = getAccessToken() ?? "";
  const requestKey = `${API_BASE_URL}${path}:${token}`;

  const existingRequest = inFlightGetRequests.get(requestKey);
  if (existingRequest) {
    return existingRequest as Promise<T>;
  }

  const request = performApiRequest<T>(path, options, retry);
  inFlightGetRequests.set(requestKey, request);

  try {
    return await request;
  } finally {
    // Do not delete a newer request that may have replaced this entry.
    if (inFlightGetRequests.get(requestKey) === request) {
      inFlightGetRequests.delete(requestKey);
    }
  }
}

async function performApiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = getRequestHeaders(options.headers);

  const requestAccessToken = getAccessToken();

  // Automatically attach access token.
  if (requestAccessToken) {
    headers.set(
      "Authorization",
      `Bearer ${requestAccessToken}`,
    );
  } else {
    headers.delete("Authorization");
  }

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  if (
    options.body &&
    !isFormData &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // ===================================================
  // AUTOMATIC REFRESH + RETRY
  // ===================================================

  if (
    response.status === 401 &&
    retry &&
    !isAuthEndpoint(path)
  ) {
    const currentAccessToken = getAccessToken();

    // Another request may already have refreshed the token.
    if (
      currentAccessToken &&
      currentAccessToken !== requestAccessToken
    ) {
      return performApiRequest<T>(path, options, false);
    }

    const refreshed = await refreshSession();

    if (refreshed) {
      return performApiRequest<T>(path, options, false);
    }

    clearAuth();

    if (
      typeof window !== "undefined" &&
      window.location.pathname !== "/login"
    ) {
      window.location.assign("/login");
    }

    throw new Error(
      "Your session has expired. Please log in again.",
    );
  }

  // ===================================================
  // RESPONSE HANDLING
  // ===================================================

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType =
    response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.blob()) as T;
}

// =====================================================
// HELPERS
// =====================================================

export const jsonBody = (value: unknown) =>
  JSON.stringify(value);


















