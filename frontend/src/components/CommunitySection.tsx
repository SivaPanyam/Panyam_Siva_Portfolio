// frontend/src/components/CommunitySection.tsx
import { Users, Cpu, ChevronRight } from 'lucide-react';
import { communityAndHackathons } from '../utils/profileData';
import PortfolioGlassCard from './PortfolioGlassCard';

const themeStyles: Record<string, { border: string; badge: string; text: string }> = {
  emerald: {
    border: 'hover:border-emerald-500/40',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-300'
  },
  cyan: {
    border: 'hover:border-cyan-500/40',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    text: 'text-cyan-300'
  }
};

export default function CommunitySection() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {communityAndHackathons.map((item) => {
        const style = themeStyles[item.themeColor] || themeStyles.cyan;
        const Icon = item.type === 'Community Role' ? Users : Cpu;

        return (
          <PortfolioGlassCard
            key={item.id}
            as="article"
            refraction={false}
            borderRadius={16}
            height="100%"
            className={`border border-white/15 hover:border-white/25 transition-colors ${style.border}`}
            contentClassName="p-4 sm:p-6 flex flex-col justify-between h-full min-w-0"
          >
            <div className="min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-white/10 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-zinc-200 shrink-0">
                    <Icon className={`w-5 h-5 ${style.text}`} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-white tracking-tight break-words">{item.title}</h3>
                    <p className="text-xs font-mono text-zinc-300 break-words">
                      {item.organization} • {item.period}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-mono px-2.5 py-0.5 rounded-full border font-semibold shrink-0 w-fit ${style.badge}`}>
                  {item.type}
                </span>
              </div>

              <ul className="space-y-2.5 text-xs md:text-sm font-sans text-zinc-200 leading-relaxed mb-5 min-w-0">
                {item.highlights.map((h, idx) => (
                  <li key={idx} className="flex items-start gap-2 min-w-0">
                    <ChevronRight className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="min-w-0 break-words">{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10 mt-auto">
              {item.stack.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 text-xs font-mono rounded-lg bg-white/[0.08] border border-white/15 text-zinc-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </PortfolioGlassCard>
        );
      })}
    </div>
  );
}
