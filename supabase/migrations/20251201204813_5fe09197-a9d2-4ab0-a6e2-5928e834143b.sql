-- Drop the overly permissive SELECT policy on employees table
DROP POLICY IF EXISTS "All authenticated users can view employees" ON public.employees;

-- Create a new restrictive SELECT policy - only admins and HR can view employees
CREATE POLICY "Only admins and HR can view employees"
ON public.employees
FOR SELECT
USING (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'hr'::app_role)
);

-- Drop the overly permissive SELECT policy on profiles table
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new restrictive SELECT policy - users can only view their own profile
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));