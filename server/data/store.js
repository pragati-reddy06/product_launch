// In-memory data store — replaces the database until Module 4.
// When the server restarts, all data resets. That's expected for now.

// We pre-seed one admin user so we can test the /approve route.
// The password "admin123" is hashed with bcrypt (10 salt rounds).
// We'll generate this hash at server startup in index.js.
let users = [];

let campaigns = [];

let preOrders = [];

// Auto-incrementing IDs (like a database sequence)
let nextUserId = 1;
let nextCampaignId = 1;
let nextPreOrderId = 1;

module.exports = {
  users,
  campaigns,
  preOrders,
  getNextUserId: () => nextUserId++,
  getNextCampaignId: () => nextCampaignId++,
  getNextPreOrderId: () => nextPreOrderId++,
};
