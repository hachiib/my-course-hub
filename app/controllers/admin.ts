import {
  getAllProgrammes, getProgrammeById,
  createProgramme, updateProgramme, deleteProgramme,
} from "../models/programme.ts";
import { getInterestsByProgramme, deleteInterest } from "../models/interest.ts";
import { adminDashboardView, programmeFormView, interestsView } from "../views/admin.ts";
import render from "../views/render.ts";
import redirect from "../views/redirect.ts";
import type { RouteContext } from "../views/router.ts";

export function dashboardController(ctx: RouteContext): Response {
  return render(adminDashboardView, { programmes: getAllProgrammes() }, ctx.request);
}

export function newProgrammeFormController(ctx: RouteContext): Response {
  return render(programmeFormView, {}, ctx.request);
}

// validate(programmeSchema) middleware runs first — ctx.isValid / ctx.errors / ctx.validated / ctx.formData are pre-populated
export function createProgrammeController(ctx: RouteContext): Response {
  if (!ctx.isValid) {
    const formValues = {
      title:       String(ctx.formData!.get("title")       ?? ""),
      level:       String(ctx.formData!.get("level")       ?? ""),
      description: String(ctx.formData!.get("description") ?? ""),
    };
    return render(programmeFormView, { errors: ctx.errors, formValues }, ctx.request);
  }

  createProgramme(ctx.validated!.title, ctx.validated!.level, ctx.validated!.description);
  return redirect(new Headers(), "/admin", "Programme created.");
}

export function editProgrammeFormController(ctx: RouteContext): Response {
  const programme = getProgrammeById(Number(ctx.params.id));
  if (!programme) return redirect(new Headers(), "/admin");
  return render(programmeFormView, { programme }, ctx.request);
}

// validate(programmeSchema) middleware runs first
export function updateProgrammeController(ctx: RouteContext): Response {
  const id        = Number(ctx.params.id);
  const published = ctx.formData!.get("published") === "1" ? 1 : 0;
  const programme = getProgrammeById(id);

  if (!ctx.isValid || !programme) {
    const formValues = {
      title:       String(ctx.formData!.get("title")       ?? ""),
      level:       String(ctx.formData!.get("level")       ?? ""),
      description: String(ctx.formData!.get("description") ?? ""),
      published:   String(published),
    };
    return render(programmeFormView, { programme: programme ?? undefined, errors: ctx.errors, formValues }, ctx.request);
  }

  updateProgramme(id, ctx.validated!.title, ctx.validated!.level, ctx.validated!.description, published);
  return redirect(new Headers(), "/admin", "Programme updated.");
}

export function deleteProgrammeController(ctx: RouteContext): Response {
  deleteProgramme(Number(ctx.params.id));
  return redirect(new Headers(), "/admin", "Programme deleted.");
}

export function viewInterestsController(ctx: RouteContext): Response {
  const programme = getProgrammeById(Number(ctx.params.id));
  if (!programme) return redirect(new Headers(), "/admin");
  return render(interestsView, { programme, interests: getInterestsByProgramme(programme.id) }, ctx.request);
}

export function deleteInterestController(ctx: RouteContext): Response {
  deleteInterest(Number(ctx.params.id));
  const referer = ctx.request.headers.get("Referer") ?? "/admin";
  return redirect(new Headers(), referer, "Registration removed.");
}
