import { describe, expect, it } from "vitest";
import { buildCareerCoachPrompt, parseGeminiResponse, coachWithGemini, GEMINI_ENDPOINT } from "./gemini";

describe("gemini career coach", () => {
  it("builds a Hindi prompt that forbids inventing experience", () => {
    const p = buildCareerCoachPrompt("React intern needed", "I know Python.", "hi");
    expect(p).toContain("simple Hindi");
    expect(p).toContain("Never invent experience");
    expect(p).toContain("React intern needed");
  });
  it("parses a Gemini generateContent response", () => {
    const data = { candidates: [{ content: { parts: [{ text: "Fit: " }, { text: "Python." }] } }] };
    expect(parseGeminiResponse(data)).toBe("Fit: Python.");
  });
  it("calls the Gemini API endpoint with the user's key in the header", async () => {
    let seenUrl = "";
    let seenInit: RequestInit | undefined;
    const fakeFetch = async (url: string, init: RequestInit) => {
      seenUrl = url;
      seenInit = init;
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: "Coach jawab." }] } }] }),
      };
    };
    const answer = await coachWithGemini("test-key", "JD", "Resume", "hi", fakeFetch);
    expect(answer).toBe("Coach jawab.");
    expect(seenUrl).toBe(GEMINI_ENDPOINT);
    expect(seenUrl).toContain("generativelanguage.googleapis.com");
    expect((seenInit?.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-key");
  });
  it("rejects an empty API key without calling the API", async () => {
    await expect(coachWithGemini("  ", "JD", "Resume", "en")).rejects.toThrow("API key");
  });
});
