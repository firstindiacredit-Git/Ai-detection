const fs = require("fs");
const path = require("path");
const axios = require("axios");

// Cookie storage file
const COOKIE_FILE = path.join(__dirname, "cookies.json");

// Cookie manager class
class CookieManager {
  constructor() {
    this.cookies = this.loadCookies();
    this.lastCheck = null;
  }

  // Load cookies from file
  loadCookies() {
    try {
      if (fs.existsSync(COOKIE_FILE)) {
        const data = fs.readFileSync(COOKIE_FILE, "utf8");
        const parsed = JSON.parse(data);
        console.log("✓ Loaded cookies from file");
        return parsed;
      }
    } catch (error) {
      console.error("Error loading cookies:", error.message);
    }
    return this.getDefaultCookies();
  }

  // Save cookies to file
  saveCookies(cookies) {
    try {
      const data = {
        cookies: cookies,
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      };
      fs.writeFileSync(COOKIE_FILE, JSON.stringify(data, null, 2));
      this.cookies = cookies;
      console.log("✓ Cookies saved to file");
      return true;
    } catch (error) {
      console.error("Error saving cookies:", error.message);
      return false;
    }
  }

  // Get default cookies
  getDefaultCookies() {
    return {
      // AccessTool cookies
      GCLB: "CLrnxb7WysWiFhAD",
      PHPSESSID: "2pacu1sv1hp726b5nm9q87k7o0",
      PHPSESSID_SEMRUSH: "faa25faf6e20c9932002d9e1535b2515",
      lux_uid: "176111025436262146",
      ref_code: "__default__",
      refer_source: '""',
      // Toolzbuy cookies (will be added via auto-login)
    };
  }

  // Build cookie header
  buildCookieHeader(domain = "toolzaccess") {
    const cookies = { ...this.cookies };

    // Use appropriate PHPSESSID based on domain
    if (domain.includes("semrush1.accesstool.in")) {
      cookies.PHPSESSID = cookies.PHPSESSID_SEMRUSH;
    }

    delete cookies.PHPSESSID_SEMRUSH;

    // Filter cookies based on domain
    let filteredCookies = {};

    if (domain.includes("toolzbuy")) {
      // Only include toolzbuy cookies
      Object.entries(cookies).forEach(([key, value]) => {
        if (
          key.includes("connect.sid") ||
          key.includes("XSRF") ||
          key.startsWith("_") ||
          key.includes("cf_clearance")
        ) {
          filteredCookies[key] = value;
        }
      });
    } else {
      // Include AccessTool cookies
      Object.entries(cookies).forEach(([key, value]) => {
        if (
          ["PHPSESSID", "lux_uid", "GCLB", "ref_code", "refer_source"].includes(
            key
          )
        ) {
          filteredCookies[key] = value;
        }
      });
    }

    return Object.entries(filteredCookies)
      .filter(([key, value]) => value && value !== "")
      .map(([key, value]) => `${key}=${value}`)
      .join("; ");
  }

  // Check if cookies are still valid
  async validateCookies() {
    try {
      console.log("🔍 Checking cookie validity...");

      const response = await axios.get(
        "https://semrush.toolzaccess.in/signup/i/trial_used/",
        {
          headers: {
            Cookie: this.buildCookieHeader(),
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
          timeout: 10000,
          validateStatus: () => true,
        }
      );

      const isValid =
        response.status === 200 &&
        typeof response.data === "object" &&
        !JSON.stringify(response.data).includes("Expired");

      if (isValid) {
        console.log("✓ Cookies are valid");
        this.lastCheck = new Date();
      } else {
        console.log("⚠ Cookies are expired or invalid");
      }

      return isValid;
    } catch (error) {
      console.error("Cookie validation error:", error.message);
      return false;
    }
  }

  // Update specific cookie
  updateCookie(key, value) {
    this.cookies[key] = value;
    this.saveCookies(this.cookies);
  }

  // Update all cookies at once
  updateAllCookies(newCookies) {
    this.cookies = { ...this.cookies, ...newCookies };
    return this.saveCookies(this.cookies);
  }

  // Get current cookies
  getCookies() {
    return this.cookies;
  }

  // Check if cookies need refresh (called periodically)
  async needsRefresh() {
    // Check only once per hour
    if (this.lastCheck && Date.now() - this.lastCheck < 3600000) {
      return false;
    }

    const isValid = await this.validateCookies();
    return !isValid;
  }
}

// Export singleton instance
module.exports = new CookieManager();
