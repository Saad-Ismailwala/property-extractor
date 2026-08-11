const axios = require('axios');
const FormData = require('form-data');

const BASE_URL = 'https://api.pdf.co/v1';

function apiKey() {
  const key = process.env.PDFCO_API_KEY;
  if (!key) throw new Error('PDFCO_API_KEY missing from .env');
  return key;
}

// Step 1: upload the raw file buffer to pdf.co's temporary storage,
// which hands back a URL we can pass to their processing endpoints.
async function uploadFile(buffer, originalName) {
  const form = new FormData();
  form.append('file', buffer, originalName);

  const res = await axios.post(`${BASE_URL}/file/upload`, form, {
    headers: {
      ...form.getHeaders(),
      'x-api-key': apiKey(),
    },
  });

  if (res.data.error) {
    throw new Error(res.data.message || 'pdf.co upload failed');
  }
  return res.data.url;
}

// Step 2: run OCR + text extraction on that uploaded file.
// Works for PDFs, JPG, and PNG alike - pdf.co auto-detects and OCRs
// scanned/photographed pages when ocr: true is set.
async function extractText(fileUrl) {
  const res = await axios.post(
    `${BASE_URL}/pdf/convert/to/text`,
    {
      url: fileUrl,
      inline: true,
      ocr: true,
      lang: 'eng',
    },
    {
      headers: {
        'x-api-key': apiKey(),
        'Content-Type': 'application/json',
      },
    }
  );

  if (res.data.error) {
    throw new Error(res.data.message || 'pdf.co text extraction failed');
  }
  return res.data.body || '';
}

module.exports = { uploadFile, extractText };
