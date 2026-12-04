import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleSignIn } from '../hooks/useGoogleSignIn';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion } from 'motion/react';
import {
  ArrowRight, BookOpen, CheckCircle2, FileText, LayoutTemplate, MessagesSquare, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import { auth } from '../firebase';
import Layout from '../components/Layout';

interface JourneyStep {
  title: string;
  body: string;
  status: 'live' | 'soon';
  icon: React.ReactNode;
}

const JOURNEY: JourneyStep[] = [
  { title: 'Resume', body: 'Build, import and export with 7 templates.', status: 'live', icon: <FileText className="w-5 h-5" aria-hidden="true" /> },
  { title: 'Learn', body: 'Free certified AI and tech courses.', status: 'live', icon: <BookOpen className="w-5 h-5" aria-hidden="true" /> },
  { title: 'Interview', body: 'Mock interviews with scores and feedback.', status: 'live', icon: <MessagesSquare className="w-5 h-5" aria-hidden="true" /> },
];

const FEATURES = [
  {
    icon: <Target className="w-6 h-6" aria-hidden="true" />,
    title: 'Reviewed like a real interview',
    body: 'Our AI plays the HR screener. It points out weak verbs, vague claims and missing numbers, then suggests keywords you can actually defend.',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" aria-hidden="true" />,
    title: 'No fake keywords, ever',
    body: 'Suggestions come only from your own skills and experience. Nothing is invented to game an ATS.',
  },
  {
    icon: <Sparkles className="w-6 h-6" aria-hidden="true" />,
    title: 'Tailor to any job',
    body: 'Paste a job description and apply the relevant keywords to your resume with one tap.',
  },
  {
    icon: <LayoutTemplate className="w-6 h-6" aria-hidden="true" />,
    title: 'Seven clean templates',
    body: 'Consulting, tech, finance, IT, creative, academic and startup layouts. Export to PDF or Word.',
  },
];

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45, ease: 'easeOut' as const } }),
};

export default function Home() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  const { signIn, busy } = useGoogleSignIn();

  const handleGetStarted = () => {
    if (user) navigate('/dashboard');
    else signIn();
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 grid lg:grid-cols-[1.15fr_1fr] gap-12 items-center">
        <div>
          <motion.p custom={0} variants={fade} initial="hidden" animate="show"
            className="inline-flex items-center gap-2 rounded-full bg-mist text-mist-ink text-xs font-bold px-3 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Free for every student
          </motion.p>
          <motion.h1 custom={1} variants={fade} initial="hidden" animate="show"
            className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Resumes that get you <span className="text-accent">hired.</span>
          </motion.h1>
          <motion.p custom={2} variants={fade} initial="hidden" animate="show"
            className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-muted">
            Not readymade. It's Teddymade.
          </motion.p>
          <motion.p custom={3} variants={fade} initial="hidden" animate="show"
            className="mt-6 text-lg text-muted max-w-xl leading-relaxed">
            Build a credible resume, get honest feedback from an AI that thinks like a hiring manager, and follow a free learning path that fills the gaps.
          </motion.p>
          <motion.div custom={4} variants={fade} initial="hidden" animate="show" className="mt-8 flex flex-wrap gap-3">
            <button onClick={handleGetStarted}
              className="h-12 px-6 rounded-xl bg-ink text-paper font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors">
              {busy ? 'Signing in' : 'Start building free'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link to="/learn"
              className="h-12 px-6 rounded-xl border border-line bg-surface font-bold inline-flex items-center gap-2 hover:bg-sunken transition-colors">
              Browse free courses
            </Link>
          </motion.div>
        </div>

        {/* Resume preview card */}
        <motion.div custom={3} variants={fade} initial="hidden" animate="show" className="relative" aria-hidden="true">
          <div className="rounded-2xl bg-surface border border-line shadow-lift p-6 rotate-1">
            <div className="flex items-center gap-4 pb-4 border-b border-line">
              <img src="/logo.jpg" alt="" className="w-14 h-14 rounded-full object-cover ring-1 ring-line" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-2/3 rounded bg-ink/80" />
                <div className="h-2.5 w-1/3 rounded bg-line" />
              </div>
            </div>
            <div className="py-4 space-y-2.5">
              <div className="h-2.5 w-full rounded bg-sunken" />
              <div className="h-2.5 w-11/12 rounded bg-sunken" />
              <div className="h-2.5 w-9/12 rounded bg-sunken" />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl bg-paper border border-line p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Resume score</p>
                <p className="text-2xl font-extrabold text-mist-ink">86</p>
              </div>
              <div className="rounded-xl bg-paper border border-line p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Relevant keywords</p>
                <p className="text-2xl font-extrabold">12</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-xl bg-ink text-paper text-xs font-semibold px-4 py-2.5 shadow-lift -rotate-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-tan" /> Grounded in your real skills
          </div>
        </motion.div>
      </section>

      {/* Journey */}
      <section className="border-y border-line bg-sunken/50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-extrabold tracking-tight">From classroom to corporate, in one place.</h2>
          <p className="mt-2 text-muted max-w-2xl">Resume, learning and mock interviews are live today.</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((step, i) => (
              <li key={step.title} className={`rounded-2xl border p-5 ${step.status === 'live' ? 'bg-surface border-line shadow-card' : 'border-dashed border-line bg-transparent'}`}>
                <div className="flex items-center justify-between">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${step.status === 'live' ? 'bg-ink text-paper' : 'bg-sunken text-muted'}`}>
                    {step.icon}
                  </span>
                  <span className={`text-[11px] font-bold uppercase tracking-widest ${step.status === 'live' ? 'text-mist-ink' : 'text-muted'}`}>
                    {step.status === 'live' ? 'Live' : 'Coming soon'}
                  </span>
                </div>
                <p className="mt-4 font-bold text-lg">{i + 1}. {step.title}</p>
                <p className="text-sm text-muted mt-1">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight max-w-xl">Honest help, not ATS tricks.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {FEATURES.map(f => (
            <article key={f.title} className="rounded-2xl bg-surface border border-line p-6 shadow-card">
              <span className="w-12 h-12 rounded-xl bg-mist text-mist-ink flex items-center justify-center">{f.icon}</span>
              <h3 className="mt-4 text-xl font-bold">{f.title}</h3>
              <p className="mt-2 text-muted leading-relaxed">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="rounded-3xl bg-ink text-paper p-10 sm:p-14 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Free. Unlimited. No catch.</h2>
          <p className="mt-3 text-paper/70 max-w-xl mx-auto">Unlimited resumes, every template, every export and AI feedback at no cost to you.</p>
          <button onClick={handleGetStarted}
            className="mt-8 h-12 px-7 rounded-xl bg-tan text-ink font-bold inline-flex items-center gap-2 hover:bg-paper transition-colors">
            Get started <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </Layout>
  );
}
