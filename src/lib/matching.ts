import type { MatchResult, Opportunity, StudentProfile } from "./types";

/**
 * Explainable matching engine.
 *
 * Score (0-100) is a weighted sum of four transparent components:
 *   - Required-skill coverage .... 60 points
 *   - Nice-to-have skill coverage  10 points
 *   - Role / interest alignment .. 20 points
 *   - Year eligibility ........... 10 points
 *
 * Every point is explained in `reasons`, so a student can see exactly why an
 * opportunity scored the way it did and what to learn next. No black box.
 */

const ALIASES: Record<string, string> = {
  reactjs: "react",
  "react.js": "react",
  nodejs: "node.js",
  node: "node.js",
  nextjs: "next.js",
  "next js": "next.js",
  ts: "typescript",
  js: "javascript",
  dsa: "data structures & algorithms",
  "data structures and algorithms": "data structures & algorithms",
  "data structures": "data structures & algorithms",
  ml: "machine learning",
  ai: "artificial intelligence",
  "tailwind": "tailwind css",
  "tailwindcss": "tailwind css",
  "rest api": "rest apis",
  "restful apis": "rest apis",
  postgres: "postgresql",
  "ms office": "microsoft office",
  "powerpoint": "microsoft powerpoint",
  "excel": "microsoft excel",
};

export function normalizeSkill(skill: string): string {
  const key = skill.trim().toLowerCase().replace(/\s+/g, " ");
  return ALIASES[key] ?? key;
}

function normalizedSet(skills: string[]): Set<string> {
  return new Set(skills.map(normalizeSkill));
}

export function scoreOpportunity(
  profile: StudentProfile,
  opportunity: Opportunity,
): MatchResult {
  const profileSkills = normalizedSet(profile.skills);
  const reasons: string[] = [];

  const matchedSkills = opportunity.requiredSkills.filter((s) =>
    profileSkills.has(normalizeSkill(s)),
  );
  const missingSkills = opportunity.requiredSkills.filter(
    (s) => !profileSkills.has(normalizeSkill(s)),
  );

  // 1) Required-skill coverage: 60 points.
  const requiredRatio =
    opportunity.requiredSkills.length === 0
      ? 1
      : matchedSkills.length / opportunity.requiredSkills.length;
  let score = requiredRatio * 60;
  reasons.push(
    `Skills: you match ${matchedSkills.length} of ${opportunity.requiredSkills.length} required skills (+${Math.round(requiredRatio * 60)}/60).`,
  );

  // 2) Nice-to-have coverage: 10 points.
  const niceMatched = opportunity.niceToHaveSkills.filter((s) =>
    profileSkills.has(normalizeSkill(s)),
  );
  const niceRatio =
    opportunity.niceToHaveSkills.length === 0
      ? 1
      : niceMatched.length / opportunity.niceToHaveSkills.length;
  score += niceRatio * 10;
  if (opportunity.niceToHaveSkills.length > 0) {
    reasons.push(
      `Bonus skills: ${niceMatched.length} of ${opportunity.niceToHaveSkills.length} nice-to-have skills matched (+${Math.round(niceRatio * 10)}/10).`,
    );
  }

  // 3) Role / interest alignment: 20 points.
  const roleKey = opportunity.role.trim().toLowerCase();
  const preferred = profile.preferredRoles.map((r) => r.trim().toLowerCase());
  const interests = profile.interests.map((i) => i.trim().toLowerCase());
  if (preferred.includes(roleKey)) {
    score += 20;
    reasons.push(`Role fit: "${opportunity.role}" is one of your preferred roles (+20/20).`);
  } else if (interests.some((i) => roleKey.includes(i) || i.includes(roleKey))) {
    score += 12;
    reasons.push(`Role fit: "${opportunity.role}" aligns with your interests (+12/20).`);
  } else {
    reasons.push(`Role fit: "${opportunity.role}" is outside your preferred roles (+0/20).`);
  }

  // 4) Year eligibility: 10 points.
  const eligible = opportunity.eligibleYears.includes(profile.year);
  if (eligible) {
    score += 10;
    reasons.push(`Eligibility: open to year ${profile.year} students (+10/10).`);
  } else {
    reasons.push(
      `Eligibility: open to year ${opportunity.eligibleYears.join(", ")} students, not year ${profile.year} (+0/10).`,
    );
  }

  if (missingSkills.length > 0) {
    reasons.push(`Learn next: ${missingSkills.join(", ")} would raise this score.`);
  }

  return {
    score: Math.round(Math.min(100, Math.max(0, score))),
    matchedSkills,
    missingSkills,
    reasons,
    eligible,
  };
}

export function rankOpportunities(
  profile: StudentProfile,
  opportunities: Opportunity[],
): Array<{ opportunity: Opportunity; match: MatchResult }> {
  return opportunities
    .map((opportunity) => ({ opportunity, match: scoreOpportunity(profile, opportunity) }))
    .sort((a, b) => b.match.score - a.match.score);
}
