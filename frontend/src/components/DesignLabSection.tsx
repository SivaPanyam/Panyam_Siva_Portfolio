// frontend/src/components/DesignLabSection.tsx
import { useState } from 'react';
import { ChevronDown, ChevronUp, Palette } from 'lucide-react';
import BrandShowcase from './BrandShowcase';

export default function DesignLabSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 border border-zinc-800 bg-zinc-950/70 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-white font-mono text-sm font-bold uppercase">
            <Palette className="w-4 h-4 text-zinc-300" aria-hidden="true" />
            <span>Interactive Design System &amp; Theme Sandbox</span>
          </div>
          <p className="text-xs md:text-sm font-sans text-zinc-300">
            Optional UI playground for inspecting color themes, SVG logo variants, typography scale, and motion presets.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="design-lab-panel"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-white font-mono text-xs font-bold cursor-pointer shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>{isOpen ? 'Hide Design Lab' : 'Open Design Lab'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <div id="design-lab-panel" className="pointer-events-auto">
          <BrandShowcase />
        </div>
      )}
    </div>
  );
}
