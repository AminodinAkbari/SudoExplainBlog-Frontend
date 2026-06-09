import { useState, useEffect } from "react";

const Toast = ({ message, type = "success", onClose, duration = 5000 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    requestAnimationFrame(() => setVisible(true));

    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 400); // wait for exit animation
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none`}
    >
      <div
        className={`pointer-events-auto w-full max-w-3xl mt-4 mx-4 px-6 py-5 rounded-xl border-2 shadow-2xl backdrop-blur-sm transition-all duration-500 ${
          visible
            ? "translate-y-0 opacity-100 scale-100"
            : "-translate-y-full opacity-0 scale-95"
        } ${
          type === "success"
            ? "bg-accent/20 border-accent text-accent shadow-accent/20"
            : "bg-red-400/20 border-red-400 text-red-400 shadow-red-400/20"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Icon */}
            <span className="text-3xl">{type === "success" ? "✓" : "✕"}</span>
            <p className="text-lg font-mono font-semibold tracking-wide">
              {message}
            </p>
          </div>
          <button
            onClick={() => {
              setVisible(false);
              setTimeout(onClose, 300);
            }}
            className="text-2xl leading-none opacity-60 hover:opacity-100 transition-opacity mt-1"
          >
            &times;
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
