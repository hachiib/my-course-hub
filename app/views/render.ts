import { getFlash } from "./flash.ts";
import { currentSession } from "./auth.ts";
import { escape } from "./validation.ts";

type ViewFn<T> = (data: T) => string;

// SERVER-SIDE RENDERING: every page route calls render().
// The server runs the view function, builds a complete HTML document, and sends it.
// The browser receives finished HTML — it never needs to make additional requests to build the page.
export default function render<T>(
  viewFn: ViewFn<T>,
  data: T,
  request: Request,
  status = 200
): Response {
  const content = viewFn(data);
  const headers = new Headers();

  const session = currentSession(request.headers); // determines which nav links to show
  const flash   = getFlash(request.headers, headers); // reads + immediately clears the flash cookie

  const navLinks = session
    ? `<li><a href="/admin">Admin Dashboard</a></li>
       <li>
         <form action="/logout" method="POST" style="display:inline">
           <button type="submit" class="btn-nav">Logout (${escape(session.username)})</button>
         </form>
       </li>`
    : `<li><a href="/login">Admin Login</a></li>`;

  const flashHtml = flash
    ? `<div class="flash flash-success" role="alert" aria-live="polite">
         ${escape(flash)}
       </div>`
    : "";

  headers.set("content-type", "text/html; charset=utf-8");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CourseHub</title>
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>

  <a href="#main-content" class="skip-link">Skip to main content</a>

  <header class="site-header">
    <nav class="nav-container" aria-label="Main navigation">
      <a href="/" class="logo">CourseHub</a>
      <ul class="nav-links" role="list">
        <li><a href="/programmes">Browse Programmes</a></li>
        ${navLinks}
      </ul>
    </nav>
  </header>

  ${flashHtml}

  <main id="main-content">
    ${content}
  </main>

  <footer class="site-footer">
    <div class="container">
      <p>&copy; 2025 CourseHub University. All rights reserved.</p>
    </div>
  </footer>

  <script src="/assets/app.js"></script>
</body>
</html>`;

  return new Response(html, { headers, status });
}
