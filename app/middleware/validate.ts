import { validateSchema, type Validator } from "../views/validation.ts";
import type { RouteContext } from "../views/router.ts";

// Parses the request FormData and validates it against a schema.
// Attaches { formData, errors, validated, isValid } to ctx.
// Always returns null so the chain continues — the controller checks ctx.isValid.
export function validate(schema: Record<string, Validator[]>) {
  return async (ctx: RouteContext): Promise<null> => {
    const formData = await ctx.request.formData();
    const { isValid, errors, validated } = validateSchema(formData, schema);
    ctx.formData  = formData;
    ctx.errors    = errors;
    ctx.validated = validated;
    ctx.isValid   = isValid;
    return null;
  };
}
