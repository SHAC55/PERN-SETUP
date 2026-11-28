
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import AuthLayout from "../components/AuthLayout.jsx";
import { verifyEmail } from "../../../services/auth.service.js";

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email,
      otp: "",
    },
  });

  const onSubmit = async (formData) => {
    try {
      await verifyEmail(formData);

      toast.success("Email verified successfully!");

      navigate("/login", {
        replace: true,
        state: { email: formData.email },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Email verification failed."
      );
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the verification code sent to your email address."
      footer={
        <>
          Wrong email?{" "}
          <Link
            to="/register"
            className="font-semibold text-[var(--color-text)]"
          >
            Create a new account
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[13px] font-semibold">
            Email address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full rounded-[var(--radius-input)] border border-[#d5d2cb] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[var(--color-text)] focus:ring-4 focus:ring-[var(--color-accent)]/30"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            })}
          />

          {errors.email && (
            <p className="text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="otp" className="text-[13px] font-semibold">
            Verification code
          </label>

          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter 6-digit code"
            maxLength={6}
            className="w-full rounded-[var(--radius-input)] border border-[#d5d2cb] bg-white px-3.5 py-3 text-center text-lg tracking-[6px] outline-none transition focus:border-[var(--color-text)] focus:ring-4 focus:ring-[var(--color-accent)]/30"
            {...register("otp", {
              required: "Verification code is required",
              pattern: {
                value: /^\d{6}$/,
                message: "Enter a valid 6-digit code",
              },
            })}
          />

          {errors.otp && (
            <p className="text-xs text-red-600">
              {errors.otp.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-full border border-[var(--color-text)] bg-[var(--color-text)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-accent)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Verifying..." : "Verify email"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
