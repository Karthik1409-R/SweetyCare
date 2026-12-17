import { api } from "./api.js";

function buildListParams(filters = {}) {
  const normalized = typeof filters === "string" ? { period: filters } : filters || {};
  const params = {
    period: normalized.period || "all",
  };

  if (normalized.date) {
    params.date = normalized.date;
  }

  if (normalized.month !== undefined && normalized.year !== undefined) {
    params.month = normalized.month;
    params.year = normalized.year;
  }

  if (normalized.time_slot && normalized.time_slot !== "all") {
    params.time_slot = normalized.time_slot;
  }

  if (normalized.page !== undefined) {
    params.page = normalized.page;
  }

  if (normalized.limit !== undefined) {
    params.limit = normalized.limit;
  }

  return params;
}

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

  async list(filters = "all") {
    const normalized = typeof filters === "string" ? { period: filters } : filters || {};
    const params = buildListParams({
      limit: 200,
      ...normalized,
    });
    const response = await api.get("/readings", { params });
    return response.data.readings;
  },

  async listPaginated(filters = {}) {
    const params = buildListParams({
      page: 1,
      limit: 8,
      ...filters,
    });
    const response = await api.get("/readings", { params });
    return {
      readings: response.data.readings,
      totalRecords: response.data.totalRecords,
      totalPages: response.data.totalPages,
      currentPage: response.data.currentPage,
    };
  },

  async getById(id) {
    const response = await api.get(`/readings/${id}`);
    return response.data.reading;
  },

  async recent(limit = 5) {
    const response = await api.get("/readings/recent", { params: { limit } });
    return response.data.readings;
  },

  async create(reading) {
    const response = await api.post("/readings", reading);
    return response.data;
  },

  async update(id, reading) {
    const response = await api.put(`/readings/${id}`, reading);
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/readings/${id}`);
    return response.data;
  },
};
