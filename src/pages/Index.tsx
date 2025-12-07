import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserPlus, DollarSign, Package, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { LeaveManagement } from "@/components/admin/LeaveManagement";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Fetch employees count
  const { data: employeesData } = useQuery({
    queryKey: ["employees-count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("id", { count: "exact" });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch candidates count
  const { data: candidatesData } = useQuery({
    queryKey: ["candidates-count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("candidates")
        .select("id", { count: "exact" })
        .eq("status", "under_review");
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch monthly income
  const { data: incomeData } = useQuery({
    queryKey: ["monthly-income"],
    queryFn: async () => {
      const currentDate = new Date();
      const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const { data, error } = await supabase
        .from("income")
        .select("amount")
        .gte("income_date", firstDayOfMonth.toISOString().split('T')[0]);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch inventory count
  const { data: inventoryData } = useQuery({
    queryKey: ["inventory-count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("inventory")
        .select("id", { count: "exact" });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Calculate totals
  const totalEmployees = employeesData?.length || 0;
  const activeCandidates = candidatesData?.length || 0;
  const monthlyRevenue = incomeData?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
  const inventoryItems = inventoryData?.length || 0;

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees.toString(),
      icon: Users,
      trend: "+12%",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Active Candidates",
      value: activeCandidates.toString(),
      icon: UserPlus,
      trend: "+8%",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Monthly Revenue",
      value: `$${monthlyRevenue.toLocaleString()}`,
      icon: DollarSign,
      trend: "+23%",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      title: "Inventory Items",
      value: inventoryItems.toString(),
      icon: Package,
      trend: "+5%",
      color: "text-sky-600",
      bgColor: "bg-sky-50",
    },
  ];

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's your business overview.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="hover:shadow-lg transition-all duration-200 border-border/60">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                  <div className="flex items-center text-xs text-muted-foreground mt-2">
                    <TrendingUp className="h-3 w-3 mr-1 text-primary" />
                    <span className="text-primary font-medium">{stat.trend}</span>
                    <span className="ml-1">from last month</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LeaveManagement />

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">HCM Module</span>
                    <span className="text-sm font-medium text-green-600">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Finance Module</span>
                    <span className="text-sm font-medium text-green-600">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Procurement Module</span>
                    <span className="text-sm font-medium text-green-600">Active</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
