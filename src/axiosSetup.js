import axios from "axios";
import { getToken } from "./utils";

let isRedirecting = false; // Flag to prevent multiple redirects

// Pages that don't require auth ("/" must match exactly, not as a substring)
const publicPages = ["/login", "/register", "/competitions", "/competition_results", "/email-verification", "/password-reset"];
const isPublicPath = () => {
  const path = window.location.pathname;
  return path === "/" || publicPages.some((page) => path.startsWith(page));
};

// Setup axios to always use fresh token and handle auth errors globally
export const setupAxiosInterceptors = () => {
  // Request interceptor: attach fresh token to every request (except for public endpoints)
  axios.interceptors.request.use(
    (config) => {
      // Skip auth for public pages
      const isPublicPage = isPublicPath();
      
      if (!isPublicPage) {
        const token = getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor: handle 401 auth errors
  axios.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      const isPublicPage = isPublicPath();
      if (error.response?.status === 401 && !isRedirecting && !isPublicPage) {
        // Only redirect once and only on protected pages
        isRedirecting = true;
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );
};
