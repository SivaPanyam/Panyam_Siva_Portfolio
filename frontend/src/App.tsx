import { useEffect, useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useUIStore, type GlobalAccentTheme } from './store/uiStore';
import { transitions } from './utils/motion';
import BootSequence from './components/BootSequence';
import DockNavbar from './components/DockNavbar';
import SystemTelemetryInspector from './components/SystemTelemetryInspector';
import {
  ChevronRight,
  Terminal as TermIcon,
  FileText,
  Mail,
  GitBranch,
  ExternalLink
} from 'lucide-react';
import { portfolioProjects } from './utils/projectData';
import type { ProjectData } from './utils/projectData';
import ProjectCard from './components/ProjectCard';
import MatrixRain from './components/MatrixRain';
import DevOverlayWidgets from './components/DevOverlayWidgets';
import ScrollReveal from './components/ScrollReveal';
import SkillsSection from './components/SkillsSection';
import ExperienceTimeline from './components/ExperienceTimeline';
import EducationSection from './components/EducationSection';
import CommunitySection from './components/CommunitySection';
import CertificationsShowcase from './components/CertificationsShowcase';
import DesignLabSection from './components/DesignLabSection';
import Aurora from './components/backgrounds/Aurora';
import Squares from './components/backgrounds/Squares';
import HalftoneReveal from './components/animations/HalftoneReveal';
import SplitFlapText from './components/animations/SplitFlapText';

const AURORA_COLOR_STOPS: Record<GlobalAccentTheme, [string, string, string]> = {
  default: ['#18181b', '#52525b', '#d4d4d8'],
  cyan: ['#083344', '#06b6d4', '#22d3ee'],
  matrix: ['#052e16', '#39ff14', '#22c55e'],
  amber: ['#451a03', '#f59e0b', '#fbbf24'],
  violet: ['#2e1065', '#8b5cf6', '#c084fc'],
  rose: ['#4c0519', '#f43f5e', '#fb7185'],
};

// Dynamically split chunks to reduce FCP payload
const HeroScene = lazy(() => import('./components/HeroScene'));
const Terminal = lazy(() => import('./components/Terminal'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));

function App() {
  const {
    toggleTerminal,
    toggleCommandPalette,
    isDevModeActive,
    toggleDevMode,
    activeTheme
  } = useUIStore();
  const [isBooting, setIsBooting] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown'];
    let typedSequence: string[] = [];

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (e.key === '`') {
        e.preventDefault();
        toggleTerminal();
      }

      typedSequence.push(e.key);
      typedSequence = typedSequence.slice(-konami.length);
      if (typedSequence.join(',') === konami.join(',')) {
        toggleDevMode();
        typedSequence = [];
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTerminal, toggleCommandPalette, toggleDevMode]);

  const featuredProjects = portfolioProjects.filter((p) => p.category === 'featured');
  const moreProjects = portfolioProjects.filter((p) => p.category === 'more');

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`bg-[#05060a] text-zinc-100 min-h-screen relative font-mono overflow-x-hidden selection:bg-white selection:text-black transition-colors duration-700 theme-${activeTheme} ${
          isDevModeActive ? 'dev-mode-active' : ''
        }`}
      >
        <div className="fixed inset-0 z-0 pointer-events-none [mask-image:radial-gradient(ellipse_85%_75%_at_50%_30%,#000_25%,transparent_100%)]">
          <Squares
            direction="diagonal"
            speed={isMobile ? 0 : 0.18}
            borderColor="rgba(244, 241, 234, 0.07)"
            squareSize={isMobile ? 56 : 48}
            hoverFillColor="rgba(244, 241, 234, 0.12)"
          />
        </div>

        <div
          className="fixed inset-x-0 top-0 h-[72vh] max-h-[680px] z-0 pointer-events-none overflow-hidden opacity-45"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, transparent 100%)'
          }}
        >
          <Aurora
            colorStops={AURORA_COLOR_STOPS[activeTheme] || AURORA_COLOR_STOPS.default}
            amplitude={0.85}
            blend={0.55}
            speed={isMobile ? 0.25 : 0.45}
          />
        </div>

        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>

        <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_75%_65%_at_50%_18%,rgba(5,6,10,0.22),rgba(5,6,10,0.88)_78%,#05060a_100%)]" />
        {isDevModeActive && (
          <div className="fixed inset-0 z-30 pointer-events-none scanlines-overlay opacity-15" />
        )}

        <AnimatePresence mode="wait">
          {isBooting ? (
            <BootSequence key="boot" onComplete={() => setIsBooting(false)} />
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="relative z-10"
            >
              {isDevModeActive && <MatrixRain />}
              {isDevModeActive && <DevOverlayWidgets />}

              <DockNavbar />

              <div className="hidden lg:block">
                <SystemTelemetryInspector />
              </div>

              <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-16 relative z-10">
                {/* 1. HERO SECTION */}
                <section
                  id="home"
                  className="min-h-[76vh] py-10 md:py-16 flex items-center relative scroll-mt-24"
                >
                  <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_320px] gap-10 md:gap-12 items-center">
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={transitions.easeSnappy}
                      className="min-w-0 max-w-3xl space-y-6 text-left"
                    >
                      <p className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full bg-[#f4f1ea] mr-2 align-middle"
                          aria-hidden="true"
                        />
                        Bengaluru, India • Software Trainee Engineer @ XCEL Corp
                      </p>

                      <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.08]">
                        <SplitFlapText
                          text="PANYAM SIVA"
                          aria-label="Panyam Siva"
                          padTo={11}
                          tileColor="#0c0c10"
                          textColor="#f4f1ea"
                          accentColor="#f4f1ea"
                          fontSize="clamp(1.5rem, 6.1vw, 3.25rem)"
                          gap="clamp(3px, 0.7vw, 6px)"
                          tileRadius={8}
                          flipDuration={0.11}
                          stagger={0.055}
                          flipsPerChar={8}
                          loop={false}
                          intro
                          replayOnClick
                          replayOnHover
                          className="mb-1"
                        />
                        <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-zinc-300 mt-2">
                          AI &amp; Software Engineering
                        </span>
                      </h1>

                      <p className="max-w-2xl text-zinc-200 text-sm sm:text-base md:text-lg leading-relaxed font-sans select-text">
                        I’m a Software Trainee Engineer in Bengaluru. I build and test Python APIs, full-stack apps, and LLM agent workflows. Open to AI and software engineering internships.
                      </p>

                      {/* Primary & Secondary CTAs */}
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <a
                          href="#projects"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-full font-bold text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060a]"
                        >
                          <span>View projects</span>
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </a>

                        <a
                          href="/Panyam_Siva_Resume.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-700 bg-zinc-950/80 hover:border-white text-white rounded-full font-bold text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060a]"
                        >
                          <FileText className="w-4 h-4" aria-hidden="true" />
                          <span>View résumé (PDF)</span>
                        </a>

                        <a
                          href="mailto:sivapanyam1@gmail.com"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-700 bg-zinc-950/80 hover:border-white text-zinc-200 hover:text-white rounded-full font-bold text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060a]"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Email me</span>
                        </a>

                        <button
                          type="button"
                          onClick={toggleTerminal}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-800 bg-zinc-950/60 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-full font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060a]"
                        >
                          <TermIcon className="w-4 h-4 text-zinc-300" aria-hidden="true" />
                          <span>Open interactive shell (`)</span>
                        </button>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={transitions.easeSnappy}
                      className="min-w-0 flex justify-center md:justify-end"
                    >
                      <div className="relative aspect-square w-64 sm:w-72 lg:w-80 max-w-full mx-auto rounded-2xl border border-zinc-700/70 bg-[#120f17] shadow-[0_0_40px_-12px_rgba(244,241,234,0.18)] overflow-hidden">
                        <HalftoneReveal
                          src="/siva-portrait.jpg"
                          alt="Portrait of Panyam Siva"
                          fit="cover"
                          mode="mono"
                          shape="dot"
                          inkColor="#f4f1ea"
                          paperColor="#120f17"
                          cellSize={6}
                          angle={45}
                          dotScale={1}
                          contrast={1.1}
                          revealRadius={160}
                          softness={0.6}
                          linger={1.2}
                          wander={false}
                          clickBurst={true}
                          intro={true}
                          reducedMotion={false}
                        />
                      </div>
                    </motion.div>
                  </div>
                </section>

                {/* 2. PROJECTS SECTION */}
                <section id="projects" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Featured Projects
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Benchmarks, Prototypes &amp; Interactive Systems
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mb-16">
                      {featuredProjects.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onClick={() => setSelectedProject(project)}
                        />
                      ))}
                    </div>

                    <div className="mb-8 pt-8 border-t border-zinc-900/80">
                      <h3 className="text-lg font-bold tracking-wider uppercase text-white mb-1">
                        More Projects
                      </h3>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Additional Engineering Builds &amp; Prototypes
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {moreProjects.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onClick={() => setSelectedProject(project)}
                        />
                      ))}
                    </div>
                  </ScrollReveal>
                </section>

                {/* 3. EXPERIENCE SECTION */}
                <section id="experience" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Experience
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Verified Roles &amp; Internships
                      </p>
                    </div>
                    <ExperienceTimeline />
                  </ScrollReveal>
                </section>

                {/* 4. EDUCATION SECTION */}
                <section id="education" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Education
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Academic Background
                      </p>
                    </div>
                    <EducationSection />
                  </ScrollReveal>
                </section>

                {/* 5. COMMUNITY & HACKATHONS SECTION */}
                <section id="community" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Community &amp; Hackathons
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Developer Outreach &amp; Applied Prototyping
                      </p>
                    </div>
                    <CommunitySection />
                  </ScrollReveal>
                </section>

                {/* 6. SKILLS SECTION */}
                <section id="skills" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Skills &amp; Project Context
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Capabilities Grounded in Built Systems
                      </p>
                    </div>
                    <SkillsSection />
                  </ScrollReveal>
                </section>

                {/* 7. CERTIFICATIONS SECTION */}
                <section id="certifications" className="py-20 border-t border-zinc-900 select-text scroll-mt-24">
                  <ScrollReveal delay={0.05}>
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Certifications &amp; Coursework
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        NPTEL (IIT) &amp; Cloud / AI Credentials
                      </p>
                    </div>
                    <CertificationsShowcase />
                  </ScrollReveal>
                </section>

                {/* 8. CONTACT SECTION */}
                <section
                  id="contact"
                  className="py-20 border-t border-zinc-900 flex flex-col justify-center items-center select-text text-center scroll-mt-24"
                >
                  <ScrollReveal delay={0.05}>
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold tracking-wider uppercase text-white mb-2">
                        Contact
                      </h2>
                      <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Open to AI &amp; Software Engineering Internships
                      </p>
                    </div>
                    <div className="max-w-lg mx-auto text-sm space-y-6">
                      <p className="text-zinc-300 font-sans leading-relaxed">
                        Reach out directly via email, inspect my résumé PDF, or review my code and background on GitHub and LinkedIn.
                      </p>
                      <div className="flex flex-wrap justify-center gap-3 font-mono text-xs">
                        <a
                          href="mailto:sivapanyam1@gmail.com"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-full font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Email me</span>
                        </a>

                        <a
                          href="/Panyam_Siva_Resume.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-700 bg-zinc-950/80 hover:border-white text-zinc-200 hover:text-white rounded-full font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <FileText className="w-4 h-4" aria-hidden="true" />
                          <span>View résumé (PDF)</span>
                        </a>

                        <a
                          href="https://github.com/SivaPanyam"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-700 bg-zinc-950/80 hover:border-white text-zinc-200 hover:text-white rounded-full font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <GitBranch className="w-4 h-4" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>

                        <a
                          href="https://www.linkedin.com/in/siva-panyam-587268290/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 border border-zinc-700 bg-zinc-950/80 hover:border-white text-zinc-200 hover:text-white rounded-full font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          <span>LinkedIn</span>
                        </a>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>

                {/* 9. OPTIONAL COLLAPSIBLE DESIGN LAB */}
                <section id="design-lab" className="py-16 border-t border-zinc-900 select-text pb-28 scroll-mt-24">
                  <DesignLabSection />
                </section>
              </main>

              {/* Static System info footer overlay */}
              <div className="fixed bottom-6 left-6 z-30 hidden lg:block font-mono text-xs text-zinc-400 uppercase tracking-tight select-none pointer-events-none">
                <div>Bengaluru, India</div>
              </div>

              <Suspense fallback={null}>
                <Terminal />
              </Suspense>

              <AnimatePresence>
                {selectedProject && (
                  <Suspense fallback={null}>
                    <ProjectModal
                      project={selectedProject}
                      onClose={() => setSelectedProject(null)}
                    />
                  </Suspense>
                )}
              </AnimatePresence>

              <Suspense fallback={null}>
                <CommandPalette
                  onSelectProject={(id) => {
                    const project = portfolioProjects.find((p) => p.id === id);
                    if (project) {
                      setSelectedProject(project);
                    }
                  }}
                />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
