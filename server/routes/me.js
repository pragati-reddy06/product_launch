const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const db = require("../db");

const router = express.Router();

// All /api/me/* routes require authentication
router.use(authenticateToken);

// GET /api/me/preorders
router.get("/preorders", async (req, res) => {
  try {
    const userId = req.user.id;
    const queryText = `
      SELECT 
        p.*,
        c.title AS campaign_title,
        c.status AS campaign_status,
        c.image_url AS campaign_image
      FROM pre_orders p
      JOIN campaigns c ON p.campaign_id = c.id
      WHERE p.user_id = $1
      ORDER BY p.created_at DESC;
    `;
    const { rows } = await db.query(queryText, [userId]);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching my pre-orders:", err);
    res.status(500).json({ error: "Failed to fetch pre-orders." });
  }
});

// GET /api/me/campaigns
router.get("/campaigns", async (req, res) => {
  try {
    const userId = req.user.id;
    const queryText = `
      SELECT 
        c.*,
        COUNT(p.id)::int AS current_preorders
      FROM campaigns c
      LEFT JOIN pre_orders p ON c.id = p.campaign_id
      WHERE c.creator_id = $1
      GROUP BY c.id
      ORDER BY c.created_at DESC;
    `;
    const { rows } = await db.query(queryText, [userId]);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching my campaigns:", err);
    res.status(500).json({ error: "Failed to fetch created campaigns." });
  }
});

module.exports = router;
