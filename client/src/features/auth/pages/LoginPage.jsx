import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../../../hooks/useAuth.js";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: location.state?.email || "",
      password: "",
    },
  });

  const onSubmit = async (formData) => {
    try {
      await login(formData);

      toast.success("Welcome back!");

      const redirectTo = location.state?.from?.pathname || "/app";

      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid email or password.",
      );
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue with your work, money, and goals."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[var(--color-text)]"
          >
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Email */}
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[13px] font-semibold">
            Email address
          </label>

          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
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
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-[13px] font-semibold">
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            className="w-full rounded-[var(--radius-input)] border border-[#d5d2cb] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[var(--color-text)] focus:ring-4 focus:ring-[var(--color-accent)]/30"
            {...register("password", {
              required: "Password is required",
            })}
          />

          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)]"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-full border border-[var(--color-text)] bg-[var(--color-text)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-accent)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
