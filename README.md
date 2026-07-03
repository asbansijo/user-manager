# Directory — User Manager

A small React + Vite app for viewing, adding, editing, and deleting users against
[JSONPlaceholder](https://jsonplaceholder.typicode.com)'s `/users` endpoint.

## Features

- **View** — fetches all users from `GET /users` on load.
- **Add** — form posts to `POST /users`; the response is merged into local state
  (see *Assumptions* below for why).
- **Edit** — form is pre-filled from the selected row and saves via `PUT /users/:id`.
- **Delete** — confirmation dialog, then `DELETE /users/:id`.
- **Search** — free-text search across first name, last name, email, department.
- **Filter** — popup with separate fields for first name, last name, email, department
  (combines with search; active filter count shown as a badge).
- **Sort** — click any column header to sort ascending/descending.
- **Pagination** — page size selector (10 / 25 / 50 / 100) with numbered pages.
- **Validation** — required fields, minimum length on names, email format, inline
  errors shown on blur/submit.
- **Error handling** — failed requests surface a banner (list load) or inline message
  (form submit) / toast (delete), each with a way to retry.
- **Responsive** — table becomes a stacked card list under ~720px.

## Tech stack

Plain React (function components + hooks, no external state library) and the native
`fetch` API, bundled with Vite. No UI framework — styling is hand-written CSS using
CSS variables for the design tokens (see `src/styles/index.css`).

## Project structure

```
src/
  api/userApi.js          fetch wrapper for the /users endpoint (GET/POST/PUT/DELETE)
  utils/userMapper.js      maps JSONPlaceholder's shape <-> the app's form fields
  hooks/useUsers.js         all state: fetch, CRUD, search, filter, sort, pagination
  components/
    Toolbar.jsx             search box, filter trigger, page size, add button
    FilterPopup.jsx          filter-by-field popover
    UserTable.jsx            sortable table / responsive card list
    Pagination.jsx           page controls
    UserFormModal.jsx        add/edit form with validation
    ConfirmDialog.jsx        delete confirmation
    Toast.jsx                success/error toast
  App.jsx                   composition root
```

## Setup & run

Requires Node.js 18+.

```bash
npm install
npm run dev
```

This starts a local dev server (Vite will print the URL, typically
`http://localhost:5173`).

To build a production bundle and preview it locally:

```bash
npm run build
npm run preview
```

## Assumptions

JSONPlaceholder's `/users` records don't actually have `firstName` / `lastName` /
`department` fields — each record has a single `name` string and a nested
`company.name`. To match the fields asked for in the brief, this app:

- Splits `name` into `firstName` (first word) and `lastName` (remaining words) when
  displaying a user, and rejoins them into `name` when saving.
- Uses `company.name` as `department`.

Other assumptions:

- **No server-side pagination/filtering/sorting.** JSONPlaceholder's `/users`
  endpoint only returns a fixed 10 records and doesn't support query params for
  filtering — so the app fetches once and does search, filtering, sorting, and
  pagination on the client. In a real backend, these would be query parameters
  sent to the server instead.
- **Writes aren't persisted.** JSONPlaceholder simulates success but doesn't
  actually store anything — a refresh reverts to the original 10 users. The app
  reflects the simulated response in local state so the UI still feels real:
  - New users: JSONPlaceholder always echoes back `id: 11`. If more than one user
    is added in a session, the app assigns each a unique local id
    (`max(existing ids) + 1`) so they don't collide in the table.
  - Edits/deletes on the seed users (ids 1–10) work against the real endpoint
    paths and succeed (200/204), but naturally won't survive a refresh either.
- **Validation** is intentionally simple (required fields, 2+ char names, basic
  email regex) since the brief asked for client-side validation, not a specific
  rule set.

## Challenges & what I'd improve with more time

- **Faking a stateful backend on a stateless mock API** was the main design
  decision: JSONPlaceholder doesn't persist writes, and I didn't want the UI to
  contradict itself (e.g., an "add" that immediately vanishes on refresh). I
  merged the simulated API response into local state and generated safe local
  ids for new entries, since JSONPlaceholder returns a fixed id for every POST.
  A more realistic version would swap this for a real backend or a mocking layer
  like MSW that actually persists to `localStorage`.
- **Reconciling the brief's fields with JSONPlaceholder's actual shape.** The API
  doesn't have first/last name or department; I documented the mapping rather
  than inventing new fields, so behavior stays traceable to the real API.
- With more time I would:
  - Add optimistic UI updates with rollback on failure, instead of waiting for
    the request to resolve before updating the list.
  - Add unit tests for `userMapper.js` and the filtering/sorting logic in
    `useUsers.js` (the pure-function pieces are the easiest and highest-value
    place to start).
  - Add URL query-string sync for search/filter/sort/page, so a view is
    shareable/bookmarkable.
  - Swap free-text department filter for a dropdown of known departments once a
    real backend enumerates them.
  - Add basic accessibility passes beyond aria-labels — focus trapping in
    modals, and announcing toast messages via an ARIA live region.

## Deployment

This is a static Vite app — `npm run build` produces a `dist/` folder that can be
deployed as-is to any static host (Vercel, Netlify, GitHub Pages, Cloudflare
Pages, etc.). No environment variables or backend are required since it talks
directly to the public JSONPlaceholder API.
