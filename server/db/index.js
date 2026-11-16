const { Pool } = require("pg");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

// Create a PostgreSQL connection pool.
// Neon requires SSL connections.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

// Helper function to run parameterized queries
// Always use $1, $2 placeholders — NEVER concatenate user input!
module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
