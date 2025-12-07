import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { cv_text, job_description } = await req.json();

    if (!cv_text || !job_description) {
      return new Response(
        JSON.stringify({ error: 'CV text and job description are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are an expert HR recruiter analyzing candidate CVs. Your task is to:
1. Evaluate the candidate's CV against the job description
2. Score the candidate from 1-10 based on their fit
3. Extract key skills from the CV (as a comma-separated list)
4. Extract years of experience and experience summary
5. Provide a brief analysis (2-3 sentences) highlighting strengths and areas of concern

Be objective, professional, and consider:
- Relevant experience and skills
- Education and qualifications
- Cultural and role fit
- Growth potential

You MUST respond in this exact JSON format:
{
  "score": <number 1-10>,
  "skills": ["skill1", "skill2", "skill3"],
  "experience": "<years of experience and brief summary>",
  "analysis": "<2-3 sentence analysis>"
}`;

    const userPrompt = `Job Description:\n${job_description}\n\nCandidate CV:\n${cv_text}\n\nAnalyze this CV and provide the score, skills, experience, and analysis in the specified JSON format.`;

    console.log('Sending request to Lovable AI...');
    
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI Response:', aiResponse);

    // Try to parse JSON from the response
    let result = {
      score: 5,
      skills: [] as string[],
      experience: "",
      analysis: ""
    };

    try {
      // Extract JSON from the response (it might be wrapped in markdown code blocks)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        result.score = Math.min(10, Math.max(1, parsed.score || 5));
        result.skills = Array.isArray(parsed.skills) ? parsed.skills : [];
        result.experience = parsed.experience || "";
        result.analysis = parsed.analysis || "";
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Fallback: extract score from text
      const scoreMatch = aiResponse.match(/(\d+(?:\.\d+)?)\s*\/\s*10|score:?\s*(\d+(?:\.\d+)?)/i);
      if (scoreMatch) {
        result.score = parseFloat(scoreMatch[1] || scoreMatch[2]);
      }
      result.analysis = aiResponse;
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in analyze-cv function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
