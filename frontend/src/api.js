// The ONLY place that talks to the backend. Owner: Dev 1. Spec: sections 6 and 15.
// Components import these functions — never axios directly.
import axios from "axios";
import * as mock from "./mock.js";

export const USE_MOCK = true; // set to false when the backend endpoints work

const http = axios.create({ baseURL: "http://localhost:8000/api" });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns a backend error into a readable message: { detail: "..." }
export function errorMessage(err) {
  return err?.response?.data?.detail || err?.message || "Something went wrong";
}

export async function createRequest({ lat, lng, kit_type }) {
  if (USE_MOCK) return mock.createRequest({ lat, lng, kit_type });
  return (await http.post("/requests", { lat, lng, kit_type })).data;
}

export async function getRequest(id) {
  if (USE_MOCK) return mock.getRequest(id);
  return (await http.get(`/requests/${id}`)).data;
}

export async function listRequests() {
  if (USE_MOCK) return mock.listRequests();
  return (await http.get("/requests")).data;
}

export async function cancelRequest(id) {
  if (USE_MOCK) return mock.cancelRequest(id);
  return (await http.patch(`/requests/${id}/cancel`)).data;
}

export async function listDrones() {
  if (USE_MOCK) return mock.listDrones();
  return (await http.get("/drones")).data;
}

export async function register(email, password) {
  if (USE_MOCK) return { id: 1, email };
  return (await http.post("/auth/register", { email, password })).data;
}

export async function login(email, password) {
  const data = USE_MOCK
    ? { access_token: "mock-token", token_type: "bearer" }
    : (await http.post("/auth/login", { email, password })).data;
  localStorage.setItem("token", data.access_token);
  return data;
}

export function logout() {
  localStorage.removeItem("token");
}
