// In production the API is routed through the same CloudFront hostname.
// An explicitly empty VITE_API_URL means same-origin requests; when the
// variable is absent, keep the convenient local Flask default.
const localHost = window.location.hostname || "localhost";
export const API = import.meta.env.VITE_API_URL ?? `http://${localHost}:5000`;
