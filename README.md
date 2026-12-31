# SkillMatch AI — Internship Match & Resume Keyword Analyzer

SkillMatch AI helps students answer two questions that decide whether an
application is worth their time:

1. **"Does this opportunity actually fit my skills?"** — every internship,
   hackathon and competition gets an explainable 0–100 match score showing
   matched skills, missing skills, and exactly why the score is what it is.
2. **"Will my resume pass the keyword filter for this job?"** — paste a job
   description and your resume text to see keyword coverage, matched/missing
   keywords, and honest suggestions to improve.

It also includes an application tracker (Saved → Applied → Interview →
Rejected) so students can manage their whole application pipeline in one
place. It also includes a **Gemini Career Coach** powered by the Google
Gemini API. Everything runs in the browser: no backend, no accounts, and
profile/tracker data is stored only in `localStorage`.

> **Sample data note:** the listings in this project are illustrative sample
> data created for demonstration. Organisation names, stipends, prizes and
> deadlines are fictional. In a production version this dataset would come
> from a real API or platform integration.

## Screenshots

_Screenshots to be added after deployment. Run the app locally (below) to see
the profile form, ranked opportunity cards with "Why this score?"
explanations, the keyword analyzer, and the application tracker._

## Features

- **Student profile** — name, year of study, skills (with custom skill entry),
  interests and preferred roles; persisted in `localStorage`.
- **Explainable match score (0–100)** for every opportunity, with matched
  skills, missing skills and a plain-English breakdown of the score.
- **Ranked, filterable listings** — filter by type (internship / hackathon /
  competition), search by title, role or skill, and show only opportunities
  you are eligible for by year of study.
- **Resume keyword analyzer** — keyword coverage percentage, matched and
  missing keywords, and suggestions, modelled on how ATS keyword matching
  works but fully transparent.
- **✨ Gemini Career Coach** — paste a job description and your resume text and the **Google Gemini API** (`gemini-2.5-flash`, `generativelanguage.googleapis.com` `generateContent`) explains in simple Hindi or English where you already fit, which skills you are missing, honest improvements to make before applying, and one project idea to close the biggest gap. It is explicitly instructed never to invent experience or suggest lying on a resume. Bring-your-own-key: your free Gemini API key (from aistudio.google.com/apikey) stays only in your browser's `localStorage` and goes directly to Google's Gemini endpoint; no key is bundled, and the rest of the app works fully without one.
- **Application tracker** — Saved / Applied / Interview / Rejected pipeline
  with counts, filtering and `localStorage` persistence.
- **Accessible, responsive UI** — labelled controls, keyboard-focus states,
  `aria-pressed` toggle chips, live-region analysis results, and helpful
  empty states.

## Tech stack

- **React 18 + TypeScript** — typed, componentised UI
- **Vite** — dev server and production build
- **Tailwind CSS** — utility-first styling
- **Vitest** — unit tests for the matching, keyword and Gemini engines (16 tests)
- **Google Gemini API** — `gemini-2.5-flash` career coaching, bring-your-own-key
- **localStorage** — client-side persistence, no backend required

## How to run

```bash
npm install
npm run dev      # start the dev server
npm test         # run unit tests (Vitest)
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
```

Requires Node.js 18+.

## Architecture

```
src/
  App.tsx                     Page composition, filters, shared state
  components/
    ChipSelect.tsx            Accessible multi-select toggle chips
    ProfileForm.tsx           Student profile form
    OpportunityCard.tsx       Listing card with score + explanation
    KeywordAnalyzer.tsx       Resume vs job-description analysis UI
    Tracker.tsx               Application pipeline tracker
  data/
    opportunities.ts          Sample listings + skill/role catalogues
  lib/
    types.ts                  Shared TypeScript types
    matching.ts               Explainable matching engine (pure, tested)
    keywords.ts               Keyword extraction + resume analysis (pure, tested)
    storage.ts                useLocalStorage React hook
    matching.test.ts          Unit tests for the matching engine
    keywords.test.ts          Unit tests for the keyword analyzer
```

The matching and keyword logic lives in pure, framework-free modules
(`src/lib/`), separate from the UI. That makes the core logic easy to unit
test, reuse (for example in a future backend or mobile app), and explain.

## How the matching algorithm works

The match score is a weighted sum of four transparent components:

| Component | Points | What it measures |
| --- | ---: | --- |
| Required-skill coverage | 60 | Fraction of the opportunity's required skills the student has |
| Nice-to-have coverage | 10 | Fraction of bonus skills the student has |
| Role / interest alignment | 20 | Preferred role = 20, interest alignment = 12, otherwise 0 |
| Year eligibility | 10 | Whether the student's year of study is eligible |

Skill names are normalised before comparison, with aliases such as
`React.js → react`, `Node → node.js` and `DSA → data structures & algorithms`,
so small naming differences do not cost points. Every score ships with
human-readable reasons and a "learn next" hint naming the missing skills that
would raise it.

The keyword analyzer scans a job description against a curated dictionary of
technical and professional skill keywords (including multi-word phrases),
then checks which of those keywords appear in the resume as whole phrases —
so "Java" does not falsely match inside "JavaScript". Coverage is
`matched ÷ total job-description keywords`.

## Future scope

- Real opportunity data via API/platform integration (replacing sample data)
- Resume file upload (PDF/DOCX parsing) instead of pasted text
- Skill-gap learning roadmap generated from missing skills across saved roles
- Deadline reminders and calendar export
- Optional account + cloud sync so the tracker follows the student across devices
- Team formation for hackathons based on complementary skills

## Interview talking points

How to explain this project in your own words:

- **Problem:** "Students apply to hundreds of internships blindly. As T&P Cell
  Student Head I saw students wasting effort on roles they were not eligible
  or skilled for, and resumes getting filtered out by ATS keyword matching
  without students knowing why. SkillMatch AI makes both decisions visible."
- **Explainable scoring:** "Instead of a black-box ML score, I used a weighted
  scoring model — 60 points for required skills, 10 for bonus skills, 20 for
  role fit, 10 for eligibility — so every score can be explained line by line
  and tells the student what to learn next."
- **Skill normalisation:** "Real listings write the same skill many ways —
  React.js, Node, DSA. I built an alias map so naming differences don't
  unfairly lower a student's score."
- **Keyword analyzer:** "It mirrors ATS behaviour: extract skill keywords from
  the job description, check whole-phrase presence in the resume, and report
  coverage with matched/missing lists. I deliberately warn users never to add
  keywords they cannot defend in an interview."
- **Architecture choice:** "The matching and keyword engines are pure
  TypeScript modules with no React dependency, covered by Vitest unit tests.
  The UI is thin components over that logic, and state persists in
  localStorage so there is no backend or privacy concern for student data."
- **Trade-offs / honesty:** "Listings are sample data right now; the honest
  next step is a real data source. The scoring weights are hand-tuned and
  explainable rather than learned — for a student tool, trust and clarity
  matter more than a slightly smarter opaque model."
- **What I would do next:** "PDF resume parsing, a skill-gap roadmap, and
  deadline reminders — then pilot it with students through the T&P Cell and
  measure whether application quality improves."

## Licence

MIT — see [LICENSE](LICENSE).
