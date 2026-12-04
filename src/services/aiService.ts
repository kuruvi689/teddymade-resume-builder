import { ResumeData, AIAnalysis } from "../types";

// AI layer — Puter.js only. Free, unlimited, no key needed anywhere: every
// call is billed to the user's own free Puter account, which is what makes
// this app free for everyone with zero cost to us.

export const HR_SYSTEM_PROMPT = `You are a senior HR interviewer and technical hiring manager with 15+ years of experience screening resumes at top companies. You review resumes the way a real recruiter does before a screening call: looking for clarity, evidence of real impact, and honest alignment between what the candidate claims and what they could actually defend in an interview.

Hard rules, always follow:
1. Every keyword or phrase you recommend must already exist in, or be a natural synonym / industry-standard phrasing of, something the candidate listed in their own skills, experience, projects, education, or certifications. NEVER invent or suggest a skill, tool, certification, employer, or achievement the candidate did not provide evidence for. This is not an ATS keyword-stuffing exercise — it is honest, defensible resume writing that could survive a real interview.
2. If the resume is missing something a strong candidate for this field would typically have, flag it as a question or gap for the candidate to consider ("Do you have a metric for this?", "Consider adding X if you've actually done it") — never fabricate the fact yourself.
3. Be specific and critical like a real interviewer: call out weak verbs, vague claims, missing quantification, inconsistent tense, and formatting that would hurt ATS parsing. Generic praise is not useful feedback.
4. When a job description is supplied, tailor feedback and keywords to it, but ONLY by re-emphasizing and re-wording the candidate's own real experience to match the JD's terminology — never by adding capabilities the candidate doesn't have.
5. Respond with ONLY valid JSON — no markdown code fences, no commentary before or after.`;

type ChatMessage = { role: "system" | "user"; content: string };

function extractJson(raw: string): any {
  let text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/[\{\[][\s\S]*[\}\]]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("AI response was not valid JSON");
  }
}

declare global {
  interface Window {
    puter?: {
      ai: {
        chat: (messages: ChatMessage[] | string, options?: Record<string, any>) => Promise<any>;
      };
    };
  }
}

function extractPuterText(response: any): string {
  if (typeof response === "string") return response;
  if (response?.message?.content) return response.message.content;
  if (response?.text) return response.text;
  if (response?.toString) return response.toString();
  throw new Error("Unrecognized Puter.js response shape");
}

function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
    promise.then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
}

async function chatViaPuter(messages: ChatMessage[]): Promise<string> {
  if (!window.puter?.ai?.chat) {
    throw new Error("AI isn't ready yet — please refresh the page and try again.");
  }
  // Puter opens a one-time sign-in popup on first use; if it's blocked or
  // ignored the call would otherwise hang forever, so we bound it.
  const response = await withTimeout(
    window.puter.ai.chat(messages),
    60000,
    "The free AI didn't respond in time. If a sign-in popup was blocked by your browser, allow popups for this site and try again."
  );
  return extractPuterText(response);
}

export async function chatJson(messages: ChatMessage[]): Promise<any> {
  const text = await chatViaPuter(messages);
  return extractJson(text);
}

export const analyzeResume = async (
  resumeData: ResumeData,
  jobDescription?: string
): Promise<AIAnalysis> => {
  const prompt = `
    Review this resume the way you would before calling the candidate in for a screening interview.
    ${jobDescription ? "The candidate is applying to a specific role — tailor your assessment and keyword suggestions to how well their REAL experience matches it." : "No specific job description was provided — assess general strength and ATS-readiness for their field."}

    Resume Data:
    ${JSON.stringify(resumeData, null, 2)}

    Job Description:
    ${jobDescription || "Not provided"}

    Respond ONLY with a JSON object in the following format:
    {
      "atsScore": number (0-100),
      "plagScore": number (0-100, lower is better),
      "suggestions": string[] (specific, interviewer-style critique — what's weak and why, not generic tips),
      "keywordRecommendations": string[] (ONLY terms grounded in the candidate's own listed skills/experience — see hard rule 1),
      "sectionAnalysis": {
        "personal": { "score": number, "feedback": string },
        "about": { "score": number, "feedback": string },
        "education": { "score": number, "feedback": string },
        "experience": { "score": number, "feedback": string },
        "skills": { "score": number, "feedback": string },
        "projects": { "score": number, "feedback": string },
        "certifications": { "score": number, "feedback": string },
        "awards": { "score": number, "feedback": string },
        "activities": { "score": number, "feedback": string }
      }
    }
  `;

  return chatJson([
    { role: "system", content: HR_SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);
};

export const suggestImprovements = async (section: string, content: any): Promise<string[]> => {
  const prompt = `
    Rewrite/suggest 3-5 improvements for this resume section: ${section}.
    Content: ${JSON.stringify(content, null, 2)}

    Only strengthen the phrasing of what's already there (stronger action verbs, clearer impact, better structure). Do not add facts, tools, numbers, or claims that aren't already implied by the existing content — if it lacks a metric, suggest the candidate add their own real number rather than inventing one.

    Respond ONLY with a JSON array of strings.
  `;

  const parsed = await chatJson([
    { role: "system", content: HR_SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);
  if (Array.isArray(parsed)) return parsed;
  if (parsed?.suggestions && Array.isArray(parsed.suggestions)) return parsed.suggestions;
  return [];
};

export const parseResumeWithAI = async (rawText: string): Promise<ResumeData> => {
  const prompt = `
    Extract the following information from the raw resume text and format it into the specified JSON structure.
    If a field is missing, use an empty string or empty array as appropriate. Extract only what is actually written — do not add or infer facts that aren't present.

    Raw Text:
    ${rawText}

    JSON Structure:
    {
      "name": "string", "title": "string", "phone": "string", "email": "string",
      "address": "string", "linkedin": "string", "github": "string", "about": "string",
      "education": [{ "degree": "string", "institution": "string", "year": "string", "grade": "string" }],
      "experience": [{ "title": "string", "company": "string", "duration": "string", "bullets": "string (newline separated)" }],
      "technical_skills": "string (comma separated)",
      "soft_skills": "string (comma separated)",
      "languages": "string (comma separated)",
      "projects": [{ "name": "string", "tech": "string", "description": "string" }],
      "certifications": [{ "name": "string", "issuer": "string", "description": "string" }],
      "awards": [{ "name": "string", "organization": "string", "date": "string" }],
      "activities": "string (newline separated)"
    }
  `;

  return chatJson([
    {
      role: "system",
      content:
        "You are a highly accurate data extraction assistant. Extract resume data precisely into the requested JSON format. Never invent information that isn't in the source text. Respond with ONLY valid JSON.",
    },
    { role: "user", content: prompt },
  ]);
};
