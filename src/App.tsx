import { useMemo, useState } from "react";
import { GeminiCoach } from "./components/GeminiCoach";
import { KeywordAnalyzer } from "./components/KeywordAnalyzer";
import { OpportunityCard } from "./components/OpportunityCard";
import { ProfileForm } from "./components/ProfileForm";
import { Tracker } from "./components/Tracker";
import { SAMPLE_OPPORTUNITIES } from "./data/opportunities";
import { rankOpportunities } from "./lib/matching";
import { useLocalStorage } from "./lib/storage";
import type {
  ApplicationStatus,
  OpportunityType,
  StudentProfile,
} from "./lib/types";

const DEFAULT_PROFILE: StudentProfile = {
  name: "",
  year: 3,
  skills: ["Python", "React", "TypeScript", "Git"],
  interests: ["Artificial Intelligence", "Web Development"],
  preferredRoles: ["AI Engineering", "Web Development"],
};

type TypeFilter = OpportunityType | "All";

export default function App() {
  const [profile, setProfile] = useLocalStorage<StudentProfile>(
    "skillmatch-profile",
    DEFAULT_PROFILE,
  );
  const [statuses, setStatuses] = useLocalStorage<Record<string, ApplicationStatus>>(
    "skillmatch-statuses",
    {},
  );
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [search, setSearch] = useState("");
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const ranked = useMemo(
    () => rankOpportunities(profile, SAMPLE_OPPORTUNITIES),
    [profile],
  );

  const visible = ranked.filter(({ opportunity, match }) => {
    if (typeFilter !== "All" && opportunity.type !== typeFilter) return false;
    if (eligibleOnly && !match.eligible) return false;
    const query = search.trim().toLowerCase();
    if (query) {
      const haystack =
        `${opportunity.title} ${opportunity.organisation} ${opportunity.role} ` +
        opportunity.requiredSkills.join(" ");
      if (!haystack.toLowerCase().includes(query)) return false;
    }
    return true;
  });

  const bestMatch = ranked[0];

  const handleStatusChange = (id: string, status: ApplicationStatus | undefined) => {
    setStatuses((previous) => {
      const next = { ...previous };
      if (status === undefined) {
        delete next[id];
      } else {
        next[id] = status;
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-100">
            For students, by a student
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            SkillMatch AI
          </h1>
          <p className="mt-2 max-w-2xl text-slate-300">
            Internship Match &amp; Resume Keyword Analyzer. See which internships,
            hackathons and competitions actually fit your skills — with an
            explainable score, not a black box — then check your resume against
            any job description.
          </p>
          {bestMatch && profile.skills.length > 0 && (
            <p className="mt-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium ring-1 ring-white/20">
              Your best match right now: {bestMatch.opportunity.title} (
              {bestMatch.match.score}/100)
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <ProfileForm profile={profile} onChange={setProfile} />

        <section aria-labelledby="opportunities-heading">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 id="opportunities-heading" className="text-lg font-bold text-slate-900">
              2. Opportunities ranked for you
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Listings below are <strong>sample data</strong> for demonstration —
              organisation names, stipends and deadlines are illustrative. Scores
              use required skills (60), bonus skills (10), role fit (20) and year
              eligibility (10).
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
                {(["All", "Internship", "Hackathon", "Competition"] as TypeFilter[]).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={typeFilter === type}
                      onClick={() => setTypeFilter(type)}
                      className={
                        typeFilter === type
                          ? "rounded-full bg-slate-900 px-4 py-1.5 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                          : "rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm text-slate-700 hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      }
                    >
                      {type === "All" ? "All" : `${type}s`}
                    </button>
                  ),
                )}
              </div>

              <div className="min-w-48 flex-1">
                <label htmlFor="opportunity-search" className="sr-only">
                  Search opportunities
                </label>
                <input
                  id="opportunity-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, role or skill…"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={eligibleOnly}
                  onChange={(e) => setEligibleOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                Eligible for my year only
              </label>
            </div>
          </div>

          {profile.skills.length === 0 && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-100">
              Add at least one skill to your profile above to get meaningful match
              scores.
            </p>
          )}

          {visible.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white p-6 text-center text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
              No opportunities match your current filters. Try clearing the search
              or choosing a different type.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {visible.map(({ opportunity, match }) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  match={match}
                  status={statuses[opportunity.id]}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </section>

        <KeywordAnalyzer />

        <GeminiCoach />

        <Tracker
          opportunities={SAMPLE_OPPORTUNITIES}
          statuses={statuses}
          onStatusChange={handleStatusChange}
        />

        <footer className="pb-6 pt-2 text-center text-sm text-slate-500">
          SkillMatch AI · Sample listings are illustrative · Your data never leaves
          this browser
        </footer>
      </main>
    </div>
  );
}
