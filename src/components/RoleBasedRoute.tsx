import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";

interface RoleBasedRouteProps {
  children: React.ReactNode;
  allowedRoles: ("admin" | "hr" | "employee")[];
  redirectTo?: string;
}

export const RoleBasedRoute = ({ 
  children, 
  allowedRoles,
  redirectTo = "/my-portal"
}: RoleBasedRouteProps) => {
  const { user, loading: authLoading } = useAuth();
  const { roles, isLoading: rolesLoading, hasAdminAccess } = useUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }

    if (!authLoading && !rolesLoading && user && roles.length > 0) {
      const hasAccess = allowedRoles.some(role => {
        if (role === "admin") return roles.includes("admin");
        if (role === "hr") return roles.includes("hr");
        if (role === "employee") return roles.includes("employee");
        return false;
      });

      if (!hasAccess) {
        // Redirect employees trying to access admin pages
        if (roles.includes("employee") && !hasAdminAccess) {
          navigate("/my-portal");
        } else {
          navigate(redirectTo);
        }
      }
    }
  }, [user, authLoading, roles, rolesLoading, allowedRoles, navigate, redirectTo, hasAdminAccess]);

  if (authLoading || rolesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const hasAccess = allowedRoles.some(role => roles.includes(role));
  if (!hasAccess && roles.length > 0) {
    return null;
  }

  return <>{children}</>;
};
