import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export type AppRole = "admin" | "hr" | "employee";

export const useUserRole = () => {
  const { user } = useAuth();

  const { data: roles, isLoading } = useQuery({
    queryKey: ["user-roles", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data.map((r) => r.role as AppRole);
    },
    enabled: !!user?.id,
  });

  const isAdmin = roles?.includes("admin") ?? false;
  const isHR = roles?.includes("hr") ?? false;
  const isEmployee = roles?.includes("employee") ?? false;
  const hasAdminAccess = isAdmin || isHR;

  return {
    roles: roles ?? [],
    isAdmin,
    isHR,
    isEmployee,
    hasAdminAccess,
    isLoading,
  };
};
