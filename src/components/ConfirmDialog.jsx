import React from 'react';

export default function ConfirmDialog({ open, title, body, confirmLabel = 'Confirm', onConfirm, onCancel, danger, submitting }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal modal--small" role="alertdialog" aria-modal="true" aria-label={title}>
        <div className="modal__header">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onCancel} aria-label="Close dialog">×</button>
        </div>
        <p className="modal__body-text">{body}</p>
        <div className="modal__actions">
          <button className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button
            className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`}
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
