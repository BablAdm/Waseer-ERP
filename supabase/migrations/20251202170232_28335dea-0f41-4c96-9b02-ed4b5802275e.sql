-- Create promotions table
CREATE TABLE public.promotions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  previous_designation TEXT NOT NULL,
  new_designation TEXT NOT NULL,
  previous_salary NUMERIC,
  new_salary NUMERIC,
  promotion_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create performance_reviews table
CREATE TABLE public.performance_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  review_period TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  strengths TEXT,
  areas_for_improvement TEXT,
  goals TEXT,
  reviewer_notes TEXT,
  review_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create salary_slips table
CREATE TABLE public.salary_slips (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL,
  basic_salary NUMERIC NOT NULL,
  allowances NUMERIC DEFAULT 0,
  deductions NUMERIC DEFAULT 0,
  net_salary NUMERIC NOT NULL,
  payment_date DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_slips ENABLE ROW LEVEL SECURITY;

-- RLS policies for promotions
CREATE POLICY "Admins and HR can manage promotions"
ON public.promotions FOR ALL
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

CREATE POLICY "Admins and HR can view promotions"
ON public.promotions FOR SELECT
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

-- RLS policies for performance_reviews
CREATE POLICY "Admins and HR can manage performance reviews"
ON public.performance_reviews FOR ALL
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

CREATE POLICY "Admins and HR can view performance reviews"
ON public.performance_reviews FOR SELECT
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

-- RLS policies for salary_slips
CREATE POLICY "Admins and HR can manage salary slips"
ON public.salary_slips FOR ALL
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

CREATE POLICY "Admins and HR can view salary slips"
ON public.salary_slips FOR SELECT
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'hr'));

-- Add indexes for better performance
CREATE INDEX idx_promotions_employee_id ON public.promotions(employee_id);
CREATE INDEX idx_performance_reviews_employee_id ON public.performance_reviews(employee_id);
CREATE INDEX idx_salary_slips_employee_id ON public.salary_slips(employee_id);