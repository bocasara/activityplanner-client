const API = "http://localhost:5159/api";

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  // Global session-expiry handling.
  // If we actually sent a token but the server still says 401, that token is
  // invalid or expired. Clear it and bounce the user to the login page so they
  // re-authenticate, instead of every page showing confusing errors.
  // We only do this when a token WAS attached, so a 401 from a call that had no
  // token (and the login flow, which uses raw fetch) never triggers a redirect.
  if (res.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    // Guard against redirect loops if we're somehow already on /login.
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }

  return res;
}
