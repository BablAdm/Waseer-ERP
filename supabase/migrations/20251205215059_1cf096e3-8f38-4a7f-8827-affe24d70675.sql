-- Create job_ads table
CREATE TABLE public.job_ads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  department TEXT,
  location TEXT,
  salary_range TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'expired')),
  published_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add job_id and interview columns to candidates table
ALTER TABLE public.candidates 
ADD COLUMN IF NOT EXISTS job_id UUID REFERENCES public.job_ads(id),
ADD COLUMN IF NOT EXISTS experience TEXT,
ADD COLUMN IF NOT EXISTS skills TEXT[],
ADD COLUMN IF NOT EXISTS interview_scheduled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS interview_date TIMESTAMP WITH TIME ZONE;

-- Enable RLS on job_ads
ALTER TABLE public.job_ads ENABLE ROW LEVEL SECURITY;

-- RLS policies for job_ads
CREATE POLICY "Admins and HR can manage job ads" 
ON public.job_ads 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'hr'::app_role));

CREATE POLICY "Published jobs are viewable by all authenticated users"
ON public.job_ads
FOR SELECT
USING (status = 'published' OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'hr'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_job_ads_updated_at
BEFORE UPDATE ON public.job_ads
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();