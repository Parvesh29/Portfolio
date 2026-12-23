import type { LucideIcon } from 'lucide-react';

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Short text shown next to the icon, e.g. a username. */
  handle?: string;
}

export interface Profile {
  name: string;
  firstName: string;
  title: string;
  tagline: string;
  intro: string;
  summary: string;
  location: string;
  email: string;
  resumeUrl: string;
  resumeFileName: string;
  socials: SocialLink[];
}

export interface Stat {
  value: string;
  label: string;
}

export interface Principle {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface About {
  paragraphs: string[];
  experienceYears: string;
  experienceDetail: string;
  interests: string[];
  careerGoal: string;
  principles: Principle[];
}

export interface SkillCategory {
  title: string;
  icon: LucideIcon;
  skills: string[];
}

export interface Experience {
  company: string;
  location: string;
  role: string;
  type?: string;
  start: string;
  end: string;
  responsibilities: string[];
  contributions: string[];
  technologies: string[];
}

export interface Project {
  name: string;
  subtitle: string;
  period: string;
  /** Shown as a badge, e.g. "Client project" or "Proof of concept". */
  visibility: string;
  overview: string;
  problem: string;
  contributions: string[];
  features: string[];
  technologies: string[];
  /** Only set these when a public link genuinely exists. */
  repoUrl?: string;
  liveUrl?: string;
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  start: string;
  end: string;
  score: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

export interface NavItem {
  id: string;
  label: string;
}
