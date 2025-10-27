const express = require("express");
const router = express.Router();
const detectorService = require("../services/detectorService");

// Detect if content is AI-generated
router.post("/analyze", async (req, res) => {
  try {
    const { text } = req.body;
    const customApiKey = req.headers["x-custom-api-key"];

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Text is required",
      });
    }

    const result = await detectorService.analyzeText(text, customApiKey);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in detector route:", error);
    res.status(500).json({
      success: false,
      error: "Failed to analyze text",
      message: error.message,
    });
  }
});

// Test ZeroGPT API connection
router.get("/test-zerogpt", async (req, res) => {
  try {
    const testText =
      "This is a test message to check if ZeroGPT API is working correctly.";
    const result = await detectorService.detectWithZeroGPT(testText);

    res.json({
      success: true,
      message: "ZeroGPT API test completed",
      result: result,
    });
  } catch (error) {
    console.error("ZeroGPT test error:", error);
    res.status(500).json({
      success: false,
      error: "ZeroGPT API test failed",
      message: error.message,
    });
  }
});

// Test Gemini API connection
router.get("/test-gemini", async (req, res) => {
  try {
    const testText =
      "This is a test message to check if Gemini API is working correctly.";
    const result = await detectorService.detectWithGemini(testText);

    res.json({
      success: true,
      message: "Gemini API test completed",
      result: result,
    });
  } catch (error) {
    console.error("Gemini test error:", error);
    res.status(500).json({
      success: false,
      error: "Gemini API test failed",
      message: error.message,
    });
  }
});

module.exports = router;
