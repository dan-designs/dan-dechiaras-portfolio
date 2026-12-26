import { useEffect, useRef, useState } from 'react';
import { Github, Linkedin, Mail, Phone, Instagram, Youtube, Download, FileText, Rabbit } from 'lucide-react';
import { Link, useRouter, parseRoute, pagePath, caseStudyPath } from '../router';
import { getPageMeta } from '../seo';
import { CASE_STUDIES } from '../content/case-studies';
import { RESUME_PDF } from '../content/resume';
import { AskLauncher } from '../ask/AskLauncher';
import { ModeSwitch } from '../ModeSwitch';
import { LabBoot } from '../lab/LabBoot';
import { LabNote } from '../lab/LabNote';
import { activeVariant, isoWeek } from '../lab/variants';
import { LanguageKeys } from './Language';
import { A11yDashboard, A11yExplainerCard, LighthouseFooter, ToolModal, WorkflowModal, useMediaQuery } from '../App';
import type { ProcessTool } from '../content/types';
import { SeqContext, Wire } from './shared';
// The Sequencer's fonts and styles travel with this chunk, so Classic never loads them.
// On a prerendered Sequencer page, scripts/prerender.mjs links the same file in the <head> before first paint.
import '@fontsource-variable/martian-mono/wght.css';
import '@fontsource/barlow-condensed/700.css';
import './sequencer.css';
import { SeqHome } from './Home';
import { SeqWork, SeqCase } from './Work';
import { SeqPattern } from './Pattern';
import { patternBySlug } from './patterns';
import { SeqAbout } from './About';
import { SeqBlogIndex, SeqBlogPost } from './Blog';
import { SeqConnect, SeqResume, SeqRabbitHole, SeqNotFound, SeqAsk } from './Pages';

const NAV = [
  { key: 'F1', label: 'Work', page: 'work' },
  { key: 'F2', label: 'About', page: 'about' },
  { key: 'F3', label: 'Blog', page: 'blog' },
  { key: 'F4', label: 'Connect', page: 'connect' },
] as const;

const SOCIALS = [
  { href: 'https://www.linkedin.com/in/dan-dechiara-b6131566/', label: 'LinkedIn', Icon: Linkedin, external: true },
  { href: 'https://github.com/dan-designs', label: 'Github', Icon: Github, external: true },
  { href: 'mailto:danpdech@gmail.com', label: 'Email', Icon: Mail },
  { href: 'tel:8045131200', label: 'Phone', Icon: Phone },
  { href: 'https://www.youtube.com/@tightknit_rva', label: 'Youtube', Icon: Youtube, external: true },
  { href: 'https://www.instagram.com/dan.dech/', label: 'Instagram', Icon: Instagram, external: true },
];

/** The Sequencer, a Lab variant: the same routes as Classic, played as a step sequencer */
export default function SequencerApp() {
  const { path } = useRouter();
  const { page, projectId, postSlug } = parseRoute(path);
  const [xray, setXray] = useState(false);
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const study = projectId !== null ? CASE_STUDIES.find(c => c.id === projectId) : undefined;

  // Same page bookkeeping as Classic: title, description, canonical, and focus to the new page's h1
  const firstRender = useRef(true);
  useEffect(() => {
    const meta = getPageMeta(path);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    if (meta.canonical) document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('#main-content h1')?.focus({ preventScroll: true });
  }, [path]);

  // Everything pinned below the sticky header, and every jump to a section, clears its real height
  const head = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = head.current;
    if (!el) return;
    const measure = () => document.documentElement.style.setProperty('--seq-head-h', `${el.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--seq-head-h');
    };
  }, []);

  // The AI workflow and tool dialogs are Classic's own, opened by the same events
  const [tool, setTool] = useState<ProcessTool | null>(null);
  const [workflow, setWorkflow] = useState(false);
  useEffect(() => {
    const onTool = (e: Event) => setTool((e as CustomEvent).detail);
    const onWorkflow = () => setWorkflow(true);
    window.addEventListener('open-tool', onTool);
    window.addEventListener('open-workflow', onWorkflow);
    return () => {
      window.removeEventListener('open-tool', onTool);
      window.removeEventListener('open-workflow', onWorkflow);
    };
  }, []);

  const section = page === 'not-found' ? null : page === 'welcome' ? null : page;

  return (
    <SeqContext.Provider value={{ xray }}>
      <div className={`seq${xray ? ' seq-xray-on' : ''}`}>
        <a href="#main-content" className="seq-skip">Skip to main content</a>

        <LabBoot />
        <header data-site-header ref={head} className="seq-head">
          <Link href={pagePath('welcome')} className="seq-panel seq-brand">
            <span className="seq-brand-name">Dan Dechiara</span>
            <span className="sr-only">, Home</span>
            <span className="seq-brand-sub" aria-hidden="true">DD-13 · Product design instrument</span>
          </Link>

          <nav aria-label="Main Navigation" className="seq-nav">
            <Wire>nav · aria-current</Wire>
            <ul>
              {NAV.map(item => {
                const current = section === item.page;
                return (
                  <li key={item.page}>
                    <Link href={pagePath(item.page)} className="seq-key" aria-current={current ? 'page' : undefined}>
                      <span className="seq-key-k" aria-hidden="true">{item.key}</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="seq-panel seq-modes">
            <ModeSwitch id="seq-header" />
            <button
              type="button"
              role="switch"
              aria-checked={xray}
              onClick={() => setXray(!xray)}
              className="seq-xray-btn"
            >
              <span className="seq-led" aria-hidden="true" />
              <span><span className="sr-only">A11Y </span>X-Ray</span>
            </button>
          </div>
        </header>
        <LabNote />

        <A11yDashboard isActive={xray} onClose={() => setXray(false)} isTablet={isTablet} isMobile={isMobile} />

        <main id="main-content" className={`seq-main${isTablet && xray ? ' seq-main-docked' : ''}`}>
          {xray && <A11yExplainerCard />}
          {page === 'welcome' && <SeqHome />}
          {page === 'work' && (study ? <CasePage study={study} /> : <SeqWork />)}
          {page === 'about' && <SeqAbout />}
          {page === 'blog' && (postSlug ? <SeqBlogPost slug={postSlug} /> : <SeqBlogIndex />)}
          {page === 'connect' && <SeqConnect />}
          {page === 'ask' && <SeqAsk />}
          {page === 'rabbit-hole' && <SeqRabbitHole />}
          {page === 'resume' && <SeqResume />}
          {page === 'not-found' && <SeqNotFound />}
        </main>

        {page !== 'ask' && <AskLauncher pageContext={path} raised={!!study?.figmaLink} />}

        <footer data-place="footer" className={`seq-foot${isTablet && xray ? ' seq-main-docked' : ''}`}>
          <div className="seq-foot-grid">
            <nav aria-label="Site map" className="seq-panel seq-patchlist">
              <p className="seq-eyebrow" aria-hidden="true">Patch list</p>
              <ul>
                <li><Link href={pagePath('welcome')}>Home</Link></li>
                <li><Link href={pagePath('about')}>About</Link></li>
                <li>
                  <Link href={pagePath('work')}>Work</Link>
                  <ul>
                    {CASE_STUDIES.map(c => <li key={c.id}><Link href={caseStudyPath(c.slug)}>{c.title}</Link></li>)}
                  </ul>
                </li>
                <li><Link href={pagePath('blog')}>Blog</Link></li>
                <li><Link href={pagePath('connect')}>Connect</Link></li>
                <li><Link href={pagePath('resume')}>Resume</Link></li>
                <li><a href="/llms.txt">llms.txt</a></li>
              </ul>
            </nav>
            <div className="seq-panel seq-meters-panel">
              <p className="seq-eyebrow" aria-hidden="true">Meters · Lighthouse</p>
              <LighthouseFooter showA11y={xray} />
            </div>
          </div>
          <div className="seq-panel seq-foot-language">
            <p className="seq-eyebrow" aria-hidden="true">Language</p>
            <LanguageKeys />
          </div>
          <div className="seq-panel seq-foot-bar">
            <ul className="seq-socials">
              {SOCIALS.map(({ href, label, Icon, external }) => (
                <li key={label}>
                  <a href={href} aria-label={label} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <Icon size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li>
                <a href={RESUME_PDF} download="Dan-Dechiara-Resume-2026.pdf" aria-label="Download Resume"><Download size={18} aria-hidden="true" /></a>
              </li>
              <li>
                <Link href={pagePath('resume')} aria-label="Resume (web page)"><FileText size={18} aria-hidden="true" /></Link>
              </li>
              <li>
                <Link href="/rabbit-hole" aria-label="Follow the white rabbit" title="Follow the white rabbit" className="seq-rabbit"><Rabbit size={18} aria-hidden="true" /></Link>
              </li>
            </ul>
            <p className="seq-copy">
              <span>&copy; {new Date().getFullYear()} Dan Dechiara</span>
              <span>Built with accessibility in mind.</span>
              <span>Lab variant: {activeVariant().name}, week {isoWeek(new Date()).week}</span>
            </p>
            <Link href={pagePath('connect')} className="seq-btn seq-btn-outline">Get in touch ▸</Link>
          </div>
        </footer>
        {tool && <ToolModal tool={tool} onClose={() => setTool(null)} />}
        {workflow && <WorkflowModal onClose={() => setWorkflow(false)} />}
      </div>
    </SeqContext.Provider>
  );
}

/** A case study with a pattern plays as one; the rest keep the arrangement view */
function CasePage({ study }: { study: (typeof CASE_STUDIES)[number] }) {
  const pattern = patternBySlug(study.slug);
  return pattern ? <SeqPattern study={study} pattern={pattern} /> : <SeqCase study={study} />;
}
