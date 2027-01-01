import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { loginPath } from "@/src/shared/lib/authRedirect";

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  children: ReactNode;
}

export default function ProtectedRoute({
  isAuthenticated,
  children,
}: ProtectedRouteProps) {
  const { pathname, search, hash } = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={loginPath(pathname + search + hash)} replace />;
  }

  return children;
}