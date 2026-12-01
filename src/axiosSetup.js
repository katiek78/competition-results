import axios from "axios";
import { getToken } from "./utils";

let isRedirecting = false; // Flag to prevent multiple redirects

// Pages that don't require auth
const publicPages = ["/login", "/register", "/competitions", "/", "/email-verification", "/password-reset"];

// Setup axios to always use fresh token and handle auth errors globally
export const setupAxiosInterceptors = () => {
  // Request interceptor: attach fresh token to every request
  axios.interceptors.request.use(
    (config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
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
      const isPublicPage = publicPages.some(page => window.location.pathname.includes(page));
      if (error.response?.status === 401 && !isRedirecting && !isPublicPage) {
        // Only redirect once and only on protected pages
        isRedirecting = true;
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );
};
