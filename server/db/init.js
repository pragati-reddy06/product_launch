const { pool, query } = require("./index");
const bcrypt = require("bcrypt");

async function initDB() {
  console.log("Connecting to PostgreSQL to run schema migrations...");

  try {
    // 1. Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✓ Table 'users' verified/created.");

    // 2. Create campaigns table
    await query(`
      CREATE TABLE IF NOT EXISTS campaigns (
        id SERIAL PRIMARY KEY,
        creator_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        launch_price NUMERIC(10, 2) NOT NULL,
        early_bird_price NUMERIC(10, 2) NOT NULL,
        target_preorders INTEGER NOT NULL,
        deadline DATE NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        commission_rate NUMERIC(5, 2) DEFAULT 5.00,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✓ Table 'campaigns' verified/created.");

    // 3. Create pre_orders table with UNIQUE(campaign_id, user_id)
    await query(`
      CREATE TABLE IF NOT EXISTS pre_orders (
        id SERIAL PRIMARY KEY,
        campaign_id INTEGER NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount NUMERIC(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'reserved',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_user_campaign_preorder UNIQUE (campaign_id, user_id)
      );
    `);
    console.log("✓ Table 'pre_orders' verified/created.");

    // 4. Seed initial Admin & Sample Creator/Campaign if users table is empty
    const { rows: existingUsers } = await query("SELECT id FROM users LIMIT 1");
    if (existingUsers.length === 0) {
      console.log("Seeding initial data...");

      // Seed Admin
      const adminPasswordHash = await bcrypt.hash("admin123", 10);
      await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)`,
        ["Admin User", "admin@preorderindia.com", adminPasswordHash, "admin"]
      );

      // Seed Creator
      const creatorPasswordHash = await bcrypt.hash("creator123", 10);
      const { rows: creatorRows } = await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        ["Aarav Sharma", "aarav@example.com", creatorPasswordHash, "user"]
      );
      const creatorId = creatorRows[0].id;

      // Seed Sample Live Campaign
      await query(
        `INSERT INTO campaigns (
          creator_id, title, description, image_url, launch_price, early_bird_price, target_preorders, deadline, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          creatorId,
          "SmartBottle – Temperature Tracking Water Bottle",
          "A smart water bottle that tracks water temperature and reminds you to stay hydrated throughout the day.",
          "https://picsum.photos/seed/smartbottle/600/400",
          1999.0,
          1299.0,
          50,
          "2027-02-15",
          "live",
        ]
      );
      console.log("✓ Seeded admin (admin@preorderindia.com / admin123) and sample campaign.");
    } else {
      console.log("Database already has records, skipping seeder.");
    }

    console.log("🎉 Database initialization completed successfully!");
  } catch (err) {
    console.error("Database initialization failed:", err);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  initDB();
}

module.exports = initDB;
