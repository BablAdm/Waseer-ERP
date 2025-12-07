import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2 } from "lucide-react";

interface JobAd {
  id: string;
  title: string;
  description: string;
  status: string;
}

interface CandidateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobAds: JobAd[];
  onSuccess: () => void;
}

export const CandidateDialog = ({ open, onOpenChange, jobAds, onSuccess }: CandidateDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    score: number;
    skills: string[];
    experience: string;
    analysis: string;
  } | null>(null);
  
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    position: "",
    job_id: "",
    cv_text: "",
  });
  const { toast } = useToast();

  const selectedJob = jobAds.find(j => j.id === formData.job_id);

  const handleAnalyzeCV = async () => {
    if (!formData.cv_text) {
      toast({
        variant: "destructive",
        title: "Missing CV",
        description: "Please provide the CV content for AI analysis",
      });
      return;
    }

    if (!selectedJob) {
      toast({
        variant: "destructive",
        title: "No Job Selected",
        description: "Please select a job to match the CV against",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-cv", {
        body: {
          cv_text: formData.cv_text,
          job_description: selectedJob.description,
        },
      });

      if (error) throw error;

      setAnalysisResult(data);
      toast({
        title: "AI Analysis Complete",
        description: `CV Score: ${data.score}/10`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: error.message,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // If no analysis done yet, do it now
      let analysis = analysisResult;
      if (!analysis && formData.cv_text && selectedJob) {
        const { data, error } = await supabase.functions.invoke("analyze-cv", {
          body: {
            cv_text: formData.cv_text,
            job_description: selectedJob.description,
          },
        });
        if (error) throw error;
        analysis = data;
      }

      const { error } = await supabase.from("candidates").insert([
        {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone || null,
          position: formData.position || selectedJob?.title || "General Application",
          job_id: formData.job_id || null,
          job_description: selectedJob?.description || null,
          ai_score: analysis?.score || null,
          ai_analysis: analysis?.analysis || null,
          experience: analysis?.experience || null,
          skills: analysis?.skills || null,
          status: "under_review",
        },
      ]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Candidate added successfully",
      });
      onSuccess();
      resetForm();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      phone: "",
      position: "",
      job_id: "",
      cv_text: "",
    });
    setAnalysisResult(null);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => { onOpenChange(open); if (!open) resetForm(); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Candidate</DialogTitle>
          <DialogDescription>
            Add candidate details and let AI analyze their CV
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="Leave empty to use job title"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="job_id">Apply for Job</Label>
              <Select 
                value={formData.job_id} 
                onValueChange={(value) => setFormData({ ...formData, job_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a job posting" />
                </SelectTrigger>
                <SelectContent>
                  {jobAds.filter(j => j.status === "published").map((job) => (
                    <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="cv_text">CV Content (Paste CV text for AI Analysis)</Label>
              <Textarea
                id="cv_text"
                value={formData.cv_text}
                onChange={(e) => { setFormData({ ...formData, cv_text: e.target.value }); setAnalysisResult(null); }}
                placeholder="Paste the candidate's CV content here for AI analysis..."
                rows={6}
              />
            </div>
          </div>

          {/* AI Analysis Preview */}
          {analysisResult && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">AI Analysis Preview</h4>
                <div className="flex items-center gap-1 bg-amber-100 px-3 py-1 rounded-full">
                  <span className="font-bold text-amber-700">{analysisResult.score}/10</span>
                </div>
              </div>
              {analysisResult.skills.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-1">Skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {analysisResult.skills.map((skill, i) => (
                      <span key={i} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {analysisResult.experience && (
                <div>
                  <p className="text-sm font-medium mb-1">Experience:</p>
                  <p className="text-sm text-muted-foreground">{analysisResult.experience}</p>
                </div>
              )}
              {analysisResult.analysis && (
                <div>
                  <p className="text-sm font-medium mb-1">Analysis:</p>
                  <p className="text-sm text-muted-foreground">{analysisResult.analysis}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleAnalyzeCV}
              disabled={isAnalyzing || !formData.cv_text || !formData.job_id}
              className="gap-2"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isAnalyzing ? "Analyzing..." : "Preview AI Analysis"}
            </Button>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Adding..." : "Add Candidate"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
