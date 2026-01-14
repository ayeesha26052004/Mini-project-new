import { useMutation } from "@tanstack/react-query";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

import api from "../services/api";

interface InferenceResult {
  model_name: string;
  predicted_class: string | number;
  confidence: number;
  probabilities: Record<string, number>;
  heatmap_png_base64: string;
}

interface InferenceHistory {
  result: InferenceResult;
  timestamp: Date;
  preview: string;
}

const severityInfo: Record<string, { color: string; description: string; risk: string }> = {
  No_DR: {
    color: "text-green-400",
    description: "No diabetic retinopathy detected",
    risk: "Low Risk"
  },
  Mild: {
    color: "text-yellow-400",
    description: "Mild non-proliferative diabetic retinopathy",
    risk: "Low-Moderate Risk"
  },
  Moderate: {
    color: "text-orange-400",
    description: "Moderate non-proliferative diabetic retinopathy",
    risk: "Moderate Risk"
  },
  Severe: {
    color: "text-red-400",
    description: "Severe non-proliferative diabetic retinopathy",
    risk: "High Risk"
  },
  PDR: {
    color: "text-red-600",
    description: "Proliferative diabetic retinopathy",
    risk: "Very High Risk"
  }
};

const InferencePage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [history, setHistory] = useState<InferenceHistory[]>([]);
  const [inferenceTime, setInferenceTime] = useState<number | null>(null);

  const inferenceMutation = useMutation({
    mutationFn: async (selectedFile: File) => {
      const startTime = performance.now();
      const formData = new FormData();
      formData.append("file", selectedFile);
      const response = await api.post<InferenceResult>("/inference/", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const endTime = performance.now();
      setInferenceTime(endTime - startTime);
      return response.data;
    },
    onSuccess: (data) => {
      if (localPreview) {
        setHistory((prev) => [
          { result: data, timestamp: new Date(), preview: localPreview },
          ...prev.slice(0, 4)
        ]);
      }
    }
  });

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    setFile(nextFile);
    setFormError(null);
    if (nextFile) {
      setLocalPreview(URL.createObjectURL(nextFile));
    } else {
      setLocalPreview(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setFormError("Please choose a fundus image before running inference.");
      return;
    }
    inferenceMutation.mutate(file);
  };

  const probabilities = useMemo(() => {
    if (!inferenceMutation.data) {
      return [] as Array<{ label: string; value: number }>;
    }
    return Object.entries(inferenceMutation.data.probabilities)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [inferenceMutation.data]);

  const currentSeverityInfo = useMemo(() => {
    if (!inferenceMutation.data) return null;
    const className = String(inferenceMutation.data.predicted_class);
    return severityInfo[className] || { color: "text-slate-400", description: "Unknown", risk: "Unknown" };
  }, [inferenceMutation.data]);

  const maxProbability = useMemo(() => {
    return probabilities.length > 0 ? probabilities[0].value : 0;
  }, [probabilities]);

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {inferenceMutation.isSuccess && inferenceMutation.data && (
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-gray-900/60 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Confidence</p>
                <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {Math.round(inferenceMutation.data.confidence * 100)}%
                </p>
              </div>
              <div className="rounded-full bg-blue-100 dark:bg-blue-500/20 p-3">
                <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-gray-900/60 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Risk Level</p>
                <p className={`mt-1 text-lg font-bold ${currentSeverityInfo?.color || "text-gray-600 dark:text-gray-400"}`}>
                  {currentSeverityInfo?.risk || "Unknown"}
                </p>
              </div>
              <div className="rounded-full bg-purple-100 dark:bg-purple-500/20 p-3">
                <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/40 dark:to-gray-900/60 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Inference Time</p>
                <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">
                  {inferenceTime ? `${Math.round(inferenceTime)}ms` : "N/A"}
                </p>
              </div>
              <div className="rounded-full bg-green-100 dark:bg-green-500/20 p-3">
                <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/40 dark:to-gray-900/60 p-4 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Model</p>
                <p className="mt-1 text-sm font-bold text-orange-600 dark:text-orange-400">
                  {inferenceMutation.data.model_name}
                </p>
              </div>
              <div className="rounded-full bg-orange-100 dark:bg-orange-500/20 p-3">
                <svg className="h-6 w-6 text-orange-600 dark:text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 lg:col-span-2 transition-colors">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Run Live Inference</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Upload a retinal fundus image to generate a prediction with the deployed diagnostic head. Heatmaps help visualize regions driving the decision.
          </p>
          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm">
              <span className="text-gray-700 dark:text-gray-300">Image</span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileChange}
                className="mt-2 block w-full cursor-pointer text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-600 dark:file:bg-primary-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-primary-700 dark:hover:file:bg-primary-600"
              />
            </label>
            {formError ? <p className="text-sm text-red-600 dark:text-red-400">{formError}</p> : null}
            <button
              type="submit"
              disabled={inferenceMutation.isLoading}
              className="w-full rounded-lg bg-primary-600 dark:bg-primary-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {inferenceMutation.isLoading ? "Running inference..." : "Predict"}
            </button>
          </form>
          {localPreview ? (
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Preview</p>
              <img
                src={localPreview}
                alt="Uploaded fundus preview"
                className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-700 object-cover shadow-lg"
              />
            </div>
          ) : null}

          {/* Recent History */}
          {history.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Recent Predictions</h3>
              <div className="mt-3 space-y-2">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-2 transition-colors"
                  >
                    <img
                      src={item.preview}
                      alt="History preview"
                      className="h-12 w-12 rounded border border-gray-300 dark:border-gray-600 object-cover"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className={`text-sm font-semibold ${severityInfo[String(item.result.predicted_class)]?.color || "text-gray-700 dark:text-gray-300"}`}>
                        {item.result.predicted_class}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {Math.round(item.result.confidence * 100)}% • {item.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 lg:col-span-3 transition-colors">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Prediction Results</h2>
          {inferenceMutation.isError ? (
            <div className="mt-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20 p-4">
              <div className="flex items-start gap-3">
                <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">Inference Failed</p>
                  <p className="mt-1 text-sm text-red-600 dark:text-red-300/80">Failed to run inference. Confirm a deployment is available and try again.</p>
                </div>
              </div>
            </div>
          ) : null}
          {inferenceMutation.isSuccess && inferenceMutation.data ? (
            <div className="mt-4 space-y-6">
              {/* Main Prediction Card */}
              <div className="rounded-lg border border-primary-200 dark:border-gray-700 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-gray-800 dark:to-gray-800 p-6 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Predicted Diagnosis</p>
                    <h3 className={`mt-2 text-3xl font-bold ${currentSeverityInfo?.color || "text-primary-600 dark:text-primary-400"}`}>
                      {inferenceMutation.data.predicted_class}
                    </h3>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                      {currentSeverityInfo?.description || "No description available"}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 dark:bg-primary-900/40 px-3 py-1">
                      <div className="h-2 w-2 animate-pulse rounded-full bg-primary-600 dark:bg-primary-400"></div>
                      <span className="text-xs font-semibold text-primary-700 dark:text-primary-400">ACTIVE</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-4 border-t border-primary-200 dark:border-gray-700 pt-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-500">Confidence Score</p>
                    <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                      {Math.round(inferenceMutation.data.confidence * 100)}%
                    </p>
                  </div>
                  <div className="h-8 w-px bg-primary-200 dark:bg-gray-700"></div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-500">Model Version</p>
                    <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      {inferenceMutation.data.model_name}
                    </p>
                  </div>
                </div>
              </div>

              {/* Probability Distribution */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Class Probability Distribution</h3>
                <div className="mt-3 space-y-3">
                  {probabilities.map((item) => {
                    const percentage = item.value * 100;
                    const isTopPrediction = item.value === maxProbability;
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className={`font-medium ${isTopPrediction ? "text-primary-600 dark:text-primary-400" : "text-gray-700 dark:text-gray-300"}`}>
                            {item.label}
                          </span>
                          <span className={`font-mono ${isTopPrediction ? "text-primary-600 dark:text-primary-400" : "text-gray-600 dark:text-gray-400"}`}>
                            {percentage.toFixed(2)}%
                          </span>
                        </div>
                        <div className="relative h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isTopPrediction
                                ? "bg-gradient-to-r from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700"
                                : "bg-gradient-to-r from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-700"
                            }`}
                            style={{ width: `${percentage}%` }}
                          >
                            {isTopPrediction && percentage > 10 && (
                              <div className="absolute inset-0 animate-pulse bg-white/20"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Statistics */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 p-4 transition-colors">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-500">Prediction Certainty</p>
                  <div className="mt-3 flex items-end gap-2">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {inferenceMutation.data.confidence >= 0.9 ? "Very High" :
                       inferenceMutation.data.confidence >= 0.7 ? "High" :
                       inferenceMutation.data.confidence >= 0.5 ? "Moderate" : "Low"}
                    </p>
                    <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
                      ({Math.round(inferenceMutation.data.confidence * 100)}%)
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 p-4 transition-colors">
                  <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-500">Class Distribution</p>
                  <div className="mt-3 flex items-end gap-2">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{probabilities.length}</p>
                    <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">classes analyzed</p>
                  </div>
                </div>
              </div>

              {/* Heatmap Visualization */}
              {inferenceMutation.data.heatmap_png_base64 ? (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Attention Heatmap Visualization</h3>
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
                    Areas highlighted in red indicate regions the model focused on for its prediction
                  </p>
                  <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                    <img
                      src={`data:image/png;base64,${inferenceMutation.data.heatmap_png_base64}`}
                      alt="Model attention heatmap"
                      className="w-full"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800/50">
                <svg className="h-8 w-8 text-gray-400 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">No Predictions Yet</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">Upload a retinal fundus image to begin analysis</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default InferencePage;