import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, BadgeCheck, Check, Clock, Search } from 'lucide-react';
import Layout from '../components/Layout';
import { COURSES, CATALOG_SOURCE_DATE, type Course } from '../data/courses';

const STORAGE_KEY = 'teddymade_course_done_v1';

type LevelFilter = 'All' | 'Any stream' | 'Beginner' | 'Intermediate' | 'All Levels';
const LEVEL_FILTERS: LevelFilter[] = ['All', 'Any stream', 'Beginner', 'Intermediate', 'All Levels'];

function loadDone(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function saveDone(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage can be unavailable (private mode); progress simply won't persist.
  }
}

function matchesLevel(course: Course, filter: LevelFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Any stream') return course.anyStream === true;
  if (filter === 'Intermediate') return course.level.includes('Intermediate');
  if (filter === 'Beginner') return course.level.startsWith('Beginner');
  return course.level === 'All Levels';
}

export default function Learn() {
  const [done, setDone] = useState<string[]>(loadDone);
  const [level, setLevel] = useState<LevelFilter>('All');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter(c => matchesLevel(c, level)).filter(
      c => !q || `${c.name} ${c.provider} ${c.skills} ${c.track}`.toLowerCase().includes(q)
    );
  }, [level, query]);

  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter(d => d !== id) : [...done, id];
    setDone(next);
    saveDone(next);
  };

  const percent = Math.round((done.length / COURSES.length) * 100);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 pt-12">
        <p className="text-xs font-bold uppercase tracking-widest text-accent mb-3">Learning catalog</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
          Free, certified courses that employers recognise.
        </h1>
        <p className="mt-4 text-lg text-muted max-w-2xl">
          {COURSES.length} hand-picked resources from Microsoft, Google, Anthropic, OpenAI, IBM, Salesforce and more. Use the "Any stream" filter for courses that need no coding, ideal for B.Com, BBA and BA students. Every link goes to the official provider.
        </p>

        <section aria-label="Your progress" className="mt-8 rounded-2xl bg-surface border border-line p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-baseline justify-between mb-2">
              <p className="font-bold">Your progress</p>
              <p className="text-sm text-muted">{done.length} of {COURSES.length} completed</p>
            </div>
            <div className="h-2.5 rounded-full bg-sunken overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Courses completed">
              <div className="h-full bg-mist-ink rounded-full transition-[width] duration-500" style={{ width: `${percent}%` }} />
            </div>
          </div>
          <p className="text-xs text-muted sm:max-w-[16rem]">Saved on this device only. Mark a course done after you earn the certificate.</p>
        </section>

        <div className="mt-8 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by level">
            {LEVEL_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setLevel(f)}
                aria-pressed={level === f}
                className={`h-11 px-4 rounded-xl text-sm font-semibold border transition-colors ${
                  level === f ? 'bg-ink text-paper border-ink' : 'bg-surface text-ink border-line hover:bg-sunken'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <label className="relative md:w-72">
            <span className="sr-only">Search courses</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search skills or providers"
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-line bg-surface text-sm focus:outline-none focus:border-ink"
            />
          </label>
        </div>

        <ul className="mt-6 grid gap-5 md:grid-cols-2">
          {visible.map(course => {
            const isDone = done.includes(course.id);
            return (
              <li key={course.id} className="rounded-2xl bg-surface border border-line p-6 shadow-card flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">{course.track}</p>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-mist text-mist-ink text-xs font-bold px-2.5 py-1">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> {course.cost}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold leading-snug">{course.name}</h2>
                <p className="text-sm font-semibold text-muted">{course.provider} · {course.level}</p>

                <p className="mt-4 text-sm leading-relaxed"><span className="font-semibold">You learn:</span> {course.skills}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted"><span className="font-semibold text-ink">Why it helps:</span> {course.impact}</p>

                <dl className="mt-4 space-y-1.5 text-sm text-muted">
                  <div className="flex gap-2"><dt className="sr-only">Format</dt><Clock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><dd>{course.format}</dd></div>
                  <div className="flex gap-2"><dt className="sr-only">Credential</dt><Award className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /><dd>{course.credential}</dd></div>
                </dl>

                <div className="pt-5 border-t border-line flex flex-wrap gap-3 mt-auto">
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-4 rounded-xl bg-ink text-paper text-sm font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors"
                  >
                    Open official course <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <button
                    onClick={() => toggleDone(course.id)}
                    aria-pressed={isDone}
                    className={`h-11 px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
                      isDone ? 'bg-mist text-mist-ink border-mist-ink/30' : 'bg-surface border-line hover:bg-sunken'
                    }`}
                  >
                    <Check className="w-4 h-4" aria-hidden="true" /> {isDone ? 'Completed' : 'Mark as done'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && (
          <p className="mt-10 text-center text-muted">No courses match that filter. Try clearing the search.</p>
        )}

        <p className="mt-10 text-xs text-muted">
          Catalog compiled {CATALOG_SOURCE_DATE} from the Teddycubed roadmap, with links checked in {CATALOG_SOURCE_DATE}. "Free" means free to learn; some providers charge for optional exams or extra certificates, which we note on each card. Confirm on the official page before you start.
        </p>
      </div>
    </Layout>
  );
}
