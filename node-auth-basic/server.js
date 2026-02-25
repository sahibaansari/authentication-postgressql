require("dotenv").config();
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const cors = require("cors");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser()); 
app.use(express.json());
const { pool } = require("./config/db");

app.use(cors({ origin: true, credentials: true }));
// Register Route
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10); // secure hash
  
  try {
    await pool.query("INSERT INTO users (email, password) VALUES ($1, $2)", [
      email,
      hashedPassword,
    ]);
    res.send("User registered successfully!");
    console.log("user register succesfully")
  } catch (err) {
    res.status(400).send("Error registering user");
  }
});

// Login Route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const user = userRes.rows[0];

  if (!user) return res.status(400).send("User not found");

  const isMatch = await bcrypt.compare(password, user.password); // check hashed password
  if (!isMatch) return res.status(400).send("Incorrect password");

  // Set cookie after login
  res.cookie("authToken", "dummyTokenForDemo", { httpOnly: true });
  res.send("Logged in successfully!");
});

// Protected Dashboard
app.get("/dashboard", (req, res) => {
  const token = req.cookies.authToken;
  if (!token) return res.status(401).send("Unauthorized! Please login.");
  res.send("Welcome to your dashboard!");
});

app.get("/", (req, res) => {
  res.send(`
    <h1>Welcome to Auth Demo</h1>
    <p>Use /register or /login endpoints via Postman or browser forms.</p>
  `);
});
app.listen(3000, () => console.log("Server running on http://localhost:3000"));

