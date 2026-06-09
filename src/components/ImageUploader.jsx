import { useState, useRef } from "react";
import { uploadPostImage } from "../api/images";

const ImageUploader = ({ onImageUploaded, className = "" }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [alt, setAlt] = useState("");
  const [altError, setAltError] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUrl("");
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);
    e.target.fileToUpload = file;
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.fileToUpload;
    if (!alt.trim()) {
      setAltError("Alt text is required.");
      return;
    }
    if (!file) return;
    setUploading(true);
    setError("");
    setAltError("");
    try {
      const result = await uploadPostImage(file, alt);
      setUrl(result.image);
      if (onImageUploaded) onImageUploaded(result.image);
    } catch (err) {
      setError(
        "Upload failed. Check file size/format (max 1MB, JPEG/PNG/WEBP).",
      );
    } finally {
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setPreview(null);
    setUrl("");
    setAlt("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div
      className={`bg-surface border border-border rounded-lg p-4 ${className}`}
    >
      <h3 className="text-sm font-medium text-text-primary mb-3">
        Upload Image
      </h3>
      <div className="space-y-3">
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-xs text-text-secondary file:mr-3 file:py-1 file:px-3 file:rounded-full file:border file:border-border file:bg-background file:text-text-primary file:text-xs hover:file:border-accent"
          />
        </div>
        <div>
          <label className="block text-xs text-text-secondary mb-1">
            Alt text (required)
          </label>

          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            className="w-full bg-background border border-border rounded p-1.5 text-text-primary text-sm"
            placeholder="Describe the image..."
            maxLength={300}
          />
          {altError && <p className="text-red-400 text-xs mt-1">{altError}</p>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleUpload}
            disabled={uploading || !preview}
            type="button"
            className="px-4 py-1 text-xs bg-accent/10 text-accent border border-accent/30 rounded-full hover:bg-accent/20 disabled:opacity-50 transition-colors"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
          {preview && (
            <button
              onClick={clearSelection}
              type="button"
              className="px-3 py-1 text-xs text-text-secondary hover:text-text-primary"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}

      {preview && (
        <div className="mt-3">
          <img
            src={preview}
            alt="preview"
            className="max-w-xs max-h-32 object-contain rounded border border-border"
          />
        </div>
      )}

      {url && (
        <div className="mt-3 p-2 bg-background border border-border rounded text-xs">
          <span className="text-text-secondary">URL: </span>
          <span className="text-accent break-all select-all">{url}</span>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
