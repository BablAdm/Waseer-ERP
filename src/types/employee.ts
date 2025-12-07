export interface Employee {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  designation: string;
  department: string | null;
  salary: number | null;
  date_of_joining: string;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

export interface Promotion {
  id: string;
  employee_id: string;
  previous_designation: string;
  new_designation: string;
  previous_salary: number | null;
  new_salary: number | null;
  promotion_date: string;
  notes: string | null;
  created_at: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  review_period: string;
  rating: number;
  strengths: string | null;
  areas_for_improvement: string | null;
  goals: string | null;
  reviewer_notes: string | null;
  review_date: string;
  created_at: string;
}

export interface SalarySlip {
  id: string;
  employee_id: string;
  month_year: string;
  basic_salary: number;
  allowances: number | null;
  deductions: number | null;
  net_salary: number;
  payment_date: string | null;
  status: string;
  created_at: string;
}

export interface Leave {
  id: string;
  employee_id: string;
  start_date: string;
  end_date: string;
  leave_type: string;
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected' | null;
  approved_by: string | null;
  created_at: string | null;
}

export const DEPARTMENTS = [
  "All Departments",
  "Engineering",
  "Human Resources",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Legal",
  "Product",
  "Design",
  "Customer Support"
] as const;
