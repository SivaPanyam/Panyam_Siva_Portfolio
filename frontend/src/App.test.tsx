// frontend/src/App.test.tsx
import { render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';
import '@testing-library/jest-dom';

vi.mock('./components/HeroScene', () => ({
  default: () => <div data-testid="mock-hero-scene" />
}));

describe('Portfolio App', () => {
  it('renders hero heading, intro copy, and above-the-fold CTAs immediately without boot blocker', () => {
    render(<App />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent('Panyam Siva');
    expect(h1).toHaveTextContent('AI & Software Engineering');

    expect(
      screen.getByText(
        /I’m a Software Trainee Engineer in Bengaluru\. I build and test Python APIs, full-stack apps, and LLM agent workflows\. Open to AI and software engineering internships\./i
      )
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /View projects/i })).toHaveAttribute('href', '#projects');
    const resumeLinks = screen.getAllByRole('link', { name: /View résumé \(PDF\)/i });
    expect(resumeLinks.length).toBeGreaterThanOrEqual(2);
    resumeLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', '/Panyam_Siva_Resume.pdf');
    });
    expect(screen.getAllByRole('link', { name: /Email me/i })[0]).toHaveAttribute(
      'href',
      'mailto:sivapanyam1@gmail.com'
    );
    expect(screen.getByRole('button', { name: /Open interactive shell/i })).toBeInTheDocument();
  });

  it('renders the 4 featured projects in exact order with verified concrete results', () => {
    render(<App />);

    const projectsSection = document.getElementById('projects')!;
    const headings = within(projectsSection)
      .getAllByRole('heading', { level: 3 })
      .map((el) => el.textContent);

    expect(headings.slice(0, 4)).toEqual([
      'AgentBench Lite',
      'Mastra Sentinel',
      'Image Captioning',
      'GitOps WarRoom'
    ]);

    expect(
      within(projectsSection).getByText(
        /Improved completion from 15\/31 to 18\/31 tasks in a deterministic MockModel benchmark with bounded retries\./i
      )
    ).toBeInTheDocument();
    expect(within(projectsSection).getByText(/Python 3\.11\+; tested on 3\.12\.10/i)).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /agents retrieve operational runbooks and recommend remediation actions \(no auto-execution\)/i
      )
    ).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /BLEU-4 17\.47 → 22\.17 on Flickr8k comparing baseline CNN-LSTM against ViT \/ adaptive attention decoding\./i
      )
    ).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox\./i
      )
    ).toBeInTheDocument();
  });

  it('renders remaining projects with accurate statuses and benchmarks', () => {
    render(<App />);

    const projectsSection = document.getElementById('projects')!;
    expect(within(projectsSection).getByText(/APMC commodity forecasting benchmarked at 12\.58% MAPE/i)).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /Python 3\.12 hybrid retrieval stack combining lexical and dense vector search over local documents\./i
      )
    ).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /Local-first personal AI knowledge index with SQLite storage and hybrid full-text \+ vector \(RRF\) search\./i
      )
    ).toBeInTheDocument();
    expect(
      within(projectsSection).getByText(
        /In progress — structured specification and workflow prototype; active development\./i
      )
    ).toBeInTheDocument();
    expect(projectsSection.textContent).not.toMatch(/7\.8%\s*MAPE/i);
  });

  it('renders verified Experience, Education, Community, Skills (no %), NPTEL & Certifications, and Contact', () => {
    const { container } = render(<App />);

    // No Banglore typo anywhere
    expect(container.textContent).not.toMatch(/Banglore/i);

    // Experience: verified only, no FutureTech Labs
    const expSection = document.getElementById('experience')!;
    expect(within(expSection).getByText(/XCEL Corp/i)).toBeInTheDocument();
    expect(within(expSection).getByText(/Aug 18, 2026 – Nov 26, 2026/i)).toBeInTheDocument();
    expect(expSection.textContent).not.toMatch(/Sep 2026 – Present/i);
    expect(within(expSection).getByText(/Edunet Foundation – AICTE & IBM SkillsBuild/i)).toBeInTheDocument();
    expect(expSection.textContent).not.toMatch(/FutureTech Labs/i);
    expect(expSection.textContent).not.toMatch(/Design Internship/i);

    // Education
    const eduSection = document.getElementById('education')!;
    expect(within(eduSection).getByText(/T\. John Institute of Technology/i)).toBeInTheDocument();
    expect(within(eduSection).getByText(/8\.78 \/ 10 CGPA/i)).toBeInTheDocument();

    // Community & Hackathons
    const communitySection = document.getElementById('community')!;
    expect(within(communitySection).getByText(/Agentic Systems & Hackathon Prototypes/i)).toBeInTheDocument();
    expect(within(communitySection).queryByText(/Agentbassador/i)).not.toBeInTheDocument();

    // Skills: no percentage depth bars
    const skillsSection = document.getElementById('skills')!;
    expect(skillsSection.textContent).not.toMatch(/% Depth/i);
    expect(within(skillsSection).getByText(/AgentBench Lite: 15\/31 → 18\/31/i)).toBeInTheDocument();

    // Certifications: 4 NPTEL IIT certs + In progress AWS Nanodegree + no fake CRED_ID
    const certsSection = document.getElementById('certifications')!;
    expect(certsSection.textContent).not.toMatch(/CRED_ID/i);
    expect(within(certsSection).getByText(/Deep Learning — IIT Ropar \(NPTEL\)/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/NPTEL • IIT Ropar/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/NPTEL26CS138S452108746/)).toBeInTheDocument();

    expect(within(certsSection).getByText(/Introduction to Machine Learning — IIT Madras \(NPTEL\)/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/NPTEL • IIT Madras/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/NPTEL26CS74S150202439/)).toBeInTheDocument();

    expect(within(certsSection).getByText(/Data Structure and Algorithms using Java — NPTEL \(IIT\)/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/noc25-cs148/)).toBeInTheDocument();

    expect(within(certsSection).getByText(/Cloud Computing — NPTEL \(IIT\)/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/noc25-cs11/)).toBeInTheDocument();

    expect(within(certsSection).getByText(/AWS AI Programmer Nanodegree/i)).toBeInTheDocument();
    expect(within(certsSection).getByText(/In progress/i)).toBeInTheDocument();

    // Contact links
    const contactSection = document.getElementById('contact')!;
    expect(within(contactSection).getByRole('link', { name: /GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/SivaPanyam'
    );
    expect(within(contactSection).getByRole('link', { name: /LinkedIn/i })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/siva-panyam-587268290/'
    );
    expect(within(contactSection).getByRole('link', { name: /Email me/i })).toHaveAttribute(
      'href',
      'mailto:sivapanyam1@gmail.com'
    );
  });
});
