// Validator function type: receives field name + value, returns error string or undefined
export type Validator = (name: string, value: string) => string | undefined;

// Built-in validators — compose these in schema files
export function required(name: string, value: string): string | undefined {
  if (!value || !value.trim()) return `${name} is a required field`;
}

export function minLength(min: number): Validator {
  return (name, value) => {
    if (value.trim().length < min) return `${name} must have at least ${min} characters`;
  };
}

export function maxLength(max: number): Validator {
  return (name, value) => {
    if (value.trim().length > max) return `${name} must be under ${max} characters`;
  };
}

export function allowedValues(values: string[]): Validator {
  return (name, value) => {
    if (!values.includes(value)) return `${name} must be one of: ${values.join(", ")}`;
  };
}

export function pattern(regex: RegExp, message: string): Validator {
  return (_name, value) => {
    if (value && !regex.test(value)) return message;
  };
}

// Run a value through a list of validators, returning the first error found
export function validateField(name: string, value: string, validators: Validator[]): string | undefined {
  for (const validator of validators) {
    const error = validator(name, value);
    if (error) return error;
  }
}

// Runs every field in the schema through its validators.
// Returns: isValid (true/false), errors (field → message), validated (safe trimmed values)
export function validateSchema(
  formData: FormData,
  schema: Record<string, Validator[]>
): { isValid: boolean; errors: Record<string, string>; validated: Record<string, string> } {
  const errors: Record<string, string> = {};
  const validated: Record<string, string> = {};

  for (const [name, validators] of Object.entries(schema)) {
    const value = (formData.get(name) ?? "").toString().trim();
    const error = validateField(name, value, validators);
    if (error) {
      errors[name] = error;
    } else {
      validated[name] = value;
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors, validated };
}

// XSS (cross-site scripting): an attacker puts <script>alert('hacked')</script>
// into a form field hoping it runs on other users' browsers.
// escape() converts < > " ' & into harmless HTML entities so they display as text, never execute.
export function escape(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}
