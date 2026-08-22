const COLUMNS = [
  { key: "sourceFile", label: "Source File" },
  { key: "title", label: "Title" },
  { key: "price", label: "Price" },
  { key: "bhk", label: "BHK" },
  { key: "bathrooms", label: "Baths" },
  { key: "area", label: "Area" },
  { key: "propertyType", label: "Type" },
  { key: "transactionType", label: "Sale/Rent" },
  { key: "location", label: "Location" },
  { key: "contact", label: "Contact" },
  { key: "agent", label: "Agent" },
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

  const reviewCount = rows.filter((r) => r.needsReview).length;

  function updateCell(id, key, value) {
    setRows(rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  return (
    <div className="panel results-panel">
      <div className="results-header">
        <div className="panel-label">
          <span className="dot" /> EXTRACTED LISTINGS ({rows.length})
          {reviewCount > 0 && (
            <span className="review-badge">{reviewCount} need review</span>
          )}
        </div>
        <button className="export-btn" onClick={onExport} disabled={exporting}>
          {exporting ? "PREPARING…" : "DOWNLOAD EXCEL"}
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th></th>
              {COLUMNS.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={row.needsReview ? "row-needs-review" : ""}
              >
                <td
                  className="review-cell"
                  title={
                    row.needsReview
                      ? "Low confidence - please check"
                      : "Looks good"
                  }
                >
                  {row.needsReview ? "⚠" : "✓"}
                </td>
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
                <td className="confidence-cell">
                  {Math.round((row.confidence || 0) * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
