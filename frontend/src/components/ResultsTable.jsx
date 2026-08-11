const COLUMNS = [
  { key: "title", label: "Title" },
  { key: "price", label: "Price" },
  { key: "bhk", label: "BHK" },
  { key: "area", label: "Area" },
  { key: "propertyType", label: "Type" },
  { key: "transactionType", label: "Sale/Rent" },
  { key: "location", label: "Location" },
  { key: "contact", label: "Contact" },
];

export default function ResultsTable({ rows, setRows, onExport, exporting }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="panel results-empty">
        <div className="empty-icon">▦</div>
        <p>
          Extracted listings will appear here as an editable table,
          <br />
          ready to download as an Excel file.
        </p>
      </div>
    );
  }

  function updateCell(id, key, value) {
    setRows(rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  return (
    <div className="panel results-panel">
      <div className="results-header">
        <div className="panel-label">
          <span className="dot" /> EXTRACTED LISTINGS ({rows.length})
        </div>
        <button className="export-btn" onClick={onExport} disabled={exporting}>
          {exporting ? "PREPARING…" : "DOWNLOAD EXCEL"}
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {COLUMNS.map((c) => (
                  <td key={c.key}>
                    <input
                      value={row[c.key] || ""}
                      onChange={(e) =>
                        updateCell(row.id, c.key, e.target.value)
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
