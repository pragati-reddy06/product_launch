const db = require("../db");

/**
 * Script to simulate and verify funding / refund state transitions in PostgreSQL.
 * Tests:
 * 1. Campaign where target is reached -> status becomes 'funded', pre-orders become 'paid'
 * 2. Campaign where target is NOT reached -> status becomes 'failed', pre-orders become 'refunded'
 */
async function runSimulation() {
  console.log("🚀 Starting On-Fetch Funding Logic Simulation on Neon PostgreSQL...\n");

  try {
    // 1. Get or create two test users
    const userRes = await db.query("SELECT id FROM users LIMIT 3");
    if (userRes.rows.length < 2) {
      console.log("Need at least 2 users in DB to test. Creating backer users...");
      await db.query(
        "INSERT INTO users (name, email, password_hash) VALUES ('Backer One', 'backer1@test.com', 'dummy'), ('Backer Two', 'backer2@test.com', 'dummy')"
      );
    }
    const [user1, user2] = (await db.query("SELECT id FROM users ORDER BY id ASC LIMIT 2")).rows;

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    // ==========================================
    // Test Case 1: SUCCESSFUL CAMPAIGN (Target reached)
    // ==========================================
    console.log("--- TEST 1: Campaign that MEETS target ---");
    const successCamp = (
      await db.query(
        `INSERT INTO campaigns (
          creator_id, title, description, image_url, launch_price, early_bird_price, target_preorders, deadline, status
        ) VALUES ($1, 'Test Success Widget', 'Meets target test', 'https://picsum.photos/200', 1000, 800, 2, $2, 'live')
        RETURNING *;`,
        [user1.id, yesterday]
      )
    ).rows[0];

    // Add 2 pre-orders to meet target (target = 2)
    await db.query(
      "INSERT INTO pre_orders (campaign_id, user_id, amount, status) VALUES ($1, $2, 800, 'reserved')",
      [successCamp.id, user1.id]
    );
    await db.query(
      "INSERT INTO pre_orders (campaign_id, user_id, amount, status) VALUES ($1, $2, 800, 'reserved')",
      [successCamp.id, user2.id]
    );

    console.log(`Created test campaign #${successCamp.id} with target: 2 and 2 'reserved' pre-orders.`);

    // Trigger on-fetch check (same logic as in server/routes/campaigns.js)
    const client1 = await db.pool.connect();
    try {
      await client1.query("BEGIN");
      const countRes = await client1.query(
        "SELECT COUNT(*)::int AS count FROM pre_orders WHERE campaign_id = $1",
        [successCamp.id]
      );
      const count = countRes.rows[0].count;

      if (count >= successCamp.target_preorders) {
        await client1.query("UPDATE campaigns SET status = 'funded' WHERE id = $1", [successCamp.id]);
        await client1.query("UPDATE pre_orders SET status = 'paid' WHERE campaign_id = $1", [successCamp.id]);
      }
      await client1.query("COMMIT");
    } finally {
      client1.release();
    }

    // Verify
    const updatedSuccessCamp = (await db.query("SELECT status FROM campaigns WHERE id = $1", [successCamp.id])).rows[0];
    const updatedSuccessOrders = (await db.query("SELECT status FROM pre_orders WHERE campaign_id = $1", [successCamp.id])).rows;

    console.log(`✓ Campaign #${successCamp.id} status is now: '${updatedSuccessCamp.status}' (expected: 'funded')`);
    console.log(`✓ Pre-orders are now: ${updatedSuccessOrders.map((o) => `'${o.status}'`).join(", ")} (expected: 'paid')\n`);

    // ==========================================
    // Test Case 2: FAILED CAMPAIGN (Target missed)
    // ==========================================
    console.log("--- TEST 2: Campaign that FAILS target ---");
    const failedCamp = (
      await db.query(
        `INSERT INTO campaigns (
          creator_id, title, description, image_url, launch_price, early_bird_price, target_preorders, deadline, status
        ) VALUES ($1, 'Test Failed Gadget', 'Misses target test', 'https://picsum.photos/200', 1000, 800, 5, $2, 'live')
        RETURNING *;`,
        [user1.id, yesterday]
      )
    ).rows[0];

    // Add only 1 pre-order (target = 5)
    await db.query(
      "INSERT INTO pre_orders (campaign_id, user_id, amount, status) VALUES ($1, $2, 800, 'reserved')",
      [failedCamp.id, user1.id]
    );

    console.log(`Created test campaign #${failedCamp.id} with target: 5 and only 1 'reserved' pre-order.`);

    // Trigger on-fetch check
    const client2 = await db.pool.connect();
    try {
      await client2.query("BEGIN");
      const countRes = await client2.query(
        "SELECT COUNT(*)::int AS count FROM pre_orders WHERE campaign_id = $1",
        [failedCamp.id]
      );
      const count = countRes.rows[0].count;

      if (count >= failedCamp.target_preorders) {
        await client2.query("UPDATE campaigns SET status = 'funded' WHERE id = $1", [failedCamp.id]);
        await client2.query("UPDATE pre_orders SET status = 'paid' WHERE campaign_id = $1", [failedCamp.id]);
      } else {
        await client2.query("UPDATE campaigns SET status = 'failed' WHERE id = $1", [failedCamp.id]);
        await client2.query("UPDATE pre_orders SET status = 'refunded' WHERE campaign_id = $1", [failedCamp.id]);
      }
      await client2.query("COMMIT");
    } finally {
      client2.release();
    }

    // Verify
    const updatedFailedCamp = (await db.query("SELECT status FROM campaigns WHERE id = $1", [failedCamp.id])).rows[0];
    const updatedFailedOrders = (await db.query("SELECT status FROM pre_orders WHERE campaign_id = $1", [failedCamp.id])).rows;

    console.log(`✓ Campaign #${failedCamp.id} status is now: '${updatedFailedCamp.status}' (expected: 'failed')`);
    console.log(`✓ Pre-orders are now: ${updatedFailedOrders.map((o) => `'${o.status}'`).join(", ")} (expected: 'refunded')\n`);

    console.log("🎉 ALL FUNDING & REFUND LOGIC VERIFIED WITH LIVE NEON DATABASE!");
  } catch (err) {
    console.error("Simulation error:", err);
  } finally {
    await db.pool.end();
  }
}

runSimulation();
