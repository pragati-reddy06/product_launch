const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { campaigns, preOrders } = require("../data/store");

const router = express.Router();

// All /api/me/* routes require authentication
router.use(authenticateToken);

// GET /api/me/preorders
router.get("/preorders", (req, res) => {
  const userId = req.user.id;
  const userOrders = preOrders.filter((p) => p.user_id === userId);

  const enriched = userOrders.map((order) => {
    const campaign = campaigns.find((c) => c.id === order.campaign_id);
    return {
      ...order,
      campaign_title: campaign ? campaign.title : "Unknown Campaign",
      campaign_status: campaign ? campaign.status : "unknown",
      campaign_image: campaign ? campaign.image_url : null,
    };
  });

  res.json(enriched);
});

// GET /api/me/campaigns
router.get("/campaigns", (req, res) => {
  const userId = req.user.id;
  const userCampaigns = campaigns.filter((c) => c.creator_id === userId);

  const enriched = userCampaigns.map((c) => {
    const current_preorders = preOrders.filter(
      (p) => p.campaign_id === c.id
    ).length;
    return {
      ...c,
      current_preorders,
    };
  });

  res.json(enriched);
});

module.exports = router;
