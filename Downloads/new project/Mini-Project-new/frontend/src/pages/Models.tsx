import { useQuery } from "@tanstack/react-query";

import api from "../services/api";

interface ModelEntry {
  id: string;
  version: string;
  created_at: string;
  description?: string | null;
  metrics?: Record<string, number> | null;
}

const fetchModels = async () => {
  const response = await api.get<ModelEntry[]>("/models/");
  return response.data;
};

const ModelsPage = () => {
  const { data, isLoading, isError } = useQuery({ queryKey: ["models"], queryFn: fetchModels });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Model Registry</h1>
        <p className="mt-2 text-sm text-slate-400">Browse trained checkpoints, their metadata, and evaluation metrics.</p>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-950/60">
        <div className="border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-semibold">Registered Models</h2>
        </div>
        <div className="divide-y divide-slate-800">
          {isLoading ? (
            <p className="px-6 py-6 text-sm text-slate-400">Loading models...</p>
          ) : null}
          {isError ? (
            <p className="px-6 py-6 text-sm text-red-400">Failed to load models.</p>
          ) : null}
          {!isLoading && !isError && (data?.length ?? 0) === 0 ? (
            <p className="px-6 py-6 text-sm text-slate-400">No models registered yet. Train a model to see it here.</p>
          ) : null}
          {data?.map((model) => (
            <article key={model.id} className="px-6 py-5">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-slate-400">Version {model.version}</p>
                  <h3 className="text-lg font-semibold">{model.id.slice(0, 8)}</h3>
                  <p className="text-xs text-slate-500">Created {new Date(model.created_at).toLocaleString()}</p>
                  {model.description ? <p className="mt-2 text-sm text-slate-300">{model.description}</p> : null}
                </div>
                <div className="flex gap-4 text-sm text-slate-300">
                  {model.metrics
                    ? Object.entries(model.metrics).map(([name, value]) => (
                        <div key={name} className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-center">
                          <p className="text-xs uppercase tracking-wide text-slate-400">{name}</p>
                          <p className="mt-1 font-semibold">{typeof value === "number" ? value.toFixed(4) : value}</p>
                        </div>
                      ))
                    : (
                        <p className="rounded-lg border border-dashed border-slate-800 bg-slate-900/60 px-3 py-2 text-slate-400">
                          No metrics logged
                        </p>
                      )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ModelsPage;