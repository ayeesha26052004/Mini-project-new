import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";

import api from "../services/api";

interface Dataset {
  id: string;
  name: string;
  description?: string | null;
  storage_path: string;
  samples: number;
  status: string;
  created_at: string;
}

interface DatasetListResponse {
  items: Dataset[];
  total: number;
}

const DatasetsPage = () => {
  const [formState, setFormState] = useState({
    name: "",
    description: "",
    storage_path: "demo/new-dataset",
    samples: 0
  });

  const queryClient = useQueryClient();

  const fetcher = async () => {
    const response = await api.get<DatasetListResponse>("/datasets/");
    return response.data;
  };

  const { data, isFetching } = useQuery({ queryKey: ["datasets"], queryFn: fetcher });

  const mutation = useMutation({
    mutationFn: async () => {
      await api.post("/datasets/", {
        ...formState,
        metadata: { created_from: "frontend" }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["datasets"] });
      setFormState({ name: "", description: "", storage_path: "demo/new-dataset", samples: 0 });
    }
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="lg:col-span-2 space-y-4">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/80 p-5 shadow-lg transition-colors">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Datasets ({data?.total ?? 0})</h2>
            {isFetching && <span className="text-xs text-gray-500 dark:text-gray-400">Refreshing...</span>}
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead>
                <tr className="text-left text-gray-600 dark:text-gray-400">
                  <th className="py-2">Name</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Samples</th>
                  <th className="py-2">Storage Path</th>
                  <th className="py-2">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-gray-700 dark:text-gray-200">
                {data?.items.map((dataset) => (
                  <tr key={dataset.id}>
                    <td className="py-2 font-medium">{dataset.name}</td>
                    <td className="py-2">
                      <span className="rounded-full bg-blue-100 dark:bg-gray-800 px-2 py-1 text-xs uppercase tracking-wide text-blue-700 dark:text-gray-300">
                        {dataset.status}
                      </span>
                    </td>
                    <td className="py-2">{dataset.samples}</td>
                    <td className="py-2">{dataset.storage_path}</td>
                    <td className="py-2 text-gray-500 dark:text-gray-400">{new Date(dataset.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:via-blue-900/30 dark:to-gray-900/60 p-5 shadow-md transition-colors">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Register Dataset</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Provide a dataset folder path (relative to backend `DATA_ROOT`). Ensure the folder follows an ImageFolder-style layout (class folders containing images).
        </p>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm">
            <span className="text-gray-700 dark:text-gray-300">Name</span>
            <input
              required
              value={formState.name}
              onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-700 dark:text-gray-300">Description</span>
            <textarea
              value={formState.description}
              onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-700 dark:text-gray-300">Storage Path</span>
            <input
              required
              value={formState.storage_path}
              onChange={(event) => setFormState((prev) => ({ ...prev, storage_path: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            />
          </label>
          <label className="block text-sm">
            <span className="text-gray-700 dark:text-gray-300">Samples</span>
            <input
              type="number"
              min={0}
              value={formState.samples}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, samples: Number(event.target.value ?? 0) }))
              }
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            />
          </label>
          <button
            type="submit"
            disabled={mutation.isLoading}
            className="w-full rounded-lg bg-primary-600 dark:bg-primary-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isLoading ? "Registering..." : "Register dataset"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default DatasetsPage;
