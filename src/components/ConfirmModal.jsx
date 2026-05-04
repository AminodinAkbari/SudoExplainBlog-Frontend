const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-surface border border-accent/30 rounded-lg shadow-2xl shadow-accent/10 overflow-hidden animate-fade-in-up">
        {/* Title bar */}
        <div className="flex items-center bg-background px-4 py-3 border-b border-border">
          <div className="flex space-x-2 mr-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-sm font-mono text-text-secondary">{title}</span>
        </div>
        {/* Body */}
        <div className="p-5">
          <b className="text-sm text-text-primary mb-5">{message}</b>
          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-xs text-text-secondary hover:text-text-primary border border-border rounded-full transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 text-xs text-red-400 border border-red-400/40 hover:bg-red-400/10 rounded-full transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
