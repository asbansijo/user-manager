import { useCallback, useEffect, useMemo, useState } from 'react';
import { userApi } from '../api/userApi.js';
import { toApiPayload, toFormUser } from '../utils/userMapper.js';

const DEFAULT_FILTERS = { firstName: '', lastName: '', email: '', department: '' };

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState({ field: 'id', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userApi.getUsers();
      setUsers(data.map(toFormUser));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Reset to page 1 whenever the visible result set could change shape.
  useEffect(() => {
    setPage(1);
  }, [search, filters, sort, pageSize]);

  const addUser = useCallback(async (formUser) => {
    setActionError(null);
    try {
      const created = await userApi.createUser(toApiPayload(formUser));
      // JSONPlaceholder always returns id: 11 for new posts; make sure
      // we don't collide with an existing id in the local list.
      const localMax = users.reduce((max, u) => Math.max(max, u.id), 0);
      const withSafeId = { ...created, id: created?.id > localMax ? created.id : localMax + 1 };
      setUsers((prev) => [toFormUser(withSafeId), ...prev]);
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  }, [users]);

  const editUser = useCallback(async (formUser) => {
    setActionError(null);
    try {
      const updated = await userApi.updateUser(formUser.id, toApiPayload(formUser));
      setUsers((prev) =>
        prev.map((u) => (u.id === formUser.id ? toFormUser({ ...updated, id: formUser.id }) : u))
      );
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  }, []);

  const removeUser = useCallback(async (id) => {
    setActionError(null);
    try {
      await userApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  }, []);

  const filteredSorted = useMemo(() => {
    const term = search.trim().toLowerCase();

    let result = users.filter((u) => {
      if (term) {
        const haystack = `${u.firstName} ${u.lastName} ${u.email} ${u.department}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (filters.firstName && !u.firstName.toLowerCase().includes(filters.firstName.toLowerCase())) return false;
      if (filters.lastName && !u.lastName.toLowerCase().includes(filters.lastName.toLowerCase())) return false;
      if (filters.email && !u.email.toLowerCase().includes(filters.email.toLowerCase())) return false;
      if (filters.department && !u.department.toLowerCase().includes(filters.department.toLowerCase())) return false;
      return true;
    });

    const { field, direction } = sort;
    result = [...result].sort((a, b) => {
      let av = a[field];
      let bv = b[field];
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      if (av < bv) return direction === 'asc' ? -1 : 1;
      if (av > bv) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [users, search, filters, sort]);

  const total = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSorted.slice(start, start + pageSize);
  }, [filteredSorted, currentPage, pageSize]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return {
    loading,
    error,
    actionError,
    clearActionError: () => setActionError(null),
    reload: loadUsers,

    users: pageItems,
    total,
    totalPages,
    page: currentPage,
    setPage,
    pageSize,
    setPageSize,

    search,
    setSearch,
    filters,
    setFilters,
    resetFilters: () => setFilters(DEFAULT_FILTERS),
    activeFilterCount,

    sort,
    setSort,

    addUser,
    editUser,
    removeUser,
  };
}
