
const DashboardPage = () => {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm text-gray-500">Monday, November 27</p>

        <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight">
          Good evening.
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Here's what's happening with your day.
        </p>
      </section>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Tasks completed"
          value="0"
          description="No tasks completed yet"
        />

        <SummaryCard
          title="Active projects"
          value="0"
          description="Projects you're working on"
        />

        <SummaryCard
          title="Monthly income"
          value="₹0"
          description="Income recorded this month"
        />

        <SummaryCard
          title="Monthly expenses"
          value="₹0"
          description="Expenses recorded this month"
        />
      </section>

      {/* Main dashboard sections */}
      <section className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold">
              Today's tasks
            </h3>

            <button className="text-sm font-semibold text-gray-500 transition hover:text-black">
              View all
            </button>
          </div>

          <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-gray-200">
            <p className="text-sm text-gray-400">
              Your tasks will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <h3 className="mb-6 font-heading text-lg font-bold">
            Quick overview
          </h3>

          <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-gray-200">
            <p className="text-sm text-gray-400">
              Your activity will appear here.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

const SummaryCard = ({ title, value, description }) => {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <p className="mt-4 font-heading text-3xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
};

export default DashboardPage;
