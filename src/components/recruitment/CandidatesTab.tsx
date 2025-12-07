import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Search, UserPlus, Star, Mail, Phone, Trophy, PhoneCall, Calendar } from "lucide-react";
import { CandidateDialog } from "./CandidateDialog";
import { AICallingDialog } from "./AICallingDialog";
import { CandidateDetailSheet } from "./CandidateDetailSheet";
import { getCandidateAvatar, getInitials } from "@/lib/avatars";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Candidate {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  position: string;
  status: string | null;
  ai_score: number | null;
  ai_analysis: string | null;
  experience: string | null;
  skills: string[] | null;
  job_id: string | null;
  interview_scheduled: boolean | null;
  interview_date: string | null;
}

interface JobAd {
  id: string;
  title: string;
  description: string;
  status: string;
}

interface CandidatesTabProps {
  candidates: Candidate[];
  jobAds: JobAd[];
  isLoading: boolean;
  refetch: () => void;
}

const statusColors: Record<string, string> = {
  under_review: "bg-blue-100 text-blue-800 border-blue-200",
  selected: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  future_consideration: "bg-amber-100 text-amber-800 border-amber-200",
};

export const CandidatesTab = ({ candidates, jobAds, isLoading, refetch }: CandidatesTabProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>("all");
  const [callingCandidate, setCallingCandidate] = useState<Candidate | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<{ candidate: Candidate; index: number } | null>(null);

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch = 
      candidate.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesJob = selectedJobFilter === "all" || candidate.job_id === selectedJobFilter;
    return matchesSearch && matchesJob;
  });

  // Get top 5 recommended candidates (highest AI scores)
  const topCandidates = [...filteredCandidates]
    .filter(c => c.ai_score !== null)
    .sort((a, b) => (b.ai_score || 0) - (a.ai_score || 0))
    .slice(0, 5);

  const otherCandidates = filteredCandidates.filter(
    c => !topCandidates.find(tc => tc.id === c.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={selectedJobFilter} onValueChange={setSelectedJobFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by job" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {jobAds.map((job) => (
                <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Candidate
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Top 5 Recommended */}
          {topCandidates.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-semibold">Top 5 Recommended Candidates</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {topCandidates.map((candidate, index) => (
                  <CandidateCard 
                    key={candidate.id} 
                    candidate={candidate} 
                    index={index}
                    isTop={true}
                    onScheduleInterview={() => setCallingCandidate(candidate)}
                    onClick={() => setSelectedCandidate({ candidate, index })}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All Other Candidates */}
          {otherCandidates.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">All Candidates</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {otherCandidates.map((candidate, index) => (
                  <CandidateCard 
                    key={candidate.id} 
                    candidate={candidate} 
                    index={index + topCandidates.length}
                    isTop={false}
                    onScheduleInterview={() => setCallingCandidate(candidate)}
                    onClick={() => setSelectedCandidate({ candidate, index: index + topCandidates.length })}
                  />
                ))}
              </div>
            </div>
          )}

          {filteredCandidates.length === 0 && (
            <Card className="p-12 text-center">
              <UserPlus className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? "Try adjusting your search query" : "Get started by adding your first candidate"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Candidate
                </Button>
              )}
            </Card>
          )}
        </>
      )}

      <CandidateDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        jobAds={jobAds}
        onSuccess={() => {
          refetch();
          setIsDialogOpen(false);
        }}
      />

      <AICallingDialog
        candidate={callingCandidate}
        onClose={() => setCallingCandidate(null)}
        onSuccess={refetch}
      />

      <CandidateDetailSheet
        candidate={selectedCandidate?.candidate || null}
        candidateIndex={selectedCandidate?.index || 0}
        open={!!selectedCandidate}
        onOpenChange={(open) => !open && setSelectedCandidate(null)}
        onScheduleInterview={() => {
          if (selectedCandidate) {
            setCallingCandidate(selectedCandidate.candidate);
          }
        }}
      />
    </div>
  );
};

interface CandidateCardProps {
  candidate: Candidate;
  index: number;
  isTop: boolean;
  onScheduleInterview: () => void;
  onClick: () => void;
}

const CandidateCard = ({ candidate, index, isTop, onScheduleInterview, onClick }: CandidateCardProps) => {
  return (
    <Card 
      className={`hover:shadow-lg transition-all cursor-pointer border-border/60 ${isTop ? 'ring-2 ring-amber-200 bg-amber-50/30' : ''}`}
      onClick={onClick}
    >
      <CardHeader className="pb-4 pt-5 px-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-14 w-14 border-2 border-primary/20">
              <AvatarImage src={getCandidateAvatar(index)} alt={candidate.full_name} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                {getInitials(candidate.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <CardTitle className="text-base leading-tight">{candidate.full_name}</CardTitle>
              <p className="text-sm text-primary font-medium mt-0.5">{candidate.position}</p>
            </div>
          </div>
          {candidate.ai_score && (
            <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full shrink-0">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="font-semibold text-amber-700">{candidate.ai_score}/10</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-5 pb-5">
        <Badge variant="outline" className={statusColors[candidate.status as keyof typeof statusColors] || statusColors.under_review}>
          {candidate.status?.replace(/_/g, " ").toUpperCase() || "UNDER REVIEW"}
        </Badge>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground truncate">{candidate.email}</span>
          </div>
          {candidate.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">{candidate.phone}</span>
            </div>
          )}
        </div>

        {candidate.skills && candidate.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {candidate.skills.slice(0, 3).map((skill, i) => (
              <Badge key={i} variant="secondary" className="text-xs px-2 py-0.5">
                {skill}
              </Badge>
            ))}
            {candidate.skills.length > 3 && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                +{candidate.skills.length - 3}
              </Badge>
            )}
          </div>
        )}

        {candidate.experience && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {candidate.experience}
          </p>
        )}

        {candidate.ai_analysis && (
          <div className="pt-3 border-t border-border/50">
            <p className="text-sm text-muted-foreground line-clamp-2">
              {candidate.ai_analysis}
            </p>
          </div>
        )}

        {candidate.interview_scheduled ? (
          <div className="pt-3 flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg">
            <Calendar className="h-4 w-4" />
            Interview: {candidate.interview_date ? new Date(candidate.interview_date).toLocaleDateString() : "Scheduled"}
          </div>
        ) : isTop && (
          <Button 
            size="default" 
            className="w-full gap-2 mt-3" 
            onClick={(e) => {
              e.stopPropagation();
              onScheduleInterview();
            }}
          >
            <PhoneCall className="h-4 w-4" />
            Schedule Interview
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
