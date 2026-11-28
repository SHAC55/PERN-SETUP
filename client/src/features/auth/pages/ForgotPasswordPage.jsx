
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import {
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../../../services/auth.service.js";

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const newPassword = watch("newPassword");

  const getErrorMessage = (error) => {
    return (
      error.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  };

  // Step 1: Request OTP
  const handleEmailSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      const normalizedEmail = data.email.trim().toLowerCase();

      await forgotPassword(normalizedEmail);

      setEmail(normalizedEmail);
      setStep(2);

      toast.success("If your account exists, a reset code has been sent.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Verify OTP
  const handleOtpSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      await verifyResetOtp({
        email,
        otp: data.otp,
      });

      setOtp(data.otp);
      setStep(3);

      toast.success("Reset code verified.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Reset password
  const handlePasswordSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      await resetPassword({
        email,
        otp,
        newPassword: data.newPassword,
      });

      toast.success("Password reset successfully.");

      navigate("/login", {
        replace: true,
        state: { email },
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTitles = {
    1: "Forgot password?",
    2: "Check your email",
    3: "Create new password",
  };

  const stepDescriptions = {
    1: "Enter your email and we'll send you a reset code.",
    2: `Enter the 6-digit code sent to ${email}.`,
    3: "Choose a strong password for your Worthday account.",
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            to="/login"
            className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
          >
            Worthday
          </Link>

          <div className="mt-3 flex justify-center gap-2">
            {[1, 2, 3].map((number) => (
              <div
                key={number}
                className={`h-1.5 w-10 rounded-full ${
                  number <= step
                    ? "bg-[var(--color-accent)]"
                    : "bg-[var(--color-border)]"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[var(--color-text)]">
            {stepTitles[step]}
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
            {stepDescriptions[step]}
          </p>

          {/* Step 1: Email */}
          {step === 1 && (
            <form
              onSubmit={handleSubmit(handleEmailSubmit)}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-transparent px-4 py-3 text-sm outline-none transition focus:border-[var(--color-text)]"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                />

                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-[var(--color-text)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Sending code..." : "Send reset code"}
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <form
              onSubmit={handleSubmit(handleOtpSubmit)}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="otp"
                  className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                >
                  6-digit verification code
                </label>

                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-transparent px-4 py-3 text-center text-lg tracking-[0.4em] outline-none transition focus:border-[var(--color-text)]"
                  {...register("otp", {
                    required: "Verification code is required",
                    pattern: {
                      value: /^\d{6}$/,
                      message: "Enter a valid 6-digit code",
                    },
                  })}
                />

                {errors.otp && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.otp.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-[var(--color-text)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Verifying..." : "Verify code"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                Change email address
              </button>
            </form>
          )}

          {/* Step 3: New password */}
          {step === 3 && (
            <form
              onSubmit={handleSubmit(handlePasswordSubmit)}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                >
                  New password
                </label>

                <input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-transparent px-4 py-3 text-sm outline-none transition focus:border-[var(--color-text)]"
                  {...register("newPassword", {
                    required: "New password is required",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters",
                    },
                  })}
                />

                {errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                >
                  Confirm new password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-transparent px-4 py-3 text-sm outline-none transition focus:border-[var(--color-text)]"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === newPassword || "Passwords do not match",
                  })}
                />

                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-[var(--color-text)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Resetting password..." : "Reset password"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[var(--color-border)] pt-5 text-center">
            <Link
              to="/login"
              className="text-sm font-medium text-[var(--color-text)] hover:underline"
            >
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
