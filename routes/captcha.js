const express = require("express");
const axios = require("axios");
const router = express.Router();
const crypto = require("crypto");
const dotenv = require("dotenv");

dotenv.config({ path: "./config.env" });

// Store active tokens in memory (in production, use Redis or database)
const activeTokens = new Map();
const TOKEN_EXPIRY = 3600000; // 1 hour

// Cloudflare Turnstile configuration
// Use test key for development, replace with real key for production
const TURNSTILE_SECRET_KEY =
  process.env.TURNSTILE_SECRET_KEY || "1x0000000000000000000000000000000AA";

// Verify Cloudflare Turnstile token
async function verifyTurnstileToken(token, remoteIp) {
  try {
    const response = await axios.post(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        secret: TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: remoteIp,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Turnstile verification error:", error.message);
    return { success: false, "error-codes": ["internal-error"] };
  }
}

// Generate access token
function generateAccessToken() {
  return crypto.randomBytes(32).toString("hex");
}

// GET /api/captcha/config - Get Turnstile site key
router.get("/config", (req, res) => {
  // Cloudflare Turnstile test site key (always passes)
  // Replace with your real site key: process.env.TURNSTILE_SITE_KEY
  const siteKey = process.env.TURNSTILE_SITE_KEY || "1x00000000000000000000AA";

  res.json({
    success: true,
    siteKey: siteKey,
    provider: "cloudflare-turnstile",
  });
});

// POST /api/captcha/verify - Verify Cloudflare Turnstile and get access token
router.post("/verify", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Turnstile token is required",
      });
    }

    // Get client IP
    const clientIp =
      req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;

    // Verify with Cloudflare
    console.log("Verifying Turnstile token...");
    const verification = await verifyTurnstileToken(token, clientIp);

    if (!verification.success) {
      console.error(
        "Turnstile verification failed:",
        verification["error-codes"]
      );
      return res.status(400).json({
        success: false,
        error: "Captcha verification failed. Please try again.",
        errorCodes: verification["error-codes"],
      });
    }

    console.log("Turnstile verification successful!");

    // Generate access token
    const accessToken = generateAccessToken();
    const tokenData = {
      token: accessToken,
      createdAt: Date.now(),
      expiresAt: Date.now() + TOKEN_EXPIRY,
      requestCount: 0,
      maxRequests: 100, // Limit to 100 requests per token
      turnstileHostname: verification.hostname,
      turnstileChallenge: verification.challenge_ts,
    };

    activeTokens.set(`token_${accessToken}`, tokenData);

    // Auto-cleanup token after expiry
    setTimeout(() => {
      activeTokens.delete(`token_${accessToken}`);
    }, TOKEN_EXPIRY);

    res.json({
      success: true,
      token: accessToken,
      expiresIn: TOKEN_EXPIRY,
      maxRequests: tokenData.maxRequests,
    });
  } catch (error) {
    console.error("Captcha verification error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to verify captcha",
    });
  }
});

// Middleware to verify access token
function verifyAccessToken(req, res, next) {
  const token = req.headers["x-access-token"] || req.query.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Access token required. Please complete captcha verification.",
      requiresCaptcha: true,
    });
  }

  const tokenKey = `token_${token}`;
  const tokenData = activeTokens.get(tokenKey);

  if (!tokenData) {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired token. Please verify captcha again.",
      requiresCaptcha: true,
    });
  }

  // Check if token expired
  if (Date.now() > tokenData.expiresAt) {
    activeTokens.delete(tokenKey);
    return res.status(401).json({
      success: false,
      error: "Token expired. Please verify captcha again.",
      requiresCaptcha: true,
    });
  }

  // Check request limit
  if (tokenData.requestCount >= tokenData.maxRequests) {
    return res.status(429).json({
      success: false,
      error: "Request limit exceeded. Please verify captcha again.",
      requiresCaptcha: true,
    });
  }

  // Increment request count
  tokenData.requestCount++;
  activeTokens.set(tokenKey, tokenData);

  // Add token info to request
  req.tokenInfo = tokenData;

  next();
}

// GET /api/captcha/verify-token - Check if token is valid
router.get("/verify-token", (req, res) => {
  const token = req.headers["x-access-token"] || req.query.token;

  if (!token) {
    return res.json({
      valid: false,
      requiresCaptcha: true,
    });
  }

  const tokenKey = `token_${token}`;
  const tokenData = activeTokens.get(tokenKey);

  if (!tokenData || Date.now() > tokenData.expiresAt) {
    return res.json({
      valid: false,
      requiresCaptcha: true,
    });
  }

  res.json({
    valid: true,
    requestsRemaining: tokenData.maxRequests - tokenData.requestCount,
    expiresAt: tokenData.expiresAt,
  });
});

module.exports = { router, verifyAccessToken };
