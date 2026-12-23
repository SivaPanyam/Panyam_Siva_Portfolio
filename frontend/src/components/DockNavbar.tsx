// frontend/src/components/DockNavbar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useUIStore } from '../store/uiStore';
import { Terminal as TerminalIcon, FileText, Menu, X } from 'lucide-react';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 w-full border-b border-zinc-900/90 bg-zinc-950/85 backdrop-blur-xl font-mono pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-[60px] flex items-center justify-between gap-2">
          <a
            href="#home"
            onClick={closeMobileMenu}
            className="inline-flex items-center min-h-[44px] px-2 text-sm font-bold tracking-tight text-white hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md shrink-0 whitespace-nowrap"
          >
            Panyam Siva
          </a>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 lg:gap-1.5">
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
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 sm:px-3 text-xs text-zinc-300 hover:text-white border border-transparent hover:border-zinc-800 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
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
                    className={`inline-flex items-center min-h-[44px] px-2.5 sm:px-3 text-xs rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap ${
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
              onClick={() => {
                if (isMobileMenuOpen) setIsMobileMenuOpen(false);
                toggleTerminal();
              }}
              aria-label="Open developer shell"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-emerald-300 border border-emerald-500/30 bg-emerald-950/20 hover:bg-emerald-500/15 hover:border-emerald-400 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
            >
              <TerminalIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Shell</span>
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 text-zinc-200 hover:text-white border border-zinc-800 hover:border-zinc-600 bg-zinc-900/60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-30 md:hidden font-mono">
          <div
            onClick={closeMobileMenu}
            aria-hidden="true"
            className="absolute inset-0 bg-black/75 backdrop-blur-sm touch-none"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="relative z-10 mt-[calc(60px+env(safe-area-inset-top,0px))] mx-3 p-3 rounded-xl border border-zinc-800 bg-zinc-950/95 shadow-2xl flex flex-col gap-1 max-h-[calc(100dvh-5rem)] overflow-y-auto"
          >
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
                    onClick={closeMobileMenu}
                    className="inline-flex items-center gap-2 min-h-[44px] w-full px-3 text-sm text-zinc-200 hover:text-white border border-transparent hover:border-zinc-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <FileText className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              }

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={closeMobileMenu}
                  aria-current={isActive ? 'location' : undefined}
                  className={`inline-flex items-center min-h-[44px] w-full px-3 text-sm rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? 'bg-zinc-900 text-white border border-zinc-700 font-bold'
                      : 'text-zinc-200 hover:text-white border border-transparent hover:border-zinc-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
};

export default DockNavbar;
