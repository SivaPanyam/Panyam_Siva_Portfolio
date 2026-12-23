// frontend/src/components/EducationSection.tsx
import { GraduationCap, MapPin, Calendar } from 'lucide-react';
import { educationList } from '../utils/profileData';
import PortfolioGlassCard from './PortfolioGlassCard';

export default function EducationSection() {
  return (
    <div className="space-y-6">
      {educationList.map((edu) => (
        <PortfolioGlassCard
          key={edu.id}
          as="article"
          refraction={false}
          borderRadius={16}
          className="border border-zinc-800"
          contentClassName="p-4 sm:p-6 md:p-8 flex flex-col md:flex-row justify-between gap-6 min-w-0"
        >
          <div className="space-y-3 min-w-0">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-700/80 text-cyan-400 shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg md:text-xl font-bold text-white tracking-tight break-words">{edu.degree}</h3>
                <p className="text-sm text-zinc-300 font-sans break-words">{edu.institution}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-mono text-zinc-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-zinc-300" aria-hidden="true" />
                <span>{edu.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-300" aria-hidden="true" />
                <span>{edu.period}</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {edu.focusAreas.map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-1 text-xs font-mono rounded-md bg-zinc-900/90 border border-zinc-700/80 text-zinc-200"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center items-start md:items-end shrink-0 border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-8">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-300">Academic Standing</span>
            <span className="text-2xl font-black font-mono text-cyan-300 mt-1">{edu.score}</span>
          </div>
        </PortfolioGlassCard>
      ))}
    </div>
  );
}
