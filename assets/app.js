// ============================================================
// app.js — Client-side JavaScript for Course Hub
// Demonstrates fetch() API as an alternative to full page SSR
// Used in Video 3: SSR vs Client-Side Fetch comparison
// ============================================================

// ── Wait for the page to fully load before running any JS ──
document.addEventListener("DOMContentLoaded", () => {
  setupInterestForm();   // Fetch-based interest registration
  setupProgrammeFilter(); // Live filter using /api/programmes
});


// ============================================================
// SECTION 1: Fetch-based Interest Registration
// Replaces the SSR POST /interest form with a JSON API call
// Endpoint: POST /api/interest  (returns JSON, no redirect)
// ============================================================

function setupInterestForm() {
  const form = document.getElementById("fetch-interest-form");
  if (!form) return; // Only runs on the programme detail page

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // Stop the browser doing a full page reload

    // Grab values from the form inputs
    const name = document.getElementById("fetch-name").value.trim();
    const email = document.getElementById("fetch-email").value.trim();
    const programmeId = form.dataset.programmeId; // stored in data-programme-id

    const statusEl = document.getElementById("fetch-status");
    statusEl.textContent = "Sending…";
    statusEl.className = "fetch-status";

    try {
      // Send data as JSON to our API endpoint
      const response = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, programme_id: programmeId }),
      });

      const result = await response.json(); // Parse the JSON response

      if (response.ok) {
        // Success — update the DOM without a page reload
        statusEl.textContent = "✓ " + result.message;
        statusEl.className = "fetch-status fetch-success";
        form.reset();
      } else {
        // Server returned a validation error
        statusEl.textContent = "✗ " + result.error;
        statusEl.className = "fetch-status fetch-error";
      }
    } catch (err) {
      // Network failure or JSON parse error
      statusEl.textContent = "✗ Network error — please try again.";
      statusEl.className = "fetch-status fetch-error";
    }
  });
}


// ============================================================
// SECTION 2: Live Programme Filter
// Fetches all programmes from /api/programmes (JSON)
// then filters them in the browser by level — no page reload
// ============================================================

function setupProgrammeFilter() {
  const filterSelect = document.getElementById("level-filter");
  const container = document.getElementById("programmes-container");
  if (!filterSelect || !container) return; // Only runs on /programmes page

  // Store fetched data so we don't re-fetch on every filter change
  let allProgrammes = [];

  // Fetch the full programme list once on page load
  async function loadProgrammes() {
    try {
      const response = await fetch("/api/programmes");
      const data = await response.json();
      allProgrammes = data.programmes; // Array of programme objects
      renderCards(allProgrammes);     // Show all initially
    } catch (err) {
      container.innerHTML = "<p>Could not load programmes.</p>";
    }
  }

  // Re-render the cards whenever the filter dropdown changes
  filterSelect.addEventListener("change", () => {
    const selected = filterSelect.value; // e.g. "4", "5", "6", or "all"
    const filtered = selected === "all"
      ? allProgrammes
      : allProgrammes.filter((p) => String(p.level) === selected);
    renderCards(filtered);
  });

  // Build HTML cards from an array of programme objects
  function renderCards(programmes) {
    if (programmes.length === 0) {
      container.innerHTML = "<p class='no-results'>No programmes match this filter.</p>";
      return;
    }

    // Map each programme to a card HTML string, then join them
    container.innerHTML = programmes.map((p) => `
      <article class="programme-card" aria-label="${escapeHtml(p.title)}">
        <div class="card-header">
          <span class="level-badge level-${p.level}">Level ${p.level}</span>
        </div>
        <h3><a href="/programmes/${p.id}">${escapeHtml(p.title)}</a></h3>
        <p>${escapeHtml(p.description)}</p>
        <a href="/programmes/${p.id}" class="btn">View Details</a>
      </article>
    `).join("");
  }

  loadProgrammes(); // Kick things off
}


// ============================================================
// UTILITY: Basic HTML escaping for client-side rendered content
// Mirrors the server-side escape() in views/helpers.ts
// Prevents XSS when inserting API data into the DOM
// ============================================================

function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
