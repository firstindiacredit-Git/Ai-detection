const express = require("express");
const router = express.Router();
const humanizerService = require("../services/humanizerService");

// Humanize AI-generated content
router.post("/humanize", async (req, res) => {
  try {
    const { text, tone, grammarStyle } = req.body;
    const customApiKey = req.headers["x-custom-api-key"];

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Text is required",
      });
    }

    const result = await humanizerService.humanizeText(
      text,
      tone || "professional",
      customApiKey,
      grammarStyle || "grammatical"
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in humanizer route:", error);
    res.status(500).json({
      success: false,
      error: "Failed to humanize text",
      message: error.message,
    });
  }
});

module.exports = router;
