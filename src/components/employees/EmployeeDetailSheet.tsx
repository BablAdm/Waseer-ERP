import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, 
  Banknote, 
  TrendingUp, 
  FileText, 
  Clock,
  Star,
  Briefcase,
  Mail,
  Phone
} from "lucide-react";
import { getEmployeeAvatar, getInitials } from "@/lib/avatars";
import { formatSAR } from "@/lib/currency";
import type { Employee, Promotion, PerformanceReview, SalarySlip, Leave } from "@/types/employee";

interface EmployeeDetailSheetProps {
  employee: Employee | null;
  employeeIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EmployeeDetailSheet = ({ 
  employee, 
  employeeIndex,
  open, 
  onOpenChange 
}: EmployeeDetailSheetProps) => {
  if (!employee) return null;

  const { data: leaves } = useQuery({
    queryKey: ["employee-leaves", employee.id],
    queryFn: async () => {
      const currentYear = new Date().getFullYear();
      const { data, error } = await supabase
        .from("leaves")
        .select("*")
        .eq("employee_id", employee.id)
        .gte("start_date", `${currentYear}-01-01`)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data as Leave[];
    },
    enabled: open && !!employee.id,
  });

  const { data: promotions } = useQuery({
    queryKey: ["employee-promotions", employee.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("promotions")
        .select("*")
        .eq("employee_id", employee.id)
        .order("promotion_date", { ascending: false });
      if (error) throw error;
      return data as Promotion[];
    },
    enabled: open && !!employee.id,
  });

  const { data: performanceReviews } = useQuery({
    queryKey: ["employee-performance", employee.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("performance_reviews")
        .select("*")
        .eq("employee_id", employee.id)
        .order("review_date", { ascending: false });
      if (error) throw error;
      return data as PerformanceReview[];
    },
    enabled: open && !!employee.id,
  });

  const { data: salarySlips } = useQuery({
    queryKey: ["employee-salary-slips", employee.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("salary_slips")
        .select("*")
        .eq("employee_id", employee.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SalarySlip[];
    },
    enabled: open && !!employee.id,
  });

  // Calculate leave statistics for current year
  const leaveStats = {
    total: 20, // Annual leave quota
    used: leaves?.filter(l => l.status === 'approved').reduce((acc, l) => {
      const start = new Date(l.start_date);
      const end = new Date(l.end_date);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return acc + days;
    }, 0) || 0,
    pending: leaves?.filter(l => l.status === 'pending').length || 0,
  };

  const latestPerformance = performanceReviews?.[0];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="pb-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarImage src={getEmployeeAvatar(employeeIndex)} alt={employee.full_name} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                {getInitials(employee.full_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle className="text-xl">{employee.full_name}</SheetTitle>
              <p className="text-primary font-medium">{employee.designation}</p>
              <p className="text-sm text-muted-foreground">{employee.department || "No Department"}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              {employee.email}
            </div>
            {employee.phone && (
              <div className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {employee.phone}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Briefcase className="h-4 w-4" />
              Joined {format(new Date(employee.date_of_joining), "MMM d, yyyy")}
            </div>
          </div>
        </SheetHeader>

        <Tabs defaultValue="overview" className="mt-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leaves">Leaves</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="promotions">Promotions</TabsTrigger>
            <TabsTrigger value="salary">Salary</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Current Salary */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-primary" />
                  Current Salary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  {employee.salary ? formatSAR(employee.salary) : "Not Set"}
                </p>
              </CardContent>
            </Card>

            {/* Leave Tracker */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Leave Tracker ({new Date().getFullYear()})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Used: {leaveStats.used} days</span>
                  <span>Remaining: {leaveStats.total - leaveStats.used} days</span>
                </div>
                <Progress value={(leaveStats.used / leaveStats.total) * 100} className="h-2" />
                {leaveStats.pending > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {leaveStats.pending} request(s) pending approval
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Latest Performance */}
            {latestPerformance && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Star className="h-4 w-4 text-primary" />
                    Latest Performance Review
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{latestPerformance.review_period}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= latestPerformance.rating ? 'fill-primary text-primary' : 'text-muted'}`}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="leaves" className="mt-4">
            <ScrollArea className="h-[400px]">
              {leaves && leaves.length > 0 ? (
                <div className="space-y-3">
                  {leaves.map((leave) => (
                    <Card key={leave.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No leave records found</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="performance" className="mt-4">
            <ScrollArea className="h-[400px]">
              {performanceReviews && performanceReviews.length > 0 ? (
                <div className="space-y-3">
                  {performanceReviews.map((review) => (
                    <Card key={review.id}>
                      <CardContent className="p-4 space-y-2">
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Star className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No performance reviews found</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="promotions" className="mt-4">
            <ScrollArea className="h-[400px]">
              {promotions && promotions.length > 0 ? (
                <div className="space-y-3">
                  {promotions.map((promotion) => (
                    <Card key={promotion.id}>
                      <CardContent className="p-4">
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No promotion records found</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="salary" className="mt-4">
            <ScrollArea className="h-[400px]">
              {salarySlips && salarySlips.length > 0 ? (
                <div className="space-y-3">
                  {salarySlips.map((slip) => (
                    <Card key={slip.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium">{slip.month_year}</p>
                          <Badge variant={slip.status === 'paid' ? 'default' : 'secondary'}>
                            {slip.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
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
                          <p className="text-xs text-muted-foreground mt-2">
                            Paid on {format(new Date(slip.payment_date), "MMM d, yyyy")}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No salary slips found</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};
