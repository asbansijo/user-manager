import React from 'react';

export default function Toolbar({
  search,
  onSearchChange,
  onOpenFilters,
  activeFilterCount,
  pageSize,
  onPageSizeChange,
  onAddUser,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar__search">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.4" />
          <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          placeholder="Search name, email, department…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search users"
        />
        {search && (
          <button className="toolbar__clear" onClick={() => onSearchChange('')} aria-label="Clear search">
            ×
          </button>
        )}
      </div>

      <button className="btn btn--ghost" onClick={onOpenFilters}>
        Filters
        {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
      </button>

      <label className="toolbar__pagesize">
        <span>Show</span>
        <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <button className="btn btn--primary" onClick={onAddUser}>
        <span aria-hidden="true">+</span> Add user
      </button>
    </div>
  );
}
