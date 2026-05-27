import { serveDir } from "@std/http/file-server";
import { Router } from "./router.ts";
import { withLogs } from "../middleware/logging.ts";
import { requiresSession, excludesSession } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.ts";
import { interestSchema } from "../schema/interestSchema.ts";
import { programmeSchema } from "../schema/programmeSchema.ts";
import {
  homeController,
  listProgrammesController,
  showProgrammeController,
  registerInterestController,
  registerInterestAPIController,
  apiProgrammesController,
} from "../controllers/student.ts";
import {
  showLoginController,
  processLoginController,
  logoutController,
} from "../controllers/auth.ts";
import {
  dashboardController,
  newProgrammeFormController,
  createProgrammeController,
  editProgrammeFormController,
  updateProgrammeController,
  deleteProgrammeController,
  viewInterestsController,
  deleteInterestController,
} from "../controllers/admin.ts";
import { notFoundController } from "../controllers/notFound.ts";

const app = new Router();

// withLogs runs on every request before any route is matched
app.use(withLogs);

// Route pattern: app.method(path, [...middleware], controller)
// Middleware runs left to right — first one to return a Response stops the chain.

// ── Student ───────────────────────────────────────────────────────────────────
app.get("/", homeController);
app.get("/programmes", listProgrammesController);
app.get("/programmes/:id", showProgrammeController); // :id extracted into ctx.params.id
app.post("/interest", validate(interestSchema), registerInterestController); // validate runs first, sets ctx.isValid
app.post("/api/interest", registerInterestAPIController); // JSON endpoint — no form middleware needed
app.get("/api/programmes", apiProgrammesController);

// ── Auth ──────────────────────────────────────────────────────────────────────
app.get("/login", excludesSession, showLoginController); // logged-in users get redirected away
app.post("/login", excludesSession, processLoginController);
app.post("/logout", logoutController);

// ── Admin ─────────────────────────────────────────────────────────────────────
// requiresSession on every admin route — unauthenticated users get redirected to /login
app.get("/admin", requiresSession, dashboardController);
app.get("/admin/programmes/new", requiresSession, newProgrammeFormController);
app.post(
  "/admin/programmes",
  requiresSession,
  validate(programmeSchema),
  createProgrammeController,
);
app.get(
  "/admin/programmes/:id/edit",
  requiresSession,
  editProgrammeFormController,
);
app.get(
  "/admin/programmes/:id/interests",
  requiresSession,
  viewInterestsController,
);
app.post(
  "/admin/programmes/:id/delete",
  requiresSession,
  deleteProgrammeController,
);
app.post(
  "/admin/programmes/:id",
  requiresSession,
  validate(programmeSchema),
  updateProgrammeController,
);
app.post(
  "/admin/interests/:id/delete",
  requiresSession,
  deleteInterestController,
);

export default async function server(request: Request): Promise<Response> {
  // Static assets bypass the router
  if (new URL(request.url).pathname.startsWith("/assets")) {
    return serveDir(request, { fsRoot: ".", urlRoot: "" });
  }

  return (
    (await app.handle({ request })) ??
    notFoundController({ request, params: {} })
  );
}
