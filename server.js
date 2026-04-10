require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const tasksRouter = require("./src/routes/tasks");

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "";

if (!MONGO_URI) {
  // Keep message simple for local setup clarity
  console.error("Missing MONGO_URI. Set it in a .env file.");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

app.use(express.json());

// API routes
app.use("/tasks", tasksRouter);

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// Fallback to index.html for any unknown route (simple SPA behavior)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
