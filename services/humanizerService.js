const Anthropic = require("@anthropic-ai/sdk");
const axios = require("axios");
const dotenv = require("dotenv");

dotenv.config({ path: "./config.env" });

// API configuration
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

class HumanizerService {
  // Rule-based humanization (fallback if no API)
  humanizeBasic(text) {
    let humanized = text;

    // Replace formal words with casual equivalents
    const replacements = {
      utilize: "use",
      leverage: "use",
      facilitate: "help",
      implement: "use",
      endeavor: "try",
      ascertain: "find out",
      commence: "start",
      terminate: "end",
      acquire: "get",
      magnitude: "size",
      "business process outsourcing": "BPO",
      "third-party service provider": "outside company",
      "operational costs": "running costs",
      "core business goals": "main goals",
      "non-core functions": "side tasks",
    };

    for (const [formal, casual] of Object.entries(replacements)) {
      const regex = new RegExp(`\\b${formal}\\b`, "gi");
      humanized = humanized.replace(regex, casual);
    }

    // Remove overly formal phrases and AI patterns
    humanized = humanized.replace(
      /It is (important|crucial|essential|vital) to (note|mention|understand) that/gi,
      "I think it's worth noting that"
    );
    humanized = humanized.replace(/In conclusion,/gi, "So,");
    humanized = humanized.replace(/Moreover,/gi, "Also,");
    humanized = humanized.replace(/Furthermore,/gi, "Plus,");
    humanized = humanized.replace(/Additionally,/gi, "Also,");
    humanized = humanized.replace(/delve into/gi, "look into");
    humanized = humanized.replace(/tapestry of/gi, "mix of");
    humanized = humanized.replace(/landscape of/gi, "world of");

    // Add contractions extensively
    humanized = humanized.replace(/\bdo not\b/gi, "don't");
    humanized = humanized.replace(/\bcannot\b/gi, "can't");
    humanized = humanized.replace(/\bwill not\b/gi, "won't");
    humanized = humanized.replace(/\bit is\b/gi, "it's");
    humanized = humanized.replace(/\bthat is\b/gi, "that's");
    humanized = humanized.replace(/\bthey are\b/gi, "they're");
    humanized = humanized.replace(/\bwe are\b/gi, "we're");
    humanized = humanized.replace(/\byou are\b/gi, "you're");
    humanized = humanized.replace(/\bI am\b/gi, "I'm");
    humanized = humanized.replace(/\bI have\b/gi, "I've");
    humanized = humanized.replace(/\bI will\b/gi, "I'll");

    // Add human voice and personality
    humanized = humanized.replace(/Companies often/gi, "Companies usually");
    humanized = humanized.replace(/This allows/gi, "This lets");
    humanized = humanized.replace(/In order to/gi, "To");
    humanized = humanized.replace(/Due to the fact that/gi, "Since");
    humanized = humanized.replace(/Business Process Outsourcing/gi, "BPO");
    humanized = humanized.replace(
      /third-party service provider/gi,
      "outside company"
    );
    humanized = humanized.replace(/operational costs/gi, "running costs");
    humanized = humanized.replace(/core business goals/gi, "main goals");
    humanized = humanized.replace(/non-core functions/gi, "side tasks");
    humanized = humanized.replace(/greater efficiency/gi, "better results");
    humanized = humanized.replace(/achieve in-house/gi, "do themselves");

    // Add more contractions and informal language
    humanized = humanized.replace(/\bwe have\b/gi, "we've");
    humanized = humanized.replace(/\bthey have\b/gi, "they've");
    humanized = humanized.replace(/\byou have\b/gi, "you've");
    humanized = humanized.replace(/\bI would\b/gi, "I'd");
    humanized = humanized.replace(/\bwe would\b/gi, "we'd");
    humanized = humanized.replace(/\bthey would\b/gi, "they'd");

    // Add conversational elements
    humanized = humanized.replace(/\. ([A-Z])/g, (match, letter) => {
      const random = Math.random();
      if (random < 0.4) {
        return `. Well, ${letter.toLowerCase()}`;
      } else if (random < 0.6) {
        return `. So ${letter.toLowerCase()}`;
      } else if (random < 0.8) {
        return `. You see, ${letter.toLowerCase()}`;
      }
      return match;
    });

    // Add some uncertainty and personal voice
    humanized = humanized.replace(/Companies/gi, (match, offset) => {
      if (offset === 0 || Math.random() < 0.3) {
        return "I think companies";
      }
      return match;
    });

    // Add some natural variations
    if (humanized.includes(".")) {
      humanized = humanized.replace(/\. /g, ". ");
      // Occasionally add conversational elements
      humanized = humanized.replace(/\. ([A-Z])/g, (match, letter) => {
        if (Math.random() < 0.3) {
          return `. Actually, ${letter.toLowerCase()}`;
        }
        return match;
      });
    }

    // Clean up extra spaces
    humanized = humanized.replace(/\s+/g, " ").trim();

    return humanized;
  }

  // Post-process humanization to make it even more human-like
  postProcessHumanization(text, grammarStyle = "grammatical") {
    let processed = text;

    // Add more contractions
    processed = processed.replace(/\bwe are\b/gi, "we're");
    processed = processed.replace(/\bthey are\b/gi, "they're");
    processed = processed.replace(/\byou are\b/gi, "you're");
    processed = processed.replace(/\bI am\b/gi, "I'm");
    processed = processed.replace(/\bwe have\b/gi, "we've");
    processed = processed.replace(/\bthey have\b/gi, "they've");
    processed = processed.replace(/\byou have\b/gi, "you've");
    processed = processed.replace(/\bI have\b/gi, "I've");
    processed = processed.replace(/\bwe will\b/gi, "we'll");
    processed = processed.replace(/\bthey will\b/gi, "they'll");
    processed = processed.replace(/\byou will\b/gi, "you'll");
    processed = processed.replace(/\bI will\b/gi, "I'll");
    processed = processed.replace(/\bthat is\b/gi, "that's");
    processed = processed.replace(/\bwhat is\b/gi, "what's");
    processed = processed.replace(/\bhere is\b/gi, "here's");
    processed = processed.replace(/\bthere is\b/gi, "there's");
    processed = processed.replace(/\bwhere is\b/gi, "where's");
    processed = processed.replace(/\bwho is\b/gi, "who's");
    processed = processed.replace(/\bhow is\b/gi, "how's");
    processed = processed.replace(/\bwhen is\b/gi, "when's");
    processed = processed.replace(/\bwhy is\b/gi, "why's");

    // Add filler words and conversational elements
    processed = processed.replace(/\. ([A-Z])/g, (match, letter) => {
      const random = Math.random();
      if (random < 0.2) {
        return `. Well, ${letter.toLowerCase()}`;
      } else if (random < 0.4) {
        return `. So ${letter.toLowerCase()}`;
      } else if (random < 0.6) {
        return `. You know, ${letter.toLowerCase()}`;
      } else if (random < 0.8) {
        return `. Actually, ${letter.toLowerCase()}`;
      }
      return match;
    });

    // Add some uncertainty and personal voice
    processed = processed.replace(/This is/gi, (match, offset) => {
      if (offset === 0 || Math.random() < 0.3) {
        return "I think this is";
      }
      return match;
    });

    processed = processed.replace(/Companies/gi, (match, offset) => {
      if (offset === 0 || Math.random() < 0.3) {
        return "I think companies";
      }
      return match;
    });

    // Add some informal language
    processed = processed.replace(/\bvery\b/gi, (match) => {
      const alternatives = ["really", "pretty", "quite", "super"];
      return alternatives[Math.floor(Math.random() * alternatives.length)];
    });

    processed = processed.replace(/\bimportant\b/gi, (match) => {
      const alternatives = ["big", "huge", "major", "key"];
      return alternatives[Math.floor(Math.random() * alternatives.length)];
    });

    // Add some natural sentence starters (but keep proper grammar)
    processed = processed.replace(/^([A-Z][a-z]+)/gm, (match) => {
      const random = Math.random();
      if (random < 0.1) {
        return `And ${match.toLowerCase()}`;
      } else if (random < 0.2) {
        return `But ${match.toLowerCase()}`;
      } else if (random < 0.3) {
        return `So ${match.toLowerCase()}`;
      } else if (random < 0.4) {
        return `Well, ${match.toLowerCase()}`;
      } else if (random < 0.5) {
        return `You know, ${match.toLowerCase()}`;
      }
      return match;
    });

    // Add some natural pauses and asides (but avoid dashes in words)
    processed = processed.replace(/\. /g, (match) => {
      const random = Math.random();
      if (random < 0.15) {
        return "... ";
      } else if (random < 0.25) {
        return " (you know what I mean?) ";
      }
      return match;
    });

    // Add more regional expressions and informal language
    processed = processed.replace(/\bgoing to\b/gi, "gonna");
    processed = processed.replace(/\bwant to\b/gi, "wanna");
    processed = processed.replace(/\bgot to\b/gi, "gotta");
    processed = processed.replace(/\bkind of\b/gi, "kinda");
    processed = processed.replace(/\bsort of\b/gi, "sorta");
    processed = processed.replace(/\byou all\b/gi, "y'all");

    // Remove AI-like patterns that are commonly detected
    processed = processed.replace(/\*([^*]+)\*/g, "$1"); // Remove asterisks around words
    processed = processed.replace(/\?/g, ""); // Remove question marks
    processed = processed.replace(/,\s+/g, ","); // Remove spaces after commas
    processed = processed.replace(/\s+,/g, ","); // Remove spaces before commas
    processed = processed.replace(/,\s+/g, ","); // Remove spaces after commas again
    processed = processed.replace(/No robot vibes here, promise/gi, "");
    processed = processed.replace(
      /spilled their thoughts/gi,
      "shared their ideas"
    );
    processed = processed.replace(/here's the kicker/gi, "here's what's cool");
    processed = processed.replace(/haha/gi, "");
    processed = processed.replace(
      /You know what I mean\?/g,
      (match, offset) => {
        // Only keep every 3rd occurrence to avoid repetition
        const occurrences = (
          processed.substring(0, offset).match(/You know what I mean\?/g) || []
        ).length;
        return occurrences % 3 === 0 ? match : "";
      }
    );

    // Add more personal voice
    processed = processed.replace(/\bThis is\b/gi, (match, offset) => {
      if (offset === 0 || Math.random() < 0.4) {
        return "I think this is";
      }
      return match;
    });

    processed = processed.replace(/\bIt is\b/gi, (match, offset) => {
      if (offset === 0 || Math.random() < 0.4) {
        return "I believe it's";
      }
      return match;
    });

    // Add rhetorical questions (but keep it natural)
    processed = processed.replace(/\.$/gm, (match) => {
      const random = Math.random();
      if (random < 0.1) {
        return "?Right?";
      } else if (random < 0.2) {
        return ".You know what I mean,";
      } else if (random < 0.3) {
        return ".Makes sense,";
      }
      return match;
    });

    // Apply grammar style specific processing
    if (grammarStyle === "grammatical") {
      // Clean up any problematic dashes in words
      processed = processed.replace(/([a-zA-Z])—([a-zA-Z])/g, "$1 $2");
      processed = processed.replace(/([a-zA-Z])-([a-zA-Z])/g, "$1 $2");

      // Clean up extra spaces and ensure proper grammar
      processed = processed.replace(/\s+/g, " ");
      processed = processed.replace(/\s+([,.!?])/g, "$1");
      processed = processed.replace(/([,.!?])([A-Z])/g, "$1 $2");

      // Final cleanup for specific formatting requirements
      processed = processed.replace(/\*([^*]+)\*/g, "$1"); // Remove any remaining asterisks
      processed = processed.replace(/\?/g, ""); // Remove any remaining question marks
      processed = processed.replace(/,\s+/g, ","); // Remove spaces after commas
      processed = processed.replace(/\s+,/g, ","); // Remove spaces before commas

      // Reduce aggressive elements for grammatical style
      processed = processed.replace(/\. Well, /g, ". ");
      processed = processed.replace(/\. So /g, ". ");
      processed = processed.replace(/\. You know, /g, ". ");
      processed = processed.replace(/\. Actually, /g, ". ");
    } else {
      // Natural style - keep more human imperfections
      // Clean up only problematic dashes in words
      processed = processed.replace(/([a-zA-Z])—([a-zA-Z])/g, "$1 $2");
      processed = processed.replace(/([a-zA-Z])-([a-zA-Z])/g, "$1 $2");

      // Basic cleanup but keep natural flow
      processed = processed.replace(/\s+/g, " ");
      processed = processed.replace(/\s+([,.!?])/g, "$1");

      // Final cleanup for specific formatting requirements
      processed = processed.replace(/\*([^*]+)\*/g, "$1"); // Remove any remaining asterisks
      processed = processed.replace(/\?/g, ""); // Remove any remaining question marks
      processed = processed.replace(/,\s+/g, ","); // Remove spaces after commas
      processed = processed.replace(/\s+,/g, ","); // Remove spaces before commas
    }

    return processed;
  }

  // AI-powered humanization using Anthropic Claude
  async humanizeWithAI(
    text,
    tone,
    customApiKey = null,
    grammarStyle = "grammatical"
  ) {
    const toneDescriptions = {
      professional: "professional yet conversational and natural",
      casual: "casual, friendly, and conversational",
      conversational: "warm, engaging, and conversational",
      creative: "creative, engaging, and unique",
      formal: "formal but human and authentic",
    };

    const systemPrompt = `You are an expert at making AI text sound completely human. Rewrite this text to be 100% undetectable by AI detectors.

CRITICAL REQUIREMENTS:
1. Use TONS of contractions: don't, can't, it's, they're, we've, you're, I'm, won't, shouldn't, couldn't, I'd, we'd, they'd, you'd, that's, what's, here's, there's
2. Add personal voice constantly: "I think", "honestly", "personally", "from my experience", "I've noticed", "I believe", "I guess", "I suppose"
3. Use emotional language: "really", "actually", "honestly", "surprisingly", "amazingly", "unfortunately", "sadly", "luckily", "awesome", "cool", "crazy", "insane"
4. Add conversational elements: "you know", "you see", "basically", "kind of", "sort of", "like", "well", "so", "right", "makes sense", "get it", "see what I mean", "follow me"
5. Use informal language: "stuff", "things", "guy", "awesome", "cool", "sucks", "crazy", "insane", "gonna", "wanna", "gotta", "kinda", "sorta"
6. Add uncertainty: "maybe", "probably", "seems like", "appears to be", "I guess", "I suppose", "I think", "might be"
7. Use incomplete thoughts: "I mean...", "It's like...", "You know how...", "Well..."
8. Add conversational statements: "Right", "You know what I mean", "Makes sense", "Get it"
9. Use sentence fragments: "Like this", "You know", "Right"
10. Add natural pauses: "...", "you know what I mean?", "actually"
11. Remove ALL AI patterns: "delve into", "tapestry of", "landscape of", "it's important to note", "moreover", "furthermore", "additionally", "in conclusion", "therefore"
12. Vary sentence length dramatically: Mix very short (3-5 words) with medium and long sentences
13. Add regional expressions: "y'all", "gonna", "wanna", "gotta", "kinda", "sorta"
14. Include personal anecdotes: "I remember when", "I once saw", "back in the day", "I've seen this happen"
15. Use active voice: "We do this" not "This is done"
16. Add specific details: "about 70%", "roughly 3 years ago", "maybe 5-10 companies", "around 2-3 times"
17. Break grammar rules occasionally: Start sentences with "And" or "But"
18. Add filler words: "well", "so", "you see", "basically", "kind of", "sort of", "like", "you know"
19. NEVER use asterisks (*) around words for emphasis - use natural emphasis with words like "really", "actually", "totally", "completely"
20. NEVER use question marks (?) - avoid rhetorical questions and conversational queries
21. NEVER put spaces after commas - use commas directly without spaces
22. Avoid repetitive phrases like "you know what I mean?" - vary the conversational elements
23. Don't use phrases like "No robot vibes here, promise" or "spilled their thoughts" - these sound too AI-like
24. Avoid overusing "honestly", "actually", "really" - use them sparingly and naturally
25. Don't use "haha" or excessive exclamation marks - keep it natural
26. Avoid phrases like "here's the kicker" - use more natural transitions
27. Don't over-explain or be too meta about the writing process

TONE: ${toneDescriptions[tone] || "natural and engaging"}

Make it sound like a real human wrote it with their own voice, personality, and natural imperfections. Be extremely aggressive in making it human-like.`;

    const apiKeyToUse = customApiKey || ANTHROPIC_API_KEY;

    try {
      const anthropic = new Anthropic({
        apiKey: apiKeyToUse,
      });

      const msg = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: Math.min(Math.ceil(text.length * 2), 4000),
        messages: [
          {
            role: "user",
            content: `${systemPrompt}\n\nText to humanize:\n\n${text}`,
          },
        ],
      });

      if (msg && msg.content && msg.content[0] && msg.content[0].text) {
        const content = msg.content[0].text;
        if (!content || content.trim() === "") {
          throw new Error("Empty response from Anthropic Claude API");
        }
        return content.trim();
      }

      throw new Error("No response from Anthropic Claude API");
    } catch (error) {
      console.error("Humanizer API Error:", error.message);
      if (error.status) {
        console.error("API Error Status:", error.status);
        console.error("API Error Data:", error.message);
      }
      throw new Error(`Anthropic Claude API error: ${error.message}`);
    }
  }

  // AI-powered humanization using Google Gemini
  async humanizeWithGemini(
    text,
    tone,
    customApiKey = null,
    grammarStyle = "grammatical"
  ) {
    const toneDescriptions = {
      professional: "professional yet conversational and natural",
      casual: "casual, friendly, and conversational",
      conversational: "warm, engaging, and conversational",
      creative: "creative, engaging, and unique",
      formal: "formal but human and authentic",
    };

    const systemPrompt = `You are an expert at making AI text sound completely human. Rewrite this text to be 100% undetectable by AI detectors.

CRITICAL REQUIREMENTS:
1. Use TONS of contractions: don't, can't, it's, they're, we've, you're, I'm, won't, shouldn't, couldn't, I'd, we'd, they'd, you'd, that's, what's, here's, there's
2. Add personal voice constantly: "I think", "honestly", "personally", "from my experience", "I've noticed", "I believe", "I guess", "I suppose"
3. Use emotional language: "really", "actually", "honestly", "surprisingly", "amazingly", "unfortunately", "sadly", "luckily", "awesome", "cool", "crazy", "insane"
4. Add conversational elements: "you know", "you see", "basically", "kind of", "sort of", "like", "well", "so", "right", "makes sense", "get it", "see what I mean", "follow me"
5. Use informal language: "stuff", "things", "guy", "awesome", "cool", "sucks", "crazy", "insane", "gonna", "wanna", "gotta", "kinda", "sorta"
6. Add uncertainty: "maybe", "probably", "seems like", "appears to be", "I guess", "I suppose", "I think", "might be"
7. Use incomplete thoughts: "I mean...", "It's like...", "You know how...", "Well..."
8. Add conversational statements: "Right", "You know what I mean", "Makes sense", "Get it"
9. Use sentence fragments: "Like this", "You know", "Right"
10. Add natural pauses: "...", "you know what I mean?", "actually"
11. Remove ALL AI patterns: "delve into", "tapestry of", "landscape of", "it's important to note", "moreover", "furthermore", "additionally", "in conclusion", "therefore"
12. Vary sentence length dramatically: Mix very short (3-5 words) with medium and long sentences
13. Add regional expressions: "y'all", "gonna", "wanna", "gotta", "kinda", "sorta"
14. Include personal anecdotes: "I remember when", "I once saw", "back in the day", "I've seen this happen"
15. Use active voice: "We do this" not "This is done"
16. Add specific details: "about 70%", "roughly 3 years ago", "maybe 5-10 companies", "around 2-3 times"
17. Break grammar rules occasionally: Start sentences with "And" or "But"
18. Add filler words: "well", "so", "you see", "basically", "kind of", "sort of", "like", "you know"
19. NEVER use asterisks (*) around words for emphasis - use natural emphasis with words like "really", "actually", "totally", "completely"
20. NEVER use question marks (?) - avoid rhetorical questions and conversational queries
21. NEVER put spaces after commas - use commas directly without spaces
22. Avoid repetitive phrases like "you know what I mean?" - vary the conversational elements
23. Don't use phrases like "No robot vibes here, promise" or "spilled their thoughts" - these sound too AI-like
24. Avoid overusing "honestly", "actually", "really" - use them sparingly and naturally
25. Don't use "haha" or excessive exclamation marks - keep it natural
26. Avoid phrases like "here's the kicker" - use more natural transitions
27. Don't over-explain or be too meta about the writing process

TONE: ${toneDescriptions[tone] || "natural and engaging"}

Make it sound like a real human wrote it with their own voice, personality, and natural imperfections. Be extremely aggressive in making it human-like.`;

    const apiKeyToUse = customApiKey || GEMINI_API_KEY;

    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKeyToUse}`,
        {
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nText to humanize:\n\n${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 8000,
            responseMimeType: "text/plain",
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 30000,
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

          if (!content || content.trim() === "") {
            throw new Error("Empty response from Gemini API");
          }
          return content.trim();
        } else {
          throw new Error("No content parts in Gemini API response");
        }
      }

      throw new Error("No response from Gemini API");
    } catch (error) {
      console.error("Gemini Humanizer API Error:", error.message);
      if (error.response) {
        console.error("API Error Status:", error.response.status);
        console.error("API Error Data:", error.response.data);
      }
      throw new Error(`Gemini API error: ${error.message}`);
    }
  }

  // Main humanization function
  async humanizeText(
    text,
    tone = "professional",
    customApiKey = null,
    grammarStyle = "grammatical"
  ) {
    // Try Gemini first if API key is available
    if (GEMINI_API_KEY || customApiKey) {
      try {
        let humanizedText = await this.humanizeWithGemini(
          text,
          tone,
          customApiKey,
          grammarStyle
        );

        // Apply additional post-processing to make it even more human-like
        humanizedText = this.postProcessHumanization(
          humanizedText,
          grammarStyle
        );

        // Test the humanized text with detection
        let detectionResult = null;
        try {
          const DetectorService = require("./detectorService");
          detectionResult = await DetectorService.analyzeText(
            humanizedText,
            customApiKey
          );

          // If the AI score is still high (>50%), try multiple approaches
          if (detectionResult.aiScore > 50) {
            console.log(
              `First attempt AI score: ${detectionResult.aiScore}%, trying multiple approaches...`
            );

            const approaches = [
              { tone: "casual", name: "casual" },
              { tone: "conversational", name: "conversational" },
              { tone: "creative", name: "creative" },
            ];

            let bestResult = detectionResult;
            let bestText = humanizedText;

            for (const approach of approaches) {
              try {
                console.log(`Trying ${approach.name} approach...`);
                const approachText = await this.humanizeWithGemini(
                  text,
                  approach.tone,
                  customApiKey,
                  grammarStyle
                );
                const processedApproach = this.postProcessHumanization(
                  approachText,
                  grammarStyle
                );

                const approachResult = await DetectorService.analyzeText(
                  processedApproach,
                  customApiKey
                );

                if (approachResult.aiScore < bestResult.aiScore) {
                  console.log(
                    `${approach.name} approach better: ${approachResult.aiScore}% vs ${bestResult.aiScore}%`
                  );
                  bestResult = approachResult;
                  bestText = processedApproach;
                }
              } catch (error) {
                console.log(
                  `Error with ${approach.name} approach:`,
                  error.message
                );
              }
            }

            humanizedText = bestText;
            detectionResult = bestResult;
          }
        } catch (detectionError) {
          console.log("Could not test humanized text:", detectionError.message);
        }

        return {
          originalText: text,
          humanizedText,
          tone,
          method: "ai-powered-gemini",
          improvements: [
             "Added personality and voice",
            "Removed robotic AI phrases",
            "Varied sentence structure",
            "Optimized for SEO and readability",
          ],
          detectionTest: detectionResult
            ? {
                aiScore: detectionResult.aiScore,
                aiDetected: detectionResult.aiDetected,
                confidence: detectionResult.confidence,
              }
            : null,
        };
      } catch (error) {
        console.log(
          "Gemini humanization failed, trying Anthropic fallback:",
          error.message
        );
      }
    }

    // Fallback to Anthropic if Gemini fails or no Gemini key
    if (ANTHROPIC_API_KEY) {
      try {
        let humanizedText = await this.humanizeWithAI(
          text,
          tone,
          customApiKey,
          grammarStyle
        );

        // Apply additional post-processing to make it even more human-like
        humanizedText = this.postProcessHumanization(
          humanizedText,
          grammarStyle
        );

        // Test the humanized text with detection
        let detectionResult = null;
        try {
          const DetectorService = require("./detectorService");
          detectionResult = await DetectorService.analyzeText(
            humanizedText,
            customApiKey
          );

          // If the AI score is still high (>50%), try multiple approaches
          if (detectionResult.aiScore > 50) {
            console.log(
              `First attempt AI score: ${detectionResult.aiScore}%, trying multiple approaches...`
            );

            const approaches = [
              { tone: "casual", name: "casual" },
              { tone: "conversational", name: "conversational" },
              { tone: "creative", name: "creative" },
            ];

            let bestResult = detectionResult;
            let bestText = humanizedText;

            for (const approach of approaches) {
              try {
                console.log(`Trying ${approach.name} approach...`);
                const approachText = await this.humanizeWithAI(
                  text,
                  approach.tone,
                  customApiKey,
                  grammarStyle
                );
                const processedApproach = this.postProcessHumanization(
                  approachText,
                  grammarStyle
                );

                const approachResult = await DetectorService.analyzeText(
                  processedApproach,
                  customApiKey
                );

                if (approachResult.aiScore < bestResult.aiScore) {
                  console.log(
                    `${approach.name} approach better: ${approachResult.aiScore}% vs ${bestResult.aiScore}%`
                  );
                  bestResult = approachResult;
                  bestText = processedApproach;
                }
              } catch (error) {
                console.log(
                  `Error with ${approach.name} approach:`,
                  error.message
                );
              }
            }

            humanizedText = bestText;
            detectionResult = bestResult;
          }
        } catch (detectionError) {
          console.log("Could not test humanized text:", detectionError.message);
        }

        return {
          originalText: text,
          humanizedText,
          tone,
          method: "ai-powered-anthropic",
          improvements: [
            "Added personality and voice",
            "Removed robotic AI phrases",
            "Varied sentence structure",
            "Optimized for SEO and readability",
          ],
          detectionTest: detectionResult
            ? {
                aiScore: detectionResult.aiScore,
                aiDetected: detectionResult.aiDetected,
                confidence: detectionResult.confidence,
              }
            : null,
        };
      } catch (error) {
        // Fallback to basic humanization on API error
        const humanizedText = this.humanizeBasic(text);
        return {
          originalText: text,
          humanizedText,
          tone,
          method: "rule-based-fallback",
          improvements: [
            "Replaced formal words",
            "Added contractions",
            "Simplified phrases",
          ],
          error: error.message,
        };
      }
    }

    // Final fallback to basic humanization if no API keys available
    const humanizedText = this.humanizeBasic(text);
    return {
      originalText: text,
      humanizedText,
      tone,
      method: "rule-based",
      improvements: [
        "Replaced formal words with casual equivalents",
        "Added contractions",
        "Simplified phrases",
        "Note: For better results, add your API keys in config.env",
      ],
    };
  }
}

module.exports = new HumanizerService();
