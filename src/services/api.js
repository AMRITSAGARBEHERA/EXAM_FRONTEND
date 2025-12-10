import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000", // backend base URL
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically if logged in
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 🔥 Auto-redirect when token expires
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Optional toast / alert message
      // alert("Session expired. Please login again.");

      // Clear saved token
      localStorage.removeItem("token");

      // Redirect to login
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default API;
