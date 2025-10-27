// Debug script to analyze the login page structure
const puppeteer = require("puppeteer-core");
const fs = require("fs");

async function debugLoginPage() {
  console.log("🔍 Starting login page analyzer...");

  // Find Chrome
  const possiblePaths = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe",
  ];

  let chromePath = null;
  for (const path of possiblePaths) {
    if (fs.existsSync(path)) {
      chromePath = path;
      break;
    }
  }

  if (!chromePath) {
    console.error("❌ Chrome not found!");
    return;
  }

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: false,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();

  console.log("🌐 Navigating to login page...");
  await page.goto("https://semrush.toolzaccess.in/signup/", {
    waitUntil: "networkidle2",
    timeout: 60000,
  });

  console.log("⏳ Waiting for page to load...");
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Get all input fields
  const inputs = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll("input"));
    return elements.map((el) => ({
      type: el.type,
      name: el.name,
      id: el.id,
      placeholder: el.placeholder,
      className: el.className,
      value: el.value,
    }));
  });

  console.log("\n📋 Found Input Fields:");
  console.log(JSON.stringify(inputs, null, 2));

  // Get all buttons
  const buttons = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll("button"));
    return elements.map((el) => ({
      type: el.type,
      textContent: el.textContent?.trim(),
      className: el.className,
      id: el.id,
    }));
  });

  console.log("\n🔘 Found Buttons:");
  console.log(JSON.stringify(buttons, null, 2));

  // Save to file
  const report = {
    url: page.url(),
    timestamp: new Date().toISOString(),
    inputs: inputs,
    buttons: buttons,
  };

  fs.writeFileSync(
    "login_page_structure.json",
    JSON.stringify(report, null, 2)
  );
  console.log("\n✅ Report saved to: login_page_structure.json");

  // Take screenshot
  await page.screenshot({ path: "login_page.png", fullPage: true });
  console.log("📸 Screenshot saved to: login_page.png");

  console.log(
    "\n✅ Analysis complete! Browser will stay open for manual inspection."
  );
  console.log("Press Ctrl+C when done.");
}

debugLoginPage().catch(console.error);
