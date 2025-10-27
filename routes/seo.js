const express = require("express");
const router = express.Router();
const seoService = require("../services/seoService");

// Analyze content for SEO
router.post("/analyze", async (req, res) => {
  try {
    const { text, targetKeywords } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Text is required",
      });
    }

    const result = await seoService.analyzeSEO(text, targetKeywords || []);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in SEO route:", error);
    res.status(500).json({
      success: false,
      error: "Failed to analyze SEO",
      message: error.message,
    });
  }
});

module.exports = router;
