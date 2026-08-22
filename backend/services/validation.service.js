const { PDFDocument } = require("pdf-lib");

const MAX_PAGES = 25;

async function validatePdf(buffer) {
  let doc;
  try {
    doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  } catch {
    return {
      valid: false,
      reason: "File could not be read as a PDF - it may be corrupted.",
    };
  }

  const pageCount = doc.getPageCount();

  if (pageCount === 0) {
    return { valid: false, reason: "PDF has no pages." };
  }
  if (pageCount > MAX_PAGES) {
    return {
      valid: false,
      reason: `PDF has ${pageCount} pages - over the ${MAX_PAGES}-page limit for one extraction. Split it into smaller files and upload separately.`,
    };
  }

  return { valid: true, pageCount };
}

module.exports = { validatePdf, MAX_PAGES };
