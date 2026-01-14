import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

import { useAuthStore } from "../store/useAuthStore";

export const TopBar = () => {
  const { user, clear } = useAuthStore();

  return (
    <header className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-4 shadow-sm transition-colors">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Welcome back{user?.fullName ? `, ${user.fullName}` : ""}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">Manage datasets and monitor inference results.</p>
      </div>
      <Menu as="div" className="relative inline-block text-left">
        <Menu.Button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
          {user?.email ?? "Guest"}
          <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
        </Menu.Button>
        <Transition
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <Menu.Items className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-lg bg-white dark:bg-gray-700 shadow-lg ring-1 ring-gray-200 dark:ring-gray-600 focus:outline-none">
            <div className="py-1">
              <Menu.Item>
                {({ active }: { active: boolean }) => (
                  <button
                    type="button"
                    onClick={() => clear()}
                    className={`${
                      active ? "bg-gray-100 dark:bg-gray-600" : ""
                    } block w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 transition-colors`}
                  >
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </div>
          </Menu.Items>
        </Transition>
      </Menu>
    </header>
  );
};
