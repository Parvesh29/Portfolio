/**
 * All portfolio content lives here. Edit this file to update the site;
 * the components only render what they are given.
 */
import {
  BrainCircuit,
  BriefcaseBusiness,
  Bug,
  Code2,
  Database,
  FolderGit2,
  LayoutTemplate,
  Library,
  Search,
  Server,
  ShieldCheck,
  SquareTerminal,
  Wrench,
} from 'lucide-react';
import type {
  About,
  Certification,
  Education,
  Experience,
  NavItem,
  Profile,
  Project,
  SkillCategory,
  Stat,
} from '../types/portfolio';

export const profile: Profile = {
  name: 'Parvesh Kumar A',
  firstName: 'Parvesh',
  title: 'Software Engineer · Full Stack Developer',
  tagline: 'Full-stack web applications, from SQL to React, now with AI built in.',
  intro:
    'I build production web applications with C#, ASP.NET Core, React, TypeScript and Python FastAPI, and recently an AI-powered compliance assistant using RAG on Azure.',
  summary:
    'About 2 years of experience across REST API development, SQL optimisation, legacy migration to FastAPI and production support.',
  location: 'Bengaluru, Karnataka, India',
  email: 'parveshkumara001@gmail.com',
  resumeUrl: '/Parvesh_Kumar_A_Resume.pdf',
  resumeFileName: 'Parvesh_Kumar_A_Resume.pdf',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Parvesh29', icon: FolderGit2, handle: 'Parvesh29' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/parvesh-kumar-04bbb5232',
      icon: BriefcaseBusiness,
      handle: 'parvesh-kumar',
    },
    { label: 'LeetCode', href: 'https://leetcode.com/u/parvesh29/', icon: SquareTerminal, handle: 'parvesh29' },
  ],
};

export const navItems: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const stats: Stat[] = [
  { value: '~2 yrs', label: 'building production web apps' },
  { value: '30%', label: 'faster queries after SQL optimisation' },
  { value: '3-stage', label: 'AI evidence validation pipeline' },
  { value: '5', label: 'compliance frameworks covered in GRACE' },
];

export const about: About = {
  paragraphs: [
    'I am a software engineer at Joy IT Solutions, where I develop and maintain production web applications with C#, ASP.NET Core, React.js, TypeScript and SQL Server. My work spans REST APIs, database performance, debugging production issues and modernising legacy systems.',
    'On the Exdion InsurTech project I build broker-facing React interfaces, integrate .NET APIs, and migrated backend endpoints from ASP.NET Web API to Python FastAPI. Most recently I built GRACE, a proof-of-concept compliance assistant that uses RAG on PostgreSQL + pgvector with Azure AI Foundry.',
    'I started in mechanical engineering before moving into information technology, and I bring the same habit to software: understand how the system works, then make it reliable.',
  ],
  experienceYears: '~2',
  experienceDetail: '1 year 7 months full-time, plus a 6-month internship',
  interests: [
    'Full-stack web development',
    'API design and integration',
    'SQL performance tuning',
    'Legacy modernisation',
    'RAG and LLM-powered features',
    'AI-assisted development',
  ],
  // Edit this to match your own goals: it is not taken from the resume.
  careerGoal:
    'To keep growing as a full-stack engineer who builds reliable, AI-assisted products for real business workflows.',
  principles: [
    {
      title: 'Understand the problem first',
      description:
        'Work with business analysts and product managers to turn requirements into the right technical solution.',
      icon: Search,
    },
    {
      title: 'Find the root cause',
      description: 'Debug methodically through application and database layers instead of patching symptoms.',
      icon: Bug,
    },
    {
      title: 'Measure, then optimise',
      description:
        'Use joins, subqueries and query plans to make data access faster, like the 30% gain on production queries.',
      icon: Database,
    },
    {
      title: 'Ship tested, maintainable code',
      description:
        'Unit, integration and end-to-end tests, code reviews and clear standards, within Agile/Scrum teams.',
      icon: ShieldCheck,
    },
  ],
};

export const skillCategories: SkillCategory[] = [
  {
    title: 'Programming Languages',
    icon: Code2,
    skills: ['C#', 'TypeScript', 'JavaScript', 'Python', 'SQL', 'PL/SQL'],
  },
  {
    title: 'Frontend Development',
    icon: LayoutTemplate,
    skills: ['React.js', 'TypeScript', 'HTML5', 'CSS3', 'Responsive UI'],
  },
  {
    title: 'Backend Development',
    icon: Server,
    skills: ['ASP.NET Core', '.NET Web API', 'Python FastAPI', 'REST APIs', 'Background jobs'],
  },
  {
    title: 'Databases',
    icon: Database,
    skills: ['SQL Server', 'PostgreSQL', 'pgvector', 'Oracle', 'Stored procedures'],
  },
  {
    title: 'Frameworks and Libraries',
    icon: Library,
    skills: ['Entity Framework', 'SQLAlchemy', 'Celery', 'Tailwind CSS', 'Vite'],
  },
  {
    title: 'Tools and Technologies',
    icon: Wrench,
    skills: ['Azure App Service', 'Docker', 'IIS', 'Git', 'Azure DevOps', 'Unit & integration testing', 'Agile/Scrum'],
  },
  {
    title: 'AI Development Tools',
    icon: BrainCircuit,
    skills: ['Azure AI Foundry', 'RAG', 'Embeddings', 'Prompt engineering', 'GitHub Copilot', 'ChatGPT', 'Ollama', 'AntiGravity'],
  },
];

export const experiences: Experience[] = [
  {
    company: 'Joy IT Solutions',
    location: 'Bengaluru',
    role: 'Software Engineer',
    start: 'May 2025',
    end: 'Present',
    responsibilities: [
      'Develop and maintain production web applications using C#, ASP.NET Core, React.js, TypeScript and SQL Server.',
      'Develop and integrate RESTful APIs for frontend–backend communication and application workflows.',
      'Investigate and resolve application and database issues through debugging, root-cause analysis and performance optimisation.',
      'Participate in code reviews, unit testing and Agile/Scrum practices while following maintainable coding standards.',
      'Collaborate with cross-functional teams to understand requirements, implement features, test changes and support deployments.',
    ],
    contributions: [
      'Reduced query execution time by 30% by optimising SQL with joins, subqueries and inline views.',
      'Migrated backend endpoints from ASP.NET Web API to Python FastAPI as part of a legacy re-architecture.',
      'Built GRACE, an AI-powered compliance assistant proof of concept.',
    ],
    technologies: ['C#', 'ASP.NET Core', 'React.js', 'TypeScript', 'SQL Server', 'Python FastAPI', 'Azure DevOps'],
  },
  {
    company: 'Joy IT Solutions',
    location: 'Coimbatore',
    role: 'Associate Trainee',
    type: 'Internship',
    start: 'Nov 2024',
    end: 'Apr 2025',
    responsibilities: [
      'Worked with SQL, JavaScript, Oracle SQL and PL/SQL as part of project and production-oriented training.',
      'Assisted with debugging, testing, technical documentation and code reviews.',
    ],
    contributions: ['Developed stored procedures and optimised SQL queries for application data processing.'],
    technologies: ['SQL', 'Oracle SQL', 'PL/SQL', 'JavaScript'],
  },
];

export const projects: Project[] = [
  {
    name: 'GRACE',
    subtitle: 'AI-powered GRC enterprise assistant',
    period: 'Nov 2026',
    visibility: 'Proof of concept',
    overview:
      'A proof-of-concept AI platform that guides organisations from scoping to audit readiness for ISO 27001, SOC 2, HIPAA, EcoVadis and CDP through a maturity questionnaire, evidence validation and an automated gap report.',
    problem:
      'Preparing for compliance audits means working out which frameworks apply, checking whether policies are adequate, and planning fixes. GRACE turns that into one guided journey with AI-assisted review.',
    contributions: [
      'Built the end-to-end compliance journey in FastAPI and React: industry scoping, AI-recommended frameworks, maturity questionnaire, evidence upload and gap report.',
      'Implemented a 3-stage evidence validation pipeline (file integrity, LLM content review, required sections and approvals) that flags unrelated or outdated content.',
      'Built a RAG pipeline on PostgreSQL + pgvector with Gemini embeddings and Azure AI Foundry (GPT-4.1-mini) to ground AI answers in framework content.',
      'Exposed a rate-limited, API-key-secured external REST API for evidence checks, question generation and semantic search.',
      'Contributed to a production-readiness review and the follow-up security-hardening fixes.',
    ],
    features: [
      'EcoVadis and CDP sustainability assessments with 55+ EcoVadis questions',
      'Quantitative ESG data feeding weighted readiness scoring',
      'Gap reports with blockers, quick wins and a 90-day roadmap',
      'Export to PDF, Word and Excel',
    ],
    technologies: [
      'Python',
      'FastAPI',
      'SQLAlchemy',
      'React',
      'TypeScript',
      'Vite',
      'Tailwind',
      'PostgreSQL',
      'pgvector',
      'Azure AI Foundry',
      'Gemini embeddings',
      'Azure App Service',
      'Docker',
    ],
  },
  {
    name: 'Exdion',
    subtitle: 'InsurTech platform for U.S. P&C insurance',
    period: 'Apr 2025 – Present',
    visibility: 'Client project',
    overview:
      'A technology solution for the U.S. Property and Casualty insurance domain, supporting broker workflows and the modernisation of application processes.',
    problem:
      'Brokers handle document-heavy, spreadsheet-driven workflows on legacy systems. The project streamlines data entry and document processing while re-architecting the backend.',
    contributions: [
      'Developed responsive React.js interfaces and reusable components for broker-facing workflows.',
      'Implemented and integrated RESTful APIs using .NET, ASP.NET Core and Entity Framework.',
      'Migrated backend endpoints from ASP.NET Web API to Python FastAPI as part of a legacy re-architecture.',
      'Implemented asynchronous background processing with Celery for long-running, distributed tasks.',
      'Contributed to unit, integration and end-to-end testing, and worked with BAs and PMs to translate requirements.',
    ],
    features: [
      'Excel component functionality to streamline data entry',
      'OCR document upload for document-based processing',
      'Background processing for long-running tasks',
      'Hosted on IIS, with Git and Azure DevOps workflows',
    ],
    technologies: [
      'React.js',
      'TypeScript',
      'C#',
      'ASP.NET Core Web API',
      'Entity Framework',
      'Python FastAPI',
      'SQL Server',
      'Celery',
      'IIS',
      'Azure DevOps',
    ],
  },
];

export const education: Education[] = [
  {
    degree: 'B.Tech in Information Technology',
    institution: 'Sri Krishna College of Engineering and Technology',
    location: 'Coimbatore',
    start: 'Jun 2021',
    end: 'Jul 2024',
    score: 'CGPA 6.7',
  },
  {
    degree: 'Diploma in Mechanical Engineering',
    institution: 'Thiagarajar Polytechnic College',
    location: 'Salem',
    start: 'Mar 2018',
    end: 'Apr 2021',
    score: '88.4%',
  },
];

export const certifications: Certification[] = [
  { name: 'C# Programming', issuer: 'Udemy', date: 'Mar 2025' },
  { name: 'Full Stack Web Development – MERN Stack', issuer: 'Unstop', date: 'Aug 2024' },
  { name: 'Java Programming Fundamentals', issuer: 'Infosys Springboard', date: 'Sep 2023' },
];
