-- Update RLS policies to allow employees to view their own data

-- Employees can view their own employee record (matching by email)
CREATE POLICY "Employees can view own record"
ON public.employees
FOR SELECT
USING (auth.jwt() ->> 'email' = email);

-- Employees can view their own leaves
CREATE POLICY "Employees can view own leaves"
ON public.leaves
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.employees 
    WHERE employees.id = leaves.employee_id 
    AND employees.email = auth.jwt() ->> 'email'
  )
);

-- Employees can insert their own leave requests
CREATE POLICY "Employees can request leaves"
ON public.leaves
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.employees 
    WHERE employees.id = leaves.employee_id 
    AND employees.email = auth.jwt() ->> 'email'
  )
);

-- Employees can view their own salary slips
CREATE POLICY "Employees can view own salary slips"
ON public.salary_slips
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.employees 
    WHERE employees.id = salary_slips.employee_id 
    AND employees.email = auth.jwt() ->> 'email'
  )
);

-- Employees can view their own performance reviews
CREATE POLICY "Employees can view own performance reviews"
ON public.performance_reviews
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.employees 
    WHERE employees.id = performance_reviews.employee_id 
    AND employees.email = auth.jwt() ->> 'email'
  )
);

-- Employees can view their own promotions
CREATE POLICY "Employees can view own promotions"
ON public.promotions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.employees 
    WHERE employees.id = promotions.employee_id 
    AND employees.email = auth.jwt() ->> 'email'
  )
);