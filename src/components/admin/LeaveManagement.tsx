import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, X, Clock, Calendar, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  employees: {
    full_name: string;
    department: string | null;
    designation: string;
  };
}

export const LeaveManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: leaveRequests, isLoading } = useQuery({
    queryKey: ["admin-leave-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leaves")
        .select(`
          *,
          employees (
            full_name,
            department,
            designation
          )
        `)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as LeaveRequest[];
    },
    enabled: !!user,
  });

  const updateLeaveMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      const { error } = await supabase
        .from("leaves")
        .update({ 
          status, 
          approved_by: user?.id 
        })
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: (_, { status }) => {
      toast.success(`Leave request ${status}`);
      queryClient.invalidateQueries({ queryKey: ["admin-leave-requests"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update leave request");
    },
  });

  const pendingRequests = leaveRequests?.filter(r => r.status === "pending") || [];
  const processedRequests = leaveRequests?.filter(r => r.status !== "pending") || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    }
  };

  const calculateDays = (start: string, end: string) => {
    return differenceInDays(new Date(end), new Date(start)) + 1;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-600" />
            Pending Leave Requests
            {pendingRequests.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {pendingRequests.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingRequests.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              No pending leave requests
            </p>
          ) : (
            <ScrollArea className="h-[300px]">
              <div className="space-y-4">
                {pendingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="border rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {request.employees?.full_name}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {request.employees?.designation} • {request.employees?.department || "No Department"}
                        </p>
                      </div>
                      <Badge variant="outline">{request.leave_type}</Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {format(new Date(request.start_date), "MMM d")} - {format(new Date(request.end_date), "MMM d, yyyy")}
                        </span>
                      </div>
                      <Badge variant="secondary">
                        {calculateDays(request.start_date, request.end_date)} days
                      </Badge>
                    </div>

                    {request.reason && (
                      <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                        {request.reason}
                      </p>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => updateLeaveMutation.mutate({ id: request.id, status: "approved" })}
                        disabled={updateLeaveMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateLeaveMutation.mutate({ id: request.id, status: "rejected" })}
                        disabled={updateLeaveMutation.isPending}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Recent Processed Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Leave History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {processedRequests.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              No processed leave requests
            </p>
          ) : (
            <ScrollArea className="h-[200px]">
              <div className="space-y-3">
                {processedRequests.slice(0, 10).map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {request.employees?.full_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.leave_type} • {calculateDays(request.start_date, request.end_date)} days
                      </p>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
};