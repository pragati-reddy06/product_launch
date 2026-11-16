const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();

const { users, campaigns, getNextUserId, getNextCampaignId } = require("./data/store");

const authRoutes = require("./routes/auth");
const campaignRoutes = require("./routes/campaigns");
const meRoutes = require("./routes/me");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Seed an initial Admin user and Sample Campaign for testing
async function seedInitialData() {
  if (users.length === 0) {
    const adminPasswordHash = await bcrypt.hash("admin123", 10);
    users.push({
      id: getNextUserId(),
      name: "Admin User",
      email: "admin@preorderindia.com",
      password_hash: adminPasswordHash,
      role: "admin",
      created_at: new Date().toISOString(),
    });

    const creatorPasswordHash = await bcrypt.hash("creator123", 10);
    const creatorUser = {
      id: getNextUserId(),
      name: "Aarav Sharma",
      email: "aarav@example.com",
      password_hash: creatorPasswordHash,
      role: "user",
      created_at: new Date().toISOString(),
    };
    users.push(creatorUser);

    campaigns.push({
      id: getNextCampaignId(),
      creator_id: creatorUser.id,
      title: "SmartBottle – Temperature Tracking Water Bottle",
      description: "A smart water bottle that tracks water temperature and reminds you to stay hydrated.",
      image_url: "https://picsum.photos/seed/smartbottle/600/400",
      launch_price: 1999,
      early_bird_price: 1299,
      target_preorders: 50,
      deadline: "2027-02-15",
      status: "live",
      created_at: new Date().toISOString(),
    });

    console.log("🌱 Seeded initial admin (admin@preorderindia.com : admin123) and sample campaign.");
  }
}

seedInitialData();

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "PreOrder India API is running 🚀" });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/me", meRoutes);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
