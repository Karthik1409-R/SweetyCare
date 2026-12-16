import { api } from "./api.js";

export const readingsService = {
  async getSummary(period = "month") {
    const response = await api.get("/readings/summary", { params: { period } });
    return response.data.summary;
  },

  async getReport(type, date) {
    const response = await api.get("/readings/report", {
      params: { type, date },
    });
    return response.data.report;
  },

  async list(period = "all") {
    const response = await api.get("/readings", { params: { period } });
    return response.data.readings;
  },

  async recent(limit = 5) {
    const response = await api.get("/readings/recent", { params: { limit } });
    return response.data.readings;
  },

  async create(reading) {
    const response = await api.post("/readings", reading);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/readings/${id}`);
    return response.data;
  },
};
