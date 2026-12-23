// frontend/src/components/SkillsSection.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Monitor, Server, Cloud, Database, Wrench, ChevronRight, Sparkles } from 'lucide-react';
import { skillCategories } from '../utils/profileData';
import { transitions } from '../utils/motion';
import PortfolioGlassCard from './PortfolioGlassCard';

const iconMap = {
  Brain,
  Monitor,
  Server,
  Cloud,
  Database,
  Wrench
};

const themeStyles: Record<
  string,
  {
    border: string;
    glow: string;
    badge: string;
    dot: string;
    text: string;
  }
> = {
  amber: {
    border: 'hover:border-amber-500/40',
    glow: 'glow-amber',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    dot: 'bg-amber-400',
    text: 'text-amber-400'
  },
  emerald: {
    border: 'hover:border-emerald-500/40',
    glow: 'glow-emerald',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    dot: 'bg-emerald-400',
    text: 'text-emerald-400'
  },
  cyan: {
    border: 'hover:border-cyan-500/40',
    glow: 'glow-cyan',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
    dot: 'bg-cyan-400',
    text: 'text-cyan-400'
  },
  violet: {
    border: 'hover:border-violet-500/40',
    glow: 'glow-violet',
    badge: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
    dot: 'bg-violet-400',
    text: 'text-violet-400'
  },
  rose: {
    border: 'hover:border-rose-500/40',
    glow: 'glow-rose',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
    dot: 'bg-rose-400',
    text: 'text-rose-400'
  }
};

export default function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredCategories =
    activeCategory === null ? skillCategories : skillCategories.filter((cat) => cat.id === activeCategory);

  return (
    <div className="space-y-8">
      {/* Category Selection Filter Tabs */}
      <div className="flex flex-wrap gap-2 justify-start font-mono text-xs uppercase">
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          className={`px-4 py-2 min-h-[44px] rounded-full border transition-all duration-200 cursor-pointer flex items-center gap-1.5 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            activeCategory === null
              ? 'bg-white text-black border-white'
              : 'border-white/15 text-zinc-200 hover:text-white hover:border-white/30 bg-white/[0.08] backdrop-blur-md'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All Capabilities</span>
        </button>

        {skillCategories.map((cat) => {
          const style = themeStyles[cat.themeColor] || themeStyles.cyan;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-2 min-h-[44px] rounded-full border transition-all duration-200 cursor-pointer flex items-center gap-1.5 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isActive
                  ? `bg-white/[0.16] text-white ${style.border} ${style.glow} border-white/35 backdrop-blur-md`
                  : 'border-white/15 text-zinc-200 hover:text-white hover:border-white/30 bg-white/[0.08] backdrop-blur-md'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${style.dot}`} />
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Capability Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory || 'all'}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className={`grid gap-6 ${activeCategory === null ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 max-w-2xl mx-auto'}`}
        >
          {filteredCategories.map((cat) => {
            const style = themeStyles[cat.themeColor] || themeStyles.cyan;
            const Icon = iconMap[cat.iconName] || Brain;

            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -3 }}
                transition={transitions.springHover}
                className={`border border-white/15 hover:border-white/25 rounded-2xl relative group h-full min-w-0 overflow-hidden transition-all duration-300 ${style.border} ${style.glow}`}
              >
                <PortfolioGlassCard
                  refraction={false}
                  borderRadius={16}
                  height="100%"
                  className="h-full"
                  contentClassName="p-4 sm:p-6 flex flex-col justify-between h-full min-w-0"
                >
                <div className="min-w-0">
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-5">
                    <div className="p-2.5 bg-white/[0.08] border border-white/15 text-zinc-100 rounded-xl shrink-0">
                      <Icon className={`w-5 h-5 ${style.text}`} aria-hidden="true" />
                    </div>
                    <span className={`text-xs font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold ${style.badge}`}>
                      {cat.subtitle}
                    </span>
                  </div>

                  <h3 className="text-white text-sm font-bold uppercase tracking-wide mb-5 font-mono break-words">
                    {cat.title}
                  </h3>

                  <div className="space-y-4 min-w-0">
                    {cat.skills.map((skill, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-white/15 bg-white/[0.08] text-zinc-100 space-y-1.5 min-w-0">
                        <div className="font-mono text-xs font-bold text-white break-words">{skill.name}</div>
                        <p className="font-sans text-xs text-zinc-200 leading-relaxed break-words">{skill.projectContext}</p>
                        {skill.testSetup && (
                          <div className="text-xs text-zinc-300 font-mono flex items-start gap-1.5 pt-1 min-w-0">
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-zinc-300 mt-0.5" aria-hidden="true" />
                            <span className="break-words min-w-0">{skill.testSetup}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                </PortfolioGlassCard>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
