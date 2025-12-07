import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Employees from "./pages/Employees";
import Recruitment from "./pages/Recruitment";
import Finance from "./pages/Finance";
import Procurement from "./pages/Procurement";
import EmployeePortal from "./pages/EmployeePortal";

const queryClient = new QueryClient();

// Component to handle role-based initial redirect
const RoleBasedRedirect = () => {
  const { user, loading: authLoading } = useAuth();
  const { hasAdminAccess, isLoading: rolesLoading, roles } = useUserRole();

  if (authLoading || rolesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If user has admin or HR role, show admin dashboard
  if (hasAdminAccess) {
    return <Index />;
  }

  // Otherwise redirect to employee portal
  return <Navigate to="/my-portal" replace />;
};

// Protected route for admin/HR only pages
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const { hasAdminAccess, isLoading: rolesLoading, roles } = useUserRole();

  if (authLoading || rolesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!hasAdminAccess && roles.length > 0) {
    return <Navigate to="/my-portal" replace />;
  }

  return <>{children}</>;
};

// Protected route for employee portal
const EmployeeRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const { isLoading: rolesLoading } = useUserRole();

  if (authLoading || rolesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/" element={<RoleBasedRedirect />} />
      <Route path="/employees" element={<AdminRoute><Employees /></AdminRoute>} />
      <Route path="/recruitment" element={<AdminRoute><Recruitment /></AdminRoute>} />
      <Route path="/finance" element={<AdminRoute><Finance /></AdminRoute>} />
      <Route path="/procurement" element={<AdminRoute><Procurement /></AdminRoute>} />
      <Route path="/my-portal" element={<EmployeeRoute><EmployeePortal /></EmployeeRoute>} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
