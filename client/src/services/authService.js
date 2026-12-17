import { api } from "./api.js";

export const authService = {
  async signup(details) {
    const response = await api.post("/auth/signup", details);
    return response.data;
  },

  async signin(credentials) {
    const response = await api.post("/auth/signin", credentials);
    return response.data;
  },

  async getSession() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  async updateProfile(profile) {
    const response = await api.put("/auth/profile", profile);
    return response.data;
  },

  async changePassword(passwords) {
    const response = await api.put("/auth/password", passwords);
    return response.data;
  },

  async logout() {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};
