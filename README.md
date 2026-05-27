# CTEC3705 — Student Course Hub

A Deno + Oak web application built for the Advanced Web Development assignment.
Demonstrates server-side MVC architecture, session authentication, SSR vs fetch,
and accessible responsive CSS.

---

## Quick Start

```bash
# Make sure Deno 2 is installed: https://deno.com
deno task dev        # Start with auto-reload (development)
deno task start      # Start normally (production)
```

App runs at: **http://localhost:8000**

Admin login: **admin / admin123**

---

## Project Structure

```
course-hub/
├── app.ts                  ← Oak app entry point
├── deno.json               ← Tasks + import map
├── db/
│   └── database.ts         ← SQLite setup, schema, seed data
├── models/                 ← Database queries (parameterised — SQL injection safe)
│   ├── programme.ts
│   ├── module.ts
│   ├── interest.ts
│   └── admin.ts
├── controllers/            ← Business logic, calls models + renders views
│   ├── studentController.ts
│   ├── adminController.ts
│   └── authController.ts
├── views/                  ← SSR — TypeScript functions returning HTML strings
│   ├── helpers.ts          ← escape() for XSS, input validators
│   ├── layout.ts           ← Shared HTML shell (nav, flash messages)
│   ├── studentViews.ts
│   ├── adminViews.ts
│   └── authViews.ts
├── routes/                 ← URL → controller mapping
│   ├── studentRoutes.ts
│   ├── adminRoutes.ts      ← All protected by requireAuth middleware
│   └── authRoutes.ts
├── middleware/
│   ├── sessionMiddleware.ts ← In-memory session store + flash messages
│   └── authMiddleware.ts   ← Redirects unauthenticated users
└── static/
    ├── style.css           ← CSS Grid, custom properties, container queries
    └── app.js              ← Fetch API demo + live programme filter
```

---

## Video Talking Points

### Video 1 — Server Architecture, MVC & Security
- **MVC flow:** request → route → controller → model → view → response
- **Models** use parameterised queries: `db.query("... WHERE id = ?", [id])`
- **XSS prevention:** `escape()` in `views/helpers.ts` wraps all user data
- **Input validation:** `validateProgramme()` / `validateInterest()` in helpers

### Video 2 — Authentication & Sessions
- `sessionMiddleware.ts` creates a session ID, stores data in a server-side Map
- Cookie is `httpOnly` (no JS access) and `sameSite=lax` (CSRF protection)
- `requireAuth` middleware checks `session.user` before every admin route
- Login hashes password with SHA-256 via the Web Crypto API

### Video 3 — SSR vs Client-Side Fetch
- **SSR path:** `POST /interest` → controller → model → redirect (classic PRG pattern)
- **Fetch path:** `POST /api/interest` → JSON response → DOM updated without reload
- **API endpoint:** `GET /api/programmes` returns JSON; page uses it for live filtering
- Both approaches shown side-by-side on the programme detail page

### Video 4 — Frontend CSS & Accessibility
- CSS custom properties (`--color-*`, `--space-*`) for consistent theming
- `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))` for responsive grid
- `@container` query adapts cards without media queries
- `:focus-visible` for keyboard navigation outlines
- Skip-to-content link for screen reader / keyboard users
- Semantic landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`
- Level badges meet WCAG 2.1 AA colour contrast ratio

---

## Security Features
| Threat | Mitigation |
|---|---|
| SQL Injection | Parameterised queries in all models |
| XSS | `escape()` applied to all user-supplied output |
| Session hijacking | httpOnly cookie, server-side session store |
| CSRF | sameSite=lax cookie attribute |
| Unauthorised admin access | `requireAuth` middleware on every admin route |
