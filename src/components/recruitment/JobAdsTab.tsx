import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Briefcase, MapPin, Calendar, Edit, Eye } from "lucide-react";
import { JobAdDialog } from "./JobAdDialog";
import { format } from "date-fns";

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
  created_at: string;
}

interface JobAdsTabProps {
  jobAds: JobAd[];
  isLoading: boolean;
  refetch: () => void;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground border-muted",
  published: "bg-green-100 text-green-800 border-green-200",
  expired: "bg-red-100 text-red-800 border-red-200",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  published: "Published",
  expired: "Expired",
};

export const JobAdsTab = ({ jobAds, isLoading, refetch }: JobAdsTabProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobAd | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredJobs = jobAds.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const draftJobs = jobAds.filter(j => j.status === "draft");
  const publishedJobs = jobAds.filter(j => j.status === "published");
  const expiredJobs = jobAds.filter(j => j.status === "expired");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search job ads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <div className="flex gap-2">
            {["all", "draft", "published", "expired"].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(status)}
              >
                {status === "all" ? "All" : statusLabels[status]}
                {status === "draft" && ` (${draftJobs.length})`}
                {status === "published" && ` (${publishedJobs.length})`}
                {status === "expired" && ` (${expiredJobs.length})`}
              </Button>
            ))}
          </div>
        </div>
        <Button onClick={() => { setEditingJob(null); setIsDialogOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Job Ad
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow border-border/60">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Briefcase className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-1">{job.title}</CardTitle>
                      {job.department && (
                        <p className="text-sm text-muted-foreground">{job.department}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className={statusColors[job.status]}>
                    {statusLabels[job.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {job.description}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {job.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job.location}
                    </div>
                  )}
                  {job.salary_range && (
                    <span className="text-primary font-medium">{job.salary_range}</span>
                  )}
                </div>
                {job.published_at && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Published: {format(new Date(job.published_at), "MMM d, yyyy")}
                  </div>
                )}
                {job.expires_at && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    Expires: {format(new Date(job.expires_at), "MMM d, yyyy")}
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1"
                    onClick={() => { setEditingJob(job); setIsDialogOpen(true); }}
                  >
                    <Edit className="h-3 w-3" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 gap-1">
                    <Eye className="h-3 w-3" />
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No job ads found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery ? "Try adjusting your search query" : "Get started by creating your first job ad"}
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Job Ad
            </Button>
          )}
        </Card>
      )}

      <JobAdDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        jobAd={editingJob}
        onSuccess={() => {
          refetch();
          setIsDialogOpen(false);
          setEditingJob(null);
        }}
      />
    </div>
  );
};
