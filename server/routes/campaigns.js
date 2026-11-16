const express = require("express");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const {
  campaigns,
  preOrders,
  users,
  getNextCampaignId,
  getNextPreOrderId,
} = require("../data/store");

const router = express.Router();

/**
 * Helper function to check and evaluate campaign deadline if status is 'live'.
 * On-fetch evaluation rule:
 * If deadline has passed:
 *   - pre_order count >= target -> 'funded' and pre_orders -> 'paid'
 *   - otherwise -> 'failed' and pre_orders -> 'refunded'
 */
function checkAndUpdateCampaignStatus(campaign) {
  if (campaign.status === "live") {
    const now = new Date();
    const deadlineDate = new Date(campaign.deadline);

    if (now > deadlineDate) {
      // Calculate current pre-orders count
      const count = preOrders.filter(
        (p) => p.campaign_id === campaign.id
      ).length;

      if (count >= campaign.target_preorders) {
        campaign.status = "funded";
        // Update all related pre_orders to 'paid'
        preOrders.forEach((p) => {
          if (p.campaign_id === campaign.id) {
            p.status = "paid";
          }
        });
      } else {
        campaign.status = "failed";
        // Update all related pre_orders to 'refunded'
        preOrders.forEach((p) => {
          if (p.campaign_id === campaign.id) {
            p.status = "refunded";
          }
        });
      }
    }
  }
}

// GET /api/campaigns (returns live and funded campaigns, with pre-order counts and creator name)
router.get("/", (req, res) => {
  // First evaluate deadlines
  campaigns.forEach(checkAndUpdateCampaignStatus);

  // Filter only live and funded campaigns
  const visible = campaigns.filter(
    (c) => c.status === "live" || c.status === "funded"
  );

  // Attach dynamic pre-order counts and creator name
  const result = visible.map((c) => {
    const current_preorders = preOrders.filter(
      (p) => p.campaign_id === c.id
    ).length;
    const creator = users.find((u) => u.id === c.creator_id);

    return {
      ...c,
      current_preorders,
      creator_name: creator ? creator.name : "Unknown Creator",
    };
  });

  res.json(result);
});

// GET /api/campaigns/:id
router.get("/:id", (req, res) => {
  const campaignId = parseInt(req.params.id, 10);
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return res.status(404).json({ error: "Campaign not found." });
  }

  // Check deadline update
  checkAndUpdateCampaignStatus(campaign);

  const current_preorders = preOrders.filter(
    (p) => p.campaign_id === campaign.id
  ).length;
  const creator = users.find((u) => u.id === campaign.creator_id);

  res.json({
    ...campaign,
    current_preorders,
    creator_name: creator ? creator.name : "Unknown Creator",
  });
});

// POST /api/campaigns (logged-in user, starts as 'pending')
router.post("/", authenticateToken, (req, res) => {
  const {
    title,
    description,
    image_url,
    launch_price,
    early_bird_price,
    target_preorders,
    deadline,
  } = req.body;

  if (
    !title ||
    !description ||
    !image_url ||
    !launch_price ||
    !early_bird_price ||
    !target_preorders ||
    !deadline
  ) {
    return res.status(400).json({ error: "All campaign fields are required." });
  }

  const numLaunchPrice = parseFloat(launch_price);
  const numEarlyBirdPrice = parseFloat(early_bird_price);
  const numTarget = parseInt(target_preorders, 10);

  if (numEarlyBirdPrice >= numLaunchPrice) {
    return res.status(400).json({
      error: "Early-bird price must be lower than launch price.",
    });
  }

  if (new Date(deadline) <= new Date()) {
    return res.status(400).json({ error: "Deadline must be in the future." });
  }

  const newCampaign = {
    id: getNextCampaignId(),
    creator_id: req.user.id,
    title: title.trim(),
    description: description.trim(),
    image_url: image_url.trim(),
    launch_price: numLaunchPrice,
    early_bird_price: numEarlyBirdPrice,
    target_preorders: numTarget,
    deadline: new Date(deadline).toISOString().split("T")[0],
    status: "pending", // Always pending initially, awaits admin approval
    created_at: new Date().toISOString(),
  };

  campaigns.push(newCampaign);

  res.status(201).json({
    message: "Campaign submitted successfully. Pending admin review.",
    campaign: newCampaign,
  });
});

// PUT /api/campaigns/:id/approve (admin only, sets status to 'live')
router.put("/:id/approve", authenticateToken, requireAdmin, (req, res) => {
  const campaignId = parseInt(req.params.id, 10);
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return res.status(404).json({ error: "Campaign not found." });
  }

  if (campaign.status !== "pending") {
    return res.status(400).json({
      error: `Campaign cannot be approved because status is '${campaign.status}'.`,
    });
  }

  campaign.status = "live";

  res.json({
    message: "Campaign approved and is now live!",
    campaign,
  });
});

// POST /api/campaigns/:id/preorder (logged-in user, live only, not own campaign, not past deadline)
router.post("/:id/preorder", authenticateToken, (req, res) => {
  const campaignId = parseInt(req.params.id, 10);
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return res.status(404).json({ error: "Campaign not found." });
  }

  // First check if deadline has passed
  checkAndUpdateCampaignStatus(campaign);

  if (campaign.status !== "live") {
    return res.status(400).json({
      error: `Cannot pre-order. Campaign status is '${campaign.status}'.`,
    });
  }

  // Prevent creator from pre-ordering their own campaign
  if (campaign.creator_id === req.user.id) {
    return res.status(400).json({
      error: "You cannot pre-order your own campaign.",
    });
  }

  // Prevent multiple pre-orders by the same user
  const existingOrder = preOrders.find(
    (p) => p.campaign_id === campaignId && p.user_id === req.user.id
  );
  if (existingOrder) {
    return res.status(400).json({
      error: "You have already pre-ordered this campaign.",
    });
  }

  const newPreOrder = {
    id: getNextPreOrderId(),
    campaign_id: campaign.id,
    user_id: req.user.id,
    amount: campaign.early_bird_price,
    status: "reserved",
    created_at: new Date().toISOString(),
  };

  preOrders.push(newPreOrder);

  // Return new pre-order details and updated count
  const updatedCount = preOrders.filter(
    (p) => p.campaign_id === campaign.id
  ).length;

  res.status(201).json({
    message: "Pre-order placed successfully!",
    pre_order: newPreOrder,
    current_preorders: updatedCount,
  });
});

module.exports = router;
