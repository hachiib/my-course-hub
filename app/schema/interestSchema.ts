import { required, minLength, maxLength, pattern, type Validator } from "../views/validation.ts";

// Validation rules for the student interest registration form
export const interestSchema: Record<string, Validator[]> = {
  name:  [required, minLength(2), maxLength(100)],
  email: [required, pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "email must be a valid email address")],
};
