import { useMemo } from "react";

const mockMetrics = [
  { label: "Validation Accuracy", value: 0.92 },
  { label: "F1 Score", value: 0.88 },
  { label: "AUC", value: 0.95 }
];

const mockTrends = [
  { epoch: 1, accuracy: 0.72 },
  { epoch: 2, accuracy: 0.79 },
  { epoch: 3, accuracy: 0.84 },
  { epoch: 4, accuracy: 0.88 },
  { epoch: 5, accuracy: 0.9 }
];

const AnalyticsPage = () => {
  const accuracyDelta = useMemo(() => {
    if (mockTrends.length < 2) {
      return 0;
    }
    const first = mockTrends[0]?.accuracy ?? 0;
    const last = mockTrends[mockTrends.length - 1]?.accuracy ?? 0;
    return last - first;
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="mt-2 text-sm text-slate-400">
          Model monitoring dashboards will surface once training runs log evaluation history. Current values show placeholder data.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockMetrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
            <p className="text-sm text-slate-400">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold text-primary">{(metric.value * 100).toFixed(1)}%</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-6">
        <h2 className="text-lg font-semibold">Accuracy trend (placeholder)</h2>
        <p className="mt-2 text-sm text-slate-400">
          Accuracy improved {(accuracyDelta * 100).toFixed(1)} percentage points across the last {mockTrends.length} epochs. Integrate your training metrics API to replace this stub with live charts.
        </p>
        <ol className="mt-4 space-y-2 text-sm text-slate-300">
          {mockTrends.map((point) => (
            <li key={point.epoch} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2">
              <span>Epoch {point.epoch}</span>
              <span className="font-mono">{(point.accuracy * 100).toFixed(2)}%</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default AnalyticsPage;