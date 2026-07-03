import React, { useState, useEffect, useRef } from 'react';

export default function FilterPopup({ open, initialFilters, onApply, onReset, onClose }) {
  const [draft, setDraft] = useState(initialFilters);
  const popupRef = useRef(null);

  useEffect(() => {
    if (open) setDraft(initialFilters);
  }, [open, initialFilters]);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    }
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const update = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }));

  return (
    <div className="popover-anchor">
      <div className="popover" ref={popupRef} role="dialog" aria-label="Filter users">
        <div className="popover__header">
          <h3>Filter directory</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close filters">×</button>
        </div>

        <div className="popover__field">
          <label htmlFor="filter-firstName">First name</label>
          <input id="filter-firstName" value={draft.firstName} onChange={update('firstName')} placeholder="e.g. Leanne" />
        </div>
        <div className="popover__field">
          <label htmlFor="filter-lastName">Last name</label>
          <input id="filter-lastName" value={draft.lastName} onChange={update('lastName')} placeholder="e.g. Graham" />
        </div>
        <div className="popover__field">
          <label htmlFor="filter-email">Email</label>
          <input id="filter-email" value={draft.email} onChange={update('email')} placeholder="e.g. gmail.com" />
        </div>
        <div className="popover__field">
          <label htmlFor="filter-department">Department</label>
          <input id="filter-department" value={draft.department} onChange={update('department')} placeholder="e.g. Group" />
        </div>

        <div className="popover__actions">
          <button
            className="btn btn--ghost"
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            Clear all
          </button>
          <button
            className="btn btn--primary"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            Apply filters
          </button>
        </div>
      </div>
    </div>
  );
}
