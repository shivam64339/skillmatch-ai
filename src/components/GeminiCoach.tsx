import { useState } from "react";
import { coachWithGemini, type GeminiLang } from "../lib/gemini";

const GEMINI_KEY = "skillmatch-gemini-api-key";

export function GeminiCoach() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(GEMINI_KEY) ?? "");
  const [lang, setLang] = useState<GeminiLang>("hi");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const input =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";
  const label = "mb-1 block text-sm font-semibold text-slate-800";

  async function askGemini() {
    setLoading(true);
    setError("");
    setAnswer("");
    try {
      localStorage.setItem(GEMINI_KEY, apiKey.trim());
      const result = await coachWithGemini(apiKey, jobDescription, resumeText, lang);
      setAnswer(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gemini request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="gemini-coach-heading">
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="gemini-coach-heading" className="text-lg font-bold text-slate-900">
          ✨ Gemini Career Coach
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Paste a job description and your resume text. The{" "}
          <strong>Google Gemini API</strong> explains where you already fit, which
          skills you are missing, and what to improve honestly before applying —
          in simple Hindi or English. It never invents experience for you.
        </p>

        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="gemini-key" className={label}>
              Your Gemini API key
            </label>
            <input
              id="gemini-key"
              type="password"
              autoComplete="off"
              placeholder="AIza…"
              className={input}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="mt-1 text-sm text-slate-600">
              Your key stays only in your browser and goes directly to the Google
              Gemini API. Get a free key at{" "}
              <a
                className="underline"
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
              >
                aistudio.google.com/apikey
              </a>
              .
            </p>
          </div>

          <div>
            <label htmlFor="gemini-lang" className={label}>
              Answer language
            </label>
            <select
              id="gemini-lang"
              className={input}
              value={lang}
              onChange={(e) => setLang(e.target.value as GeminiLang)}
            >
              <option value="hi">Hindi (हिंदी)</option>
              <option value="en">English</option>
            </select>
          </div>

          <div>
            <label htmlFor="gemini-jd" className={label}>
              Job / internship description
            </label>
            <textarea
              id="gemini-jd"
              rows={5}
              className={input}
              placeholder="Paste the job description here…"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="gemini-resume" className={label}>
              Your resume text
            </label>
            <textarea
              id="gemini-resume"
              rows={5}
              className={input}
              placeholder="Paste your resume text here…"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={askGemini}
            className="min-h-[48px] rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-60"
          >
            {loading ? "Gemini is thinking…" : "✨ Ask Gemini Career Coach"}
          </button>

          {error && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {answer && (
            <div aria-live="polite" className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-bold text-slate-900">Gemini Career Coach says</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">{answer}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
