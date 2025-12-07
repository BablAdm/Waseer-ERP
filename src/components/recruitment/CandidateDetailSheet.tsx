import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Star, Mail, Phone, Calendar, Briefcase, Award, PhoneCall } from "lucide-react";
import { getCandidateAvatar, getInitials } from "@/lib/avatars";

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

interface CandidateDetailSheetProps {
  candidate: Candidate | null;
  candidateIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScheduleInterview: () => void;
}

const statusColors: Record<string, string> = {
  under_review: "bg-blue-100 text-blue-800 border-blue-200",
  selected: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  future_consideration: "bg-amber-100 text-amber-800 border-amber-200",
};

export const CandidateDetailSheet = ({ 
  candidate, 
  candidateIndex,
  open, 
  onOpenChange,
  onScheduleInterview 
}: CandidateDetailSheetProps) => {
  if (!candidate) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-20 w-20 border-2 border-primary/20">
              <AvatarImage src={getCandidateAvatar(candidateIndex)} alt={candidate.full_name} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-2xl">
                {getInitials(candidate.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <SheetTitle className="text-xl">{candidate.full_name}</SheetTitle>
              <p className="text-primary font-medium mt-1">{candidate.position}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge 
                  variant="outline" 
                  className={statusColors[candidate.status as keyof typeof statusColors] || statusColors.under_review}
                >
                  {candidate.status?.replace(/_/g, " ").toUpperCase() || "UNDER REVIEW"}
                </Badge>
                {candidate.ai_score && (
                  <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="font-semibold text-amber-700">{candidate.ai_score}/10</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          {/* Contact Info */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Contact Information</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{candidate.email}</span>
              </div>
              {candidate.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{candidate.phone}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Skills */}
          {candidate.skills && candidate.skills.length > 0 && (
            <>
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map((skill, i) => (
                    <Badge key={i} variant="secondary" className="px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Experience */}
          {candidate.experience && (
            <>
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Experience
                </h3>
                <p className="text-foreground leading-relaxed">{candidate.experience}</p>
              </div>
              <Separator />
            </>
          )}

          {/* AI Analysis */}
          {candidate.ai_analysis && (
            <>
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  AI Analysis
                </h3>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-foreground leading-relaxed">{candidate.ai_analysis}</p>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Interview Status */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Interview Status
            </h3>
            {candidate.interview_scheduled ? (
              <div className="flex items-center gap-2 text-green-600 bg-green-50 p-4 rounded-lg">
                <Calendar className="h-5 w-5" />
                <div>
                  <p className="font-medium">Interview Scheduled</p>
                  <p className="text-sm">
                    {candidate.interview_date 
                      ? new Date(candidate.interview_date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                      : "Date to be confirmed"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-muted-foreground">No interview scheduled yet.</p>
                <Button 
                  className="w-full gap-2" 
                  onClick={() => {
                    onOpenChange(false);
                    onScheduleInterview();
                  }}
                >
                  <PhoneCall className="h-4 w-4" />
                  Schedule Interview with AI
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
