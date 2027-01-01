import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { nextPath } from "@/src/shared/lib/authRedirect";

interface PublicRouteProps {
  isAuthenticated: boolean;
  children: ReactNode;
}

export default function PublicRoutes({
  isAuthenticated,
  children,
}: PublicRouteProps) {
  const { search } = useLocation();

  if (isAuthenticated) {
    return <Navigate to={nextPath(search)} replace />;
  }
  return children;
}