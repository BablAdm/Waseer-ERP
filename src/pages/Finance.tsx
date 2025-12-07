import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Search,
  PieChart,
  Banknote
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ExpenseDialog } from "@/components/finance/ExpenseDialog";
import { IncomeDialog } from "@/components/finance/IncomeDialog";
import { FinanceDashboard } from "@/components/finance/FinanceDashboard";
import { formatSAR } from "@/lib/currency";

type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  description: string | null;
  expense_date: string;
  created_at: string;
};

type Income = {
  id: string;
  title: string;
  amount: number;
  category: string;
  description: string | null;
  income_date: string;
  created_at: string;
};

const Finance = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [isIncomeDialogOpen, setIsIncomeDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchExpenses();
      fetchIncome();
    }
  }, [user]);

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("expense_date", { ascending: false });

    if (error) {
      toast.error("Failed to fetch expenses");
      console.error(error);
    } else {
      setExpenses(data || []);
    }
  };

  const fetchIncome = async () => {
    const { data, error } = await supabase
      .from("income")
      .select("*")
      .order("income_date", { ascending: false });

    if (error) {
      toast.error("Failed to fetch income");
      console.error(error);
    } else {
      setIncome(data || []);
    }
  };

  const handleExpenseAdded = () => {
    fetchExpenses();
    setIsExpenseDialogOpen(false);
    setSelectedExpense(null);
  };

  const handleIncomeAdded = () => {
    fetchIncome();
    setIsIncomeDialogOpen(false);
    setSelectedIncome(null);
  };

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsExpenseDialogOpen(true);
  };

  const handleEditIncome = (inc: Income) => {
    setSelectedIncome(inc);
    setIsIncomeDialogOpen(true);
  };

  const filteredExpenses = expenses.filter(
    (expense) =>
      expense.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredIncome = income.filter(
    (inc) =>
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const totalIncome = income.reduce((sum, inc) => sum + Number(inc.amount), 0);
  const profit = totalIncome - totalExpenses;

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

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Finance Module</h1>
            <p className="text-muted-foreground">
              Track expenses, income, and view financial insights
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Income
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatSAR(totalIncome)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Expenses
                </CardTitle>
                <TrendingDown className="h-5 w-5 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {formatSAR(totalExpenses)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Net Profit/Loss
                </CardTitle>
                <Banknote className={`h-5 w-5 ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatSAR(Math.abs(profit))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="dashboard" className="space-y-4">
            <TabsList>
              <TabsTrigger value="dashboard">
                <PieChart className="h-4 w-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="expenses">
                <TrendingDown className="h-4 w-4 mr-2" />
                Expenses
              </TabsTrigger>
              <TabsTrigger value="income">
                <TrendingUp className="h-4 w-4 mr-2" />
                Income
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <FinanceDashboard expenses={expenses} income={income} />
            </TabsContent>

            <TabsContent value="expenses">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Expenses</CardTitle>
                    <Button onClick={() => setIsExpenseDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Expense
                    </Button>
                  </div>
                  <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search expenses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpenses.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No expenses found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredExpenses.map((expense) => (
                          <TableRow
                            key={expense.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleEditExpense(expense)}
                          >
                            <TableCell className="font-medium">{expense.title}</TableCell>
                            <TableCell>{expense.category}</TableCell>
                            <TableCell className="text-red-600">
                              {formatSAR(Number(expense.amount))}
                            </TableCell>
                            <TableCell>
                              {new Date(expense.expense_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {expense.description || "-"}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="income">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Income</CardTitle>
                    <Button onClick={() => setIsIncomeDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Income
                    </Button>
                  </div>
                  <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search income..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIncome.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No income found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredIncome.map((inc) => (
                          <TableRow
                            key={inc.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleEditIncome(inc)}
                          >
                            <TableCell className="font-medium">{inc.title}</TableCell>
                            <TableCell>{inc.category}</TableCell>
                            <TableCell className="text-green-600">
                              {formatSAR(Number(inc.amount))}
                            </TableCell>
                            <TableCell>
                              {new Date(inc.income_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {inc.description || "-"}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <ExpenseDialog
            open={isExpenseDialogOpen}
            onOpenChange={(open) => {
              setIsExpenseDialogOpen(open);
              if (!open) setSelectedExpense(null);
            }}
            expense={selectedExpense}
            onSuccess={handleExpenseAdded}
          />

          <IncomeDialog
            open={isIncomeDialogOpen}
            onOpenChange={(open) => {
              setIsIncomeDialogOpen(open);
              if (!open) setSelectedIncome(null);
            }}
            income={selectedIncome}
            onSuccess={handleIncomeAdded}
          />
        </div>
      </div>
    </div>
  );
};

export default Finance;