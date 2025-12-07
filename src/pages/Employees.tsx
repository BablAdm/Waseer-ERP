import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Search, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  DollarSign,
  Pencil,
  Trash2,
  Users
} from "lucide-react";
import { EmployeeDialog } from "@/components/employees/EmployeeDialog";
import { EmployeeDetailSheet } from "@/components/employees/EmployeeDetailSheet";
import { getEmployeeAvatar, getInitials } from "@/lib/avatars";
import { useToast } from "@/hooks/use-toast";
import { DEPARTMENTS, type Employee } from "@/types/employee";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Employees = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedEmployeeIndex, setSelectedEmployeeIndex] = useState(0);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [deleteEmployee, setDeleteEmployee] = useState<Employee | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: employees, isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as Employee[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("employees").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast({ title: "Success", description: "Employee deleted successfully" });
      setDeleteEmployee(null);
    },
    onError: (error: Error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  // Get unique departments from employees data
  const availableDepartments = useMemo(() => {
    const depts = new Set<string>();
    depts.add("All Departments");
    employees?.forEach(emp => {
      if (emp.department) depts.add(emp.department);
    });
    // Add default departments that might not have employees yet
    DEPARTMENTS.forEach(d => depts.add(d));
    return Array.from(depts);
  }, [employees]);

  // Filter employees by department and search
  const filteredEmployees = useMemo(() => {
    let filtered = employees || [];
    
    if (selectedDepartment !== "All Departments") {
      filtered = filtered.filter(emp => emp.department === selectedDepartment);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(emp =>
        emp.full_name.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query) ||
        emp.designation.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [employees, selectedDepartment, searchQuery]);

  // Get employee count per department
  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = { "All Departments": employees?.length || 0 };
    employees?.forEach(emp => {
      if (emp.department) {
        counts[emp.department] = (counts[emp.department] || 0) + 1;
      }
    });
    return counts;
  }, [employees]);

  const handleEmployeeClick = (employee: Employee, index: number) => {
    setSelectedEmployee(employee);
    setSelectedEmployeeIndex(index);
    setIsDetailOpen(true);
  };

  const handleEditClick = (e: React.MouseEvent, employee: Employee) => {
    e.stopPropagation();
    setEditingEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, employee: Employee) => {
    e.stopPropagation();
    setDeleteEmployee(employee);
  };

  const handleAddNew = () => {
    setEditingEmployee(null);
    setIsDialogOpen(true);
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Employees</h1>
              <p className="text-muted-foreground">Manage your workforce by department</p>
            </div>
          </div>

          <Tabs value={selectedDepartment} onValueChange={setSelectedDepartment} className="w-full">
            <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
              <TabsList className="flex-wrap h-auto gap-1">
                {availableDepartments.map((dept) => (
                  <TabsTrigger key={dept} value={dept} className="gap-1">
                    {dept === "All Departments" ? (
                      <Users className="h-4 w-4" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                    {dept}
                    <span className="ml-1 text-xs bg-muted px-1.5 py-0.5 rounded-full">
                      {departmentCounts[dept] || 0}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
              <Button onClick={handleAddNew} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Employee
              </Button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {availableDepartments.map((dept) => (
              <TabsContent key={dept} value={dept} className="mt-0">
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : filteredEmployees && filteredEmployees.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredEmployees.map((employee, index) => (
                      <Card 
                        key={employee.id} 
                        className="hover:shadow-lg transition-shadow border-border/60 cursor-pointer group"
                        onClick={() => handleEmployeeClick(employee, index)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-14 w-14 border-2 border-primary/20">
                                <AvatarImage src={getEmployeeAvatar(index)} alt={employee.full_name} />
                                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                  {getInitials(employee.full_name)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <CardTitle className="text-lg">{employee.full_name}</CardTitle>
                                <p className="text-sm text-primary font-medium">{employee.designation}</p>
                              </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => handleEditClick(e, employee)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={(e) => handleDeleteClick(e, employee)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground truncate">{employee.email}</span>
                          </div>
                          {employee.phone && (
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{employee.phone}</span>
                            </div>
                          )}
                          {employee.department && (
                            <div className="flex items-center gap-2 text-sm">
                              <Building2 className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{employee.department}</span>
                            </div>
                          )}
                          {employee.salary && (
                            <div className="flex items-center gap-2 text-sm">
                              <DollarSign className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold text-primary">${employee.salary.toLocaleString()}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No employees found</h3>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery 
                        ? "Try adjusting your search query" 
                        : selectedDepartment !== "All Departments"
                          ? `No employees in ${selectedDepartment} yet`
                          : "Get started by adding your first employee"}
                    </p>
                    {!searchQuery && (
                      <Button onClick={handleAddNew} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Employee
                      </Button>
                    )}
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>

      <EmployeeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        employee={editingEmployee}
        defaultDepartment={selectedDepartment !== "All Departments" ? selectedDepartment : undefined}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["employees"] });
          setIsDialogOpen(false);
          setEditingEmployee(null);
        }}
      />

      <EmployeeDetailSheet
        employee={selectedEmployee}
        employeeIndex={selectedEmployeeIndex}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />

      <AlertDialog open={!!deleteEmployee} onOpenChange={() => setDeleteEmployee(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleteEmployee?.full_name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteEmployee && deleteMutation.mutate(deleteEmployee.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Employees;
