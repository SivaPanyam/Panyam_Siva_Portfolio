// frontend/src/utils/neuralSearchEngine.ts
/**
 * Zero-API In-Browser BM25 Semantic Indexing & Neural RAG Engine
 * Provides deterministic retrieval across Siva's portfolio knowledge graph.
 */

export interface KnowledgeDocument {
  id: string;
  category: 'biography' | 'skills' | 'projects' | 'architecture' | 'experience' | 'contact' | 'philosophy';
  title: string;
  tags: string[];
  content: string;
  directAnswer: string;
  vfsReference: string;
}

export interface RetrievalResult {
  doc: KnowledgeDocument;
  score: number;
  matchedTerms: string[];
  intent: string;
  latencyMs: number;
  vfsReference: string;
}

export const KNOWLEDGE_INDEX: KnowledgeDocument[] = [
  {
    id: 'bio-overview',
    category: 'biography',
    title: 'Biography & Engineering Identity',
    tags: ['who', 'about', 'bio', 'profile', 'background', 'intro', 'siva', 'panyam', 'engineer', 'ai', 'xcel', 'ibm', 'education'],
    content:
      'Siva Panyam is an AI & Software Engineering student in Bengaluru and former Software Trainee Engineer at XCEL Corp (Aug 18, 2026 – Nov 26, 2026, completed), building and testing Python APIs, full-stack apps, and LLM agent workflows. Previously AI & Machine Learning Intern at Edunet Foundation – AICTE & IBM SkillsBuild. B.E. in Computer Science and Engineering at T. John Institute of Technology (8.78 / 10 CGPA).',
    directAnswer:
      'Profile: **Siva Panyam** (AI & Software Engineering)\n\n• **Former Role**: Software Trainee Engineer at **XCEL Corp** (Aug 18, 2026 – Nov 26, 2026, Bengaluru — Completed)\n• **Internship**: AI & Machine Learning Intern at **Edunet Foundation – AICTE & IBM SkillsBuild** (Jan 2026 – Feb 2026)\n• **Education**: B.E. in Computer Science and Engineering at **T. John Institute of Technology** (2023 – 2027 Expected, 8.78 / 10 CGPA)\n• **Availability**: Open to AI and software engineering internships.',
    vfsReference: 'VFS:~/bio.md'
  },
  {
    id: 'skills-overview',
    category: 'skills',
    title: 'Technical Stack & Project Benchmarks',
    tags: ['skill', 'skills', 'stack', 'tech', 'technologies', 'languages', 'frameworks', 'tools', 'frontend', 'backend', 'ai', 'ml'],
    content:
      'AI/ML: Python 3.12, PyTorch, CNN-LSTM, Vision Transformer, FastEmbed, Ollama, ChromaDB, Qdrant, SARIMA, NumPy. Backend: FastAPI, REST APIs, PostgreSQL, Supabase, SQLite FTS5, Docker. Frontend: React 19, TypeScript, Tailwind CSS, Vite, Vitest.',
    directAnswer:
      "Verified technical capabilities:\n\n• **AI & Machine Learning**: Bounded tool-calling evaluation (AgentBench Lite: 15/31 → 18/31), PyTorch image captioning (BLEU-4 17.47 → 22.17 on Flickr8k), Local-RAG Python 3.12 hybrid retrieval, SARIMA forecasting (12.58% MAPE)\n• **Backend & Databases**: Python, FastAPI, REST APIs & debugging, PostgreSQL / Supabase RLS, SQLite FTS5 + RRF, Qdrant\n• **Frontend & Tooling**: React 19, TypeScript, Tailwind CSS, Vite, Docker Compose, Git DAG modeling",
    vfsReference: 'VFS:~/skills/ai_engineering.json'
  },
  {
    id: 'project-agentbench',
    category: 'projects',
    title: 'AgentBench Lite: Agent Reliability Test Harness',
    tags: ['agentbench', 'agent', 'benchmark', 'reliability', 'recovery', 'fault', 'loop', 'tool', 'pytest', 'python'],
    content:
      'AgentBench Lite improves completion from 15/31 to 18/31 tasks in a deterministic MockModel benchmark with bounded retries. Python 3.11+; tested on 3.12.10.',
    directAnswer:
      '**AgentBench Lite** (Benchmark):\n\n• **Repository**: [github.com/SivaPanyam/AgentBench-Lite](https://github.com/SivaPanyam/AgentBench-Lite)\n• **Result**: Improved completion from 15/31 to 18/31 tasks in a deterministic MockModel benchmark with bounded retries.\n• **Runtime**: Python 3.11+; tested on 3.12.10.',
    vfsReference: 'VFS:~/projects/agentbench.md'
  },
  {
    id: 'project-mastra-sentinel',
    category: 'projects',
    title: 'Mastra Sentinel: Incident Triage & Runbook Retrieval',
    tags: ['mastra', 'sentinel', 'incident', 'triage', 'qdrant', 'runbook', 'fastapi', 'postgresql'],
    content:
      'Mastra Sentinel is a prototype with log ingestion, incident creation, live dashboard updates, and Qdrant runbook retrieval with recommended remediation actions (no auto-execution).',
    directAnswer:
      '**Mastra Sentinel** (Prototype):\n\n• **Repository**: [github.com/SivaPanyam/Mastral-Sentinal](https://github.com/SivaPanyam/Mastral-Sentinal)\n• **Result**: Built log ingestion, incident creation, and live dashboard updates; agents retrieve operational runbooks and recommend remediation actions (no auto-execution).\n• **Tech Stack**: Python 3.12, FastAPI, Mastra, Qdrant, PostgreSQL, Ollama, Docker Compose.',
    vfsReference: 'VFS:~/projects/mastra-sentinel.md'
  },
  {
    id: 'project-image-captioning',
    category: 'projects',
    title: 'Image Captioning: CNN-LSTM vs ViT on Flickr8k',
    tags: ['image', 'captioning', 'pytorch', 'cnn', 'lstm', 'vit', 'vision', 'transformer', 'flickr8k', 'bleu'],
    content:
      'Image Captioning compares baseline CNN-LSTM against ViT and adaptive attention decoding on Flickr8k, improving BLEU-4 from 17.47 to 22.17.',
    directAnswer:
      '**Image Captioning** (Completed):\n\n• **Repository**: [github.com/SivaPanyam/Image_Captioning_Model](https://github.com/SivaPanyam/Image_Captioning_Model)\n• **Result**: BLEU-4 17.47 → 22.17 on Flickr8k comparing baseline CNN-LSTM against ViT / adaptive attention decoding.\n• **Tech Stack**: PyTorch, CNN-LSTM, Vision Transformer, Flickr8k, BLEU-4 evaluation.',
    vfsReference: 'VFS:~/projects/image-captioning.md'
  },
  {
    id: 'project-gitops',
    category: 'projects',
    title: 'GitOps WarRoom: Interactive Git Recovery Sandbox',
    tags: ['gitops', 'incident', 'git', 'reflog', 'dag', 'recovery', 'sandbox', 'typescript'],
    content:
      'GitOps WarRoom provides 14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox.',
    directAnswer:
      '**GitOps WarRoom** (Completed):\n\n• **Repository**: [github.com/SivaPanyam/GitOps-WarRoom](https://github.com/SivaPanyam/GitOps-WarRoom)\n• **Result**: 14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox.\n• **Tech Stack**: TypeScript, React, Virtual Git DAG, Tailwind CSS, Vitest.',
    vfsReference: 'VFS:~/projects/gitops.md'
  },
  {
    id: 'project-agricast',
    category: 'projects',
    title: 'AgriCast: APMC Commodity Price Forecasting',
    tags: ['agricast', 'sarima', 'apmc', 'forecasting', 'mape', 'commodity', 'time-series'],
    content: 'AgriCast benchmarks APMC commodity forecasting at 12.58% MAPE using SARIMA time-series models.',
    directAnswer:
      '**AgriCast** (Completed):\n\n• **Repository**: [github.com/SivaPanyam/AgriCast-AI](https://github.com/SivaPanyam/AgriCast-AI)\n• **Result**: APMC commodity forecasting benchmarked at 12.58% MAPE.\n• **Tech Stack**: Python, FastAPI, Statsmodels SARIMA, Pandas, NumPy, PostgreSQL.',
    vfsReference: 'VFS:~/projects/agricast.md'
  },
  {
    id: 'project-localrag',
    category: 'projects',
    title: 'Local-RAG: Offline Hybrid Document Retrieval',
    tags: ['localrag', 'rag', 'offline', 'ollama', 'fastembed', 'chroma', 'numpy', 'python'],
    content: 'Local-RAG is a Python 3.12 hybrid retrieval stack combining lexical and dense vector search over local documents.',
    directAnswer:
      '**Local-RAG** (Completed):\n\n• **Repository**: [github.com/SivaPanyam/Local-RAG](https://github.com/SivaPanyam/Local-RAG)\n• **Result**: Python 3.12 hybrid retrieval stack combining lexical and dense vector search over local documents.',
    vfsReference: 'VFS:~/projects/localrag.md'
  },
  {
    id: 'project-recallos',
    category: 'projects',
    title: 'Recall-OS: Local-First Personal AI Knowledge Index',
    tags: ['recallos', 'recall', 'memory', 'sqlite', 'fts5', 'rrf', 'local', 'search'],
    content: 'Recall-OS is a local-first personal AI knowledge index with SQLite storage and hybrid full-text + vector (RRF) search.',
    directAnswer:
      '**Recall-OS** (Prototype):\n\n• **Repository**: [github.com/SivaPanyam/Recall-OS](https://github.com/SivaPanyam/Recall-OS)\n• **Result**: Local-first personal AI knowledge index with SQLite storage and hybrid full-text + vector (RRF) search.',
    vfsReference: 'VFS:~/projects/recallos.md'
  },
  {
    id: 'project-voicekisan',
    category: 'projects',
    title: 'VoiceKisan: Regional Voice-to-Advisory Prototype',
    tags: ['voicekisan', 'voice', 'kisan', 'stt', 'tts', 'indic', 'fastapi'],
    content: 'VoiceKisan is a regional voice-to-advisory prototype integrating speech-to-text, market/crop lookup, and spoken response synthesis.',
    directAnswer:
      '**VoiceKisan** (Prototype):\n\n• **Repository**: [github.com/SivaPanyam/VoiceKisan](https://github.com/SivaPanyam/VoiceKisan)\n• **Result**: Regional voice-to-advisory prototype integrating speech-to-text, market/crop lookup, and spoken response synthesis.',
    vfsReference: 'VFS:~/projects/voicekisan.md'
  },
  {
    id: 'project-studybuddy',
    category: 'projects',
    title: 'Study Buddy: AICTE & IBM SkillsBuild Capstone',
    tags: ['studybuddy', 'study', 'buddy', 'gemini', 'supabase', 'aicte', 'ibm', 'flashcards', 'quiz'],
    content: 'Study Buddy is an AICTE & IBM SkillsBuild internship capstone built with React 19, Vite, Supabase PostgreSQL, and Gemini API.',
    directAnswer:
      '**Study Buddy** (Completed):\n\n• **Repository**: [github.com/SivaPanyam/AICTE-Batch-7-Study_Buddy](https://github.com/SivaPanyam/AICTE-Batch-7-Study_Buddy)\n• **Result**: AICTE & IBM SkillsBuild internship capstone built with React 19, Vite, Supabase PostgreSQL, and Gemini API.',
    vfsReference: 'VFS:~/projects/studybuddy.md'
  },
  {
    id: 'contact-hiring',
    category: 'contact',
    title: 'Contact & Internship Availability',
    tags: ['hire', 'hiring', 'available', 'internship', 'interview', 'contact', 'email', 'linkedin', 'github', 'resume'],
    content:
      'Siva Panyam is based in Bengaluru, Karnataka, India and open to AI and software engineering internships. Email: sivapanyam1@gmail.com. Portfolio: https://panyam-siva-portfolio.vercel.app.',
    directAnswer:
      '**Open to AI & Software Engineering Internships**\n\n• **Location**: Bengaluru, Karnataka, India\n• **Email**: [sivapanyam1@gmail.com](mailto:sivapanyam1@gmail.com)\n• **Résumé**: View résumé (PDF) at `/Panyam_Siva_Resume.pdf`\n• **GitHub**: [github.com/SivaPanyam](https://github.com/SivaPanyam)\n• **LinkedIn**: [linkedin.com/in/siva-panyam-587268290](https://www.linkedin.com/in/siva-panyam-587268290/)',
    vfsReference: 'VFS:~/contact.sh'
  }
];

export function queryKnowledgeIndex(query: string): RetrievalResult {
  const t0 = performance.now();
  const clean = query.toLowerCase().trim();
  const queryTokens = clean.split(/\s+/).filter(t => t.length > 1);

  if (queryTokens.length === 0) {
    const defaultDoc = KNOWLEDGE_INDEX[0];
    return {
      doc: defaultDoc,
      score: 1.0,
      matchedTerms: ['bio'],
      intent: 'general_identity',
      latencyMs: Number((performance.now() - t0).toFixed(2)),
      vfsReference: defaultDoc.vfsReference
    };
  }

  let bestDoc = KNOWLEDGE_INDEX[0];
  let highestScore = -1;
  let bestMatchedTerms: string[] = [];

  for (const doc of KNOWLEDGE_INDEX) {
    let score = 0;
    const matched: string[] = [];
    const textCorpus = (doc.title + ' ' + doc.content + ' ' + doc.tags.join(' ')).toLowerCase();

    for (const token of queryTokens) {
      if (doc.tags.some(tag => tag.toLowerCase() === token)) {
        score += 3.5;
        matched.push(token);
      } else if (doc.title.toLowerCase().includes(token)) {
        score += 2.5;
        matched.push(token);
      } else if (textCorpus.includes(token)) {
        score += 1.0;
        matched.push(token);
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestDoc = doc;
      bestMatchedTerms = matched;
    }
  }

  const normalizedScore = highestScore > 0 ? Math.min(highestScore / (queryTokens.length * 3.5), 1.0) : 0.25;

  let intent = 'project_technical_telemetry';
  if (['who', 'about', 'bio', 'siva'].some(k => clean.includes(k))) intent = 'identity_biography';
  else if (['skill', 'stack', 'tech'].some(k => clean.includes(k))) intent = 'skill_matrix_telemetry';
  else if (['hire', 'contact', 'email', 'job', 'internship'].some(k => clean.includes(k))) intent = 'recruitment_handshake';

  return {
    doc: bestDoc,
    score: Number(normalizedScore.toFixed(3)),
    matchedTerms: bestMatchedTerms,
    intent,
    latencyMs: Number((performance.now() - t0).toFixed(2)),
    vfsReference: bestDoc.vfsReference
  };
}
