-- Drop the overly permissive SELECT policy on candidates table
DROP POLICY IF EXISTS "All authenticated users can view candidates" ON public.candidates;

-- The existing policy "Admins and HR can manage candidates" already provides
-- SELECT access (via ALL command) to admins and HR users only