const axios = require("axios");

const MODEL = "gemini-3.1-pro-preview";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 240000;
const MAX_RETRIES = 2;

function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing from .env");
  return key;
}

const SYSTEM_PROMPT = `You are extracting structured REAL ESTATE / PROPERTY listing data from a source that may be a single flyer, a form, or a dense newspaper classifieds page with many unrelated ad categories mixed together.

STEP 1 - DETECT: only extract property listings: properties for sale, rent, lease, auction, or project launches. IGNORE job postings, recruitment ads, matrimonial ads, business services, loan/finance ads, and anything else that is not someone offering or seeking a property. If a section header indicates a non-property category, skip that section entirely.

STEP 2 - CLASSIFY each listing's propertyType as one of: Flat, Plot, Land, House, Shop, Office, Warehouse, Commercial Property, Agricultural Land, Other. Classify transactionType as one of: Sale, Rent, Lease, Auction, Project Launch, Unknown.

STEP 3 - EXTRACT the fields below, reading the source visually - pay attention to which numbers are paired with which icons or labels (e.g. a bed icon next to "3" means 3 bedrooms).

CRITICAL - PRICE vs CONTACT: these are frequently confused, be careful. "price" must be a monetary amount - it will contain a currency symbol/word (₹, Rs, INR), or a magnitude word (Lakh, Crore, /month, per sq ft), or clearly be presented as the asking price/rent. "contact" is a phone number - typically 10 digits, sometimes with a +91 or 0 prefix, often near words like "Call", "Contact", "Mo.", "Ph.". A bare digit string with NO currency symbol or price-related word is almost always a phone number, NOT a price - put it in "contact", never in "price". Many classified ads state a phone number but NO price at all - in that case, leave "price" as an empty string. Never fill "price" with a phone number just because no real price was stated.

STEP 4 - TRANSLATE every field to English, including rawText. The source may be in any language/script (Marathi, Hindi, Gujarati, English, etc). rawText must be a genuine English translation (not transliteration) of the source text for that listing - a reader who doesn't know the source language should fully understand it. Keep "price" and "contact" numbers/currency symbols exactly as printed.

STEP 5 - SELF-ASSESS a confidence score from 0.0 to 1.0 for each listing, reflecting how certain you are that the extracted fields are accurate and complete. Use a lower score when: the source text/image was blurry, cramped, or ambiguous; a field's value was inferred rather than explicitly stated; the listing could plausibly belong to a different property type or transaction type than what you chose; you were unsure whether a number was a price or a phone number.

Return one object per listing with these exact fields: title, price, bhk, bathrooms, area, propertyType, transactionType, location, contact, agent, rawText, confidence. Leave a field as an empty string if it isn't present in the source - never invent values. If the source describes only one property, return a single-item array.`;

const RESPONSE_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      title: { type: "STRING" },
      price: { type: "STRING" },
      bhk: { type: "STRING" },
      bathrooms: { type: "STRING" },
      area: { type: "STRING" },
      propertyType: {
        type: "STRING",
        enum: [
          "Flat",
          "Plot",
          "Land",
          "House",
          "Shop",
          "Office",
          "Warehouse",
          "Commercial Property",
          "Agricultural Land",
          "Other",
        ],
      },
      transactionType: {
        type: "STRING",
        enum: ["Sale", "Rent", "Lease", "Auction", "Project Launch", "Unknown"],
      },
      location: { type: "STRING" },
      contact: { type: "STRING" },
      agent: { type: "STRING" },
      rawText: { type: "STRING" },
      confidence: { type: "NUMBER" },
    },
    required: [
      "title",
      "propertyType",
      "transactionType",
      "rawText",
      "confidence",
    ],
  },
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryable(err) {
  const status = err.response?.status;
  const isTimeout =
    err.code === "ECONNABORTED" || /timeout/i.test(err.message || "");
  return status === 503 || status === 429 || status === 500 || isTimeout;
}

async function callGemini(payload) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await axios.post(`${API_URL}?key=${apiKey()}`, payload, {
        headers: { "Content-Type": "application/json" },
        timeout: REQUEST_TIMEOUT_MS,
      });
    } catch (err) {
      const isLastAttempt = attempt === MAX_RETRIES;
      if (!isRetryable(err) || isLastAttempt) throw err;

      const waitMs = 2 ** attempt * 1000 + Math.random() * 500;
      console.warn(
        `Gemini call failed (${err.response?.status || err.code || err.message}), retrying in ${Math.round(waitMs)}ms`,
      );
      await delay(waitMs);
    }
  }
}

async function structureListings({ fileBuffer, mimeType }) {
  const visionCapable = ["image/jpeg", "image/png", "application/pdf"].includes(
    mimeType,
  );
  if (!visionCapable) throw new Error(`Unsupported file type: ${mimeType}`);

  const parts = [
    { text: SYSTEM_PROMPT },
    {
      inline_data: { mime_type: mimeType, data: fileBuffer.toString("base64") },
    },
  ];

  const res = await callGemini({
    contents: [{ parts }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.1,
      maxOutputTokens: 65536,
      thinkingConfig: { thinkingLevel: "MEDIUM" },
    },
  });

  const candidate = res.data?.candidates?.[0];
  const textOut = candidate?.content?.parts?.[0]?.text;

  if (!textOut) {
    if (candidate?.finishReason === "MAX_TOKENS") {
      throw new Error(
        "Gemini ran out of output tokens before finishing - too many listings for one call. Try a smaller/cropped file.",
      );
    }
    throw new Error("Gemini returned no content");
  }

  let parsed;
  try {
    parsed = JSON.parse(textOut);
  } catch {
    throw new Error(
      "Gemini response was not valid JSON (likely truncated mid-response)",
    );
  }

  return parsed;
}

module.exports = { structureListings };
