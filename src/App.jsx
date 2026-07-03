import React, { useState } from 'react';
import { useUsers } from './hooks/useUsers.js';
import { emptyFormUser } from './utils/userMapper.js';
import Toolbar from './components/Toolbar.jsx';
import FilterPopup from './components/FilterPopup.jsx';
import UserTable from './components/UserTable.jsx';
import Pagination from './components/Pagination.jsx';
import UserFormModal from './components/UserFormModal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const {
    loading,
    error,
    reload,
    users,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    filters,
    setFilters,
    resetFilters,
    activeFilterCount,
    sort,
    setSort,
    addUser,
    editUser,
    removeUser,
  } = useUsers();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formState, setFormState] = useState({ open: false, mode: 'add', values: emptyFormUser() });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => setToast({ type, message });

  const openAddForm = () => {
    setFormError(null);
    setFormState({ open: true, mode: 'add', values: emptyFormUser() });
  };

  const openEditForm = (user) => {
    setFormError(null);
    setFormState({ open: true, mode: 'edit', values: user });
  };

  const closeForm = () => setFormState((f) => ({ ...f, open: false }));

  const handleFormSubmit = async (values) => {
    setSubmitting(true);
    setFormError(null);
    const ok = formState.mode === 'add' ? await addUser(values) : await editUser(values);
    setSubmitting(false);
    if (ok) {
      closeForm();
      showToast('success', formState.mode === 'add' ? 'User added.' : 'User updated.');
    } else {
      setFormError('Something went wrong saving this user. Please try again.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    const ok = await removeUser(deleteTarget.id);
    setSubmitting(false);
    setDeleteTarget(null);
    if (ok) showToast('success', 'User deleted.');
    else showToast('error', 'Could not delete this user. Please try again.');
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__mark">Dir.</span>
          <div>
            <h1>Directory</h1>
            <p>User records, sourced live from JSONPlaceholder</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="panel">
          <div className="toolbar-row">
            <Toolbar
              search={search}
              onSearchChange={setSearch}
              onOpenFilters={() => setFiltersOpen((o) => !o)}
              activeFilterCount={activeFilterCount}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              onAddUser={openAddForm}
            />
            <FilterPopup
              open={filtersOpen}
              initialFilters={filters}
              onApply={setFilters}
              onReset={resetFilters}
              onClose={() => setFiltersOpen(false)}
            />
          </div>

          {error && (
            <div className="banner banner--error">
              <p>Couldn't load users: {error}</p>
              <button className="btn btn--small btn--ghost" onClick={reload}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <div className="spinner" aria-hidden="true" />
              <p>Loading directory…</p>
            </div>
          ) : (
            <>
              <div className="table-scroll">
                <UserTable
                  users={users}
                  sort={sort}
                  onSortChange={setSort}
                  onEdit={openEditForm}
                  onDelete={setDeleteTarget}
                  loading={loading}
                />
              </div>
              <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
            </>
          )}
        </div>
      </main>

      <UserFormModal
        open={formState.open}
        mode={formState.mode}
        initialValues={formState.values}
        onSubmit={handleFormSubmit}
        onClose={closeForm}
        submitting={submitting}
        serverError={formError}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this entry?"
        body={deleteTarget ? `This removes ${deleteTarget.firstName} ${deleteTarget.lastName} from the directory` : ''}
        confirmLabel="Delete"
        danger
        submitting={submitting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
