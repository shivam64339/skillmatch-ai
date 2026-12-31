// Genuine Google Gemini API integration for SkillMatch AI.
//
// "Gemini Career Coach": a student pastes a job/internship description and
// their resume text, and the Gemini API explains — in simple Hindi or
// English — where they already fit, which skills are missing, and what to
// improve honestly before applying. It is explicitly instructed never to
// invent experience, skills or achievements for the student.
//
// Bring-your-own-key by design: the student's own Gemini API key is entered
// in the browser, kept only in localStorage on their device, and sent only
// to Google's Gemini API endpoint. No key is bundled with the app, and the
// rest of SkillMatch AI works fully without one.

export const GEMINI_MODEL = "gemini-2.5-flash";
export const GEMINI_ENDPOINT =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export type GeminiLang = "hi" | "en";

export function buildCareerCoachPrompt(
  jobDescription: string,
  resumeText: string,
  lang: GeminiLang,
): string {
  const languageLine =
    lang === "hi"
      ? "Answer in simple Hindi (Devanagari script), the way a senior would guide a junior."
      : "Answer in simple, clear English.";
  return [
    "You are the SkillMatch AI Gemini Career Coach, helping an Indian college student apply honestly for internships and hackathons.",
    languageLine,
    "Use short sections: 1) Where you already fit, 2) Skills you are missing, 3) Honest improvements to make before applying, 4) One project idea to close the biggest gap.",
    "Base everything only on the job description and resume text below. Never invent experience, skills, projects, scores or achievements the student does not have, and never suggest lying on a resume. If something is unclear, say so.",
    "",
    "Job / internship description:",
    jobDescription.trim(),
    "",
    "Student's resume text:",
    resumeText.trim(),
  ].join("\n");
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
}

export function parseGeminiResponse(data: unknown): string {
  const res = data as GeminiResponse;
  if (res?.error?.message) throw new Error(res.error.message);
  const text = res?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("Gemini returned an empty answer. Please try again.");
  return text;
}

type FetchFn = (url: string, init: RequestInit) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

export async function coachWithGemini(
  apiKey: string,
  jobDescription: string,
  resumeText: string,
  lang: GeminiLang,
  fetchFn: FetchFn = fetch as unknown as FetchFn,
): Promise<string> {
  const key = apiKey.trim();
  if (!key) throw new Error("Please enter your Gemini API key first.");
  if (!jobDescription.trim()) throw new Error("Please paste the job description first.");
  if (!resumeText.trim()) throw new Error("Please paste your resume text first.");

  const response = await fetchFn(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      contents: [
        { parts: [{ text: buildCareerCoachPrompt(jobDescription, resumeText, lang) }] },
      ],
      generationConfig: { temperature: 0.3, maxOutputTokens: 1536 },
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data as GeminiResponse | null)?.error?.message;
    throw new Error(
      message ??
        `Gemini API request failed (HTTP ${response.status}). Check your API key and internet connection.`,
    );
  }
  return parseGeminiResponse(data);
}
