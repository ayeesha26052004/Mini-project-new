import { useMutation } from "@tanstack/react-query";
import { ChangeEvent, FormEvent, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line } from "recharts";

import api from "../services/api";

interface InferenceResult {
  model_name: string;
  predicted_class: string | number;
  confidence: number;
  probabilities: Record<string, number>;
  heatmap_png_base64: string;
}

interface BulkPredictionResult {
  filename: string;
  result: InferenceResult;
  preview: string;
  timestamp: Date;
}

const severityInfo: Record<string, { color: string; bgColor: string; description: string; risk: string }> = {
  No_DR: {
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    description: "No diabetic retinopathy detected",
    risk: "Low Risk"
  },
  Mild: {
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/10",
    description: "Mild non-proliferative diabetic retinopathy",
    risk: "Low-Moderate Risk"
  },
  Moderate: {
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    description: "Moderate non-proliferative diabetic retinopathy",
    risk: "Moderate Risk"
  },
  Severe: {
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    description: "Severe non-proliferative diabetic retinopathy",
    risk: "High Risk"
  },
  PDR: {
    color: "text-red-600",
    bgColor: "bg-red-600/10",
    description: "Proliferative diabetic retinopathy",
    risk: "Very High Risk"
  }
};

const BulkPredictionPage = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<BulkPredictionResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<BulkPredictionResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [showAnalytics, setShowAnalytics] = useState(false);

  const bulkInferenceMutation = useMutation({
    mutationFn: async (selectedFiles: File[]) => {
      const predictions: BulkPredictionResult[] = [];
      setProgress({ current: 0, total: selectedFiles.length });

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await api.post<InferenceResult>("/inference/", formData, {
            headers: { "Content-Type": "multipart/form-data" }
          });

          predictions.push({
            filename: file.name,
            result: response.data,
            preview: URL.createObjectURL(file),
            timestamp: new Date()
          });

          setProgress({ current: i + 1, total: selectedFiles.length });
        } catch (error) {
          console.error(`Failed to process ${file.name}:`, error);
        }
      }

      return predictions;
    },
    onSuccess: (data) => {
      setResults(data);
      setProgress({ current: 0, total: 0 });
    }
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    setFiles(selectedFiles);
    setFormError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (files.length === 0) {
      setFormError("Please select at least one image for bulk prediction.");
      return;
    }
    setResults([]);
    setSelectedResult(null);
    bulkInferenceMutation.mutate(files);
  };

  const handleViewDetails = (result: BulkPredictionResult) => {
    setSelectedResult(result);
  };

  const handleCloseDetails = () => {
    setSelectedResult(null);
  };

  const exportToCSV = () => {
    const headers = ["Filename", "Predicted Class", "Confidence (%)", "Risk Level", "Timestamp"];
    const rows = results.map((r) => [
      r.filename,
      r.result.predicted_class,
      (r.result.confidence * 100).toFixed(2),
      severityInfo[String(r.result.predicted_class)]?.risk || "Unknown",
      r.timestamp.toLocaleString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bulk_predictions_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summaryStats = {
    total: results.length,
    noDR: results.filter((r) => String(r.result.predicted_class) === "No_DR").length,
    mild: results.filter((r) => String(r.result.predicted_class) === "Mild").length,
    moderate: results.filter((r) => String(r.result.predicted_class) === "Moderate").length,
    severe: results.filter((r) => String(r.result.predicted_class) === "Severe").length,
    pdr: results.filter((r) => String(r.result.predicted_class) === "PDR").length,
    avgConfidence: results.length > 0
      ? results.reduce((sum, r) => sum + r.result.confidence, 0) / results.length
      : 0
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Prediction</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Upload multiple retinal images for batch processing and analysis
          </p>
        </div>
        <div className="flex items-center gap-3">
          {results.length > 0 && (
            <>
              <button
                onClick={() => setShowAnalytics(!showAnalytics)}
                className="flex items-center gap-2 rounded-lg bg-primary-600 dark:bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 rounded-lg bg-green-600 dark:bg-green-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 dark:hover:bg-green-600"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export CSV
              </button>
            </>
          )}
        </div>
      </div>

      {/* Upload Section */}
      <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:via-blue-900/30 dark:to-gray-900/60 p-6 transition-colors shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upload Images</h2>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm">
            <span className="text-gray-700 dark:text-gray-300">Select Multiple Images</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              multiple
              onChange={handleFileChange}
              className="mt-2 block w-full cursor-pointer text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-600 dark:file:bg-primary-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-primary-700 dark:hover:file:bg-primary-600"
            />
          </label>
          {files.length > 0 && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Selected {files.length} image{files.length !== 1 ? "s" : ""}
            </p>
          )}
          {formError && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
          
          {bulkInferenceMutation.isLoading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300">Processing images...</span>
                <span className="font-mono text-gray-600 dark:text-gray-400">
                  {progress.current} / {progress.total}
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 transition-all duration-300"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                ></div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={bulkInferenceMutation.isLoading || files.length === 0}
            className="w-full rounded-lg bg-primary-600 dark:bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bulkInferenceMutation.isLoading
              ? `Processing ${progress.current}/${progress.total}...`
              : `Analyze ${files.length} Image${files.length !== 1 ? "s" : ""}`}
          </button>
        </form>
      </div>

      {/* Summary Statistics */}
      {results.length > 0 && showAnalytics && (
        <div className="grid gap-4 md:grid-cols-6">
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Total Scanned</p>
            <p className="mt-2 text-3xl font-bold text-blue-600 dark:text-blue-400">{summaryStats.total}</p>
          </div>
          <div className="rounded-xl border border-green-200 dark:border-green-900/50 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">No DR</p>
            <p className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">{summaryStats.noDR}</p>
          </div>
          <div className="rounded-xl border border-yellow-200 dark:border-yellow-900/50 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Mild</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600 dark:text-yellow-400">{summaryStats.mild}</p>
          </div>
          <div className="rounded-xl border border-orange-200 dark:border-orange-900/50 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Moderate</p>
            <p className="mt-2 text-3xl font-bold text-orange-600 dark:text-orange-400">{summaryStats.moderate}</p>
          </div>
          <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Severe</p>
            <p className="mt-2 text-3xl font-bold text-red-600 dark:text-red-400">{summaryStats.severe}</p>
          </div>
          <div className="rounded-xl border border-purple-200 dark:border-purple-900/50 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-gray-900/60 p-4 transition-colors shadow-md">
            <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">PDR</p>
            <p className="mt-2 text-3xl font-bold text-red-700 dark:text-red-600">{summaryStats.pdr}</p>
          </div>
        </div>
      )}

      {/* Analytics Visualizations */}
      {results.length > 0 && showAnalytics && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Distribution Pie Chart */}
          <div className="rounded-xl border border-purple-200 dark:border-purple-900/50 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:via-purple-900/20 dark:to-gray-900/40 p-6 transition-colors shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'No DR', value: summaryStats.noDR, color: '#22c55e' },
                    { name: 'Mild', value: summaryStats.mild, color: '#eab308' },
                    { name: 'Moderate', value: summaryStats.moderate, color: '#f97316' },
                    { name: 'Severe', value: summaryStats.severe, color: '#ef4444' },
                    { name: 'PDR', value: summaryStats.pdr, color: '#dc2626' },
                  ].filter(item => item.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    { name: 'No DR', value: summaryStats.noDR, color: '#22c55e' },
                    { name: 'Mild', value: summaryStats.mild, color: '#eab308' },
                    { name: 'Moderate', value: summaryStats.moderate, color: '#f97316' },
                    { name: 'Severe', value: summaryStats.severe, color: '#ef4444' },
                    { name: 'PDR', value: summaryStats.pdr, color: '#dc2626' },
                  ].filter(item => item.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgb(31 41 55)', 
                    border: '1px solid rgb(75 85 99)',
                    borderRadius: '0.5rem',
                    color: 'white'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Count Bar Chart */}
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:via-indigo-900/20 dark:to-gray-900/40 p-6 transition-colors shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cases by Severity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { name: 'No DR', count: summaryStats.noDR, color: '#22c55e' },
                  { name: 'Mild', count: summaryStats.mild, color: '#eab308' },
                  { name: 'Moderate', count: summaryStats.moderate, color: '#f97316' },
                  { name: 'Severe', count: summaryStats.severe, color: '#ef4444' },
                  { name: 'PDR', count: summaryStats.pdr, color: '#dc2626' },
                ]}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
              >
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: 'currentColor', fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                />
                <YAxis 
                  tick={{ fill: 'currentColor', fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgb(31 41 55)', 
                    border: '1px solid rgb(75 85 99)',
                    borderRadius: '0.5rem',
                    color: 'white'
                  }}
                  formatter={(value: number) => [`${value} cases`, 'Count']}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {[
                    { name: 'No DR', count: summaryStats.noDR, color: '#22c55e' },
                    { name: 'Mild', count: summaryStats.mild, color: '#eab308' },
                    { name: 'Moderate', count: summaryStats.moderate, color: '#f97316' },
                    { name: 'Severe', count: summaryStats.severe, color: '#ef4444' },
                    { name: 'PDR', count: summaryStats.pdr, color: '#dc2626' },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Confidence Distribution */}
          <div className="rounded-xl border border-green-200 dark:border-green-900/50 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:via-green-900/20 dark:to-gray-900/40 p-6 transition-colors shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Confidence Timeline</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={results.map((r, idx) => ({
                  name: `Image ${idx + 1}`,
                  confidence: r.result.confidence * 100,
                }))}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
              >
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: 'currentColor', fontSize: 10 }}
                  className="text-gray-600 dark:text-gray-400"
                  interval={Math.floor(results.length / 10) || 0}
                />
                <YAxis 
                  tick={{ fill: 'currentColor', fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgb(31 41 55)', 
                    border: '1px solid rgb(75 85 99)',
                    borderRadius: '0.5rem',
                    color: 'white'
                  }}
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                />
                <Line 
                  type="monotone" 
                  dataKey="confidence" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Average Confidence Gauge */}
          <div className="rounded-xl border border-orange-200 dark:border-orange-900/50 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:via-orange-900/20 dark:to-gray-900/40 p-6 transition-colors shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Average Confidence</h3>
            <div className="flex flex-col items-center justify-center h-[300px]">
              <div className="relative">
                <svg className="transform -rotate-90" width="200" height="200">
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    stroke="currentColor"
                    strokeWidth="20"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    stroke="#3b82f6"
                    strokeWidth="20"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 80}`}
                    strokeDashoffset={`${2 * Math.PI * 80 * (1 - summaryStats.avgConfidence)}`}
                    className="transition-all duration-1000"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    {Math.round(summaryStats.avgConfidence * 100)}%
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Avg. Confidence</span>
                </div>
              </div>
              <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                {summaryStats.avgConfidence >= 0.9 ? "Very High Reliability" :
                 summaryStats.avgConfidence >= 0.7 ? "High Reliability" :
                 summaryStats.avgConfidence >= 0.5 ? "Moderate Reliability" : "Low Reliability"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/80 p-6 transition-colors shadow-lg">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Prediction Results</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  <th className="pb-3 pr-4">Preview</th>
                  <th className="pb-3 pr-4">Filename</th>
                  <th className="pb-3 pr-4">Predicted Class</th>
                  <th className="pb-3 pr-4">Risk Level</th>
                  <th className="pb-3 pr-4">Confidence</th>
                  <th className="pb-3 pr-4">Timestamp</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {results.map((result, idx) => {
                  const info = severityInfo[String(result.result.predicted_class)];
                  return (
                    <tr key={idx} className="group hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-colors">
                      <td className="py-3 pr-4">
                        <img
                          src={result.preview}
                          alt={result.filename}
                          className="h-12 w-12 rounded border border-gray-300 dark:border-gray-600 object-cover"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <p className="max-w-xs truncate text-gray-700 dark:text-gray-300">{result.filename}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`font-semibold ${info?.color || "text-gray-700 dark:text-gray-300"}`}>
                          {result.result.predicted_class}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${info?.bgColor || "bg-gray-200 dark:bg-gray-700"} ${info?.color || "text-gray-700 dark:text-gray-300"}`}>
                          {info?.risk || "Unknown"}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className="h-full bg-primary-600 dark:bg-primary-500"
                              style={{ width: `${result.result.confidence * 100}%` }}
                            ></div>
                          </div>
                          <span className="font-mono text-gray-600 dark:text-gray-400">
                            {Math.round(result.result.confidence * 100)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">
                        {result.timestamp.toLocaleTimeString()}
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => handleViewDetails(result)}
                          className="flex items-center gap-1 rounded bg-primary-100 dark:bg-primary-900/40 px-3 py-1.5 text-xs font-semibold text-primary-700 dark:text-primary-400 transition hover:bg-primary-200 dark:hover:bg-primary-900/60"
                        >
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed View Modal */}
      {selectedResult && (
        <div
          className="fixed inset-0 left-0 top-0 z-50 flex h-screen w-screen items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={handleCloseDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-6 shadow-2xl transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Detailed Analysis</h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{selectedResult.filename}</p>
              </div>
              <button
                onClick={handleCloseDetails}
                className="rounded-lg bg-gray-200 dark:bg-gray-700 p-2 text-gray-600 dark:text-gray-400 transition hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Left: Image Preview */}
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Original Image</p>
                  <img
                    src={selectedResult.preview}
                    alt={selectedResult.filename}
                    className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                  />
                </div>

                {selectedResult.result.heatmap_png_base64 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Attention Heatmap</p>
                    <img
                      src={`data:image/png;base64,${selectedResult.result.heatmap_png_base64}`}
                      alt="Heatmap"
                      className="mt-2 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                )}
              </div>

              {/* Right: Analysis Details */}
              <div className="space-y-4">
                {/* Main Prediction */}
                <div className="rounded-lg border border-primary-200 dark:border-gray-700 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-gray-800 dark:to-gray-800 p-6 transition-colors">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Predicted Diagnosis</p>
                  <h3 className={`mt-2 text-3xl font-bold ${severityInfo[String(selectedResult.result.predicted_class)]?.color || "text-primary-600 dark:text-primary-400"}`}>
                    {selectedResult.result.predicted_class}
                  </h3>
                  <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                    {severityInfo[String(selectedResult.result.predicted_class)]?.description || "No description available"}
                  </p>
                  <div className="mt-4 flex items-center gap-4 border-t border-primary-200 dark:border-gray-700 pt-4">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-500">Confidence</p>
                      <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                        {Math.round(selectedResult.result.confidence * 100)}%
                      </p>
                    </div>
                    <div className="h-8 w-px bg-primary-200 dark:bg-gray-700"></div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-500">Risk Level</p>
                      <p className={`mt-1 text-sm font-bold ${severityInfo[String(selectedResult.result.predicted_class)]?.color || "text-gray-600 dark:text-gray-400"}`}>
                        {severityInfo[String(selectedResult.result.predicted_class)]?.risk || "Unknown"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Probability Distribution */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 p-4 transition-colors">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Class Probabilities</h3>
                  <div className="mt-3 space-y-3">
                    {Object.entries(selectedResult.result.probabilities)
                      .sort(([, a], [, b]) => b - a)
                      .map(([label, value]) => {
                        const percentage = value * 100;
                        const isTop = value === selectedResult.result.confidence;
                        return (
                          <div key={label} className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className={`font-medium ${isTop ? "text-primary-600 dark:text-primary-400" : "text-gray-700 dark:text-gray-300"}`}>
                                {label}
                              </span>
                              <span className={`font-mono ${isTop ? "text-primary-600 dark:text-primary-400" : "text-gray-600 dark:text-gray-400"}`}>
                                {percentage.toFixed(2)}%
                              </span>
                            </div>
                            <div className="relative h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                              <div
                                className={`h-full transition-all ${isTop ? "bg-primary-600 dark:bg-primary-500" : "bg-gray-400 dark:bg-gray-600"}`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Metadata */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 p-4 transition-colors">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Analysis Metadata</h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-600 dark:text-gray-400">Model</dt>
                      <dd className="font-medium text-gray-900 dark:text-gray-300">{selectedResult.result.model_name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600 dark:text-gray-400">Processed</dt>
                      <dd className="font-medium text-gray-900 dark:text-gray-300">{selectedResult.timestamp.toLocaleString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600 dark:text-gray-400">Filename</dt>
                      <dd className="max-w-xs truncate font-medium text-gray-900 dark:text-gray-300">{selectedResult.filename}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {results.length === 0 && !bulkInferenceMutation.isLoading && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center transition-colors">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800/50">
            <svg className="h-8 w-8 text-gray-400 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">No Bulk Predictions Yet</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">Upload multiple images to begin batch analysis</p>
        </div>
      )}
    </div>
  );
};

export default BulkPredictionPage;
