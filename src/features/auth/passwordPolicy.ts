export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_POLICY_MESSAGE =
  "Use at least 8 characters, and avoid repeating the same few.";

// Keep in sync with Signup in backend/controllers/authController.js.
export function isPasswordValid(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH && new Set(password).size >= 4;
}

export interface PasswordStrength {
  /** 0 (too short) to 3 (strong) */
  level: 0 | 1 | 2 | 3;
  label: string;
}

/** Guidance only: anything from "Okay" upwards is accepted. */
export function getPasswordStrength(password: string): PasswordStrength {
  if (!isPasswordValid(password)) return { level: 0, label: "Too weak" };
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
    pattern.test(password),
  ).length;
  const points = variety + (password.length >= 12 ? 2 : 0);
  if (points >= 4) return { level: 3, label: "Strong" };
  if (points >= 3) return { level: 2, label: "Good" };
  return { level: 1, label: "Okay" };
}