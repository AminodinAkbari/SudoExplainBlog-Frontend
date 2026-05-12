import { useState, useEffect } from "react";
import { fetchMyImages, deleteImage } from "../api/images";
import { Link } from "react-router-dom";

const MyImagesModal = ({ isOpen, onClose, onImageSelect }) => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadImages = async () => {
    try {
      const data = await fetchMyImages();
      setImages(data.results || data);
    } catch (err) {
      console.error("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadImages();
    } else {
      setLoading(true);
      setImages([]);
    }
  }, [isOpen]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this image forever?")) return;
    try {
      await deleteImage(id);
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url).then(() => {
      // Optionally notify parent
      if (onImageSelect) onImageSelect(url);
      alert("URL copied! You can paste it into your post.");
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[85vh] bg-surface border border-accent/30 rounded-lg shadow-2xl shadow-accent/10 overflow-hidden flex flex-col animate-fade-in-up">
        {/* Title bar */}
        <div className="flex items-center bg-background px-5 py-3 border-b border-border">
          <div className="flex space-x-2 mr-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <h2 className="flex-1 text-sm font-mono text-text-secondary">
            &gt;_ my_images
          </h2>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-accent text-sm"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-text-secondary animate-pulse text-sm">
              Loading...
            </p>
          ) : images.length === 0 ? (
            <p className="text-text-secondary text-sm">No images yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="bg-background border border-border rounded-lg p-2"
                >
                  <img
                    src={img.image}
                    alt={img.alt}
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                  <p className="text-xs text-text-secondary mb-1 truncate">
                    {img.alt}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(img.image)}
                      className="text-xs px-2 py-1 bg-accent/10 text-accent rounded hover:bg-accent/20"
                    >
                      Copy
                    </button>
                    <button
                      onClick={() => handleDelete(img.id)}
                      className="text-xs px-2 py-1 text-red-400 hover:bg-red-400/10 rounded"
                    >
                      Del
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyImagesModal;
