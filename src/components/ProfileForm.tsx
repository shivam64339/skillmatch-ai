import { useState } from "react";
import type { StudentProfile } from "../lib/types";
import { INTEREST_OPTIONS, ROLE_OPTIONS, SKILL_CATALOGUE } from "../data/opportunities";
import { ChipSelect } from "./ChipSelect";

interface ProfileFormProps {
  profile: StudentProfile;
  onChange: (profile: StudentProfile) => void;
}

export function ProfileForm({ profile, onChange }: ProfileFormProps) {
  const [customSkill, setCustomSkill] = useState("");
  const customSkills = profile.skills.filter((s) => !SKILL_CATALOGUE.includes(s));

  const addCustomSkill = () => {
    const skill = customSkill.trim();
    if (skill && !profile.skills.includes(skill)) {
      onChange({ ...profile, skills: [...profile.skills, skill] });
    }
    setCustomSkill("");
  };

  return (
    <section aria-labelledby="profile-heading" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="profile-heading" className="text-lg font-bold text-slate-900">
        1. Your student profile
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Match scores update instantly as you edit. Your profile is stored only in
        this browser (localStorage).
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className="mb-1 block text-sm font-semibold text-slate-800">
            Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={profile.name}
            onChange={(e) => onChange({ ...profile, name: e.target.value })}
            placeholder="e.g. Shivam Sheth"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div>
          <label htmlFor="profile-year" className="mb-1 block text-sm font-semibold text-slate-800">
            Year of study
          </label>
          <select
            id="profile-year"
            value={profile.year}
            onChange={(e) => onChange({ ...profile, year: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            {[1, 2, 3, 4].map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        <ChipSelect
          label="Your skills"
          options={SKILL_CATALOGUE}
          selected={profile.skills}
          onChange={(skills) => onChange({ ...profile, skills })}
        />
        {customSkills.length > 0 && (
          <p className="text-sm text-slate-600">
            Added by you:{" "}
            {customSkills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() =>
                  onChange({ ...profile, skills: profile.skills.filter((s) => s !== skill) })
                }
                aria-label={`Remove skill ${skill}`}
                className="mr-2 rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700 ring-1 ring-brand-100 hover:bg-brand-100"
              >
                {skill} ×
              </button>
            ))}
          </p>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addCustomSkill();
          }}
        >
          <label htmlFor="custom-skill" className="sr-only">
            Add a custom skill
          </label>
          <input
            id="custom-skill"
            type="text"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            placeholder="Add another skill, e.g. Three.js"
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Add skill
          </button>
        </form>

        <ChipSelect
          label="Interests"
          options={INTEREST_OPTIONS}
          selected={profile.interests}
          onChange={(interests) => onChange({ ...profile, interests })}
        />
        <ChipSelect
          label="Preferred roles"
          options={ROLE_OPTIONS}
          selected={profile.preferredRoles}
          onChange={(preferredRoles) => onChange({ ...profile, preferredRoles })}
        />
      </div>
    </section>
  );
}
