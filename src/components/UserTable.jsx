import React from 'react';

const COLUMNS = [
  { field: 'id', label: 'ID', mono: true },
  { field: 'firstName', label: 'First name' },
  { field: 'lastName', label: 'Last name' },
  { field: 'email', label: 'Email' },
  { field: 'department', label: 'Department' },
];

function SortIcon({ direction }) {
  if (!direction) return <span className="sort-icon sort-icon--idle">↕</span>;
  return <span className="sort-icon">{direction === 'asc' ? '↑' : '↓'}</span>;
}

export default function UserTable({ users, sort, onSortChange, onEdit, onDelete, loading }) {
  const toggleSort = (field) => {
    if (sort.field === field) {
      onSortChange({ field, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      onSortChange({ field, direction: 'asc' });
    }
  };

  if (!loading && users.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">No entries match</p>
        <p className="empty-state__body">Try a different search term, or clear your filters.</p>
      </div>
    );
  }

  return (
    <>
      <table className="user-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.field}>
                <button className="th-sort" onClick={() => toggleSort(col.field)}>
                  {col.label}
                  <SortIcon direction={sort.field === col.field ? sort.direction : null} />
                </button>
              </th>
            ))}
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td data-label="ID" className="mono cell-id">
                <span className="id-tab">{String(u.id).padStart(3, '0')}</span>
              </td>
              <td data-label="First name">{u.firstName || '—'}</td>
              <td data-label="Last name">{u.lastName || '—'}</td>
              <td data-label="Email" className="mono">{u.email || '—'}</td>
              <td data-label="Department">{u.department || '—'}</td>
              <td data-label="Actions" className="col-actions">
                <button className="btn btn--small btn--ghost" onClick={() => onEdit(u)}>Edit</button>
                <button className="btn btn--small btn--danger" onClick={() => onDelete(u)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
