// API Key Management (simplified)
function getAPIKey() {
  return null; // Always use server's API key
}

// Initialize application
document.addEventListener("DOMContentLoaded", function () {
  console.log("DOM Content Loaded - Initializing application...");

  // Initialize tabs - show first tab by default
  initializeTabs();

  // Set up tab switching after DOM is loaded
  setupTabSwitching();

  // Set up keyword filter buttons
  setupKeywordFilters();

  // Set up keyword group buttons
  setupKeywordGroupButtons();

  // Complete initialization

  // Test tab functionality
  setTimeout(() => {
    console.log("Testing tab functionality...");
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");
    console.log("Tab buttons found:", tabButtons.length);
    console.log("Tab contents found:", tabContents.length);

    tabContents.forEach((content, index) => {
      console.log(
        `Tab content ${index + 1}:`,
        content.id,
        "Classes:",
        content.className
      );
    });
  }, 1000);
});

// Set up tab switching functionality
function setupTabSwitching() {
  console.log("Setting up tab switching..."); // Debug log

  const tabButtons = document.querySelectorAll(".tab-btn");
  console.log("Found tab buttons:", tabButtons.length); // Debug log

  if (tabButtons.length === 0) {
    console.error("No tab buttons found! Check HTML structure.");
    return;
  }

  tabButtons.forEach((btn, index) => {
    const tabName = btn.getAttribute("data-tab");
    console.log(`Tab ${index + 1}: ${tabName}`); // Debug log

    // Check if target tab exists
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (!targetTab) {
      console.error(`Target tab not found: ${tabName}-tab`);
    } else {
      console.log(`Target tab found: ${tabName}-tab`);
    }

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      console.log("Switching to tab:", tabName); // Debug log

      // Remove active class from all tabs and contents
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        // Remove all possible color classes
        b.classList.remove("bg-gray-300", "bg-gray-500", "text-black");
        b.classList.remove(
          "bg-blue-500",
          "bg-blue-600",
          "bg-purple-500",
          "bg-green-500",
          "bg-orange-500",
          "text-white"
        );
        b.classList.add("bg-gray-300", "text-gray-700");
      });

      document.querySelectorAll(".tab-content").forEach((c) => {
        c.classList.add("hidden");
        console.log("Hiding tab content:", c.id); // Debug log
      });

      // Add active class to clicked tab and corresponding content
      btn.classList.add("active");
      btn.classList.remove("bg-gray-200", "text-gray-700");

      // Apply the appropriate color for this tab
      applySelectedTabColor(tabName);

      // Save the active tab to localStorage
      localStorage.setItem("lastActiveTab", tabName);

      const targetTab = document.getElementById(`${tabName}-tab`);
      if (targetTab) {
        targetTab.classList.remove("hidden");
        console.log("Tab content shown:", tabName); // Debug log
        console.log("Target tab element:", targetTab); // Debug log
        console.log("Target tab classes:", targetTab.className); // Debug log
      } else {
        console.error("Tab content not found:", `${tabName}-tab`); // Debug log
      }
    });
  });
}

// Initialize tabs on page load
function initializeTabs() {
  console.log("Initializing tabs..."); // Debug log

  // Get the last visited tab from localStorage, default to "detector"
  const lastTab = localStorage.getItem("lastActiveTab") || "detector";

  // Hide all tab contents
  document.querySelectorAll(".tab-content").forEach((content) => {
    content.classList.add("hidden");
    console.log("Hiding tab:", content.id); // Debug log
  });

  // Show the last visited tab (or detector by default)
  const targetTab = document.getElementById(`${lastTab}-tab`);
  if (targetTab) {
    targetTab.classList.remove("hidden");
    console.log(`Showing ${lastTab} tab`); // Debug log
  } else {
    console.error(`${lastTab} tab not found!`); // Debug log
    // Fallback to detector tab
    const detectorTab = document.getElementById("detector-tab");
    if (detectorTab) {
      detectorTab.classList.remove("hidden");
    }
  }

  // Set active tab button styles
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
    btn.classList.remove("bg-gray-300", "bg-gray-500", "text-black");
    btn.classList.remove(
      "bg-blue-500",
      "bg-blue-600",
      "bg-indigo-600",
      "bg-purple-500",
      "bg-green-500",
      "bg-orange-500",
      "text-white"
    );
    btn.classList.add("bg-gray-300", "text-gray-700");
  });

  // Set the appropriate tab as active
  const activeTabButton = document.querySelector(
    `.tab-btn[data-tab="${lastTab}"]`
  );
  if (activeTabButton) {
    activeTabButton.classList.add("active");
    activeTabButton.classList.remove("bg-gray-200", "text-gray-700");
    // Apply the appropriate color for this tab
    applySelectedTabColor(lastTab);
    console.log(`Set ${lastTab} tab as active`); // Debug log
  } else {
    console.error(`${lastTab} tab button not found!`); // Debug log
  }

  // Set up tool card click handlers
  setupToolCards();
}

// Set up tool card click handlers
function setupToolCards() {
  const toolCards = document.querySelectorAll(".tool-card");
  toolCards.forEach((card) => {
    card.addEventListener("click", function () {
      const targetTab = this.getAttribute("data-tab");
      if (targetTab) {
        // Find and click the corresponding tab button
        const tabButton = document.querySelector(
          `.tab-btn[data-tab="${targetTab}"]`
        );
        if (tabButton) {
          tabButton.click();
          // Apply special color to the selected tab
          applySelectedTabColor(targetTab);
        }
      }
    });
  });
}

// Apply selected color to a specific tab based on its type
function applySelectedTabColor(tabName) {
  // Color mapping for each tab
  const tabColors = {
    detector: { bg: "bg-indigo-600", text: "text-white" },
    humanizer: { bg: "bg-purple-500", text: "text-white" },
    seo: { bg: "bg-green-500", text: "text-white" },
    keyword: { bg: "bg-orange-500", text: "text-white" },
    home: { bg: "bg-blue-600", text: "text-white" },
  };

  const color = tabColors[tabName] || { bg: "bg-gray-300", text: "text-black" };

  // Find the active tab button
  const activeButton = document.querySelector(".tab-btn.active");
  if (activeButton) {
    // Remove all color classes
    Object.values(tabColors).forEach((col) => {
      activeButton.classList.remove(col.bg, col.text);
    });
    // Add the appropriate color
    activeButton.classList.add(color.bg, color.text);
  }
}

// Show loading state with percentage
function showLoading(buttonSelector, initialPercentage = 0) {
  const button = document.querySelector(buttonSelector);
  if (!button) return;

  const btnText = button.querySelector(".btn-text");
  const loader = button.querySelector(".loader");

  if (btnText) btnText.style.display = "none";
  if (loader) {
    loader.style.display = "block";
    // Update loader content with percentage
    loader.innerHTML = `
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
        <span class="text-sm">${initialPercentage}%</span>
      </div>
    `;
  }
  button.disabled = true;
}

// Update loading percentage
function updateLoadingPercentage(buttonSelector, percentage) {
  const button = document.querySelector(buttonSelector);
  if (!button) return;

  const loader = button.querySelector(".loader");
  if (loader) {
    loader.innerHTML = `
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
        <span class="text-sm">${Math.round(percentage)}%</span>
      </div>
    `;
  }
}

// Global loading state for page-level operations
function showGlobalLoading(message = "Loading...", percentage = 0) {
  // Create global loading overlay if it doesn't exist
  let overlay = document.getElementById("global-loading-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "global-loading-overlay";
    overlay.className =
      "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50";
    overlay.innerHTML = `
      <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
        <div class="flex flex-col items-center space-y-4">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <div id="global-loading-text" class="text-lg font-medium text-gray-800">${message}</div>
          <div id="global-loading-percentage" class="text-2xl font-bold text-blue-500">${percentage}%</div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div id="global-loading-bar" class="bg-blue-500 h-2 rounded-full transition-all duration-300" style="width: ${percentage}%"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  } else {
    document.getElementById("global-loading-text").textContent = message;
    document.getElementById(
      "global-loading-percentage"
    ).textContent = `${percentage}%`;
    document.getElementById(
      "global-loading-bar"
    ).style.width = `${percentage}%`;
    overlay.style.display = "flex";
  }
}

function updateGlobalLoading(message, percentage) {
  const textEl = document.getElementById("global-loading-text");
  const percentageEl = document.getElementById("global-loading-percentage");
  const barEl = document.getElementById("global-loading-bar");

  if (textEl) textEl.textContent = message;
  if (percentageEl) percentageEl.textContent = `${percentage}%`;
  if (barEl) barEl.style.width = `${percentage}%`;
}

function hideGlobalLoading() {
  const overlay = document.getElementById("global-loading-overlay");
  if (overlay) {
    overlay.style.display = "none";
  }
}

// Hide loading state
function hideLoading(buttonSelector) {
  const button = document.querySelector(buttonSelector);
  if (!button) return;

  const btnText = button.querySelector(".btn-text");
  const loader = button.querySelector(".loader");

  if (btnText) btnText.style.display = "inline";
  if (loader) loader.style.display = "none";
  button.disabled = false;
}

// Analyze content for AI detection
async function analyzeContent() {
  const text = document.getElementById("detector-input").value.trim();

  if (!text) {
    alert("Please enter some text to analyze");
    return;
  }

  showLoading("#detector-tab .btn-primary", 0);

  try {
    // Simulate progressive loading
    updateLoadingPercentage("#detector-tab .btn-primary", 20);

    const customApiKey = getAPIKey();
    updateLoadingPercentage("#detector-tab .btn-primary", 40);

    const headers = {
      "Content-Type": "application/json",
    };

    if (customApiKey) {
      headers["X-Custom-API-Key"] = customApiKey;
    }

    updateLoadingPercentage("#detector-tab .btn-primary", 60);

    const response = await fetch("/api/detector/analyze", {
      method: "POST",
      headers,
      body: JSON.stringify({ text }),
    });

    updateLoadingPercentage("#detector-tab .btn-primary", 80);

    const result = await response.json();

    updateLoadingPercentage("#detector-tab .btn-primary", 100);

    if (result.success) {
      displayDetectionResults(result.data);
    } else {
      alert("Error: " + result.error);
    }
  } catch (error) {
    alert("Failed to analyze content: " + error.message);
  } finally {
    hideLoading("#detector-tab .btn-primary");
  }
}

// Display detection results
function displayDetectionResults(data) {
  const resultsDiv = document.getElementById("detector-results");
  const scoreValue = document.getElementById("score-value");
  const scoreLabel = document.getElementById("score-label");
  const scoreProgress = document.getElementById("score-progress");
  const analysisContent = document.getElementById("analysis-content");

  // Update score
  scoreValue.textContent = data.aiScore;

  // Update progress circle
  const circumference = 2 * Math.PI * 90;
  const offset = circumference - (data.aiScore / 100) * circumference;

  let color = "#10b981"; // green
  if (data.aiScore >= 70) color = "#ef4444"; // red
  else if (data.aiScore >= 40) color = "#f59e0b"; // orange

  scoreProgress.style.stroke = color;
  scoreProgress.style.strokeDasharray = circumference;
  scoreProgress.style.strokeDashoffset = offset;

  // Build analysis content
  let html = `
    <div class="bg-white shadow-lg border border-gray-100 p-3 mb-2">
       
        <div class="grid grid-rows-4 sm:grid-rows-4 md:grid-rows-4 lg:grid-rows-4">
            <!-- AI Detection Level -->
            <div class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                <div class="flex-shrink-0">
                    <div class="p-2 rounded-lg ${
                      data.aiDetected === "High"
                        ? "bg-red-100"
                        : data.aiDetected === "Medium"
                        ? "bg-yellow-100"
                        : "bg-green-100"
                    }">
                        <svg class="w-5 h-5 ${
                          data.aiDetected === "High"
                            ? "text-red-600"
                            : data.aiDetected === "Medium"
                            ? "text-yellow-600"
                            : "text-green-600"
                        }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-600">AI Detection</p>
                    <p class="text-xs text-gray-500">Detection Level</p>
                </div>
                <div class="flex-shrink-0">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      data.aiDetected === "High"
                        ? "bg-red-100 text-red-800"
                        : data.aiDetected === "Medium"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }">
                        ${data.aiDetected}
                    </span>
                </div>
            </div>

            <!-- Confidence -->
            <div class="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div class="flex-shrink-0">
                    <div class="p-2 rounded-lg bg-blue-100">
                        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                    </div>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-600">Confidence</p>
                    <p class="text-xs text-gray-500">Analysis Accuracy</p>
                </div>
                <div class="flex-shrink-0">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        ${data.confidence}
                    </span>
                </div>
            </div>

            <!-- Word Count -->
            <div class="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div class="flex-shrink-0">
                    <div class="p-2 rounded-lg bg-purple-100">
                        <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                    </div>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-600">Word Count</p>
                    <p class="text-xs text-gray-500">Content Length</p>
                </div>
                <div class="flex-shrink-0 text-right">
                    <p class="text-lg font-bold text-gray-900">${
                      data.wordCount
                    }</p>
                    <p class="text-xs text-gray-500">words</p>
                </div>
            </div>

            <!-- Detection Method -->
            <div class="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div class="flex-shrink-0">
                    <div class="p-2 rounded-lg ${
                      data.detectionMethod === "anthropic-claude"
                        ? "bg-green-100"
                        : "bg-orange-100"
                    }">
                        <svg class="w-5 h-5 ${
                          data.detectionMethod === "anthropic-claude"
                            ? "text-green-600"
                            : "text-orange-600"
                        }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                        </svg>
                    </div>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-600">Method</p>
                    <p class="text-xs text-gray-500">Detection Type</p>
                </div>
                <div class="flex-shrink-0">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      data.detectionMethod === "anthropic-claude"
                        ? "bg-green-100 text-green-800"
                        : "bg-orange-100 text-orange-800"
                    }">
                        ${
                          data.detectionMethod === "anthropic-claude"
                            ? "Anthropic Claude"
                            : "Pattern-Based"
                        }
                    </span>
                </div>
            </div>
        </div>
    </div>
    `;

  // Add Anthropic Claude specific data if available
  if (data.anthropicData) {
    html += `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <!-- AI Confidence Card -->
        <div class="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-3">
                    <div class="p-2 rounded-lg ${
                      data.openAIData.confidence === "High"
                        ? "bg-green-100"
                        : data.openAIData.confidence === "Medium"
                        ? "bg-yellow-100"
                        : "bg-red-100"
                    }">
                        <svg class="w-6 h-6 ${
                          data.openAIData.confidence === "High"
                            ? "text-green-600"
                            : data.openAIData.confidence === "Medium"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <div>
                        <h3 class="text-sm font-medium text-gray-600">AI Confidence</h3>
                        <p class="text-xs text-gray-500">Advanced Analysis</p>
                    </div>
                </div>
            </div>
            <div class="flex items-center justify-between">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  data.openAIData.confidence === "High"
                    ? "bg-green-100 text-green-800"
                    : data.openAIData.confidence === "Medium"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }">
                    ${data.openAIData.confidence}
                </span>
            </div>
        </div>
    `;
  }

  if (data.issues && data.issues.length > 0) {
    html +=
      '<h4 style="margin-top: 20px; margin-bottom: 10px;">Issues Detected:</h4>';
    html += '<ul class="issues-list">';
    data.issues.forEach((issue) => {
      html += `<li>${issue}</li>`;
    });
    html += "</ul>";
  }

  html += `
    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 p-2 border border-blue-100">
        <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
                <div class="p-3 rounded-lg bg-blue-100">
                    <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                </div>
            </div>
            <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-800 mb-2">Recommendation</h3>
                <p class="text-gray-600 leading-relaxed">${data.recommendation}</p>
            </div>
        </div>
    </div>`;

  if (data.aiEnhancedAnalysis) {
    html += `
    <div class="bg-gradient-to-r from-purple-50 to-pink-50 p-2 border border-purple-100 mt-6">
        <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
                <div class="p-3 rounded-lg bg-purple-100">
                    <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                </div>
            </div>
            <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-800 mb-2">AI Enhanced Analysis</h3>
                <p class="text-gray-600 leading-relaxed">${data.aiEnhancedAnalysis}</p>
            </div>
        </div>
    </div>`;
  }

  analysisContent.innerHTML = html;
  resultsDiv.classList.remove("hidden");
}

// Humanize content
async function humanizeContent() {
  const text = document.getElementById("humanizer-input").value.trim();
  const tone = document.getElementById("tone-select").value;
  const grammarStyle = document.getElementById("grammar-select").value;

  if (!text) {
    alert("Please enter some text to humanize");
    return;
  }

  showLoading("#humanizer-tab .btn-primary", 0);

  try {
    updateLoadingPercentage("#humanizer-tab .btn-primary", 20);

    const customApiKey = getAPIKey();
    updateLoadingPercentage("#humanizer-tab .btn-primary", 40);

    const headers = {
      "Content-Type": "application/json",
    };

    if (customApiKey) {
      headers["X-Custom-API-Key"] = customApiKey;
    }

    updateLoadingPercentage("#humanizer-tab .btn-primary", 60);

    const response = await fetch("/api/humanizer/humanize", {
      method: "POST",
      headers,
      body: JSON.stringify({ text, tone, grammarStyle }),
    });

    updateLoadingPercentage("#humanizer-tab .btn-primary", 80);

    const result = await response.json();

    updateLoadingPercentage("#humanizer-tab .btn-primary", 100);

    if (result.success) {
      displayHumanizedResults(result.data);
    } else {
      alert("Error: " + result.error);
    }
  } catch (error) {
    alert("Failed to humanize content: " + error.message);
  } finally {
    hideLoading("#humanizer-tab .btn-primary");
  }
}

// Display humanized results
function displayHumanizedResults(data) {
  const resultsDiv = document.getElementById("humanizer-results");
  const originalText = document.getElementById("original-text");
  const humanizedText = document.getElementById("humanized-text");
  const improvementsList = document.getElementById("improvements-list");

  originalText.textContent = data.originalText;
  humanizedText.textContent = data.humanizedText;

  improvementsList.innerHTML = "";
  data.improvements.forEach((improvement) => {
    const li = document.createElement("li");
    li.className =
      "flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200";

    // Create icon based on improvement type
    let iconHtml = "";
    let iconColor = "text-green-600";
    let iconBg = "bg-green-100";

    if (improvement.includes("personality") || improvement.includes("voice")) {
      iconHtml = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
      </svg>`;
      iconColor = "text-blue-600";
      iconBg = "bg-blue-100";
    } else if (
      improvement.includes("robotic") ||
      improvement.includes("AI phrases")
    ) {
      iconHtml = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>`;
      iconColor = "text-red-600";
      iconBg = "bg-red-100";
    } else if (improvement.includes("sentence structure")) {
      iconHtml = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
      </svg>`;
      iconColor = "text-purple-600";
      iconBg = "bg-purple-100";
    } else if (
      improvement.includes("SEO") ||
      improvement.includes("readability")
    ) {
      iconHtml = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
      </svg>`;
      iconColor = "text-orange-600";
      iconBg = "bg-orange-100";
    } else {
      iconHtml = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>`;
    }

    li.innerHTML = `
      <div class="flex-shrink-0">
        <div class="p-2 rounded-lg ${iconBg}">
          <div class="${iconColor}">
            ${iconHtml}
          </div>
        </div>
      </div>
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-800">${improvement}</p>
      </div>
      <div class="flex-shrink-0">
        <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
    `;
    improvementsList.appendChild(li);
  });

  // Add detection test results if available
  if (data.detectionTest) {
    const testResult = document.createElement("div");
    testResult.className = "detection-test-result";
    testResult.style.cssText = `
      margin-top: 20px;
      padding: 15px;
      background: ${
        data.detectionTest.aiScore < 30
          ? "#d1fae5"
          : data.detectionTest.aiScore < 60
          ? "#fef3c7"
          : "#fee2e2"
      };
      border-radius: 8px;
      border-left: 4px solid ${
        data.detectionTest.aiScore < 30
          ? "#10b981"
          : data.detectionTest.aiScore < 60
          ? "#f59e0b"
          : "#ef4444"
      };
    `;

    testResult.innerHTML = `
      <h4 style="margin: 0 0 10px 0; color: #374151;">
        <span style="font-size: 18px;">${
          data.detectionTest.aiScore < 30
            ? "✅"
            : data.detectionTest.aiScore < 60
            ? "⚠️"
            : "❌"
        }</span>
        Humanization Test Results
      </h4>
      <div style="display: flex; gap: 20px; flex-wrap: wrap;">
        <div>
          <strong>AI Score:</strong> 
          <span style="color: ${
            data.detectionTest.aiScore < 30
              ? "#10b981"
              : data.detectionTest.aiScore < 60
              ? "#f59e0b"
              : "#ef4444"
          };">
            ${data.detectionTest.aiScore}%
          </span>
        </div>
        <div>
          <strong>Detection Level:</strong> 
          <span class="badge badge-${
            data.detectionTest.aiDetected === "High"
              ? "danger"
              : data.detectionTest.aiDetected === "Medium"
              ? "warning"
              : "success"
          }">
            ${data.detectionTest.aiDetected}
          </span>
        </div>
        <div>
          <strong>Confidence:</strong> ${data.detectionTest.confidence}
        </div>
        <div>
          <strong>Method:</strong> ${
            data.detectionTest.method === "anthropic-claude"
              ? "Anthropic Claude"
              : "Pattern-Based"
          }
        </div>
      </div>
      <p style="margin: 10px 0 0 0; font-size: 14px; color: #6b7280;">
        ${
          data.detectionTest.aiScore < 30
            ? "🎉 Excellent! Your humanized content appears very human-like."
            : data.detectionTest.aiScore < 60
            ? "👍 Good! Your content is more human-like but could be improved further."
            : "⚠️ The humanized content still shows AI characteristics. Try a different tone or approach."
        }
      </p>
    `;

    resultsDiv.appendChild(testResult);
  }

  resultsDiv.classList.remove("hidden");
}

// Analyze SEO
async function analyzeSEO() {
  const text = document.getElementById("seo-input").value.trim();
  const keywordsInput = document.getElementById("keywords").value.trim();
  const targetKeywords = keywordsInput
    ? keywordsInput.split(",").map((k) => k.trim())
    : [];

  if (!text) {
    alert("Please enter some text to analyze");
    return;
  }

  showLoading("#seo-tab .btn-primary", 0);

  try {
    updateLoadingPercentage("#seo-tab .btn-primary", 20);

    const response = await fetch("/api/seo/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, targetKeywords }),
    });

    updateLoadingPercentage("#seo-tab .btn-primary", 60);

    const result = await response.json();

    updateLoadingPercentage("#seo-tab .btn-primary", 100);

    if (result.success) {
      displaySEOResults(result.data);
    } else {
      alert("Error: " + result.error);
    }
  } catch (error) {
    alert("Failed to analyze SEO: " + error.message);
  } finally {
    hideLoading("#seo-tab .btn-primary");
  }
}

// Display SEO results
function displaySEOResults(data) {
  const resultsDiv = document.getElementById("seo-results");
  const scoreValue = document.getElementById("seo-score-value");
  const ratingElement = document.getElementById("seo-rating");
  const summaryElement = document.getElementById("seo-summary");
  const structureDetails = document.getElementById("structure-details");
  const readabilityDetails = document.getElementById("readability-details");
  const keywordsDetails = document.getElementById("keywords-details");
  const keywordsSection = document.getElementById("keywords-section");
  const recommendationsList = document.getElementById("recommendations-list");

  // Update score
  scoreValue.textContent = data.seoScore;
  ratingElement.textContent = data.scoreRating;
  summaryElement.textContent = data.summary;

  // Color based on rating
  let ratingColor = "#10b981";
  if (data.seoScore < 60) ratingColor = "#ef4444";
  else if (data.seoScore < 75) ratingColor = "#f59e0b";
  ratingElement.style.color = ratingColor;

  // Structure details
  structureDetails.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Word Count Card -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div class="flex items-center space-x-3">
                <div class="p-2 rounded-lg bg-blue-100">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <h4 class="text-sm font-medium text-gray-600">Word Count</h4>
                    <p class="text-2xl font-bold text-gray-900">${
                      data.structure.wordCount
                    }</p>
                </div>
            </div>
        </div>

        <!-- Sentences Card -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div class="flex items-center space-x-3">
                <div class="p-2 rounded-lg bg-green-100">
                    <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <h4 class="text-sm font-medium text-gray-600">Sentences</h4>
                    <p class="text-2xl font-bold text-gray-900">${
                      data.structure.sentenceCount
                    }</p>
                </div>
            </div>
        </div>

        <!-- Paragraphs Card -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div class="flex items-center space-x-3">
                <div class="p-2 rounded-lg bg-purple-100">
                    <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <h4 class="text-sm font-medium text-gray-600">Paragraphs</h4>
                    <p class="text-2xl font-bold text-gray-900">${
                      data.structure.paragraphCount
                    }</p>
                </div>
            </div>
        </div>

        <!-- Has Headings Card -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div class="flex items-center space-x-3">
                <div class="p-2 rounded-lg ${
                  data.structure.hasHeadings ? "bg-green-100" : "bg-red-100"
                }">
                    <svg class="w-5 h-5 ${
                      data.structure.hasHeadings
                        ? "text-green-600"
                        : "text-red-600"
                    }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <h4 class="text-sm font-medium text-gray-600">Has Headings</h4>
                    <p class="text-2xl font-bold ${
                      data.structure.hasHeadings
                        ? "text-green-600"
                        : "text-red-600"
                    }">${data.structure.hasHeadings ? "Yes ✓" : "No ✗"}</p>
                </div>
            </div>
        </div>
    </div>
    `;

  // Readability details
  readabilityDetails.innerHTML = `
    <div class="space-y-6">
        <div class="grid grid-rows-3 sm:grid-rows-3 md:grid-rows-3 lg:grid-rows-3">
            <!-- Readability Level Card -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div class="flex items-center space-x-3">
                    <div class="p-2 rounded-lg ${
                      data.readability.readabilityLevel === "Easy"
                        ? "bg-green-100"
                        : data.readability.readabilityLevel === "Medium"
                        ? "bg-yellow-100"
                        : "bg-red-100"
                    }">
                        <svg class="w-5 h-5 ${
                          data.readability.readabilityLevel === "Easy"
                            ? "text-green-600"
                            : data.readability.readabilityLevel === "Medium"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <div class="flex-1">
                        <h4 class="text-sm font-medium text-gray-600">Readability Level</h4>
                        <p class="text-lg font-bold ${
                          data.readability.readabilityLevel === "Easy"
                            ? "text-green-600"
                            : data.readability.readabilityLevel === "Medium"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }">${data.readability.readabilityLevel}</p>
                    </div>
                </div>
            </div>

            <!-- Readability Score Card -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div class="flex items-center space-x-3">
                    <div class="p-2 rounded-lg bg-blue-100">
                        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                    </div>
                    <div class="flex-1">
                        <h4 class="text-sm font-medium text-gray-600">Readability Score</h4>
                        <p class="text-lg font-bold text-gray-900">${
                          data.readability.readabilityScore
                        }/100</p>
                    </div>
                </div>
            </div>

            <!-- Avg Sentence Length Card -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div class="flex items-center space-x-3">
                    <div class="p-2 rounded-lg bg-purple-100">
                        <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                        </svg>
                    </div>
                    <div class="flex-1">
                        <h4 class="text-sm font-medium text-gray-600">Avg Sentence Length</h4>
                        <p class="text-lg font-bold text-gray-900">${
                          data.readability.avgSentenceLength
                        } words</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Recommendation Card -->
        <div class="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100">
            <div class="flex items-start space-x-4">
                <div class="flex-shrink-0">
                    <div class="p-3 rounded-lg bg-indigo-100">
                        <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                        </svg>
                    </div>
                </div>
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">Readability Recommendation</h3>
                    <p class="text-gray-600 leading-relaxed">${
                      data.readability.recommendation
                    }</p>
                </div>
            </div>
        </div>
    </div>
    `;

  // Keywords analysis
  if (data.keywordAnalysis && data.keywordAnalysis.length > 0) {
    keywordsSection.classList.remove("hidden");
    keywordsDetails.innerHTML = "";

    data.keywordAnalysis.forEach((kw) => {
      const kwDiv = document.createElement("div");
      kwDiv.className = "keyword-item";

      let badgeClass = "badge-success";
      if (kw.status === "too-low") badgeClass = "badge-warning";
      else if (kw.status === "too-high") badgeClass = "badge-danger";

      kwDiv.innerHTML = `
                <span class="keyword-name">${kw.keyword}</span>
                <div class="keyword-stats">
                    <span>Count: ${kw.count}</span>
                    <span>Density: ${kw.density}%</span>
                    <span class="badge ${badgeClass}">${kw.status.replace(
        "-",
        " "
      )}</span>
                </div>
            `;
      keywordsDetails.appendChild(kwDiv);
    });
  } else {
    keywordsSection.classList.add("hidden");
  }

  // Recommendations
  recommendationsList.innerHTML = "";
  const allRecommendations = [
    ...(data.issues || []),
    ...(data.recommendations || []),
  ];

  if (allRecommendations.length === 0) {
    recommendationsList.innerHTML =
      '<li style="background: #d1fae5; border-left-color: #10b981;">Great! No major issues found.</li>';
  } else {
    allRecommendations.forEach((rec) => {
      const li = document.createElement("li");
      li.textContent = rec;
      recommendationsList.appendChild(li);
    });
  }

  resultsDiv.classList.remove("hidden");
}

// Copy to clipboard
function copyToClipboard(elementId) {
  const text = document.getElementById(elementId).textContent;

  navigator.clipboard
    .writeText(text)
    .then(() => {
      alert("Copied to clipboard!");
    })
    .catch((err) => {
      alert("Failed to copy: " + err);
    });
}

// Keyword Research Functions
let currentKeywordData = null;
let turnstileWidgetId = null;
let turnstileSiteKey = null;
let accessToken = localStorage.getItem("keyword_access_token");

// Check if token is valid on page load
async function checkTokenValidity() {
  if (!accessToken) return false;

  try {
    const response = await fetch("/api/captcha/verify-token", {
      headers: {
        "X-Access-Token": accessToken,
      },
    });

    const result = await response.json();

    if (!result.valid) {
      localStorage.removeItem("keyword_access_token");
      accessToken = null;
      return false;
    }

    return true;
  } catch (error) {
    console.error("Token verification error:", error);
    return false;
  }
}

async function searchKeyword() {
  const keyword = document.getElementById("keyword-input").value.trim();
  const location = document.getElementById("location-select").value;

  if (!keyword) {
    alert("Please enter a keyword to search");
    return;
  }

  // Show loading state
  showLoading(".btn-search", 0);

  // Show loading in sidebar and table
  showSidebarLoading();
  showTableLoading();

  try {
    updateLoadingPercentage(".btn-search", 20);
    updateSidebarLoading(20);
    updateTableLoading(20);

    // Check if we have a valid token
    const hasValidToken = await checkTokenValidity();

    if (!hasValidToken) {
      // Show captcha modal
      await showCaptchaModal();
      return;
    }

    updateLoadingPercentage(".btn-search", 40);
    updateSidebarLoading(40);
    updateTableLoading(40);

    const response = await fetch("/api/keyword/research", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Token": accessToken,
      },
      body: JSON.stringify({ keyword, location }),
    });

    updateLoadingPercentage(".btn-search", 80);
    updateSidebarLoading(80);
    updateTableLoading(80);

    const result = await response.json();

    updateLoadingPercentage(".btn-search", 100);
    updateSidebarLoading(100);
    updateTableLoading(100);

    // Debug logging
    console.log("📊 API Response:", result);
    console.log("📊 Data source:", result.dataSource);
    console.log("📊 Using fallback:", result.usingFallback);
    console.log("📊 Main keyword data:", result.data?.main);

    if (result.requiresCaptcha) {
      // Token expired or invalid
      localStorage.removeItem("keyword_access_token");
      accessToken = null;
      hideLoading(".btn-search");
      await showCaptchaModal();
      return;
    }

    if (result.success) {
      currentKeywordData = result.data;
      displayKeywordResults(result.data);

      // Hide loading states
      hideSidebarLoading();
      hideTableLoading();

      // Show data source info
      if (result.sessionWarning) {
        console.warn("⚠️", result.sessionWarning);
      }
      console.log("✅ Results displayed successfully");
    } else {
      alert("Error: " + result.error);
      hideSidebarLoading();
      hideTableLoading();
    }
  } catch (error) {
    console.error("Failed to fetch keyword data:", error);
    alert("Failed to fetch keyword data: " + error.message);
    hideSidebarLoading();
    hideTableLoading();
  } finally {
    hideLoading(".btn-search");
  }
}

// Load Turnstile configuration
async function loadTurnstileConfig() {
  try {
    const response = await fetch("/api/captcha/config");
    const result = await response.json();

    if (result.success) {
      turnstileSiteKey = result.siteKey;
      return true;
    }
    return false;
  } catch (error) {
    console.error("Failed to load Turnstile config:", error);
    return false;
  }
}

// Show captcha modal and load Turnstile widget
async function showCaptchaModal() {
  document.getElementById("captcha-modal").classList.remove("hidden");
  document.getElementById("captcha-error").classList.add("hidden");
  document.getElementById("verify-captcha-btn").disabled = true;

  // Load config if not loaded
  if (!turnstileSiteKey) {
    await loadTurnstileConfig();
  }

  // Render Turnstile widget
  if (typeof turnstile !== "undefined" && turnstileSiteKey) {
    try {
      // Remove existing widget if any
      if (turnstileWidgetId !== null) {
        turnstile.remove(turnstileWidgetId);
      }

      // Render new widget
      turnstileWidgetId = turnstile.render("#turnstile-widget", {
        sitekey: turnstileSiteKey,
        callback: function (token) {
          // Enable verify button when captcha is solved
          document.getElementById("verify-captcha-btn").disabled = false;
          console.log("Turnstile solved");
        },
        "error-callback": function () {
          showCaptchaError("Verification failed. Please try again.");
        },
        "expired-callback": function () {
          document.getElementById("verify-captcha-btn").disabled = true;
          showCaptchaError("Verification expired. Please try again.");
        },
        theme: "light",
        size: "normal",
      });
    } catch (error) {
      console.error("Failed to render Turnstile:", error);
      showCaptchaError("Failed to load verification. Please refresh the page.");
    }
  } else {
    showCaptchaError(
      "Verification system not loaded. Please refresh the page."
    );
  }
}

// Close captcha modal
function closeCaptchaModal() {
  document.getElementById("captcha-modal").classList.add("hidden");
}

// Verify Turnstile captcha
async function verifyCaptcha() {
  // Get Turnstile token
  const turnstileToken = turnstile.getResponse(turnstileWidgetId);

  if (!turnstileToken) {
    showCaptchaError("Please complete the verification");
    return;
  }

  showLoading("#verify-captcha-btn");

  try {
    const response = await fetch("/api/captcha/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token: turnstileToken,
      }),
    });

    const result = await response.json();

    if (result.success) {
      // Store token
      accessToken = result.token;
      localStorage.setItem("keyword_access_token", result.token);

      // Close modal
      closeCaptchaModal();

      // Show success message
      alert(
        `✓ Verification successful! You can now make ${result.maxRequests} requests.`
      );

      // Retry the search
      await searchKeyword();
    } else {
      showCaptchaError(result.error || "Verification failed");
      // Reset Turnstile
      turnstile.reset(turnstileWidgetId);
      document.getElementById("verify-captcha-btn").disabled = true;
    }
  } catch (error) {
    showCaptchaError("Verification failed: " + error.message);
    turnstile.reset(turnstileWidgetId);
    document.getElementById("verify-captcha-btn").disabled = true;
  } finally {
    hideLoading("#verify-captcha-btn");
  }
}

// Show captcha error message
function showCaptchaError(message) {
  const errorDiv = document.getElementById("captcha-error");
  errorDiv.textContent = message;
  errorDiv.classList.remove("hidden");
}

function handleKeywordEnter(event) {
  if (event.key === "Enter") {
    searchKeyword();
  }
}

function displayKeywordResults(data) {
  console.log("🎨 Displaying keyword results:", data);

  // Show results in the new layout - no need to show/hide sections as they're always visible

  // Update summary statistics
  const totalCount = data.totalResults || 0;
  const totalVol =
    (data.related || []).reduce((sum, kw) => sum + (kw.volume || 0), 0) +
    (data.questions || []).reduce((sum, kw) => sum + (kw.volume || 0), 0) +
    (data.longTail || []).reduce((sum, kw) => sum + (kw.volume || 0), 0) +
    (data.main?.volume || 0);

  const avgKd = Math.round(
    ((data.related || []).reduce((sum, kw) => sum + (kw.difficulty || 0), 0) +
      (data.questions || []).reduce(
        (sum, kw) => sum + (kw.difficulty || 0),
        0
      ) +
      (data.longTail || []).reduce((sum, kw) => sum + (kw.difficulty || 0), 0) +
      (data.main?.difficulty || 0)) /
      totalCount
  );

  const totalKeywordsEl = document.getElementById("total-keywords");
  if (totalKeywordsEl) {
    totalKeywordsEl.textContent = totalCount.toLocaleString();
  }

  const totalVolumeEl = document.getElementById("total-volume");
  if (totalVolumeEl) {
    totalVolumeEl.textContent = totalVol.toLocaleString();
  }

  const averageKdEl = document.getElementById("average-kd");
  if (averageKdEl) {
    averageKdEl.textContent = avgKd + "%";
  }

  const resultsCountEl = document.getElementById("results-count");
  if (resultsCountEl) {
    resultsCountEl.textContent = totalCount.toLocaleString();
  }

  const showingTotalEl = document.getElementById("showing-total");
  if (showingTotalEl) {
    showingTotalEl.textContent = totalCount.toLocaleString();
  }

  // Update current keyword and location
  if (data.main) {
    const currentKeywordEl = document.getElementById("current-keyword");
    if (currentKeywordEl) {
      currentKeywordEl.textContent = data.main.keyword;
    }
  }

  // Update location select dropdown
  const locationSelectEl = document.getElementById("location-select");
  if (locationSelectEl) {
    locationSelectEl.value = data.location || "us";
  }

  // Display keyword table in the new layout
  displayKeywordTableInNewLayout(data);

  // Update sidebar with real data
  updateSidebarWithRealData(data);

  console.log("✅ Display complete");
}

// Update sidebar with real keyword data
function updateSidebarWithRealData(data) {
  console.log("📊 Updating sidebar with real data:", data);

  // Collect all keywords
  const allKeywords = [];
  if (data.main) allKeywords.push(data.main);
  if (data.related) allKeywords.push(...data.related);
  if (data.questions) allKeywords.push(...data.questions);
  if (data.longTail) allKeywords.push(...data.longTail);

  if (allKeywords.length === 0) {
    console.log("No keywords to display in sidebar");
    return;
  }

  // Sort by volume (descending) for both sections - highest volume first
  const byVolumeKeywords = [...allKeywords].sort(
    (a, b) => (b.volume || 0) - (a.volume || 0)
  );

  // Sort by volume (descending) for "by number" section - highest volume first
  const byNumberKeywords = [...allKeywords].sort(
    (a, b) => (b.volume || 0) - (a.volume || 0)
  );

  // Update sidebar keyword count
  const sidebarKeywordCount = document.getElementById("sidebar-keyword-count");
  if (sidebarKeywordCount) {
    sidebarKeywordCount.textContent = allKeywords.length.toLocaleString();
  }

  // Update "by number" section
  updateSidebarSection("by-number-keywords", byNumberKeywords);

  // Update "by volume" section
  updateSidebarSection("by-volume-keywords", byVolumeKeywords);

  console.log("✅ Sidebar updated with real data");
}

// Update a specific sidebar section with keyword data
function updateSidebarSection(sectionId, keywords) {
  const section = document.getElementById(sectionId);
  if (!section) {
    console.error(`Sidebar section not found: ${sectionId}`);
    return;
  }

  // Clear existing content
  section.innerHTML = "";

  // Limit to top 100 keywords for sidebar
  const topKeywords = keywords.slice(0, 100);

  topKeywords.forEach((keyword) => {
    const keywordItem = document.createElement("div");
    keywordItem.className =
      "flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer";

    keywordItem.innerHTML = `
      <div class="flex items-center space-x-2">
        <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
        <span class="text-sm text-gray-700 truncate max-w-[90px]" title="${
          keyword.keyword || keyword.phrase || "N/A"
        }">${keyword.keyword || keyword.phrase || "N/A"}</span>
      </div>
      <div class="flex items-center space-x-2">
        <span class="text-sm text-gray-500">${(
          keyword.volume || 0
        ).toLocaleString()}</span>
        <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
        </svg>
      </div>
    `;

    section.appendChild(keywordItem);
  });

  console.log(`✅ Updated ${sectionId} with ${topKeywords.length} keywords`);
}

// Show loading state in sidebar
function showSidebarLoading() {
  const byNumberSection = document.getElementById("by-number-keywords");
  const byVolumeSection = document.getElementById("by-volume-keywords");

  if (byNumberSection) {
    byNumberSection.innerHTML = `
      <div class="flex items-center justify-center p-4">
        <div class="flex flex-col items-center space-y-2">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          <span class="text-sm text-gray-500">Loading keywords...</span>
        </div>
      </div>
    `;
  }

  if (byVolumeSection) {
    byVolumeSection.innerHTML = `
      <div class="flex items-center justify-center p-4">
        <div class="flex flex-col items-center space-y-2">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          <span class="text-sm text-gray-500">Loading keywords...</span>
        </div>
      </div>
    `;
  }
}

// Update sidebar loading percentage
function updateSidebarLoading(percentage) {
  const byNumberSection = document.getElementById("by-number-keywords");
  const byVolumeSection = document.getElementById("by-volume-keywords");

  const loadingHtml = `
    <div class="flex items-center justify-center p-4">
      <div class="flex flex-col items-center space-y-2">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
        <span class="text-sm text-gray-500">Loading keywords... ${percentage}%</span>
      </div>
    </div>
  `;

  if (byNumberSection) {
    byNumberSection.innerHTML = loadingHtml;
  }

  if (byVolumeSection) {
    byVolumeSection.innerHTML = loadingHtml;
  }
}

// Hide sidebar loading
function hideSidebarLoading() {
  // Loading will be replaced by actual data in updateSidebarWithRealData
}

// Show loading state in table
function showTableLoading() {
  const tableBody = document.getElementById("keyword-table-body");

  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="px-4 py-8 text-center">
          <div class="flex flex-col items-center space-y-2">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span class="text-gray-500">Loading keyword data...</span>
          </div>
        </td>
      </tr>
    `;
  }
}

// Update table loading percentage
function updateTableLoading(percentage) {
  const tableBody = document.getElementById("keyword-table-body");

  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="px-4 py-8 text-center">
          <div class="flex flex-col items-center space-y-2">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span class="text-gray-500">Loading keyword data... ${percentage}%</span>
          </div>
        </td>
      </tr>
    `;
  }
}

// Hide table loading
function hideTableLoading() {
  // Loading will be replaced by actual data in displayKeywordTableInNewLayout
}

// Create intent badge with SVG icon
function getIntentBadge(intent) {
  const intentMap = {
    Commercial: {
      letter: "C",
      color: "bg-yellow-300",
      textColor: "text-white",
    },
    Transactional: {
      letter: "T",
      color: "bg-teal-300",
      textColor: "text-white",
    },
    Informational: {
      letter: "I",
      color: "bg-blue-300",
      textColor: "text-white",
    },
    Navigational: {
      letter: "N",
      color: "bg-purple-300",
      textColor: "text-white",
    },
  };

  const intentData = intentMap[intent] || {
    letter: "I",
    color: "bg-blue-300",
    textColor: "text-white",
  };

  return `
    <div class="inline-flex items-center justify-center w-6 h-6 rounded-md ${intentData.color}">
      <span class="text-xs font-bold ${intentData.textColor}">${intentData.letter}</span>
    </div>
  `;
}

// Display keyword table in the new layout
function displayKeywordTableInNewLayout(data) {
  const tableBody = document.getElementById("keyword-table-body");
  const noResultsMessage = document.getElementById("no-results-message");

  if (!tableBody) {
    console.error("Table body not found");
    return;
  }

  // Clear existing content
  tableBody.innerHTML = "";

  // Collect all keywords
  const allKeywords = [];
  if (data.main) allKeywords.push(data.main);
  if (data.related) allKeywords.push(...data.related);
  if (data.questions) allKeywords.push(...data.questions);
  if (data.longTail) allKeywords.push(...data.longTail);

  if (allKeywords.length === 0) {
    // Show no results message
    if (noResultsMessage) {
      noResultsMessage.classList.remove("hidden");
    }
    return;
  }

  // Hide no results message
  if (noResultsMessage) {
    noResultsMessage.classList.add("hidden");
  }

  // Generate table rows
  allKeywords.forEach((keyword, index) => {
    const row = document.createElement("tr");
    row.className = "hover:bg-gray-50";

    const difficulty = parseInt(keyword.difficulty || 0);
    const difficultyColor =
      difficulty <= 30
        ? "bg-green-500"
        : difficulty <= 60
        ? "bg-orange-500"
        : "bg-red-500";

    row.innerHTML = `
      <td class="px-4 py-3">
        <input type="checkbox" class="rounded border-gray-300 text-primary focus:ring-primary">
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center">
          <svg class="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          <span class="text-sm text-gray-900">${
            keyword.keyword || keyword.phrase || "N/A"
          }</span>
        </div>
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center justify-center">
          ${getIntentBadge(keyword.intent)}
        </div>
      </td>
        <td class="px-4 py-3 text-sm text-gray-900">${parseInt(
          keyword.volume || 0
        ).toLocaleString()}</td>
      <td class="px-4 py-3">
        <div class="flex items-center">
          <span class="text-sm text-gray-900">${parseInt(
            keyword.difficulty || 0
          )}</span>
          <div class="w-2.5 h-2.5 ${difficultyColor} rounded-full ml-2"></div>
        </div>
      </td>
        <td class="px-4 py-3 text-sm justify-end text-gray-900">${parseFloat(
          keyword.cpc || 0
        ).toFixed(2)}</td>
      <td class="px-4 py-3">
        <div class="flex items-center cursor-pointer space-x-1">
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
        </div>
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center ">
          <span class="text-sm text-gray-900">latest</span>
          <svg class="w-4 h-4 ml-1 cursor-pointer text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        </div>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

function displayMainKeyword(keyword) {
  console.log("🎯 Displaying main keyword:", keyword);

  if (!keyword) {
    console.error("❌ No keyword object provided!");
    return;
  }

  const difficultyClass =
    (keyword.difficulty || 0) < 30
      ? "kd-easy"
      : (keyword.difficulty || 0) < 70
      ? "kd-medium"
      : "kd-hard";

  // Intent helpers (reuse from table)
  const mkIntentLetter = (i) => {
    const map = {
      Informational: "I",
      Navigational: "N",
      Commercial: "C",
      Transactional: "T",
    };
    return map[i] || (i && i[0]) || "?";
  };
  const mkIntentCode = (i) => {
    const map = {
      Informational: "I",
      Navigational: "N",
      Commercial: "C",
      Transactional: "T",
    };
    return map[i] || "I";
  };
  const mkIntentTip = (i) => {
    const tooltips = {
      Informational: "The user wants to find an answer to a specific question.",
      Navigational: "The user wants to find a specific page or site.",
      Commercial: "The user wants to investigate brands or services.",
      Transactional:
        "The user wants to complete an action (purchase, sign up).",
    };
    return tooltips[i] || i || "Intent";
  };

  const html = `
    <div class="mk-header">
      <div class="mk-title">
        <span class="mk-keyword">${keyword.keyword || "N/A"}</span>
        <span class="intent-badge intent-${mkIntentCode(
          keyword.intent
        )}" data-tip="${mkIntentTip(keyword.intent)}">${mkIntentLetter(
    keyword.intent
  )}</span>
      </div>
      <div class="mk-sub">Updated ${keyword.updated || "recently"}</div>
    </div>

    <div class="main-keyword-info">
      <div class="keyword-metric">
        <div class="metric-label">Volume</div>
        <div class="metric-value volume-cell">${(
          keyword.volume || 0
        ).toLocaleString()}</div>
      </div>
      <div class="keyword-metric">
        <div class="metric-label">KD %</div>
        <div class="metric-value">
          <span class="kd-cell ${difficultyClass}">
            <span class="kd-dot"></span>${keyword.difficulty || 0}
          </span>
        </div>
      </div>
      <div class="keyword-metric">
        <div class="metric-label">CPC (USD)</div>
        <div class="metric-value cpc-cell">$${parseFloat(
          keyword.cpc || 0
        ).toFixed(2)}</div>
      </div>
      <div class="keyword-metric">
        <div class="metric-label">Trend</div>
        <div class="metric-value cell-muted">${
          keyword.trend || "→ Stable"
        }</div>
      </div>
      <div class="keyword-metric">
        <div class="metric-label">Competition</div>
        <div class="metric-value">${keyword.competition || "N/A"}</div>
      </div>
    </div>
  `;

  document.getElementById("main-keyword-card").innerHTML = html;
  console.log("✅ Main keyword displayed");
}

function displayKeywordTable(data) {
  console.log("📋 Displaying keyword table with data:", data);

  const tableBody = document.getElementById("keyword-table-body");

  if (
    !data ||
    (!data.main && !data.related && !data.questions && !data.longTail)
  ) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="px-4 py-8 text-center text-gray-500">
          No keyword data available
        </td>
      </tr>
    `;
    return;
  }

  // Combine all keywords
  const allKeywords = [];
  if (data.main) allKeywords.push({ ...data.main, type: "main" });
  if (data.related)
    allKeywords.push(...data.related.map((kw) => ({ ...kw, type: "related" })));
  if (data.questions)
    allKeywords.push(
      ...data.questions.map((kw) => ({ ...kw, type: "questions" }))
    );
  if (data.longTail)
    allKeywords.push(
      ...data.longTail.map((kw) => ({ ...kw, type: "longtail" }))
    );

  // Helper functions
  const intentLetter = (intent) => {
    const map = {
      Informational: "I",
      Navigational: "N",
      Commercial: "C",
      Transactional: "T",
    };
    return map[intent] || (intent && intent[0]) || "I";
  };

  const intentClass = (intent) => {
    const map = {
      Informational: "intent-I",
      Navigational: "intent-N",
      Commercial: "intent-C",
      Transactional: "intent-T",
    };
    return map[intent] || "intent-I";
  };

  const difficultyClass = (diff) => {
    if (diff < 30) return "kd-easy";
    if (diff < 70) return "kd-medium";
    return "kd-hard";
  };

  const getSERPFeatures = () => {
    const features = ["📄", "🔗", "⭐", "🖼️", "🎥", "📍", "ℹ️"];
    return features.slice(0, Math.floor(Math.random() * 4) + 1).join(" ");
  };

  // Generate table rows
  const rows = allKeywords
    .slice(0, 50)
    .map(
      (keyword, index) => `
    <tr class="hover:bg-gray-50">
      <td class="px-4 py-3">
        <input type="checkbox" class="rounded border-gray-300 text-primary focus:ring-primary">
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center space-x-2">
          <span class="font-medium text-gray-900">${keyword.keyword}</span>
          <button class="text-primary hover:text-primary-dark">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
          </button>
        </div>
      </td>
      <td class="px-4 py-3">
        <span class="intent-badge ${intentClass(keyword.intent)}" data-tip="${
        keyword.intent || "Informational"
      }">
          ${intentLetter(keyword.intent)}
        </span>
      </td>
      <td class="px-4 py-3 font-semibold text-primary">
        ${(keyword.volume || 0).toLocaleString()}
      </td>
      <td class="px-4 py-3">
        <div class="kd-cell ${difficultyClass(keyword.difficulty)}">
          <span class="kd-dot"></span>
          ${keyword.difficulty || 0}%
        </div>
      </td>
      <td class="px-4 py-3 font-semibold text-green-600">
        $${parseFloat(keyword.cpc || 0).toFixed(2)}
      </td>
      <td class="px-4 py-3 text-sm">
        ${getSERPFeatures()}
      </td>
      <td class="px-4 py-3 text-sm text-gray-500">
        1 month
      </td>
    </tr>
  `
    )
    .join("");

  tableBody.innerHTML = rows;

  console.log(`✅ Keyword table displayed with ${allKeywords.length} keywords`);
}

// Manual test function for tabs (can be called from browser console)
function testTabs() {
  console.log("=== TAB TESTING ===");

  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  console.log("Tab buttons:", tabButtons.length);
  console.log("Tab contents:", tabContents.length);

  tabButtons.forEach((btn, index) => {
    const tabName = btn.getAttribute("data-tab");
    const targetTab = document.getElementById(`${tabName}-tab`);
    console.log(
      `Button ${index + 1}: ${tabName} -> Target: ${
        targetTab ? targetTab.id : "NOT FOUND"
      }`
    );
  });

  tabContents.forEach((content, index) => {
    console.log(
      `Content ${index + 1}: ${
        content.id
      } - Hidden: ${content.classList.contains("hidden")}`
    );
  });

  console.log("=== END TEST ===");
}

// Make test function available globally
window.testTabs = testTabs;

function switchKeywordTab(tabName) {
  // Update tab buttons
  document.querySelectorAll(".keyword-tab-btn").forEach((btn) => {
    btn.classList.remove("active", "bg-primary", "text-white");
    btn.classList.add("bg-gray-200", "text-gray-700");
  });
  event.target.classList.add("active", "bg-primary", "text-white");
  event.target.classList.remove("bg-gray-200", "text-gray-700");

  // Update table visibility
  document.querySelectorAll(".keywords-table").forEach((table) => {
    table.classList.add("hidden");
    table.classList.remove("active");
  });
  document
    .getElementById(`keywords-table-${tabName}`)
    .classList.remove("hidden");
  document.getElementById(`keywords-table-${tabName}`).classList.add("active");
}

// Set up keyword filter buttons functionality
function setupKeywordFilters() {
  console.log("Setting up keyword filters...");

  const filterButtons = document.querySelectorAll(".keyword-filter-btn");
  console.log("Found filter buttons:", filterButtons.length);

  if (filterButtons.length === 0) {
    console.error("No keyword filter buttons found!");
    return;
  }

  // Set "All" as active by default in the first group
  const allBtn = document.querySelector('[data-filter="all"]');
  if (allBtn) {
    allBtn.classList.add("selected");
    allBtn.classList.remove("bg-white", "text-gray-700");
    allBtn.classList.add("bg-blue-300", "text-black", "border-blue-500");
  }

  // Set "Broad Match" as active by default in the second group
  const broadMatchBtn = document.querySelector('[data-filter="all-keywords"]');
  if (broadMatchBtn) {
    broadMatchBtn.classList.add("selected");
    broadMatchBtn.classList.remove("bg-white", "text-gray-700");
    broadMatchBtn.classList.add("bg-blue-300", "text-black", "border-blue-500");
  }

  filterButtons.forEach((btn, index) => {
    const filterType = btn.getAttribute("data-filter");
    console.log(`Filter button ${index + 1}: ${filterType}`);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      console.log("Filter clicked:", filterType);

      // Determine which group this button belongs to
      const isFirstGroup = filterType === "all" || filterType === "questions";
      const isSecondGroup =
        filterType === "all-keywords" ||
        filterType === "broad-match" ||
        filterType === "phrase-match" ||
        filterType === "exact-match" ||
        filterType === "related";

      if (isFirstGroup) {
        // Remove selected state from first group buttons only
        const firstGroupButtons = document.querySelectorAll(
          '[data-filter="all"], [data-filter="questions"]'
        );
        firstGroupButtons.forEach((button) => {
          button.classList.remove("selected");
          button.classList.remove("bg-blue-500", "text-white");
          button.classList.add("bg-white", "text-gray-700");
        });
      } else if (isSecondGroup) {
        // Remove selected state from second group buttons only
        const secondGroupButtons = document.querySelectorAll(
          '[data-filter="all-keywords"], [data-filter="broad-match"], [data-filter="phrase-match"], [data-filter="exact-match"], [data-filter="related"]'
        );
        secondGroupButtons.forEach((button) => {
          button.classList.remove("selected");
          button.classList.remove("bg-blue-500", "text-white");
          button.classList.add("bg-white", "text-gray-700");
        });
      } else {
        // For languages button, remove from all buttons
        filterButtons.forEach((button) => {
          button.classList.remove("selected");
          button.classList.remove("bg-blue-500", "text-white");
          button.classList.add("bg-white", "text-gray-700");
        });
      }

      // Add selected state to clicked button
      btn.classList.add("selected");
      btn.classList.remove("bg-white", "text-gray-700");
      btn.classList.add("bg-blue-500", "text-white");

      // Here you can add logic to filter the keywords based on the selected filter
      filterKeywords(filterType);
    });
  });
}

// Filter keywords based on selected filter type
function filterKeywords(filterType) {
  console.log("Filtering keywords by:", filterType);

  // This is where you would implement the actual filtering logic
  // For now, we'll just log the filter type
  // You can add your keyword filtering logic here based on your data structure

  // Example: If you have keyword elements with data attributes, you could filter them
  // const keywordElements = document.querySelectorAll('.keyword-item');
  // keywordElements.forEach(element => {
  //   const keywordType = element.getAttribute('data-type');
  //   if (filterType === 'all' || keywordType === filterType) {
  //     element.style.display = 'block';
  //   } else {
  //     element.style.display = 'none';
  //   }
  // });
}

// Set up keyword group buttons (By number / By volume)
function setupKeywordGroupButtons() {
  console.log("Setting up keyword group buttons...");

  const groupButtons = document.querySelectorAll(".keyword-group-btn");
  console.log("Found group buttons:", groupButtons.length);

  if (groupButtons.length === 0) {
    console.error("No keyword group buttons found!");
    return;
  }

  groupButtons.forEach((button) => {
    button.addEventListener("click", function () {
      // Remove active class from all buttons
      groupButtons.forEach((btn) => {
        btn.classList.remove("bg-blue-500", "text-white");
        btn.classList.add("bg-white", "text-gray-700");
      });

      // Add active class to clicked button
      this.classList.remove("bg-white", "text-gray-700");
      this.classList.add("bg-blue-500", "text-white");

      // Get group type
      const groupType = this.getAttribute("data-group");
      console.log("Group selected:", groupType);

      // Show/hide appropriate keyword lists
      const byNumberKeywords = document.getElementById("by-number-keywords");
      const byVolumeKeywords = document.getElementById("by-volume-keywords");

      if (groupType === "number") {
        if (byNumberKeywords) byNumberKeywords.classList.remove("hidden");
        if (byVolumeKeywords) byVolumeKeywords.classList.add("hidden");
      } else if (groupType === "volume") {
        if (byNumberKeywords) byNumberKeywords.classList.add("hidden");
        if (byVolumeKeywords) byVolumeKeywords.classList.remove("hidden");
      }
    });
  });
}
