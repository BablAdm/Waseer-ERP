import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmployeeSidebar } from "@/components/EmployeeSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Briefcase, 
  Calendar, 
  Banknote, 
  Star, 
  TrendingUp,
  FileText,
  Clock,
  Plus
} from "lucide-react";
import { format } from "date-fns";
import { formatSAR } from "@/lib/currency";
import { getInitials } from "@/lib/avatars";
import { LeaveRequestDialog } from "@/components/employee-portal/LeaveRequestDialog";
import type { Employee, Leave, SalarySlip, PerformanceReview, Promotion } from "@/types/employee";

const EmployeePortal = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Fetch employee record for logged-in user
  const { data: employee, isLoading: employeeLoading } = useQuery({
    queryKey: ["my-employee-record", user?.email],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("email", user?.email)
        .maybeSingle();
      if (error) throw error;
      return data as Employee | null;
    },
    enabled: !!user?.email,
  });

  // Fetch leaves
  const { data: leaves, refetch: refetchLeaves } = useQuery({
    queryKey: ["my-leaves", employee?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leaves")
        .select("*")
        .eq("employee_id", employee!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Leave[];
    },
    enabled: !!employee?.id,
  });

  // Fetch salary slips
  const { data: salarySlips } = useQuery({
    queryKey: ["my-salary-slips", employee?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_slips")
        .select("*")
        .eq("employee_id", employee!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SalarySlip[];
    },
    enabled: !!employee?.id,
  });

  // Fetch performance reviews
  const { data: performanceReviews } = useQuery({
    queryKey: ["my-performance-reviews", employee?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("performance_reviews")
        .select("*")
        .eq("employee_id", employee!.id)
        .order("review_date", { ascending: false });
      if (error) throw error;
      return data as PerformanceReview[];
    },
    enabled: !!employee?.id,
  });

  // Fetch promotions
  const { data: promotions } = useQuery({
    queryKey: ["my-promotions", employee?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("promotions")
        .select("*")
        .eq("employee_id", employee!.id)
        .order("promotion_date", { ascending: false });
      if (error) throw error;
      return data as Promotion[];
    },
    enabled: !!employee?.id,
  });

  if (loading || employeeLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Calculate leave statistics for current year
  const currentYear = new Date().getFullYear();
  const currentYearLeaves = leaves?.filter(l => 
    new Date(l.start_date).getFullYear() === currentYear
  ) || [];
  
  const leaveStats = {
    total: 20,
    used: currentYearLeaves.filter(l => l.status === 'approved').reduce((acc, l) => {
      const start = new Date(l.start_date);
      const end = new Date(l.end_date);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return acc + days;
    }, 0),
    pending: currentYearLeaves.filter(l => l.status === 'pending').length,
  };

  const latestPerformance = performanceReviews?.[0];

  if (!employee) {
    return (
      <div className="flex h-screen">
        <EmployeeSidebar />
        <div className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="text-center py-16">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h2 className="text-2xl font-semibold mb-2">No Employee Record Found</h2>
              <p className="text-muted-foreground">
                Your account ({user.email}) is not linked to any employee record.
              </p>
              <p className="text-muted-foreground mt-2">
                Please contact HR to set up your employee profile.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <EmployeeSidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header with Employee Info */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xl">
                  {getInitials(employee.full_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold text-foreground">{employee.full_name}</h1>
                <p className="text-primary font-medium text-lg">{employee.designation}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">{employee.department || "No Department"}</Badge>
                  <span className="text-sm text-muted-foreground">
                    Joined {format(new Date(employee.date_of_joining), "MMM d, yyyy")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Banknote className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Current Salary</p>
                    <p className="text-xl font-bold text-primary">
                      {employee.salary ? formatSAR(employee.salary) : "Not Set"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100">
                    <Calendar className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Leave Balance</p>
                    <p className="text-xl font-bold text-emerald-600">
                      {leaveStats.total - leaveStats.used} days
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100">
                    <Star className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Rating</p>
                    <p className="text-xl font-bold text-amber-600">
                      {latestPerformance ? `${latestPerformance.rating}/5` : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-sky-100">
                    <TrendingUp className="h-5 w-5 text-sky-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Promotions</p>
                    <p className="text-xl font-bold text-sky-600">
                      {promotions?.length || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="leaves" className="space-y-4">
            <TabsList>
              <TabsTrigger value="leaves">Leave Tracker</TabsTrigger>
              <TabsTrigger value="salary">Salary Slips</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="promotions">Promotions</TabsTrigger>
            </TabsList>

            <TabsContent value="leaves">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Leave Tracker ({currentYear})
                  </CardTitle>
                  <Button onClick={() => setLeaveDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Request Leave
                  </Button>
                </CardHeader>
                <CardContent>
                  {/* Leave Progress */}
                  <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Used: {leaveStats.used} days</span>
                      <span>Remaining: {leaveStats.total - leaveStats.used} days</span>
                    </div>
                    <Progress value={(leaveStats.used / leaveStats.total) * 100} className="h-3" />
                    {leaveStats.pending > 0 && (
                      <p className="text-sm text-amber-600 mt-2">
                        {leaveStats.pending} request(s) pending approval
                      </p>
                    )}
                  </div>

                  {/* Leave List */}
                  <ScrollArea className="h-[300px]">
                    {leaves && leaves.length > 0 ? (
                      <div className="space-y-3">
                        {leaves.map((leave) => (
                          <div key={leave.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                              <p className="font-medium">{leave.leave_type}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(leave.start_date), "MMM d")} - {format(new Date(leave.end_date), "MMM d, yyyy")}
                              </p>
                              {leave.reason && (
                                <p className="text-sm text-muted-foreground mt-1">{leave.reason}</p>
                              )}
                            </div>
                            <Badge variant={
                              leave.status === 'approved' ? 'default' : 
                              leave.status === 'rejected' ? 'destructive' : 'secondary'
                            }>
                              {leave.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No leave records found</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="salary">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Salary Slips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {salarySlips && salarySlips.length > 0 ? (
                      <div className="space-y-3">
                        {salarySlips.map((slip) => (
                          <div key={slip.id} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <p className="font-medium">{slip.month_year}</p>
                              <Badge variant={slip.status === 'paid' ? 'default' : 'secondary'}>
                                {slip.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Basic Salary</p>
                                <p className="font-medium">{formatSAR(slip.basic_salary)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Allowances</p>
                                <p className="font-medium text-primary">+{formatSAR(slip.allowances || 0)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Deductions</p>
                                <p className="font-medium text-destructive">-{formatSAR(slip.deductions || 0)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Net Salary</p>
                                <p className="font-bold text-primary">{formatSAR(slip.net_salary)}</p>
                              </div>
                            </div>
                            {slip.payment_date && (
                              <p className="text-xs text-muted-foreground mt-3">
                                Paid on {format(new Date(slip.payment_date), "MMM d, yyyy")}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No salary slips found</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Performance Reviews
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {performanceReviews && performanceReviews.length > 0 ? (
                      <div className="space-y-3">
                        {performanceReviews.map((review) => (
                          <div key={review.id} className="p-4 border rounded-lg space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="font-medium">{review.review_period}</p>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-4 w-4 ${star <= review.rating ? 'fill-primary text-primary' : 'text-muted'}`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(review.review_date), "MMM d, yyyy")}
                            </p>
                            {review.strengths && (
                              <div>
                                <p className="text-xs font-medium text-primary">Strengths</p>
                                <p className="text-sm text-muted-foreground">{review.strengths}</p>
                              </div>
                            )}
                            {review.areas_for_improvement && (
                              <div>
                                <p className="text-xs font-medium text-destructive">Areas for Improvement</p>
                                <p className="text-sm text-muted-foreground">{review.areas_for_improvement}</p>
                              </div>
                            )}
                            {review.goals && (
                              <div>
                                <p className="text-xs font-medium">Goals</p>
                                <p className="text-sm text-muted-foreground">{review.goals}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Star className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No performance reviews found</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="promotions">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Promotion History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {promotions && promotions.length > 0 ? (
                      <div className="space-y-3">
                        {promotions.map((promotion) => (
                          <div key={promotion.id} className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="h-4 w-4 text-primary" />
                              <span className="font-medium">Promoted to {promotion.new_designation}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              From: {promotion.previous_designation}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(promotion.promotion_date), "MMM d, yyyy")}
                            </p>
                            {promotion.previous_salary && promotion.new_salary && (
                              <p className="text-sm text-primary mt-1">
                                Salary: {formatSAR(promotion.previous_salary)} → {formatSAR(promotion.new_salary)}
                              </p>
                            )}
                            {promotion.notes && (
                              <p className="text-sm text-muted-foreground mt-2">{promotion.notes}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No promotion records found</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <LeaveRequestDialog
        open={leaveDialogOpen}
        onOpenChange={setLeaveDialogOpen}
        employeeId={employee.id}
        onSuccess={() => refetchLeaves()}
      />
    </div>
  );
};

export default EmployeePortal;