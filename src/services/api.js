import axios from "axios";

const API_URL = "http://localhost:3000";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token.replace("Bearer ", "")}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("name");
      window.location.reload(); // Or dispatch logout action
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) =>
    api.post("/api/auth/login", { email, password }),

  register: (name, email, password) =>
    api.post("/api/users", { name, email, password }),
};

export const messagesAPI = {
  getAll: () => api.get("/messages"),

  send: (text) => api.post("/messages", { text }),

  // Optional: if you need to fetch specific message
  getById: (id) => api.get(`/messages/${id}`),
};

export const usersAPI = {
  getOnlineCount: () => api.get("/users/online/count"),
  getProfile: () => api.get("/users/profile"),
};

export default api;