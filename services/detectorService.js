const Anthropic = require("@anthropic-ai/sdk");
const axios = require("axios");
const dotenv = require("dotenv");

dotenv.config({ path: "./config.env" });

// API configuration
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ZEROGPT_API_KEY = process.env.ZEROGPT_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

class DetectorService {
  // Analyze text patterns for AI characteristics
  analyzePatterns(text) {
    const patterns = {
      repetitiveStructure: 0,
      unnaturalPhrasing: 0,
      lackOfPersonality: 0,
      overlyFormal: 0,
      genericLanguage: 0,
    };

    // Check for repetitive sentence structures
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const sentenceStarts = sentences.map((s) =>
      s.trim().split(" ")[0].toLowerCase()
    );
    const uniqueStarts = new Set(sentenceStarts);
    if (sentences.length > 3 && uniqueStarts.size < sentences.length * 0.6) {
      patterns.repetitiveStructure = 0.7;
    }

    // Check for common AI phrases
    const aiPhrases = [
      /it('s| is) (important|worth noting|essential|crucial) to (note|mention|understand|remember)/i,
      /in (conclusion|summary|essence)/i,
      /it('s| is) (imperative|paramount|vital)/i,
      /delve into/i,
      /tapestry of/i,
      /landscape of/i,
      /realm of/i,
      /it('s| is) no secret that/i,
      /moreover/i,
      /furthermore/i,
      /additionally/i,
      /in today('s| is) digital age/i,
      /cutting-edge/i,
      /revolutionize/i,
      /paradigm shift/i,
      /game-changer/i,
    ];

    let phraseCount = 0;
    aiPhrases.forEach((phrase) => {
      if (phrase.test(text)) phraseCount++;
    });
    patterns.unnaturalPhrasing = Math.min(phraseCount / 5, 1);

    // Check for lack of contractions (AI often avoids them)
    const contractionPattern =
      /(won't|can't|don't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|wouldn't|shouldn't|couldn't|mightn't|mustn't|i'm|you're|he's|she's|it's|we're|they're)/gi;
    const contractions = text.match(contractionPattern) || [];
    const wordCount = text.split(/\s+/).length;
    if (wordCount > 50 && contractions.length < wordCount * 0.02) {
      patterns.lackOfPersonality = 0.6;
    }

    // Check for overly formal language
    const formalWords =
      /(utilize|leverage|facilitate|implement|endeavor|ascertain|commence|terminate|acquire|magnitude)/gi;
    const formalMatches = text.match(formalWords) || [];
    patterns.overlyFormal = Math.min(formalMatches.length / 10, 1);

    // Check for generic language
    const genericPhrases =
      /(very important|highly effective|greatly beneficial|significant impact|various different|many people|some individuals)/gi;
    const genericMatches = text.match(genericPhrases) || [];
    patterns.genericLanguage = Math.min(genericMatches.length / 5, 1);

    return patterns;
  }

  // Calculate overall AI probability
  calculateAIScore(patterns) {
    const weights = {
      repetitiveStructure: 0.25,
      unnaturalPhrasing: 0.3,
      lackOfPersonality: 0.2,
      overlyFormal: 0.15,
      genericLanguage: 0.1,
    };

    let score = 0;
    for (const [key, value] of Object.entries(patterns)) {
      score += value * weights[key];
    }

    return Math.round(score * 100);
  }

  // Detect using Anthropic Claude
  async detectWithAnthropic(text, customApiKey = null) {
    const apiKeyToUse = customApiKey || ANTHROPIC_API_KEY;

    if (!apiKeyToUse) {
      return { success: false, error: "No API key available" };
    }

    try {
      console.log(
        "Calling Anthropic Claude for detection with text length:",
        text.length
      );

      const anthropic = new Anthropic({
        apiKey: apiKeyToUse,
      });

      const msg = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: `You are an expert AI content detector. Analyze the text and determine if it's AI-generated or human-written.

Respond ONLY with a JSON object in this exact format:
{
  "aiPercentage": <number 0-100>,
  "isAIGenerated": <boolean>,
  "confidence": "<Low|Medium|High>",
  "reasoning": "<brief explanation>",
  "aiIndicators": ["<indicator1>", "<indicator2>", ...]
}

Look for these AI indicators:
- Repetitive sentence structures and patterns
- Overly formal or robotic language
- Generic phrases and clichés
- Lack of personal voice or contractions
- Perfect grammar without natural variations
- Common AI phrases: "delve into", "tapestry", "landscape of", "it's important to note", "moreover", "furthermore"
- Lack of emotional language or personality
- Overly structured and organized content
- Absence of colloquialisms or regional expressions
- Too many transition words
- Perfect parallel sentence structures

Look for these HUMAN indicators:
- Natural contractions (don't, can't, it's, they're)
- Personal voice ("I think", "in my experience")
- Varied sentence lengths and structures
- Emotional language ("really", "actually", "honestly")
- Natural imperfections or colloquialisms
- Conversational tone
- Specific details and examples
- Natural pauses or asides

Analyze this text:

${text}`,
          },
        ],
      });

      if (msg && msg.content && msg.content[0] && msg.content[0].text) {
        const content = msg.content[0].text;
        console.log("Anthropic Claude Response:", content);

        // Check if content is empty
        if (!content || content.trim() === "") {
          console.error("Empty response from Anthropic Claude");
          return { success: false, error: "Empty response from API" };
        }

        // Parse JSON response
        try {
          // Try to extract JSON if it's wrapped in markdown code blocks
          let jsonContent = content.trim();
          if (jsonContent.startsWith("```json")) {
            jsonContent = jsonContent
              .replace(/```json\n?/g, "")
              .replace(/```\n?/g, "")
              .trim();
          } else if (jsonContent.startsWith("```")) {
            jsonContent = jsonContent.replace(/```\n?/g, "").trim();
          }

          const result = JSON.parse(jsonContent);
          return {
            success: true,
            aiPercentage: result.aiPercentage || 0,
            isAIGenerated: result.isAIGenerated || false,
            confidence: result.confidence || "Medium",
            reasoning: result.reasoning || "",
            aiIndicators: result.aiIndicators || [],
          };
        } catch (parseError) {
          console.error(
            "Failed to parse Anthropic Claude response:",
            parseError
          );
          console.error("Raw content:", content);
          return { success: false, error: "Invalid response format" };
        }
      }

      return { success: false, error: "No response from Anthropic Claude" };
    } catch (error) {
      console.error("Anthropic Claude detection error:", error.message);
      if (error.status) {
        console.error("API Error Status:", error.status);
        console.error("API Error Data:", error.message);
      }
      return { success: false, error: error.message };
    }
  }

  // Detect using free AI detection service (GPTZero alternative)
  async detectWithFreeService(text) {
    try {
      console.log("Calling free AI detection service...");

      const response = await axios.post(
        "https://api.gptzero.me/v2/predict/text",
        {
          document: text,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": "gptzero-api-key", // Free tier
          },
          timeout: 15000,
        }
      );

      if (
        response.data &&
        response.data.documents &&
        response.data.documents[0]
      ) {
        const doc = response.data.documents[0];
        const aiPercentage = Math.round(doc.completely_generated_prob * 100);

        return {
          success: true,
          aiPercentage: aiPercentage,
          isAIGenerated: aiPercentage > 50,
          confidence:
            aiPercentage > 80 ? "High" : aiPercentage > 50 ? "Medium" : "Low",
          reasoning: `Free service detected ${aiPercentage}% AI probability`,
          aiIndicators:
            aiPercentage > 50
              ? ["AI-generated patterns detected"]
              : ["Human-like patterns detected"],
          source: "free-service",
        };
      }

      return {
        success: false,
        error: "Invalid response from free detection service",
      };
    } catch (error) {
      console.error("Free detection service error:", error.message);
      return { success: false, error: error.message };
    }
  }

  // Detect using ZeroGPT API
  async detectWithZeroGPT(text, customApiKey = null) {
    const apiKeyToUse = customApiKey || ZEROGPT_API_KEY;

    if (!apiKeyToUse) {
      return { success: false, error: "No ZeroGPT API key available" };
    }

    try {
      console.log(
        "Calling ZeroGPT API for detection with text length:",
        text.length
      );

      // Try direct ZeroGPT API first
      let response;
      try {
        response = await axios.post(
          "https://api.zerogpt.com/api/detect/detectText",
          {
            input_text: text,
          },
          {
            headers: {
              "Content-Type": "application/json",
              "X-API-KEY": apiKeyToUse,
            },
            timeout: 15000,
          }
        );
      } catch (directError) {
        console.log("Direct API failed, trying RapidAPI...");
        // Fallback to RapidAPI
        response = await axios.post(
          "https://zerogpt.p.rapidapi.com/api/v1/detectText",
          {
            input_text: text,
          },
          {
            headers: {
              "Content-Type": "application/json",
              "X-RapidAPI-Key": apiKeyToUse,
              "X-RapidAPI-Host": "zerogpt.p.rapidapi.com",
            },
            timeout: 15000,
          }
        );
      }

      if (response.data) {
        const data = response.data;
        console.log("ZeroGPT API Response:", JSON.stringify(data, null, 2));

        // Handle different response formats
        let aiPercentage = 0;
        let isAIGenerated = false;

        if (data.data && data.data.ai_probability !== undefined) {
          aiPercentage = Math.round(data.data.ai_probability * 100);
          isAIGenerated = data.data.ai_probability > 0.5;
        } else if (data.ai_probability !== undefined) {
          aiPercentage = Math.round(data.ai_probability * 100);
          isAIGenerated = data.ai_probability > 0.5;
        } else if (data.result && data.result.ai_probability !== undefined) {
          aiPercentage = Math.round(data.result.ai_probability * 100);
          isAIGenerated = data.result.ai_probability > 0.5;
        } else {
          console.log("Unexpected ZeroGPT response format:", data);
          return {
            success: false,
            error: "Unexpected response format from ZeroGPT API",
          };
        }

        return {
          success: true,
          aiPercentage: aiPercentage,
          isAIGenerated: isAIGenerated,
          confidence:
            aiPercentage > 80 ? "High" : aiPercentage > 50 ? "Medium" : "Low",
          reasoning: `ZeroGPT detected ${aiPercentage}% AI probability`,
          aiIndicators: isAIGenerated
            ? ["AI-generated patterns detected"]
            : ["Human-like patterns detected"],
          source: "zerogpt",
        };
      }

      return { success: false, error: "Invalid response from ZeroGPT API" };
    } catch (error) {
      console.error("ZeroGPT API Error:", error.message);
      if (error.response) {
        console.error("API Error Status:", error.response.status);
        console.error("API Error Data:", error.response.data);
      }
      return { success: false, error: error.message };
    }
  }

  // Detect using Google Gemini API
  async detectWithGemini(text, customApiKey = null) {
    const apiKeyToUse = customApiKey || GEMINI_API_KEY;

    if (!apiKeyToUse) {
      return { success: false, error: "No Gemini API key available" };
    }

    try {
      console.log(
        "Calling Gemini API for detection with text length:",
        text.length
      );

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKeyToUse}`,
        {
          contents: [
            {
              parts: [
                {
                  text: `You are an expert AI content detector. Analyze the text and determine if it's AI-generated or human-written.

Respond ONLY with a JSON object in this exact format:
{
  "aiPercentage": <number 0-100>,
  "isAIGenerated": <boolean>,
  "confidence": "<Low|Medium|High>",
  "reasoning": "<brief explanation>",
  "aiIndicators": ["<indicator1>", "<indicator2>", ...]
}

Look for these AI indicators:
- Repetitive sentence structures and patterns
- Overly formal or robotic language
- Generic phrases and clichés
- Lack of personal voice or contractions
- Perfect grammar without natural variations
- Common AI phrases: "delve into", "tapestry", "landscape of", "it's important to note", "moreover", "furthermore"
- Lack of emotional language or personality
- Overly structured and organized content
- Absence of colloquialisms or regional expressions
- Too many transition words
- Perfect parallel sentence structures

Look for these HUMAN indicators:
- Natural contractions (don't, can't, it's, they're)
- Personal voice ("I think", "in my experience")
- Varied sentence lengths and structures
- Emotional language ("really", "actually", "honestly")
- Natural imperfections or colloquialisms
- Conversational tone
- Specific details and examples
- Natural pauses or asides

Analyze this text:

${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 15000,
        }
      );

      if (
        response.data &&
        response.data.candidates &&
        response.data.candidates[0]
      ) {
        const candidate = response.data.candidates[0];
        if (
          candidate.content &&
          candidate.content.parts &&
          candidate.content.parts[0]
        ) {
          const content = candidate.content.parts[0].text;
          console.log("Gemini API Response:", content);

          // Check if content is empty
          if (!content || content.trim() === "") {
            console.error("Empty response from Gemini API");
            return { success: false, error: "Empty response from API" };
          }

          // Parse JSON response
          try {
            // Try to extract JSON if it's wrapped in markdown code blocks
            let jsonContent = content.trim();
            if (jsonContent.startsWith("```json")) {
              jsonContent = jsonContent
                .replace(/```json\n?/g, "")
                .replace(/```\n?/g, "")
                .trim();
            } else if (jsonContent.startsWith("```")) {
              jsonContent = jsonContent.replace(/```\n?/g, "").trim();
            }

            // Handle truncated JSON by trying to complete it
            if (!jsonContent.endsWith("}")) {
              // Try to find the last complete object
              const lastBrace = jsonContent.lastIndexOf("}");
              if (lastBrace > 0) {
                jsonContent = jsonContent.substring(0, lastBrace + 1);
              } else {
                // If no closing brace, try to add one
                jsonContent = jsonContent + "}";
              }
            }

            const result = JSON.parse(jsonContent);
            return {
              success: true,
              aiPercentage: result.aiPercentage || 0,
              isAIGenerated: result.isAIGenerated || false,
              confidence: result.confidence || "Medium",
              reasoning: result.reasoning || "",
              aiIndicators: result.aiIndicators || [],
              source: "gemini",
            };
          } catch (parseError) {
            console.error("Failed to parse Gemini API response:", parseError);
            console.error("Raw content:", content);

            // Try to extract basic info even from malformed JSON
            try {
              const aiPercentage =
                content.match(/"aiPercentage":\s*(\d+)/)?.[1] || "0";
              const isAIGenerated = content.includes('"isAIGenerated": true');
              const confidence =
                content.match(/"confidence":\s*"([^"]+)"/)?.[1] || "Medium";

              return {
                success: true,
                aiPercentage: parseInt(aiPercentage),
                isAIGenerated: isAIGenerated,
                confidence: confidence,
                reasoning: "Partial response due to truncation",
                aiIndicators: [],
                source: "gemini",
              };
            } catch (fallbackError) {
              return { success: false, error: "Invalid response format" };
            }
          }
        }
      }

      return { success: false, error: "No response from Gemini API" };
    } catch (error) {
      console.error("Gemini API Error:", error.message);
      if (error.response) {
        console.error("API Error Status:", error.response.status);
        console.error("API Error Data:", error.response.data);
      }
      return { success: false, error: error.message };
    }
  }

  // Main analysis function
  async analyzeText(text, customApiKey = null) {
    const patterns = this.analyzePatterns(text);
    let aiScore = this.calculateAIScore(patterns);
    let detectionMethod = "pattern-based";
    let anthropicResult = null;
    let zeroGPTResult = null;
    let detailedAnalysis = null;

    // Try multiple detection methods for more accurate results
    if (text.length >= 10 && text.length <= 10000) {
      console.log("Attempting AI detection methods...");

      // Try Gemini first (new primary method)
      console.log("Trying Gemini API detection...");
      const geminiResult = await this.detectWithGemini(text, customApiKey);

      if (geminiResult.success) {
        aiScore = Math.round(geminiResult.aiPercentage);
        detectionMethod = "gemini";
        detailedAnalysis = geminiResult.reasoning;
        console.log("✅ Using Gemini score:", aiScore);
      } else {
        console.log("❌ Gemini failed:", geminiResult.error);

        // Try free detection service as fallback
        console.log("Trying free AI detection service...");
        const freeResult = await this.detectWithFreeService(text);

        if (freeResult.success) {
          aiScore = Math.round(freeResult.aiPercentage);
          detectionMethod = "free-service";
          detailedAnalysis = freeResult.reasoning;
          console.log("✅ Using free service score:", aiScore);
        } else {
          console.log("❌ Free service failed:", freeResult.error);

          // Try ZeroGPT as fallback
          console.log("Trying ZeroGPT detection...");
          zeroGPTResult = await this.detectWithZeroGPT(text, customApiKey);

          if (zeroGPTResult.success) {
            aiScore = Math.round(zeroGPTResult.aiPercentage);
            detectionMethod = "zerogpt";
            detailedAnalysis = zeroGPTResult.reasoning;
            console.log("✅ Using ZeroGPT score:", aiScore);
          } else {
            console.log("❌ ZeroGPT failed:", zeroGPTResult.error);

            // Final fallback: Try Anthropic
            console.log("Trying Anthropic Claude as final fallback...");
            anthropicResult = await this.detectWithAnthropic(
              text,
              customApiKey
            );

            if (anthropicResult.success) {
              aiScore = Math.round(anthropicResult.aiPercentage);
              detectionMethod = "anthropic-claude";
              detailedAnalysis = anthropicResult.reasoning;
              console.log("✅ Using Anthropic Claude score:", aiScore);
            } else {
              console.log(
                "❌ All AI detection services failed, using pattern-based score:",
                aiScore
              );
            }
          }
        }
      }
    } else {
      console.log(
        "Text length not suitable for AI detection (needs 10-10000 chars), using pattern-based"
      );
    }

    let aiDetected = "Low";
    let confidence = "Low";

    if (aiScore >= 70) {
      aiDetected = "High";
      confidence = "High";
    } else if (aiScore >= 40) {
      aiDetected = "Medium";
      confidence = "Medium";
    }

    const issues = [];

    // Add AI indicators from Anthropic Claude if available
    if (
      anthropicResult &&
      anthropicResult.success &&
      anthropicResult.aiIndicators
    ) {
      issues.push(...anthropicResult.aiIndicators);
    }

    // Add pattern-based issues if not using AI detection or as additional context
    if (!anthropicResult || !anthropicResult.success) {
      if (patterns.repetitiveStructure > 0.5) {
        issues.push("Repetitive sentence structures detected");
      }
      if (patterns.unnaturalPhrasing > 0.5) {
        issues.push("Common AI phrases found");
      }
      if (patterns.lackOfPersonality > 0.5) {
        issues.push("Lack of natural contractions and personality");
      }
      if (patterns.overlyFormal > 0.5) {
        issues.push("Overly formal language");
      }
      if (patterns.genericLanguage > 0.5) {
        issues.push("Generic and vague language");
      }
    }

    // Use detailed analysis from Anthropic Claude detection or get additional insights
    let aiEnhancedAnalysis = detailedAnalysis;

    const result = {
      aiScore,
      aiDetected,
      confidence,
      patterns,
      issues,
      aiEnhancedAnalysis,
      wordCount: text.split(/\s+/).length,
      detectionMethod,
      anthropicData:
        anthropicResult && anthropicResult.success
          ? {
              aiPercentage: anthropicResult.aiPercentage,
              confidence: anthropicResult.confidence,
              reasoning: anthropicResult.reasoning,
            }
          : null,
      recommendation:
        aiScore > 40
          ? "Consider humanizing this content to make it more natural and engaging."
          : "Content appears relatively human-like.",
    };

    console.log("Final detection result:", {
      aiScore: result.aiScore,
      detectionMethod: result.detectionMethod,
      anthropicUsed: anthropicResult?.success || false,
    });

    return result;
  }
}

module.exports = new DetectorService();
