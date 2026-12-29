import { describe, expect, it } from "vitest";
import { analyzeResume, extractKeywords, textContainsKeyword } from "./keywords";

describe("textContainsKeyword", () => {
  it("matches whole phrases case-insensitively", () => {
    expect(textContainsKeyword("Built apps with react and TypeScript.", "React")).toBe(true);
    expect(textContainsKeyword("Experience with Node.js APIs", "Node.js")).toBe(true);
  });

  it("does not match a keyword inside another word", () => {
    expect(textContainsKeyword("I love reactive programming", "React")).toBe(false);
    expect(textContainsKeyword("JavaScript developer", "Java")).toBe(false);
  });
});

describe("extractKeywords", () => {
  it("finds dictionary keywords in a job description", () => {
    const jd =
      "We need a frontend intern with React, TypeScript, Tailwind CSS and Git experience.";
    expect(extractKeywords(jd)).toEqual(
      expect.arrayContaining(["React", "TypeScript", "Tailwind CSS", "Git"]),
    );
  });
});

describe("analyzeResume", () => {
  it("computes coverage and lists matched and missing keywords", () => {
    const jd = "Python, Machine Learning, SQL and Git required.";
    const resume = "Python developer who uses Git daily.";
    const result = analyzeResume(jd, resume);
    expect(result.coverage).toBe(50);
    expect(result.matchedKeywords).toEqual(expect.arrayContaining(["Python", "Git"]));
    expect(result.missingKeywords).toEqual(
      expect.arrayContaining(["Machine Learning", "SQL"]),
    );
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it("returns 0 coverage with guidance when the JD has no known keywords", () => {
    const result = analyzeResume("Join our team and grow with us.", "Any resume text");
    expect(result.coverage).toBe(0);
    expect(result.suggestions[0]).toContain("No recognised skill keywords");
  });

  it("reports full coverage when the resume covers every keyword", () => {
    const jd = "React and TypeScript";
    const resume = "React, TypeScript, Next.js";
    expect(analyzeResume(jd, resume).coverage).toBe(100);
  });
});
