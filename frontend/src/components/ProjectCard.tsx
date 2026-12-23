// frontend/src/components/ProjectCard.tsx
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Terminal as TermIcon,
  Target,
  Leaf,
  Sparkles,
  BarChart2,
  Cpu,
  Shield,
  ShieldAlert,
  Database,
  ExternalLink,
  GitBranch,
  FileText
} from 'lucide-react';
import type { ProjectData } from '../utils/projectData';
import { transitions } from '../utils/motion';
import PortfolioGlassCard from './PortfolioGlassCard';

interface CardProps {
  project: ProjectData;
  refraction?: boolean;
  onClick: () => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  Terminal: TermIcon,
  Target,
  Leaf,
  Sparkles,
  BarChart2,
  Cpu,
  Shield,
  ShieldAlert,
  Database
};

const themeStyles: Record<
  string,
  {
    border: string;
    glow: string;
    badge: string;
    iconRing: string;
    resultBox: string;
    pillBg: string;
    pillText: string;
    text: string;
    accent: string;
  }
> = {
  amber: {
    border: 'hover:border-amber-500/50',
    glow: 'glow-amber',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    iconRing: 'border-white/15',
    resultBox: 'border-amber-400/25 bg-amber-500/[0.08] text-amber-100',
    pillBg: 'bg-white/[0.08] border-white/15',
    pillText: 'text-amber-300',
    text: 'text-amber-400',
    accent: '#f59e0b'
  },
  emerald: {
    border: 'hover:border-emerald-500/50',
    glow: 'glow-emerald',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    iconRing: 'border-white/15',
    resultBox: 'border-emerald-400/25 bg-emerald-500/[0.08] text-emerald-100',
    pillBg: 'bg-white/[0.08] border-white/15',
    pillText: 'text-emerald-300',
    text: 'text-emerald-400',
    accent: '#10b981'
  },
  cyan: {
    border: 'hover:border-cyan-500/50',
    glow: 'glow-cyan',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    iconRing: 'border-white/15',
    resultBox: 'border-cyan-400/25 bg-cyan-500/[0.08] text-cyan-100',
    pillBg: 'bg-white/[0.08] border-white/15',
    pillText: 'text-cyan-300',
    text: 'text-cyan-400',
    accent: '#06b6d4'
  },
  violet: {
    border: 'hover:border-violet-500/50',
    glow: 'glow-violet',
    badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    iconRing: 'border-white/15',
    resultBox: 'border-violet-400/25 bg-violet-500/[0.08] text-violet-100',
    pillBg: 'bg-white/[0.08] border-white/15',
    pillText: 'text-violet-300',
    text: 'text-violet-400',
    accent: '#8b5cf6'
  },
  rose: {
    border: 'hover:border-rose-500/50',
    glow: 'glow-rose',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    iconRing: 'border-white/15',
    resultBox: 'border-rose-400/25 bg-rose-500/[0.08] text-rose-100',
    pillBg: 'bg-white/[0.08] border-white/15',
    pillText: 'text-rose-300',
    text: 'text-rose-400',
    accent: '#f43f5e'
  }
};

function CaptionComparisonPreview() {
  return (
    <div
      className="mb-4 p-3 rounded-xl border border-violet-400/25 bg-white/[0.06] font-mono text-xs min-w-0 overflow-hidden"
      aria-label="Flickr8k BLEU-4 comparison preview"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-300 mb-2">
        <span className="font-semibold">Flickr8k BLEU-4</span>
        <span className="text-violet-300 font-bold">17.47 → 22.17</span>
      </div>
      <svg viewBox="0 0 240 54" className="w-full h-12" role="img" aria-label="Bar chart comparing CNN-LSTM 17.47 to ViT 22.17">
        <text x="2" y="16" fill="#a1a1aa" fontSize="10" fontFamily="monospace">
          CNN-LSTM
        </text>
        <rect x="74" y="6" width="96" height="12" rx="3" fill="#3f3f46" />
        <text x="176" y="16" fill="#d4d4d8" fontSize="10" fontFamily="monospace">
          17.47
        </text>

        <text x="2" y="42" fill="#ddd6fe" fontSize="10" fontFamily="monospace">
          ViT + Attn
        </text>
        <rect x="74" y="32" width="124" height="12" rx="3" fill="#8b5cf6" />
        <text x="204" y="42" fill="#ddd6fe" fontSize="10" fontFamily="monospace" fontWeight="bold">
          22.17
        </text>
      </svg>
    </div>
  );
}

function GitDagPreview() {
  return (
    <div
      className="mb-4 p-3 rounded-xl border border-rose-400/25 bg-white/[0.06] font-mono text-xs min-w-0 overflow-hidden"
      aria-label="In-browser commit DAG visualizer preview"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-300 mb-2">
        <span className="font-semibold">Commit DAG &amp; Reflog</span>
        <span className="text-rose-300 font-bold">14 Scenarios</span>
      </div>
      <svg viewBox="0 0 240 48" className="w-full h-11" role="img" aria-label="Git commit DAG branch and recovery graph">
        <line x1="20" y1="24" x2="100" y2="24" stroke="#71717a" strokeWidth="2" />
        <line x1="100" y1="24" x2="155" y2="12" stroke="#f43f5e" strokeWidth="2" />
        <line x1="155" y1="12" x2="215" y2="12" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" />
        <line x1="100" y1="24" x2="165" y2="36" stroke="#10b981" strokeWidth="2" />
        <circle cx="20" cy="24" r="5" fill="#e4e4e7" />
        <circle cx="60" cy="24" r="5" fill="#e4e4e7" />
        <circle cx="100" cy="24" r="5" fill="#e4e4e7" />
        <circle cx="155" cy="12" r="5" fill="#f43f5e" />
        <circle cx="215" cy="12" r="5" fill="#fb7185" />
        <circle cx="165" cy="36" r="5" fill="#10b981" />
        <text x="175" y="40" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
          HEAD@&#123;1&#125;
        </text>
      </svg>
    </div>
  );
}

export default function ProjectCard({
  project,
  refraction = project.category === 'featured',
  onClick
}: CardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isTouchOrMobile, setIsTouchOrMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(max-width: 767px), (pointer: coarse), (hover: none)').matches)
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => {
      setIsTouchOrMobile(
        window.innerWidth < 768 ||
          Boolean(window.matchMedia?.('(max-width: 767px), (pointer: coarse), (hover: none)').matches)
      );
    };
    update();
    window.addEventListener('resize', update);
    const mq = window.matchMedia?.('(max-width: 767px), (pointer: coarse), (hover: none)');
    mq?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  const disableTilt = Boolean(shouldReduceMotion || isTouchOrMobile);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), transitions.springHover);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), transitions.springHover);

  const spotlightBackground = useTransform(
    [spotlightX, spotlightY],
    ([latestX, latestY]) =>
      `radial-gradient(450px circle at ${latestX}px ${latestY}px, ${(themeStyles[project.themeColor] || themeStyles.cyan).accent}15, transparent 80%)`
  );

  const style = themeStyles[project.themeColor] || themeStyles.cyan;
  const Icon = iconMap[project.iconName] || Cpu;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (disableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    const relativeY = e.clientY - rect.top;

    x.set(relativeX / rect.width - 0.5);
    y.set(relativeY / rect.height - 0.5);
    spotlightX.set(relativeX);
    spotlightY.set(relativeY);
  };

  const handleMouseLeave = () => {
    if (disableTilt) return;
    x.set(0);
    y.set(0);
  };

  return (
    <div className="perspective-1000 w-full h-full min-w-0">
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={disableTilt ? undefined : { rotateX, rotateY }}
        className={`w-full group h-full relative min-w-0 ${
          refraction ? 'rounded-[20px]' : 'rounded-2xl'
        } border border-white/15 hover:border-white/25 preserve-3d transition-all duration-300 overflow-hidden ${style.border} ${style.glow}`}
      >
        <PortfolioGlassCard
          refraction={refraction}
          borderRadius={refraction ? 20 : 16}
          height="100%"
          className="h-full"
          contentClassName="p-4 sm:p-6 flex flex-col justify-between h-full min-w-0"
        >
          <div className="preserve-3d flex flex-col justify-between h-full relative z-20 min-w-0">
          {/* Header */}
          <div className="flex justify-between items-start gap-3 mb-4 min-w-0">
            <div className={`p-2.5 bg-white/[0.08] border rounded-xl relative shrink-0 ${style.iconRing}`}>
              <Icon className={`w-5 h-5 ${style.text}`} aria-hidden="true" />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
              {project.runtimeNote && (
                <span className="text-xs font-mono px-2 py-0.5 rounded border border-white/15 bg-white/[0.08] text-zinc-100 break-words">
                  {project.runtimeNote}
                </span>
              )}
              <span className={`text-xs font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-bold shrink-0 ${style.badge}`}>
                {project.status}
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="mb-4 min-w-0">
            <h3 className="text-xl font-black text-white tracking-tight mb-1.5 break-words">
              {project.title}
            </h3>
            <p className="text-zinc-200 font-sans text-xs md:text-sm leading-relaxed mb-4 break-words">
              {project.summary}
            </p>

            {/* Concrete Result */}
            <div className={`p-3 rounded-xl border text-xs leading-relaxed font-sans mb-4 min-w-0 break-words ${style.resultBox}`}>
              <span className="font-mono font-bold uppercase tracking-wider text-xs block mb-1">
                Verified Outcome
              </span>
              <p>{project.concreteResult}</p>
            </div>

            {/* Optional visual preview */}
            {project.visualPreview === 'caption-comparison' && <CaptionComparisonPreview />}
            {project.visualPreview === 'git-dag' && <GitDagPreview />}
          </div>

          {/* Stack chips */}
          <div className="flex flex-wrap gap-1.5 mb-4 min-w-0">
            {project.techStack.slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                className={`px-2.5 py-1 text-xs font-mono font-semibold rounded border ${style.pillBg} ${style.pillText}`}
              >
                {tech.name}
              </span>
            ))}
          </div>

          {/* Focusable Footer Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-white/10 mt-auto">
            <button
              type="button"
              onClick={onClick}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-mono font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Case study</span>
            </button>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border border-white/15 bg-white/[0.08] text-zinc-100 hover:text-white hover:bg-white/[0.14] hover:border-white/30 text-xs font-mono font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border border-white/15 bg-white/[0.08] text-zinc-100 hover:text-white hover:bg-white/[0.14] hover:border-white/30 text-xs font-mono font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live demo</span>
              </a>
            )}
          </div>
          </div>
        </PortfolioGlassCard>
        {!disableTilt && (
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            style={{ background: spotlightBackground }}
          />
        )}
      </motion.article>
    </div>
  );
}
