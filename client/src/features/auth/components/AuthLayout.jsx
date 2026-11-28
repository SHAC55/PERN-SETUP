
import { Link } from "react-router-dom";

const AuthLayout = ({
  title,
  subtitle,
  children,
  footer,
  showBrand = true,
}) => {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] px-5 py-10">
      <div className="w-full max-w-[440px]">
        {showBrand && (
          <Link
            to="/"
            className="mb-7 inline-block font-heading text-[28px] font-extrabold tracking-[-1.5px]"
          >
            Worthday<span className="text-[var(--color-accent)]">.</span>
          </Link>
        )}

        <section className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-9 max-sm:px-6 max-sm:py-7">
          <div className="mb-7">
            <h1 className="font-heading text-[30px] font-bold tracking-[-1px] max-sm:text-[26px]">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
                {subtitle}
              </p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 text-center text-sm text-[var(--color-muted)]">
              {footer}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-[var(--color-muted)]">
          © {new Date().getFullYear()} Worthday
        </p>
      </div>
    </main>
  );
};

export default AuthLayout;
