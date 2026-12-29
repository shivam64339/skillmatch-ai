import { describe, expect, it } from "vitest";
import { normalizeSkill, rankOpportunities, scoreOpportunity } from "./matching";
import type { Opportunity, StudentProfile } from "./types";

const profile: StudentProfile = {
  name: "Test Student",
  year: 3,
  skills: ["Python", "React", "TypeScript", "Git"],
  interests: ["Artificial Intelligence"],
  preferredRoles: ["AI Engineering", "Web Development"],
};

const aiInternship: Opportunity = {
  id: "sample-ai",
  title: "AI Engineering Intern (Sample)",
  organisation: "Sample Labs",
  type: "Internship",
  role: "AI Engineering",
  mode: "Remote",
  location: "Remote",
  reward: "Sample stipend",
  eligibleYears: [2, 3, 4],
  requiredSkills: ["Python", "Machine Learning", "Git"],
  niceToHaveSkills: ["React"],
  description: "Sample listing",
  deadline: "2027-01-31",
};

describe("normalizeSkill", () => {
  it("maps aliases to a canonical skill", () => {
    expect(normalizeSkill("React.js")).toBe("react");
    expect(normalizeSkill(" DSA ")).toBe("data structures & algorithms");
    expect(normalizeSkill("Node")).toBe("node.js");
  });
});

describe("scoreOpportunity", () => {
  it("scores a strong, eligible match highly and explains it", () => {
    const result = scoreOpportunity(profile, aiInternship);
    // 2/3 required (40) + 1/1 nice-to-have (10) + preferred role (20) + eligible (10) = 80
    expect(result.score).toBe(80);
    expect(result.eligible).toBe(true);
    expect(result.matchedSkills).toEqual(["Python", "Git"]);
    expect(result.missingSkills).toEqual(["Machine Learning"]);
    expect(result.reasons.join(" ")).toContain("Learn next: Machine Learning");
  });

  it("gives no eligibility points to an ineligible year", () => {
    const finalYearOnly = { ...aiInternship, eligibleYears: [4] };
    const result = scoreOpportunity(profile, finalYearOnly);
    expect(result.eligible).toBe(false);
    expect(result.score).toBe(70);
  });

  it("rewards a perfect match with 100", () => {
    const perfect: Opportunity = {
      ...aiInternship,
      requiredSkills: ["Python", "React"],
      niceToHaveSkills: ["Git"],
    };
    expect(scoreOpportunity(profile, perfect).score).toBe(100);
  });

  it("handles an opportunity with no listed skills", () => {
    const open: Opportunity = { ...aiInternship, requiredSkills: [], niceToHaveSkills: [] };
    const result = scoreOpportunity(profile, open);
    expect(result.score).toBe(100);
    expect(result.missingSkills).toEqual([]);
  });
});

describe("rankOpportunities", () => {
  it("sorts opportunities by descending match score", () => {
    const weak: Opportunity = {
      ...aiInternship,
      id: "sample-weak",
      role: "Data Analysis",
      requiredSkills: ["SQL", "Pandas"],
      niceToHaveSkills: [],
    };
    const ranked = rankOpportunities(profile, [weak, aiInternship]);
    expect(ranked[0].opportunity.id).toBe("sample-ai");
    expect(ranked[0].match.score).toBeGreaterThan(ranked[1].match.score);
  });
});
