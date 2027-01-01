import axios from "axios";

const api = axios.create({
  baseURL: "https://last-minute-saver-btkj.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("athena_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Minutes ahead of UTC, so the server can work out the user's own date and time
    config.headers["X-UTC-Offset"] = -new Date().getTimezoneOffset();

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API responses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log("========== API ERROR ==========");
    console.log("Status:", error.response?.status);
    console.log("Response:", error.response?.data);
    console.log("===============================");

    if (error.response?.status === 401) {
      localStorage.removeItem("athena_token");
      localStorage.removeItem("athena_user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
