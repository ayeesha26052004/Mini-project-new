import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useRegister } from "../hooks/useAuth";

const RegisterPage = () => {
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordCriteria, setPasswordCriteria] = useState({
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecial: false
  });

  const validatePassword = (password: string) => {
    const criteria = {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    setPasswordCriteria(criteria);
    return Object.values(criteria).every(Boolean);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");

    // Validate password criteria
    if (!validatePassword(formState.password)) {
      setPasswordError("Password does not meet all security requirements");
      return;
    }

    // Validate passwords match
    if (formState.password !== formState.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    try {
      await registerMutation.mutateAsync({
        email: formState.email,
        password: formState.password,
        full_name: formState.fullName || null
      });
      navigate("/");
    } catch (error) {
      console.error("Registration failed", error);
    }
  };

  const handlePasswordChange = (value: string) => {
    setPasswordError("");
    validatePassword(value);
    if (registerMutation.isError) {
      registerMutation.reset();
    }
    setFormState((prev) => ({ ...prev, password: value }));
  };

  const handleConfirmPasswordChange = (value: string) => {
    setPasswordError("");
    if (registerMutation.isError) {
      registerMutation.reset();
    }
    setFormState((prev) => ({ ...prev, confirmPassword: value }));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 transition-colors">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30">
            <svg className="h-8 w-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Create Your Account</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Join DR-AI-Clinic to access retinopathy detection</p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Full Name</span>
            <input
              type="text"
              value={formState.fullName}
              onChange={(event) => {
                if (registerMutation.isError) {
                  registerMutation.reset();
                }
                setFormState((prev) => ({ ...prev, fullName: event.target.value }));
              }}
              className="mt-1.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="John Doe"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Email</span>
            <input
              type="email"
              required
              value={formState.email}
              onChange={(event) => {
                if (registerMutation.isError) {
                  registerMutation.reset();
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
              onChange={(event) => handlePasswordChange(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="••••••••"
            />
            {formState.password && (
              <div className="mt-2 space-y-1">
                <p className={`text-xs flex items-center gap-1.5 ${passwordCriteria.minLength ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {passwordCriteria.minLength ? '✓' : '○'} At least 8 characters
                </p>
                <p className={`text-xs flex items-center gap-1.5 ${passwordCriteria.hasUppercase ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {passwordCriteria.hasUppercase ? '✓' : '○'} One uppercase letter (A-Z)
                </p>
                <p className={`text-xs flex items-center gap-1.5 ${passwordCriteria.hasLowercase ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {passwordCriteria.hasLowercase ? '✓' : '○'} One lowercase letter (a-z)
                </p>
                <p className={`text-xs flex items-center gap-1.5 ${passwordCriteria.hasNumber ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {passwordCriteria.hasNumber ? '✓' : '○'} One number (0-9)
                </p>
                <p className={`text-xs flex items-center gap-1.5 ${passwordCriteria.hasSpecial ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {passwordCriteria.hasSpecial ? '✓' : '○'} One special character (!@#$%^&*...)
                </p>
              </div>
            )}
          </label>

          <label className="block text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Confirm Password</span>
            <input
              type="password"
              required
              value={formState.confirmPassword}
              onChange={(event) => handleConfirmPasswordChange(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="••••••••"
            />
          </label>

          {passwordError && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3">
              <p className="text-sm text-amber-700 dark:text-amber-400">{passwordError}</p>
            </div>
          )}

          {registerMutation.isError && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
              <p className="text-sm text-red-700 dark:text-red-400">
                {registerMutation.error instanceof Error
                  ? registerMutation.error.message
                  : "Registration failed. Please try again."}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={registerMutation.isLoading}
            className="w-full rounded-lg bg-primary-600 dark:bg-primary-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {registerMutation.isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          Secure healthcare data management platform
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
