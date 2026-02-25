const { Pool } = require("pg");

// PostgreSQL connection
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "PracticeDB",
  password: "Root@123",
  port: 5432,
});

// Check connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Error connecting to database", err.stack);
  } else {
    console.log("✅ Connected to PostgreSQL Database");
    release();
  }
});

// Reusable query function
const query = (text, params) => {
  return pool.query(text, params);
};

module.exports = {
  pool,
  query,
};
