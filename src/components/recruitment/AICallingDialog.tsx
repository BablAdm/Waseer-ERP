import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Phone, PhoneCall, Calendar, CheckCircle, Loader2 } from "lucide-react";

interface Candidate {
  id: string;
  full_name: string;
  phone: string | null;
}

interface AICallingDialogProps {
  candidate: Candidate | null;
  onClose: () => void;
  onSuccess: () => void;
}

type CallStatus = "idle" | "calling" | "scheduled";

export const AICallingDialog = ({ candidate, onClose, onSuccess }: AICallingDialogProps) => {
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (candidate) {
      setCallStatus("idle");
      setScheduledDate(null);
    }
  }, [candidate]);

  const handleStartCall = async () => {
    setCallStatus("calling");

    // Simulate AI call (1.5-3 seconds)
    const callDuration = 1500 + Math.random() * 1500;
    
    setTimeout(async () => {
      // Generate a random interview date 3-14 days from now
      const daysFromNow = 3 + Math.floor(Math.random() * 12);
      const interviewDate = new Date();
      interviewDate.setDate(interviewDate.getDate() + daysFromNow);
      interviewDate.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0); // 9 AM to 5 PM

      setScheduledDate(interviewDate);
      setCallStatus("scheduled");

      // Update the candidate in the database
      try {
        const { error } = await supabase
          .from("candidates")
          .update({
            interview_scheduled: true,
            interview_date: interviewDate.toISOString(),
          })
          .eq("id", candidate!.id);

        if (error) throw error;

        toast({
          title: "Interview Scheduled",
          description: `Interview with ${candidate!.full_name} scheduled for ${interviewDate.toLocaleDateString()}`,
        });
        onSuccess();
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        });
      }
    }, callDuration);
  };

  const handleClose = () => {
    setCallStatus("idle");
    setScheduledDate(null);
    onClose();
  };

  if (!candidate) return null;

  return (
    <Dialog open={!!candidate} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">AI Interview Scheduler</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center py-8 space-y-6">
          {callStatus === "idle" && (
            <>
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Phone className="w-12 h-12 text-primary" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold">{candidate.full_name}</h3>
                <p className="text-muted-foreground">{candidate.phone || "No phone number"}</p>
              </div>
              <p className="text-sm text-center text-muted-foreground max-w-xs">
                Click the button below to have our AI agent call the candidate and schedule an interview.
              </p>
              <Button 
                size="lg" 
                className="gap-2 px-8"
                onClick={handleStartCall}
                disabled={!candidate.phone}
              >
                <PhoneCall className="w-5 h-5" />
                Start AI Call
              </Button>
              {!candidate.phone && (
                <p className="text-xs text-destructive">Candidate has no phone number</p>
              )}
            </>
          )}

          {callStatus === "calling" && (
            <>
              <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center animate-pulse">
                <PhoneCall className="w-12 h-12 text-green-600" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold">AI is calling...</h3>
                <p className="text-muted-foreground">{candidate.full_name}</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Scheduling interview...
              </div>
            </>
          )}

          {callStatus === "scheduled" && scheduledDate && (
            <>
              <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-green-700">Interview Scheduled!</h3>
                <p className="text-muted-foreground">with {candidate.full_name}</p>
              </div>
              <div className="bg-muted rounded-lg p-4 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-semibold">
                    {scheduledDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {scheduledDate.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </p>
                </div>
              </div>
              <Button onClick={handleClose} className="mt-4">
                Done
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
