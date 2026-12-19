export const PASSWORD_RULE = "Use at least 6 characters with one uppercase and one lowercase letter";

export function passwordError(value) {
  if (!value) return "Enter a password";
  if (value.length < 6 || !/[A-Z]/.test(value) || !/[a-z]/.test(value)) return PASSWORD_RULE;
  return "";
}

export const emailError = (v) => (!v ? "Enter your email" : /^\S+@\S+\.\S+$/.test(v) ? "" : "Enter a valid email address");

// Only follow same-site paths after login.
export const safeNext = (value) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard");
