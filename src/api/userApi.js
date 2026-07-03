const BASE_URL = 'https://jsonplaceholder.typicode.com';

/**
 * Thin wrapper around fetch that throws a descriptive error
 * whenever the response is not OK, so callers can rely on try/catch.
 */
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkError) {
    throw new Error('Network error — please check your connection and try again.');
  }

  if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText})`);
  }

  // DELETE responses from JSONPlaceholder return an empty body.
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const userApi = {
  /** GET /users — fetch the full user list. */
  getUsers: () => request('/users'),

  /** GET /users/:id — fetch a single user (used to seed the edit form). */
  getUser: (id) => request(`/users/${id}`),

  /**
   * POST /users — create a user.
   * JSONPlaceholder does not persist this; it echoes the payload back
   * with a new id (usually 11), which we merge into local state.
   */
  createUser: (user) =>
    request('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }),

  /**
   * PUT /users/:id — replace a user.
   * JSONPlaceholder does not persist this either; it echoes the payload
   * back, which we merge into local state.
   */
  updateUser: (id, user) =>
    request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    }),

  /** DELETE /users/:id — delete a user. */
  deleteUser: (id) =>
    request(`/users/${id}`, {
      method: 'DELETE',
    }),
};
