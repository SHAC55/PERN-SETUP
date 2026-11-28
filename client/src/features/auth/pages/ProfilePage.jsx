import { useAuth } from "../../../hooks/useAuth.js";

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your personal account information.
        </p>
      </div>

      <section className="rounded-[var(--radius-card)] border border-black/10 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent)] text-xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div>
            <h2 className="font-heading text-xl font-bold">
              {user?.name || "User"}
            </h2>

            <p className="text-sm text-gray-500">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-5 border-t border-black/10 pt-6">
          <ProfileField label="Full name" value={user?.name} />
          <ProfileField label="Email address" value={user?.email} />
          <ProfileField
            label="Email verification"
            value={user?.emailVerifiedAt ? "Verified" : "Not verified"}
          />
        </div>
      </section>
    </div>
  );
};

const ProfileField = ({ label, value }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
      {label}
    </p>

    <p className="mt-1 text-sm font-medium">
      {value || "—"}
    </p>
  </div>
);

export default ProfilePage;