import {
  getPublishedProgrammes,
  getProgrammeById,
} from "../models/programme.ts";
import { getModulesByProgramme } from "../models/module.ts";
import { registerInterest } from "../models/interest.ts";
import { homeView, programmesView, programmeView } from "../views/student.ts";
import { validateSchema } from "../views/validation.ts";
import { interestSchema } from "../schema/interestSchema.ts";
import render from "../views/render.ts";
import redirect from "../views/redirect.ts";
import type { RouteContext } from "../views/router.ts";

export function homeController(ctx: RouteContext): Response {
  return render(
    homeView,
    { programmes: getPublishedProgrammes() },
    ctx.request,
  );
}

export function listProgrammesController(ctx: RouteContext): Response {
  const url = new URL(ctx.request.url);
  const level = url.searchParams.get("level") || undefined;
  return render(
    programmesView,
    { programmes: getPublishedProgrammes(level), level },
    ctx.request,
  );
}

export function showProgrammeController(ctx: RouteContext): Response {
  const id = Number(ctx.params.id);
  const programme = getProgrammeById(id);

  if (!programme || !programme.published) {
    return new Response(
      "<h1>Programme not found</h1><p><a href='/programmes'>Back</a></p>",
      {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8" },
      },
    );
  }

  return render(
    programmeView,
    { programme, modules: getModulesByProgramme(id) },
    ctx.request,
  );
}

// validate(interestSchema) middleware runs first — ctx.isValid / ctx.errors / ctx.validated / ctx.formData are pre-populated
export function registerInterestController(ctx: RouteContext): Response {
  const programme_id = Number(ctx.formData!.get("programme_id"));

  if (!ctx.isValid) {
    const programme = getProgrammeById(programme_id);
    if (!programme) {
      return redirect(new Headers(), "/programmes");
    }
    const formValues = {
      name: String(ctx.formData!.get("name") ?? ""),
      email: String(ctx.formData!.get("email") ?? ""),
    };
    return render(
      programmeView,
      {
        programme,
        modules: getModulesByProgramme(programme_id),
        errors: ctx.errors,
        formValues,
      },
      ctx.request,
    );
  }

  registerInterest(programme_id, ctx.validated!.name, ctx.validated!.email);
  return redirect(
    new Headers(),
    `/programmes/${programme_id}#register-interest`,
    "Thanks! We've registered your interest.",
  );
}

// JSON endpoint — parses body itself, not wired through validate middleware
export async function registerInterestAPIController(
  ctx: RouteContext,
): Promise<Response> {
  const body = await ctx.request.json();
  const formData = new FormData();
  formData.set("name", String(body.name ?? ""));
  formData.set("email", String(body.email ?? ""));
  const programme_id = Number(body.programme_id);

  const { isValid, errors, validated } = validateSchema(
    formData,
    interestSchema,
  );
  if (!isValid) {
    return Response.json({ success: false, errors }, { status: 400 });
  }

  registerInterest(programme_id, validated.name, validated.email);
  return Response.json({ success: true, message: "Interest registered!" });
}

export function apiProgrammesController(ctx: RouteContext): Response {
  const url = new URL(ctx.request.url);
  const level = url.searchParams.get("level") || undefined;
  return Response.json(getPublishedProgrammes(level));
}
