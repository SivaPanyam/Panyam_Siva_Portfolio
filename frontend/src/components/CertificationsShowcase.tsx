// frontend/src/components/CertificationsShowcase.tsx
import { motion } from 'framer-motion';
import { Award, Clock, ExternalLink, CheckCircle2 } from 'lucide-react';
import { certificationsList } from '../utils/profileData';
import { transitions, variants } from '../utils/motion';
import PortfolioGlassCard from './PortfolioGlassCard';

const themeStyles: Record<
  string,
  {
    border: string;
    glow: string;
    badge: string;
    text: string;
  }
> = {
  amber: {
    border: 'border-white/15 hover:border-white/25',
    glow: 'glow-amber',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    text: 'text-amber-300'
  },
  emerald: {
    border: 'border-white/15 hover:border-white/25',
    glow: 'glow-emerald',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-300'
  },
  cyan: {
    border: 'border-white/15 hover:border-white/25',
    glow: 'glow-cyan',
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    text: 'text-cyan-300'
  },
  violet: {
    border: 'border-white/15 hover:border-white/25',
    glow: 'glow-violet',
    badge: 'bg-violet-500/10 text-cyan-300 border-violet-500/30',
    text: 'text-cyan-300'
  },
  rose: {
    border: 'border-white/15 hover:border-white/25',
    glow: 'glow-rose',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    text: 'text-rose-300'
  }
};

export default function CertificationsShowcase() {
  return (
    <motion.div
      variants={variants.staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-10% 0px' }}
      className="grid md:grid-cols-2 gap-4 sm:gap-6"
    >
      {certificationsList.map((cert) => {
        const style = themeStyles[cert.themeColor] || themeStyles.cyan;
        const isInProgress = cert.status === 'In progress';

        return (
          <motion.article
            key={cert.id}
            variants={variants.slideUpFade}
            whileHover={{ y: -3 }}
            transition={transitions.springHover}
            className={`border rounded-2xl relative h-full min-w-0 overflow-hidden transition-all duration-300 ${style.border} ${style.glow}`}
          >
            <PortfolioGlassCard
              refraction={false}
              borderRadius={16}
              height="100%"
              className="h-full"
              contentClassName="p-4 sm:p-6 flex flex-col justify-between h-full min-w-0"
            >
            <div className="min-w-0">
              {/* Header */}
              <div className="flex flex-col min-[420px]:flex-row justify-between items-start gap-3 mb-3 border-b border-white/10 pb-3 min-w-0">
                <div className="text-left font-mono space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-200 font-bold uppercase tracking-wide">
                    <Award className={`w-3.5 h-3.5 shrink-0 ${style.text}`} aria-hidden="true" />
                    <span>{cert.issuer}</span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-zinc-300">{cert.date}</span>
                  </div>
                  <h3 className="font-bold text-white text-sm md:text-base tracking-tight leading-snug break-words">
                    {cert.name}
                  </h3>
                  {cert.issuerDetail && (
                    <p className="text-xs font-sans text-zinc-200 break-words">{cert.issuerDetail}</p>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                    isInProgress
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {isInProgress ? (
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{cert.status}</span>
                </span>
              </div>

              {/* Verified Course Metadata (NPTEL Roll No / Course Code / Duration / Score) */}
              {(cert.duration || cert.score || cert.referenceCode) && (
                <dl className="grid grid-cols-1 gap-1.5 mb-4 p-3 rounded-xl border border-white/15 bg-white/[0.08] text-zinc-200 text-xs font-mono min-w-0">
                  {cert.duration && (
                    <div className="flex flex-wrap justify-between gap-2 min-w-0">
                      <dt className="text-zinc-300">Coursework:</dt>
                      <dd className="text-zinc-200 break-words">{cert.duration}</dd>
                    </div>
                  )}
                  {cert.score && (
                    <div className="flex flex-wrap justify-between gap-2 min-w-0">
                      <dt className="text-zinc-300">Score:</dt>
                      <dd className={`font-bold break-words ${style.text}`}>{cert.score}</dd>
                    </div>
                  )}
                  {cert.referenceCode && (
                    <div className="flex flex-wrap justify-between gap-2 min-w-0">
                      <dt className="text-zinc-300">{cert.referenceLabel || 'Code'}:</dt>
                      <dd
                        className="text-white font-bold select-all break-all sm:break-normal min-w-0 tabular-nums tracking-wide"
                        aria-label={`${cert.referenceLabel || 'Code'}: ${cert.referenceCode}`}
                      >
                        {cert.referenceCode}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Skills Exposure Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4 font-mono text-xs">
                {cert.skillsExposure.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-0.5 rounded-lg bg-white/[0.08] border border-white/15 text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {cert.credentialUrl && (
              <div className="flex justify-end items-center border-t border-white/10 pt-3 mt-auto">
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 bg-white text-black text-xs font-mono font-bold rounded-lg hover:bg-zinc-200 transition-colors"
                >
                  <span>View Credential</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
            </PortfolioGlassCard>
          </motion.article>
        );
      })}
    </motion.div>
  );
}
