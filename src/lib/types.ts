export type OpportunityType = "Internship" | "Hackathon" | "Competition";

export type ApplicationStatus = "saved" | "applied" | "interview" | "rejected";

export interface StudentProfile {
  name: string;
  /** Year of study, 1-4. */
  year: number;
  skills: string[];
  interests: string[];
  preferredRoles: string[];
}

export interface Opportunity {
  id: string;
  title: string;
  organisation: string;
  type: OpportunityType;
  /** Role family, e.g. "AI Engineering", "Web Development". */
  role: string;
  mode: "Remote" | "On-site" | "Hybrid";
  location: string;
  /** Illustrative stipend/prize text for sample listings. */
  reward: string;
  /** Years of study eligible, e.g. [2, 3, 4]. */
  eligibleYears: number[];
  requiredSkills: string[];
  niceToHaveSkills: string[];
  description: string;
  /** Illustrative deadline for sample listings (ISO date). */
  deadline: string;
}

export interface MatchResult {
  /** 0-100 explainable match score. */
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  /** Human-readable reasons behind the score. */
  reasons: string[];
  eligible: boolean;
}

export interface KeywordAnalysis {
  /** Percentage of job-description keywords found in the resume, 0-100. */
  coverage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
}
