class SEOService {
  // Analyze keyword density
  analyzeKeywordDensity(text, keywords) {
    const wordCount = text.split(/\s+/).length;
    const keywordAnalysis = [];

    keywords.forEach((keyword) => {
      const regex = new RegExp(keyword, "gi");
      const matches = text.match(regex) || [];
      const count = matches.length;
      const density = ((count / wordCount) * 100).toFixed(2);

      let status = "optimal";
      if (density < 0.5) status = "too-low";
      else if (density > 3) status = "too-high";

      keywordAnalysis.push({
        keyword,
        count,
        density: parseFloat(density),
        status,
      });
    });

    return keywordAnalysis;
  }

  // Analyze readability
  analyzeReadability(text) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const words = text.split(/\s+/);
    const wordCount = words.length;
    const sentenceCount = sentences.length;

    // Calculate average sentence length
    const avgSentenceLength = sentenceCount > 0 ? wordCount / sentenceCount : 0;

    // Calculate average word length
    const totalChars = words.reduce((sum, word) => sum + word.length, 0);
    const avgWordLength = wordCount > 0 ? totalChars / wordCount : 0;

    // Simple readability score (Flesch Reading Ease approximation)
    const readabilityScore =
      206.835 - 1.015 * avgSentenceLength - 84.6 * (totalChars / wordCount / 5);

    let readabilityLevel = "Hard";
    let recommendation = "Simplify sentences and use shorter words";

    if (readabilityScore >= 70) {
      readabilityLevel = "Easy";
      recommendation = "Great! Content is easy to read";
    } else if (readabilityScore >= 50) {
      readabilityLevel = "Medium";
      recommendation = "Good readability, minor improvements possible";
    } else if (readabilityScore >= 30) {
      readabilityLevel = "Difficult";
      recommendation = "Simplify some sentences";
    }

    return {
      avgSentenceLength: avgSentenceLength.toFixed(1),
      avgWordLength: avgWordLength.toFixed(1),
      readabilityScore: Math.max(0, Math.min(100, readabilityScore)).toFixed(1),
      readabilityLevel,
      recommendation,
    };
  }

  // Analyze content structure
  analyzeStructure(text) {
    const wordCount = text.split(/\s+/).length;
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);

    // Check for headings (basic detection)
    const hasHeadings =
      /^#{1,6}\s+.+$/m.test(text) || /^[A-Z][^.!?]*$/m.test(text);

    return {
      wordCount,
      sentenceCount: sentences.length,
      paragraphCount: paragraphs.length,
      hasHeadings,
      avgWordsPerParagraph:
        paragraphs.length > 0 ? (wordCount / paragraphs.length).toFixed(1) : 0,
    };
  }

  // Check for SEO best practices
  checkSEOBestPractices(text, keywords) {
    const issues = [];
    const recommendations = [];

    const wordCount = text.split(/\s+/).length;

    // Word count check
    if (wordCount < 300) {
      issues.push("Content is too short (less than 300 words)");
      recommendations.push("Aim for at least 300-500 words for better SEO");
    } else if (wordCount > 2500) {
      issues.push("Content might be too long for some audiences");
      recommendations.push("Consider breaking into multiple pages or sections");
    }

    // Paragraph length check
    const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);
    const longParagraphs = paragraphs.filter(
      (p) => p.split(/\s+/).length > 150
    );
    if (longParagraphs.length > 0) {
      issues.push(`${longParagraphs.length} paragraph(s) are too long`);
      recommendations.push(
        "Break long paragraphs into smaller chunks (3-5 sentences)"
      );
    }

    // Sentence length check
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const longSentences = sentences.filter((s) => s.split(/\s+/).length > 25);
    if (longSentences.length > sentences.length * 0.3) {
      issues.push("Too many long sentences");
      recommendations.push("Use shorter sentences for better readability");
    }

    // Keyword usage
    if (keywords.length === 0) {
      recommendations.push("Add target keywords to optimize for SEO");
    }

    // Transition words
    const transitionWords =
      /(however|therefore|moreover|furthermore|additionally|consequently|meanwhile|thus|hence)/gi;
    const transitionCount = (text.match(transitionWords) || []).length;
    if (transitionCount < sentences.length * 0.1) {
      recommendations.push("Add more transition words to improve flow");
    }

    return { issues, recommendations };
  }

  // Main SEO analysis function
  async analyzeSEO(text, keywords = []) {
    const keywordAnalysis =
      keywords.length > 0 ? this.analyzeKeywordDensity(text, keywords) : [];
    const readability = this.analyzeReadability(text);
    const structure = this.analyzeStructure(text);
    const bestPractices = this.checkSEOBestPractices(text, keywords);

    // Calculate overall SEO score
    let score = 100;

    // Deduct points for issues
    if (structure.wordCount < 300) score -= 20;
    if (structure.wordCount > 2500) score -= 10;
    if (readability.readabilityLevel === "Hard") score -= 15;
    if (readability.readabilityLevel === "Difficult") score -= 10;
    if (!structure.hasHeadings) score -= 10;

    // Keyword issues
    keywordAnalysis.forEach((kw) => {
      if (kw.status === "too-low") score -= 5;
      if (kw.status === "too-high") score -= 10;
    });

    score = Math.max(0, score);

    let scoreRating = "Poor";
    if (score >= 90) scoreRating = "Excellent";
    else if (score >= 75) scoreRating = "Good";
    else if (score >= 60) scoreRating = "Fair";

    return {
      seoScore: score,
      scoreRating,
      structure,
      readability,
      keywordAnalysis,
      issues: bestPractices.issues,
      recommendations: bestPractices.recommendations,
      summary: this.generateSummary(
        score,
        structure,
        readability,
        keywordAnalysis
      ),
    };
  }

  generateSummary(score, structure, readability, keywordAnalysis) {
    const summary = [];

    summary.push(
      `Your content has ${structure.wordCount} words and a readability level of ${readability.readabilityLevel}.`
    );

    if (score >= 75) {
      summary.push("Your content is well-optimized for SEO!");
    } else if (score >= 60) {
      summary.push("Your content is decent but could use some improvements.");
    } else {
      summary.push("Your content needs significant SEO optimization.");
    }

    if (keywordAnalysis.length > 0) {
      const optimized = keywordAnalysis.filter(
        (kw) => kw.status === "optimal"
      ).length;
      summary.push(
        `${optimized} out of ${keywordAnalysis.length} keywords are optimally used.`
      );
    }

    return summary.join(" ");
  }
}

module.exports = new SEOService();
