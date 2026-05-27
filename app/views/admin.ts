import { escape } from "./validation.ts";
import type { Programme } from "../models/programme.ts";
import type { Interest } from "../models/interest.ts";

// Returns page content only — render() in render.ts adds the full HTML wrapper

export function adminDashboardView(data: { programmes: Programme[] }): string {
  const { programmes } = data;
  return `
    <div class="container">
      <div class="admin-bar">
        <h1>Admin Dashboard</h1>
        <a href="/admin/programmes/new" class="btn btn-primary">+ New Programme</a>
      </div>

      <section>
        <h2>Programmes</h2>
        <table class="admin-table" aria-label="Programmes">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Level</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${programmes.map(p => `
              <tr>
                <td>${escape(p.title)}</td>
                <td>${escape(p.level)}</td>
                <td>
                  <span class="status-badge ${p.published ? "published" : "draft"}">
                    ${p.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td class="actions-cell">
                  <a href="/admin/programmes/${p.id}/edit" class="btn btn-sm btn-outline">Edit</a>
                  <a href="/admin/programmes/${p.id}/interests" class="btn btn-sm btn-outline">Interests</a>
                  <form action="/admin/programmes/${p.id}/delete" method="POST" style="display:inline">
                    <button type="submit" class="btn btn-sm btn-danger"
                      onclick="return confirm('Delete ${escape(p.title)}?')">Delete</button>
                  </form>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </section>
    </div>
  `;
}

export function programmeFormView(data: {
  programme?: Programme;
  errors?: Record<string, string>;
  formValues?: { title?: string; level?: string; description?: string; published?: string };
}): string {
  const { programme, errors = {}, formValues = {} } = data;
  const isEdit    = !!programme;
  const action    = isEdit ? `/admin/programmes/${programme!.id}` : "/admin/programmes";
  const pageTitle = isEdit ? `Edit: ${programme!.title}` : "New Programme";

  const v = {
    title:       formValues.title       ?? programme?.title       ?? "",
    level:       formValues.level       ?? programme?.level       ?? "",
    description: formValues.description ?? programme?.description ?? "",
    published:   formValues.published   ?? String(programme?.published ?? "1"),
  };

  return `
    <div class="container">
      <a href="/admin" class="back-link">&larr; Back to Dashboard</a>
      <h1>${escape(pageTitle)}</h1>

      <form action="${action}" method="POST" class="admin-form" novalidate>
        <div class="form-group">
          <label for="title">Programme Title</label>
          <input type="text" id="title" name="title"
            value="${escape(v.title)}" required
            aria-invalid="${errors.title ? "true" : "false"}">
          ${errors.title ? `<span class="error-msg">${escape(errors.title)}</span>` : ""}
        </div>

        <div class="form-group">
          <label for="level">Level</label>
          <select id="level" name="level" required
            aria-invalid="${errors.level ? "true" : "false"}">
            <option value="">Select...</option>
            <option value="Undergraduate" ${v.level === "Undergraduate" ? "selected" : ""}>Undergraduate</option>
            <option value="Postgraduate"  ${v.level === "Postgraduate"  ? "selected" : ""}>Postgraduate</option>
          </select>
          ${errors.level ? `<span class="error-msg">${escape(errors.level)}</span>` : ""}
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea id="description" name="description" rows="5" required
            aria-invalid="${errors.description ? "true" : "false"}">${escape(v.description)}</textarea>
          ${errors.description ? `<span class="error-msg">${escape(errors.description)}</span>` : ""}
        </div>

        <div class="form-group">
          <label for="published">Status</label>
          <select id="published" name="published">
            <option value="1" ${v.published === "1" ? "selected" : ""}>Published</option>
            <option value="0" ${v.published === "0" ? "selected" : ""}>Draft</option>
          </select>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${isEdit ? "Save Changes" : "Create Programme"}
          </button>
          <a href="/admin" class="btn btn-outline">Cancel</a>
        </div>
      </form>
    </div>
  `;
}

export function interestsView(data: { programme: Programme; interests: Interest[] }): string {
  const { programme, interests } = data;
  return `
    <div class="container">
      <a href="/admin" class="back-link">&larr; Back to Dashboard</a>
      <h1>Interested Students</h1>
      <h2>${escape(programme.title)}</h2>
      <p>${interests.length} student(s) registered interest.</p>

      ${interests.length === 0
        ? "<p>No registrations yet.</p>"
        : `<table class="admin-table">
             <thead>
               <tr>
                 <th scope="col">Name</th>
                 <th scope="col">Email</th>
                 <th scope="col">Date</th>
                 <th scope="col">Action</th>
               </tr>
             </thead>
             <tbody>
               ${interests.map(i => `
                 <tr>
                   <td>${escape(i.student_name)}</td>
                   <td>${escape(i.email)}</td>
                   <td>${escape(i.created_at)}</td>
                   <td>
                     <form action="/admin/interests/${i.id}/delete" method="POST">
                       <button type="submit" class="btn btn-sm btn-danger">Remove</button>
                     </form>
                   </td>
                 </tr>
               `).join("")}
             </tbody>
           </table>`
      }
    </div>
  `;
}
