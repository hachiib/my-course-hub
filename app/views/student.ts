import { escape } from "./validation.ts";
import type { Programme } from "../models/programme.ts";
import type { Module } from "../models/module.ts";

// Returns page content only — render() in render.ts adds the full HTML wrapper

export function homeView(data: { programmes: Programme[] }): string {
  const { programmes } = data;
  return `
    <section class="hero">
      <div class="container">
        <h1>Find Your Perfect Programme</h1>
        <p class="hero-subtitle">Explore undergraduate and postgraduate degrees at CourseHub University</p>
        <div class="hero-actions">
          <a href="/programmes" class="btn btn-white">Browse All Programmes</a>
          <a href="/programmes?level=Undergraduate" class="btn btn-outline-white">Undergraduate</a>
          <a href="/programmes?level=Postgraduate" class="btn btn-outline-white">Postgraduate</a>
        </div>
      </div>
    </section>

    <section class="featured-section">
      <div class="container">
        <h2>Featured Programmes</h2>
        <div class="programme-grid">
          ${programmes.slice(0, 3).map(p => programmeCard(p)).join("")}
        </div>
        <div class="view-all-wrap">
          <a href="/programmes" class="btn btn-primary">View All Programmes</a>
        </div>
      </div>
    </section>
  `;
}

export function programmesView(data: { programmes: Programme[]; level?: string }): string {
  const { programmes, level } = data;
  return `
    <div class="container">
      <div class="page-header">
        <h1>All Programmes</h1>
        <div class="filter-bar" role="group" aria-label="Filter by level">
          <a href="/programmes"                     class="filter-btn ${!level                    ? "active" : ""}">All</a>
          <a href="/programmes?level=Undergraduate" class="filter-btn ${level === "Undergraduate" ? "active" : ""}">Undergraduate</a>
          <a href="/programmes?level=Postgraduate"  class="filter-btn ${level === "Postgraduate"  ? "active" : ""}">Postgraduate</a>
        </div>
      </div>

      ${programmes.length === 0
        ? `<p class="empty-state">No programmes found. <a href="/programmes">View all</a></p>`
        : `<div class="programme-grid" id="programme-grid">
             ${programmes.map(p => programmeCard(p)).join("")}
           </div>`
      }
    </div>
  `;
}

export function programmeView(data: {
  programme: Programme;
  modules: Module[];
  errors?: Record<string, string>;
  formValues?: { name?: string; email?: string };
}): string {
  const { programme, modules, errors = {}, formValues = {} } = data;

  const byYear = modules.reduce<Record<number, Module[]>>((acc, m) => {
    (acc[m.year] ??= []).push(m);
    return acc;
  }, {});

  return `
    <div class="container">
      <a href="/programmes" class="back-link">&larr; All Programmes</a>

      <article class="programme-detail">
        <header class="prog-header">
          <span class="level-badge level-${programme.level === "Undergraduate" ? "ug" : "pg"}">
            ${escape(programme.level)}
          </span>
          <h1>${escape(programme.title)}</h1>
          <p class="prog-desc">${escape(programme.description)}</p>
        </header>

        <section class="modules-section" aria-labelledby="modules-title">
          <h2 id="modules-title">Programme Modules</h2>
          ${Object.keys(byYear).length === 0
            ? "<p>No modules listed yet.</p>"
            : Object.entries(byYear).map(([year, mods]) => `
                <div class="year-group">
                  <h3 class="year-label">Year ${escape(year)}</h3>
                  <div class="module-grid">
                    ${mods.map(m => `
                      <article class="module-card">
                        <h4>${escape(m.title)}</h4>
                        <p>${escape(m.description)}</p>
                        <p class="mod-leader"><strong>Leader:</strong> ${escape(m.leader_name)}</p>
                      </article>
                    `).join("")}
                  </div>
                </div>
              `).join("")
          }
        </section>

        <!-- SSR validation: errors are injected by the server into the HTML on re-render -->
        <section class="interest-section" id="register-interest">
          <h2>Register Your Interest</h2>
          <p>We'll keep you updated about open days and application deadlines.</p>

          <form action="/interest" method="POST" class="interest-form" novalidate>
            <input type="hidden" name="programme_id" value="${programme.id}">

            <div class="form-group">
              <label for="name">Full Name</label>
              <input type="text" id="name" name="name"
                value="${escape(formValues.name ?? "")}"
                required autocomplete="name"
                aria-invalid="${errors.name ? "true" : "false"}"
                aria-describedby="${errors.name ? "name-error" : ""}">
                <!-- aria-invalid: tells screen readers the field has an error (set server-side) -->
                <!-- aria-describedby: links the input to the error message element by ID -->
              ${errors.name
                ? `<span id="name-error" class="error-msg" role="alert">${escape(errors.name)}</span>`
                : ""}
            </div>

            <div class="form-group">
              <label for="email">Email Address</label>
              <input type="email" id="email" name="email"
                value="${escape(formValues.email ?? "")}"
                required autocomplete="email"
                aria-invalid="${errors.email ? "true" : "false"}"
                aria-describedby="${errors.email ? "email-error" : ""}">
              ${errors.email
                ? `<span id="email-error" class="error-msg" role="alert">${escape(errors.email)}</span>`
                : ""}
            </div>

            <button type="submit" class="btn btn-primary">Register Interest</button>
          </form>

          <div class="fetch-demo">
            <h3>Fetch API Demo (client-side version)</h3>
            <p class="hint">Same action, no page reload — uses <code>fetch()</code> to POST JSON.</p>
            <form id="fetch-interest-form" data-programme-id="${programme.id}">
              <div class="form-group">
                <label for="fetch-name">Full Name</label>
                <input type="text" id="fetch-name" placeholder="Full Name" required>
              </div>
              <div class="form-group">
                <label for="fetch-email">Email Address</label>
                <input type="email" id="fetch-email" placeholder="Email Address" required>
              </div>
              <button type="submit" class="btn btn-outline">Submit via Fetch API</button>
              <div id="fetch-status"></div>
            </form>
          </div>
        </section>
      </article>
    </div>
  `;
}

function programmeCard(p: Programme): string {
  return `
    <article class="programme-card">
      <div class="card-body">
        <span class="level-badge level-${p.level === "Undergraduate" ? "ug" : "pg"}">
          ${escape(p.level)}
        </span>
        <h3><a href="/programmes/${p.id}">${escape(p.title)}</a></h3>
        <p class="card-desc">${escape(p.description)}</p>
        <a href="/programmes/${p.id}" class="btn btn-outline"
           aria-label="View details for ${escape(p.title)}">
          View Details &rarr;
        </a>
      </div>
    </article>
  `;
}
