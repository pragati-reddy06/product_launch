const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const campaignRoutes = require("./routes/campaigns");
const meRoutes = require("./routes/me");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "PreOrder India API is running with PostgreSQL 🚀" });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/me", meRoutes);

module.exports = app;
