const express = require("express");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const db = require("../db");

const router = express.Router();

/**
 * Evaluates campaign deadline and executes funding outcome in ONE database transaction.
 * pre-order count >= target -> 'funded' and pre_orders -> 'paid'
 * otherwise -> 'failed' and pre_orders -> 'refunded'
 */
async function checkAndUpdateCampaignStatus(campaignId) {
  const client = await db.pool.connect();
  try {
    // 1. Fetch current campaign details
    const campaignResult = await client.query(
      "SELECT * FROM campaigns WHERE id = $1 FOR UPDATE",
      [campaignId]
    );

    if (campaignResult.rows.length === 0) return;
    const campaign = campaignResult.rows[0];

    // Only evaluate if live and deadline has passed
    const now = new Date();
    const deadline = new Date(campaign.deadline);

    if (campaign.status === "live" && now > deadline) {
      await client.query("BEGIN");

      // Count pre-orders
      const countRes = await client.query(
        "SELECT COUNT(*)::int AS count FROM pre_orders WHERE campaign_id = $1",
        [campaignId]
      );
      const preorderCount = countRes.rows[0].count;

      if (preorderCount >= campaign.target_preorders) {
        // Funded!
        await client.query(
          "UPDATE campaigns SET status = 'funded' WHERE id = $1",
          [campaignId]
        );
        await client.query(
          "UPDATE pre_orders SET status = 'paid' WHERE campaign_id = $1",
          [campaignId]
        );
      } else {
        // Failed
        await client.query(
          "UPDATE campaigns SET status = 'failed' WHERE id = $1",
          [campaignId]
        );
        await client.query(
          "UPDATE pre_orders SET status = 'refunded' WHERE campaign_id = $1",
          [campaignId]
        );
      }

      await client.query("COMMIT");
    }
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error during campaign funding transaction:", err);
  } finally {
    client.release();
  }
}

// GET /api/campaigns (live and funded campaigns, with pre-order counts)
router.get("/", async (req, res) => {
  try {
    // First, check all live campaigns that have passed their deadline
    const expiredLiveRes = await db.query(
      "SELECT id FROM campaigns WHERE status = 'live' AND deadline < CURRENT_DATE"
    );
    for (const row of expiredLiveRes.rows) {
      await checkAndUpdateCampaignStatus(row.id);
    }

    // Now query live and funded campaigns, with counts and creator name
    const queryText = `
      SELECT 
        c.*,
        u.name AS creator_name,
        COUNT(p.id)::int AS current_preorders
      FROM campaigns c
      JOIN users u ON c.creator_id = u.id
      LEFT JOIN pre_orders p ON c.id = p.campaign_id
      WHERE c.status IN ('live', 'funded')
      GROUP BY c.id, u.name
      ORDER BY c.created_at DESC;
    `;
    const { rows } = await db.query(queryText);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching campaigns:", err);
    res.status(500).json({ error: "Failed to fetch campaigns." });
  }
});

// GET /api/campaigns/:id
router.get("/:id", async (req, res) => {
  try {
    const campaignId = parseInt(req.params.id, 10);
    if (isNaN(campaignId)) {
      return res.status(400).json({ error: "Invalid campaign ID." });
    }

    // Evaluate deadline if applicable
    await checkAndUpdateCampaignStatus(campaignId);

    const queryText = `
      SELECT 
        c.*,
        u.name AS creator_name,
        COUNT(p.id)::int AS current_preorders
      FROM campaigns c
      JOIN users u ON c.creator_id = u.id
      LEFT JOIN pre_orders p ON c.id = p.campaign_id
      WHERE c.id = $1
      GROUP BY c.id, u.name;
    `;
    const { rows } = await db.query(queryText, [campaignId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Campaign not found." });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching campaign detail:", err);
    res.status(500).json({ error: "Failed to fetch campaign details." });
  }
});

// POST /api/campaigns (logged-in user, starts as 'pending')
router.post("/", authenticateToken, async (req, res) => {
  try {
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

    const insertText = `
      INSERT INTO campaigns (
        creator_id, title, description, image_url, launch_price, early_bird_price, target_preorders, deadline, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
      RETURNING *;
    `;
    const { rows } = await db.query(insertText, [
      req.user.id,
      title.trim(),
      description.trim(),
      image_url.trim(),
      numLaunchPrice,
      numEarlyBirdPrice,
      numTarget,
      deadline,
    ]);

    res.status(201).json({
      message: "Campaign submitted successfully. Pending admin review.",
      campaign: rows[0],
    });
  } catch (err) {
    console.error("Error creating campaign:", err);
    res.status(500).json({ error: "Failed to create campaign." });
  }
});

// PUT /api/campaigns/:id/approve (admin only, sets status to 'live')
router.put("/:id/approve", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const campaignId = parseInt(req.params.id, 10);

    const checkRes = await db.query("SELECT * FROM campaigns WHERE id = $1", [
      campaignId,
    ]);

    if (checkRes.rows.length === 0) {
      return res.status(404).json({ error: "Campaign not found." });
    }

    const campaign = checkRes.rows[0];
    if (campaign.status !== "pending") {
      return res.status(400).json({
        error: `Campaign cannot be approved because status is '${campaign.status}'.`,
      });
    }

    const updateRes = await db.query(
      "UPDATE campaigns SET status = 'live' WHERE id = $1 RETURNING *",
      [campaignId]
    );

    res.json({
      message: "Campaign approved and is now live!",
      campaign: updateRes.rows[0],
    });
  } catch (err) {
    console.error("Error approving campaign:", err);
    res.status(500).json({ error: "Failed to approve campaign." });
  }
});

// POST /api/campaigns/:id/preorder (logged-in user, live only, not own, not past deadline)
router.post("/:id/preorder", authenticateToken, async (req, res) => {
  try {
    const campaignId = parseInt(req.params.id, 10);

    // Evaluate deadline if applicable
    await checkAndUpdateCampaignStatus(campaignId);

    const { rows } = await db.query(
      "SELECT * FROM campaigns WHERE id = $1",
      [campaignId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Campaign not found." });
    }

    const campaign = rows[0];

    if (campaign.status !== "live") {
      return res.status(400).json({
        error: `Cannot pre-order. Campaign status is '${campaign.status}'.`,
      });
    }

    if (campaign.creator_id === req.user.id) {
      return res.status(400).json({
        error: "You cannot pre-order your own campaign.",
      });
    }

    if (new Date(campaign.deadline) < new Date()) {
      return res.status(400).json({
        error: "Campaign deadline has passed.",
      });
    }

    // Try inserting pre-order (unique constraint will reject duplicates)
    try {
      const insertRes = await db.query(
        `INSERT INTO pre_orders (campaign_id, user_id, amount, status)
         VALUES ($1, $2, $3, 'reserved')
         RETURNING *;`,
        [campaign.id, req.user.id, campaign.early_bird_price]
      );

      // Fetch updated pre-order count
      const countRes = await db.query(
        "SELECT COUNT(*)::int AS count FROM pre_orders WHERE campaign_id = $1",
        [campaignId]
      );

      res.status(201).json({
        message: "Pre-order placed successfully!",
        pre_order: insertRes.rows[0],
        current_preorders: countRes.rows[0].count,
      });
    } catch (insertErr) {
      // Postgres error code 23505 = unique_violation
      if (insertErr.code === "23505") {
        return res.status(400).json({
          error: "You have already pre-ordered this campaign.",
        });
      }
      throw insertErr;
    }
  } catch (err) {
    console.error("Error processing pre-order:", err);
    res.status(500).json({ error: "Failed to process pre-order." });
  }
});

module.exports = router;
