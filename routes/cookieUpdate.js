const express = require("express");
const router = express.Router();
const cookieManager = require("../cookieManager");
const autoLogin = require("../autoLogin");

// Get current cookie status
router.get("/api/cookie-status", async (req, res) => {
  try {
    const isValid = await cookieManager.validateCookies();
    const cookies = cookieManager.getCookies();

    res.json({
      success: true,
      isValid: isValid,
      lastCheck: cookieManager.lastCheck,
      cookies: {
        PHPSESSID: cookies.PHPSESSID
          ? "***" + cookies.PHPSESSID.slice(-4)
          : "not set",
        lux_uid: cookies.lux_uid
          ? "***" + cookies.lux_uid.slice(-4)
          : "not set",
        GCLB: cookies.GCLB ? "***" + cookies.GCLB.slice(-4) : "not set",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Update cookies (simple endpoint - paste cookies here)
router.post("/api/update-cookies", async (req, res) => {
  try {
    const { PHPSESSID, lux_uid, GCLB, PHPSESSID_SEMRUSH } = req.body;

    if (!PHPSESSID && !lux_uid && !GCLB) {
      return res.status(400).json({
        success: false,
        error: "Please provide at least one cookie value",
      });
    }

    const newCookies = {};
    if (PHPSESSID) newCookies.PHPSESSID = PHPSESSID;
    if (lux_uid) newCookies.lux_uid = lux_uid;
    if (GCLB) newCookies.GCLB = GCLB;
    if (PHPSESSID_SEMRUSH) newCookies.PHPSESSID_SEMRUSH = PHPSESSID_SEMRUSH;

    const saved = cookieManager.updateAllCookies(newCookies);

    if (saved) {
      // Validate new cookies
      const isValid = await cookieManager.validateCookies();

      res.json({
        success: true,
        message: "Cookies updated successfully!",
        isValid: isValid,
        updatedFields: Object.keys(newCookies),
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save cookies",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Auto-extract cookies from browser DevTools format
// Example: user copies entire cookie string from DevTools
router.post("/api/import-cookies", (req, res) => {
  try {
    const { cookieString } = req.body;

    if (!cookieString || typeof cookieString !== "string") {
      return res.status(400).json({
        success: false,
        error: "Please provide cookieString",
      });
    }

    // Parse cookie string (format: "name=value; name2=value2")
    const cookies = {};
    const pairs = cookieString.split(";");

    pairs.forEach((pair) => {
      const [name, ...valueParts] = pair.trim().split("=");
      const value = valueParts.join("="); // Handle values with = in them

      if (
        name === "PHPSESSID" ||
        name === "lux_uid" ||
        name === "GCLB" ||
        name === "ref_code" ||
        name === "refer_source"
      ) {
        cookies[name] = value;
      }
    });

    if (Object.keys(cookies).length === 0) {
      return res.status(400).json({
        success: false,
        error: "No valid cookies found in the string",
      });
    }

    const saved = cookieManager.updateAllCookies(cookies);

    res.json({
      success: true,
      message: "Cookies imported successfully!",
      importedCookies: Object.keys(cookies),
      saved: saved,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Save credentials for auto-login
router.post("/api/save-credentials", (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide both email and password",
      });
    }

    const saved = autoLogin.saveCredentials(email, password);

    if (saved) {
      res.json({
        success: true,
        message: "Credentials saved! Auto-login enabled.",
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save credentials",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Trigger automatic login and cookie fetch
router.post("/api/auto-login", async (req, res) => {
  try {
    console.log("Starting automatic login...");

    const cookies = await autoLogin.fetchCookies();

    // Save fetched cookies to cookie manager
    const saved = cookieManager.updateAllCookies(cookies);

    if (saved) {
      // Validate new cookies
      const isValid = await cookieManager.validateCookies();

      res.json({
        success: true,
        message: "Auto-login successful! Cookies fetched and saved.",
        isValid: isValid,
        cookiesCount: Object.keys(cookies).length,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save cookies after login",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// One-time login without saving credentials
router.post("/api/quick-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide both email and password",
      });
    }

    console.log("Starting quick login...");

    const cookies = await autoLogin.quickLogin(email, password);

    // Save fetched cookies
    const saved = cookieManager.updateAllCookies(cookies);

    if (saved) {
      const isValid = await cookieManager.validateCookies();

      res.json({
        success: true,
        message: "Quick login successful! Cookies saved.",
        isValid: isValid,
        cookiesCount: Object.keys(cookies).length,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save cookies",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Toolzbuy semi-automatic login (with manual CAPTCHA solving)
router.post("/api/toolzbuy-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide both email and password",
      });
    }

    console.log("Starting Toolzbuy semi-automatic login...");

    const cookies = await autoLogin.toolzbuyLogin(email, password);

    // Save fetched cookies
    const saved = cookieManager.updateAllCookies(cookies);

    if (saved) {
      res.json({
        success: true,
        message: "Toolzbuy login successful! Cookies saved.",
        cookiesCount: Object.keys(cookies).length,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save cookies",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
