import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Sidebar } from "@/components/Sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JobAdsTab } from "@/components/recruitment/JobAdsTab";
import { CandidatesTab } from "@/components/recruitment/CandidatesTab";

const Recruitment = () => {
  const [activeTab, setActiveTab] = useState("jobs");

  const { data: jobAds, isLoading: jobsLoading, refetch: refetchJobs } = useQuery({
    queryKey: ["job-ads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("job_ads")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const { data: candidates, isLoading: candidatesLoading, refetch: refetchCandidates } = useQuery({
    queryKey: ["candidates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("candidates")
        .select("*")
        .order("ai_score", { ascending: false, nullsFirst: false });
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">Recruitment</h1>
            <p className="text-muted-foreground">AI-powered job ads and candidate management</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="jobs">Job Ads</TabsTrigger>
              <TabsTrigger value="candidates">Candidates</TabsTrigger>
            </TabsList>

            <TabsContent value="jobs">
              <JobAdsTab 
                jobAds={jobAds || []} 
                isLoading={jobsLoading} 
                refetch={refetchJobs}
              />
            </TabsContent>

            <TabsContent value="candidates">
              <CandidatesTab 
                candidates={candidates || []}
                jobAds={jobAds || []}
                isLoading={candidatesLoading}
                refetch={refetchCandidates}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Recruitment;
