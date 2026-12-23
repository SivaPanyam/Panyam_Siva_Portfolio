// frontend/src/components/CommandPalette.tsx
import { useState, useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useUIStore } from '../store/uiStore';
import { portfolioProjects } from '../utils/projectData';
import { Search, Navigation, Terminal, Cpu, FileText, ArrowRight, X } from 'lucide-react';

interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Commands' | 'Projects';
  shortcut?: string;
  action: () => void;
}

interface PaletteProps {
  onSelectProject: (projectId: string) => void;
}

export default function CommandPalette({ onSelectProject }: PaletteProps) {
  const {
    isCommandPaletteOpen,
    toggleCommandPalette,
    toggleTerminal,
    cycleNextTheme,
    toggleAudioSynth,
    isAudioSynthActive
  } = useUIStore();

  const [query, setQuery] = useState('');
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile || !isCommandPaletteOpen || typeof window === 'undefined' || !window.visualViewport) {
      return;
    }
    const vv = window.visualViewport;
    const handleViewportChange = () => setViewportHeight(Math.round(vv.height));
    handleViewportChange();
    vv.addEventListener('resize', handleViewportChange);
    vv.addEventListener('scroll', handleViewportChange);
    return () => {
      vv.removeEventListener('resize', handleViewportChange);
      vv.removeEventListener('scroll', handleViewportChange);
    };
  }, [isMobile, isCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isCommandPaletteOpen, toggleCommandPalette]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    toggleCommandPalette();
  };

  const actions: PaletteAction[] = [
    {
      id: 'nav-home',
      title: 'Navigate: Home',
      subtitle: 'Jump to the top introduction section.',
      category: 'Navigation',
      action: () => scrollToSection('home')
    },
    {
      id: 'nav-projects',
      title: 'Navigate: Projects',
      subtitle: 'Browse featured work and additional projects.',
      category: 'Navigation',
      action: () => scrollToSection('projects')
    },
    {
      id: 'nav-experience',
      title: 'Navigate: Experience',
      subtitle: 'Jump to verified employment and internship timeline.',
      category: 'Navigation',
      action: () => scrollToSection('experience')
    },
    {
      id: 'nav-education',
      title: 'Navigate: Education',
      subtitle: 'View B.E. Computer Science and Engineering details.',
      category: 'Navigation',
      action: () => scrollToSection('education')
    },
    {
      id: 'nav-community',
      title: 'Navigate: Community & Hackathons',
      subtitle: 'Hackathon prototypes and applied engineering projects.',
      category: 'Navigation',
      action: () => scrollToSection('community')
    },
    {
      id: 'nav-skills',
      title: 'Navigate: Skills',
      subtitle: 'Inspect technical capabilities by project context.',
      category: 'Navigation',
      action: () => scrollToSection('skills')
    },
    {
      id: 'nav-certifications',
      title: 'Navigate: Certifications',
      subtitle: 'View NPTEL (IIT) and cloud/AI credentials.',
      category: 'Navigation',
      action: () => scrollToSection('certifications')
    },
    {
      id: 'nav-contact',
      title: 'Navigate: Contact',
      subtitle: 'Email, résumé PDF, GitHub, and LinkedIn.',
      category: 'Navigation',
      action: () => scrollToSection('contact')
    },
    {
      id: 'cmd-terminal',
      title: 'Command: Open Developer Shell',
      subtitle: 'Open the interactive terminal console.',
      category: 'Commands',
      shortcut: '`',
      action: () => {
        toggleCommandPalette();
        toggleTerminal();
      }
    },
    {
      id: 'cmd-theme',
      title: 'Command: Cycle Global Color Theme',
      subtitle: 'Switch between Monochrome, Cyan, Matrix, Amber, Violet, and Rose.',
      category: 'Commands',
      action: () => {
        toggleCommandPalette();
        cycleNextTheme();
      }
    },
    {
      id: 'cmd-audio',
      title: isAudioSynthActive ? 'Command: Mute Ambient Synth' : 'Command: Play Ambient Synth',
      subtitle: 'Toggle procedural ambient focus soundscape.',
      category: 'Commands',
      action: () => {
        toggleCommandPalette();
        toggleAudioSynth();
      }
    },
    {
      id: 'cmd-resume',
      title: 'Link: View résumé (PDF)',
      subtitle: 'Open Panyam_Siva_Resume.pdf in a new tab.',
      category: 'Commands',
      action: () => {
        window.open('/Panyam_Siva_Resume.pdf', '_blank', 'noopener,noreferrer');
        toggleCommandPalette();
      }
    },
    {
      id: 'cmd-linkedin',
      title: 'Link: Open LinkedIn Profile',
      subtitle: 'Connect with Siva Panyam on LinkedIn.',
      category: 'Commands',
      action: () => {
        window.open('https://www.linkedin.com/in/siva-panyam-587268290/', '_blank', 'noopener,noreferrer');
        toggleCommandPalette();
      }
    },
    ...portfolioProjects.map(p => ({
      id: `project-${p.id}`,
      title: `Case Study: ${p.title}`,
      subtitle: `${p.status} — ${p.concreteResult}`,
      category: 'Projects' as const,
      action: () => {
        toggleCommandPalette();
        onSelectProject(p.id);
      }
    }))
  ];

  const filtered = actions.filter(
    a =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      a.category.toLowerCase().includes(query.toLowerCase())
  );

  const activeFocusedIdx = filtered.length === 0 ? 0 : Math.min(focusedIdx, filtered.length - 1);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIdx((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIdx((prev) => (filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeFocusedIdx];
      if (target) {
        target.action();
      }
    }
  };

  const shouldReduceMotion = useReducedMotion();
  const paletteVariants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.15 } },
        exit: { opacity: 0, transition: { duration: 0.1 } }
      }
    : {
        hidden: { opacity: 0, y: -15, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { type: 'spring' as const, stiffness: 350, damping: 28 }
        },
        exit: {
          opacity: 0,
          y: -15,
          scale: 0.98,
          transition: { duration: 0.15 }
        }
      };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-0 sm:pt-[15vh] sm:px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCommandPalette}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer touch-none"
          />

          <motion.div
            variants={paletteVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={
              isMobile && viewportHeight !== null
                ? { height: `${viewportHeight}px`, maxHeight: `${viewportHeight}px` }
                : undefined
            }
            className="w-full sm:max-w-xl h-[100dvh] sm:h-auto bg-zinc-950 border-0 sm:border sm:border-zinc-800 rounded-none sm:rounded-xl shadow-2xl flex flex-col overflow-hidden glass-panel z-10 scanlines-overlay font-mono outline-none"
            role="dialog"
            aria-modal="true"
            aria-label="System Command Palette"
          >
            <div className="flex items-center gap-2 sm:gap-3 px-4 pb-3 pt-[max(0.875rem,env(safe-area-inset-top,0px))] sm:py-3.5 border-b border-zinc-900 bg-zinc-950/60">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setFocusedIdx(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search projects, sections, or commands..."
                className="w-full min-h-[44px] bg-transparent outline-none border-none text-zinc-200 placeholder:text-zinc-500 text-base sm:text-sm font-mono focus:ring-0 p-0 leading-none"
                role="combobox"
                aria-expanded={isCommandPaletteOpen}
                aria-autocomplete="list"
                aria-controls="palette-options"
                aria-activedescendant={filtered[activeFocusedIdx] ? `palette-option-${filtered[activeFocusedIdx].id}` : undefined}
              />
              <button
                type="button"
                onClick={toggleCommandPalette}
                aria-label="Close command palette"
                className="sm:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 border border-zinc-800 hover:border-zinc-600 rounded-lg text-zinc-300 hover:text-white bg-zinc-900/70 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="hidden sm:block text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 select-none font-sans shrink-0">
                ESC
              </div>
            </div>

            <div
              ref={listRef}
              id="palette-options"
              role="listbox"
              aria-label="Available command and section actions"
              className="flex-1 sm:flex-none sm:max-h-[320px] overflow-y-auto overscroll-contain custom-scrollbar p-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:pb-2 space-y-0.5"
            >
              {filtered.length > 0 ? (
                filtered.map((action, idx) => {
                  const isFocused = idx === activeFocusedIdx;
                  let CategoryIcon = Navigation;
                  if (action.category === 'Commands') CategoryIcon = Terminal;
                  else if (action.category === 'Projects') CategoryIcon = Cpu;

                  return (
                    <button
                      key={action.id}
                      type="button"
                      id={`palette-option-${action.id}`}
                      role="option"
                      aria-selected={isFocused}
                      tabIndex={isFocused ? 0 : -1}
                      onClick={action.action}
                      onMouseEnter={() => setFocusedIdx(idx)}
                      className={`w-full min-h-[44px] text-left p-3 rounded-lg flex items-center justify-between gap-4 cursor-pointer transition-all duration-150 ${
                        isFocused
                          ? 'bg-zinc-900 border border-zinc-800/80 text-white shadow-md'
                          : 'border border-transparent text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-1.5 rounded-md ${isFocused ? 'bg-zinc-800 text-white' : 'bg-zinc-950/40 text-zinc-400'}`}>
                          <CategoryIcon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-xs font-bold truncate ${isFocused ? 'text-zinc-100' : 'text-zinc-300'}`}>
                            {action.title}
                          </h4>
                          <p className="text-xs text-zinc-400 truncate leading-relaxed mt-0.5 font-sans">
                            {action.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 select-none">
                        {action.shortcut && (
                          <span className="text-xs bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-zinc-400 font-bold uppercase">
                            {action.shortcut}
                          </span>
                        )}
                        {isFocused && <ArrowRight className="w-3.5 h-3.5 text-zinc-300" />}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-10 text-center flex flex-col items-center justify-center text-zinc-400 text-xs gap-1.5">
                  <FileText className="w-5 h-5 text-zinc-500" />
                  <span>No matching items found.</span>
                </div>
              )}
            </div>

            <div className="hidden sm:flex px-4 py-2 bg-zinc-950/90 border-t border-zinc-900 justify-between items-center text-xs text-zinc-400 select-none">
              <div className="flex gap-3">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
              </div>
              <span>COMMAND PALETTE</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
