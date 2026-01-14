import { useEffect, useState } from "react";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ModelReportPage = () => {
  const [activeTab, setActiveTab] = useState<"overview" | "performance" | "architecture">("overview");

  // Model Performance Data
  const performanceData = {
    accuracy: 82.5,
    quadraticKappa: 0.85,
    precision: 81.3,
    recall: 83.7,
    f1Score: 82.4
  };

  // Per-class Performance
  const classPerformance = {
    labels: ["No DR", "Mild", "Moderate", "Severe", "PDR"],
    datasets: [
      {
        label: "F1-Score",
        data: [0.89, 0.72, 0.81, 0.68, 0.75],
        backgroundColor: "rgba(59, 130, 246, 0.6)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 2
      }
    ]
  };

  // Training History
  const trainingHistory = {
    labels: ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5", "Epoch 6", "Epoch 7", "Epoch 8", "Epoch 9", "Epoch 10"],
    datasets: [
      {
        label: "Training Loss",
        data: [1.85, 1.42, 1.15, 0.92, 0.78, 0.65, 0.58, 0.52, 0.48, 0.45],
        borderColor: "rgba(239, 68, 68, 1)",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        fill: true,
        tension: 0.4
      },
      {
        label: "Validation Loss",
        data: [1.92, 1.55, 1.28, 1.05, 0.88, 0.75, 0.70, 0.68, 0.66, 0.65],
        borderColor: "rgba(59, 130, 246, 1)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        fill: true,
        tension: 0.4
      }
    ]
  };

  // Dataset Distribution
  const datasetDistribution = {
    labels: ["No DR", "Mild", "Moderate", "Severe", "PDR"],
    datasets: [
      {
        label: "Sample Distribution",
        data: [1805, 370, 999, 193, 295],
        backgroundColor: [
          "rgba(34, 197, 94, 0.8)",
          "rgba(59, 130, 246, 0.8)",
          "rgba(251, 191, 36, 0.8)",
          "rgba(249, 115, 22, 0.8)",
          "rgba(239, 68, 68, 0.8)"
        ],
        borderWidth: 0
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Performance Report</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Diabetic Retinopathy Detection Model - ResNet50</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab("overview")}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === "overview"
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border-b-2 border-primary-600"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("performance")}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === "performance"
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border-b-2 border-primary-600"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Performance Metrics
              </button>
              <button
                onClick={() => setActiveTab("architecture")}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === "architecture"
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border-b-2 border-primary-600"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Architecture
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <MetricCard title="Accuracy" value={`${performanceData.accuracy}%`} icon="✓" color="green" />
                  <MetricCard title="Kappa Score" value={performanceData.quadraticKappa.toFixed(2)} icon="κ" color="blue" />
                  <MetricCard title="Precision" value={`${performanceData.precision}%`} icon="◉" color="purple" />
                  <MetricCard title="Recall" value={`${performanceData.recall}%`} icon="⟲" color="orange" />
                  <MetricCard title="F1-Score" value={`${performanceData.f1Score}%`} icon="⚡" color="pink" />
                </div>

                {/* Model Info Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Model Information</h3>
                    <div className="space-y-3">
                      <InfoRow label="Architecture" value="ResNet50" />
                      <InfoRow label="Framework" value="FastAI v2.7 (PyTorch)" />
                      <InfoRow label="Input Size" value="224×224 RGB" />
                      <InfoRow label="Model Size" value="~98 MB" />
                      <InfoRow label="Parameters" value="~25.5M" />
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Training Details</h3>
                    <div className="space-y-3">
                      <InfoRow label="Dataset" value="APTOS 2019" />
                      <InfoRow label="Training Samples" value="3,662" />
                      <InfoRow label="Epochs" value="10" />
                      <InfoRow label="Batch Size" value="64" />
                      <InfoRow label="Optimizer" value="Adam with 1cycle" />
                    </div>
                  </div>
                </div>

                {/* Dataset Distribution */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Dataset Distribution</h3>
                  <div className="h-80">
                    <Doughnut
                      data={datasetDistribution}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: "right" as const,
                            labels: {
                              color: document.documentElement.classList.contains("dark") ? "#e5e7eb" : "#374151",
                              font: { size: 12 }
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Performance Tab */}
            {activeTab === "performance" && (
              <div className="space-y-6">
                {/* Training History */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Training History</h3>
                  <div className="h-80">
                    <Line
                      data={trainingHistory}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            labels: {
                              color: document.documentElement.classList.contains("dark") ? "#e5e7eb" : "#374151"
                            }
                          }
                        },
                        scales: {
                          y: {
                            ticks: {
                              color: document.documentElement.classList.contains("dark") ? "#9ca3af" : "#6b7280"
                            },
                            grid: {
                              color: document.documentElement.classList.contains("dark") ? "#374151" : "#e5e7eb"
                            }
                          },
                          x: {
                            ticks: {
                              color: document.documentElement.classList.contains("dark") ? "#9ca3af" : "#6b7280"
                            },
                            grid: {
                              color: document.documentElement.classList.contains("dark") ? "#374151" : "#e5e7eb"
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Per-Class Performance */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Per-Class F1-Score</h3>
                  <div className="h-80">
                    <Bar
                      data={classPerformance}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            max: 1,
                            ticks: {
                              color: document.documentElement.classList.contains("dark") ? "#9ca3af" : "#6b7280"
                            },
                            grid: {
                              color: document.documentElement.classList.contains("dark") ? "#374151" : "#e5e7eb"
                            }
                          },
                          x: {
                            ticks: {
                              color: document.documentElement.classList.contains("dark") ? "#9ca3af" : "#6b7280"
                            },
                            grid: {
                              color: document.documentElement.classList.contains("dark") ? "#374151" : "#e5e7eb"
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Benchmark Comparison */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <BenchmarkCard
                    title="Speed (CPU)"
                    value="~350ms"
                    subtitle="Per image inference"
                    color="blue"
                  />
                  <BenchmarkCard
                    title="Speed (GPU)"
                    value="~75ms"
                    subtitle="Per image inference"
                    color="green"
                  />
                  <BenchmarkCard
                    title="Memory Usage"
                    value="~1.2 GB"
                    subtitle="Peak RAM during inference"
                    color="purple"
                  />
                </div>
              </div>
            )}

            {/* Architecture Tab */}
            {activeTab === "architecture" && (
              <div className="space-y-6">
                {/* Architecture Diagram */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 text-center">Model Pipeline</h3>
                  <div className="flex flex-col items-center space-y-4">
                    <ArchitectureBlock title="Input Image" subtitle="224×224 RGB" color="blue" />
                    <ArrowDown />
                    <ArchitectureBlock title="Preprocessing" subtitle="Normalize (ImageNet)" color="green" />
                    <ArrowDown />
                    <ArchitectureBlock title="ResNet50 Backbone" subtitle="Pre-trained on ImageNet" color="purple" />
                    <ArrowDown />
                    <ArchitectureBlock title="Feature Extraction" subtitle="2048-d feature vector" color="orange" />
                    <ArrowDown />
                    <ArchitectureBlock title="Custom Head" subtitle="FC: 1024 → 512 → 1" color="pink" />
                    <ArrowDown />
                    <ArchitectureBlock title="Output" subtitle="Regression: 0.0 - 4.0" color="red" />
                  </div>
                </div>

                {/* Technical Details */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Augmentation</h3>
                    <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <li className="flex items-center gap-2">
                        <span className="text-green-500">✓</span> Random Horizontal Flip
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-green-500">✓</span> Random Vertical Flip
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-green-500">✓</span> Random Rotation (360°)
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-green-500">✓</span> Random Zoom (1.0-1.1x)
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-green-500">✓</span> Lighting Adjustments
                      </li>
                    </ul>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Loss & Optimization</h3>
                    <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <li className="flex items-center gap-2">
                        <span className="text-blue-500">•</span> Loss: MSE (Regression)
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-blue-500">•</span> Metric: Quadratic Kappa
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-blue-500">•</span> Optimizer: Adam
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-blue-500">•</span> LR Schedule: 1cycle policy
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-blue-500">•</span> Max LR: 1e-2 → 1e-4
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Layer Details */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Layer Configuration</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-900/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300">Layer</th>
                          <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300">Output Shape</th>
                          <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300">Parameters</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        <LayerRow name="Input" shape="(224, 224, 3)" params="0" />
                        <LayerRow name="ResNet50 (Conv1-5)" shape="(7, 7, 2048)" params="23.5M" />
                        <LayerRow name="Global Average Pool" shape="(2048,)" params="0" />
                        <LayerRow name="Fully Connected 1" shape="(1024,)" params="2.1M" />
                        <LayerRow name="ReLU + Dropout" shape="(1024,)" params="0" />
                        <LayerRow name="Fully Connected 2" shape="(512,)" params="524K" />
                        <LayerRow name="ReLU + Dropout" shape="(512,)" params="0" />
                        <LayerRow name="Output Layer" shape="(1,)" params="513" />
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const MetricCard = ({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) => {
  const colorClasses = {
    green: "from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400",
    blue: "from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400",
    purple: "from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400",
    orange: "from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400",
    pink: "from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 border-pink-200 dark:border-pink-800 text-pink-600 dark:text-pink-400"
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} rounded-xl p-4 border`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
      <div className="text-sm text-gray-600 dark:text-gray-400">{title}</div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm text-gray-600 dark:text-gray-400">{label}:</span>
    <span className="text-sm font-semibold text-gray-900 dark:text-white">{value}</span>
  </div>
);

const BenchmarkCard = ({ title, value, subtitle, color }: { title: string; value: string; subtitle: string; color: string }) => {
  const colorClasses = {
    blue: "border-blue-500 bg-blue-50 dark:bg-blue-900/20",
    green: "border-green-500 bg-green-50 dark:bg-green-900/20",
    purple: "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
  };

  return (
    <div className={`${colorClasses[color as keyof typeof colorClasses]} rounded-xl p-6 border-l-4`}>
      <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{title}</h4>
      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{value}</div>
      <p className="text-xs text-gray-500 dark:text-gray-500">{subtitle}</p>
    </div>
  );
};

const ArchitectureBlock = ({ title, subtitle, color }: { title: string; subtitle: string; color: string }) => {
  const colorClasses = {
    blue: "from-blue-500 to-blue-600",
    green: "from-green-500 to-green-600",
    purple: "from-purple-500 to-purple-600",
    orange: "from-orange-500 to-orange-600",
    pink: "from-pink-500 to-pink-600",
    red: "from-red-500 to-red-600"
  };

  return (
    <div className={`bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses]} rounded-lg px-8 py-4 text-white shadow-lg w-80`}>
      <div className="text-center font-semibold">{title}</div>
      <div className="text-center text-sm opacity-90">{subtitle}</div>
    </div>
  );
};

const ArrowDown = () => (
  <svg className="h-8 w-8 text-gray-400 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
);

const LayerRow = ({ name, shape, params }: { name: string; shape: string; params: string }) => (
  <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30">
    <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{name}</td>
    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{shape}</td>
    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{params}</td>
  </tr>
);

export default ModelReportPage;
