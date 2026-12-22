import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence, useReducedMotion } from 'motion/react';
import { 
  Eye, Zap, ArrowRight, CheckCircle2, 
  Briefcase, Disc, Wrench, Mail, Phone, Linkedin, Globe, 
  ChevronRight, ArrowLeft, BarChart3, Layers, Accessibility, Rabbit,
  Menu, X, ChevronDown, ChevronUp, FileText, Download, Github, Instagram, Youtube,
  Minus, Plus, RefreshCw, Pause, Play, Sparkles, GraduationCap,
  House, UserRound, BriefcaseBusiness, Newspaper, MessageCircle
} from 'lucide-react';
import { MetricCounter } from './components/charts';
import { MetricNote, MetricStat, MetricStatusTag, metricSize } from './components/Metric';
import lighthouse from './data/lighthouse.json';
import { PROCESS_TOOLS } from './content/process-tools';
import { CASE_STUDIES as PROJECTS } from './content/case-studies';
import type { CaseStudy, CaseStudySection, ProcessTool } from './content/types';
import { Link, useRouter, parseRoute, pagePath, caseStudyPath } from './router';
import { getPageMeta } from './seo';
import { BlogIndexPage, BlogPostPage } from './pages/Blog';
import { RabbitHolePage } from './pages/RabbitHole';
import { ResumePage } from './pages/Resume';
import { EXPERIENCE, ROLE_TYPE_LABEL, type RoleType } from './content/resume';
import { RABBIT_HOLE_ENTRIES } from './content/rabbit-hole';
import { AskPage } from './pages/Ask';
import { AskLauncher } from './ask/AskLauncher';
import { Button, TextLink, PRESS, FOCUS_RING } from './components/ui';
import { cloudinaryUrl, cloudinarySrcSet, HERO_PORTRAIT, CARD_IMAGE_SIZES, FULL_WIDTH_IMAGE_SIZES } from './images';
import { flushSync } from 'react-dom';
import { ModeContext, applyMode, getLab, loadLab, persistMode, powerDown, requestBoot, requestSwitchFocus, type Mode } from './mode';
import { capturePlace, holdWhileSettling, projectPlace, restorePlace, sectionPlace } from './places';
import { HOME_INTRO, JOB_TITLE, ETHOS, ETHOS_TITLE, PRINCIPLES, PROJECTS_INTRO } from './content/home';
import { AI_WORKFLOW, CAMPSPOT_SCALE, DAN_KNOTS_URL, OUTSIDE, PROFICIENCIES, STORY, TEACHING_STATS, TEACHING_STORY, TIGHT_KNIT_URL } from './content/about';
import { ModeSwitch } from './ModeSwitch';
import { CategoryMark } from './components/CategoryMark';
import { CATEGORIES } from './content/categories';
import { filterCount, filterStatus, inFilter, setWorkFilter, useWorkFilter, type WorkFilter } from './workFilter';
import { LabHint } from './LabHint';

// Decorative: played once in the browser, then the logo settles on JOB_TITLE. The prerendered
// HTML and the logo's accessible name only ever hold JOB_TITLE.
const LOGO_LABELS = ['Design Engineer', 'Product Builder', 'Founding Designer'];
const LOGO_LABEL_MS = 1100;

export const LANGUAGES = [
  { name: 'English', flag: '🇺🇸', code: 'en' },
  { name: 'Français', flag: '🇫🇷', code: 'fr' },
  { name: 'Español', flag: '🇪🇸', code: 'es' },
  { name: '日本語', flag: '🇯🇵', code: 'ja' }
];

export const getInitialLanguage = () => {
  const match = document.cookie.match(/(?:^|; )googtrans=([^;]*)/);
  if (match && match[1]) {
    const code = match[1].split('/')[2];
    const lang = LANGUAGES.find(l => l.code === code);
    if (lang) return lang.name;
  }
  return 'English';
};

// `fraction` renders a passed/total count (e.g. Agentic Browsing "2/4") instead of a 0-100 score
export const LighthouseGauge = ({ score, label, fraction }: { score?: number, label: string, fraction?: { passed: number, total: number } }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const ratio = fraction ? (fraction.total ? fraction.passed / fraction.total : 0) : (score ?? 0) / 100;
  const strokeDashoffset = circumference - ratio * circumference;

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="relative w-20 h-20 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            className="text-line"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
          <circle
            className="text-accent"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
        </svg>
        <span className="absolute text-accent font-bold text-xl">{fraction ? `${fraction.passed}/${fraction.total}` : score}</span>
      </div>
      <span className="text-xs font-mono text-muted uppercase tracking-wider text-center leading-tight">{label}</span>
    </div>
  );
};

// Scores and report date come from src/data/lighthouse.json, written by `npm run audit`
const LIGHTHOUSE_CATEGORIES = [
  { id: 'performance', label: 'Performance' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'best-practices', label: 'Best Practices' },
  { id: 'seo', label: 'SEO' },
] as const;

const LIGHTHOUSE_REPORT_DATE = new Date(lighthouse.fetchTime).toLocaleString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short',
});

/** One device's tiles. Desktop and mobile are separate, labeled groups, and each screen size shows one */
const LighthouseScores = ({ device }: { device: 'desktop' | 'mobile' }) => (
  <>
    {LIGHTHOUSE_CATEGORIES.map(({ id, label }) => (
      <div key={id} className="flex w-full">
        <LighthouseGauge score={lighthouse[device][id]} label={label} />
      </div>
    ))}
    <div className="flex col-span-2 w-full">
      <LighthouseGauge fraction={lighthouse.agenticBrowsing[device]} label="Agentic Browsing" />
    </div>
  </>
);

export const LighthouseFooter = ({ showA11y }: { showA11y?: boolean }) => {
  return (
    <div className={`flex flex-col items-center ${showA11y ? 'lg:items-start' : 'md:items-start'} gap-1 w-full`}>
      <h2 className="text-sm font-bold text-ink">Audited via Google Lighthouse [Report from {LIGHTHOUSE_REPORT_DATE}]</h2>
      <div role="group" aria-labelledby="lighthouse-desktop" className={`hidden ${showA11y ? 'lg:block' : 'md:block'} w-full`}>
        <p id="lighthouse-desktop" className="text-sm text-muted mb-6">Desktop scores</p>
        <div className="flex flex-row justify-between gap-4 w-full">
          <LighthouseScores device="desktop" />
        </div>
      </div>
      <div role="group" aria-labelledby="lighthouse-mobile" className={`${showA11y ? 'lg:hidden' : 'md:hidden'} w-full`}>
        <p id="lighthouse-mobile" className="text-sm text-muted text-center mb-6">Mobile scores</p>
        <div className="grid grid-cols-2 gap-y-8 gap-x-4 w-full">
          <LighthouseScores device="mobile" />
        </div>
      </div>
    </div>
  );
};

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

export const XRAY_DATA = [
  { 
    title: "Accessible Animation", 
    description: "Animation is hidden from screen readers using aria-hidden. A static aria-label provides the full context once.",
    whyItMatters: "Continuous or complex animations can be distracting or cause motion sickness. Hiding them from screen readers prevents repetitive or confusing auditory output.",
    impact: "Medium"
  },
  { 
    title: "Semantic Structure & Nav", 
    description: "Uses a logical heading hierarchy (H1 to H3) and a <section> tag with aria-labelledby. The navigation above uses aria-current='page' for state.",
    whyItMatters: "Screen readers rely on semantic HTML to build a 'rotor' or document outline. Without it, users cannot jump to specific sections and are forced to read the page linearly.",
    impact: "High"
  },
  { 
    title: "Reading Order", 
    description: "CSS Grid is used for visual layout, but the DOM order remains logical for screen readers, ensuring the story is read before the sidebar.",
    whyItMatters: "Screen readers read the DOM sequentially. If the visual layout differs drastically from the DOM order, it can confuse users who rely on both visual and auditory feedback.",
    impact: "High"
  },
  { 
    title: "Reducing Audio Clutter", 
    description: "Decorative icons use aria-hidden='true' to prevent screen readers from announcing redundant visual information.",
    whyItMatters: "Announcing every decorative element slows down navigation and creates cognitive overload for screen reader users.",
    impact: "Low"
  },
  { 
    title: "EN 301 549 Contrast", 
    description: "Project tags use specific grays to ensure they pass the strict 4.5:1 text contrast minimums. Borders are decorative and use #262626.",
    whyItMatters: "Users with low vision or color blindness need sufficient contrast to read text and identify boundaries of interactive elements.",
    impact: "High"
  },
  { 
    title: "Frictionless Access", 
    description: "Forms can be accessibility barriers. Providing direct links to email and phone ensures users can communicate using their preferred, accessible tools.",
    whyItMatters: "Complex forms with validation errors can be significant barriers for users with cognitive disabilities or those using assistive tech.",
    impact: "Medium"
  },
  { 
    title: "Interactive Focus & Contrast", 
    description: "Focus states use a high-contrast 2px outline with an offset. Decorative borders use #262626 as they don't require 3:1 contrast.",
    whyItMatters: "Keyboard users need to know exactly which element has focus. A clear, high-contrast focus indicator is essential for navigation.",
    impact: "High"
  },
  { 
    title: "Focus Management", 
    description: "The entire card is clickable via a pseudo-element on the link, keeping the DOM clean and avoiding nested interactive elements.",
    whyItMatters: "Nested interactive elements (like a button inside a link) are invalid HTML and cause unpredictable behavior with screen readers.",
    impact: "High"
  },
  { 
    title: "Accessible Imagery", 
    description: "Abstract image placeholders use role='img' and descriptive aria-labels so assistive technologies don't skip them as empty divs.",
    whyItMatters: "Images that convey meaning must have text alternatives so blind users understand the visual context.",
    impact: "Medium"
  },
  {
    title: "View Switch",
    description: "The page and instrument icons are a radio group named 'Site view', each with a text label, so screen readers announce both choices and which one is on. The choice is applied before first paint.",
    whyItMatters: "Icon-only controls are silent without text alternatives. Announcing the state tells a screen reader user what changed, and applying it before paint spares everyone a flash of the wrong layout.",
    impact: "High"
  }
];

function A11yFeatureItem({ item }: { item: typeof XRAY_DATA[0] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentId = `a11y-feature-${item.title.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="bg-raised border border-line rounded-xl overflow-hidden">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-[#1a1c05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-expanded={isExpanded}
        aria-controls={contentId}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 size={16} className="text-accent shrink-0" aria-hidden="true" />
          <span className="font-mono text-sm text-accent font-semibold">{item.title}</span>
        </div>
        {isExpanded ? <ChevronUp size={16} className="text-accent shrink-0" aria-hidden="true" /> : <ChevronDown size={16} className="text-muted shrink-0" aria-hidden="true" />}
      </button>
      
      {isExpanded && (
        <div id={contentId} className="p-4 pt-0 border-t border-line mt-2">
          <p className="text-sm text-body mt-3 mb-4">{item.description}</p>
          
          <div className="bg-surface p-3 rounded-md border border-line mb-3">
            <strong className="text-xs font-mono text-accent block mb-1">Why it matters:</strong>
            <p className="text-sm text-muted">{item.whyItMatters}</p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#888]">Impact:</span>
            <span className="text-xs font-mono bg-line text-body px-2 py-1 rounded-sm">{item.impact}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function A11yDashboard({ isActive, onClose, isTablet, isMobile }: { isActive: boolean, onClose: () => void, isTablet: boolean, isMobile: boolean }) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile && isActive) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isMobile, isActive, onClose]);

  // Focus trap for bottom sheet
  useEffect(() => {
    if (isMobile && isActive && sheetRef.current) {
      const focusableElements = sheetRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      const handleTab = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus();
              e.preventDefault();
            }
          }
        }
      };

      // Remember the control that opened the sheet so focus can return to it on close
      const trigger = document.activeElement as HTMLElement | null;
      document.addEventListener('keydown', handleTab);
      firstElement?.focus();
      return () => {
        document.removeEventListener('keydown', handleTab);
        trigger?.focus();
      };
    }
  }, [isMobile, isActive]);

  const renderSummaryItems = () => (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <div className="bg-raised p-3 rounded-xl border border-line flex flex-col justify-center items-center text-center">
        <span className="text-accent font-mono text-xl font-bold mb-1">{lighthouse.mobile.accessibility}</span>
        <span className="text-muted text-xs">Lighthouse A11y Score</span>
      </div>
      <div className="bg-raised p-3 rounded-xl border border-line flex flex-col justify-center items-center text-center">
        <span className="text-accent font-mono text-xl font-bold mb-1">{lighthouse.accessibilityChecks.passed}/{lighthouse.accessibilityChecks.total}</span>
        <span className="text-muted text-xs">Automated Checks Passed</span>
      </div>
      <div className="bg-raised p-3 rounded-xl border border-line flex flex-col justify-center items-center text-center">
        <span className="text-accent font-mono text-xl font-bold mb-1">{lighthouse.accessibilityChecks.colorContrast ? 'Pass' : 'Fail'}</span>
        <span className="text-muted text-xs">Color Contrast</span>
      </div>
      <div className="bg-raised p-3 rounded-xl border border-line flex flex-col justify-center items-center text-center">
        <span className="text-accent font-mono text-xl font-bold mb-1">{lighthouse.accessibilityChecks.headingOrder ? 'Pass' : 'Fail'}</span>
        <span className="text-muted text-xs">Heading Order</span>
      </div>
    </div>
  );

  if (isTablet) {
    if (!isActive) return null;
    return (
      <aside aria-label="Accessibility Dashboard" className="fixed top-[57px] left-0 bottom-0 w-80 bg-surface border-r border-line overflow-y-auto z-40 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="heading-4 text-accent flex items-center gap-2">
            <Eye size={20} /> A11Y X-RAY
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-hover rounded-full text-muted hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Close dashboard">
            <X size={20} />
          </button>
        </div>
        
        {renderSummaryItems()}
        
        <div className="space-y-4" aria-live="polite">
          <h3 className="heading-5 text-ink mb-2">Active Features</h3>
          {XRAY_DATA.map((item, idx) => (
            <A11yFeatureItem key={idx} item={item} />
          ))}
        </div>
      </aside>
    );
  }

  if (isMobile) {
    return (
      <AnimatePresence>
        {isActive && (
          <>
            <m.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[48]"
              onClick={onClose}
              aria-hidden="true"
            />
            <m.div 
              ref={sheetRef}
              id="a11y-bottom-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-[60px] left-0 right-0 bg-surface border-t border-accent rounded-t-3xl z-[49] max-h-[80vh] overflow-y-auto p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] focus:outline-none"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sheet-title"
              tabIndex={-1}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 id="sheet-title" className="heading-4 text-accent">A11Y X-RAY</h2>
                <button onClick={onClose} className="p-2 hover:bg-hover rounded-full text-muted hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Close dashboard">
                  <X size={20} />
                </button>
              </div>
              
              {renderSummaryItems()}
              
              <div className="space-y-4" aria-live="polite">
                <h3 className="heading-5 text-ink mb-2">Active Features</h3>
                {XRAY_DATA.map((item, idx) => (
                  <A11yFeatureItem key={idx} item={item} />
                ))}
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  return null;
}

// Serves a small Cloudinary WebM/MP4 (q_auto, 800px wide) instead of the raw upload.
// Loads nothing until on-screen, never autoplays under reduced motion, and pairs with VideoToggle.
export function useProjectVideo(src?: string) {
  const ref = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isOnScreen, setIsOnScreen] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const [baseUrl, assetPath = ''] = (src || '').split('/upload/');
  const assetId = assetPath.replace(/\.[a-z0-9]+$/i, '');

  useEffect(() => {
    const video = ref.current;
    if (!src || !video) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const video = ref.current;
    if (!src || !video) return;
    if (isOnScreen && !prefersReducedMotion && !isPausedByUser) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, [src, isOnScreen, prefersReducedMotion, isPausedByUser]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = ref.current;
    if (!video) return;
    if (isPlaying) {
      setIsPausedByUser(true);
      video.pause();
    } else {
      setIsPausedByUser(false);
      video.play().catch(() => setIsPlaying(false));
    }
  };

  return {
    ref,
    isPlaying,
    isPausedByUser,
    toggle,
    poster: `${baseUrl}/upload/so_0,f_auto,q_auto,w_800/${assetId}.jpg`,
    sourceUrl: (format: 'webm' | 'mp4') => `${baseUrl}/upload/q_auto,w_800/${assetId}.${format}`,
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
  };
}

export function VideoToggle({ isPlaying, onToggle, className = '' }: { isPlaying: boolean, onToggle: (e: React.MouseEvent) => void, className?: string }) {
  return (
    <button
      onClick={onToggle}
      className={`absolute z-10 flex items-center justify-center w-11 h-11 rounded-full bg-surface/90 border border-faint text-ink hover:text-accent hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
      aria-label={isPlaying ? 'Pause video' : 'Play video'}
    >
      {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
    </button>
  );
}

export function SecondaryVideo({ url, ariaLabel, caption, pausedSecret }: { url: string, ariaLabel: string, caption?: string, pausedSecret?: string }) {
  const video = useProjectVideo(url);
  // A Rabbit Hole entry that only appears when a visitor pauses the video themselves
  const secret = pausedSecret ? RABBIT_HOLE_ENTRIES.find(entry => entry.slug === pausedSecret) : undefined;
  const showSecret = !!secret && video.isPausedByUser && !video.isPlaying;
  return (
    <figure className="mt-8">
      <div className={`w-full aspect-[21/9] bg-surface border border-line rounded-2xl relative overflow-hidden ${showSecret ? 'max-md:aspect-auto' : ''}`}>
        <video
          ref={video.ref}
          poster={video.poster}
          preload="none"
          className="absolute inset-0 w-full h-full object-cover"
          loop
          muted
          playsInline
          aria-label={ariaLabel}
          onPlay={video.onPlay}
          onPause={video.onPause}
        >
          <source src={video.sourceUrl('webm')} type="video/webm" />
          <source src={video.sourceUrl('mp4')} type="video/mp4" />
        </video>
        {showSecret && (
          <section
            aria-label={`A poem found by pausing: ${secret.title}`}
            tabIndex={0}
            className="relative md:absolute md:inset-0 md:overflow-y-auto bg-surface/90 backdrop-blur-sm px-6 py-5 md:px-10 md:py-8 animate-[fade-in_600ms_ease-out] motion-reduce:animate-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          >
            <p className="label-sm font-mono text-accent mb-3">{secret.title}</p>
            <div
              className="body-sm md:body-base text-body [&_p]:whitespace-pre-line [&_p]:mb-4 max-w-xl"
              dangerouslySetInnerHTML={{ __html: secret.html }}
            />
            <p className="body-sm text-muted mt-2 mb-10">Press play to put it back.</p>
          </section>
        )}
        <VideoToggle isPlaying={video.isPlaying} onToggle={video.toggle} className="bottom-3 right-3" />
      </div>
      {caption && <figcaption className="body-sm text-body mt-3">{caption}</figcaption>}
    </figure>
  );
}

/** The line at the foot of a card. The title is the card's one link, so this is a cue, named for whoever reads only the text */
function CardCue({ title }: { title: string }) {
  return <span>Read the <span className="sr-only">{title.replace(/^The /, '')} </span>case study</span>;
}

/** When the work happened and where it stands now, one quiet line under the category label */
function CaseStudyTimeline({ project, className = '' }: { project: CaseStudy; className?: string }) {
  // Narrow screens show statusShort, the status's first word; screen readers hear all of it at every width
  const rest = project.status.startsWith(project.statusShort) ? project.status.slice(project.statusShort.length) : '';
  return (
    <p className={`label-sm text-muted ${className}`}>
      {project.timeframe} · {rest ? <>{project.statusShort}<span className="max-sm:sr-only">{rest}</span></> : project.status}
    </p>
  );
}

export function OptimizedImage({
  src,
  alt,
  className,
  width,
  height,
  priority = false,
  sizes,
  ...props
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  /** How wide the image renders; defaults to its width prop in px */
  sizes?: string;
  [key: string]: any;
}) {
  const isCloudinary = src.includes('cloudinary.com');
  
  if (!isCloudinary) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        {...props}
      />
    );
  }

  // Explicit widths so the browser downloads only what the layout needs: AVIF where supported, f_auto otherwise.
  // w-full matters only where <picture> is a flex item (cards, case study hero): it fills the container as the
  // full-size original used to force, instead of shrinking to the width declared in `sizes`.
  const resolvedSizes = sizes ?? (width ? `${width}px` : '100vw');
  return (
    <picture className="w-full">
      <source type="image/avif" srcSet={cloudinarySrcSet(src, 'avif')} sizes={resolvedSizes} />
      <img
        src={cloudinaryUrl(src, 1080)}
        srcSet={cloudinarySrcSet(src)}
        sizes={resolvedSizes}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        {...props}
      />
    </picture>
  );
}

/**
 * Picks the mode: Classic below, or the Lab (src/lab/variants.ts), which loads
 * as its own chunk. initialMode comes from the inline script in index.html in
 * the browser, and from the prerender pass on the server.
 */
export default function App({ initialMode = 'classic' }: { initialMode?: Mode }) {
  const [mode, setModeState] = useState<Mode>(initialMode);
  const switching = useRef(false);
  const Lab = getLab();

  // The Lab renders after load, so the browser's own jump to a #section finds nothing: do it once the page is there
  useEffect(() => {
    if (initialMode !== 'lab' || window.location.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target) holdWhileSettling(() => target.scrollIntoView({ behavior: 'instant' }));
  }, [initialMode]);

  const setMode = async (next: Mode) => {
    if (next === mode || switching.current) return;
    switching.current = true;
    try {
      if (next === 'lab') {
        await loadLab();
        requestBoot();
      } else {
        await powerDown();
      }
      const pathname = window.location.pathname;
      const place = capturePlace(pathname);
      requestSwitchFocus();
      persistMode(next);
      applyMode(next);
      // Rendered in one go, so the new page's own scroll-to-top has run before the place is restored
      flushSync(() => setModeState(next));
      restorePlace(pathname, place);
    } catch (error) {
      console.error('The Lab could not load; staying in Classic.', error);
    } finally {
      document.documentElement.classList.remove('lab-off');
      switching.current = false;
    }
  };

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {mode === 'lab' && Lab ? <Lab /> : <ClassicApp />}
    </ModeContext.Provider>
  );
}

function ClassicApp() {
  // The URL is the source of truth for the current page and case study
  const { path } = useRouter();
  const { page: currentPage, projectId: selectedProject, postSlug } = parseRoute(path);
  const [showA11yFeatures, setShowA11yFeatures] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileWorkOpen, setIsMobileWorkOpen] = useState(false);
  const [logoLabel, setLogoLabel] = useState(JOB_TITLE);

  // Starts as English so prerendered HTML and hydration match; the googtrans cookie is read after mount
  const [language, setLanguage] = useState('English');
  useEffect(() => setLanguage(getInitialLanguage()), []);
  const [isI18nOpen, setIsI18nOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ProcessTool | null>(null);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);

  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');

  useEffect(() => {
    if (isMobileMenuOpen) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setIsMobileMenuOpen(false);
        
        if (e.key === 'Tab') {
          const menu = document.getElementById('mobile-menu');
          if (!menu) return;
          
          const focusableElements = menu.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus();
              e.preventDefault();
            }
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      const menu = document.getElementById('mobile-menu');
      if (menu) menu.focus();
      
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleOpenTool = (e: Event) => {
      const customEvent = e as CustomEvent;
      setSelectedTool(customEvent.detail);
    };
    const handleOpenWorkflow = () => setShowWorkflowModal(true);
    
    window.addEventListener('open-tool', handleOpenTool);
    window.addEventListener('open-workflow', handleOpenWorkflow);
    
    return () => {
      window.removeEventListener('open-tool', handleOpenTool);
      window.removeEventListener('open-workflow', handleOpenWorkflow);
    };
  }, []);

  useEffect(() => {
    const addGoogleTranslateScript = () => {
      if (document.getElementById('google-translate-script')) return;
      
      (window as any).googleTranslateElementInit = () => {
        new (window as any).google.translate.TranslateElement(
          { pageLanguage: 'en', includedLanguages: 'en,fr,es,ja', autoDisplay: false },
          'google_translate_element'
        );
      };

      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    };

    // Only load Google Translate (~110 KB) when a non-English language is selected.
    // Choosing a language sets the googtrans cookie and reloads, so this runs then.
    if (getInitialLanguage() !== 'English') addGoogleTranslateScript();
  }, []);

  const handleLanguageChange = (lang: typeof LANGUAGES[0]) => {
    setLanguage(lang.name);
    setIsI18nOpen(false);
    
    const domain = window.location.hostname;
    const domainParts = domain.split('.');
    
    // 1. ALWAYS clear existing cookies and storage first to ensure a clean slate
    // This prevents multiple conflicting googtrans cookies from existing on different domain levels
    const paths = ['/', '/en', '/fr', '/es', '/ja'];
    paths.forEach(p => {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p};`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; SameSite=None; Secure`;
      for (let i = 0; i < domainParts.length; i++) {
        const d = domainParts.slice(i).join('.');
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=${d};`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=${d}; SameSite=None; Secure`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=.${d};`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${p}; domain=.${d}; SameSite=None; Secure`;
      }
    });
    window.localStorage.removeItem('googtrans');
    window.sessionStorage.removeItem('googtrans');

    // 2. If not English, set the new language cookie
    if (lang.code !== 'en') {
      document.cookie = `googtrans=/en/${lang.code}; path=/;`;
      document.cookie = `googtrans=/en/${lang.code}; path=/; domain=${domain};`;
      document.cookie = `googtrans=/en/${lang.code}; path=/; domain=.${domain};`;
      document.cookie = `googtrans=/en/${lang.code}; path=/; SameSite=None; Secure`;
      document.cookie = `googtrans=/en/${lang.code}; path=/; domain=${domain}; SameSite=None; Secure`;
      document.cookie = `googtrans=/en/${lang.code}; path=/; domain=.${domain}; SameSite=None; Secure`;
    }
    
    if (window.location.hash.includes('googtrans')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    
    window.location.reload();
  };

  // The logo runs through its labels once, under five seconds, and stays on the title.
  // It never leaves the title when the user prefers reduced motion
  const prefersReducedMotion = useReducedMotion();
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timers = [...LOGO_LABELS, JOB_TITLE].map((label, i) => setTimeout(() => setLogoLabel(label), (i + 1) * LOGO_LABEL_MS));
    return () => {
      timers.forEach(clearTimeout);
      setLogoLabel(JOB_TITLE);
    };
  }, [prefersReducedMotion]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
    setIsMobileWorkOpen(false);
  }, [path]);

  // Announce page changes: update the document title and move focus to the new page's h1
  const isFirstPageRender = useRef(true);
  useEffect(() => {
    // Same source as the prerendered <head>, so in-app navigation keeps title, description, and canonical in sync
    const meta = getPageMeta(path);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    if (meta.canonical) document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);

    if (isFirstPageRender.current) {
      isFirstPageRender.current = false;
      return;
    }
    document.querySelector<HTMLElement>('#main-content h1')?.focus({ preventScroll: true });
  }, [path]);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink selection:bg-accent selection:text-canvas font-sans">
      {/* Skip to main content link for keyboard users */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-accent text-canvas px-4 py-2 font-bold z-[60] rounded-sm"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header data-site-header className="h-[57px] border-b border-line sticky top-0 bg-canvas/90 backdrop-blur-md z-50">
        <div className="w-full px-8 h-full flex justify-between items-center relative">
          <div className="relative flex items-center">
            <Link
              href={pagePath('welcome')}
              aria-label={`Dan Dechiara, ${JOB_TITLE} - Home`}
              className="font-bold text-xl tracking-tight hover:text-accent transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent z-10 flex items-center relative group notranslate"
            >
              <span aria-hidden="true" className="flex items-center">
                <span>Dan D<span className="hidden lg:inline">echiara</span></span>{' '}
                <div className="relative h-[1.2em] inline-flex max-[50rem]:hidden lg:hidden min-[87.5rem]:inline-flex text-accent text-left items-center justify-start min-w-[180px] ml-1 [perspective:1000px]">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={logoLabel}
                      initial={{ rotateX: 90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      exit={{ rotateX: -90, opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                      className="absolute left-0 origin-center whitespace-nowrap"
                    >
                      {`/ ${logoLabel}`}
                    </m.span>
                  </AnimatePresence>
                </div>
              </span>
            </Link>
            {showA11yFeatures && (
              <A11yTooltip 
                title="Accessible Animation" 
                description="Animation is hidden from screen readers using aria-hidden. A static aria-label provides the full context once."
                position="bottom"
              />
            )}
          </div>
          
          <nav aria-label="Main Navigation" className="hidden lg:flex absolute inset-0 items-center lg:justify-start min-[87.5rem]:justify-center pointer-events-none lg:pl-[190px] min-[87.5rem]:pl-0">
            <ul className="flex space-x-3 xl:space-x-8 text-sm pointer-events-auto">
              <li>
                <Link
                  href={pagePath('welcome')}
                  className={`inline-flex items-center gap-1 xl:gap-1.5 ${PRESS} ${FOCUS_RING} py-1 border-b-2 ${currentPage === 'welcome' ? 'text-accent border-accent font-bold' : 'border-transparent hover:text-accent font-semibold'}`}
                  aria-current={currentPage === 'welcome' ? 'page' : undefined}
                >
                  <House size={14} aria-hidden="true" className="shrink-0 hidden min-[87.5rem]:block" />
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href={pagePath('about')}
                  className={`inline-flex items-center gap-1 xl:gap-1.5 ${PRESS} ${FOCUS_RING} py-1 border-b-2 ${currentPage === 'about' ? 'text-accent border-accent font-bold' : 'border-transparent hover:text-accent font-semibold'}`}
                  aria-current={currentPage === 'about' ? 'page' : undefined}
                >
                  <UserRound size={14} aria-hidden="true" className="shrink-0 hidden min-[87.5rem]:block" />
                  About
                </Link>
              </li>
              <li className="relative group">
                <Link
                  href={pagePath('work')}
                  className={`${PRESS} ${FOCUS_RING} py-1 border-b-2 flex items-center gap-1 xl:gap-1.5 ${currentPage === 'work' ? 'text-accent border-accent font-bold' : 'border-transparent hover:text-accent font-semibold'}`}
                  aria-current={currentPage === 'work' ? 'page' : undefined}
                >
                  <BriefcaseBusiness size={14} aria-hidden="true" className="shrink-0 hidden min-[87.5rem]:block" />
                  Work <ChevronDown size={14} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </Link>
                <div className="absolute top-full left-0 pt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all z-50">
                  <div className="bg-surface border border-line rounded-2xl shadow-xl flex flex-col">
                    <Link
                      href={pagePath('work')}
                      className={`inline-block w-full text-left px-4 py-3 text-sm font-bold text-ink hover:text-accent hover:bg-hover ${PRESS} border-b border-line cursor-pointer`}
                    >
                      All Work ({PROJECTS.length})
                    </Link>{' '}
                    {PROJECTS.flatMap(p => [
                      <Link
                        key={p.id}
                        href={caseStudyPath(p.slug)}
                        className={`w-full text-left px-4 py-3 pl-8 text-sm font-bold text-ink hover:text-accent hover:bg-hover ${PRESS} border-b border-line last:border-0 cursor-pointer flex items-center gap-2`}
                      >
                        <span className="font-bold shrink-0" aria-hidden="true">-</span>{' '}
                        {p.title}
                      </Link>,
                      ' ',
                    ])}
                  </div>
                </div>
              </li>
              <li>
                <Link
                  href={pagePath('blog')}
                  className={`inline-flex items-center gap-1 xl:gap-1.5 ${PRESS} ${FOCUS_RING} py-1 border-b-2 ${currentPage === 'blog' ? 'text-accent border-accent font-bold' : 'border-transparent hover:text-accent font-semibold'}`}
                  aria-current={currentPage === 'blog' ? 'page' : undefined}
                >
                  <Newspaper size={14} aria-hidden="true" className="shrink-0 hidden min-[87.5rem]:block" />
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href={pagePath('connect')}
                  className={`inline-flex items-center gap-1 xl:gap-1.5 ${PRESS} ${FOCUS_RING} py-1 border-b-2 ${currentPage === 'connect' ? 'text-accent border-accent font-bold' : 'border-transparent hover:text-accent font-semibold'}`}
                  aria-current={currentPage === 'connect' ? 'page' : undefined}
                >
                  <MessageCircle size={14} aria-hidden="true" className="shrink-0 hidden min-[87.5rem]:block" />
                  Connect
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-3 md:gap-4 z-10">
            <div className="hidden lg:block relative">
              <button 
                onClick={() => setIsI18nOpen(!isI18nOpen)}
                className="flex items-center gap-1 text-ink hover:text-accent transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm p-1 text-xl notranslate"
                aria-haspopup="menu"
                aria-expanded={isI18nOpen}
                aria-label="Select Language"
                aria-controls={isI18nOpen ? "language-menu" : undefined}
              >
                <span>{LANGUAGES.find(l => l.name === language)?.flag || '🇺🇸'}</span>
                <ChevronDown size={14} className={`transition-transform ${isI18nOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isI18nOpen && (
                <div id="language-menu" role="menu" className="absolute top-full right-0 mt-2 w-32 bg-surface border border-line rounded-xl shadow-xl flex flex-col z-50 overflow-hidden notranslate">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.name}
                      role="menuitem"
                      onClick={() => handleLanguageChange(lang)}
                      className={`text-left px-4 py-2 text-sm font-bold transition-all duration-300 hover:bg-hover flex items-center gap-2 ${language === lang.name ? 'text-accent bg-hover' : 'text-ink hover:text-accent'}`}
                    >
                      <span className="text-lg" aria-hidden="true">{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ModeSwitch id="header" />

            <button 
              role="switch"
              aria-checked={showA11yFeatures}
              onClick={() => setShowA11yFeatures(!showA11yFeatures)}
              className={`hidden md:flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/50 rounded-full px-4 py-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] border relative ${showA11yFeatures ? 'bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(213,219,86,0.3)]' : 'bg-hover border-[#333] text-ink hover:border-[#555] hover:bg-[#222]'}`}
            >
              {!showA11yFeatures && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                </span>
              )}
              <Accessibility size={16} className={showA11yFeatures ? 'text-accent' : 'text-muted group-hover:text-ink'} aria-hidden="true" />
              <span className="label-base cursor-pointer font-bold tracking-widest">
                A11Y X-RAY
              </span>
              <div 
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${showA11yFeatures ? 'bg-accent group-hover:bg-accent-dark' : 'bg-faint group-hover:bg-[#8a8a8a]'}`}
              >
                <span className={`inline-block h-3 w-3 transform rounded-full bg-canvas transition-transform ${showA11yFeatures ? 'translate-x-5' : 'translate-x-1'}`} />
              </div>
            </button>

            <button 
              className={`lg:hidden text-ink hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm p-1`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <LabHint />
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          id="mobile-menu"
          tabIndex={-1}
          role="dialog" 
          aria-modal="true" 
          aria-label="Mobile Menu"
          className="fixed inset-0 top-[57px] bg-canvas z-40 lg:hidden flex flex-col px-6 py-8 border-t border-line overflow-y-auto focus:outline-none"
          onClick={(e) => { if ((e.target as HTMLElement).closest('a[href]')) setIsMobileMenuOpen(false); }}
        >
          <nav aria-label="Mobile Navigation">
            <ul className="flex flex-col space-y-6 text-xl font-bold">
              <li>
                <Link
                  href={pagePath('welcome')}
                  className={`flex items-center gap-3 w-full text-left ${PRESS} ${FOCUS_RING} ${currentPage === 'welcome' ? 'text-accent' : 'text-ink'}`}
                  aria-current={currentPage === 'welcome' ? 'page' : undefined}
                >
                  <House size={22} aria-hidden="true" className="shrink-0" />
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href={pagePath('about')}
                  className={`flex items-center gap-3 w-full text-left ${PRESS} ${FOCUS_RING} ${currentPage === 'about' ? 'text-accent' : 'text-ink'}`}
                  aria-current={currentPage === 'about' ? 'page' : undefined}
                >
                  <UserRound size={22} aria-hidden="true" className="shrink-0" />
                  About
                </Link>
              </li>
              <li>
                <div className="flex flex-col">
                  <div className="flex items-center justify-between">
                    <Link
                      href={pagePath('work')}
                      className={`flex items-center gap-3 text-left ${PRESS} ${FOCUS_RING} ${currentPage === 'work' ? 'text-accent' : 'text-ink'}`}
                      aria-current={currentPage === 'work' ? 'page' : undefined}
                    >
                      <BriefcaseBusiness size={22} aria-hidden="true" className="shrink-0" />
                      Work
                    </Link>
                    <button 
                      onClick={() => setIsMobileWorkOpen(!isMobileWorkOpen)}
                      className={`p-2 text-ink hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm`}
                      aria-label="Toggle work"
                      aria-expanded={isMobileWorkOpen}
                    >
                      <ChevronDown size={24} className={`transition-transform ${isMobileWorkOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {isMobileWorkOpen && (
                    <div className="flex flex-col pl-4 mt-4 space-y-4 border-l-2 border-line">
                      <Link
                        href={pagePath('work')}
                        className={`inline-block text-left text-lg font-bold text-ink hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm`}
                      >
                        All Work ({PROJECTS.length})
                      </Link>
                      {PROJECTS.map(p => (
                        <Link
                          key={p.id}
                          href={caseStudyPath(p.slug)}
                          className={`text-left text-lg font-bold text-ink hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm flex items-center gap-2 pl-4`}
                        >
                          <span className="font-bold shrink-0" aria-hidden="true">-</span>{' '}
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </li>
              <li>
                <Link
                  href={pagePath('blog')}
                  className={`flex items-center gap-3 w-full text-left ${PRESS} ${FOCUS_RING} ${currentPage === 'blog' ? 'text-accent' : 'text-ink'}`}
                  aria-current={currentPage === 'blog' ? 'page' : undefined}
                >
                  <Newspaper size={22} aria-hidden="true" className="shrink-0" />
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href={pagePath('connect')}
                  className={`flex items-center gap-3 w-full text-left ${PRESS} ${FOCUS_RING} ${currentPage === 'connect' ? 'text-accent' : 'text-ink'}`}
                  aria-current={currentPage === 'connect' ? 'page' : undefined}
                >
                  <MessageCircle size={22} aria-hidden="true" className="shrink-0" />
                  Connect
                </Link>
              </li>
              <li className="pt-4 border-t border-line">
                <div className="flex flex-col">
                  <div className="flex items-center justify-between">
                    <span className="text-ink">Language</span>
                    <button 
                      onClick={() => setIsI18nOpen(!isI18nOpen)}
                      className={`p-2 text-ink hover:text-accent ${PRESS} ${FOCUS_RING} rounded-sm flex items-center gap-2 notranslate`}
                      aria-expanded={isI18nOpen}
                      aria-label="Select Language"
                    >
                      <span className="text-2xl">{LANGUAGES.find(l => l.name === language)?.flag || '🇺🇸'}</span>
                      <ChevronDown size={24} className={`transition-transform ${isI18nOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  </div>
                  {isI18nOpen && (
                    <div className="flex flex-col pl-4 mt-4 space-y-4 border-l-2 border-line notranslate">
                      {LANGUAGES.map(lang => (
                        <button
                          key={lang.name}
                          onClick={() => {
                            handleLanguageChange(lang);
                            setIsI18nOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`text-left text-lg font-bold ${PRESS} ${FOCUS_RING} rounded-sm flex items-center gap-3 ${language === lang.name ? 'text-accent' : 'text-ink hover:text-accent'}`}
                        >
                          <span className="text-2xl" aria-hidden="true">{lang.flag}</span>
                          <span>{lang.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            </ul>
          </nav>
        </div>
      )}

      <A11yDashboard isActive={showA11yFeatures} onClose={() => setShowA11yFeatures(false)} isTablet={isTablet} isMobile={isMobile} />

      <main id="main-content" className={`flex-grow w-full max-w-6xl mx-auto px-6 flex flex-col transition-all duration-300 ${isTablet && showA11yFeatures ? 'pl-[344px]' : ''}`}>
        {showA11yFeatures && <A11yExplainerCard />}
        {currentPage === 'welcome' && <WelcomePage showA11y={showA11yFeatures} />}
        {currentPage === 'about' && <AboutPage showA11y={showA11yFeatures} />}
        {currentPage === 'work' && <WorkPage showA11y={showA11yFeatures} selectedProject={selectedProject} />}
        {currentPage === 'blog' && (postSlug ? <BlogPostPage slug={postSlug} showA11y={showA11yFeatures} /> : <BlogIndexPage showA11y={showA11yFeatures} />)}
        {currentPage === 'connect' && <ConnectPage showA11y={showA11yFeatures} />}
        {currentPage === 'ask' && <AskPage />}
        {currentPage === 'rabbit-hole' && <RabbitHolePage showA11y={showA11yFeatures} />}
        {currentPage === 'resume' && <ResumePage />}
        {currentPage === 'not-found' && <NotFoundPage />}
      </main>

      {currentPage !== 'ask' && (
        <AskLauncher pageContext={path} raised={selectedProject !== null && !!PROJECTS.find(p => p.id === selectedProject)?.figmaLink} />
      )}

      {/* Footer */}
      <footer data-place="footer" className={`border-t border-line bg-canvas pt-12 mt-auto transition-all duration-300 ${isTablet && showA11yFeatures ? 'pl-[344px]' : ''} ${isMobile ? 'pb-[108px]' : 'pb-12'}`}>
        <div className="max-w-6xl mx-auto px-6 flex flex-col gap-12">
          {/* Row 1: site map and Lighthouse audit */}
          <div className={`flex flex-col ${showA11yFeatures ? 'lg:flex-row' : 'md:flex-row'} justify-between items-start gap-12`}>
            {/* Site map vertical */}
            <div className={`flex flex-col gap-4 text-sm font-mono ${showA11yFeatures ? 'lg:w-1/3' : 'md:w-1/3'}`}>
              <TextLink variant="muted" href={pagePath('welcome')} className="text-left w-fit">Home</TextLink>{' '}
              <TextLink variant="muted" href={pagePath('about')} className="text-left w-fit">About</TextLink>{' '}
              <div className="flex flex-col items-start gap-2">
                <TextLink variant="muted" href={pagePath('work')} className="text-left w-fit">Work</TextLink>
                <div className="flex flex-col items-start gap-2 pl-4 border-l-2 border-line ml-2 mt-2">
                  {PROJECTS.flatMap(p => [
                    <TextLink
                      key={p.id}
                      variant="muted"
                      href={caseStudyPath(p.slug)}
                      className="text-xs text-left"
                    >
                      {p.title}
                    </TextLink>,
                    ' ',
                  ])}
                </div>
              </div>
              <TextLink variant="muted" href={pagePath('blog')} className="text-left w-fit">Blog</TextLink>{' '}
              <TextLink variant="muted" href={pagePath('connect')} className="text-left w-fit">Connect</TextLink>{' '}
              {/* Static file, not a route, so a plain anchor rather than Link */}
              <TextLink variant="muted" native href="/llms.txt" className="text-left w-fit">llms.txt</TextLink>{' '}
              <Link
                href="/rabbit-hole"
                className="group relative inline-flex items-center w-fit mt-2 text-muted hover:text-white hover:underline underline-offset-4 focus-visible:text-white focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              >
                <span className="whitespace-nowrap [clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:[clip-path:inset(0_0_0_0)] transition-[clip-path] duration-500 ease-out motion-reduce:transition-none">
                  Follow The White Rabbit
                </span>
                <span className="absolute inset-y-0 left-0 right-0 flex items-center pointer-events-none transition-transform duration-500 ease-out group-hover:translate-x-full group-focus-visible:translate-x-full motion-reduce:transition-none" aria-hidden="true">
                  <Rabbit size={24} className="text-muted group-hover:text-white group-focus-visible:text-white transition-colors duration-500" />
                </span>
              </Link>
            </div>

            <div className={`${showA11yFeatures ? 'lg:w-2/3' : 'md:w-2/3'} w-full`}>
              <LighthouseFooter showA11y={showA11yFeatures} />
            </div>
          </div>

          {/* Row 2: social links, copyright, and micro CTA on one line; stacked and centered on small screens */}
          <div className={`flex flex-col items-center gap-6 ${showA11yFeatures ? 'lg:grid lg:grid-cols-[1fr_auto_1fr]' : 'md:grid md:grid-cols-[1fr_auto_1fr]'} pt-8 border-t border-line`}>
            <div className={`flex flex-wrap items-center justify-center ${showA11yFeatures ? 'lg:justify-start' : 'md:justify-start'} gap-4 font-mono text-sm`}>
              <a href="https://www.linkedin.com/in/dan-dechiara-b6131566/" target="_blank" rel="noopener noreferrer" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="LinkedIn">
                <Linkedin size={20} aria-hidden="true" />
              </a>
              <a href="https://github.com/dan-designs" target="_blank" rel="noopener noreferrer" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Github">
                <Github size={20} aria-hidden="true" />
              </a>
              <a href="https://res.cloudinary.com/datad8tms/image/upload/fl_attachment/v1772838222/Dan-Dechiara-Resume-2026_qwxw7p.pdf" download="Dan-Dechiara-Resume-2026.pdf" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Download Resume">
                <Download size={20} aria-hidden="true" />
              </a>
              <Link href={pagePath('resume')} className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Resume (web page)">
                <FileText size={20} aria-hidden="true" />
              </Link>
              <a href="mailto:danpdech@gmail.com" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Email">
                <Mail size={20} aria-hidden="true" />
              </a>
              <a href="tel:8045131200" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Phone">
                <Phone size={20} aria-hidden="true" />
              </a>
              <a href="https://www.youtube.com/@tightknit_rva" target="_blank" rel="noopener noreferrer" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Youtube">
                <Youtube size={20} aria-hidden="true" />
              </a>
              <a href="https://www.instagram.com/dan.dech/" target="_blank" rel="noopener noreferrer" className="p-3 -m-3 text-muted hover:text-accent transition-all duration-300 hover:scale-[1.05] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm" aria-label="Instagram">
                <Instagram size={20} aria-hidden="true" />
              </a>
            </div>
            <p className="flex flex-col items-center text-center text-sm text-muted">
              <span>&copy; {new Date().getFullYear()} Dan Dechiara</span>{' '}
              <span>Built with accessibility in mind.</span>
            </p>
            <TextLink
              variant="accent"
              href={pagePath('connect')}
              className={showA11yFeatures ? 'lg:justify-self-end' : 'md:justify-self-end'}
            >
              Get in touch <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </TextLink>
          </div>
        </div>
      </footer>

      {/* Mobile A11y Bottom Bar */}
      <aside aria-label="Mobile Accessibility Controls" className="md:hidden fixed bottom-0 left-0 right-0 h-[60px] z-50 transition-all duration-300">
        <button 
          role="switch"
          aria-checked={showA11yFeatures}
          onClick={() => setShowA11yFeatures(!showA11yFeatures)}
          className={`w-full h-full flex items-center justify-between px-6 cursor-pointer transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/50 border-t ${showA11yFeatures ? 'bg-surface border-transparent text-accent shadow-[0_-10px_40px_rgba(213,219,86,0.15)]' : 'bg-surface border-line text-ink'}`}
        >
          <div className="flex items-center gap-3">
            {!showA11yFeatures && (
              <span className="relative flex h-3 w-3">
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
              </span>
            )}
            <Accessibility size={20} className="text-current" aria-hidden="true" />
            <span className="label-base font-bold tracking-widest">
              A11Y X-RAY
            </span>
          </div>
          <div className="flex items-center">
            {showA11yFeatures ? <ChevronDown size={20} className="text-accent" /> : <ChevronUp size={20} className="text-accent" />}
          </div>
        </button>
      </aside>

      <div id="google_translate_element" aria-hidden="true" style={{ display: 'none' }}></div>
      
      {selectedTool && (
        <ToolModal tool={selectedTool} onClose={() => setSelectedTool(null)} />
      )}
      
      {showWorkflowModal && (
        <WorkflowModal onClose={() => setShowWorkflowModal(false)} />
      )}
    </div>
  );
}

export function ToolModal({ tool, onClose }: { tool: ProcessTool | null, onClose: () => void }) {
  // Keep onClose in a ref so parent re-renders don't re-run the effect and steal focus
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!tool) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      
      if (e.key === 'Tab') {
        const modal = document.getElementById('tool-modal');
        if (!modal) return;
        
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    // Remember the control that opened the modal so focus can return to it on close
    const trigger = document.activeElement as HTMLElement | null;
    document.addEventListener('keydown', handleKeyDown);
    
    // Focus the modal when it opens
    const modal = document.getElementById('tool-modal');
    if (modal) modal.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      trigger?.focus();
    };
  }, [tool]);

  if (!tool) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="tool-modal-title">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true"></div>
      <div id="tool-modal" tabIndex={-1} className="relative bg-surface border border-line rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl focus:outline-none">
        <div className="sticky top-0 bg-surface/90 backdrop-blur-md border-b border-line p-4 sm:p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            {tool.step > 0 && (
              <div className="w-8 h-8 bg-line text-accent rounded-full flex items-center justify-center font-bold text-sm" aria-hidden="true">
                {tool.step}
              </div>
            )}
            <h2 id="tool-modal-title" className="heading-4 text-ink">{tool.tool}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-muted hover:text-accent hover:bg-hover rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Close modal"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-accent/10 border border-accent/20 text-accent rounded-full text-xs font-mono uppercase tracking-widest">
              {tool.type}
            </span>
            <span className="text-sm text-muted uppercase tracking-wider font-bold">
              {tool.use}
            </span>
          </div>
          
          <div>
            <h3 className="text-lg font-bold text-ink mb-2">Overview</h3>
            <p className="body-base text-body">{tool.description}</p>
          </div>
          
          <div>
            <h3 className="text-lg font-bold text-ink mb-2">Strengths in Workflow</h3>
            <p className="body-base text-body">{tool.strengths}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkflowModal({ onClose }: { onClose: () => void }) {
  // Keep onClose in a ref so parent re-renders don't re-run the effect and steal focus
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      
      if (e.key === 'Tab') {
        const modal = document.getElementById('workflow-modal');
        if (!modal) return;
        
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    // Remember the control that opened the modal so focus can return to it on close
    const trigger = document.activeElement as HTMLElement | null;
    document.addEventListener('keydown', handleKeyDown);
    
    // Focus the modal when it opens
    const modal = document.getElementById('workflow-modal');
    if (modal) modal.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      trigger?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="workflow-modal-title">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true"></div>
      <div id="workflow-modal" tabIndex={-1} className="relative bg-surface border border-line rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl focus:outline-none">
        <div className="sticky top-0 bg-surface/90 backdrop-blur-md border-b border-line p-4 sm:p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-2 text-accent">
            <Zap size={24} aria-hidden="true" />
            <h2 id="workflow-modal-title" className="heading-4 text-ink">AI Tooling & Workflows</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-muted hover:text-accent hover:bg-hover rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Close modal"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        
        <div className="p-6 space-y-8">
          <div>
            <p className="body-base text-body mb-4">
              I run AI across the entire product process, from ideation through prototyping, code refinement, and research synthesis. AI is the engine. The designer is still the architect, the reviewer, and the quality gate.
            </p>
            <p className="body-base text-body mb-4">
              The point of these workflows is to produce live, functional prototypes for rigorous testing and validation, sidestepping the constraints that come with testing on Figma prototypes. I have shipped production products this way, and what I bring is the methodology, not the tool list.
            </p>
            <p className="body-base text-body mb-4">
              After validating prototypes with users via Maze, I transpose the prototype to Figma using MCP or code-to-Figma plugins to refine components, finalize designs, and prep files for handoff. This has empowered me to routinely deliver code snippets while ensuring developers retain full ownership of the production environment.
            </p>
            <p className="body-base text-body mb-4">
              I have been experimenting and utilizing the MCP workflow defined at my 9-5. I successfully implemented design-to-code and <a href="https://blog.bytebytego.com/p/figma-design-to-code-code-to-design?utm_campaign=post&utm_medium=web" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm">code-to-design workflows</a>, prepping the setup in a way that almost anyone can spin up an instance.
            </p>
            <img 
              src="https://res.cloudinary.com/datad8tms/image/upload/v1777920710/Screenshot_2026-05-04_at_2.50.36_PM_byv8vw.png"
              alt="Multi-agent AI workflow routing and configuration using MCP" 
              className="w-full rounded-xl border border-line shadow-md my-6"
            />
            <p className="body-base text-body mb-6">
              While adapting to these workflows, I am shifting design strategies to best integrate AI tools while respecting compliance, security, and privacy when doing sensitive work. This paradigm shift was a driving factor behind the <span className="text-accent font-bold">INFOLINES</span> project, which was a 1-month sprint utilizing purely Gemini and Google AI Studio to achieve an efficient generation and prototyping flow.
            </p>
          </div>
          
          <div>
            <h3 className="heading-5 text-ink mb-4 border-b border-line pb-2">Toolkit</h3>
            <div className="flex flex-wrap gap-2">
              {PROCESS_TOOLS.filter(t => t.tool !== 'Claude Design / Figma').sort((a, b) => a.tool.localeCompare(b.tool)).map(tool => (
                <button 
                  key={tool.tool} 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-tool', { detail: tool }))}
                  className="px-3 py-1 bg-canvas border border-line rounded-full text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {tool.tool}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="heading-5 text-ink mb-4 border-b border-line pb-2">The Process Loop</h3>
            <ol className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                PROCESS_TOOLS.find(t => t.tool === 'Gemini'),
                PROCESS_TOOLS.find(t => t.tool === 'Claude Design / Figma'),
                PROCESS_TOOLS.find(t => t.tool === 'Grammarly'),
                PROCESS_TOOLS.find(t => t.tool === 'Claude Code'),
                PROCESS_TOOLS.find(t => t.tool === 'VS Code'),
                PROCESS_TOOLS.find(t => t.tool === 'GitHub'),
                PROCESS_TOOLS.find(t => t.tool === 'Vercel'),
                PROCESS_TOOLS.find(t => t.tool === 'Maze'),
                PROCESS_TOOLS.find(t => t.tool === 'Dovetail')
              ].map((step) => step && (
                <li 
                  key={step.tool} 
                  className="text-left bg-canvas border border-[#333] p-4 rounded-lg shadow-md relative"
                >
                  <div className="absolute -top-2 -left-2 w-5 h-5 bg-line text-muted rounded-full flex items-center justify-center font-bold text-[10px]" aria-hidden="true">
                    {step.step}
                  </div>
                  <h4 className="font-bold text-ink text-sm mt-1">{step.tool}</h4>
                  <p className="text-[10px] text-muted mt-1 uppercase tracking-wider">{step.use}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-col items-center gap-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 border border-accent/20 text-accent rounded-full text-xs font-mono uppercase tracking-widest">
                <RefreshCw size={12} /> Loop & Refine
              </div>
              <div className="bg-canvas border border-accent/20 rounded-xl p-4 w-full max-w-2xl">
                <h4 className="font-bold text-accent mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} /> Security & Privacy First
                </h4>
                <p className="text-sm text-muted">
                  Security and privacy are foundational to my work. Most of my AI utilization is currently focused on experimentation and prototyping. Strict sign-off is always secured from the Head of Security, C-Suite, and Leadership to mitigate risk, ensure compliance, and protect proprietary data before any prompts are fed into AI tools and before AI-generated code reaches production environments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomePage({ showA11y }: { showA11y: boolean }) {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section data-place="hero" className={`relative pt-6 pb-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`} aria-labelledby="hero-heading">
        {showA11y && (
          <A11yTooltip 
            title="Semantic Structure & Nav" 
            description="Uses a logical heading hierarchy (H1 to H3) and a <section> tag with aria-labelledby. The navigation above uses aria-current='page' for state."
            position="top-center"
          />
        )}
        
        <div className={`grid grid-cols-1 ${showA11y ? 'lg:grid-cols-2' : 'md:grid-cols-2'} gap-8 items-center w-full`}>
          {/* Left Column: Image */}
          <div className={`relative group overflow-hidden rounded-2xl aspect-[4/5] w-full ${showA11y ? 'lg:w-[72%] lg:max-w-[378px]' : 'md:w-[85%] md:max-w-[420px] lg:w-[72%] lg:max-w-[378px]'} mx-auto border-2 border-transparent group-hover:border-accent transition-colors duration-500`}>
            <OptimizedImage 
              src={HERO_PORTRAIT.src}
              sizes={HERO_PORTRAIT.sizes}
              alt="A portrait of Dan Dechiara, a smiling man with light skin, outdoors amongst large grey boulders. He is wearing a black Patagonia zip-up hoodie over a purple shirt, a tan and orange baseball cap, and climbing gear including a harness and chalk bag. He is positioned between two rocks, looking directly at the camera."
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-500 ease-in-out"
              referrerPolicy="no-referrer"
              priority={true}
              width={378}
              height={472}
            />
          </div>

          {/* Right Column: Content */}
          <div className="flex flex-col justify-center">
            <h1 id="hero-heading" className="sr-only" tabIndex={-1}>
              Staff Product Designer focused on B2B SaaS, design systems, and agentic AI infrastructure. Currently at Campspot.
            </h1>
            <h2 className="heading-2 mb-6 text-ink">
              Hey <span aria-hidden="true">👋</span> I'm <span className="text-accent">Dan!</span>
            </h2>
            <div className="body-base text-ink space-y-4 mb-8">
              {HOME_INTRO.map(line => <p key={line}>{line}</p>)}
            </div>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary" href={pagePath('work')}>
                View work
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button variant="outline" href={pagePath('resume')}>
                Resume
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Ethos Section */}
      <section data-place="ethos" className="py-20 border-t border-line relative" aria-labelledby="ethos-heading">
        <div className="mb-12 flex flex-col items-start">
          <div className={`w-full flex flex-col ${showA11y ? 'lg:flex-row lg:items-center' : 'md:flex-row md:items-center'} justify-between gap-4 mb-6`}>
            <h2 id="ethos-heading" className="heading-3 m-0">{ETHOS_TITLE}</h2>
            <div className="flex flex-row flex-wrap lg:flex-col items-center lg:items-end gap-4 lg:gap-2">
              <TextLink
                variant="accent"
                native
                href="https://www.deque.com/en-301-549-compliance/"
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap"
              >
                EN 301 549 guide<span className="sr-only"> (opens in a new tab)</span> <ExternalLink size={16} aria-hidden="true" />
              </TextLink>
              <TextLink
                variant="accent"
                native
                href="https://www.w3.org/WAI/WCAG22/quickref/"
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap"
              >
                WCAG 2.2 reference<span className="sr-only"> (opens in a new tab)</span> <ExternalLink size={16} aria-hidden="true" />
              </TextLink>
            </div>
          </div>
          {ETHOS.map((line, i) => (
            <p key={line} className={`body-base text-muted max-w-3xl text-left${i > 0 ? ' mt-4' : ''}`}>{line}</p>
          ))}
        </div>

        <div className={`grid grid-cols-1 ${showA11y ? 'lg:grid-cols-3' : 'md:grid-cols-3'} gap-8`}>
          <PrincipleCard 
            icon={<BarChart3 className="text-accent" size={24} aria-hidden="true" />}
            title={PRINCIPLES[0].title}
            description={PRINCIPLES[0].description}
            showA11y={showA11y}
            a11yNote="Icons are hidden from screen readers using aria-hidden='true' to reduce noise."
          />
          <PrincipleCard 
            icon={<Layers className="text-accent" size={24} aria-hidden="true" />}
            title={PRINCIPLES[1].title}
            description={PRINCIPLES[1].description}
            showA11y={showA11y}
            a11yNote="High contrast ratios (#f5f5f5 on #0C0D00) exceed WCAG AAA requirements."
          />
          <PrincipleCard 
            icon={<Accessibility className="text-accent" size={24} aria-hidden="true" />}
            title={PRINCIPLES[2].title}
            description={PRINCIPLES[2].description}
            showA11y={showA11y}
            a11yNote="Semantic markup ensures this grid is read as a list of principles by assistive tech."
          />
        </div>
      </section>

      {/* Work Preview Section */}
      <section className="py-20 border-t border-line relative" aria-labelledby="preview-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="preview-heading" className="heading-2">Latest Projects</h2>
          <TextLink variant="accent" href={pagePath('work')}>
            View All<span className="sr-only"> Projects</span> <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </TextLink>
        </div>
        <p className="body-base text-muted max-w-3xl text-left mb-12">
          {PROJECTS_INTRO}
        </p>

        <div className={`grid ${showA11y ? 'lg:grid-cols-2' : 'md:grid-cols-2'} gap-6`}>
          {PROJECTS.map(project => (
            <PreviewCard 
              key={project.id}
              project={project}
              showA11y={showA11y}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export { TIGHT_KNIT_URL, DAN_KNOTS_URL };

function AboutPage({ showA11y }: { showA11y: boolean }) {
  return (
    <div className={`min-h-[calc(100svh-57px)] py-8 ${showA11y ? 'lg:py-12' : 'md:py-12'}`}>
      {/* Bento Grid Layout */}
      <div className={`grid grid-cols-1 ${showA11y ? 'lg:grid-cols-3' : 'md:grid-cols-3'} gap-6 items-start`}>
        {/* Two columns, each stacking on its own so a tall card never leaves a gap beside it.
            Main column: story, teaching, AI workflow, proficiencies. Sidebar: experience, outside of work. */}
        <div className={`flex flex-col gap-6 min-w-0 ${showA11y ? 'lg:col-span-2' : 'md:col-span-2'}`}>
          {/* The Story */}
          <div data-place="story" className="bg-surface border border-line rounded-2xl p-8 relative min-w-0">
            {showA11y && (
              <A11yTooltip 
                title="Reading Order" 
                description="CSS Grid is used for visual layout, but the DOM order remains logical for screen readers, ensuring the story is read before the sidebar."
                position="top-right"
              />
            )}
            <div className="flex items-center gap-3 mb-6 border-b border-line pb-4">
              <div className="w-12 h-12 rounded-full border border-line overflow-hidden" aria-hidden="true">
                <OptimizedImage src="https://res.cloudinary.com/datad8tms/image/upload/v1773070543/Circle_usgtys.png" alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" width={48} height={48} />
              </div>
              <div>
                <h1 className="heading-4" tabIndex={-1}>Dan Dechiara</h1>
                <h2 className="label-base text-accent">My Story</h2>
              </div>
            </div>
            <div data-place-flow className="prose prose-invert max-w-none text-body space-y-4">
              {STORY.map(line => <p key={line}>{line}</p>)}
            </div>
          </div>

          {/* Teaching */}
          <section data-place="teaching" aria-labelledby="teaching-heading" className="bg-surface border border-line rounded-2xl p-8 min-w-0">
            <div className="flex items-center gap-2 mb-6 text-accent">
              <GraduationCap size={20} aria-hidden="true" />
              <h2 id="teaching-heading" className="heading-5 text-ink">Teaching</h2>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {TEACHING_STATS.map(stat => (
                <div key={stat.label} className="bg-canvas border border-line rounded-xl p-4">
                  <dt className="label-base text-muted">{stat.label}</dt>
                  <dd className="font-mono font-bold mt-1"><span className={metricSize(stat.status, 'card')}>{stat.value}</span> <MetricStatusTag status={stat.status} /><MetricNote metric={stat} /></dd>
                </div>
              ))}
            </dl>
            <div data-place-flow className="space-y-4 text-body">
              {TEACHING_STORY.map(line => <p key={line}>{line}</p>)}
            </div>
          </section>

          {/* AI Workflow */}
          <section data-place="ai-workflow" aria-labelledby="ai-workflow-heading" className="bg-surface border border-line rounded-2xl p-8 min-w-0">
            <div className="flex items-center gap-2 mb-6 text-accent">
              <Sparkles size={20} aria-hidden="true" />
              <h2 id="ai-workflow-heading" className="heading-5 text-ink">AI Workflow</h2>
            </div>
            <div className="space-y-6 text-body">
              <p>
                {AI_WORKFLOW.intro}
              </p>

              {/* The pipeline: each role inherits every decision made before it */}
              <div className="bg-canvas border border-line rounded-2xl p-4 md:p-5 space-y-4">
                <p id="ai-workflow-agents" className="label-base text-muted">The agents, in handoff order</p>
                <ol aria-labelledby="ai-workflow-agents" className="flex flex-wrap items-center gap-y-2">
                  {AI_WORKFLOW.agents.map((role, i, roles) => (
                    <li key={role} className="flex items-center">
                      <span className="flex items-center gap-2 border border-line bg-surface rounded-lg px-2.5 py-1.5 text-sm text-ink">
                        <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>{' '}
                        {role}
                      </span>
                      {i < roles.length - 1 && <ArrowRight size={14} className="mx-1.5 text-muted shrink-0" aria-hidden="true" />}
                    </li>
                  ))}
                </ol>
                <div className="pt-4 border-t border-line">
                  <p id="ai-workflow-mcp" className="label-base text-muted mb-3">Connected through MCP</p>
                  <ul aria-labelledby="ai-workflow-mcp" className="flex flex-wrap gap-2">
                    {AI_WORKFLOW.connections.map(tool => (
                      <li key={tool} className="text-xs font-mono border border-line px-2 py-1 text-body bg-surface">{tool}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Two tiers */}
              <div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {AI_WORKFLOW.tiers.map(tier => (
                    <li key={tier.label} className="border border-line rounded-xl p-4">
                      <p className="label-base text-accent mb-1">{tier.label}</p>
                      <p className="text-ink font-bold">{tier.name}</p>
                      <p className="body-sm text-muted mt-1">{tier.detail}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3">
                  {AI_WORKFLOW.tiersNote}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span id="ai-workflow-stack" className="text-xs font-mono text-muted">Stack:</span>
                <ul className="flex flex-wrap gap-2" aria-labelledby="ai-workflow-stack">
                  {AI_WORKFLOW.stack.flatMap(tool => [
                    <li key={tool} className="text-xs font-mono border border-line px-2 py-1 text-body bg-canvas">{tool}</li>,
                    ' ',
                  ])}
                </ul>
              </div>

              <p className="border-l-2 border-accent pl-4 text-ink">
                {AI_WORKFLOW.closing}
              </p>
            </div>
          </section>

          {/* Skills Grid */}
          <div data-place="proficiencies" className="bg-surface border border-line rounded-2xl p-8 relative min-w-0">
            {showA11y && (
              <A11yTooltip 
                title="Reducing Audio Clutter" 
                description="Decorative icons use aria-hidden='true' to prevent screen readers from announcing redundant visual information."
                position="top-right"
              />
            )}
            <div className="flex items-center gap-2 mb-6 text-accent">
              <Wrench size={20} aria-hidden="true" />
              <h2 className="heading-5 text-ink">Proficiencies</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {PROFICIENCIES.map(group => (
                <div key={group.title}>
                  <h3 className="label-lg text-muted mb-3 border-b border-line pb-2">{group.title}</h3>
                  <ul className="space-y-2 text-sm text-body">
                    {group.items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 min-w-0">
          {/* The Resume */}
          <div data-place="experience" className="bg-surface border border-line rounded-2xl p-8">
            <div className="flex items-center gap-2 mb-6 text-accent">
              <Briefcase size={20} aria-hidden="true" />
              <h2 className="heading-5 text-ink">Experience</h2>
            </div>
            <div className="space-y-6">
              {EXPERIENCE.map(job => (
                <ResumeItem key={`${job.company} ${job.period}`} role={job.role} company={job.company} period={job.period} type={job.type} outcome={job.outcome} />
              ))}
            </div>
            {/* Campspot scope, so the titles above have a sense of size */}
            <div className="mt-8 bg-canvas border border-line rounded-2xl p-4">
              <h3 className="label-base text-muted mb-3">Campspot, for scale</h3>
              <ul className="space-y-2 text-sm text-body">
                {CAMPSPOT_SCALE.map(line => <li key={line}>{line}</li>)}
              </ul>
            </div>
          </div>

          {/* Personal Interests */}
          <section data-place="outside" aria-labelledby="outside-heading" className="bg-surface border border-line rounded-2xl p-8">
            <div className="flex items-center gap-2 mb-4 text-accent">
              <Disc size={20} aria-hidden="true" />
              <h2 id="outside-heading" className="heading-5 text-ink">Outside of Work</h2>
            </div>
            <p className="body-sm text-body">
              {OUTSIDE.intro}
            </p>

            <h3 className="label-base text-muted mt-6 mb-3">What I've built there</h3>
            <ul className="space-y-2.5 text-sm text-body">
              {OUTSIDE.built.map(item => (
                <li key={item.text} className="flex gap-3">
                  <span className="mt-1.5 w-1.5 h-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
                  <span>{item.link && <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-accent underline-offset-2 hover:text-accent rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{item.link.label}<span className="sr-only"> (opens in a new tab)</span></a>}{item.text}</span>
                </li>
              ))}
            </ul>

            <h3 id="outside-rig" className="label-base text-muted mt-6 mb-3">Rig</h3>
            <ul aria-labelledby="outside-rig" className="flex flex-wrap gap-2">
              {OUTSIDE.rig.map(gear => (
                <li key={gear} className="text-xs font-mono border border-line px-2 py-1 text-body bg-canvas">{gear}</li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-line">
              {[
                { label: 'Tight Knit', href: TIGHT_KNIT_URL },
                { label: 'Dan Knots', href: DAN_KNOTS_URL },
              ].filter(link => !link.href.startsWith('TODO')).map(link => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 border border-line rounded-full px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  {link.label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}

// Sibling links for a shared story: every case study in the arc, in site order, with the current one marked
function ArcNav({ project, showA11y }: { project: CaseStudy, showA11y: boolean }) {
  if (!project.arc) return null;
  const arc = project.arc;
  const parts = PROJECTS.filter(p => p.arc?.name === arc.name);
  return (
    <nav data-place="arc" aria-labelledby="arc-nav-heading" className="mt-16 border-t border-line pt-12">
      <p className="label-base text-accent mb-2">Story arc · {parts.length} case studies</p>
      <h2 id="arc-nav-heading" className="heading-3 mb-6">{arc.name}</h2>
      <ol className={`grid grid-cols-1 ${showA11y ? 'lg:grid-cols-3' : 'md:grid-cols-3'} gap-4`}>
        {parts.map(p => (
          <li key={p.id}>
            {p.id === project.id ? (
              <div aria-current="page" className="h-full bg-accent/10 border border-accent rounded-2xl p-6">
                <p className="label-base text-accent mb-2">You are here</p>
                <p className="heading-5 text-ink">{p.title}</p>
              </div>
            ) : (
              <Link
                href={caseStudyPath(p.slug)}
                className="block h-full bg-surface border border-line rounded-2xl p-6 hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <p className="label-base text-muted mb-2">Case study</p>
                <p className="heading-5 text-ink">{p.title}</p>
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function WorkPage({ showA11y, selectedProject }: { showA11y: boolean, selectedProject: number | null }) {
  const heroVideo = useProjectVideo(PROJECTS.find(p => p.id === selectedProject)?.videoUrl);
  const filter = useWorkFilter();

  if (selectedProject !== null) {
    const project = PROJECTS.find(p => p.id === selectedProject);
    if (!project) return null;

    return (
      <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
        <TextLink variant="back" href={pagePath('work')} className="flex">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Work
        </TextLink>

        <div data-place="head" className="mb-12">
          {project.arc && (
            <p className="label-base text-accent mb-4">{project.arc.name}</p>
          )}
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.flatMap(tag => [
              <span key={tag} className="text-xs font-mono border border-line px-2 py-1 text-body bg-surface">
                {tag}
              </span>,
              ' ',
            ])}
          </div>
          <h1 className="heading-1 mb-6" tabIndex={-1}>{project.title}</h1>
          <div className="inline-block bg-accent/10 border border-accent/30 text-accent px-4 py-2 font-mono text-sm mb-3">
            {project.metric}
          </div>
          <CaseStudyTimeline project={project} className="mb-8" />
          
          {project.heroVisual ? (
            <div className="w-full bg-surface border border-line rounded-2xl p-6 md:p-10">
              <div className="max-w-3xl mx-auto">{project.heroVisual}</div>
            </div>
          ) : (
          <div className="w-full aspect-[21/9] bg-surface border border-line rounded-2xl relative flex items-center justify-center overflow-hidden">
            {project.videoUrl ? (
              <>
                <video 
                  ref={heroVideo.ref}
                  poster={heroVideo.poster}
                  preload="none"
                  className="w-full h-full object-cover" 
                  loop 
                  muted 
                  playsInline
                  aria-label={project.ariaLabel}
                  aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-hero` : undefined}
                  onPlay={heroVideo.onPlay}
                  onPause={heroVideo.onPause}
                >
                  <source src={heroVideo.sourceUrl('webm')} type="video/webm" />
                  <source src={heroVideo.sourceUrl('mp4')} type="video/mp4" />
                </video>
                <VideoToggle isPlaying={heroVideo.isPlaying} onToggle={heroVideo.toggle} className="bottom-3 right-3" />
                {project.ariaDescription && (
                  <p id={`${project.ariaDescribedBy}-hero`} className="sr-only">{project.ariaDescription}</p>
                )}
              </>
            ) : project.imageUrl ? (
              <>
                <OptimizedImage 
                  src={project.imageUrl} 
                  alt={project.altText || `${project.title} hero`} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer" 
                  aria-label={project.ariaLabel}
                  aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-hero` : undefined}
                  priority={true}
                  width={1200}
                  height={514}
                  sizes={FULL_WIDTH_IMAGE_SIZES}
                />
                {project.ariaDescription && (
                  <p id={`${project.ariaDescribedBy}-hero`} className="sr-only">{project.ariaDescription}</p>
                )}
              </>
            ) : (
              <>
                <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
                <div className="text-muted font-mono text-sm z-10">[{project.title} Hero Image]</div>
              </>
            )}
          </div>
          )}
          {project.secondaryVideo && <SecondaryVideo {...project.secondaryVideo} />}
        </div>

        {/* Deep Dive Content */}
        <div className={`grid ${showA11y ? 'lg:grid-cols-3' : 'md:grid-cols-3'} gap-12 border-t border-line pt-12`}>
          <div className={`${showA11y ? 'lg:col-span-2' : 'md:col-span-2'} space-y-12 min-w-0`}>
            {project.content ? (
              project.content.map((section: CaseStudySection, index: number) => (
                <section key={index} data-place={sectionPlace(index)}>
                  <h2 className="heading-3 mb-4 flex items-center gap-2">
                    <span className="text-accent font-mono text-sm">0{index + 1}.</span> {section.title.replace(/^\d+\.\s*/, '')}
                  </h2>
                  <div data-place-flow className="body-lg text-body">{section.body}</div>
                </section>
              ))
            ) : (
              <>
                <section>
                  <h2 className="heading-3 mb-4 flex items-center gap-2">
                    <span className="text-accent font-mono text-sm">01.</span> The Problem
                  </h2>
                  <p className="body-lg text-body">{project.problem}</p>
                </section>
                
                <section>
                  <h2 className="heading-3 mb-4 flex items-center gap-2">
                    <span className="text-accent font-mono text-sm">02.</span> The Process
                  </h2>
                  <p className="body-lg text-body">{project.process}</p>
                </section>

                <section>
                  <h2 className="heading-3 mb-4 flex items-center gap-2">
                    <span className="text-accent font-mono text-sm">03.</span> The Solution
                  </h2>
                  <p className="body-lg text-body">{project.solution}</p>
                </section>
              </>
            )}
          </div>

          <div className={`${showA11y ? 'lg:col-span-1' : 'md:col-span-1'}`}>
            <div className="bg-surface border border-line rounded-2xl p-6 sticky top-24">
              <h3 className="heading-5 mb-4 border-b border-line pb-2">Key Metrics</h3>
              {project.metrics ? (
                <div className="space-y-6">
                  {project.metrics.map(m => <MetricStat key={m.label} metric={m} />)}
                </div>
              ) : (
                <>
                  <div className="text-3xl font-bold text-accent mb-2">{project.metric.split(' ')[0]}</div>
                  <p className="text-muted text-sm">{project.metric.substring(project.metric.indexOf(' ') + 1)}</p>
                </>
              )}
              
              {showA11y && (
                <div className="mt-8 pt-4 border-t border-accent/20 text-sm text-accent bg-accent/5 p-4 rounded-sm hidden lg:block">
                  <strong className="label-base block mb-1">A11y Note:</strong>
                  Data visualization and metrics are accompanied by clear text descriptions, ensuring screen reader users get the full context without relying on visual cues alone.
                </div>
              )}
            </div>
          </div>
        </div>

        <ArcNav project={project} showA11y={showA11y} />

        {/* FAB Button */}
        {project.figmaLink && (
        <div className="fixed bottom-[84px] md:bottom-8 right-6 md:right-8 z-50">
          <a 
            href={project.figmaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-accent text-[#050505] px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(242,125,38,0.3)] hover:shadow-[0_0_30px_rgba(242,125,38,0.5)] hover:scale-105 transition-all duration-300"
          >
            {!project.figmaLink.includes('figma.com') ? (
              <><Globe size={18} />Visit Website</>
            ) : (
              <><FileText size={18} />Request Case Study</>
            )}
          </a>
        </div>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-[calc(100svh-57px)] py-12 ${showA11y ? 'lg:py-20' : 'md:py-20'}`}>
      <div data-place="head" className="mb-12 relative">
        {showA11y && (
          <A11yTooltip 
            title="EN 301 549 Contrast" 
            description="Project tags use specific grays to ensure they pass the strict 4.5:1 text contrast minimums. Borders are decorative and use #262626."
            position="top-center"
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h1 className="heading-2 text-ink" tabIndex={-1}>Latest Projects</h1>{' '}
          <Button variant="outline" onClick={() => window.dispatchEvent(new CustomEvent('open-workflow'))}>
            AI Workflows
          </Button>
        </div>
        <WorkFilters />
      </div>

      <div className={`grid ${showA11y ? 'lg:grid-cols-2' : 'md:grid-cols-2'} gap-8`}>
        {PROJECTS.filter(project => inFilter(project, filter)).map(project => (
          <ProjectGridCard 
            key={project.id} 
            project={project} 
            showA11y={showA11y}
          />
        ))}
      </div>
    </div>
  );
}

const WORK_FILTERS: { id: WorkFilter, name: string }[] = [{ id: 'all', name: 'All' }, ...CATEGORIES];

/** The same categories, and the same choice, as the Lab's pattern bank */
function WorkFilters() {
  const filter = useWorkFilter();
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p id="work-filter-label" className="label-base text-body">Filter by</p>
        <div role="group" aria-labelledby="work-filter-label" className="flex flex-wrap gap-2">
          {WORK_FILTERS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setWorkFilter(id)}
              className={`inline-flex items-center gap-2 min-h-11 px-4 border rounded-sm font-mono text-sm transition-colors ${FOCUS_RING} ${filter === id ? 'border-accent bg-accent/10 text-ink font-bold' : 'border-faint text-body hover:text-ink hover:border-body'}`}
            >
              {id !== 'all' && <CategoryMark id={id} />}
              {name}
              <span className="font-normal">{filterCount(id)}<span className="sr-only"> projects</span></span>
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="body-sm text-muted">{filterStatus(filter)}</p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="w-full min-h-[calc(100svh-57px)] flex flex-col items-center justify-center text-center py-12">
      <p data-place="head" className="label-base text-accent mb-4">404</p>
      <h1 className="heading-2 mb-4 text-ink" tabIndex={-1}>Page not found</h1>
      <p className="body-base text-muted mb-8">That page doesn't exist or has moved.</p>
      <Button variant="primary" href={pagePath('welcome')}>
        Back to Home
        <ArrowRight size={18} aria-hidden="true" />
      </Button>
    </div>
  );
}

function ConnectPage({ showA11y }: { showA11y: boolean }) {
  return (
    <div className="w-full min-h-[calc(100svh-57px)] flex flex-col items-center justify-center relative py-12">
      {showA11y && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col gap-4 z-40 w-full max-w-xs hidden lg:flex">
          <A11yTooltip 
            title="Frictionless Access" 
            description="Forms can be accessibility barriers. Providing direct links to email and phone ensures users can communicate using their preferred, accessible tools."
            position="static"
          />
          <A11yTooltip 
            title="Interactive Focus & Contrast" 
            description="Focus states use a high-contrast 2px outline with an offset. Decorative borders use #262626 as they don't require 3:1 contrast."
            position="static"
          />
        </div>
      )}
      
      <div data-place="head" className="w-full max-w-2xl text-center mb-10">
        <div className="w-24 h-24 rounded-full mx-auto mb-6 overflow-hidden border border-line" aria-hidden="true">
           <OptimizedImage src="https://res.cloudinary.com/datad8tms/image/upload/v1773070543/Circle_usgtys.png" alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" width={96} height={96} />
        </div>
        <h1 className="heading-3 mb-2" tabIndex={-1}>Dan Dechiara</h1>
      </div>

      <div data-place="links" className={`w-full max-w-2xl grid grid-cols-1 ${showA11y ? 'lg:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <LinkTreeButton 
          icon={<Linkedin size={20} aria-hidden="true" />} 
          label="LinkedIn" 
          subtext="Professional Network"
          href="https://linkedin.com/in/dan-dechiara-b6131566" 
        />
        <LinkTreeButton 
          icon={
            <div className="relative w-5 h-5">
              <FileText size={20} className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-0" aria-hidden="true" />
              <Download size={20} className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
            </div>
          } 
          label="Resume" 
          subtext="download"
          href="https://res.cloudinary.com/datad8tms/image/upload/fl_attachment/v1772838222/Dan-Dechiara-Resume-2026_qwxw7p.pdf" 
          download="Dan-Dechiara-Resume-2026.pdf"
        />
        <LinkTreeButton 
          icon={<Mail size={20} aria-hidden="true" />} 
          label="Email" 
          subtext="danpdech@gmail.com"
          href="mailto:danpdech@gmail.com" 
        />
        <LinkTreeButton 
          icon={<Phone size={20} aria-hidden="true" />} 
          label="Phone" 
          subtext="804.513.1200"
          href="tel:8045131200" 
        />
      </div>
    </div>
  );
}

function PrincipleCard({ icon, title, description, showA11y, a11yNote }: { icon: React.ReactNode, title: string, description: string, showA11y: boolean, a11yNote: string }) {
  return (
    <div className="bg-surface border border-line rounded-2xl p-8 relative group">
      {showA11y && (
        <div className="label-sm absolute -top-3 -right-3 bg-accent text-canvas px-2 py-1 z-10 shadow-lg hidden lg:block">
          A11y Note
        </div>
      )}
      <div className="mb-6" aria-hidden="true">
        {icon}
      </div>
      <h3 className="heading-5 mb-3">{title}</h3>
      <p className="body-base text-muted mb-4">
        {description}
      </p>
      
      {showA11y && (
        <div className="mt-6 pt-4 border-t border-accent/20 text-sm text-accent bg-accent/5 p-4 rounded-sm hidden lg:block">
          <strong className="label-base block mb-1">Behind the scenes:</strong>
          {a11yNote}
        </div>
      )}
    </div>
  );
}

function PreviewCard({ project, showA11y }: { project: CaseStudy, showA11y: boolean }) {
  const video = useProjectVideo(project.videoUrl);
  const { navigate } = useRouter();
  // The title link's ::before covers the card, but its hover transform shrinks that overlay, so the card also navigates
  const openCaseStudy = (e: React.MouseEvent) => { if (!e.defaultPrevented) navigate(caseStudyPath(project.slug)); };
  return (
    <article data-place={projectPlace(project.slug)} className="bg-surface border border-line rounded-2xl flex flex-col group relative hover:border-accent transition-colors cursor-pointer" onClick={openCaseStudy}>
      {showA11y && project.id === 1 && (
        <A11yTooltip 
          title="Focus Management" 
          description="The entire card is clickable via a pseudo-element on the link, keeping the DOM clean and avoiding nested interactive elements."
          position="top-right"
        />
      )}
      {showA11y && project.id === 2 && (
        <A11yTooltip 
          title="Accessible Imagery" 
          description="Abstract image placeholders use role='img' and descriptive aria-labels so assistive technologies don't skip them as empty divs."
          position="top-right"
        />
      )}
      <div className="aspect-video bg-raised border-b border-line relative flex items-center justify-center overflow-hidden rounded-t-2xl" role="img" aria-label={project.ariaLabel || `${project.title} preview`}>
        {project.videoUrl ? (
          <>
            <video 
              ref={video.ref}
              poster={video.poster}
              preload="none"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
              loop 
              muted 
              playsInline
              aria-label={project.ariaLabel}
              aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-preview` : undefined}
              onPlay={video.onPlay}
              onPause={video.onPause}
            >
              <source src={video.sourceUrl('webm')} type="video/webm" />
              <source src={video.sourceUrl('mp4')} type="video/mp4" />
            </video>
            {project.ariaDescription && (
              <p id={`${project.ariaDescribedBy}-preview`} className="sr-only">{project.ariaDescription}</p>
            )}
          </>
        ) : project.imageUrl ? (
          <>
            <OptimizedImage 
              src={project.imageUrl} 
              alt={project.altText || `${project.title} preview`} 
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
              referrerPolicy="no-referrer" 
              aria-label={project.ariaLabel}
              aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-preview` : undefined}
              width={800}
              height={450}
              sizes={CARD_IMAGE_SIZES}
            />
            {project.ariaDescription && (
              <p id={`${project.ariaDescribedBy}-preview`} className="sr-only">{project.ariaDescription}</p>
            )}
          </>
        ) : project.cardVisual ? (
          <div className="absolute inset-0 px-8 py-4 flex items-center group-hover:scale-[1.03] transition-transform duration-500">
            {project.cardVisual}
          </div>
        ) : (
          <>
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
            <div className="text-muted font-mono text-sm z-10">[{project.title} Visual]</div>
          </>
        )}
      </div>
      {project.videoUrl && <VideoToggle isPlaying={video.isPlaying} onToggle={video.toggle} className="top-3 right-3" />}
      <div className="p-6 flex flex-col flex-grow">
        {project.arc && (
          <p className="label-base text-accent mb-3">{project.arc.name}</p>
        )}
        <div className="text-accent font-mono text-xs mb-2 border border-accent/20 bg-accent/5 inline-block px-2 py-1 self-start">
          {project.metric}
        </div>
        <CaseStudyTimeline project={project} className="mb-4" />
        <h3 className="heading-5 mb-4">
          <TextLink variant="card" href={caseStudyPath(project.slug)}>
            {project.title}
          </TextLink>
        </h3>
        <p className="body-sm text-muted mb-6 flex-grow">
          {project.summary}
        </p>
        {project.cardMetric && <MetricCounter metric={project.cardMetric} className="mb-6" />}
        <div className="mt-auto flex items-center text-sm text-muted group-hover:text-accent transition-colors font-mono uppercase tracking-wider">
          <CardCue title={project.title} /> <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </div>
      </div>
    </article>
  );
}

function ProjectGridCard({ project, showA11y }: { project: CaseStudy, showA11y: boolean }) {
  const video = useProjectVideo(project.videoUrl);
  const { navigate } = useRouter();
  // The title link's ::before covers the card, but its hover transform shrinks that overlay, so the card also navigates
  const openCaseStudy = (e: React.MouseEvent) => { if (!e.defaultPrevented) navigate(caseStudyPath(project.slug)); };
  return (
    <article data-place={projectPlace(project.slug)} className="group relative flex flex-col bg-surface border border-line rounded-2xl hover:border-accent transition-colors cursor-pointer" onClick={openCaseStudy}>
      <div className="aspect-video bg-raised border-b border-line relative flex items-center justify-center overflow-hidden rounded-t-2xl" role="img" aria-label={project.ariaLabel || `${project.title} preview`}>
        {project.videoUrl ? (
          <>
            <video 
              ref={video.ref}
              poster={video.poster}
              preload="none"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
              loop 
              muted 
              playsInline
              aria-label={project.ariaLabel}
              aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-grid` : undefined}
              onPlay={video.onPlay}
              onPause={video.onPause}
            >
              <source src={video.sourceUrl('webm')} type="video/webm" />
              <source src={video.sourceUrl('mp4')} type="video/mp4" />
            </video>
            {project.ariaDescription && (
              <p id={`${project.ariaDescribedBy}-grid`} className="sr-only">{project.ariaDescription}</p>
            )}
          </>
        ) : project.imageUrl ? (
          <>
            <OptimizedImage 
              src={project.imageUrl} 
              alt={project.altText || `${project.title} preview`} 
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
              referrerPolicy="no-referrer" 
              aria-label={project.ariaLabel}
              aria-describedby={project.ariaDescribedBy ? `${project.ariaDescribedBy}-grid` : undefined}
              width={800}
              height={450}
              sizes={CARD_IMAGE_SIZES}
            />
            {project.ariaDescription && (
              <p id={`${project.ariaDescribedBy}-grid`} className="sr-only">{project.ariaDescription}</p>
            )}
          </>
        ) : project.cardVisual ? (
          <div className="absolute inset-0 px-8 py-4 flex items-center group-hover:scale-[1.03] transition-transform duration-500">
            {project.cardVisual}
          </div>
        ) : (
          <>
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
            <div className="text-muted font-mono text-sm z-10">[{project.title} Visual]</div>
          </>
        )}
      </div>
      {project.videoUrl && <VideoToggle isPlaying={video.isPlaying} onToggle={video.toggle} className="top-3 right-3" />}
      
      <div className="p-8 flex flex-col flex-grow">
        {project.arc && (
          <p className="label-base text-accent mb-3">{project.arc.name}</p>
        )}
        <div className="text-accent font-mono text-xs mb-2 border border-accent/20 bg-accent/5 inline-block px-2 py-1 self-start">
          {project.metric}
        </div>
        <CaseStudyTimeline project={project} className="mb-3" />
        <h2 className="heading-4 mb-4">
          <TextLink variant="card" href={caseStudyPath(project.slug)}>
            {project.title}
          </TextLink>
        </h2>
        <p className="body-base text-muted mb-6 flex-grow">
          {project.summary}
        </p>
        {project.cardMetric && <MetricCounter metric={project.cardMetric} className="mb-6" />}
        <div className="mt-auto mb-6 flex items-center text-sm text-muted group-hover:text-accent transition-colors font-mono uppercase tracking-wider">
          <CardCue title={project.title} /> <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </div>
        <ul className="flex flex-wrap gap-2 relative z-10" aria-label="Technologies used">
          {project.tags.map((tag: string) => (
            <li key={tag} className="text-xs font-mono border border-line px-2 py-1 text-body bg-canvas">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function ResumeItem({ role, company, period, type, outcome }: { role: string, company: string, period: string, type?: RoleType, outcome?: string }) {
  return (
    <div className="border-l-2 border-line pl-4 relative">
      <div className="absolute w-2 h-2 bg-accent rounded-full -left-[5px] top-1.5"></div>
      <h3 className="text-sm font-bold text-ink">{role}</h3>
      <div className="flex flex-col mt-1 gap-1">
        <span className="text-sm text-muted">{company}</span>{' '}
        <span className="label-base text-muted">{period}</span>{' '}
        {type && <span className="label-base text-body border border-faint rounded-sm px-1.5 py-0.5 self-start">{ROLE_TYPE_LABEL[type]}</span>}{' '}
        {outcome && <p className="text-sm text-body">{outcome}</p>}
      </div>
    </div>
  );
}

function LinkTreeButton({ icon, label, subtext, href, download }: { icon: React.ReactNode, label: string, subtext: string, href: string, download?: boolean | string }) {
  return (
    <a 
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download}
      className="flex items-center p-4 bg-surface border border-line rounded-2xl hover:border-accent hover:bg-accent hover:text-canvas transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      <div className="mr-4 text-accent group-hover:text-canvas transition-colors">
        {icon}
      </div>
      <div className="flex-grow text-left">
        <div className="font-bold">{label}</div>
        <div className="text-xs font-mono text-muted group-hover:text-canvas/70 transition-colors">{subtext}</div>
      </div>
      <ExternalLink size={18} className="opacity-0 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}

// Simple external link icon component since we didn't import it at the top to save space
function ExternalLink({ size, className }: { size: number, className?: string }) {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
      <polyline points="15 3 21 3 21 9"></polyline>
      <line x1="10" y1="14" x2="21" y2="3"></line>
    </svg>
  );
}

export function A11yTooltip({ title, description, position = 'top-right', className = '' }: { title: string, description: string, position?: 'top-right' | 'top-left' | 'top-right-inset' | 'top-left-inset' | 'top-center' | 'bottom' | 'static', className?: string }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const positionClasses = {
    'top-right': 'absolute -top-4 -right-4',
    'top-left': 'absolute -top-4 -left-4',
    'top-right-inset': 'absolute top-4 right-4',
    'top-left-inset': 'absolute top-4 left-4',
    'top-center': 'absolute top-4 left-1/2 -translate-x-1/2',
    'bottom': 'absolute top-full mt-2 left-0',
    'static': 'relative',
  };

  return (
    <div role="status" aria-live="polite" className={`${positionClasses[position]} ${className} hidden lg:block max-w-xs bg-raised border border-accent p-4 shadow-2xl z-40`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="text-accent shrink-0 mt-0.5" size={16} aria-hidden="true" />
          <h4 className="label-lg text-accent">{title}</h4>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsCollapsed(!isCollapsed);
          }}
          className="text-accent hover:text-accent-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm p-0.5"
          aria-label={isCollapsed ? "Expand tooltip" : "Collapse tooltip"}
          aria-expanded={!isCollapsed}
        >
          {isCollapsed ? <Plus size={16} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
        </button>
      </div>
      {!isCollapsed && (
        <p className="body-sm text-body mt-2">
          {description}
        </p>
      )}
    </div>
  );
}

export function A11yExplainerCard() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div role="status" aria-live="polite" className="fixed top-[80px] right-6 hidden lg:block max-w-sm bg-raised border border-accent p-5 shadow-2xl z-40">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <Eye className="text-accent shrink-0 mt-0.5" size={18} aria-hidden="true" />
          <h4 className="label-lg text-accent text-lg">What is A11Y?</h4>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsCollapsed(!isCollapsed);
          }}
          className="text-accent hover:text-accent-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm p-0.5"
          aria-label={isCollapsed ? "Expand A11Y explainer" : "Collapse A11Y explainer"}
          aria-expanded={!isCollapsed}
        >
          {isCollapsed ? <Plus size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
        </button>
      </div>
      
      {!isCollapsed && (
        <>
          <p className="body-sm text-body mb-4 mt-3">
            "A11Y" is a numeronym for Accessibility (A, followed by 11 letters, followed by Y). It represents the practice of making digital experiences usable by everyone, regardless of disability.
          </p>
          <div className="flex flex-col gap-3">
            <div className="border-l-2 border-line pl-3 hover:border-accent transition-colors">
              <h5 className="font-bold text-accent text-sm mb-1">WCAG 2.2 AA</h5>
              <p className="text-xs text-muted">The global standard for web accessibility, ensuring content is perceivable, operable, understandable, and robust.</p>
            </div>
            <div className="border-l-2 border-line pl-3 hover:border-accent transition-colors">
              <h5 className="font-bold text-accent text-sm mb-1">Section 508</h5>
              <p className="text-xs text-muted">US federal law requiring electronic and information technology to be accessible.</p>
            </div>
            <div className="border-l-2 border-line pl-3 hover:border-accent transition-colors">
              <h5 className="font-bold text-accent text-sm mb-1">EN 301 549</h5>
              <p className="text-xs text-muted">The European standard specifying accessibility requirements for ICT products.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
