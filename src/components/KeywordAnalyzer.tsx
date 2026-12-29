import { useState } from "react";
import { analyzeResume } from "../lib/keywords";
import type { KeywordAnalysis } from "../lib/types";

const SAMPLE_JD =
  "We are hiring a Frontend Development Intern with strong React, TypeScript, " +
  "Tailwind CSS and Git skills. Experience with Next.js, REST APIs and responsive " +
  "design is a plus. You will collaborate with product and design teams.";

const SAMPLE_RESUME =
  "B.Tech CSE student skilled in React, JavaScript, HTML, CSS and Git. " +
  "Built web projects and organised hackathons. Interested in web development.";

export function KeywordAnalyzer() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState<KeywordAnalysis | null>(null);

  const runAnalysis = () => setResult(analyzeResume(jobDescription, resumeText));

  return (
    <section
      aria-labelledby="analyzer-heading"
      className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
    >
      <h2 id="analyzer-heading" className="text-lg font-bold text-slate-900">
        3. Resume keyword analyzer
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Paste a job description and your resume text. SkillMatch AI checks which
        skill keywords from the description appear in your resume — the same idea
        applicant tracking systems (ATS) use, but fully explained.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="jd-text" className="mb-1 block text-sm font-semibold text-slate-800">
            Job description
          </label>
          <textarea
            id="jd-text"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            placeholder="Paste the full job / internship description here…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div>
          <label htmlFor="resume-text" className="mb-1 block text-sm font-semibold text-slate-800">
            Your resume text
          </label>
          <textarea
            id="resume-text"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            placeholder="Paste your resume text here…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={runAnalysis}
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Analyze keywords
        </button>
        <button
          type="button"
          onClick={() => {
            setJobDescription(SAMPLE_JD);
            setResumeText(SAMPLE_RESUME);
            setResult(analyzeResume(SAMPLE_JD, SAMPLE_RESUME));
          }}
          className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Try with sample text
        </button>
      </div>

      {result === null ? (
        <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          No analysis yet. Paste both texts and choose “Analyze keywords”, or try
          the sample to see how it works.
        </p>
      ) : (
        <div className="mt-5 rounded-xl bg-slate-50 p-4" aria-live="polite">
          <div className="flex items-center gap-4">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-xl font-extrabold text-brand-700 ring-4 ring-brand-100"
              aria-label={`Keyword coverage ${result.coverage} percent`}
            >
              {result.coverage}%
            </div>
            <div>
              <p className="font-bold text-slate-900">Keyword coverage</p>
              <p className="text-sm text-slate-600">
                {result.matchedKeywords.length} of{" "}
                {result.matchedKeywords.length + result.missingKeywords.length} job-description
                keywords found in your resume.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-emerald-700">Matched keywords</h3>
              {result.matchedKeywords.length === 0 ? (
                <p className="mt-1 text-sm text-slate-600">None yet.</p>
              ) : (
                <p className="mt-1">
                  {result.matchedKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="mb-1.5 mr-1.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-100"
                    >
                      {keyword}
                    </span>
                  ))}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-700">Missing keywords</h3>
              {result.missingKeywords.length === 0 ? (
                <p className="mt-1 text-sm text-slate-600">None — full coverage.</p>
              ) : (
                <p className="mt-1">
                  {result.missingKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="mb-1.5 mr-1.5 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-100"
                    >
                      {keyword}
                    </span>
                  ))}
                </p>
              )}
            </div>
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-800">Suggestions</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {result.suggestions.map((suggestion) => (
              <li key={suggestion}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
