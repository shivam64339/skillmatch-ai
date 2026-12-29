import type { KeywordAnalysis } from "./types";
import { normalizeSkill } from "./matching";

/**
 * Resume keyword analyzer.
 *
 * Approach: scan the job description for keywords from a curated dictionary
 * of technical and professional skills (including multi-word phrases such as
 * "data structures & algorithms"), then check which of those keywords appear
 * in the resume text. Coverage = matched / total JD keywords.
 *
 * This mirrors how applicant tracking systems (ATS) do keyword matching,
 * while staying fully explainable: the student sees every matched and
 * missing keyword instead of an opaque score.
 */

export const KEYWORD_DICTIONARY: string[] = [
  // Languages & core CS
  "Python", "Java", "JavaScript", "TypeScript", "C++", "C", "SQL",
  "Data Structures & Algorithms", "Object-Oriented Programming",
  "Problem Solving", "Operating Systems", "DBMS", "Computer Networks",
  // Web development
  "React", "Next.js", "Node.js", "Express", "HTML", "CSS", "Tailwind CSS",
  "REST APIs", "Supabase", "Firebase", "MongoDB", "PostgreSQL", "MySQL",
  "Git", "GitHub", "Responsive Design",
  // AI / data
  "Artificial Intelligence", "Machine Learning", "Deep Learning",
  "Natural Language Processing", "Computer Vision", "Data Analysis",
  "Pandas", "NumPy", "TensorFlow", "PyTorch", "Scikit-learn",
  "Prompt Engineering", "Generative AI", "AI Tools",
  // Product & professional
  "Product Management", "Product Strategy", "User Research", "Roadmapping",
  "Wireframing", "Figma", "Canva", "Microsoft Office", "Microsoft Excel",
  "Leadership", "Team Management", "Event Management", "Communication",
  "Sponsorship Coordination", "Stakeholder Management", "Agile", "Scrum",
];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-phrase, case-insensitive search that tolerates punctuation like "Node.js". */
export function textContainsKeyword(text: string, keyword: string): boolean {
  const haystack = ` ${text.toLowerCase().replace(/\s+/g, " ")} `;
  const needle = keyword.toLowerCase().replace(/\s+/g, " ");
  const pattern = new RegExp(
    `(?<![a-z0-9])${escapeRegExp(needle)}(?![a-z0-9])`,
    "i",
  );
  if (pattern.test(haystack)) return true;
  // Also accept aliases, e.g. JD says "React.js" and resume says "React".
  const normalizedNeedle = normalizeSkill(keyword);
  if (normalizedNeedle !== needle) {
    const aliasPattern = new RegExp(
      `(?<![a-z0-9])${escapeRegExp(normalizedNeedle)}(?![a-z0-9])`,
      "i",
    );
    return aliasPattern.test(haystack);
  }
  return false;
}

export function extractKeywords(jobDescription: string): string[] {
  return KEYWORD_DICTIONARY.filter((keyword) =>
    textContainsKeyword(jobDescription, keyword),
  );
}

export function analyzeResume(
  jobDescription: string,
  resumeText: string,
): KeywordAnalysis {
  const jdKeywords = extractKeywords(jobDescription);
  const matchedKeywords = jdKeywords.filter((k) => textContainsKeyword(resumeText, k));
  const missingKeywords = jdKeywords.filter((k) => !textContainsKeyword(resumeText, k));
  const coverage =
    jdKeywords.length === 0
      ? 0
      : Math.round((matchedKeywords.length / jdKeywords.length) * 100);

  const suggestions: string[] = [];
  if (jdKeywords.length === 0) {
    suggestions.push(
      "No recognised skill keywords were found in the job description. Paste the full description, including the skills/requirements section.",
    );
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Add evidence for these missing keywords only if you genuinely have the skill: ${missingKeywords.join(", ")}.`,
    );
    suggestions.push(
      "Mirror the job description's exact wording for skills you already have (for example, write \"React\" and \"TypeScript\" explicitly in your skills section).",
    );
  }
  if (coverage >= 80 && jdKeywords.length > 0) {
    suggestions.push(
      "Strong keyword coverage. Now strengthen impact: add numbers and outcomes to your project and experience bullets.",
    );
  } else if (coverage >= 50 && jdKeywords.length > 0) {
    suggestions.push(
      "Decent coverage. Adding the missing keywords you can honestly claim, plus a tailored summary line, should lift this further.",
    );
  } else if (jdKeywords.length > 0) {
    suggestions.push(
      "Low coverage for this role. Either tailor the resume honestly toward this description or prioritise roles closer to your current skills.",
    );
  }
  suggestions.push(
    "Never add a keyword you cannot explain in an interview — recruiters and ATS both reward honest, specific evidence.",
  );

  return { coverage, matchedKeywords, missingKeywords, suggestions };
}
