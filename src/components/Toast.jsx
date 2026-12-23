function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <span>{message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="알림 닫기"
      >
        ✕
      </button>
    </div>
  );
}

export default Toast;
