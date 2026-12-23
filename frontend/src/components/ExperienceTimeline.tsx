// frontend/src/components/ExperienceTimeline.tsx
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, ChevronRight, Zap } from 'lucide-react';
import { experienceTimeline } from '../utils/profileData';
import PortfolioGlassCard from './PortfolioGlassCard';

const iconMap = {
  professional: Briefcase,
  internship: GraduationCap
};

const themeStyles: Record<
  string,
  {
    border: string;
    glow: string;
    badge: string;
    bullet: string;
    metricBorder: string;
    metricText: string;
    text: string;
  }
> = {
  amber: {
    border: 'hover:border-amber-500/40 border-zinc-800 bg-amber-950/5',
    glow: 'glow-amber',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    bullet: 'bg-amber-500 border-amber-400/50',
    metricBorder: 'border-amber-900/50 bg-amber-950/15',
    metricText: 'text-amber-300',
    text: 'text-amber-400'
  },
  emerald: {
    border: 'hover:border-emerald-500/40 border-zinc-800 bg-emerald-950/5',
    glow: 'glow-emerald',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    bullet: 'bg-emerald-500 border-emerald-400/50',
    metricBorder: 'border-emerald-900/50 bg-emerald-950/15',
    metricText: 'text-emerald-300',
    text: 'text-emerald-400'
  },
  cyan: {
    border: 'hover:border-cyan-500/40 border-zinc-800 bg-cyan-950/5',
    glow: 'glow-cyan',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
    bullet: 'bg-cyan-500 border-cyan-400/50',
    metricBorder: 'border-cyan-900/50 bg-cyan-950/15',
    metricText: 'text-cyan-300',
    text: 'text-cyan-400'
  },
  violet: {
    border: 'hover:border-violet-500/40 border-zinc-800 bg-violet-950/5',
    glow: 'glow-violet',
    badge: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
    bullet: 'bg-violet-500 border-violet-400/50',
    metricBorder: 'border-violet-900/50 bg-violet-950/15',
    metricText: 'text-violet-300',
    text: 'text-violet-400'
  }
};

export default function ExperienceTimeline() {
  return (
    <div className="relative overflow-x-clip">
      <div className="absolute left-3 sm:left-1/2 top-4 bottom-4 w-[1px] bg-gradient-to-b from-zinc-900 via-zinc-700 to-zinc-900 pointer-events-none -translate-x-1/2" />

      <div className="space-y-10 sm:space-y-12">
        {experienceTimeline.map((item, idx) => {
          const style = themeStyles[item.themeColor] || themeStyles.cyan;
          const Icon = iconMap[item.category] || Briefcase;
          const isEven = idx % 2 === 0;

          return (
            <div key={item.id} className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center w-full group gap-4">
              <div
                className={`absolute left-3 sm:left-1/2 top-1.5 sm:top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-zinc-950 border-2 z-20 -translate-x-1/2 ${style.bullet}`}
              />

              <div
                className={`w-full sm:w-[46%] ${
                  isEven ? 'sm:order-1 sm:text-right sm:items-end' : 'sm:order-2 sm:text-left sm:items-start'
                } pl-8 sm:pl-0 flex flex-col gap-2 min-w-0`}
              >
                <span className="text-xs text-zinc-300 font-bold tracking-widest font-mono uppercase break-words">{item.period}</span>
                <span
                  className={`text-xs px-3 py-1 border rounded-full uppercase tracking-wider block font-bold w-fit ${style.badge} ${
                    isEven ? 'sm:ml-auto' : 'sm:mr-auto'
                  }`}
                >
                  {item.category === 'professional' ? 'Software Engineering' : 'Internship'}
                </span>
              </div>

              <motion.div
                initial={{ opacity: 0, x: isEven ? -24 : 24, y: 16 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 28, delay: idx * 0.1 }}
                className={`w-full sm:w-[46%] pl-8 sm:pl-0 min-w-0 ${isEven ? 'sm:order-2' : 'sm:order-1'}`}
              >
                <PortfolioGlassCard
                  as="article"
                  refraction={false}
                  borderRadius={16}
                  className={`border transition-all duration-300 ${style.border} ${style.glow}`}
                  contentClassName="p-4 sm:p-6 flex flex-col justify-between min-w-0"
                >
                  <div className="flex items-center gap-3.5 mb-4 border-b border-zinc-800/80 pb-3 min-w-0">
                    <div className="p-2.5 bg-zinc-900/90 border border-zinc-700/80 rounded-xl shrink-0">
                      <Icon className={`w-5 h-5 ${style.text}`} aria-hidden="true" />
                    </div>
                    <div className="text-left font-mono min-w-0">
                      <h3 className="font-bold text-white text-sm md:text-base tracking-tight break-words">{item.role}</h3>
                      <span className="text-xs text-zinc-200 font-semibold block mt-0.5 break-words">
                        {item.company} • <span className="text-zinc-300 font-normal">{item.location}</span>
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 font-sans text-xs md:text-sm text-zinc-300 text-left leading-relaxed mb-5 min-w-0">
                    {item.highlights.map((highlight, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-2.5 min-w-0">
                        <div className="p-0.5 bg-zinc-900/90 border border-zinc-700/80 rounded text-zinc-200 mt-1 shrink-0">
                          <ChevronRight className="w-3 h-3" aria-hidden="true" />
                        </div>
                        <span className="min-w-0 break-words">{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  {item.metrics && item.metrics.length > 0 && (
                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 mb-5 font-mono text-xs">
                      {item.metrics.map((metric, mIdx) => (
                        <div key={mIdx} className={`p-3 rounded-xl border flex flex-col justify-between text-left min-w-0 ${style.metricBorder}`}>
                          <span className="text-zinc-300 uppercase tracking-wide block mb-1 break-words">{metric.label}</span>
                          <span className={`text-sm font-bold tracking-tight break-words ${style.metricText}`}>{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 border-t border-zinc-800/80 pt-4 mt-auto">
                    <span className="text-xs font-mono text-zinc-300 font-bold uppercase mr-1 self-center flex items-center gap-1">
                      <Zap className="w-3 h-3 text-zinc-300" aria-hidden="true" /> Stack:
                    </span>
                    {item.technicalExposure.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 text-xs font-mono font-semibold rounded bg-zinc-900/90 border border-zinc-700/80 text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </PortfolioGlassCard>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
