import { useState } from "react";
import type { ApplicationStatus, Opportunity } from "../lib/types";

interface TrackerProps {
  opportunities: Opportunity[];
  statuses: Record<string, ApplicationStatus>;
  onStatusChange: (id: string, status: ApplicationStatus | undefined) => void;
}

const COLUMNS: Array<{ key: ApplicationStatus; label: string }> = [
  { key: "saved", label: "Saved" },
  { key: "applied", label: "Applied" },
  { key: "interview", label: "Interview" },
  { key: "rejected", label: "Rejected" },
];

export function Tracker({ opportunities, statuses, onStatusChange }: TrackerProps) {
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");
  const tracked = opportunities.filter((o) => statuses[o.id]);
  const visible = tracked.filter((o) => filter === "all" || statuses[o.id] === filter);

  return (
    <section
      aria-labelledby="tracker-heading"
      className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
    >
      <h2 id="tracker-heading" className="text-lg font-bold text-slate-900">
        4. Application tracker
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Track every opportunity from saved to interview. Saved in this browser
        (localStorage), so it is still here when you come back.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {COLUMNS.map((column) => {
          const count = tracked.filter((o) => statuses[o.id] === column.key).length;
          const active = filter === column.key;
          return (
            <button
              key={column.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(active ? "all" : column.key)}
              className={
                active
                  ? "rounded-xl bg-brand-600 p-3 text-left text-white shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  : "rounded-xl bg-slate-50 p-3 text-left ring-1 ring-slate-200 transition hover:ring-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              }
            >
              <div className="text-2xl font-extrabold leading-none">{count}</div>
              <div className="mt-1 text-sm font-medium">{column.label}</div>
            </button>
          );
        })}
      </div>

      {tracked.length === 0 ? (
        <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          Nothing tracked yet. Use the “Track” dropdown on any opportunity above
          to save it here.
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          No opportunities with this status yet.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {visible.map((opportunity) => (
            <li key={opportunity.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{opportunity.title}</p>
                <p className="text-sm text-slate-600">
                  {opportunity.organisation} · {opportunity.type} · Deadline{" "}
                  {opportunity.deadline}
                </p>
              </div>
              <label htmlFor={`tracker-status-${opportunity.id}`} className="sr-only">
                Status for {opportunity.title}
              </label>
              <select
                id={`tracker-status-${opportunity.id}`}
                value={statuses[opportunity.id]}
                onChange={(e) =>
                  onStatusChange(opportunity.id, e.target.value as ApplicationStatus)
                }
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                {COLUMNS.map((column) => (
                  <option key={column.key} value={column.key}>
                    {column.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onStatusChange(opportunity.id, undefined)}
                aria-label={`Stop tracking ${opportunity.title}`}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
