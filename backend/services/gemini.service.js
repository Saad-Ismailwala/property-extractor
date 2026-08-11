const axios = require("axios");

const MODEL = "gemini-2.5-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing from .env");
  return key;
}

const SYSTEM_PROMPT = `You are extracting structured property listing data from raw OCR text. The text may come from a newspaper classified ad, a photographed listing flyer, or a filled-out property form - the layout varies.

Return ONLY a JSON array (no markdown, no commentary) where each item is one property listing with these fields:
- title: short descriptive title
- price: price or rent amount as written
- bhk: bedroom count / BHK if mentioned
- area: area/size if mentioned
- propertyType: e.g. apartment, villa, plot, house
- transactionType: "For Sale" or "For Rent" if determinable
- location: city/locality/address if mentioned
- contact: phone number if mentioned
- rawText: the portion of the source text this listing was drawn from

If the text describes only ONE property (e.g. a filled-out form), return a single-item array. If it lists multiple properties, return one item per property. Leave a field as an empty string if it isn't present in the text - never invent values.`;

async function structureListings(rawText) {
  const res = await axios.post(
    `${API_URL}?key=${apiKey()}`,
    {
      contents: [
        { parts: [{ text: `${SYSTEM_PROMPT}\n\nOCR TEXT:\n${rawText}` }] },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    },
    { headers: { "Content-Type": "application/json" } },
  );

  const textOut = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textOut) throw new Error("Gemini returned no content");

  let parsed;
  try {
    parsed = JSON.parse(textOut);
  } catch {
    throw new Error("Gemini response was not valid JSON");
  }

  return parsed.map((item, i) => ({ id: i + 1, ...item }));
}

module.exports = { structureListings };
