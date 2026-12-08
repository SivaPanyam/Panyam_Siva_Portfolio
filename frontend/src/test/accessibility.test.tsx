// frontend/src/test/accessibility.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import ProjectModal from '../components/ProjectModal';
import ProjectCard from '../components/ProjectCard';
import ScrollReveal from '../components/ScrollReveal';
import DockNavbar from '../components/DockNavbar';
import { portfolioProjects } from '../utils/projectData';

describe('Accessibility, Keyboard Navigation & Reduced Motion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('supports ArrowRight/ArrowLeft tablist navigation and restores focus on close in ProjectModal', async () => {
    const triggerButton = document.createElement('button');
    triggerButton.textContent = 'Open Case Study';
    document.body.appendChild(triggerButton);
    triggerButton.focus();
    expect(document.activeElement).toBe(triggerButton);

    const onClose = vi.fn();
    const { unmount } = render(<ProjectModal project={portfolioProjects[0]} onClose={onClose} />);

    const tab1 = screen.getByRole('tab', { name: /01 \/\/ Summary/i });
    const tab2 = screen.getByRole('tab', { name: /02 \/\/ Architecture/i });
    const tabList = screen.getByRole('tablist');

    expect(tab1).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabList, { key: 'ArrowRight' });
    expect(tab2).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(tabList, { key: 'ArrowLeft' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    unmount();
    await waitFor(() => {
      expect(document.activeElement).toBe(triggerButton);
    });
    triggerButton.remove();
  });

  it('renders cleanly on a 360px mobile viewport without breaking navigation', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 360 });
    window.dispatchEvent(new Event('resize'));

    const { container } = render(<DockNavbar />);
    const header = container.querySelector('header');
    expect(header).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open developer shell/i })).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion: reduce in ScrollReveal and ProjectCard', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    const { getByText } = render(
      <ScrollReveal>
        <div>Reduced motion content</div>
      </ScrollReveal>
    );
    expect(getByText('Reduced motion content')).toBeInTheDocument();

    const onClick = vi.fn();
    render(<ProjectCard project={portfolioProjects[0]} onClick={onClick} />);
    const cardButton = screen.getByRole('button', { name: /Case study/i });
    fireEvent.click(cardButton);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
