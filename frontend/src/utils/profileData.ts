// frontend/src/utils/profileData.ts

export interface SkillItem {
  name: string;
  projectContext: string;
  testSetup?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  themeColor: string; // Tailwind color theme: 'amber' | 'emerald' | 'cyan' | 'violet' | 'rose'
  glowColor: string;
  iconName: 'Brain' | 'Monitor' | 'Server' | 'Cloud' | 'Database' | 'Wrench';
  skills: SkillItem[];
}

export interface MetricItem {
  label: string;
  value: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  category: 'professional' | 'internship';
  themeColor: string;
  glowColor: string;
  highlights: string[];
  technicalExposure: string[];
  metrics?: MetricItem[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
  focusAreas: string[];
}

export interface CommunityItem {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  type: 'Community Role' | 'Hackathons & Prototyping';
  themeColor: string;
  highlights: string[];
  stack: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issuerDetail?: string;
  date: string;
  duration?: string;
  score?: string;
  referenceLabel?: string;
  referenceCode?: string;
  status: 'Completed' | 'In progress';
  credentialUrl?: string;
  themeColor: string;
  glowColor: string;
  skillsExposure: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    subtitle: 'Agentic workflows, CV & time-series',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    iconName: 'Brain',
    skills: [
      {
        name: 'Bounded Agent Tool-Calling & Evaluation',
        projectContext: 'AgentBench Lite: 15/31 → 18/31 tasks in deterministic MockModel benchmark with bounded retries',
        testSetup: 'Python 3.11+ (tested on 3.12.10), pytest fault-injection suite'
      },
      {
        name: 'Computer Vision & Sequence Modeling',
        projectContext: 'Image Captioning: CNN-LSTM vs ViT evaluated on Flickr8k, BLEU-4 17.47 → 22.17',
        testSetup: 'PyTorch evaluation pipeline on Flickr8k validation split'
      },
      {
        name: 'Local RAG & Hybrid Retrieval',
        projectContext: 'Local-RAG & Mastra Sentinel: Python 3.12 hybrid retrieval and Qdrant runbook lookup',
        testSetup: 'FastEmbed / Ollama local embeddings & SQLite FTS5 + RRF ranking in Recall-OS'
      },
      {
        name: 'Time-Series Commodity Forecasting',
        projectContext: 'AgriCast-AI: APMC commodity forecasting benchmarked at 12.58% MAPE',
        testSetup: 'Statsmodels SARIMA evaluation over historical APMC price series'
      }
    ]
  },
  {
    id: 'frontend',
    title: 'Frontend Engineering',
    subtitle: 'Interactive web applications & UI',
    themeColor: 'amber',
    glowColor: '#f59e0b',
    iconName: 'Monitor',
    skills: [
      {
        name: 'React 19 & TypeScript',
        projectContext: 'Study Buddy (AICTE & IBM SkillsBuild) & GitOps WarRoom interactive workspaces',
        testSetup: 'TypeScript strict type checking, Vite builds, and Vitest + Testing Library'
      },
      {
        name: 'Interactive Graph & Visualization UI',
        projectContext: 'GitOps WarRoom: 14 interactive Git scenarios with an in-browser commit DAG visualizer',
        testSetup: 'Canvas/SVG graph rendering and in-memory commit tree simulation'
      },
      {
        name: 'Tailwind CSS & Accessible Components',
        projectContext: 'Responsive portfolio architecture and Study Buddy student dashboard',
        testSetup: 'Semantic HTML landmarks, keyboard navigation, and reduced-motion support'
      }
    ]
  },
  {
    id: 'backend',
    title: 'Backend Engineering',
    subtitle: 'REST APIs, Python services & debugging',
    themeColor: 'emerald',
    glowColor: '#10b981',
    iconName: 'Server',
    skills: [
      {
        name: 'Python & FastAPI Services',
        projectContext: 'Mastra Sentinel log ingestion, incident creation, and VoiceKisan intent routing',
        testSetup: 'Typed JSON contracts, Pydantic validation, and pytest endpoint tests'
      },
      {
        name: 'Enterprise REST API Integration & Debugging',
        projectContext: 'XCEL Corp: REST payload validation, root-cause defect reproduction, and regression checks',
        testSetup: 'Automated API contract verification and end-to-end log tracing'
      },
      {
        name: 'Document Processing & Multimodal Pipelines',
        projectContext: 'Study Buddy PDF/DOCX extraction and VoiceKisan STT-to-TTS speech integration',
        testSetup: 'Client-side PDF.js / Mammoth streams and regional audio pipeline tests'
      }
    ]
  },
  {
    id: 'databases',
    title: 'Databases & Vector Stores',
    subtitle: 'Relational persistence & hybrid search',
    themeColor: 'rose',
    glowColor: '#f43f5e',
    iconName: 'Database',
    skills: [
      {
        name: 'PostgreSQL & Supabase (RLS)',
        projectContext: 'Study Buddy user study plans and Mastra Sentinel incident state persistence',
        testSetup: 'Row-level security policies and transactional state updates'
      },
      {
        name: 'SQLite FTS5 & Local Vector Search',
        projectContext: 'Recall-OS local-first personal knowledge index with hybrid full-text + vector (RRF)',
        testSetup: 'SQLite FTS5 BM25 combined with dense vector cosine similarity'
      },
      {
        name: 'Qdrant & ChromaDB',
        projectContext: 'Mastra Sentinel operational runbook retrieval and Local-RAG document indexing',
        testSetup: 'Local containerized vector indexing and metadata filtering'
      }
    ]
  },
  {
    id: 'cloud-devops',
    title: 'Cloud, Containers & Tooling',
    subtitle: 'Reproducible builds & verification',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    iconName: 'Cloud',
    skills: [
      {
        name: 'Docker & Local Service Orchestration',
        projectContext: 'Mastra Sentinel multi-service setup (FastAPI, Qdrant, PostgreSQL, Ollama)',
        testSetup: 'Docker Compose multi-container workflows'
      },
      {
        name: 'Git Workflows & CI Verification',
        projectContext: 'GitOps WarRoom recovery scenarios and automated lint/build/test pipelines',
        testSetup: 'GitHub Actions, Vitest, pytest, and ESLint checks'
      },
      {
        name: 'Google Cloud & Developer Tooling',
        projectContext: 'Google ADK multi-agent experimentation and Gemini API integrations',
        testSetup: 'Cloud Run & Gemini structured JSON output pipelines'
      }
    ]
  }
];

export const experienceTimeline: ExperienceItem[] = [
  {
    id: 'xcel-corp-trainee',
    role: 'Software Trainee Engineer',
    company: 'XCEL Corp',
    location: 'Bengaluru, India',
    period: 'Sep 2026 – Present',
    category: 'professional',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    highlights: [
      'Develop and validate enterprise REST API integrations by defining JSON payloads, enforcing strict API contracts, and testing edge-case failure scenarios.',
      'Lead root-cause debugging for production defects by reproducing failures, tracing end-to-end request logs, and verifying fixes through automated regression testing.',
      'Partner with engineering teams to standardize error handling, resilience patterns, and technical integration documentation.'
    ],
    technicalExposure: ['Python', 'FastAPI', 'REST APIs', 'PostgreSQL', 'Docker', 'Regression Testing', 'Debugging'],
    metrics: [
      { label: 'Focus', value: 'REST APIs & Debugging' },
      { label: 'Status', value: 'Active' }
    ]
  },
  {
    id: 'ibm-skillsbuild-aicte',
    role: 'AI & Machine Learning Intern',
    company: 'Edunet Foundation – AICTE & IBM SkillsBuild',
    location: 'Remote, India',
    period: 'Jan 2026 – Feb 2026',
    category: 'internship',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    highlights: [
      'Built data preparation and cleaning pipelines in Python to structure multi-subject academic datasets for repeatable machine-learning and LLM workflows.',
      'Shipped Study Buddy (AICTE-Batch-7-Study_Buddy) using React 19, Vite, Supabase PostgreSQL, and Gemini APIs to deliver personalized study plans, flashcards, and adaptive quizzes.',
      'Evaluated structured prompt outputs and integrated PDF/Word document parsing into the student workflow.'
    ],
    technicalExposure: ['Google Gemini API', 'Supabase (PostgreSQL)', 'React 19', 'Vite', 'Tailwind CSS v4', 'Python', 'PDF.js / Mammoth'],
    metrics: [
      { label: 'Capstone', value: 'Study Buddy' },
      { label: 'Duration', value: 'Jan – Feb 2026' }
    ]
  }
];

export const educationList: EducationItem[] = [
  {
    id: 'tjit-be-cse',
    degree: 'B.E. in Computer Science and Engineering',
    institution: 'T. John Institute of Technology',
    location: 'Bengaluru, Karnataka, India',
    period: '2023 – 2027 (Expected)',
    score: '8.78 / 10 CGPA',
    focusAreas: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Machine Learning & Computer Vision',
      'Software Engineering & APIs'
    ]
  }
];

export const communityAndHackathons: CommunityItem[] = [
  {
    id: 'agentbassador-ai-house',
    title: 'Agentbassador – Bengaluru Chapter',
    organization: 'AI House',
    location: 'Bengaluru, India',
    period: '2026 – Present',
    type: 'Community Role',
    themeColor: 'emerald',
    highlights: [
      'Facilitate technical discovery sessions and agentic AI architecture walkthroughs for developers in Bengaluru.',
      'Synthesize builder feedback on multi-agent workflows, tool-calling failure modes, and local developer ergonomics.'
    ],
    stack: ['Agentic AI', 'Technical Discovery', 'Multi-Agent Walkthroughs', 'Builder Feedback']
  },
  {
    id: 'hackathon-multi-agent',
    title: 'Agentic Systems & Hackathon Prototypes',
    organization: 'Hackathons & Applied Prototyping',
    location: 'Bengaluru, India',
    period: '2025 – 2026',
    type: 'Hackathons & Prototyping',
    themeColor: 'cyan',
    highlights: [
      'Built the Mastra Sentinel prototype supporting log ingestion, incident creation, live dashboard updates, and Qdrant runbook retrieval with recommended remediation actions (no auto-execution).',
      'Experimented with Google ADK multi-agent orchestration patterns, tool boundaries, and persistent state handling.'
    ],
    stack: ['Mastra', 'Google ADK', 'FastAPI', 'Qdrant', 'PostgreSQL', 'Docker']
  }
];

export const certificationsList: CertificationItem[] = [
  {
    id: 'nptel-deep-learning-iit-ropar',
    name: 'Deep Learning — IIT Ropar (NPTEL)',
    issuer: 'NPTEL • IIT Ropar',
    issuerDetail: 'Indian Institute of Technology Ropar / Certified by IIT Madras',
    date: 'Jul–Oct 2026',
    duration: '12-week course, 4 Academic Credits',
    score: '50% (Proctored Exam + Online Assignments)',
    referenceLabel: 'Roll No',
    referenceCode: 'NPTEL26CS138S452108746',
    status: 'Completed',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    skillsExposure: ['Deep Learning', 'Neural Networks', 'Backpropagation']
  },
  {
    id: 'nptel-ml-iit-madras',
    name: 'Introduction to Machine Learning — IIT Madras (NPTEL)',
    issuer: 'NPTEL • IIT Madras',
    issuerDetail: 'Indian Institute of Technology Madras',
    date: 'Jan–Apr 2026',
    duration: '12-week course, 4 Academic Credits',
    score: '54% (Assignments: 23.6/25, Proctored Exam: 30.62/75)',
    referenceLabel: 'Roll No',
    referenceCode: 'NPTEL26CS74S150202439',
    status: 'Completed',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    skillsExposure: ['Machine Learning', 'Supervised Learning', 'Model Evaluation']
  },
  {
    id: 'nptel-dsa-java',
    name: 'Data Structure and Algorithms using Java — NPTEL (IIT)',
    issuer: 'NPTEL • IIT',
    issuerDetail: 'Indian Institutes of Technology',
    date: 'Jul–Dec 2025',
    duration: '12-week course',
    score: '57%',
    referenceLabel: 'Course Code',
    referenceCode: 'noc25-cs148',
    status: 'Completed',
    themeColor: 'emerald',
    glowColor: '#10b981',
    skillsExposure: ['Java', 'Data Structures', 'Algorithms']
  },
  {
    id: 'nptel-cloud-computing',
    name: 'Cloud Computing — NPTEL (IIT)',
    issuer: 'NPTEL • IIT',
    issuerDetail: 'Indian Institutes of Technology',
    date: 'Jan–Apr 2025',
    duration: '12-week course',
    score: '58%',
    referenceLabel: 'Course Code',
    referenceCode: 'noc25-cs11',
    status: 'Completed',
    themeColor: 'amber',
    glowColor: '#f59e0b',
    skillsExposure: ['Cloud Computing', 'Distributed Systems', 'Virtualization']
  },
  {
    id: 'gcp-foundations',
    name: 'Google Cloud Computing Foundations',
    issuer: 'Google Cloud',
    date: '2026',
    status: 'Completed',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    skillsExposure: ['Cloud Infrastructure', 'Google Cloud Platform', 'Cloud Run', 'BigQuery', 'Networking']
  },
  {
    id: 'aws-ai-programmer',
    name: 'AWS AI Programmer Nanodegree',
    issuer: 'Udacity / AWS',
    date: '2026',
    status: 'In progress',
    themeColor: 'amber',
    glowColor: '#f59e0b',
    skillsExposure: ['Deep Learning', 'PyTorch', 'Computer Vision', 'Generative AI', 'Python']
  },
  {
    id: 'azure-fundamentals',
    name: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
    issuer: 'Microsoft',
    date: '2024',
    status: 'Completed',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    skillsExposure: ['Cloud Architecture', 'Azure Services', 'Network Security', 'Identity & Access']
  },
  {
    id: 'google-ai-essentials',
    name: 'Google Certified: AI Essentials',
    issuer: 'Google',
    date: '2024',
    status: 'Completed',
    themeColor: 'emerald',
    glowColor: '#10b981',
    skillsExposure: ['Generative AI Tools', 'LLM Prompt Strategies', 'AI Ethics', 'Productivity Workflows']
  },
  {
    id: 'ibm-skillsbuild-ai',
    name: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    date: '2026',
    status: 'Completed',
    themeColor: 'rose',
    glowColor: '#f43f5e',
    skillsExposure: ['AI Engineering', 'Supervised Learning', 'NLP & Embeddings', 'AI Evaluation']
  }
];
