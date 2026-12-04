export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  grade: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  duration: string;
  bullets: string; // Newline separated
}

export interface ProjectEntry {
  name: string;
  tech: string;
  description: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  description: string;
}

export interface AwardEntry {
  name: string;
  organization: string;
  date: string;
}

export interface CustomSectionEntry {
  title: string;
  content: string;
}

export interface ResumeData {
  name: string;
  title: string;
  phone: string;
  email: string;
  address: string;
  linkedin: string;
  github: string;
  about: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  technical_skills: string; // Comma separated
  soft_skills: string; // Comma separated
  languages: string; // Comma separated
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  awards: AwardEntry[];
  activities: string; // Newline separated
  customSections?: CustomSectionEntry[];
  declaration: string;
  sectionOrder?: string[];
}

export interface AIAnalysis {
  atsScore: number;
  plagScore: number;
  suggestions: string[];
  keywordRecommendations: string[];
  sectionAnalysis: {
    [key: string]: { score: number; feedback: string };
  };
}

export interface Resume {
  id: string;
  userId: string;
  data: ResumeData;
  templateId: string;
  createdAt: any;
  updatedAt: any;
  analysis?: AIAnalysis;
  isExported?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  isPremium: boolean;
  resumesCreated: number;
  credits: number;
  aiCallsToday: number;
  aiCallsDate: string;
  role: 'user';
}

export interface UsageTracking {
  userId: string;
  lastAnalysisAt: any;
  analysisCount: number;
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
  isActive: boolean;
  createdAt: any;
}
