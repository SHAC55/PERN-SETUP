
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

const AppLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleProfileClick = () => {
    closeMobileMenu();
    navigate("/app/profile");
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/10 bg-white px-5 md:hidden">
        <NavLink
          to="/app"
          onClick={closeMobileMenu}
          className="font-heading text-xl font-extrabold tracking-tight"
        >
          Worthday<span className="text-[var(--color-accent)]">.</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          className="rounded-xl border border-black/10 px-4 py-2 text-sm font-medium transition hover:bg-gray-100"
        >
          {mobileMenuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="sticky top-16 z-20 flex flex-col gap-2 border-b border-black/10 bg-white p-5 md:hidden">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <NavItem label="Overview" to="/app" onClick={closeMobileMenu} />
          <NavItem label="Tasks" to="/app/tasks" onClick={closeMobileMenu} />
          <NavItem label="Projects" to="/app/projects" onClick={closeMobileMenu} />
          <NavItem label="Calendar" to="/app/calendar" onClick={closeMobileMenu} />

          <p className="mb-2 mt-5 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Personal
          </p>

          <NavItem label="Finance" to="/app/finance" onClick={closeMobileMenu} />
          <NavItem label="Goals" to="/app/goals" onClick={closeMobileMenu} />

          <div className="mt-4 border-t border-black/10 pt-4">
            <UserProfile
              user={user}
              logout={logout}
              onProfileClick={handleProfileClick}
            />
          </div>
        </nav>
      )}

      <div className="flex min-h-[calc(100vh-4rem)] md:min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-black/10 bg-white px-5 py-6 md:flex">
          <NavLink
            to="/app"
            className="mb-10 inline-block font-heading text-2xl font-extrabold tracking-tight"
          >
            Worthday<span className="text-[var(--color-accent)]">.</span>
          </NavLink>

          <nav className="flex flex-col gap-2">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Workspace
            </p>

            <NavItem label="Overview" to="/app" />
            <NavItem label="Tasks" to="/app/tasks" />
            <NavItem label="Projects" to="/app/projects" />
            <NavItem label="Calendar" to="/app/calendar" />

            <p className="mb-2 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Personal
            </p>

            <NavItem label="Finance" to="/app/finance" />
            <NavItem label="Goals" to="/app/goals" />
          </nav>

          {/* Desktop User Section */}
          <div className="mt-auto border-t border-black/10 pt-5">
            <UserProfile
              user={user}
              logout={logout}
              onProfileClick={handleProfileClick}
            />
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <header className="hidden h-16 items-center justify-between border-b border-black/10 bg-white/70 px-8 backdrop-blur-md md:flex">
            <h1 className="font-heading text-lg font-bold">
              Overview
            </h1>

            <span className="text-sm text-gray-500">
              Your personal workspace
            </span>
          </header>

          <div className="p-5 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

/* Navigation Item */
const NavItem = ({ label, to, onClick }) => {
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          isActive
            ? "bg-[var(--color-accent)] text-black"
            : "text-gray-600 hover:bg-gray-100 hover:text-black"
        }`
      }
    >
      {label}
    </NavLink>
  );
};

/* User Profile */
const UserProfile = ({ user, logout, onProfileClick }) => {
  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <>
      <button
        type="button"
        onClick={onProfileClick}
        className="mb-4 flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-gray-100"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-sm font-bold">
          {initial}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {user?.name || "User"}
          </p>

          <p className="truncate text-xs text-gray-500">
            {user?.email || ""}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={logout}
        className="w-full rounded-xl px-3 py-2 text-left text-sm text-gray-600 transition hover:bg-gray-100 hover:text-black"
      >
        Sign out
      </button>
    </>
  );
};

export default AppLayout;
