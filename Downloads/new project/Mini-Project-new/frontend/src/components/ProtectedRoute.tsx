import { ReactElement } from "react";
import { Navigate } from "react-router-dom";

import { AuthState, useAuthStore } from "../store/useAuthStore";

interface ProtectedRouteProps {
  children: ReactElement;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const isAuthenticated = useAuthStore((state: AuthState) => state.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};
