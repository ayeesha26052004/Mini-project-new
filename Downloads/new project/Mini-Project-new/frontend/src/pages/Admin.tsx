const AdminPage = () => {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Administration</h1>
        <p className="mt-2 text-sm text-slate-400">
          User management, audit logs, and role assignments will appear here once the corresponding backend endpoints are available.
        </p>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-6">
        <h2 className="text-lg font-semibold">Next steps</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
          <li>Expose user CRUD APIs from the FastAPI backend.</li>
          <li>Wire up access control so only administrators can reach this route.</li>
          <li>Track changes to datasets and models for compliance auditing.</li>
        </ul>
      </section>
    </div>
  );
};

export default AdminPage;