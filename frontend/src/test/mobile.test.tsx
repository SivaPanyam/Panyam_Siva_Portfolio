import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import DockNavbar from '../components/DockNavbar';
import { GlassSurface } from '../components/GlassSurface';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import Terminal from '../components/Terminal';
import CommandPalette from '../components/CommandPalette';
import ArchitectureVisualizer from '../components/ArchitectureVisualizer';
import CertificationsShowcase from '../components/CertificationsShowcase';
import { useUIStore } from '../store/uiStore';
import { portfolioProjects } from '../utils/projectData';

const DESKTOP_CHROMIUM_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width
  });
  window.dispatchEvent(new Event('resize'));
}

function mockMatchMedia(predicate: (query: string) => boolean) {
  return vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches: predicate(query),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }));
}

describe('Mobile Optimization & Touch Target Regression Suite', () => {
  const initialWidth = window.innerWidth;

  beforeEach(() => {
    useUIStore.setState({
      isTerminalOpen: false,
      isCommandPaletteOpen: false,
      isDevModeActive: false,
      isJarvisOpen: false
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    setViewportWidth(initialWidth);
    document.body.style.overflow = '';
    useUIStore.setState({
      isTerminalOpen: false,
      isCommandPaletteOpen: false
    });
  });

  it('DockNavbar 360px mobile drawer toggles aria-expanded, renders 5 44px links, closes on Escape, and restores focus', () => {
    setViewportWidth(360);
    mockMatchMedia((q) => q.includes('max-width: 767px'));

    render(<DockNavbar />);

    // Unique Primary navigation landmark & single Shell button
    expect(screen.getAllByRole('navigation', { name: /Primary navigation/i })).toHaveLength(1);
    const shellButtons = screen.getAllByRole('button', { name: /Open developer shell/i });
    expect(shellButtons).toHaveLength(1);
    expect(shellButtons[0]).toHaveTextContent(/Shell/i);

    const hamburger = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /Mobile navigation/i })).not.toBeInTheDocument();

    fireEvent.click(hamburger);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');

    const mobileNav = screen.getByRole('navigation', { name: /Mobile navigation/i });
    expect(mobileNav).toBeInTheDocument();

    const expectedLabels = ['Projects', 'Experience', 'Education', /View résumé/i, 'Contact'];
    const links = mobileNav.querySelectorAll('a');
    expect(links).toHaveLength(5);

    const mobileQueries = within(mobileNav);
    expectedLabels.forEach((label) => {
      const link = mobileQueries.getByRole('link', { name: label });
      expect(link).toHaveClass('min-h-[44px]');
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /Mobile navigation/i })).not.toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(hamburger);
  });

  it('GlassSurface disables SVG displacement filter on 360px viewport or (pointer: coarse) even with desktop Chromium UA', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(DESKTOP_CHROMIUM_UA);

    // Case 1: 360px mobile viewport
    setViewportWidth(360);
    mockMatchMedia(() => false);

    const { container: mobileContainer, unmount: unmountMobile } = render(
      <GlassSurface refraction>
        <div>Mobile glass</div>
      </GlassSurface>
    );
    expect(mobileContainer.querySelectorAll('svg')).toHaveLength(0);
    expect(mobileContainer.querySelectorAll('feDisplacementMap')).toHaveLength(0);
    unmountMobile();

    // Case 2: Desktop width with (pointer: coarse)
    setViewportWidth(1280);
    mockMatchMedia((q) => q.includes('(pointer: coarse)'));

    const { container: coarseContainer } = render(
      <GlassSurface refraction>
        <div>Coarse pointer glass</div>
      </GlassSurface>
    );
    expect(coarseContainer.querySelectorAll('svg')).toHaveLength(0);
    expect(coarseContainer.querySelectorAll('feDisplacementMap')).toHaveLength(0);
  });

  it('ProjectCard enforces min-h-[44px] touch targets on Case study and GitHub actions and min-w-0 guards', () => {
    setViewportWidth(360);
    const projectWithGithub = portfolioProjects.find((p) => Boolean(p.githubUrl)) ?? portfolioProjects[0];

    const { container } = render(<ProjectCard project={projectWithGithub} onClick={vi.fn()} />);

    const caseStudyBtn = screen.getByRole('button', { name: /Case study/i });
    const githubLink = screen.getByRole('link', { name: /GitHub/i });

    expect(caseStudyBtn).toHaveClass('min-h-[44px]');
    expect(githubLink).toHaveClass('min-h-[44px]');

    const article = container.querySelector('article');
    expect(article).toHaveClass('min-w-0');
    expect(article?.parentElement).toHaveClass('min-w-0');
  });

  it('ProjectModal renders 360px mobile sheet with h-[100dvh], 44px controls, scrollable tablist, and Arrow key nav', () => {
    setViewportWidth(360);
    mockMatchMedia((q) => q.includes('max-width: 767px'));

    render(<ProjectModal project={portfolioProjects[0]} onClose={vi.fn()} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('h-[100dvh]');

    const closeButton = screen.getByRole('button', { name: /Close modal/i });
    expect(closeButton).toHaveClass('min-h-[44px]');

    const tabList = screen.getByRole('tablist');
    expect(tabList).toHaveClass('overflow-x-auto');

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThanOrEqual(5);
    tabs.forEach((tab) => {
      expect(tab).toHaveClass('min-h-[44px]');
    });

    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabList, { key: 'ArrowRight' });
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabList, { key: 'ArrowLeft' });
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('Terminal & CommandPalette guard against iOS input zoom (text-base) and provide 44px close buttons on mobile', () => {
    setViewportWidth(360);
    mockMatchMedia((q) => q.includes('max-width: 767px'));

    useUIStore.setState({ isTerminalOpen: true, isCommandPaletteOpen: false });
    const { unmount: unmountTerminal } = render(<Terminal />);

    const terminalInput = screen.getByPlaceholderText(/Try "neofetch"/i);
    expect(terminalInput).toHaveClass('text-base');
    const closeTerminalBtn = screen.getByRole('button', { name: /Close terminal/i });
    expect(closeTerminalBtn).toHaveClass('min-h-[44px]');
    unmountTerminal();

    useUIStore.setState({ isTerminalOpen: false, isCommandPaletteOpen: true });
    render(<CommandPalette onSelectProject={vi.fn()} />);

    const paletteInput = screen.getByRole('combobox');
    expect(paletteInput).toHaveClass('text-base');
    const closePaletteBtn = screen.getByRole('button', { name: /Close command palette/i });
    expect(closePaletteBtn).toHaveClass('min-h-[44px]');
  });

  it('ArchitectureVisualizer wraps min-w-[640px] canvas in overflow-x-auto and CertificationsShowcase Roll No dd has break-all', () => {
    const project = portfolioProjects[0];
    const { container: archContainer } = render(
      <ArchitectureVisualizer
        nodes={project.architecture.nodes}
        connections={project.architecture.connections}
        themeColor={project.themeColor}
      />
    );

    const scrollWrapper = archContainer.querySelector('.overflow-x-auto');
    expect(scrollWrapper).toBeInTheDocument();
    const canvas = scrollWrapper?.querySelector('[class*="min-w-[640px]"]');
    expect(canvas).toBeInTheDocument();

    render(<CertificationsShowcase />);
    const rollNoValue = screen.getByText('NPTEL26CS138S452108746');
    expect(rollNoValue.tagName).toBe('DD');
    expect(rollNoValue).toHaveClass('break-all');
  });
});
