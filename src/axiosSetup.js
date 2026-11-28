import axios from "axios";
import { getToken } from "./utils";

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
      if (error.response?.status === 401) {
        // Session expired - redirect to login
        alert("Your session has expired. Please log in again.");
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );
};
