const VALID_PROPERTY_TYPES = [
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
];
const VALID_TRANSACTION_TYPES = [
  "Sale",
  "Rent",
  "Lease",
  "Auction",
  "Project Launch",
  "Unknown",
];
const CONFIDENCE_REVIEW_THRESHOLD = 0.7;

const LOOKS_LIKE_PHONE_RE = /^\+?\d[\d\s-]{8,14}\d$/;
const PRICE_INDICATOR_RE =
  /(₹|rs\.?|inr|lakh|lac|crore|\bcr\b|\/\s?month|\/\s?mo\b|per\s?month|per\s?sq|\bk\b)/i;

// Safety net: even with prompt instructions, a model can still misplace a
// bare phone number into "price" when an ad states no real price. Detect
// and fix that pattern here regardless of what the model returned.
function fixPriceContactSwap(row) {
  const price = (row.price || "").trim();
  if (!price) return row;

  const compact = price.replace(/[\s-]/g, "");
  const looksLikePhone =
    LOOKS_LIKE_PHONE_RE.test(price.replace(/\s+/g, " ").trim()) ||
    /^\+?\d{9,13}$/.test(compact);
  const hasPriceLanguage = PRICE_INDICATOR_RE.test(price);

  if (looksLikePhone && !hasPriceLanguage) {
    return {
      ...row,
      price: "",
      contact: row.contact && row.contact.trim() ? row.contact : price,
    };
  }
  return row;
}

function normalize(rawRows) {
  return rawRows.map((rawRow, i) => {
    const row = fixPriceContactSwap(rawRow);

    const propertyType = VALID_PROPERTY_TYPES.includes(row.propertyType)
      ? row.propertyType
      : "Other";
    const transactionType = VALID_TRANSACTION_TYPES.includes(
      row.transactionType,
    )
      ? row.transactionType
      : "Unknown";

    let confidence = typeof row.confidence === "number" ? row.confidence : 0;
    confidence = Math.max(0, Math.min(1, confidence));

    const missingCriticalFields = !row.price && !row.area && !row.bhk;
    const contactLooksInvalid = row.contact && !/\d{7,}/.test(row.contact);
    const unclassified =
      propertyType === "Other" || transactionType === "Unknown";

    const needsReview =
      confidence < CONFIDENCE_REVIEW_THRESHOLD ||
      missingCriticalFields ||
      contactLooksInvalid ||
      unclassified;

    return {
      id: i + 1,
      title: (row.title || "").trim() || "Untitled listing",
      price: (row.price || "").trim(),
      bhk: (row.bhk || "").trim(),
      bathrooms: (row.bathrooms || "").trim(),
      area: (row.area || "").trim(),
      propertyType,
      transactionType,
      location: (row.location || "").trim(),
      contact: (row.contact || "").trim(),
      agent: (row.agent || "").trim(),
      rawText: (row.rawText || "").trim(),
      confidence: Number(confidence.toFixed(2)),
      needsReview,
    };
  });
}

module.exports = { normalize, VALID_PROPERTY_TYPES, VALID_TRANSACTION_TYPES };
