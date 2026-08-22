import { useState } from "react";
import UploadPanel from "./components/UploadPanel";
import ResultsTable from "./components/ResultsTable";
import { extractData, exportExcel } from "./api";
import "./App.css";

export default function App() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function handleExtract(files) {
    setLoading(true);
    setError("");
    setProgress({ done: 0, total: files.length });

    const allRows = [];
    const failedFiles = [];

    // Sequential, not parallel - keeps us within Gemini rate limits and
    // gives clearer progress feedback than firing everything at once.
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const data = await extractData(file);
        const tagged = data.rows.map((r) => ({ ...r, sourceFile: file.name }));
        allRows.push(...tagged);
      } catch (err) {
        failedFiles.push({ name: file.name, message: err.message });
      }
      setProgress({ done: i + 1, total: files.length });
    }

    // Re-number ids so they're unique across all merged files.
    const merged = allRows.map((r, i) => ({ ...r, id: i + 1 }));
    setRows(merged);

    if (failedFiles.length) {
      setError(
        `${failedFiles.length} of ${files.length} file(s) failed: ` +
          failedFiles.map((f) => `${f.name} (${f.message})`).join("; "),
      );
    }

    setLoading(false);
    setProgress(null);
  }

  async function handleExport() {
    setExporting(true);
    setError("");
    try {
      await exportExcel(rows);
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-eyebrow">SITE SURVEY / DATA EXTRACTION</div>
        <h1>Property Ad → Spreadsheet</h1>
        <p>
          Upload listing photos, brochures, or scanned newspaper pages. Every
          property mentioned across all files is read off and laid out row by
          row, ready to check and export.
        </p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main className="grid">
        <UploadPanel
          onExtract={handleExtract}
          loading={loading}
          progress={progress}
        />
        <ResultsTable
          rows={rows}
          setRows={setRows}
          onExport={handleExport}
          exporting={exporting}
        />
      </main>
    </div>
  );
}
