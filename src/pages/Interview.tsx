import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Mic, MicOff, RotateCcw, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import {
  buildReport, evaluateAnswer, evaluateFollowUp, generateQuestions, MAX_QUESTIONS, MIN_QUESTIONS,
  type AnsweredQuestion, type ExperienceLevel, type InterviewQuestion, type InterviewReport,
  type InterviewMode, type InterviewSetup, type InterviewType,
} from '../services/interviewService';

type Stage = 'setup' | 'preparing' | 'asking' | 'reviewing' | 'reporting' | 'report';

const LEVELS: ExperienceLevel[] = ['Fresher', '1-3 years', '3+ years'];
const TYPES: InterviewType[] = ['HR', 'Behavioural', 'Technical', 'Mixed'];
const MIN_ANSWER_CHARS = 20;
const MODES: Array<{ id: InterviewMode; label: string; hint: string }> = [
  { id: 'coach', label: 'Coach mode', hint: 'Feedback after every answer, so you can learn as you go.' },
  { id: 'simulation', label: 'Real simulation', hint: 'No feedback until the end, like a real interview. Then a full review.' },
];

const DEFAULT_SETUP: InterviewSetup = {
  role: '', level: 'Fresher', type: 'Mixed', questionCount: 5, mode: 'coach', jobDescription: '', resumeText: '',
};

const CATEGORY_LABELS: Record<keyof InterviewReport['categories'], string> = {
  communication: 'Communication', relevance: 'Relevance', structure: 'Structure', confidence: 'Confidence', depth: 'Depth',
};

// Minimal typing for the browser speech API (not in lib.dom for all targets).
interface SpeechRecognitionLike {
  continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start(): void; stop(): void;
}
type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | null {
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function scoreTone(score: number, max: number): string {
  const ratio = score / max;
  if (ratio >= 0.75) return 'text-ok';
  if (ratio >= 0.5) return 'text-mist-ink';
  return 'text-danger';
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}

function BulletList({ title, items, tone }: { title: string; items: string[]; tone?: 'good' | 'fix' }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-widest text-muted mb-2">{title}</h4>
      <ul className="space-y-1.5 text-sm leading-relaxed">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${tone === 'good' ? 'bg-ok' : tone === 'fix' ? 'bg-danger' : 'bg-ink'}`} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeedbackExtras({ factRisk, followUp }: { factRisk: string; followUp: string }) {
  if (!factRisk && !followUp) return null;
  return (
    <div className="mt-4 space-y-3">
      {factRisk && (
        <p className="rounded-xl bg-danger-soft text-danger text-sm px-4 py-3"><span className="font-bold">Be ready to back this up:</span> {factRisk}</p>
      )}
      {followUp && (
        <p className="rounded-xl bg-sunken text-sm px-4 py-3"><span className="font-bold">A real interviewer would ask next:</span> {followUp}</p>
      )}
    </div>
  );
}

function FollowUpBox({ followUp, result, onSubmit }: {
  followUp: string; result?: AnsweredQuestion['followUpResult']; onSubmit: (answer: string) => Promise<void>;
}) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async () => {
    setBusy(true); setError('');
    try { await onSubmit(text); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="mt-4 rounded-xl bg-sunken p-4">
      <p className="text-sm"><span className="font-bold">A real interviewer would ask next:</span> {followUp}</p>
      {result ? (
        <div className="mt-3 rounded-lg bg-surface border border-line p-3 text-sm space-y-2" aria-live="polite">
          <p className="text-muted"><span className="font-semibold text-ink">Your reply:</span> {result.answer}</p>
          <p className="font-semibold"><span className={scoreTone(result.score, 10)}>{result.score}/10</span> · {result.verdict}</p>
          <BulletList title="To improve" items={result.toImprove} tone="fix" />
        </div>
      ) : (
        <div className="mt-3">
          <label htmlFor="followup-answer" className="sr-only">Your answer to the follow-up</label>
          <textarea id="followup-answer" rows={3} value={text} disabled={busy} onChange={e => setText(e.target.value)}
            placeholder="Answer the follow-up in 2-4 sentences, with a real number or example."
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:outline-none focus:border-ink disabled:opacity-60" />
          {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
          <button type="button" onClick={send} disabled={busy || text.trim().length < MIN_ANSWER_CHARS}
            className="mt-2 h-11 px-4 rounded-xl bg-ink text-paper text-sm font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors disabled:opacity-50">
            {busy ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Checking</> : 'Check my follow-up answer'}
          </button>
        </div>
      )}
    </div>
  );
}

function SetupForm({ onStart, error }: { onStart: (s: InterviewSetup) => void; error: string }) {
  const [setup, setSetup] = useState<InterviewSetup>(DEFAULT_SETUP);
  const patch = (p: Partial<InterviewSetup>) => setSetup(prev => ({ ...prev, ...p }));
  const field = 'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm focus:outline-none focus:border-ink';
  const chip = (active: boolean) =>
    `h-11 px-4 rounded-xl text-sm font-semibold border transition-colors ${active ? 'bg-ink text-paper border-ink' : 'bg-surface border-line hover:bg-sunken'}`;

  return (
    <form
      onSubmit={e => { e.preventDefault(); if (setup.role.trim()) onStart({ ...setup, role: setup.role.trim() }); }}
      className="mt-8 rounded-2xl bg-surface border border-line p-6 shadow-card space-y-6"
    >
      <label className="block">
        <span className="text-sm font-bold">Role you are interviewing for</span>
        <input required value={setup.role} onChange={e => patch({ role: e.target.value })}
          placeholder="e.g. Business Analyst, Marketing Executive, Accounts Trainee" className={`${field} mt-2 h-11`} />
      </label>

      <div>
        <p className="text-sm font-bold mb-2">Your level</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Experience level">
          {LEVELS.map(l => <button type="button" key={l} aria-pressed={setup.level === l} onClick={() => patch({ level: l })} className={chip(setup.level === l)}>{l}</button>)}
        </div>
      </div>

      <div>
        <p className="text-sm font-bold mb-2">Interview style</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Interview style">
          {TYPES.map(t => <button type="button" key={t} aria-pressed={setup.type === t} onClick={() => patch({ type: t })} className={chip(setup.type === t)}>{t}</button>)}
        </div>
      </div>

      <div>
        <p className="text-sm font-bold mb-2">Mode</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Interview mode">
          {MODES.map(m => (
            <button type="button" key={m.id} aria-pressed={setup.mode === m.id} onClick={() => patch({ mode: m.id })} className={chip(setup.mode === m.id)}>{m.label}</button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{MODES.find(m => m.id === setup.mode)?.hint}</p>
      </div>

      <label className="block">
        <span className="text-sm font-bold">Number of questions: {setup.questionCount}</span>
        <input type="range" min={MIN_QUESTIONS} max={MAX_QUESTIONS} value={setup.questionCount}
          onChange={e => patch({ questionCount: Number(e.target.value) })} className="w-full mt-2 accent-ink" />
      </label>

      <label className="block">
        <span className="text-sm font-bold">Job description <span className="font-normal text-muted">(optional, makes questions sharper)</span></span>
        <textarea rows={4} value={setup.jobDescription} onChange={e => patch({ jobDescription: e.target.value })} className={`${field} mt-2`} />
      </label>

      <label className="block">
        <span className="text-sm font-bold">Your resume text <span className="font-normal text-muted">(optional, the interviewer will ask about what you wrote)</span></span>
        <textarea rows={4} value={setup.resumeText} onChange={e => patch({ resumeText: e.target.value })} className={`${field} mt-2`} />
      </label>

      {error && <p role="alert" className="rounded-xl bg-danger-soft text-danger text-sm font-medium px-4 py-3">{error}</p>}

      <button type="submit" className="h-12 px-6 rounded-xl bg-ink text-paper font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors">
        Start mock interview <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
      <p className="text-xs text-muted">Free AI via Puter. Your first question may open a one-time sign-in popup. Your answers are not saved.</p>
    </form>
  );
}

function AnswerBox({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled: boolean }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const baseRef = useRef('');
  const Ctor = getSpeechCtor();

  useEffect(() => () => recRef.current?.stop(), []);

  const toggleMic = () => {
    if (!Ctor) return;
    if (listening) { recRef.current?.stop(); return; }
    const rec = new Ctor();
    rec.continuous = true; rec.interimResults = true; rec.lang = 'en-IN';
    baseRef.current = value ? `${value.trimEnd()} ` : '';
    rec.onresult = e => {
      let text = '';
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      onChange(baseRef.current + text);
      if (e.results[e.results.length - 1].isFinal) baseRef.current += `${text.trim()} `;
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <div>
      <label className="sr-only" htmlFor="answer">Your answer</label>
      <textarea id="answer" rows={7} value={value} disabled={disabled} onChange={e => onChange(e.target.value)}
        placeholder="Answer as you would in the room. Aim for 4-8 sentences with one real example."
        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:border-ink disabled:opacity-60" />
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{value.trim().split(/\s+/).filter(Boolean).length} words</span>
        {Ctor ? (
          <button type="button" onClick={toggleMic} disabled={disabled} aria-pressed={listening}
            className={`h-10 px-3 rounded-lg border inline-flex items-center gap-2 font-semibold ${listening ? 'bg-danger-soft text-danger border-danger/30' : 'bg-surface border-line hover:bg-sunken text-ink'}`}>
            {listening ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
            {listening ? 'Stop dictating' : 'Speak your answer'}
          </button>
        ) : <span>Voice input needs Chrome or Edge.</span>}
      </div>
    </div>
  );
}

function ReportView({ setup, answered, report, onRestart }: {
  setup: InterviewSetup; answered: AnsweredQuestion[]; report: InterviewReport; onRestart: () => void;
}) {
  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-2xl bg-ink text-paper p-8 grid sm:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="text-center sm:text-left">
          <p className="text-6xl font-extrabold leading-none">{report.overallScore}<span className="text-2xl text-paper/60">/100</span></p>
          <p className="mt-2 inline-block rounded-full bg-tan text-ink text-xs font-bold px-3 py-1">{report.band}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-paper/60">Interviewer's verdict · {setup.role}</p>
          <p className="mt-2 leading-relaxed">{report.hiringVerdict}</p>
        </div>
      </section>

      <section aria-label="Category scores" className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(Object.keys(CATEGORY_LABELS) as Array<keyof InterviewReport['categories']>).map(key => (
          <div key={key} className="rounded-2xl bg-surface border border-line p-4 text-center shadow-card">
            <p className={`text-3xl font-extrabold ${scoreTone(report.categories[key], 10)}`}>{report.categories[key]}<span className="text-sm text-muted">/10</span></p>
            <p className="text-xs font-bold uppercase tracking-widest text-muted mt-1">{CATEGORY_LABELS[key]}</p>
          </div>
        ))}
      </section>

      <section className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-surface border border-line p-6 shadow-card space-y-5">
          <BulletList title="What you did well" items={report.strengths} tone="good" />
          <BulletList title="What to improve, in order" items={report.improvements} tone="fix" />
        </div>
        <div className="rounded-2xl bg-surface border border-line p-6 shadow-card space-y-5">
          <BulletList title="Your 7-day practice plan" items={report.practicePlan} />
          {report.fillerWordNotes && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Speech habits</h4>
              <p className="text-sm leading-relaxed">{report.fillerWordNotes}</p>
            </div>
          )}
          <p className="text-sm text-muted">Fill skill gaps with <Link to="/learn" className="text-accent font-semibold hover:underline">free certified courses</Link>.</p>
        </div>
      </section>

      <section aria-label="Question by question review">
        <h2 className="text-2xl font-extrabold tracking-tight">Question by question</h2>
        <ol className="mt-4 space-y-4">
          {answered.map(q => (
            <li key={q.id} className="rounded-2xl bg-surface border border-line p-6 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold">{q.id}. {q.question}</p>
                <span className={`shrink-0 text-lg font-extrabold ${scoreTone(q.feedback.score, 10)}`}>{q.feedback.score}/10</span>
              </div>
              <p className="mt-2 text-sm text-muted"><span className="font-semibold text-ink">Your answer:</span> {q.answer}</p>
              <p className="mt-3 text-sm font-semibold">{q.feedback.verdict}</p>
              <div className="mt-3 grid sm:grid-cols-2 gap-4">
                <BulletList title="Worked" items={q.feedback.whatWorked} tone="good" />
                <BulletList title="Improve" items={q.feedback.toImprove} tone="fix" />
              </div>
              {q.previousScore !== undefined && (
                <p className="mt-3 text-sm font-semibold text-mist-ink">You retried this one: {q.previousScore}/10 to {q.feedback.score}/10</p>
              )}
              <FeedbackExtras factRisk={q.feedback.factRisk} followUp={q.followUpResult ? '' : q.feedback.followUp} />
              {q.followUpResult && (
                <div className="mt-4 rounded-xl bg-sunken p-4 text-sm space-y-1">
                  <p><span className="font-bold">Follow-up:</span> {q.feedback.followUp}</p>
                  <p className="text-muted"><span className="font-semibold text-ink">Your reply:</span> {q.followUpResult.answer}</p>
                  <p className="font-semibold"><span className={scoreTone(q.followUpResult.score, 10)}>{q.followUpResult.score}/10</span> · {q.followUpResult.verdict}</p>
                </div>
              )}
              {q.feedback.strongerAnswer && (
                <div className="mt-4 rounded-xl bg-mist p-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-mist-ink">A stronger answer</p>
                  <p className="mt-1 text-sm leading-relaxed">{q.feedback.strongerAnswer}</p>
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      <button onClick={onRestart} className="h-12 px-6 rounded-xl border border-line bg-surface font-bold inline-flex items-center gap-2 hover:bg-sunken transition-colors">
        <RotateCcw className="w-4 h-4" aria-hidden="true" /> Practise again
      </button>
    </div>
  );
}

export default function Interview() {
  const [stage, setStage] = useState<Stage>('setup');
  const [setup, setSetup] = useState<InterviewSetup>(DEFAULT_SETUP);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [answered, setAnswered] = useState<AnsweredQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Array<{ q: InterviewQuestion; answer: string }>>([]);
  const [progress, setProgress] = useState('');
  const [retryOf, setRetryOf] = useState<number | undefined>(undefined);

  const current = questions[index];
  const lastFeedback = stage === 'reviewing' ? answered[answered.length - 1] : undefined;
  const isLast = index === questions.length - 1;

  const restart = useCallback(() => {
    setStage('setup'); setQuestions([]); setAnswered([]); setDrafts([]); setProgress(''); setRetryOf(undefined); setIndex(0); setAnswer(''); setReport(null); setError('');
  }, []);

  const start = async (s: InterviewSetup) => {
    setSetup(s); setError(''); setStage('preparing');
    try {
      const qs = await generateQuestions(s);
      setQuestions(qs); setAnswered([]); setDrafts([]); setIndex(0); setAnswer(''); setStage('asking');
    } catch (err) {
      setError(errorMessage(err)); setStage('setup');
    }
  };

  // Simulation mode: evaluate every stored answer at the end, then build the report.
  const finishSimulation = async (all: Array<{ q: InterviewQuestion; answer: string }>) => {
    setStage('reporting'); setError('');
    try {
      const results: AnsweredQuestion[] = [];
      for (const [i, d] of all.entries()) {
        setProgress(`Reviewing answer ${i + 1} of ${all.length}`);
        const feedback = await evaluateAnswer(setup, d.q, d.answer);
        results.push({ ...d.q, answer: d.answer, feedback });
      }
      setAnswered(results);
      setProgress('Writing the final report');
      setReport(await buildReport(setup, results));
      setStage('report');
    } catch (err) {
      setError(errorMessage(err)); setStage('asking');
    }
  };

  const submitAnswer = async () => {
    if (!current || busy) return;
    if (setup.mode === 'simulation') {
      const all = [...drafts.filter(d => d.q.id !== current.id), { q: current, answer: answer.trim() }];
      setDrafts(all);
      if (isLast) { await finishSimulation(all); return; }
      setIndex(i => i + 1); setAnswer(''); setError('');
      return;
    }
    setBusy(true); setError('');
    try {
      const feedback = await evaluateAnswer(setup, current, answer);
      setAnswered(prev => [...prev, { ...current, answer: answer.trim(), feedback, previousScore: retryOf }]);
      setRetryOf(undefined);
      setStage('reviewing');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submitFollowUp = async (followUpAnswer: string) => {
    const target = answered[answered.length - 1];
    if (!target) return;
    const result = await evaluateFollowUp(setup, target, target.answer, target.feedback.followUp, followUpAnswer);
    setAnswered(prev => prev.map(q => (q.id === target.id ? { ...q, followUpResult: result } : q)));
  };

  // Retry: drop the last attempt but keep its score so the report can show improvement.
  const retryQuestion = () => {
    const target = answered[answered.length - 1];
    if (!target) return;
    setRetryOf(target.previousScore !== undefined ? target.previousScore : target.feedback.score);
    setAnswered(prev => prev.slice(0, -1));
    setAnswer(target.answer);
    setError(''); setStage('asking');
  };

  const next = async () => {
    if (!isLast) { setIndex(i => i + 1); setAnswer(''); setError(''); setStage('asking'); return; }
    setStage('reporting'); setError('');
    try {
      setReport(await buildReport(setup, answered));
      setStage('report');
    } catch (err) {
      setError(errorMessage(err)); setStage('reviewing');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 pt-12 pb-16">
        <p className="text-xs font-bold uppercase tracking-widest text-accent mb-3">Mock interview</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Practise with an honest HR interviewer.</h1>
        <p className="mt-4 text-lg text-muted max-w-2xl">
          Answer real interview questions, get a score and candid feedback on every answer, then a full report on what to fix before the real thing.
        </p>

        {stage === 'setup' && <SetupForm onStart={start} error={error} />}

        {(stage === 'preparing' || stage === 'reporting') && (
          <div className="mt-10 rounded-2xl bg-surface border border-line p-10 text-center shadow-card" role="status">
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-accent" aria-hidden="true" />
            <p className="mt-4 font-bold">{stage === 'preparing' ? 'The interviewer is preparing your questions' : 'The panel is writing your report'}</p>
            <p className="text-sm text-muted mt-1">{progress || 'This can take up to a minute the first time.'}</p>
          </div>
        )}

        {(stage === 'asking' || stage === 'reviewing') && current && (
          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between text-sm text-muted">
              <p className="font-semibold">Question {index + 1} of {questions.length} · {setup.role}</p>
              <div className="h-2 w-40 rounded-full bg-sunken overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index + (stage === 'reviewing' ? 1 : 0)} aria-label="Interview progress">
                <div className="h-full bg-mist-ink transition-[width] duration-500" style={{ width: `${((index + (stage === 'reviewing' ? 1 : 0)) / questions.length) * 100}%` }} />
              </div>
            </div>

            <section className="rounded-2xl bg-surface border border-line p-6 shadow-card">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Testing: {current.focus}</p>
              <h2 className="mt-2 text-2xl font-bold leading-snug">{current.question}</h2>
              <div className="mt-5">
                <AnswerBox value={answer} onChange={setAnswer} disabled={stage === 'reviewing' || busy} />
              </div>
              {stage === 'asking' && (
                <button onClick={submitAnswer} disabled={busy || answer.trim().length < MIN_ANSWER_CHARS}
                  className="mt-5 h-12 px-6 rounded-xl bg-ink text-paper font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors disabled:opacity-50">
                  {busy ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Interviewer is thinking</> : <><Sparkles className="w-4 h-4" aria-hidden="true" /> {setup.mode === 'simulation' ? (isLast ? 'Submit and finish' : 'Submit and continue') : 'Submit answer'}</>}
                </button>
              )}
              {stage === 'asking' && answer.trim().length < MIN_ANSWER_CHARS && (
                <p className="mt-2 text-xs text-muted">Write at least a couple of sentences to submit.</p>
              )}
            </section>

            {error && <p role="alert" className="rounded-xl bg-danger-soft text-danger text-sm font-medium px-4 py-3">{error}</p>}

            {lastFeedback && (
              <section className="rounded-2xl bg-surface border border-line p-6 shadow-card space-y-4" aria-live="polite">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold">{lastFeedback.feedback.verdict}</p>
                  <span className={`text-2xl font-extrabold shrink-0 ${scoreTone(lastFeedback.feedback.score, 10)}`}>{lastFeedback.feedback.score}/10</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <BulletList title="What worked" items={lastFeedback.feedback.whatWorked} tone="good" />
                  <BulletList title="How to improve" items={lastFeedback.feedback.toImprove} tone="fix" />
                </div>
                <FeedbackExtras factRisk={lastFeedback.feedback.factRisk} followUp="" />
                {lastFeedback.feedback.followUp && (
                  <div key={`${lastFeedback.id}-${lastFeedback.answer}`}>
                    <FollowUpBox followUp={lastFeedback.feedback.followUp} result={lastFeedback.followUpResult} onSubmit={submitFollowUp} />
                  </div>
                )}
                {lastFeedback.feedback.strongerAnswer && (
                  <div className="rounded-xl bg-mist p-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-mist-ink">A stronger answer</p>
                    <p className="mt-1 text-sm leading-relaxed">{lastFeedback.feedback.strongerAnswer}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <button onClick={next} className="h-12 px-6 rounded-xl bg-ink text-paper font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors">
                    {isLast ? 'See my final report' : 'Next question'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button onClick={retryQuestion} className="h-12 px-6 rounded-xl border border-line bg-surface font-bold inline-flex items-center gap-2 hover:bg-sunken transition-colors">
                    <RotateCcw className="w-4 h-4" aria-hidden="true" /> Retry this question
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {stage === 'report' && report && <ReportView setup={setup} answered={answered} report={report} onRestart={restart} />}
      </div>
    </Layout>
  );
}
