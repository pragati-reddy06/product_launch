// Central API service for all HTTP requests to Express backend.
// Uses VITE_API_URL environment variable (never hardcoded localhost).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Helper to make fetch requests with JSON parsing and error handling
async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }

  return data;
}

export const api = {
  // Auth
  signup: (userData) =>
    request("/api/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    request("/api/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  // Campaigns
  getCampaigns: () => request("/api/campaigns"),

  getCampaignById: (id) => request(`/api/campaigns/${id}`),

  createCampaign: (campaignData) =>
    request("/api/campaigns", {
      method: "POST",
      body: JSON.stringify(campaignData),
    }),

  approveCampaign: (id) =>
    request(`/api/campaigns/${id}/approve`, {
      method: "PUT",
    }),

  preorderCampaign: (id) =>
    request(`/api/campaigns/${id}/preorder`, {
      method: "POST",
    }),

  // User Dashboard
  getMyPreorders: () => request("/api/me/preorders"),

  getMyCampaigns: () => request("/api/me/campaigns"),
};
