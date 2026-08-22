import { useRef, useState } from "react";

export default function UploadPanel({ onExtract, loading, progress }) {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}_${f.size}`));
      const deduped = incoming.filter(
        (f) => !existingKeys.has(`${f.name}_${f.size}`),
      );
      return [...prev, ...deduped];
    });
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  }

  return (
    <div className="panel">
      <div className="panel-label">
        <span className="dot" /> SOURCE FILES{" "}
        {files.length > 0 && `(${files.length})`}
      </div>

      <div
        className={`dropzone ${dragActive ? "drag-active" : ""} ${files.length ? "dropzone-compact" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="upload-icon">↑</div>
        <div className="dropzone-title">
          {files.length ? "Add more files" : "Drop images or PDFs"}
        </div>
        <div className="dropzone-sub">
          {files.length
            ? "Click or drag to add more"
            : "or click to browse · JPG, PNG, PDF · multiple allowed"}
        </div>
      </div>

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f, i) => (
            <li key={`${f.name}_${f.size}_${i}`}>
              <span className="file-name">{f.name}</span>
              <button
                type="button"
                className="file-remove"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(i);
                }}
                disabled={loading}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        className="extract-btn"
        disabled={!files.length || loading}
        onClick={() => onExtract(files)}
      >
        {loading
          ? `EXTRACTING… ${progress ? `(${progress.done}/${progress.total})` : ""}`
          : `EXTRACT DATA${files.length > 1 ? ` (${files.length} FILES)` : ""}`}
      </button>
    </div>
  );
}
