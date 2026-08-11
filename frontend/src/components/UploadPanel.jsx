import { useRef, useState } from 'react';

export default function UploadPanel({ onExtract, loading }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function handleFile(f) {
    if (!f) return;
    setFile(f);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="panel">
      <div className="panel-label">
        <span className="dot" /> SOURCE FILES
      </div>

      <div
        className={`dropzone ${dragActive ? 'drag-active' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <div className="upload-icon">↑</div>
        <div className="dropzone-title">
          {file ? file.name : 'Drop image or PDF'}
        </div>
        <div className="dropzone-sub">
          {file ? 'Click to choose a different file' : 'or click to browse · JPG, PNG, PDF'}
        </div>
      </div>

      <button
        className="extract-btn"
        disabled={!file || loading}
        onClick={() => onExtract(file)}
      >
        {loading ? 'EXTRACTING…' : 'EXTRACT DATA'}
      </button>
    </div>
  );
}
