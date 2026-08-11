import { useState } from 'react';
import UploadPanel from './components/UploadPanel';
import ResultsTable from './components/ResultsTable';
import { extractData, exportExcel } from './api';
import './App.css';

export default function App() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  async function handleExtract(file) {
    setLoading(true);
    setError('');
    try {
      const data = await extractData(file);
      setRows(data.rows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    setError('');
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
          Upload a listing photo, brochure, or a scanned newspaper page. Every property
          mentioned is read off and laid out row by row, ready to check and export.
        </p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main className="grid">
        <UploadPanel onExtract={handleExtract} loading={loading} />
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
