// frontend/src/utils/virtualFileSystem.ts
/**
 * In-memory Virtual UNIX Filesystem (VFS) for NeuralOS Terminal.
 * Provides real navigation (cd, ls, cat, pwd, tree) across Siva's portfolio directory.
 */

export interface VFSNode {
  name: string;
  type: 'dir' | 'file';
  size?: string;
  permissions?: string;
  content?: string;
  children?: Record<string, VFSNode>;
}

export const virtualFileSystem: VFSNode = {
  name: '~',
  type: 'dir',
  permissions: 'drwxr-xr-x',
  children: {
    'bio.md': {
      name: 'bio.md',
      type: 'file',
      size: '1.4KB',
      permissions: '-rw-r--r--',
      content: `# SIVA PANYAM // AI & Software Engineering
Location: Bengaluru, Karnataka, India
Former Role: Software Trainee Engineer at XCEL Corp (Aug 18, 2026 – Nov 26, 2026)
Internship: AI & Machine Learning Intern at Edunet Foundation – AICTE & IBM SkillsBuild (Jan 2026 - Feb 2026)
Education: B.E. in Computer Science and Engineering, T. John Institute of Technology (2023 - 2027 Expected, 8.78 / 10 CGPA)

Engineering Highlights:
- XCEL Corp (Completed, Aug 18, 2026 – Nov 26, 2026): REST API integrations, JSON contract validation, root-cause defect debugging, and regression testing.
- IBM SkillsBuild & AICTE: Built Study Buddy using React 19, Vite, Supabase PostgreSQL, and Gemini API.
- AgentBench Lite: Improved completion from 15/31 to 18/31 tasks in a deterministic MockModel benchmark with bounded retries.
- Mastra Sentinel: Built log ingestion, incident creation, live dashboard updates, and Qdrant runbook retrieval (no auto-execution).
- Image Captioning: BLEU-4 17.47 -> 22.17 on Flickr8k comparing baseline CNN-LSTM against ViT / adaptive attention decoding.
- GitOps WarRoom: 14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox.`
    },

    'resume.pdf': {
      name: 'resume.pdf',
      type: 'file',
      size: '142KB',
      permissions: '-rwxr-xr-x',
      content: `[BINARY PAYLOAD: Panyam_Siva_Resume.pdf]
Official résumé PDF is ready.
View résumé (PDF): /Panyam_Siva_Resume.pdf
Or type "contact" for email, GitHub, and LinkedIn links.`
    },

    'projects': {
      name: 'projects',
      type: 'dir',
      permissions: 'drwxr-xr-x',
      children: {
        'agentbench.md': {
          name: 'agentbench.md',
          type: 'file',
          size: '2.4KB',
          permissions: '-rw-r--r--',
          content: `# AgentBench Lite — Deterministic Agent Reliability Harness
Repository: https://github.com/SivaPanyam/AgentBench-Lite
Category: Featured | Status: Benchmark
Runtime: Python 3.11+; tested on 3.12.10

Result:
- Improved completion from 15/31 to 18/31 tasks in a deterministic MockModel benchmark with bounded retries.
- Compares baseline vs. bounded recovery strategies under synthetic tool-call fault injection.`
        },
        'mastra-sentinel.md': {
          name: 'mastra-sentinel.md',
          type: 'file',
          size: '2.4KB',
          permissions: '-rw-r--r--',
          content: `# Mastra Sentinel — Incident Triage & Runbook Retrieval
Repository: https://github.com/SivaPanyam/Mastral-Sentinal
Category: Featured | Status: Prototype
Stack: Python 3.12, FastAPI, Mastra, Qdrant, PostgreSQL, Ollama, Docker Compose

Result:
- Built log ingestion, incident creation, and live dashboard updates.
- Agents retrieve operational runbooks and recommend remediation actions (no auto-execution).`
        },
        'image-captioning.md': {
          name: 'image-captioning.md',
          type: 'file',
          size: '2.2KB',
          permissions: '-rw-r--r--',
          content: `# Image Captioning — CNN-LSTM vs ViT on Flickr8k
Repository: https://github.com/SivaPanyam/Image_Captioning_Model
Category: Featured | Status: Completed
Stack: PyTorch, CNN-LSTM, Vision Transformer, Flickr8k, BLEU-4 evaluation

Result:
- BLEU-4 17.47 -> 22.17 on Flickr8k comparing baseline CNN-LSTM against ViT / adaptive attention decoding.`
        },
        'gitops.md': {
          name: 'gitops.md',
          type: 'file',
          size: '2.1KB',
          permissions: '-rw-r--r--',
          content: `# GitOps WarRoom — Interactive Git Recovery Sandbox
Repository: https://github.com/SivaPanyam/GitOps-WarRoom
Category: Featured | Status: Completed
Stack: TypeScript, React, Virtual Git DAG, Tailwind CSS, Vitest

Result:
- 14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox.`
        },
        'agricast.md': {
          name: 'agricast.md',
          type: 'file',
          size: '1.9KB',
          permissions: '-rw-r--r--',
          content: `# AgriCast — APMC Commodity Price Forecasting
Repository: https://github.com/SivaPanyam/AgriCast-AI
Category: More | Status: Completed
Stack: Python, FastAPI, Statsmodels SARIMA, Pandas, NumPy, PostgreSQL

Result:
- APMC commodity forecasting benchmarked at 12.58% MAPE.`
        },
        'localrag.md': {
          name: 'localrag.md',
          type: 'file',
          size: '2.0KB',
          permissions: '-rw-r--r--',
          content: `# Local-RAG — Offline Hybrid Document Retrieval
Repository: https://github.com/SivaPanyam/Local-RAG
Category: More | Status: Completed
Stack: Python 3.12, FastEmbed, NumPy, ChromaDB, Ollama

Result:
- Python 3.12 hybrid retrieval stack combining lexical and dense vector search over local documents.`
        },
        'recallos.md': {
          name: 'recallos.md',
          type: 'file',
          size: '2.0KB',
          permissions: '-rw-r--r--',
          content: `# Recall-OS — Local-First Personal AI Knowledge Index
Repository: https://github.com/SivaPanyam/Recall-OS
Category: More | Status: Prototype
Stack: Python, FastAPI, SQLite FTS5, Dense Vectors, RRF

Result:
- Local-first personal AI knowledge index with SQLite storage and hybrid full-text + vector (RRF) search.`
        },
        'voicekisan.md': {
          name: 'voicekisan.md',
          type: 'file',
          size: '2.0KB',
          permissions: '-rw-r--r--',
          content: `# VoiceKisan — Regional Voice-to-Advisory Prototype
Repository: https://github.com/SivaPanyam/VoiceKisan
Category: More | Status: Prototype
Stack: Python, FastAPI, Speech-to-Text, Crop/Market Lookup, TTS

Result:
- Regional voice-to-advisory prototype integrating speech-to-text, market/crop lookup, and spoken response synthesis.`
        },
        'studybuddy.md': {
          name: 'studybuddy.md',
          type: 'file',
          size: '2.2KB',
          permissions: '-rw-r--r--',
          content: `# Study Buddy — AICTE & IBM SkillsBuild Capstone
Repository: https://github.com/SivaPanyam/AICTE-Batch-7-Study_Buddy
Category: More | Status: Completed
Stack: React 19, Vite, Tailwind CSS v4, Supabase PostgreSQL, Gemini API, PDF.js, Mammoth

Result:
- AICTE & IBM SkillsBuild internship capstone built with React 19, Vite, Supabase PostgreSQL, and Gemini API.`
        },
        'specforge.md': {
          name: 'specforge.md',
          type: 'file',
          size: '1.5KB',
          permissions: '-rw-r--r--',
          content: `# SpecForge — Structured Specification Workflow
Category: More | Status: In progress
Stack: TypeScript, React, Python

Result:
- In progress — structured specification and workflow prototype; active development.`
        }
      }
    },

    'skills': {
      name: 'skills',
      type: 'dir',
      permissions: 'drwxr-xr-x',
      children: {
        'ai_engineering.json': {
          name: 'ai_engineering.json',
          type: 'file',
          size: '890B',
          permissions: '-rw-r--r--',
          content: JSON.stringify(
            {
              category: 'AI & Machine Learning',
              capabilities: [
                {
                  name: 'Bounded Agent Tool-Calling & Evaluation',
                  projectContext: 'AgentBench Lite: 15/31 -> 18/31 tasks in deterministic MockModel benchmark'
                },
                {
                  name: 'Computer Vision & Sequence Modeling',
                  projectContext: 'Image Captioning: BLEU-4 17.47 -> 22.17 on Flickr8k (CNN-LSTM vs ViT)'
                },
                {
                  name: 'Local RAG & Hybrid Retrieval',
                  projectContext: 'Local-RAG & Mastra Sentinel: Python 3.12 hybrid retrieval and Qdrant runbook lookup'
                },
                {
                  name: 'Time-Series Commodity Forecasting',
                  projectContext: 'AgriCast-AI: APMC commodity forecasting benchmarked at 12.58% MAPE'
                }
              ]
            },
            null,
            2
          )
        },
        'systems_backend.json': {
          name: 'systems_backend.json',
          type: 'file',
          size: '820B',
          permissions: '-rw-r--r--',
          content: JSON.stringify(
            {
              category: 'Backend & Frontend Engineering',
              capabilities: [
                {
                  name: 'Python & FastAPI Services',
                  projectContext: 'XCEL Corp REST APIs, Mastra Sentinel, VoiceKisan'
                },
                {
                  name: 'SQLite FTS5 & PostgreSQL',
                  projectContext: 'Recall-OS hybrid RRF search, Study Buddy Supabase RLS'
                },
                {
                  name: 'React 19 & TypeScript',
                  projectContext: 'GitOps WarRoom (14 Git scenarios + DAG visualizer), Study Buddy'
                }
              ]
            },
            null,
            2
          )
        }
      }
    },

    'contact.sh': {
      name: 'contact.sh',
      type: 'file',
      size: '512B',
      permissions: '-rwxr-xr-x',
      content: `#!/usr/bin/env bash
echo "CONTACT // SIVA PANYAM"
echo "Former Role: Software Trainee Engineer at XCEL Corp (Aug 18, 2026 – Nov 26, 2026) | Open to AI & Software Engineering Internships"
echo "Portfolio: https://panyam-siva-portfolio.vercel.app"
echo "Email: sivapanyam1@gmail.com"
echo "GitHub: https://github.com/SivaPanyam"
echo "LinkedIn: https://www.linkedin.com/in/siva-panyam-587268290/"
echo "Resume (PDF): /Panyam_Siva_Resume.pdf"`
    }
  }
};

/**
 * Path Resolution helper mapping absolute / relative UNIX paths to VFS tree nodes.
 */
export const resolvePath = (
  currentPath: string[],
  targetPath: string
): { node: VFSNode | null; fullPath: string[] } => {
  let pathSegments: string[];
  if (targetPath.startsWith('~') || targetPath.startsWith('/')) {
    pathSegments = targetPath.replace(/^[~/]+/, '').split('/').filter(Boolean);
  } else {
    pathSegments = [...currentPath.slice(1), ...targetPath.split('/')].filter(Boolean);
  }

  const resolvedSegments: string[] = [];
  for (const seg of pathSegments) {
    if (seg === '.') continue;
    if (seg === '..') {
      resolvedSegments.pop();
    } else {
      resolvedSegments.push(seg);
    }
  }

  let current: VFSNode = virtualFileSystem;
  for (const seg of resolvedSegments) {
    if (!current.children || !current.children[seg]) {
      return { node: null, fullPath: ['~', ...resolvedSegments] };
    }
    current = current.children[seg];
  }

  return { node: current, fullPath: ['~', ...resolvedSegments] };
};
