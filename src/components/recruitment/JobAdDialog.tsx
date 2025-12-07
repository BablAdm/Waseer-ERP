import { useState, useEffect } from "react";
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
import { Send, Save } from "lucide-react";

interface JobAd {
  id: string;
  title: string;
  description: string;
  requirements: string | null;
  department: string | null;
  location: string | null;
  salary_range: string | null;
  status: string;
  published_at: string | null;
  expires_at: string | null;
}

interface JobAdDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobAd: JobAd | null;
  onSuccess: () => void;
}

export const JobAdDialog = ({ open, onOpenChange, jobAd, onSuccess }: JobAdDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    department: "",
    location: "",
    salary_range: "",
    status: "draft",
    expires_at: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    if (jobAd) {
      setFormData({
        title: jobAd.title,
        description: jobAd.description,
        requirements: jobAd.requirements || "",
        department: jobAd.department || "",
        location: jobAd.location || "",
        salary_range: jobAd.salary_range || "",
        status: jobAd.status,
        expires_at: jobAd.expires_at ? jobAd.expires_at.split("T")[0] : "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        requirements: "",
        department: "",
        location: "",
        salary_range: "",
        status: "draft",
        expires_at: "",
      });
    }
  }, [jobAd, open]);

  const handleSubmit = async (e: React.FormEvent, publish = false) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const status = publish ? "published" : formData.status;
      const published_at = publish ? new Date().toISOString() : (jobAd?.published_at || null);

      const payload = {
        title: formData.title,
        description: formData.description,
        requirements: formData.requirements || null,
        department: formData.department || null,
        location: formData.location || null,
        salary_range: formData.salary_range || null,
        status,
        published_at,
        expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
      };

      if (jobAd) {
        const { error } = await supabase
          .from("job_ads")
          .update(payload)
          .eq("id", jobAd.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("job_ads")
          .insert([payload]);
        if (error) throw error;
      }

      toast({
        title: "Success",
        description: publish 
          ? "Job ad published successfully" 
          : jobAd ? "Job ad updated successfully" : "Job ad created successfully",
      });
      onSuccess();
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{jobAd ? "Edit Job Ad" : "Create Job Ad"}</DialogTitle>
          <DialogDescription>
            {jobAd ? "Update the job advertisement details" : "Create a new job advertisement"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Senior Software Engineer"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g., Engineering"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Riyadh, Saudi Arabia"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary_range">Salary Range</Label>
              <Input
                id="salary_range"
                value={formData.salary_range}
                onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                placeholder="e.g., SAR 15,000 - 25,000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expires_at">Expiry Date</Label>
              <Input
                id="expires_at"
                type="date"
                value={formData.expires_at}
                onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="description">Job Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the role, responsibilities, and what you're looking for..."
                rows={4}
                required
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="requirements">Requirements</Label>
              <Textarea
                id="requirements"
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                placeholder="List the required skills, experience, and qualifications..."
                rows={4}
              />
            </div>
            {jobAd && (
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="outline" disabled={isLoading} className="gap-2">
              <Save className="h-4 w-4" />
              {isLoading ? "Saving..." : "Save as Draft"}
            </Button>
            <Button 
              type="button" 
              disabled={isLoading} 
              onClick={(e) => handleSubmit(e, true)}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              {isLoading ? "Publishing..." : "Publish"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
