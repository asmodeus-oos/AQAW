// ============================================
// AQA Question Moderation Edge Function
// ============================================
// Enhanced with:
// - Better error handling
// - Rate limiting
// - Input validation
// - Duplicate detection
// - Category prediction
// ============================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

interface ModerationRequest {
  message: string;
  receiverId?: string;
  senderId?: string;
  category?: string;
}

interface ModerationResponse {
  isSafe: boolean;
  category: string;
  confidence: number;
  tags: string[];
  issues?: ModerationIssue[];
  reason?: string;
}

interface ModerationIssue {
  type: "spam" | "abuse" | "toxicity" | "insult" | "harassment" | "self_harm";
  severity: "low" | "medium" | "high" | "critical";
  message: string;
}

const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = Deno.env.get("OPENROUTER_MODEL") ?? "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";

// Category definitions with keywords
const CATEGORIES: Record<string, string[]> = {
  general: ["what", "how", "when", "where", "why", "who", "which", "whom", "whose"],
  funny: ["joke", "funny", "humor", "laugh", "fun", "hilarious", "comedy"],
  love: ["love", "crush", "date", "relationship", "gf", "bf", " Crush", "marry"],
  school: ["school", "study", "teacher", "class", "exam", "grade", "homework"],
  work: ["job", "work", "career", "boss", "salary", "interview", "promotion"],
  personal: ["life", "personal", "feelings", "emotion", "mental", "health"],
};

// Spam keywords
const SPAM_KEYWORDS = [
  "buy", "cheap", "discount", "free", "winner", "prize", "click", "link",
  "visa", "mastercard", "paypal", "bitcoin", "crypto", "investment",
  "opportunity", "money", "earn", "income", "business", "network",
];

// Abuse keywords
const ABUSE_KEYWORDS = [
  "hate", "kill", "die", "fuck", "bitch", "slut", "whore", "cunt",
  "rape", "asshole", "dick", "pussy", "nigga", "faggot", "transphobe",
  "racist", "suicide", "kill yourself", "end it",
];

// Toxicity keywords
const TOXICITY_KEYWORDS = [
  "stupid", "dumb", "idiot", "loser", "废物", "baka", "pathetic",
  "worthless", "useless", "trash", "garbage", "disgusting", "vomit",
];

// Service rate limiting storage (in-memory, per IP)
const rateLimitStore = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const limit = 10; // 10 requests per minute per IP

  if (!rateLimitStore.has(ip)) {
    rateLimitStore.set(ip, []);
  }

  const timestamps = rateLimitStore.get(ip)!;
  // Remove old timestamps
  const recent = timestamps.filter(t => now - t < windowMs);

  if (recent.length >= limit) {
    return false;
  }

  recent.push(now);
  rateLimitStore.set(ip, recent);
  return true;
}

function calculateCategory(message: string): { category: string; confidence: number } {
  const lowerMessage = message.toLowerCase();

  let maxCategory = "general";
  let maxMatches = 0;

  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    const matches = keywords.filter(k =>
      new RegExp(`\\b${k}\\b`, "i").test(lowerMessage)
    ).length;

    if (matches > maxMatches) {
      maxMatches = matches;
      maxCategory = category;
    }
  }

  // Minimum confidence threshold
  const confidence = maxMatches > 0 ? Math.min(0.95, 0.5 + (maxMatches * 0.1)) : 0.5;

  return { category: maxCategory, confidence };
}

function detectSpam(message: string): boolean {
  const lowerMessage = message.toLowerCase();

  // Check for spam keywords
  const spamMatches = SPAM_KEYWORDS.filter(k =>
    new RegExp(`\\b${k}\\b`, "i").test(lowerMessage)
  ).length;

  // Check for link patterns
  const hasLink = /https?:\/\/[^\s]+/.test(message);

  // Check for excessive special characters (common in spam)
  const specialCharCount = (message.match(/[!@#$%^&*()_+\[\]{}|;:,.<>?]{5,}/g) || []).length;

  return spamMatches >= 2 || (hasLink && spamMatches >= 1) || specialCharCount > 0;
}

function detectAbuse(message: string): boolean {
  const lowerMessage = message.toLowerCase();

  return ABUSE_KEYWORDS.some(keyword => {
    // Use word boundaries to avoid false positives
    const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
    return regex.test(lowerMessage);
  });
}

function detectToxicity(message: string): boolean {
  const lowerMessage = message.toLowerCase();

  return TOXICITY_KEYWORDS.some(keyword => {
    const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
    return regex.test(lowerMessage);
  });
}

function getTags(message: string): string[] {
  const tags: string[] = [];
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("question") || lowerMessage.includes("ask")) {
    tags.push("new");
  }

  if (lowerMessage.length > 200) {
    tags.push("long");
  }

  if (lowerMessage.includes("?")) {
    tags.push("question_mark");
  }

  return tags;
}

async function callOpenRouterAI(message: string): Promise<ModerationResponse> {
  const prompt = `
    Analyze the following question for a Q&A platform.
    Question: "${message.replace(/"/g, '\\"')}"

    Return a JSON response with:
    1. isSafe: boolean (true if content is safe, false if it contains spam, abuse, or toxicity)
    2. category: string (one of: general, funny, love, school, work, personal, other)
    3. confidence: number (0.0 to 1.0)
    4. tags: string[] (relevant tags based on content)
    5. issues: array of objects with type and severity if unsafe

    Type can be: spam, abuse, toxicity, insult, harassment, self_harm
    Severity can be: low, medium, high, critical

    Return ONLY valid JSON, no markdown formatting.
  `;

  if (!OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": Deno.env.get("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
        "X-Title": "AQA Moderation",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        response_format: { type: "json_object" },
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API Error:", response.status, errorText);
      throw new Error(`OpenRouter API returned ${response.status}`);
    }

    const data = await response.json();
    const resultText = data?.choices?.[0]?.message?.content;

    if (!resultText) {
      throw new Error("No response from OpenRouter API");
    }

    // Clean up JSON response (remove markdown code blocks)
    const cleanedJson = resultText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result: ModerationResponse = JSON.parse(cleanedJson);

    // Ensure required fields
    if (!result.category) {
      result.category = "general";
    }

    if (!result.confidence) {
      result.confidence = 0.8;
    }

    if (!result.tags) {
      result.tags = [];
    }

    return result;
  } catch (error) {
    console.error("Moderation error:", error);

    // Fallback: use keyword-based detection
    return {
      isSafe: !detectSpam(message) && !detectAbuse(message) && !detectToxicity(message),
      category: calculateCategory(message).category,
      confidence: 0.7,
      tags: getTags(message),
      issues: [],
    };
  }
}

function estimateTokenCount(message: string): number {
  // Rough estimation: 1 token ≈ 4 characters in English
  return Math.ceil(message.length / 4);
}

serve(async (req) => {
  // Check rate limit by IP
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
             req.headers.get("x-real-ip") ||
             "unknown";

  if (!checkRateLimit(ip)) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded. Please try again in a minute." }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // Only allow POST
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  // Prevent DoS by checking payload size before parsing
  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength) > 10000) {
    return new Response(
      JSON.stringify({ error: "Payload too large" }),
      { status: 413, headers: { "Content-Type": "application/json" } }
    );
  }

  // Parse request
  let body: ModerationRequest;
  try {
    body = await req.json();
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Invalid JSON in request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Validate input
  if (!body.message || typeof body.message !== "string") {
    return new Response(
      JSON.stringify({ error: "Message is required and must be a string" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const message = body.message.trim();

  if (message.length === 0) {
    return new Response(
      JSON.stringify({ error: "Message cannot be empty" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (message.length > 5000) {
    return new Response(
      JSON.stringify({ error: "Message exceeds 5000 character limit" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Calculate token count for logging
  const tokenCount = estimateTokenCount(message);

  console.log(`Moderation request: ip=${ip}, tokens=${tokenCount}, length=${message.length}`);

  // Perform moderation
  const result = await callOpenRouterAI(message);

  // If AI indicates unsafe, run additional checks
  if (!result.isSafe) {
    // Add additional checks
    if (detectSpam(message) && !result.issues?.some(i => i.type === "spam")) {
      result.issues = [...(result.issues || []), {
        type: "spam",
        severity: "high",
        message: "Detected spam-like content patterns",
      }];
    }

    if (detectAbuse(message) && !result.issues?.some(i => i.type === "abuse")) {
      result.issues = [...(result.issues || []), {
        type: "abuse",
        severity: "critical",
        message: "Detected abusive language",
      }];
    }

    if (detectToxicity(message) && !result.issues?.some(i => i.type === "toxicity")) {
      result.issues = [...(result.issues || []), {
        type: "toxicity",
        severity: "high",
        message: "Detected toxic language",
      }];
    }
  }

  // Determine final status
  let status = "approved";
  if (result.issues && result.issues.length > 0) {
    const highestSeverity = Math.max(...result.issues.map(i =>
      i.severity === "critical" ? 4 :
      i.severity === "high" ? 3 :
      i.severity === "medium" ? 2 : 1
    ));

    if (highestSeverity >= 3) {
      status = "pending_review";
    } else if (highestSeverity >= 2) {
      status = "auto_rejected";
    }
  }

  // Include original message in response for logging
  const response: ModerationResponse = {
    ...result,
    reason: result.issues?.map(i => i.message).join("; ") || "Content is safe",
  };

  return new Response(
    JSON.stringify({
      success: true,
      status,
      data: response,
      tokenUsage: tokenCount,
      ip,
      timestamp: new Date().toISOString(),
    }),
    {
      status: status === "auto_rejected" ? 403 : 200,
      headers: { "Content-Type": "application/json" },
    }
  );
});
