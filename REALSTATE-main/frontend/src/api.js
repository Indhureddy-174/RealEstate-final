import axios from "axios";

// For Netlify, use empty string to use relative URLs (will be handled by redirects)
// For local development, use VITE_API_URL or fallback to localhost
const getApiUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // If running on Netlify (production), use relative URLs
  if (import.meta.env.PROD) {
    return ""; // Relative URLs work with Netlify redirects
  }
  // Local development fallback
  return "http://localhost:5000";
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL ? `${API_URL}/api` : "/api",
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
