// frontend/src/components/DockNavbar.tsx
import React, { useState, useEffect } from 'react';
import { useUIStore } from '../store/uiStore';
import { Terminal as TerminalIcon, FileText } from 'lucide-react';

interface NavLinkItem {
  label: string;
  href: string;
  targetId?: string;
  isExternal?: boolean;
  ariaLabel?: string;
}

const navLinks: NavLinkItem[] = [
  { label: 'Projects', href: '#projects', targetId: 'projects' },
  { label: 'Experience', href: '#experience', targetId: 'experience' },
  { label: 'Education', href: '#education', targetId: 'education' },
  {
    label: 'Résumé',
    href: '/Panyam_Siva_Resume.pdf',
    isExternal: true,
    ariaLabel: 'View résumé (PDF)'
  },
  { label: 'Contact', href: '#contact', targetId: 'contact' }
];

const DockNavbar: React.FC = () => {
  const { toggleTerminal } = useUIStore();
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const trackedIds = ['home', 'projects', 'experience', 'education', 'contact'];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight * 0.35;
      const docHeight = document.documentElement.scrollHeight;
      const atBottom = window.innerHeight + window.scrollY >= docHeight - 80;

      if (atBottom) {
        setActiveSection('contact');
        return;
      }

      for (let i = trackedIds.length - 1; i >= 0; i--) {
        const id = trackedIds[i];
        const el = document.getElementById(id);
        if (el && scrollPosition >= el.offsetTop) {
          setActiveSection(id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 w-full border-b border-zinc-900/90 bg-zinc-950/85 backdrop-blur-xl font-mono">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        <a
          href="#home"
          className="inline-flex items-center min-h-[44px] px-2 text-sm font-bold tracking-tight text-white hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md shrink-0"
        >
          Panyam Siva
        </a>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {navLinks.map((item) => {
              const isActive = item.targetId ? activeSection === item.targetId : false;

              if (item.isExternal) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 sm:px-3 text-xs text-zinc-300 hover:text-white border border-transparent hover:border-zinc-800 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              }

              return (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`inline-flex items-center min-h-[44px] px-2.5 sm:px-3 text-xs rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? 'bg-zinc-900 text-white border border-zinc-700 font-bold'
                      : 'text-zinc-300 hover:text-white border border-transparent hover:border-zinc-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTerminal}
            aria-label="Open developer shell"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-emerald-300 border border-emerald-500/30 bg-emerald-950/20 hover:bg-emerald-500/15 hover:border-emerald-400 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 shrink-0"
          >
            <TerminalIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Shell</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default DockNavbar;
