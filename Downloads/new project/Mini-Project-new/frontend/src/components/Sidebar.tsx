import { NavLink } from "react-router-dom";
import { CubeIcon, HomeIcon, RectangleStackIcon, ChartBarIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import { useTheme } from "../hooks/useTheme";

const navigation = [
  { name: "Dashboard", to: "/", icon: HomeIcon },
  { name: "Inference", to: "/inference", icon: CubeIcon },
  { name: "Bulk Prediction", to: "/bulk-prediction", icon: RectangleStackIcon },
  { name: "Model Report", to: "/model-report", icon: ChartBarIcon }
];

export const Sidebar = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="w-64 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hidden lg:flex flex-col shadow-sm transition-colors fixed left-0 top-0 h-screen">
      <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          DR-AI-Clinic
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Retinopathy Detection</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            className={({ isActive }: { isActive: boolean }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                isActive 
                  ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400" 
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
              }`
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 space-y-3 flex-shrink-0">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all"
        >
          {theme === 'dark' ? (
            <>
              <SunIcon className="h-5 w-5" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <MoonIcon className="h-5 w-5" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-semibold text-sm">
            DR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Medical AI</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">v1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};
