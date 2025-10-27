const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

// Credentials file
const CREDS_FILE = path.join(__dirname, "credentials.json");

class AutoLogin {
  constructor() {
    this.credentials = this.loadCredentials();
  }

  // Load saved credentials
  loadCredentials() {
    try {
      if (fs.existsSync(CREDS_FILE)) {
        const data = fs.readFileSync(CREDS_FILE, "utf8");
        return JSON.parse(data);
      }
    } catch (error) {
      console.error("Error loading credentials:", error.message);
    }
    return null;
  }

  // Save credentials
  saveCredentials(email, password) {
    try {
      const data = {
        email: email,
        password: Buffer.from(password).toString("base64"), // Basic encoding (not secure encryption!)
        savedAt: new Date().toISOString(),
      };
      fs.writeFileSync(CREDS_FILE, JSON.stringify(data, null, 2));
      this.credentials = { email, password };
      console.log("✓ Credentials saved");
      return true;
    } catch (error) {
      console.error("Error saving credentials:", error.message);
      return false;
    }
  }

  // Find Chrome executable
  findChrome() {
    const possiblePaths = [
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
    ];

    for (const chromePath of possiblePaths) {
      if (fs.existsSync(chromePath)) {
        return chromePath;
      }
    }

    throw new Error("Chrome not found! Please install Google Chrome.");
  }

  // Auto-login and fetch cookies
  async fetchCookies() {
    if (!this.credentials || !this.credentials.email) {
      throw new Error("No credentials saved. Please save credentials first.");
    }

    console.log("🚀 Starting automated login...");
    let browser = null;

    try {
      // Find Chrome
      const chromePath = this.findChrome();
      console.log("✓ Found Chrome:", chromePath);

      // Launch browser
      browser = await puppeteer.launch({
        executablePath: chromePath,
        headless: false, // Show browser so user can see what's happening
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-blink-features=AutomationControlled",
        ],
      });

      const page = await browser.newPage();

      // Set user agent to avoid detection
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      console.log("🌐 Navigating to AccessTool login...");
      console.log(
        "⚠️ Note: Toolzbuy requires manual cookie update (Cloudflare protected)"
      );

      // Try different possible login URLs (AccessTool only - Toolzbuy has Cloudflare protection)
      const loginUrls = [
        "https://semrush.toolzaccess.in/users/login.html",
        "https://semrush.toolzaccess.in/login/",
        "https://semrush.toolzaccess.in/signin/",
        "https://semrush.toolzaccess.in/user/login/",
        "https://semrush.toolzaccess.in/signup/",
        "https://semrush.toolzaccess.in/", // Main page as last resort
      ];

      let foundLoginPage = false;
      let currentUrl = null;

      for (const url of loginUrls) {
        try {
          console.log(`🔍 Trying: ${url}`);
          await page.goto(url, {
            waitUntil: "networkidle2",
            timeout: 30000,
          });

          // Wait a bit for dynamic content
          await new Promise((resolve) => setTimeout(resolve, 3000));

          // Check if there are any input fields
          const hasInputs = await page.evaluate(() => {
            const inputs = document.querySelectorAll("input");
            return inputs.length > 0;
          });

          if (hasInputs) {
            console.log(`✓ Found form at: ${url}`);
            foundLoginPage = true;
            currentUrl = url;
            break;
          } else {
            console.log(`❌ No form at: ${url}`);
          }
        } catch (error) {
          console.log(`❌ Failed to load: ${url}`);
        }
      }

      if (!foundLoginPage) {
        // Last resort: just go to main domain and look for login link
        console.log("🔍 Trying main domain...");
        await page.goto("https://semrush.toolzaccess.in/", {
          waitUntil: "networkidle2",
          timeout: 30000,
        });
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // Try to find and click login link
        const loginLinkClicked = await page.evaluate(() => {
          const links = Array.from(document.querySelectorAll("a"));
          const loginLink = links.find(
            (link) =>
              /login|sign in|signin/i.test(link.textContent) ||
              /login|signin/i.test(link.href)
          );
          if (loginLink) {
            loginLink.click();
            return true;
          }
          return false;
        });

        if (loginLinkClicked) {
          console.log("✓ Clicked login link, waiting...");
          await new Promise((resolve) => setTimeout(resolve, 3000));
        }
      }

      console.log("🔍 Analyzing page structure...");

      // Try to find input fields with various selectors
      const possibleSelectors = [
        'input[type="email"]',
        'input[name="email"]',
        'input[id="email"]',
        'input[placeholder*="email" i]',
        'input[placeholder*="Email" i]',
        "input.email",
        "#email",
        'input[type="text"]', // Sometimes email fields are text type
      ];

      let emailInput = null;
      let emailSelector = null;

      for (const selector of possibleSelectors) {
        try {
          const element = await page.$(selector);
          if (element) {
            emailInput = element;
            emailSelector = selector;
            console.log(`✓ Found email field with selector: ${selector}`);
            break;
          }
        } catch (e) {
          // Continue to next selector
        }
      }

      if (!emailInput) {
        // Try checking in iframes
        console.log("🔍 Checking for iframes...");
        const frames = page.frames();
        console.log(`Found ${frames.length} frames`);

        for (const frame of frames) {
          try {
            for (const selector of possibleSelectors) {
              const element = await frame.$(selector);
              if (element) {
                emailInput = element;
                emailSelector = selector;
                console.log(
                  `✓ Found email field in iframe with selector: ${selector}`
                );
                // Note: We'll use the frame for typing
                page._currentFrame = frame;
                break;
              }
            }
            if (emailInput) break;
          } catch (e) {
            // Continue
          }
        }
      }

      if (!emailInput) {
        // Take a screenshot and save page HTML for debugging
        await page.screenshot({ path: "login_page_debug.png", fullPage: true });
        const html = await page.content();
        require("fs").writeFileSync("login_page_debug.html", html);

        console.log("📸 Screenshot saved: login_page_debug.png");
        console.log("📄 HTML saved: login_page_debug.html");
        console.log("🌐 Current URL:", page.url());

        throw new Error(
          "Could not find email input field. Debug files saved. Please manually check https://semrush.toolzaccess.in to find the correct login page URL."
        );
      }

      // Now find password field
      const passwordSelectors = [
        'input[type="password"]',
        'input[name="password"]',
        'input[id="password"]',
        'input[placeholder*="password" i]',
        'input[placeholder*="Password" i]',
        ".password",
        "#password",
      ];

      let passwordInput = null;
      let passwordSelector = null;

      // Use the same context as email (main page or iframe)
      const searchContext = page._currentFrame || page;

      for (const selector of passwordSelectors) {
        try {
          const element = await searchContext.$(selector);
          if (element) {
            passwordInput = element;
            passwordSelector = selector;
            console.log(`✓ Found password field with selector: ${selector}`);
            break;
          }
        } catch (e) {
          // Continue
        }
      }

      if (!passwordInput) {
        throw new Error("Could not find password input field");
      }

      console.log("📝 Filling credentials...");

      // Decode password
      const password = Buffer.from(
        this.credentials.password,
        "base64"
      ).toString("utf8");

      // Determine which context to use (main page or iframe)
      const context = page._currentFrame || page;

      // Fill credentials using found selectors
      await context.type(emailSelector, this.credentials.email, { delay: 100 });
      await context.type(passwordSelector, password, { delay: 100 });

      console.log("🔐 Looking for submit button...");

      // Find submit button
      const submitSelectors = [
        'button[type="submit"]',
        'input[type="submit"]',
        "button.submit",
        "button.login",
        'button[class*="submit" i]',
        'button[class*="login" i]',
        'button:has-text("Sign in")',
        'button:has-text("Log in")',
        'button:has-text("Login")',
      ];

      let submitButton = null;
      let submitSelector = null;

      for (const selector of submitSelectors) {
        try {
          const element = await context.$(selector);
          if (element) {
            submitButton = element;
            submitSelector = selector;
            console.log(`✓ Found submit button with selector: ${selector}`);
            break;
          }
        } catch (e) {
          // Continue
        }
      }

      if (!submitButton) {
        throw new Error("Could not find submit button");
      }

      // Click submit button
      console.log("🚀 Submitting login form...");
      await Promise.all([
        context.click(submitSelector),
        page
          .waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 })
          .catch(() => {
            console.log("⚠️ Navigation timeout, but might be okay...");
          }),
      ]);

      console.log("⏳ Waiting for successful login...");

      // Wait a bit for cookies to be set
      await new Promise((resolve) => setTimeout(resolve, 5000));

      // Extract cookies
      const cookies = await page.cookies();

      console.log("🍪 Extracting cookies...");

      // Get current domain to determine which cookies to extract
      const currentDomain = page.url();
      console.log("🌐 Current domain:", currentDomain);

      // Filter relevant cookies based on domain
      const relevantCookies = {};

      if (currentDomain.includes("toolzbuy.com")) {
        // Toolzbuy cookies
        cookies.forEach((cookie) => {
          if (
            [
              "connect.sid",
              "XSRF-TOKEN",
              "_ga",
              "_gid",
              "cf_clearance",
            ].includes(cookie.name) ||
            cookie.name.startsWith("_")
          ) {
            relevantCookies[cookie.name] = cookie.value;
          }
        });
      } else {
        // AccessTool cookies
        cookies.forEach((cookie) => {
          if (
            [
              "PHPSESSID",
              "lux_uid",
              "GCLB",
              "ref_code",
              "refer_source",
            ].includes(cookie.name)
          ) {
            relevantCookies[cookie.name] = cookie.value;
          }
        });
      }

      if (Object.keys(relevantCookies).length === 0) {
        throw new Error("No cookies found! Login might have failed.");
      }

      console.log("✓ Cookies extracted successfully!");
      console.log("Found cookies:", Object.keys(relevantCookies).join(", "));

      // Close browser
      await browser.close();

      return relevantCookies;
    } catch (error) {
      console.error("❌ Auto-login failed:", error.message);
      if (browser) {
        await browser.close();
      }
      throw error;
    }
  }

  // Quick login without saving credentials (one-time use)
  async quickLogin(email, password) {
    const tempCreds = this.credentials;
    this.credentials = {
      email,
      password: Buffer.from(password).toString("base64"),
    };

    try {
      const cookies = await this.fetchCookies();
      this.credentials = tempCreds; // Restore
      return cookies;
    } catch (error) {
      this.credentials = tempCreds; // Restore
      throw error;
    }
  }

  // Semi-automatic login for Toolzbuy (with manual CAPTCHA solving)
  async toolzbuyLogin(email, password) {
    console.log("🚀 Starting Toolzbuy semi-automatic login...");
    console.log("⚠️ You will need to solve CAPTCHA manually!");
    let browser = null;

    try {
      // Find Chrome
      const chromePath = this.findChrome();
      console.log("✓ Found Chrome:", chromePath);

      // Launch browser with stealth mode (visible - user needs to see CAPTCHA)
      browser = await puppeteer.launch({
        executablePath: chromePath,
        headless: false,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--start-maximized",
          "--disable-blink-features=AutomationControlled",
          "--disable-features=IsolateOrigins,site-per-process",
        ],
        ignoreDefaultArgs: ["--enable-automation"],
      });

      const page = await browser.newPage();

      // Enhanced anti-detection
      await page.evaluateOnNewDocument(() => {
        // Remove webdriver property
        Object.defineProperty(navigator, "webdriver", {
          get: () => false,
        });

        // Mock Chrome runtime
        window.chrome = {
          runtime: {},
        };

        // Mock permissions
        const originalQuery = window.navigator.permissions.query;
        window.navigator.permissions.query = (parameters) =>
          parameters.name === "notifications"
            ? Promise.resolve({ state: Notification.permission })
            : originalQuery(parameters);
      });

      await page.setViewport({ width: 1280, height: 800 });

      // Set realistic user agent
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      // Set extra headers to look more like a real browser
      await page.setExtraHTTPHeaders({
        "Accept-Language": "en-US,en;q=0.9",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
      });

      console.log("🌐 Navigating to Toolzbuy login...");
      console.log("⚠️ Using stealth mode to bypass Cloudflare detection...");

      await page.goto("https://app.toolzbuy.com/login", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });

      console.log("⏳ Waiting for page load...");
      await new Promise((resolve) => setTimeout(resolve, 3000));

      console.log("");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("👤 MANUAL ACTION REQUIRED:");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("1. ✅ Solve the Cloudflare CAPTCHA");
      console.log("2. 📝 Enter your email:", email);
      console.log("3. 🔐 Enter your password");
      console.log("4. 🚀 Click login button");
      console.log("5. ⏳ Wait for dashboard to load");
      console.log("");
      console.log("⚠️  DO NOT CLOSE THE BROWSER!");
      console.log("⏱️  You have 3 minutes to login...");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("");

      // Wait for user to login (detect URL change or specific element)
      let loginSuccessful = false;
      const maxWaitTime = 180000; // 3 minutes
      const startTime = Date.now();
      let checkCount = 0;

      while (!loginSuccessful && Date.now() - startTime < maxWaitTime) {
        try {
          checkCount++;
          if (checkCount % 15 === 0) {
            // Every 30 seconds
            console.log(
              `⏳ Still waiting... ${Math.floor(
                (Date.now() - startTime) / 1000
              )}s elapsed`
            );
          }

          // Check if page/browser still exists
          if (!page || page.isClosed()) {
            throw new Error("Browser/page was closed");
          }

          // Check if URL changed (successful login redirects)
          const currentUrl = await page.url().catch(() => null);

          if (!currentUrl) {
            throw new Error("Cannot get current URL - page might be closed");
          }

          if (
            currentUrl.includes("/member") ||
            currentUrl.includes("/dashboard") ||
            currentUrl.includes("/home") ||
            !currentUrl.includes("/login")
          ) {
            loginSuccessful = true;
            console.log("✅ Login detected! URL changed to:", currentUrl);
            break;
          }

          // Also check for any cookies that indicate login
          const cookies = await page.cookies().catch(() => []);
          const hasSessionCookie = cookies.some(
            (c) =>
              c.name === "connect.sid" ||
              c.name.includes("session") ||
              c.name.includes("auth")
          );

          if (hasSessionCookie) {
            loginSuccessful = true;
            console.log("✅ Session cookie detected!");
            break;
          }

          // Wait a bit before checking again
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } catch (error) {
          if (
            error.message.includes("closed") ||
            error.message.includes("detached")
          ) {
            throw new Error(
              "Browser was closed during login. Please keep the browser open until login completes!"
            );
          }
          throw error;
        }
      }

      if (!loginSuccessful) {
        throw new Error(
          "Login timeout! Please login within 3 minutes and try again."
        );
      }

      // Wait a bit more for all cookies to be set
      console.log("⏳ Waiting for all cookies to be set...");
      await new Promise((resolve) => setTimeout(resolve, 5000));

      // Extract cookies
      console.log("🍪 Extracting Toolzbuy cookies...");

      let allCookies;
      try {
        allCookies = await page.cookies();
      } catch (error) {
        throw new Error(
          "Failed to extract cookies. Browser might have been closed too early."
        );
      }

      // Filter Toolzbuy-specific cookies
      const relevantCookies = {};
      allCookies.forEach((cookie) => {
        // Include all cookies from toolzbuy domain
        if (
          cookie.name.includes("connect") ||
          cookie.name.includes("session") ||
          cookie.name.includes("XSRF") ||
          cookie.name.includes("auth") ||
          cookie.name.startsWith("_") ||
          cookie.name.includes("cf_")
        ) {
          relevantCookies[cookie.name] = cookie.value;
        }
      });

      if (Object.keys(relevantCookies).length === 0) {
        throw new Error("No cookies found! Login might have failed.");
      }

      console.log("✅ Cookies extracted successfully!");
      console.log("Found cookies:", Object.keys(relevantCookies).join(", "));

      // Close browser
      try {
        await browser.close();
        console.log("✅ Browser closed");
      } catch (error) {
        console.log("⚠️ Could not close browser automatically");
      }

      return relevantCookies;
    } catch (error) {
      console.error("❌ Toolzbuy login failed:", error.message);

      if (browser) {
        try {
          // Try to check if browser is still open
          const pages = await browser.pages().catch(() => []);
          if (pages.length > 0) {
            console.log("⚠️ Browser left open for inspection");
            console.log("💡 Please close it manually after checking");
          }
        } catch (e) {
          // Browser already closed
        }
      }

      throw error;
    }
  }
}

module.exports = new AutoLogin();
