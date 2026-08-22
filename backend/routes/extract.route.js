const express = require("express");
const multer = require("multer");
const gemini = require("../services/gemini.service");
const excel = require("../services/excel.service");
const validation = require("../services/validation.service");
const postprocess = require("../services/postprocess.service");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

router.post("/extract", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    if (req.file.mimetype === "application/pdf") {
      const check = await validation.validatePdf(req.file.buffer);
      if (!check.valid) return res.status(400).json({ error: check.reason });
    }

    const rawRows = await gemini.structureListings({
      fileBuffer: req.file.buffer,
      mimeType: req.file.mimetype,
    });

    const rows = postprocess.normalize(rawRows);

    res.json({ rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Extraction failed" });
  }
});

router.post("/export", async (req, res) => {
  try {
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: "No rows to export" });
    }

    const buffer = await excel.buildWorkbook(rows);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader("Content-Disposition", "attachment; filename=listings.xlsx");
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Export failed" });
  }
});

module.exports = router;
