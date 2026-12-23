// frontend/src/components/ProjectModal.tsx
import { useState, useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Cpu,
  Terminal,
  GitBranch,
  Play,
  FileText,
  ChevronRight,
  HelpCircle,
  CheckSquare,
  Layers,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import type { ProjectData } from '../utils/projectData';
import ArchitectureVisualizer from './ArchitectureVisualizer';
import ApiFlowSimulator from './ApiFlowSimulator';
import ProjectLabSandbox from './ProjectLabSandbox';
import PortfolioGlassCard from './PortfolioGlassCard';

interface ModalProps {
  project: ProjectData;
  onClose: () => void;
}

const themeStyles: Record<
  string,
  {
    text: string;
    bg: string;
    border: string;
    pillBg: string;
    pillText: string;
    tabActive: string;
    roadmapDot: string;
    accentHex: string;
  }
> = {
  amber: {
    text: 'text-amber-300',
    bg: 'bg-amber-950/20',
    border: 'border-amber-500/30',
    pillBg: 'bg-amber-500/10 border-amber-500/30',
    pillText: 'text-amber-300',
    tabActive: 'border-amber-500 text-amber-300 bg-amber-500/10',
    roadmapDot: 'border-amber-500/60',
    accentHex: '#f59e0b'
  },
  emerald: {
    text: 'text-emerald-300',
    bg: 'bg-emerald-950/20',
    border: 'border-emerald-500/30',
    pillBg: 'bg-emerald-500/10 border-emerald-500/30',
    pillText: 'text-emerald-300',
    tabActive: 'border-emerald-500 text-emerald-300 bg-emerald-500/10',
    roadmapDot: 'border-emerald-500/60',
    accentHex: '#10b981'
  },
  cyan: {
    text: 'text-cyan-300',
    bg: 'bg-cyan-950/20',
    border: 'border-cyan-500/30',
    pillBg: 'bg-cyan-500/10 border-cyan-500/30',
    pillText: 'text-cyan-300',
    tabActive: 'border-cyan-500 text-cyan-300 bg-cyan-500/10',
    roadmapDot: 'border-cyan-500/60',
    accentHex: '#06b6d4'
  },
  violet: {
    text: 'text-violet-300',
    bg: 'bg-violet-950/20',
    border: 'border-violet-500/30',
    pillBg: 'bg-violet-500/10 border-violet-500/30',
    pillText: 'text-violet-300',
    tabActive: 'border-violet-500 text-violet-300 bg-violet-500/10',
    roadmapDot: 'border-violet-500/60',
    accentHex: '#8b5cf6'
  },
  rose: {
    text: 'text-rose-300',
    bg: 'bg-rose-950/20',
    border: 'border-rose-500/30',
    pillBg: 'bg-rose-500/10 border-rose-500/30',
    pillText: 'text-rose-300',
    tabActive: 'border-rose-500 text-rose-300 bg-rose-500/10',
    roadmapDot: 'border-rose-500/60',
    accentHex: '#f43f5e'
  }
};

type TabType = 'overview' | 'architecture' | 'api' | 'sandbox' | 'config';

const TABS: { id: TabType; label: string; icon: typeof FileText }[] = [
  { id: 'overview', label: '01 // Summary', icon: FileText },
  { id: 'architecture', label: '02 // Architecture', icon: Layers },
  { id: 'api', label: '03 // API & Metrics', icon: Terminal },
  { id: 'sandbox', label: '04 // Interactive View', icon: Play },
  { id: 'config', label: '05 // Setup & Roadmap', icon: GitBranch }
];

export default function ProjectModal({ project, onClose }: ModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [copied, setCopied] = useState(false);
  const style = themeStyles[project.themeColor] || themeStyles.cyan;
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Capture trigger focus on mount, focus dialog, and restore focus on unmount
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();

    return () => {
      const prev = previousFocusRef.current;
      if (prev && typeof prev.focus === 'function') {
        prev.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleTabKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = TABS.findIndex((t) => t.id === activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(currentIndex + 1) % TABS.length];
      setActiveTab(next.id);
      tabRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(currentIndex - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
      tabRefs.current[prev.id]?.focus();
    }
  };

  const copyConfig = () => {
    navigator.clipboard.writeText(project.deployment.rawConfig);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shouldReduceMotion = useReducedMotion();
  const modalVariants = isMobile
    ? {
        hidden: { y: '100%' },
        visible: { y: 0, transition: { type: 'tween' as const, duration: 0.25 } },
        exit: { y: '100%', transition: { type: 'tween' as const, duration: 0.2 } }
      }
    : shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.1 } },
        exit: { opacity: 0, transition: { duration: 0.1 } }
      }
    : {
        hidden: { opacity: 0, scale: 0.96 },
        visible: { opacity: 1, scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
        exit: { opacity: 0, scale: 0.96, transition: { duration: 0.18, ease: 'easeIn' as const } }
      };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${isMobile ? 'p-0' : 'p-4 md:p-6'}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md cursor-pointer touch-none"
      />

      <motion.div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={`shadow-2xl relative z-10 flex flex-col overflow-hidden outline-none ${
          isMobile
            ? 'w-full h-[100dvh] max-h-[100dvh] rounded-none border-none'
            : 'w-full max-w-5xl h-[88vh] border border-zinc-800 rounded-[20px]'
        }`}
      >
        <PortfolioGlassCard
          refraction={!isMobile}
          borderRadius={isMobile ? 0 : 20}
          variant="heavy"
          height="100%"
          className="flex-1 min-h-0 h-full"
          contentClassName="flex flex-col h-full min-h-0"
        >
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-28 opacity-10 blur-3xl rounded-full pointer-events-none"
          style={{ backgroundColor: style.accentHex }}
        />

        <header
          className={`${
            isMobile
              ? 'px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top,0px))]'
              : 'p-6'
          } border-b border-zinc-900 relative z-20 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-4`}
        >
          <div className="space-y-1.5 flex-1 min-w-0 break-words pr-14 sm:pr-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`text-xs uppercase tracking-wider px-2.5 py-0.5 rounded border font-bold ${style.pillBg} ${style.pillText}`}>
                {project.status}
              </span>
              {project.runtimeNote && (
                <span className="text-xs text-zinc-300 font-mono border border-zinc-800 px-2 py-0.5 rounded bg-zinc-900">
                  {project.runtimeNote}
                </span>
              )}
            </div>

            <h2 id="modal-title" className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight select-text mt-1 break-words">
              {project.title}
            </h2>

            <p id="modal-description" className="text-zinc-300 font-sans text-xs md:text-sm max-w-2xl select-text leading-relaxed break-words">
              {project.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3 py-2 border border-zinc-700 hover:border-zinc-500 rounded-lg text-zinc-200 hover:text-white bg-zinc-900/60 transition-all flex items-center gap-1.5 font-mono text-xs"
              >
                <span>Live demo</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open GitHub repository"
                className="min-h-[44px] min-w-[44px] px-3 py-2 border border-zinc-700 hover:border-zinc-500 rounded-lg text-zinc-200 hover:text-white bg-zinc-900/60 transition-all flex items-center justify-center gap-1.5 font-mono text-xs"
              >
                <GitBranch className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-[max(1rem,env(safe-area-inset-top,0px))] right-4 sm:static min-h-[44px] min-w-[44px] p-2 border border-zinc-700 hover:border-zinc-400 rounded-lg text-zinc-300 hover:text-white bg-zinc-900/60 transition-all cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          role="tablist"
          aria-label="Project details and simulation modes"
          onKeyDown={handleTabKeyDown}
          className={`${
            isMobile ? 'px-4' : 'px-6'
          } min-w-0 w-full touch-pan-x snap-x border-b border-zinc-900 bg-zinc-950/60 flex overflow-x-auto scrollbar-none gap-2 font-mono text-xs uppercase`}
        >
          {TABS.map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 snap-start min-h-[44px] px-4 py-3 border-b-2 font-bold cursor-pointer whitespace-nowrap transition-all duration-200 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  active ? style.tabActive : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
          className="flex-1 overflow-y-auto custom-scrollbar min-h-0 min-w-0 overscroll-contain select-text outline-none p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]"
        >
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 min-w-0 break-words"
              >
                {/* Concrete Result Highlight */}
                <div className={`p-5 border rounded-xl ${style.pillBg}`}>
                  <div className={`font-mono text-xs font-bold uppercase mb-1.5 ${style.text}`}>
                    Verified Outcome
                  </div>
                  <p className="font-sans text-sm text-white leading-relaxed">{project.concreteResult}</p>
                </div>

                {/* Problem Statement */}
                <div className="p-5 border border-red-500/25 bg-red-500/5 rounded-xl">
                  <div className="flex items-center gap-2 mb-2 text-red-300 font-bold font-mono text-xs uppercase">
                    <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>01 // Problem Statement</span>
                  </div>
                  <p className="font-sans text-xs md:text-sm text-zinc-200 leading-relaxed">{project.problemStatement}</p>
                </div>

                {/* Solution Architecture */}
                <div className="p-5 border border-zinc-800 bg-zinc-950/60 rounded-xl">
                  <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase mb-2">
                    <Cpu className="w-4 h-4 text-zinc-300" aria-hidden="true" /> 02 // Solution Architecture
                  </h4>
                  <p className="font-sans text-xs md:text-sm text-zinc-300 leading-relaxed">{project.solutionArchitecture}</p>
                </div>

                {/* Key Features */}
                <div>
                  <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase mb-3.5">
                    <CheckSquare className="w-4 h-4 text-zinc-300" aria-hidden="true" /> 03 // Key Capabilities
                  </h4>
                  <div className="grid md:grid-cols-2 gap-3.5 font-sans text-xs md:text-sm">
                    {project.keyFeatures.map((feat, idx) => (
                      <div key={idx} className="p-3.5 border border-zinc-800 bg-zinc-950/40 rounded-lg flex items-start gap-3">
                        <div className={`p-1 bg-zinc-900 rounded border ${style.border} ${style.text} shrink-0 mt-0.5`}>
                          <ChevronRight className="w-3 h-3" aria-hidden="true" />
                        </div>
                        <span className="text-zinc-300 leading-relaxed">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack */}
                <div>
                  <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase mb-3">
                    <Layers className="w-4 h-4 text-zinc-300" aria-hidden="true" /> 04 // Tech Stack
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {['Frontend', 'Backend', 'AI/ML', 'Database', 'Infrastructure', 'Cache'].map((cat) => {
                      const items = project.techStack.filter((i) => i.category === cat);
                      if (items.length === 0) return null;
                      return (
                        <div key={cat} className="p-4 border border-zinc-800 bg-zinc-950/70 rounded-xl flex flex-col">
                          <span className="text-xs text-zinc-400 font-bold font-mono uppercase border-b border-zinc-900 pb-1.5 mb-2.5">
                            {cat}
                          </span>
                          <div className="flex flex-col gap-1.5 font-mono text-xs text-zinc-200">
                            {items.map((it, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 shrink-0" />
                                <span>{it.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Verified Benchmark / System Summary Card */}
                <div className="border-t border-zinc-900 pt-6">
                  <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase mb-4">
                    <Terminal className="w-4 h-4 text-zinc-300" aria-hidden="true" /> 05 // Benchmark &amp; System Snapshot
                  </h4>
                  <div className="w-full bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                    <div className="p-6 flex flex-col justify-center items-center text-center font-mono">
                      {project.id === 'agentbench' && (
                        <div className="space-y-3 w-full max-w-md">
                          <div className="text-xs text-amber-300 font-bold uppercase tracking-widest">
                            Deterministic MockModel Benchmark
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs text-left">
                            <div className="p-3 border border-zinc-800 bg-zinc-900/50 rounded-lg">
                              <div className="text-zinc-400">Baseline</div>
                              <div className="text-white font-bold text-base">15 / 31 tasks</div>
                            </div>
                            <div className="p-3 border border-amber-500/40 bg-amber-500/10 rounded-lg">
                              <div className="text-amber-300">Bounded Retries</div>
                              <div className="text-amber-200 font-bold text-base">18 / 31 tasks</div>
                            </div>
                          </div>
                          <div className="text-xs text-zinc-400">Python 3.11+ • Tested on 3.12.10</div>
                        </div>
                      )}

                      {project.id === 'image-captioning' && (
                        <div className="space-y-3 w-full max-w-md">
                          <div className="text-xs text-violet-300 font-bold uppercase tracking-widest">
                            Flickr8k Corpus BLEU-4 Evaluation
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs text-left">
                            <div className="p-3 border border-zinc-800 bg-zinc-900/50 rounded-lg">
                              <div className="text-zinc-400">CNN-LSTM Baseline</div>
                              <div className="text-white font-bold text-base">17.47 BLEU-4</div>
                            </div>
                            <div className="p-3 border border-violet-500/40 bg-violet-500/10 rounded-lg">
                              <div className="text-violet-300">ViT / Adaptive Attention</div>
                              <div className="text-violet-200 font-bold text-base">22.17 BLEU-4</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {project.id === 'mastra-sentinel' && (
                        <div className="space-y-2 w-full max-w-md text-xs text-zinc-300">
                          <div className="text-cyan-300 font-bold uppercase tracking-widest">
                            Incident Triage Pipeline (Recommend-Only)
                          </div>
                          <p className="font-sans">
                            Log Ingestion → Incident Creation → Live Dashboard Updates → Qdrant Runbook Lookup → Operator-Reviewed Remediation (No Auto-Execution)
                          </p>
                        </div>
                      )}

                      {project.id === 'gitops' && (
                        <div className="space-y-2 w-full max-w-md text-xs text-zinc-300">
                          <div className="text-rose-300 font-bold uppercase tracking-widest">
                            14 Interactive Git Scenarios
                          </div>
                          <p className="font-sans">
                            In-browser commit DAG visualizer and command recovery sandbox for reflog, detached HEAD, and merge recovery practice.
                          </p>
                        </div>
                      )}

                      {!['agentbench', 'image-captioning', 'mastra-sentinel', 'gitops'].includes(project.id) && (
                        <div className="space-y-2 max-w-md text-xs text-zinc-300">
                          <div className={`font-bold uppercase tracking-widest ${style.text}`}>{project.title}</div>
                          <p className="font-sans">{project.concreteResult}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {project.developmentNotes && (
                  <div className="border-t border-zinc-900 pt-6">
                    <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase mb-3">
                      <Terminal className="w-4 h-4 text-zinc-300" aria-hidden="true" /> 06 // Engineering Notes
                    </h4>
                    <div className="p-5 border border-zinc-800 bg-zinc-950/50 rounded-xl">
                      <p className="font-sans text-xs md:text-sm text-zinc-300 leading-relaxed select-text">
                        {project.developmentNotes}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'architecture' && (
              <motion.div
                key="architecture"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 mb-2">
                  <span className="text-xs uppercase tracking-widest text-zinc-400 font-mono">System Component Map</span>
                  <p className="text-xs text-zinc-300 font-sans">
                    Inspect the data flow between client inputs, orchestration modules, stores, and models.
                  </p>
                </div>

                <ArchitectureVisualizer
                  nodes={project.architecture.nodes}
                  connections={project.architecture.connections}
                  themeColor={project.themeColor}
                />
              </motion.div>
            )}

            {activeTab === 'api' && (
              <motion.div
                key="api"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <ApiFlowSimulator steps={project.apiFlow} themeColor={project.themeColor} />

                <div className="grid sm:grid-cols-2 gap-4 border-t border-zinc-900 pt-6">
                  {project.optimizations.map((opt, idx) => (
                    <div key={idx} className="p-4 border border-zinc-800 bg-zinc-950/60 rounded-xl flex flex-col justify-between">
                      <span className="text-xs text-zinc-400 font-mono uppercase block mb-2">{opt.metric}</span>
                      <div className={`text-2xl font-black ${style.text} tracking-tight font-mono mb-2`}>{opt.value}</div>
                      <p className="text-xs text-zinc-300 font-sans leading-relaxed">{opt.description}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 border-t border-zinc-900 pt-6">
                  <h4 className="flex items-center gap-2 text-white font-mono text-xs font-bold uppercase">
                    <HelpCircle className="w-4 h-4 text-zinc-300" aria-hidden="true" /> Engineering Challenges &amp; Solutions
                  </h4>
                  <div className="space-y-4">
                    {project.challenges.map((chal, idx) => (
                      <div key={idx} className="p-5 border border-zinc-800 bg-zinc-950/50 rounded-xl grid md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <span className="text-xs uppercase tracking-wider text-red-300 font-bold block">
                            Challenge 0{idx + 1} // {chal.title}
                          </span>
                          <p className="text-xs text-zinc-300 font-sans leading-relaxed">{chal.desc}</p>
                        </div>
                        <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-zinc-800 pt-3.5 md:pt-0 md:pl-5">
                          <span className="text-xs uppercase tracking-wider text-emerald-300 font-bold block">Approach</span>
                          <p className="text-xs text-zinc-300 font-sans leading-relaxed">{chal.solution}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'sandbox' && (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <ProjectLabSandbox projectId={project.id} themeColor={project.themeColor} />
              </motion.div>
            )}

            {activeTab === 'config' && (
              <motion.div
                key="config"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid lg:grid-cols-5 gap-6 min-w-0 break-words"
              >
                <div className="lg:col-span-2 space-y-6 min-w-0">
                  <div className="p-4 border border-zinc-800 bg-zinc-950/60 rounded-xl space-y-4 font-mono text-xs">
                    <span className="text-xs text-zinc-400 uppercase block border-b border-zinc-900 pb-1">Environment Notes</span>
                    <div className="space-y-3">
                      <div>
                        <span className="text-zinc-400 block">Runtime / Platform:</span>
                        <span className="text-white font-bold block mt-0.5">{project.deployment.platform}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block">Verification:</span>
                        <span className="text-white font-bold block mt-0.5">{project.deployment.cicd}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block">Observability:</span>
                        <span className="text-white font-bold block mt-0.5">{project.deployment.telemetry}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs text-zinc-400 font-mono uppercase block">Next Milestones</span>
                    <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-zinc-800">
                      {project.roadmap.map((point, idx) => (
                        <div key={idx} className="relative pl-6 text-xs">
                          <div className={`absolute left-[5px] top-[5px] w-2 h-2 rounded-full bg-zinc-950 border ${style.roadmapDot}`} />
                          <span className="text-zinc-300 font-sans leading-relaxed block">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 flex flex-col bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden min-h-[260px] min-w-0">
                  <div className="flex justify-between items-center bg-black/90 px-4 py-2.5 border-b border-zinc-900 font-mono text-xs gap-2">
                    <span className="text-zinc-400 truncate">config_example.env</span>
                    <button
                      type="button"
                      onClick={copyConfig}
                      className="min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-xs text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="text-xs">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex-1 p-4 overflow-x-auto overflow-y-auto max-h-[350px] custom-scrollbar bg-black/95 font-mono text-xs leading-relaxed select-text text-cyan-300 min-w-0">
                    <pre className="whitespace-pre">{project.deployment.rawConfig}</pre>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </PortfolioGlassCard>
      </motion.div>
    </div>
  );
}
