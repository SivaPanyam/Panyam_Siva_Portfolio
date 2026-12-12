// frontend/src/components/DockNavbar.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DockNavbar from './DockNavbar';
import { useUIStore } from '../store/uiStore';
import '@testing-library/jest-dom';

describe('DockNavbar Component', () => {
  it('renders fixed header and labeled primary navigation links', () => {
    const { container } = render(<DockNavbar />);
    const header = container.querySelector('header');
    expect(header).toHaveClass('fixed', 'top-0', 'inset-x-0');
    const navElement = screen.getByRole('navigation', { name: /Primary navigation/i });
    expect(navElement).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Panyam Siva' })).toHaveAttribute('href', '#home');
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('link', { name: 'Experience' })).toHaveAttribute('href', '#experience');
    expect(screen.getByRole('link', { name: 'Education' })).toHaveAttribute('href', '#education');
    expect(screen.getByRole('link', { name: /View résumé \(PDF\)/i })).toHaveAttribute(
      'href',
      '/Panyam_Siva_Resume.pdf'
    );
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
  });

  it('toggles terminal when Shell button is clicked', () => {
    const toggleTerminalSpy = vi.spyOn(useUIStore.getState(), 'toggleTerminal');
    render(<DockNavbar />);

    const shellBtn = screen.getByRole('button', { name: /Open developer shell/i });
    expect(shellBtn).toBeInTheDocument();

    fireEvent.click(shellBtn);
    expect(toggleTerminalSpy).toHaveBeenCalledTimes(1);
  });
});
