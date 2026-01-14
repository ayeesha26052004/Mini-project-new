import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChangeEvent, FormEvent, useState } from "react";

import api from "../services/api";

interface TrainingJob {
  id: string;
  dataset_id: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface TrainingPayload {
  dataset_id: string;
  config: {
    epochs: number;
    batch_size: number;
    learning_rate: number;
    mlp_hidden: number[];
    mlp_dropout: number;
  };
}

type DatasetSummary = { id: string; name: string };

const TrainingPage = () => {
  const [form, setForm] = useState<TrainingPayload>({
    dataset_id: "",
    config: {
      epochs: 20,
      batch_size: 32,
      learning_rate: 0.0003,
      mlp_hidden: [1024, 512],
      mlp_dropout: 0.3
    }
  });

  const client = useQueryClient();

  const datasetsQuery = useQuery({
    queryKey: ["datasets"],
    queryFn: async () => {
      const response = await api.get("/datasets/");
      return response.data.items as DatasetSummary[];
    }
  });

  const jobsQuery = useQuery({
    queryKey: ["training-jobs"],
    queryFn: async () => {
      const response = await api.get<TrainingJob[]>("/training/");
      return response.data;
    },
    refetchInterval: 10000
  });

  const enqueueMutation = useMutation({
    mutationFn: async () => {
      await api.post("/training/", form);
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["training-jobs"] });
    }
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    enqueueMutation.mutate();
  };

  const handleDatasetChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const datasetId = event.target.value;
    setForm((prev: TrainingPayload) => ({ ...prev, dataset_id: datasetId }));
  };

  const handleNumberConfigChange = (key: keyof TrainingPayload["config"]) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = Number(event.target.value);
      setForm((prev: TrainingPayload) => ({
        ...prev,
        config: { ...prev.config, [key]: nextValue }
      }));
    };

  const handleHiddenLayersChange = (event: ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const layers = rawValue
      .split(",")
      .map((value: string) => Number(value.trim()))
      .filter((value: number) => !Number.isNaN(value) && value > 0);

    setForm((prev: TrainingPayload) => ({
      ...prev,
      config: { ...prev.config, mlp_hidden: layers }
    }));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
        <h2 className="text-lg font-semibold">Queue Training Job</h2>
        <p className="mt-1 text-sm text-slate-400">
          Submit a training job for the frozen DINOv3 backbone with trainable MLP head. Jobs run asynchronously via Redis + RQ workers.
        </p>

        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="text-sm">
            <span className="text-slate-300">Dataset</span>
            <select
              required
              value={form.dataset_id}
              onChange={handleDatasetChange}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            >
              <option value="" disabled>
                Select dataset
              </option>
              {datasetsQuery.data?.map((dataset: DatasetSummary) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            <span className="text-slate-300">Epochs</span>
            <input
              type="number"
              min={1}
              max={200}
              value={form.config.epochs}
              onChange={handleNumberConfigChange("epochs")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            />
          </label>

          <label className="text-sm">
            <span className="text-slate-300">Batch Size</span>
            <input
              type="number"
              min={1}
              max={512}
              value={form.config.batch_size}
              onChange={handleNumberConfigChange("batch_size")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            />
          </label>

          <label className="text-sm">
            <span className="text-slate-300">Learning Rate</span>
            <input
              type="number"
              step="0.0001"
              value={form.config.learning_rate}
              onChange={handleNumberConfigChange("learning_rate")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            />
          </label>

          <label className="text-sm">
            <span className="text-slate-300">Dropout</span>
            <input
              type="number"
              step="0.05"
              min={0}
              max={0.9}
              value={form.config.mlp_dropout}
              onChange={handleNumberConfigChange("mlp_dropout")}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            />
          </label>

          <label className="text-sm md:col-span-2">
            <span className="text-slate-300">MLP Hidden Layers</span>
            <input
              value={form.config.mlp_hidden.join(",")}
              onChange={handleHiddenLayersChange}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 focus:border-primary focus:outline-none"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Provide comma-separated integers, e.g. `1024,512`
            </span>
          </label>

          <button
            type="submit"
            disabled={enqueueMutation.isLoading}
            className="md:col-span-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enqueueMutation.isLoading ? "Queuing job..." : "Queue training"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Jobs</h2>
          <button
            type="button"
            onClick={() => jobsQuery.refetch()}
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            Refresh
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-800">
          <table className="min-w-full divide-y divide-slate-800 text-sm text-slate-200">
            <thead className="bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-2 text-left">Job ID</th>
                <th className="px-4 py-2 text-left">Dataset</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Created</th>
                <th className="px-4 py-2 text-left">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {jobsQuery.data?.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-2 font-mono text-xs">{job.id.slice(0, 8)}</td>
                  <td className="px-4 py-2">{job.dataset_id}</td>
                  <td className="px-4 py-2 capitalize">{job.status}</td>
                  <td className="px-4 py-2 text-slate-400">{new Date(job.created_at).toLocaleString()}</td>
                  <td className="px-4 py-2 text-slate-400">{new Date(job.updated_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default TrainingPage;