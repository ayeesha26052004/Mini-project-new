import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useLogin } from "../hooks/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const [formState, setFormState] = useState({ email: "", password: "" });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await loginMutation.mutateAsync(formState);
      navigate("/");
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 transition-colors">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30">
            <svg className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Welcome to DR-AI-Clinic</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Sign in to access your retinopathy detection platform</p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Email</span>
            <input
              type="email"
              required
              value={formState.email}
              onChange={(event) => {
                if (loginMutation.isError) {
                  loginMutation.reset();
                }
                setFormState((prev) => ({ ...prev, email: event.target.value }));
              }}
              className="mt-1.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="your.email@example.com"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Password</span>
            <input
              type="password"
              required
              value={formState.password}
              onChange={(event) => {
                if (loginMutation.isError) {
                  loginMutation.reset();
                }
                setFormState((prev) => ({ ...prev, password: event.target.value }));
              }}
              className="mt-1.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="••••••••"
            />
          </label>
          {loginMutation.isError ? (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
              <p className="text-sm text-red-700 dark:text-red-400">
                {loginMutation.error instanceof Error
                  ? loginMutation.error.message
                  : "Invalid credentials. Please try again."}
              </p>
            </div>
          ) : null}
          <button
            type="submit"
            disabled={loginMutation.isLoading}
            className="w-full rounded-lg bg-primary-600 dark:bg-primary-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loginMutation.isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <a
              href="/register"
              className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            >
              Sign up
            </a>
          </p>
        </div>
        
        <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          Secure healthcare data management platform
        </p>
      </div>
    </div>
  );
};

export default LoginPage;