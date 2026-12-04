import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COURSES } from '../data/courses';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc, getDoc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Resume, UserProfile } from '../types';
import { motion } from 'motion/react';
import {
  AlertCircle, BookOpen, Clock, Edit3, FileText, Loader2, MessagesSquare, Plus, Sparkles, Trash2, Upload,
} from 'lucide-react';
import { importResumeFromDocx } from '../services/importService';
import Layout from '../components/Layout';
import { ConfirmModal } from '../components/ConfirmModal';


interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  type: 'danger' | 'warning' | 'info';
}

const CLOSED_CONFIRM: ConfirmState = { isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'info' };

export default function Dashboard() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmState>(CLOSED_CONFIRM);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'User',
            photoURL: user.photoURL || '',
            isPremium: false,
            resumesCreated: 0,
            credits: 0,
            aiCallsToday: 0,
            aiCallsDate: new Date().toISOString().split('T')[0],
            role: 'user',
          };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    };

    fetchProfile();

    const q = query(collection(db, 'resumes'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Resume));
        setResumes(list.sort((a, b) => (b.updatedAt?.seconds ?? 0) - (a.updatedAt?.seconds ?? 0)));
        setIsLoading(false);
      },
      err => {
        handleFirestoreError(err, OperationType.LIST, 'resumes');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, navigate]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    setError(null);
    try {
      const parsedData = await importResumeFromDocx(file);
      const newResumeRef = doc(collection(db, 'resumes'));
      const newResume: Resume = {
        id: newResumeRef.id,
        userId: user.uid,
        templateId: 'apex',
        data: parsedData,
        analysis: { atsScore: 0, plagScore: 0, suggestions: [], keywordRecommendations: [], sectionAnalysis: {} },
        createdAt: serverTimestamp() as any,
        updatedAt: serverTimestamp() as any,
      };
      await setDoc(newResumeRef, newResume);

      const newCount = (profile?.resumesCreated || 0) + 1;
      await updateDoc(doc(db, 'users', user.uid), { resumesCreated: newCount });
      if (profile) setProfile({ ...profile, resumesCreated: newCount });

      navigate(`/editor/${newResumeRef.id}`);
    } catch (err) {
      console.error('Error uploading resume:', err);
      setError(err instanceof Error ? err.message : "Failed to parse resume. Please ensure it's a valid .docx file and try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteResume = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      title: 'Delete resume',
      message: 'Are you sure you want to delete this resume? This cannot be undone.',
      type: 'danger',
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'resumes', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `resumes/${id}`);
        }
      },
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[50vh] flex items-center justify-center text-muted gap-2" role="status">
          <Loader2 className="animate-spin" size={20} aria-hidden="true" /> Loading your workspace
        </div>
      </Layout>
    );
  }

  const firstName = profile?.displayName?.split(' ')[0] || 'there';
  const analysed = resumes.filter(r => (r.analysis?.atsScore ?? 0) > 0).length;

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 pt-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Dashboard</p>
            <h1 className="text-4xl font-extrabold tracking-tight">Welcome back, {firstName}.</h1>
            <p className="text-muted mt-2">Build your resume, get honest feedback, then keep learning.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <input type="file" accept=".docx" className="hidden" ref={fileInputRef} onChange={handleUpload} aria-label="Upload a DOCX resume" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="h-12 px-5 rounded-xl border border-line bg-surface font-bold inline-flex items-center gap-2 hover:bg-sunken transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="animate-spin" size={18} aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
              {isUploading ? 'Reading your file' : 'Import DOCX'}
            </button>
            <button
              onClick={() => navigate('/editor/new')}
              className="h-12 px-5 rounded-xl bg-ink text-paper font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors"
            >
              <Plus size={18} aria-hidden="true" /> New resume
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="rounded-xl bg-danger-soft border border-danger/30 text-danger p-4 flex items-start gap-3">
            <AlertCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Readiness path */}
        <section aria-label="Your career path" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-surface border border-line p-5 shadow-card">
            <FileText className="w-5 h-5 text-accent" aria-hidden="true" />
            <p className="mt-3 text-3xl font-extrabold">{resumes.length}</p>
            <p className="text-sm text-muted">Resumes · {analysed} reviewed by AI</p>
          </div>
          <Link to="/learn" className="rounded-2xl bg-surface border border-line p-5 shadow-card hover:shadow-lift transition-shadow">
            <BookOpen className="w-5 h-5 text-accent" aria-hidden="true" />
            <p className="mt-3 font-bold text-lg">Learning catalog</p>
            <p className="text-sm text-muted">{COURSES.length} free certified courses</p>
          </Link>
          <Link to="/interview" className="rounded-2xl bg-surface border border-line p-5 shadow-card hover:shadow-lift transition-shadow">
            <MessagesSquare className="w-5 h-5 text-accent" aria-hidden="true" />
            <p className="mt-3 font-bold text-lg">Mock interviews</p>
            <p className="text-sm text-muted">Scored feedback on every answer</p>
          </Link>
        </section>

        {/* Resumes */}
        <section aria-labelledby="resumes-heading">
          <h2 id="resumes-heading" className="text-2xl font-extrabold tracking-tight mb-5">Your resumes</h2>

          {resumes.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-line bg-surface/60 p-14 text-center">
              <div className="w-16 h-16 rounded-2xl bg-sunken flex items-center justify-center mx-auto mb-5">
                <FileText size={30} className="text-muted" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold">No resumes yet</h3>
              <p className="text-muted mt-2 mb-6 max-w-sm mx-auto">Start from scratch or import your current DOCX and let the AI tidy it up.</p>
              <button onClick={() => navigate('/editor/new')} className="h-12 px-6 rounded-xl bg-ink text-paper font-bold hover:bg-accent transition-colors">
                Create your first resume
              </button>
            </div>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {resumes.map((resume, i) => (
                <motion.li
                  key={resume.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 6) * 0.05, duration: 0.3 }}
                  className="rounded-2xl bg-surface border border-line shadow-card hover:shadow-lift transition-shadow p-6 flex flex-col"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-mist text-mist-ink flex items-center justify-center shrink-0">
                      <FileText size={22} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-lg truncate">{resume.data.name || 'Untitled resume'}</h3>
                      <p className="text-sm text-muted truncate">{resume.data.title || 'No title yet'}</p>
                    </div>
                    <button
                      onClick={e => deleteResume(resume.id, e)}
                      className="h-10 w-10 -mr-2 -mt-1 rounded-lg text-muted hover:text-danger hover:bg-danger-soft flex items-center justify-center transition-colors"
                      aria-label={`Delete ${resume.data.name || 'untitled'} resume`}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-5 pt-4 border-t border-line flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted">
                      <Clock size={14} aria-hidden="true" />
                      {resume.updatedAt?.toDate?.()?.toLocaleDateString() || 'Just now'}
                    </span>
                    <span className="font-semibold">
                      <span className="text-muted font-medium">Score </span>
                      <span className={(resume.analysis?.atsScore ?? 0) > 80 ? 'text-ok' : 'text-accent'}>{resume.analysis?.atsScore || 0}</span>
                    </span>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => navigate(`/editor/${resume.id}`)}
                      className="flex-1 h-11 rounded-xl bg-ink text-paper text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-accent transition-colors"
                    >
                      <Edit3 size={16} aria-hidden="true" /> Edit
                    </button>
                    <button
                      onClick={() => navigate(`/editor/${resume.id}?tab=ai`)}
                      className="flex-1 h-11 rounded-xl border border-line bg-surface text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-sunken transition-colors"
                    >
                      <Sparkles size={16} className="text-accent" aria-hidden="true" /> AI review
                    </button>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </section>

      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(CLOSED_CONFIRM)}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />
    </Layout>
  );
}
