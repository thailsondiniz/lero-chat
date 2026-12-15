import axios from "axios";
import { API_URL } from "../config";
import { loadSession } from "./session";

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = loadSession()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export const authAPI = {
  login: (email, password, status) => api.post("/api/auth/login", { email, password, status }),
  guest: (name, status) => api.post("/api/auth/guest", { name, status }),
  register: (name, email, password) => api.post("/api/users", { name, email, password }),
};

export const messagesAPI = {
  getPublic: () => api.get("/messages"),
  getDirect: (userId) => api.get(`/api/dm/${userId}`),
};

export const groupsAPI = {
  list: () => api.get("/api/groups"),
  create: (name, memberIds) => api.post("/api/groups", { name, memberIds }),
  addMembers: (groupId, memberIds) => api.post(`/api/groups/${groupId}/members`, { memberIds }),
  removeMember: (groupId, userId) => api.delete(`/api/groups/${groupId}/members/${userId}`),
  getMessages: (groupId) => api.get(`/api/groups/${groupId}/messages`),
  markRead: (groupId) => api.patch(`/api/groups/${groupId}/read`),
};

export const friendsAPI = {
  list: () => api.get("/api/friends"),
  request: (userId) => api.post(`/api/friends/${userId}`),
  accept: (userId) => api.patch(`/api/friends/${userId}/accept`),
  remove: (userId) => api.delete(`/api/friends/${userId}`),
  markRead: (userId) => api.patch(`/api/dm/${userId}/read`),
};
