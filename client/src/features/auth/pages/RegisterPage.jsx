
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import AuthLayout from "../components/AuthLayout.jsx";
import { registerUser } from "../../../services/auth.service.js";

const RegisterPage = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (formData) => {
    try {
      await registerUser(formData);

      toast.success("Account created. Verify your email.");

      navigate("/verify-email", {
        state: { email: formData.email },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed."
      );
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing your work, money, and goals in one place."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[var(--color-text)]"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        {/* Full name */}
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="text-[13px] font-semibold">
            Full name
          </label>

          <input
            id="name"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            className="w-full rounded-[var(--radius-input)] border border-[#d5d2cb] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[var(--color-text)] focus:ring-4 focus:ring-[var(--color-accent)]/30"
            {...register("name", {
              required: "Full name is required",
              minLength: {
                value: 2,
                message: "Name must contain at least 2 characters",
              },
            })}
          />

          {errors.name && (
            <p className="text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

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
            <p className="text-xs text-red-600">
              {errors.email.message}
            </p>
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
            placeholder="Create a password"
            autoComplete="new-password"
            className="w-full rounded-[var(--radius-input)] border border-[#d5d2cb] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[var(--color-text)] focus:ring-4 focus:ring-[var(--color-accent)]/30"
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must contain at least 8 characters",
              },
            })}
          />

          {errors.password && (
            <p className="text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-full border border-[var(--color-text)] bg-[var(--color-text)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-accent)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
