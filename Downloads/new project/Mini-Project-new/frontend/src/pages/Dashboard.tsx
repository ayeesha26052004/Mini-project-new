import { useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  BoltIcon, 
  ChartBarIcon, 
  ClockIcon, 
  CpuChipIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ArrowPathIcon
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from "react";

import api from "../services/api";

interface HealthResponse {
  status: string;
  model_loaded?: boolean;
  model_name?: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isChecking, setIsChecking] = useState(false);
  
  const { data: health, isLoading: healthLoading, error, isError } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      try {
        // Health endpoint is at root level, use full backend URL
        const response = await axios.get<HealthResponse>("http://localhost:8000/health", {
          timeout: 5000 // 5 second timeout
        });
        console.log("Health check response:", response.data);
        return response.data;
      } catch (err) {
        console.error("Health check failed:", err);
        throw err;
      }
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 1, // Only retry once
    retryDelay: 1000 // Wait 1 second before retry
  });

  console.log("Health data:", health);
  console.log("Is error:", isError);
  console.log("Error object:", error);
  console.log("Is system healthy:", health?.status === "ok" && !isError);

  const isSystemHealthy = health?.status === "ok" && !isError;
  const currentTime = new Date().toLocaleTimeString();

  const handleManualCheck = async () => {
    setIsChecking(true);
    // Invalidate and remove cached data to force a fresh fetch
    await queryClient.invalidateQueries({ queryKey: ["health"] });
    await queryClient.resetQueries({ queryKey: ["health"] });
    // Trigger a new fetch
    await queryClient.refetchQueries({ queryKey: ["health"] });
    setTimeout(() => setIsChecking(false), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-purple-950/40 p-8 shadow-lg transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to DR-AI-Clinic</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              AI-powered Diabetic Retinopathy Detection Platform
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
              Last updated: {currentTime}
            </p>
          </div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
            isSystemHealthy 
              ? "bg-green-100 dark:bg-green-900/30" 
              : "bg-yellow-100 dark:bg-yellow-900/30"
          }`}>
            {isSystemHealthy ? (
              <CheckCircleIcon className="h-7 w-7 text-green-600 dark:text-green-400" />
            ) : (
              <ExclamationTriangleIcon className="h-7 w-7 text-yellow-600 dark:text-yellow-400" />
            )}
          </div>
        </div>
      </div>

      {/* System Status Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* API Status */}
        <div className="rounded-xl border border-green-200 dark:border-green-900/50 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/40 dark:via-green-900/30 dark:to-gray-900/60 p-5 shadow-md transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">API Status</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {healthLoading ? "..." : isSystemHealthy ? "Online" : "Offline"}
              </h3>
            </div>
            <BoltIcon className={`h-10 w-10 ${isSystemHealthy ? "text-green-600 dark:text-green-400" : "text-gray-400"}`} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isSystemHealthy ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}></div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {isSystemHealthy ? "Backend running" : "Check connection"}
              </p>
            </div>
            <button
              onClick={handleManualCheck}
              disabled={isChecking || healthLoading}
              className="flex items-center gap-1 rounded-md bg-white dark:bg-gray-800 px-2 py-1 text-xs font-medium text-gray-700 dark:text-gray-300 transition hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
              title="Check server status"
            >
              <ArrowPathIcon className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
              Check
            </button>
          </div>
        </div>

        {/* Model Status */}
        <div className="rounded-xl border border-purple-200 dark:border-purple-900/50 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/40 dark:via-purple-900/30 dark:to-gray-900/60 p-5 shadow-md transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">ML Model</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {health?.model_loaded ? "Loaded" : "Not Loaded"}
              </h3>
            </div>
            <CpuChipIcon className={`h-10 w-10 ${health?.model_loaded ? "text-purple-600 dark:text-purple-400" : "text-gray-400"}`} />
          </div>
          <div className="mt-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
              {health?.model_name || "FastAI ResNet34"}
            </p>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:via-blue-900/30 dark:to-gray-900/60 p-5 shadow-md transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Security</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Active</h3>
            </div>
            <ShieldCheckIcon className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3">
            <p className="text-xs text-gray-600 dark:text-gray-400">JWT Authentication</p>
          </div>
        </div>

        {/* Uptime */}
        <div className="rounded-xl border border-orange-200 dark:border-orange-900/50 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/40 dark:via-orange-900/30 dark:to-gray-900/60 p-5 shadow-md transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">Session</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Active</h3>
            </div>
            <ClockIcon className="h-10 w-10 text-orange-600 dark:text-orange-400" />
          </div>
          <div className="mt-3">
            <p className="text-xs text-gray-600 dark:text-gray-400">Logged in</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Inference Actions */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/80 p-6 shadow-lg transition-colors">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <ChartBarIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            Quick Actions
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Start analyzing retinal images for diabetic retinopathy detection
          </p>
          <div className="mt-4 space-y-3">
            <button
              onClick={() => navigate("/inference")}
              className="w-full rounded-lg border border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/30 px-4 py-3 text-left transition hover:bg-primary-100 dark:hover:bg-primary-900/50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Single Image Analysis</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Upload and analyze one image with detailed results</p>
                </div>
                <svg className="h-5 w-5 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
            <button
              onClick={() => navigate("/bulk-prediction")}
              className="w-full rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-3 text-left transition hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Bulk Prediction</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Process multiple images and export results</p>
                </div>
                <svg className="h-5 w-5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>
        </div>

        {/* Platform Info */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-900/80 p-6 shadow-lg transition-colors">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <UserGroupIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            About DR-AI-Clinic
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Powered by deep learning for accurate diabetic retinopathy screening
          </p>
          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-900/30 p-3">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Detection Classes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-green-100 dark:bg-green-900/30 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400">No DR</span>
                <span className="rounded-full bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 text-xs font-medium text-yellow-700 dark:text-yellow-400">Mild</span>
                <span className="rounded-full bg-orange-100 dark:bg-orange-900/30 px-2 py-1 text-xs font-medium text-orange-700 dark:text-orange-400">Moderate</span>
                <span className="rounded-full bg-red-100 dark:bg-red-900/30 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400">Severe</span>
                <span className="rounded-full bg-red-100 dark:bg-red-900/30 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400">PDR</span>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-900/30 p-3">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Features</p>
              <ul className="mt-2 space-y-1 text-xs text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                  AI-powered image analysis
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Heatmap visualization
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Confidence scoring
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Batch processing
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* System Requirements */}
      <div className="rounded-xl border border-yellow-200 dark:border-yellow-900/50 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:via-yellow-900/20 dark:to-gray-900/40 p-6 shadow-md transition-colors">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
          System Requirements
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-yellow-200 dark:border-yellow-800 bg-white/50 dark:bg-yellow-950/20 p-3">
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Backend Server</p>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              FastAPI server must be running on port 8000
            </p>
          </div>
          <div className="rounded-lg border border-yellow-200 dark:border-yellow-800 bg-white/50 dark:bg-yellow-950/20 p-3">
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">ML Model</p>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              PyTorch checkpoint must be loaded at startup
            </p>
          </div>
          <div className="rounded-lg border border-yellow-200 dark:border-yellow-800 bg-white/50 dark:bg-yellow-950/20 p-3">
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Image Format</p>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              Accepts PNG and JPEG retinal fundus images
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

