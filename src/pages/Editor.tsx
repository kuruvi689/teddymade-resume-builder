import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { ResumeData, Resume, AIAnalysis, UserProfile } from '../types';
import { analyzeResume } from '../services/aiService';
import { ApexTemplate } from '../components/templates/ApexTemplate';
import { HorizonTemplate } from '../components/templates/HorizonTemplate';
import { VaultTemplate } from '../components/templates/VaultTemplate';
import { PrismTemplate } from '../components/templates/PrismTemplate';
import { CanvasTemplate } from '../components/templates/CanvasTemplate';
import { NovaTemplate } from '../components/templates/NovaTemplate';
import { ZenithTemplate } from '../components/templates/ZenithTemplate';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { 
  Save, 
  Eye, 
  Edit3, 
  Sparkles, 
  Download, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Layout,
  AlertCircle,
  CheckCircle2,
  FileText,
  Upload,
  Loader2,
  Home,
  Layers,
  LogOut,
  GripVertical,
  Wand2
} from 'lucide-react';
import { exportToPDF, exportToDOCX } from '../services/exportService';
import { importResumeFromDocx } from '../services/importService';
import { AISettingsModal } from '../components/AISettingsModal';

const INITIAL_DATA: ResumeData = {
  name: '',
  title: '',
  phone: '',
  email: '',
  address: '',
  linkedin: '',
  github: '',
  about: '',
  education: [],
  experience: [],
  technical_skills: '',
  soft_skills: '',
  languages: '',
  projects: [],
  certifications: [],
  awards: [],
  activities: '',
  customSections: [],
  declaration: 'I hereby declare that all the information provided above is true to the best of my knowledge and belief.'
};

const TEMPLATES = [
  { id: 'apex', name: 'Apex', component: ApexTemplate, description: 'Consulting & Big 4' },
  { id: 'horizon', name: 'Horizon', component: HorizonTemplate, description: 'Tech & Product' },
  { id: 'vault', name: 'Vault', component: VaultTemplate, description: 'Finance & Banking' },
  { id: 'prism', name: 'Prism', component: PrismTemplate, description: 'IT & Entry Level' },
  { id: 'canvas', name: 'Canvas', component: CanvasTemplate, description: 'Creative & Marketing' },
  { id: 'nova', name: 'Nova', component: NovaTemplate, description: 'Healthcare & Academic' },
  { id: 'zenith', name: 'Zenith', component: ZenithTemplate, description: 'Startup & Founder' }
];

import { PreviewModal } from '../components/PreviewModal';
import { ConfirmModal } from '../components/ConfirmModal';

export default function Editor() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [user] = useAuthState(auth);
  const [resume, setResume] = useState<Resume | null>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'ai'>(() => {
    const tab = searchParams.get('tab');
    return tab === 'ai' || tab === 'preview' ? tab : 'edit';
  });
   const [isSaving, setIsSaving] = useState(false);
   const [lastSaved, setLastSaved] = useState<Date | null>(null);
   const [lastSavedData, setLastSavedData] = useState<ResumeData | null>(null);
   const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [previewItem, setPreviewItem] = useState<{
    title: string;
    subtitle?: string;
    content: string;
    type: 'project' | 'certification' | 'experience' | 'education';
    link?: string;
  } | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [showAISettings, setShowAISettings] = useState(false);
  const [keywordsApplied, setKeywordsApplied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'danger' | 'warning' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'info'
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!resume || id === 'new') return;

     const timer = setTimeout(() => {
       saveResume();
     }, 8000); // Autosave after 8 seconds of inactivity

    return () => clearTimeout(timer);
  }, [resume?.data, resume?.templateId]);

  useEffect(() => {
    if (!user) return;

    const fetchResume = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }

      if (!id || id === 'new') {
        const newResume: Resume = {
          id: crypto.randomUUID(),
          userId: user.uid,
          data: INITIAL_DATA,
          templateId: 'apex',
          createdAt: serverTimestamp() as any,
          updatedAt: serverTimestamp() as any
        };
        setResume(newResume);
        return;
      }

      try {
        const docRef = doc(db, 'resumes', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as Resume;
          if (data.userId !== user.uid) {
            navigate('/dashboard');
            return;
          }
          // Merge with INITIAL_DATA to ensure all fields exist
          setResume({
            ...data,
            data: { ...INITIAL_DATA, ...data.data }
          });
          if (data.analysis) setAnalysis(data.analysis);
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `resumes/${id}`);
      }
    };

    fetchResume();
  }, [id, user, navigate]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !resume) return;

    setIsImporting(true);
    setError(null);
    try {
      const parsedData = await importResumeFromDocx(file);
      setResume({
        ...resume,
        data: parsedData,
        updatedAt: serverTimestamp() as any
      });
    } catch (err) {
      console.error("Error importing resume:", err);
      setError(err instanceof Error ? err.message : "Failed to parse resume. Please ensure it's a valid .docx file and try again.");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDataChange = (newData: Partial<ResumeData>) => {
    if (!resume) return;
    setResume({
      ...resume,
      data: { ...resume.data, ...newData },
      updatedAt: new Date()
    });
  };

   const saveResume = async () => {
     if (!user || !resume) return;
     
     // Dirty flag check - only save if data actually changed
     const currentData = JSON.stringify(resume.data);
     const lastData = JSON.stringify(lastSavedData);
     if (currentData === lastData) {
       // No changes since last save
       setIsSaving(false);
       return;
     }
     
     setIsSaving(true);
     setError(null);
     try {
       const docRef = doc(db, 'resumes', resume.id);
       await setDoc(docRef, {
         ...resume,
         updatedAt: serverTimestamp()
       }, { merge: true });

       setLastSaved(new Date());
       setLastSavedData(resume.data); // Update last saved data

       if (id === 'new') {
         // Update profile: increment resumesCreated
         const userRef = doc(db, 'users', user.uid);
         const userDoc = await getDoc(userRef);
         const userData = userDoc.data() as UserProfile;
         
         await updateDoc(userRef, {
           resumesCreated: (userData?.resumesCreated || 0) + 1
         });

         navigate(`/editor/${resume.id}`, { replace: true });
       }
     } catch (err) {
       setError('Failed to save resume. Please try again.');
       handleFirestoreError(err, OperationType.WRITE, `resumes/${resume.id}`);
     } finally {
       setIsSaving(false);
     }
   };

  const runAIAnalysis = async () => {
    if (!resume) return;
    setIsAnalyzing(true);
    setError(null);
    setKeywordsApplied(false);
    try {
      const result = await analyzeResume(resume.data, jobDescription.trim() || undefined);
      setAnalysis(result);
      setResume(prev => prev ? { ...prev, analysis: result } : null);

      // Save analysis to DB
      const docRef = doc(db, 'resumes', resume.id);
      await updateDoc(docRef, { analysis: result, updatedAt: serverTimestamp() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI Analysis failed. Please try again, or check your AI Access settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyRecommendedKeywords = () => {
    if (!resume || !analysis?.keywordRecommendations?.length) return;

    const existing = (resume.data.technical_skills || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const existingLower = new Set(existing.map(s => s.toLowerCase()));

    const toAdd = analysis.keywordRecommendations.filter(
      k => k && !existingLower.has(k.trim().toLowerCase())
    );

    if (toAdd.length === 0) {
      setKeywordsApplied(true);
      return;
    }

    handleDataChange({
      technical_skills: [...existing, ...toAdd].join(', ')
    });
    setKeywordsApplied(true);
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!resume || !user) return;
    if (analysis && analysis.plagScore > 60) {
      setError('Download blocked: Plagiarism score is too high (>60%). Please revise your content.');
      return;
    }

    // Exporting is free and unlimited — no credit consumption, no lock.
    try {
      setIsSaving(true);

      if (format === 'pdf') {
        await exportToPDF('resume-preview', `${resume.data.name || 'Resume'}.pdf`);
      } else {
        await exportToDOCX(resume.data, `${resume.data.name || 'Resume'}.docx`);
      }
    } catch (err) {
      setError(`Failed to export as ${format.toUpperCase()}.`);
    } finally {
      setIsSaving(false);
    }
  };

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'experience':
        return (
          <section className="space-y-6">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <h2 className="text-xl font-bold">Experience</h2>
              <button 
                onClick={() => handleDataChange({ 
                  experience: [...resume.data.experience, { title: '', company: '', duration: '', bullets: '' }] 
                })}
                className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-8">
              {resume.data.experience?.map((exp, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                  <button 
                    onClick={() => {
                      const newExp = [...(resume.data.experience || [])];
                      newExp.splice(idx, 1);
                      handleDataChange({ experience: newExp });
                    }}
                    className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      placeholder="Job Title"
                      value={exp.title || ''}
                      onChange={e => {
                        const newExp = [...(resume.data.experience || [])];
                        newExp[idx].title = e.target.value;
                        handleDataChange({ experience: newExp });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Company"
                      value={exp.company || ''}
                      onChange={e => {
                        const newExp = [...(resume.data.experience || [])];
                        newExp[idx].company = e.target.value;
                        handleDataChange({ experience: newExp });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Duration (e.g. Jan 2020 - Present)"
                      value={exp.duration || ''}
                      onChange={e => {
                        const newExp = [...(resume.data.experience || [])];
                        newExp[idx].duration = e.target.value;
                        handleDataChange({ experience: newExp });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                  </div>
                  <textarea 
                    placeholder="Responsibilities (one per line)"
                    value={exp.bullets || ''}
                    onChange={e => {
                      const newExp = [...(resume.data.experience || [])];
                      newExp[idx].bullets = e.target.value;
                      handleDataChange({ experience: newExp });
                    }}
                    rows={4}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink resize-none"
                  />
                </div>
              ))}
            </div>
          </section>
        );
      case 'education':
        return (
          <section className="space-y-6">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <h2 className="text-xl font-bold">Education</h2>
              <button 
                onClick={() => handleDataChange({ 
                  education: [...resume.data.education, { degree: '', institution: '', year: '', grade: '' }] 
                })}
                className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {resume.data.education?.map((edu, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                  <button 
                    onClick={() => {
                      const newEdu = [...(resume.data.education || [])];
                      newEdu.splice(idx, 1);
                      handleDataChange({ education: newEdu });
                    }}
                    className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      placeholder="Degree"
                      value={edu.degree || ''}
                      onChange={e => {
                        const newEdu = [...(resume.data.education || [])];
                        newEdu[idx].degree = e.target.value;
                        handleDataChange({ education: newEdu });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Institution"
                      value={edu.institution || ''}
                      onChange={e => {
                        const newEdu = [...(resume.data.education || [])];
                        newEdu[idx].institution = e.target.value;
                        handleDataChange({ education: newEdu });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Year"
                      value={edu.year || ''}
                      onChange={e => {
                        const newEdu = [...(resume.data.education || [])];
                        newEdu[idx].year = e.target.value;
                        handleDataChange({ education: newEdu });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Grade / CGPA"
                      value={edu.grade || ''}
                      onChange={e => {
                        const newEdu = [...(resume.data.education || [])];
                        newEdu[idx].grade = e.target.value;
                        handleDataChange({ education: newEdu });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'projects':
        return (
          <section className="space-y-6">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <h2 className="text-xl font-bold">Projects</h2>
              <button 
                onClick={() => handleDataChange({ 
                  projects: [...resume.data.projects, { name: '', tech: '', description: '' }] 
                })}
                className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {resume.data.projects?.map((proj, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                  <button 
                    onClick={() => {
                      const newProj = [...(resume.data.projects || [])];
                      newProj.splice(idx, 1);
                      handleDataChange({ projects: newProj });
                    }}
                    className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      placeholder="Project Name"
                      value={proj.name || ''}
                      onChange={e => {
                        const newProj = [...(resume.data.projects || [])];
                        newProj[idx].name = e.target.value;
                        handleDataChange({ projects: newProj });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Tech Stack"
                      value={proj.tech || ''}
                      onChange={e => {
                        const newProj = [...(resume.data.projects || [])];
                        newProj[idx].tech = e.target.value;
                        handleDataChange({ projects: newProj });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                  </div>
                  <textarea 
                    placeholder="Description"
                    value={proj.description || ''}
                    onChange={e => {
                      const newProj = [...(resume.data.projects || [])];
                      newProj[idx].description = e.target.value;
                      handleDataChange({ projects: newProj });
                    }}
                    rows={2}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink resize-none"
                  />
                </div>
              ))}
            </div>
          </section>
        );
      case 'certifications':
        return (
          <section className="space-y-6">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <h2 className="text-xl font-bold">Certifications</h2>
              <button 
                onClick={() => handleDataChange({ 
                  certifications: [...resume.data.certifications, { name: '', issuer: '', description: '' }] 
                })}
                className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {resume.data.certifications?.map((cert, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                  <button 
                    onClick={() => {
                      const newCert = [...(resume.data.certifications || [])];
                      newCert.splice(idx, 1);
                      handleDataChange({ certifications: newCert });
                    }}
                    className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      placeholder="Certification Name"
                      value={cert.name || ''}
                      onChange={e => {
                        const newCert = [...(resume.data.certifications || [])];
                        newCert[idx].name = e.target.value;
                        handleDataChange({ certifications: newCert });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Issuer"
                      value={cert.issuer || ''}
                      onChange={e => {
                        const newCert = [...(resume.data.certifications || [])];
                        newCert[idx].issuer = e.target.value;
                        handleDataChange({ certifications: newCert });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                  </div>
                  <textarea 
                    placeholder="Description"
                    value={cert.description || ''}
                    onChange={e => {
                      const newCert = [...(resume.data.certifications || [])];
                      newCert[idx].description = e.target.value;
                      handleDataChange({ certifications: newCert });
                    }}
                    rows={2}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink resize-none"
                  />
                </div>
              ))}
            </div>
          </section>
        );
      case 'awards':
        return (
          <section className="space-y-6">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <h2 className="text-xl font-bold">Awards</h2>
              <button 
                onClick={() => handleDataChange({ 
                  awards: [...resume.data.awards, { name: '', organization: '', date: '' }] 
                })}
                className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-6">
              {resume.data.awards?.map((award, idx) => (
                <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                  <button 
                    onClick={() => {
                      const newAwards = [...(resume.data.awards || [])];
                      newAwards.splice(idx, 1);
                      handleDataChange({ awards: newAwards });
                    }}
                    className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      placeholder="Award Name"
                      value={award.name || ''}
                      onChange={e => {
                        const newAwards = [...(resume.data.awards || [])];
                        newAwards[idx].name = e.target.value;
                        handleDataChange({ awards: newAwards });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Issuing Organization"
                      value={award.organization || ''}
                      onChange={e => {
                        const newAwards = [...(resume.data.awards || [])];
                        newAwards[idx].organization = e.target.value;
                        handleDataChange({ awards: newAwards });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                    <input 
                      placeholder="Date Received"
                      value={award.date || ''}
                      onChange={e => {
                        const newAwards = [...(resume.data.awards || [])];
                        newAwards[idx].date = e.target.value;
                        handleDataChange({ awards: newAwards });
                      }}
                      className="bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  if (!resume) return <div className="min-h-screen bg-paper flex items-center justify-center text-ink">Loading...</div>;

  const SelectedTemplate = TEMPLATES.find(t => t.id === resume.templateId)?.component || ApexTemplate;

  return (
    <div className="min-h-screen bg-paper text-ink font-sans flex flex-col">
      {/* Top Bar */}
      <header className="bg-surface border-b border-line sticky top-0 z-50">
        <div className="mx-auto max-w-[1600px] px-4 h-14 flex items-center gap-2">
          <button onClick={() => navigate('/dashboard')} className="h-11 w-11 -ml-2 flex items-center justify-center rounded-xl hover:bg-sunken transition-colors" aria-label="Back to dashboard">
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <img src="/logo.jpg" alt="" className="w-8 h-8 rounded-lg object-cover ring-1 ring-line hidden sm:block" />
          <h1 className="text-base sm:text-lg font-bold truncate flex-1">{resume.data.name || 'Untitled resume'}</h1>

          {lastSaved && (
            <span className="text-xs text-muted hidden lg:block" role="status">Saved {lastSaved.toLocaleTimeString()}</span>
          )}
          <input type="file" accept=".docx" className="hidden" ref={fileInputRef} onChange={handleImport} aria-label="Import a DOCX resume" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="h-11 px-3 rounded-xl border border-line bg-surface text-sm font-semibold inline-flex items-center gap-2 hover:bg-sunken transition-colors disabled:opacity-50"
            aria-label="Import DOCX"
          >
            {isImporting ? <Loader2 className="animate-spin" size={18} aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
            <span className="hidden md:inline">{isImporting ? 'Importing' : 'Import'}</span>
          </button>
          <button
            onClick={saveResume}
            disabled={isSaving}
            className="h-11 px-3 rounded-xl border border-line bg-surface text-sm font-semibold inline-flex items-center gap-2 hover:bg-sunken transition-colors disabled:opacity-50"
            aria-label="Save"
          >
            <Save size={18} className={isSaving ? 'animate-spin' : ''} aria-hidden="true" />
            <span className="hidden md:inline">{isSaving ? 'Saving' : 'Save'}</span>
          </button>
          <button
            onClick={() => setShowAISettings(true)}
            className="h-11 w-11 rounded-xl border border-line bg-surface flex items-center justify-center hover:bg-sunken transition-colors"
            aria-label="How the free AI works"
          >
            <Sparkles size={18} className="text-accent" aria-hidden="true" />
          </button>

          <div className="relative">
            <button
              onClick={() => setExportOpen(o => !o)}
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              className="h-11 px-4 rounded-xl bg-ink text-paper text-sm font-bold inline-flex items-center gap-2 hover:bg-accent transition-colors"
            >
              <Download size={18} aria-hidden="true" /> <span className="hidden sm:inline">Export</span>
            </button>
            {exportOpen && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-52 bg-surface border border-line rounded-xl shadow-lift z-50 overflow-hidden">
                <button role="menuitem" onClick={() => { setExportOpen(false); handleExport('pdf'); }} className="w-full text-left px-4 h-12 hover:bg-sunken flex items-center gap-3 border-b border-line text-sm font-semibold">
                  <FileText size={16} className="text-danger" aria-hidden="true" /> PDF document
                </button>
                <button role="menuitem" onClick={() => { setExportOpen(false); handleExport('docx'); }} className="w-full text-left px-4 h-12 hover:bg-sunken flex items-center gap-3 text-sm font-semibold">
                  <FileText size={16} className="text-mist-ink" aria-hidden="true" /> Word document
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-line">
          <div role="tablist" aria-label="Editor views" className="mx-auto max-w-[1600px] px-4 py-2 flex gap-1">
            {([
              { id: 'edit', label: 'Edit', icon: <Edit3 size={16} aria-hidden="true" /> },
              { id: 'preview', label: 'Preview', icon: <Eye size={16} aria-hidden="true" /> },
              { id: 'ai', label: 'AI review', icon: <Sparkles size={16} aria-hidden="true" /> },
            ] as const).map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${activeTab === tab.id ? 'bg-ink text-paper' : 'text-muted hover:text-ink hover:bg-sunken'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Left Panel: Form */}
        <div className={`flex-1 overflow-y-auto p-8 custom-scrollbar ${activeTab !== 'edit' ? 'hidden lg:block' : ''}`}>
          <div className="max-w-3xl mx-auto space-y-12">
            {error && (
              <div className="bg-danger-soft border border-danger/30 p-4 rounded-xl flex items-start gap-3 text-danger">
                <AlertCircle className="shrink-0" size={20} />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Template Picker */}
            <section>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Layout className="text-accent" /> Template Style
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {TEMPLATES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setResume({ ...resume, templateId: t.id })}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${resume.templateId === t.id ? 'border-ink bg-tan/30' : 'border-line hover:border-white/30 bg-surface'}`}
                  >
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-muted mt-1">{t.description}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Personal Info */}
            <section className="space-y-6">
              <h2 className="text-xl font-bold border-b border-line pb-2">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Full Name *</label>
                  <input 
                    type="text" 
                    value={resume.data.name || ''}
                    onChange={e => handleDataChange({ name: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Professional Title</label>
                  <input 
                    type="text" 
                    value={resume.data.title || ''}
                    onChange={e => handleDataChange({ title: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                    placeholder="Software Engineer"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Email</label>
                  <input 
                    type="email" 
                    value={resume.data.email || ''}
                    onChange={e => handleDataChange({ email: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Phone</label>
                  <input 
                    type="text" 
                    value={resume.data.phone || ''}
                    onChange={e => handleDataChange({ phone: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-medium text-muted">Address / Location</label>
                  <input 
                    type="text" 
                    value={resume.data.address || ''}
                    onChange={e => handleDataChange({ address: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">LinkedIn URL</label>
                  <input 
                    type="text" 
                    value={resume.data.linkedin || ''}
                    onChange={e => handleDataChange({ linkedin: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">GitHub / Portfolio</label>
                  <input 
                    type="text" 
                    value={resume.data.github || ''}
                    onChange={e => handleDataChange({ github: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                  />
                </div>
              </div>
            </section>

            {/* About */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-line pb-2">Professional Summary</h2>
              <textarea 
                value={resume.data.about || ''}
                onChange={e => handleDataChange({ about: e.target.value })}
                rows={4}
                className="w-full bg-surface border border-line rounded-lg px-4 py-3 focus:border-ink outline-none transition-all resize-none"
                placeholder="Write a 2-3 sentence summary of your career and goals..."
              />
            </section>

            {/* Skills */}
            <section className="space-y-6">
              <h2 className="text-xl font-bold border-b border-line pb-2">Skills & Languages</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Technical Skills (comma separated)</label>
                  <textarea 
                    value={resume.data.technical_skills || ''}
                    onChange={e => handleDataChange({ technical_skills: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all resize-none"
                    placeholder="Python, React, SQL, etc."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Soft Skills (comma separated)</label>
                  <textarea 
                    value={resume.data.soft_skills || ''}
                    onChange={e => handleDataChange({ soft_skills: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all resize-none"
                    placeholder="Leadership, Communication, etc."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted">Languages (comma separated)</label>
                  <input 
                    type="text"
                    value={resume.data.languages || ''}
                    onChange={e => handleDataChange({ languages: e.target.value })}
                    className="w-full bg-surface border border-line rounded-lg px-4 py-2 focus:border-ink outline-none transition-all"
                    placeholder="English, Tamil, etc."
                  />
                </div>
              </div>
            </section>

            {/* Reorderable Sections */}
            <Reorder.Group 
              axis="y" 
              values={resume.data.sectionOrder || ['experience', 'education', 'projects', 'certifications', 'awards']} 
              onReorder={(newOrder) => handleDataChange({ sectionOrder: newOrder })}
              className="space-y-12"
            >
              {(resume.data.sectionOrder || ['experience', 'education', 'projects', 'certifications', 'awards']).map((sectionId) => (
                <Reorder.Item key={sectionId} value={sectionId} className="relative bg-paper">
                  <div className="absolute -left-8 top-2 cursor-grab active:cursor-grabbing p-1 hover:bg-sunken rounded text-muted hover:text-ink transition-colors">
                    <GripVertical size={20} />
                  </div>
                  {renderSection(sectionId)}
                </Reorder.Item>
              ))}
            </Reorder.Group>

            {/* Custom Sections */}
            <section className="space-y-6">
              <div className="flex justify-between items-center border-b border-line pb-2">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Layers className="text-accent" size={20} /> Custom Sections
                </h2>
                <button 
                  onClick={() => handleDataChange({ 
                    customSections: [...(resume.data.customSections || []), { title: '', content: '' }] 
                  })}
                  className="p-2 bg-tan/30 hover:bg-tan/40 text-accent rounded-lg transition-all"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="space-y-6">
                {resume.data.customSections?.map((section, idx) => (
                  <div key={idx} className="bg-surface p-6 rounded-xl border border-line space-y-4 relative group">
                    <button 
                      onClick={() => {
                        const newSections = [...(resume.data.customSections || [])];
                        newSections.splice(idx, 1);
                        handleDataChange({ customSections: newSections });
                      }}
                      className="absolute top-4 right-4 p-2 text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted">Section Title</label>
                        <input 
                          placeholder="e.g. Volunteer Experience, Publications, Awards"
                          value={section.title || ''}
                          onChange={e => {
                            const newSections = [...(resume.data.customSections || [])];
                            newSections[idx].title = e.target.value;
                            handleDataChange({ customSections: newSections });
                          }}
                          className="w-full bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted">Content (one per line)</label>
                        <textarea 
                          placeholder="List your items here..."
                          value={section.content || ''}
                          onChange={e => {
                            const newSections = [...(resume.data.customSections || [])];
                            newSections[idx].content = e.target.value;
                            handleDataChange({ customSections: newSections });
                          }}
                          rows={4}
                          className="w-full bg-surface border border-line rounded-lg px-4 py-2 outline-none focus:border-ink resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Activities */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-line pb-2">Activities & Achievements</h2>
              <textarea 
                value={resume.data.activities || ''}
                onChange={e => handleDataChange({ activities: e.target.value })}
                rows={4}
                className="w-full bg-surface border border-line rounded-lg px-4 py-3 focus:border-ink outline-none transition-all resize-none"
                placeholder="List your achievements (one per line)..."
              />
            </section>

            {/* Declaration */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-line pb-2">Declaration</h2>
              <textarea 
                value={resume.data.declaration || ''}
                onChange={e => handleDataChange({ declaration: e.target.value })}
                rows={3}
                className="w-full bg-surface border border-line rounded-lg px-4 py-3 focus:border-ink outline-none transition-all resize-none"
                placeholder="I hereby declare that..."
              />
            </section>
          </div>
        </div>

        {/* Right Panel: Preview / AI */}
        <div className={`flex-1 bg-sunken overflow-y-auto p-8 custom-scrollbar ${activeTab === 'edit' ? 'hidden lg:block' : ''}`}>
          <AnimatePresence mode="wait">
            {activeTab === 'ai' ? (
              <motion.div 
                key="ai"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="max-w-3xl mx-auto space-y-8"
              >
                <div className="bg-mist/60 border border-mist-ink/20 text-ink p-8 rounded-2xl relative overflow-hidden">
                  <div className="relative z-10 space-y-4">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">AI Resume Intelligence</h2>
                      <p className="opacity-90">Reviewed the way a real hiring manager would — honest feedback, and keywords drawn only from your own skills and experience. Free &amp; unlimited.</p>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2 block">
                        Job Description (optional) — paste it to tailor the review to a specific role
                      </label>
                      <textarea
                        value={jobDescription}
                        onChange={e => setJobDescription(e.target.value)}
                        rows={4}
                        placeholder="Paste the job description here to get keywords and feedback tailored to this role..."
                        className="w-full bg-surface border border-line rounded-xl px-4 py-3 outline-none focus:border-ink resize-none text-sm placeholder:text-muted"
                      />
                    </div>

                    <button
                      onClick={runAIAnalysis}
                      disabled={isAnalyzing}
                      className="h-12 px-6 bg-ink text-paper font-bold rounded-xl hover:bg-accent transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      <Sparkles size={20} className={isAnalyzing ? 'animate-spin' : ''} />
                      {isAnalyzing ? 'Analyzing...' : jobDescription.trim() ? 'Tailor to This Job' : 'Run New Analysis'}
                    </button>
                  </div>
                  <Sparkles className="absolute -right-8 -bottom-8 text-mist-ink/10" size={200} />
                </div>

                {analysis && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-surface p-6 rounded-2xl border border-line text-center">
                      <p className="text-muted text-sm mb-2">ATS Compatibility Score</p>
                      <p className={`text-5xl font-black ${analysis.atsScore > 80 ? 'text-ok' : analysis.atsScore > 50 ? 'text-accent' : 'text-danger'}`}>
                        {analysis.atsScore}%
                      </p>
                    </div>
                    <div className="bg-surface p-6 rounded-2xl border border-line text-center">
                      <p className="text-muted text-sm mb-2">Plagiarism Score</p>
                      <p className={`text-5xl font-black ${analysis.plagScore < 20 ? 'text-ok' : analysis.plagScore < 60 ? 'text-accent' : 'text-danger'}`}>
                        {analysis.plagScore}%
                      </p>
                      {analysis.plagScore > 60 && <p className="text-xs text-danger mt-2">Download blocked: Too high!</p>}
                    </div>

                    <div className="md:col-span-2 bg-surface p-6 rounded-2xl border border-line">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="text-ok" size={18} /> Key Suggestions</h3>
                      <ul className="space-y-3">
                        {analysis.suggestions?.map((s, i) => (
                          <li key={i} className="text-sm text-muted flex gap-3">
                            <span className="text-accent">•</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:col-span-2 bg-surface p-6 rounded-2xl border border-line">
                      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                        <h3 className="font-bold flex items-center gap-2"><Sparkles className="text-accent" size={18} /> Recommended Keywords</h3>
                        {!!analysis.keywordRecommendations?.length && (
                          <button
                            onClick={applyRecommendedKeywords}
                            className="px-4 py-2 bg-ink hover:bg-ink rounded-lg text-xs font-bold flex items-center gap-2 transition-all"
                          >
                            <Wand2 size={14} />
                            {keywordsApplied ? 'Applied to Skills ✓' : 'Apply to Resume'}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-muted mb-4">Grounded in your own listed skills and experience — one click adds them to your Technical Skills, no fabrication.</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywordRecommendations?.map((k, i) => (
                          <span key={i} className="px-3 py-1 bg-sunken rounded-full text-xs font-medium text-muted">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="flex justify-center"
              >
                <div className="origin-top transform scale-[0.6] sm:scale-[0.8] md:scale-100 transition-transform">
                  <SelectedTemplate 
                    data={resume.data} 
                    onItemClick={(item) => setPreviewItem(item)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <PreviewModal 
        isOpen={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || ''}
        subtitle={previewItem?.subtitle}
        content={previewItem?.content || ''}
        type={previewItem?.type || 'project'}
        link={previewItem?.link}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />

      <AISettingsModal isOpen={showAISettings} onClose={() => setShowAISettings(false)} />
    </div>
  );
}
