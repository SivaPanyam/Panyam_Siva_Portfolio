// frontend/src/components/DesignLabSection.tsx
import { useState } from 'react';
import { ChevronDown, ChevronUp, Palette } from 'lucide-react';
import BrandShowcase from './BrandShowcase';
import PortfolioGlassCard from './PortfolioGlassCard';

export default function DesignLabSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PortfolioGlassCard
        refraction={false}
        borderRadius={16}
        className="border border-white/15 hover:border-white/25 transition-colors"
        contentClassName="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-white font-mono text-sm font-bold uppercase">
            <Palette className="w-4 h-4 text-zinc-200" aria-hidden="true" />
            <span>Interactive Design System &amp; Theme Sandbox</span>
          </div>
          <p className="text-xs md:text-sm font-sans text-zinc-200">
            Optional UI playground for inspecting color themes, SVG logo variants, typography scale, and motion presets.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="design-lab-panel"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-white/15 bg-white/[0.08] hover:bg-white/[0.14] hover:border-white/30 text-zinc-100 hover:text-white font-mono text-xs font-bold cursor-pointer shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>{isOpen ? 'Hide Design Lab' : 'Open Design Lab'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
        </button>
      </PortfolioGlassCard>

      {isOpen && (
        <div id="design-lab-panel" className="pointer-events-auto">
          <BrandShowcase />
        </div>
      )}
    </div>
  );
}
