// frontend/src/utils/commandRegistry.ts
import React from 'react';
import { portfolioProjects } from './projectData';
import { skillCategories, experienceTimeline, educationList } from './profileData';
import { resolvePath, type VFSNode } from './virtualFileSystem';
import { queryKnowledgeIndex } from './neuralSearchEngine';

export interface CommandContext {
  currentPath: string[];
  setCurrentPath: (path: string[]) => void;
  openProjectModal?: (projectId: string) => void;
  toggleDevMode?: () => void;
  toggleMatrix?: () => void;
}

export interface Command {
  name: string;
  description: string;
  usage?: string;
  hidden?: boolean;
  execute: (args: string[], ctx?: CommandContext) => Promise<string | React.ReactNode>;
}

export const commandRegistry: Record<string, Command> = {
  help: {
    name: 'help',
    description: 'Displays a directory of all permitted console prompt operations.',
    usage: 'help [command_name]',
    execute: async (args) => {
      if (args.length > 0) {
        const cmdName = args[0].toLowerCase();
        const cmd = commandRegistry[cmdName];
        if (cmd && !cmd.hidden) {
          return `
Command: ${cmd.name}
Description: ${cmd.description}
Usage: ${cmd.usage || cmd.name}
`;
        }
        return `[ERROR] Command "${args[0]}" not found in secure prompt index.`;
      }

      const list = Object.values(commandRegistry)
        .filter(c => !c.hidden)
        .map(c => `  ${c.name.padEnd(16)} - ${c.description}`)
        .join('\n');

      return `
NEURAL_OS v1.2.0 - VIRTUAL UNIX SHELL (bash/zsh compatible)
===================================================
${list}

[FILESYSTEM DIRECTORY]
  ls, cd, pwd, cat, tree   - Navigate virtual portfolio filesystem
[SYSTEM TOOLS]
  agent, query, neofetch   - AI agent simulator & semantic RAG search
  ping, clear, projects    - Telemetry and system diagnostics
[SHORTCUTS]
  sudo hire siva, rm -rf / - Shell Easter eggs

[TIP] Try: "agent run" or "query agentbench" or "cat bio.md"
`;
    }
  },

  query: {
    name: 'query',
    description: 'Executes zero-API BM25 semantic query across portfolio index.',
    usage: 'query <search term>',
    execute: async (args) => {
      const q = args.join(' ').trim();
      if (!q) {
        return 'Usage: query <term> (e.g., query agentbench or query flickr8k)';
      }
      const res = queryKnowledgeIndex(q);
      return `
[NEURAL_INDEX_MATCH]
  Document:    ${res.doc.title}
  VFS Target:  ${res.vfsReference}
  Confidence:  ${Math.min(Math.round(res.score * 100), 100)}%
  Latency:     ${res.latencyMs}ms
  Intent:      ${res.intent}
---------------------------------------------------
${res.doc.directAnswer}
`;
    }
  },

  pwd: {
    name: 'pwd',
    description: 'Prints current working directory path.',
    execute: async (_args, ctx) => {
      const path = ctx?.currentPath || ['~'];
      return path.join('/');
    }
  },

  ls: {
    name: 'ls',
    description: 'Lists files and directories in current or target path.',
    usage: 'ls [-l | -la] [path]',
    execute: async (args, ctx) => {
      const currentPath = ctx?.currentPath || ['~'];
      const isDetailed = args.includes('-l') || args.includes('-la') || args.includes('-al');
      const targetArg = args.find(a => !a.startsWith('-')) || '.';

      const target = resolvePath(currentPath, targetArg);
      if (!target.node) {
        return `ls: cannot access '${targetArg}': No such file or directory`;
      }

      if (target.node.type === 'file') {
        return isDetailed
          ? `${target.node.permissions || '-rw-r--r--'}  1  siva  staff  ${target.node.size || '1KB'}  Oct 30 14:00  ${target.node.name}`
          : target.node.name;
      }

      const children = target.node.children || {};
      const entries = Object.values(children);

      if (entries.length === 0) {
        return `(empty directory)`;
      }

      if (isDetailed) {
        const lines = entries.map(e => {
          const perm = e.permissions || (e.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--');
          const size = (e.size || (e.type === 'dir' ? '4.0KB' : '1.0KB')).padStart(7);
          const icon = e.type === 'dir' ? '📁' : '📄';
          return `${perm}  1 siva staff ${size} Oct 30 14:00 ${icon} ${e.name}${e.type === 'dir' ? '/' : ''}`;
        });
        return `total ${entries.length * 4}\n` + lines.join('\n');
      }

      return entries.map(e => (e.type === 'dir' ? `${e.name}/` : e.name)).join('    ');
    }
  },

  cd: {
    name: 'cd',
    description: 'Change directory in the virtual filesystem.',
    usage: 'cd [directory | .. | ~]',
    execute: async (args, ctx) => {
      if (!ctx) return 'VFS context unavailable.';
      const targetDir = args[0] || '~';
      const target = resolvePath(ctx.currentPath, targetDir);

      if (!target.node) {
        return `cd: ${targetDir}: No such file or directory`;
      }
      if (target.node.type !== 'dir') {
        return `cd: not a directory: ${targetDir}`;
      }

      ctx.setCurrentPath(target.fullPath);
      return '';
    }
  },

  cat: {
    name: 'cat',
    description: 'Concatenate and display content of files.',
    usage: 'cat <filename>',
    execute: async (args, ctx) => {
      if (args.length === 0) {
        return 'usage: cat <filename>';
      }
      const currentPath = ctx?.currentPath || ['~'];
      const target = resolvePath(currentPath, args[0]);

      if (!target.node) {
        return `cat: ${args[0]}: No such file or directory`;
      }
      if (target.node.type === 'dir') {
        return `cat: ${args[0]}: Is a directory`;
      }

      return target.node.content || `(file is empty)`;
    }
  },

  tree: {
    name: 'tree',
    description: 'Generates a recursive directory tree visualization.',
    execute: async (_args, ctx) => {
      const currentPath = ctx?.currentPath || ['~'];
      const root = resolvePath(currentPath, '.').node;
      if (!root || root.type !== 'dir') return '.';

      const lines: string[] = [root.name];
      function traverse(node: VFSNode, prefix: string) {
        const children = Object.values(node.children || {});
        children.forEach((child, idx) => {
          const isLast = idx === children.length - 1;
          const branch = isLast ? '└── ' : '├── ';
          lines.push(`${prefix}${branch}${child.name}${child.type === 'dir' ? '/' : ''}`);
          if (child.type === 'dir') {
            traverse(child, prefix + (isLast ? '    ' : '│   '));
          }
        });
      }
      traverse(root, '');
      return lines.join('\n');
    }
  },

  neofetch: {
    name: 'neofetch',
    description: 'Displays system information with stylized ASCII monogram.',
    execute: async () => {
      return `
  ███████╗██╗██╗   ██╗ █████╗     siva@neural-os
  ██╔════╝██║██║   ██║██╔══██╗    ---------------
  ███████╗██║██║   ██║███████║    OS: NeuralOS 1.2 (Bengaluru)
  ╚════██║██║╚██╗ ██╔╝██╔══██║    Host: panyam-siva-portfolio.vercel.app
  ███████║██║ ╚████╔╝ ██║  ██║    Shell: neural-sh (vfs v1.2)
  ╚══════╝╚═╝  ╚═══╝  ╚═╝  ╚═╝    Stack: React 19, TypeScript, Three.js, Vite
                                  Focus: Python APIs, Full-Stack Apps, LLM Agents
`;
    }
  },

  ping: {
    name: 'ping',
    description: 'Simulates local loop latency check.',
    usage: 'ping [host]',
    execute: async (args) => {
      const host = args[0] || 'panyam-siva-portfolio.vercel.app';
      return `
PING ${host} (127.0.0.1): 56 data bytes
64 bytes from 127.0.0.1: icmp_seq=0 ttl=64 time=18.421 ms
64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=19.104 ms
64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=17.892 ms

--- ${host} ping statistics ---
3 packets transmitted, 3 packets received, 0.0% packet loss
`;
    }
  },

  about: {
    name: 'about',
    description: 'Queries background and engineering profile of Siva Panyam.',
    execute: async () => {
      return `
PROFILE // SIVA PANYAM
===================================================
FORMER ROLE: Software Trainee Engineer @ XCEL Corp (Aug 18, 2026 – Nov 26, 2026, Completed)
LOCATION: Bengaluru, India
SUMMARY: I build and test Python APIs, full-stack apps, and LLM agent workflows.
OPEN TO: AI and software engineering internships.
EDUCATION: B.E. in Computer Science and Engineering, T. John Institute of Technology (8.78 / 10 CGPA)
`;
    }
  },

  resume: {
    name: 'resume',
    description: 'Fetches the structured CV profile including education and milestones.',
    execute: async () => {
      const edu = educationList[0];
      return `
CURRICULUM VITAE // SIVA PANYAM // AI & Software Engineering
===================================================
Location: Bengaluru, Karnataka, India | Email: sivapanyam1@gmail.com
Portfolio: https://panyam-siva-portfolio.vercel.app
GitHub: https://github.com/SivaPanyam | LinkedIn: https://www.linkedin.com/in/siva-panyam-587268290/

SUMMARY:
Software Trainee Engineer in Bengaluru building and testing Python APIs, full-stack apps, and LLM agent workflows. Open to AI and software engineering internships.

EXPERIENCE:
* Software Trainee Engineer @ XCEL Corp (Aug 18, 2026 – Nov 26, 2026, Bengaluru — Completed)
  - Enterprise REST API integrations, JSON payload validation, root-cause debugging, and regression testing.
* AI & Machine Learning Intern @ Edunet Foundation – AICTE & IBM SkillsBuild (Jan 2026 – Feb 2026)
  - Shipped Study Buddy using React 19, Vite, Supabase PostgreSQL, and Gemini API.

EDUCATION:
* ${edu.degree} – ${edu.institution}, Bengaluru
  - ${edu.period} | ${edu.score}

View résumé (PDF):
  URL: /Panyam_Siva_Resume.pdf
`;
    }
  },

  projects: {
    name: 'projects',
    description: 'Lists all featured and additional portfolio projects.',
    execute: async () => {
      const featured = portfolioProjects
        .filter(p => p.category === 'featured')
        .map(p => `  * ${p.title.padEnd(18)} [${p.status.toUpperCase()}] - ${p.concreteResult}`)
        .join('\n');

      const more = portfolioProjects
        .filter(p => p.category === 'more')
        .map(p => `  * ${p.title.padEnd(18)} [${p.status.toUpperCase()}] - ${p.concreteResult}`)
        .join('\n');

      return `
PORTFOLIO PROJECTS
===================================================
FEATURED PROJECTS:
${featured}

MORE PROJECTS:
${more}

[TIP] Type "cat projects/agentbench.md" or "inspect agentbench" to inspect details.
`;
    }
  },

  inspect: {
    name: 'inspect',
    description: 'Queries architectural and benchmark details of any project.',
    usage: 'inspect <project_id>',
    execute: async (args) => {
      if (args.length === 0) {
        return `usage: inspect <project_id> (e.g. "inspect agentbench" or "inspect image-captioning")`;
      }
      const id = args[0].toLowerCase();
      const project = portfolioProjects.find(p => p.id.toLowerCase() === id || p.title.toLowerCase().includes(id));
      if (!project) {
        return `[ERROR] Project '${args[0]}' not found. Run "projects" to view valid identifiers.`;
      }

      const stackNames = project.techStack.map(t => t.name).join(', ');
      const optimizationLines = project.optimizations.map(o => `  • ${o.metric}: ${o.value} (${o.description})`).join('\n');

      return `
PROJECT DETAILS: ${project.title.toUpperCase()}
===================================================
Tagline: ${project.tagline}
Category: ${project.category.toUpperCase()} | Status: ${project.status.toUpperCase()}
Result: ${project.concreteResult}
Stack: ${stackNames}

PROBLEM STATEMENT:
${project.problemStatement}

SOLUTION ARCHITECTURE:
${project.solutionArchitecture}

KEY METRICS & OBSERVATIONS:
${optimizationLines}
`;
    }
  },

  skills: {
    name: 'skills',
    description: 'Prints technical capabilities anchored to project context.',
    execute: async () => {
      const sections = skillCategories.map(cat => {
        const skillsList = cat.skills
          .map(s => `  * ${s.name}\n    - ${s.projectContext}${s.testSetup ? `\n    - Setup: ${s.testSetup}` : ''}`)
          .join('\n');

        return `\n${cat.title.toUpperCase()}\n---------------------------------------------------\n${skillsList}`;
      }).join('\n');

      return `TECHNICAL CAPABILITY INVENTORY\n===================================================${sections}\n`;
    }
  },

  experience: {
    name: 'experience',
    description: 'Traces verified employment and internship timeline.',
    execute: async () => {
      const timeline = experienceTimeline.map(exp => {
        const highlights = exp.highlights.map(h => `  * ${h}`).join('\n');
        return `
ROLE: ${exp.role.toUpperCase()}
COMPANY: ${exp.company} (${exp.location}) | ${exp.period}
HIGHLIGHTS:
${highlights}
STACK: ${exp.technicalExposure.join(', ')}
---------------------------------------------------`;
      }).join('\n');

      return `EXPERIENCE TIMELINE\n===================================================${timeline}\n`;
    }
  },

  contact: {
    name: 'contact',
    description: 'Reveals direct email, résumé, GitHub, and LinkedIn links.',
    execute: async () => {
      return `
CONTACT // SIVA PANYAM
===================================================
Email: sivapanyam1@gmail.com
Résumé (PDF): /Panyam_Siva_Resume.pdf
GitHub: https://github.com/SivaPanyam
LinkedIn: https://www.linkedin.com/in/siva-panyam-587268290/
Portfolio: https://panyam-siva-portfolio.vercel.app
Location: Bengaluru, Karnataka, India (UTC+5:30)

Open to AI and software engineering internships.
`;
    }
  },

  clear: {
    name: 'clear',
    description: 'Clears the terminal output screen.',
    execute: async () => ''
  },

  sudo: {
    name: 'sudo',
    description: 'Execute command with elevated administrative privilege.',
    usage: 'sudo <command>',
    execute: async (args) => {
      const sub = args.join(' ').toLowerCase().trim();
      if (sub === 'hire siva' || sub === 'hire' || sub === 'hire-siva') {
        return `
[RECRUITER QUICK SUMMARY]
  Candidate: Siva Panyam (B.E. CSE, T. John Institute of Technology, 8.78 / 10 CGPA)
  Former Role: Software Trainee Engineer @ XCEL Corp (Aug 18, 2026 – Nov 26, 2026, Completed)
  Location: Bengaluru, India | Open to AI and software engineering internships
  Email: sivapanyam1@gmail.com

  Featured Work:
    • AgentBench Lite: 15/31 -> 18/31 tasks in deterministic MockModel benchmark with bounded retries
    • Mastra Sentinel: Log ingestion, incident creation, live dashboard updates, Qdrant runbook retrieval
    • Image Captioning: BLEU-4 17.47 -> 22.17 on Flickr8k (CNN-LSTM vs ViT / adaptive attention)
    • GitOps WarRoom: 14 interactive Git scenarios with in-browser commit DAG visualizer

  Links:
    1. View résumé (PDF): /Panyam_Siva_Resume.pdf
    2. Email me: sivapanyam1@gmail.com
    3. LinkedIn: https://www.linkedin.com/in/siva-panyam-587268290/
    4. GitHub: https://github.com/SivaPanyam
`;
      }
      return `[sudo] password for guest: \nSorry, user guest is not allowed to execute '${args.join(' ')}' on neural-os. Try: "sudo hire siva"`;
    }
  },

  rm: {
    name: 'rm',
    description: 'Remove files or directories.',
    usage: 'rm [-rf] <target>',
    execute: async (args) => {
      const full = args.join(' ');
      if (full.includes('-rf /') || full.includes('-rf ~') || full.includes('-r /')) {
        return `
[SANDBOX PROTECTION]
rm: cannot remove '/': virtual filesystem is read-only in this browser shell.
`;
      }
      return `rm: missing operand or permission denied in read-only sandbox.`;
    }
  },

  agent: {
    name: 'agent',
    description: 'Simulates AgentBench Lite bounded retry loop with MockModel.',
    usage: 'agent run [task_name]',
    execute: async (args) => {
      const task = args.slice(1).join(' ') || 'customer_identity_verification';
      return `
[AGENTBENCH LITE // BOUNDED RETRY TRACE]
Task: "${task}" | Model: Deterministic MockModel | Runtime: Python 3.12.10
Benchmark Summary: 15/31 -> 18/31 tasks completed with bounded retries

-> [STEP 1] Model emits action: lookup_customer(id="USR_9821")
   * [FAULT INJECTED]: validation_error: expected int 'id', received str.
   * Baseline loop terminates here.

-> [STEP 2] Bounded Retry Interceptor injects error frame (retries_remaining=1)
   * Revised action: lookup_customer(id=9821)
   * Status: 200 OK
`;
    }
  }
};

export const getAutocompleteSuggestion = (input: string, currentPath: string[] = ['~']): string => {
  if (!input.trim()) return '';
  const parts = input.split(/\s+/);

  if (parts.length === 1) {
    const prefix = parts[0].toLowerCase();
    const cmdNames = Object.keys(commandRegistry);
    const match = cmdNames.find(name => name.startsWith(prefix) && name !== prefix);
    return match ? match.slice(prefix.length) : '';
  }

  const cmd = parts[0].toLowerCase();
  if (['cd', 'cat', 'ls'].includes(cmd)) {
    const lastArg = parts[parts.length - 1];
    const resolved = resolvePath(currentPath, '.');
    if (resolved.node && resolved.node.type === 'dir' && resolved.node.children) {
      const names = Object.keys(resolved.node.children);
      const match = names.find(n => n.toLowerCase().startsWith(lastArg.toLowerCase()) && n.toLowerCase() !== lastArg.toLowerCase());
      if (match) {
        return match.slice(lastArg.length);
      }
    }
  }

  return '';
};
