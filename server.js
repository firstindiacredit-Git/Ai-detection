const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables
dotenv.config({ path: "./config.env" });

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// Serve static files
app.use(express.static("public"));

// Import routes
const detectorRoutes = require("./routes/detector");
const humanizerRoutes = require("./routes/humanizer");
const seoRoutes = require("./routes/seo");
const keywordRoutes = require("./routes/keyword");
const cookieRoutes = require("./routes/cookieUpdate");
const { router: captchaRoutes } = require("./routes/captcha");

// Use routes
app.use("/api/detector", detectorRoutes);
app.use("/api/humanizer", humanizerRoutes);
app.use("/api/seo", seoRoutes);
app.use("/api/captcha", captchaRoutes);
app.use("/api/keyword", keywordRoutes);
app.use(cookieRoutes); // Cookie management routes

// Root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: "Something went wrong!",
    message: err.message,
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
