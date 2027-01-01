import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import type { SignupFormData } from "../types";
import { getPasswordStrength, PASSWORD_MIN_LENGTH } from "../passwordPolicy";

interface SignUpFormProps {
  formData: SignupFormData;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: React.FormEvent) => void;
  loading: boolean;
  error: string;
  termsAccepted: boolean;
  onTermsAcceptedChange: (accepted: boolean) => void;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-[#FF3F3F]/50 focus:bg-white/[0.04]";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-zinc-500";
const STRENGTH_COLORS = ["bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];

export default function SignUpForm({
  formData,
  onChange,
  onSubmit,
  loading,
  error,
  termsAccepted,
  onTermsAcceptedChange,
}: SignUpFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const strength = getPasswordStrength(formData.password);

  return (
    <form onSubmit={onSubmit}>
      <div className="space-y-3.5">
        <div>
          <label htmlFor="signup-name" className={LABEL_CLASS}>Full name</label>
          <input
            id="signup-name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            value={formData.name}
            onChange={onChange}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="signup-email" className={LABEL_CLASS}>Email</label>
          <input
            id="signup-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={onChange}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="signup-password" className={LABEL_CLASS}>Password</label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
              value={formData.password}
              onChange={onChange}
              aria-describedby="signup-password-strength"
              className={`${INPUT_CLASS} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="theme-icon-muted absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div id="signup-password-strength" aria-live="polite" className="mt-2">
            {formData.password ? (
              <>
                <div className="flex gap-1" aria-hidden="true">
                  {STRENGTH_COLORS.map((color, index) => (
                    <span
                      key={color}
                      className={`h-1 flex-1 rounded-full ${
                        index <= strength.level ? STRENGTH_COLORS[strength.level] : "bg-zinc-800"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-zinc-500">
                  Password strength: {strength.label}
                  {strength.level === 0 && ` (use at least ${PASSWORD_MIN_LENGTH} varied characters)`}
                </p>
              </>
            ) : (
              <p className="text-xs text-zinc-500">
                Any {PASSWORD_MIN_LENGTH}+ characters. A short phrase works well.
              </p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2.5 text-xs text-red-400">
          {error}
        </div>
      )}

      <div className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-zinc-400">
        <input
          id="signup-terms"
          type="checkbox"
          checked={termsAccepted}
          onChange={(event) => onTermsAcceptedChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF3F3F]"
        />
        <span>
          <label htmlFor="signup-terms" className="cursor-pointer">I agree to the </label>
          <Link to="/legal#terms" target="_blank" className="font-semibold text-(--app-accent) underline underline-offset-2">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link to="/legal#privacy" target="_blank" className="font-semibold text-(--app-accent) underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </span>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#FF3F3F] py-3 text-sm font-semibold text-white transition hover:bg-[#e53535] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Please wait..." : "Create Account"}
      </button>

      <p className="mt-4 text-xs leading-relaxed text-zinc-500">
        You can post and respond as soon as you sign up. A verified mark appears on a
        profile only after HuntInTown has confirmed that detail.{" "}
        <Link to="/trust#verification" target="_blank" className="underline underline-offset-2">
          What verified means
        </Link>
      </p>
    </form>
  );
}