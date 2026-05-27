import { required, minLength, allowedValues, type Validator } from "../views/validation.ts";

// Validation rules for the admin programme create/edit form
export const programmeSchema: Record<string, Validator[]> = {
  title:       [required, minLength(3)],
  level:       [required, allowedValues(["Undergraduate", "Postgraduate"])],
  description: [required, minLength(10)],
};
