import type { ApplicationStatus, MatchResult, Opportunity } from "../lib/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
  match: MatchResult;
  status: ApplicationStatus | undefined;
  onStatusChange: (id: string, status: ApplicationStatus | undefined) => void;
}

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interview",
  rejected: "Rejected",
};

function scoreClasses(score: number): string {
  if (score >= 75) return "bg-emerald-100 text-emerald-800 ring-emerald-200";
  if (score >= 50) return "bg-amber-100 text-amber-800 ring-amber-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

export function OpportunityCard({
  opportunity,
  match,
  status,
  onStatusChange,
}: OpportunityCardProps) {
  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold leading-snug text-slate-900">{opportunity.title}</h3>
          <p className="mt-0.5 text-sm text-slate-600">{opportunity.organisation}</p>
        </div>
        <div
          className={`shrink-0 rounded-xl px-3 py-2 text-center ring-1 ${scoreClasses(match.score)}`}
          aria-label={`Match score ${match.score} out of 100`}
        >
          <div className="text-lg font-extrabold leading-none">{match.score}</div>
          <div className="text-[11px] font-medium uppercase tracking-wide">match</div>
        </div>
      </div>

      <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
        <span>{opportunity.type}</span>
        <span>{opportunity.role}</span>
        <span>
          {opportunity.mode} · {opportunity.location}
        </span>
        <span>{opportunity.reward}</span>
        <span>Deadline: {opportunity.deadline}</span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 uppercase tracking-wide">
          Sample data
        </span>
        {!match.eligible && (
          <span className="rounded bg-red-100 px-1.5 py-0.5 font-semibold text-red-700">
            Not eligible for your year
          </span>
        )}
      </p>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">{opportunity.description}</p>

      <div className="mt-3 space-y-2 text-sm">
        {match.matchedSkills.length > 0 && (
          <p>
            <span className="font-semibold text-emerald-700">You have: </span>
            {match.matchedSkills.map((skill) => (
              <span
                key={skill}
                className="mr-1.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-100"
              >
                {skill}
              </span>
            ))}
          </p>
        )}
        {match.missingSkills.length > 0 && (
          <p>
            <span className="font-semibold text-amber-700">Missing: </span>
            {match.missingSkills.map((skill) => (
              <span
                key={skill}
                className="mr-1.5 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-100"
              >
                {skill}
              </span>
            ))}
          </p>
        )}
      </div>

      <details className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        <summary className="cursor-pointer font-semibold text-slate-800">
          Why this score?
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {match.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </details>

      <div className="mt-4 flex items-center gap-2 pt-1">
        <label
          htmlFor={`status-${opportunity.id}`}
          className="text-sm font-semibold text-slate-800"
        >
          Track:
        </label>
        <select
          id={`status-${opportunity.id}`}
          value={status ?? ""}
          onChange={(e) =>
            onStatusChange(
              opportunity.id,
              e.target.value === "" ? undefined : (e.target.value as ApplicationStatus),
            )
          }
          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="">Not tracked</option>
          {(Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((key) => (
            <option key={key} value={key}>
              {STATUS_LABELS[key]}
            </option>
          ))}
        </select>
        {status && (
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">
            {STATUS_LABELS[status]}
          </span>
        )}
      </div>
    </article>
  );
}
