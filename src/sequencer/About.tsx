import { OptimizedImage } from '../App';
import { AI_WORKFLOW, CAMPSPOT_SCALE, DAN_KNOTS_URL, OUTSIDE, PROFICIENCIES, STORY, TEACHING_STATS, TEACHING_STORY, TIGHT_KNIT_URL } from '../content/about';
import { HERO_PORTRAIT } from '../images';
import { JOB_TITLE } from '../content/home';
import { EXPERIENCE, ROLE_TYPE_LABEL } from '../content/resume';
import { MetricStatusTag } from '../components/Metric';
import { Link, pagePath } from '../router';
import { Wire, XrayNotes } from './shared';
import { padNumber } from './data';

interface Module {
  k: string;
  when: string;
  title: string;
  body: string;
  /** The module the signal is on now */
  hot?: boolean;
  /** Carried over into the bus: an orange cable on desktop */
  carries?: boolean;
}

// Row one is where the signal came in and how it was shaped; row two is where it runs now
const INPUTS: Module[] = [
  { k: 'In 01', when: 'Pre-2010', title: 'Jailbroken iPhones', body: 'SSHing into iPhones to load custom interfaces, games and apps. The first interface he changed was one he wasn\u2019t supposed to.', carries: true },
  { k: 'In 02', when: '2010 \u2013 2013', title: 'Industrial design, JMU', body: 'Studied industrial design and ran the websites for the School of Art, Design and Art History galleries.' },
  { k: 'FX 01', when: '2014 \u2013 2017', title: 'Defense research', body: 'Perceptronics Solutions: trust in automation, and biofeedback for US service members.', carries: true },
  { k: 'FX 02', when: '2017 \u2013 2022', title: 'Studio and startups', body: 'Dan_Designs, Teacup Tech, Bellum, and Practimind Health as founding product designer.' },
];
const OUTPUTS: Module[] = [
  { k: 'Bus', when: '2022 \u2013 Now', title: 'Campspot', body: 'Senior, then Staff Product Designer. Design systems, revenue management, agentic infrastructure.', hot: true },
  { k: 'Send', when: 'Since 2026', title: 'Infolines', body: 'Founder and lead design engineer: an event discovery platform, designed and built solo.' },
  { k: 'Out', when: 'Next', title: 'The next 0-to-1', body: '\u201cA founding or staff-level product design role: take a product from zero to one, then build the systems that let it scale.\u201d' },
];

function ModuleCard({ m }: { m: Module }) {
  return (
    <li className={`seq-module${m.hot ? ' is-hot' : ''}${m.carries ? ' is-carry' : ''}`}>
      <p className="seq-module-meta"><span>{m.k}</span><span>{m.when}</span></p>
      <h2 className="seq-display seq-module-title">{m.title}</h2>
      <p className="seq-module-body">{m.body}</p>
      {m.carries && <p className="seq-module-carry"><span aria-hidden="true">● </span>Carries into the bus</p>}
    </li>
  );
}

/** About: a signal chain, from the first jailbroken phone to the role he wants next */
export function SeqAbout() {
  return (
    <div className="seq-about">
      <XrayNotes notes={[
        { title: 'Reading Order', description: 'The cables are a decorative SVG hidden from screen readers. The modules are an ordered list, so the chain reads in sequence, and what carried over is written on each module.' },
        { title: 'Accessible Imagery', description: 'The operator photo has a full text description; the meters and LEDs around it are decoration and stay silent.' },
      ]} />

      <header className="seq-about-head">
        <div>
          <p className="seq-eyebrow">F2 · About · Signal chain</p>
          <h1 className="seq-display seq-h1" tabIndex={-1}>How the signal got here</h1>
        </div>
        <p className="seq-legend">Each module feeds the next<br />Orange cables: what carried over</p>
      </header>

      <section aria-label="Signal chain" className="seq-chain">
        <Wire>ol · svg aria-hidden</Wire>
        <svg className="seq-cables" viewBox="0 0 1000 450" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d="M875 180 C 875 235, 375 215, 375 270" className="is-lit" />
          <path d="M625 180 C 625 230, 360 225, 360 270" className="is-carry" />
          <path d="M125 180 C 125 235, 345 225, 345 270" className="is-carry" />
        </svg>
        <ol className="seq-chain-row">
          {INPUTS.map(m => <ModuleCard key={m.k} m={m} />)}
        </ol>
        <ol className="seq-chain-row seq-chain-out" start={5}>
          {OUTPUTS.map(m => <ModuleCard key={m.k} m={m} />)}
        </ol>
      </section>

      <div className="seq-about-lower">
        <div className="seq-stack">
        <section aria-labelledby="seq-operator-h" className="seq-panel seq-operator">
          <OptimizedImage
            src={HERO_PORTRAIT.src}
            alt="Dan Dechiara outdoors among large grey boulders, in a black hoodie, a tan and orange cap, and climbing gear with a harness and chalk bag."
            className="seq-operator-img"
            width={180}
            height={225}
            sizes="180px"
            referrerPolicy="no-referrer"
          />
          <div>
            <p className="seq-eyebrow">The operator</p>
            <h2 id="seq-operator-h" className="seq-display seq-operator-name">Dan Dechiara</h2>
            <p>
              Richmond, VA. Big wall climber. Plays psychedelic techno as{' '}
              <a href={DAN_KNOTS_URL} target="_blank" rel="noopener noreferrer">Dan Knots<span className="sr-only"> (opens in a new tab)</span></a>{' '}
              and co-founded{' '}
              <a href={TIGHT_KNIT_URL} target="_blank" rel="noopener noreferrer">Tight Knit<span className="sr-only"> (opens in a new tab)</span></a>.
            </p>
            <p>
              {JOB_TITLE}, 13+ years in. He takes products 0-to-1, then builds the systems, growth levers, and practices that scale them. AI is the engine; the designer is the architect and the quality gate.
            </p>
          </div>
        </section>

        <section aria-labelledby="seq-story-h" data-place="story" className="seq-panel seq-note-panel">
          <h2 id="seq-story-h" className="seq-display seq-note-h">My story</h2>
          <div data-place-flow className="seq-prose">{STORY.map(line => <p key={line}>{line}</p>)}</div>
        </section>

        <section aria-labelledby="seq-about-teach-h" data-place="teaching" className="seq-panel seq-note-panel">
          <h2 id="seq-about-teach-h" className="seq-display seq-note-h">Teaching</h2>
          <dl className="seq-stats">
            {TEACHING_STATS.map(stat => (
              <div key={stat.label}><dt>{stat.label}</dt><dd className="seq-display" data-status={stat.status}>{stat.value} <MetricStatusTag status={stat.status} className="seq-status" /></dd></div>
            ))}
          </dl>
          <div data-place-flow className="seq-prose">{TEACHING_STORY.map(line => <p key={line}>{line}</p>)}</div>
        </section>
        </div>

        <div className="seq-stack">
        <section aria-labelledby="seq-rack-h" data-place="experience" className="seq-panel seq-panel-deep seq-rack">
          <h2 id="seq-rack-h" className="seq-eyebrow">Rack · Every role, newest first</h2>
          <ol>
            {EXPERIENCE.map(job => (
              <li key={`${job.company}-${job.period}`}>
                <span className="seq-rack-role">{job.role}</span>
                <span className="seq-rack-co">{job.company}</span>
                <span className="seq-rack-when">{job.period}</span>
                {job.type && <span className="seq-status">{ROLE_TYPE_LABEL[job.type]}</span>}
                {job.outcome && <span className="seq-rack-outcome">{job.outcome}</span>}
              </li>
            ))}
          </ol>
          <h3 id="seq-scale-h" className="seq-eyebrow">Campspot, for scale</h3>
          <ul aria-labelledby="seq-scale-h" className="seq-bullets seq-scale">{CAMPSPOT_SCALE.map(line => <li key={line}>{line}</li>)}</ul>
          <Link href={pagePath('resume')} className="seq-btn seq-btn-outline">Full resume ▸</Link>
        </section>

        <section aria-labelledby="seq-workflow-h" data-place="ai-workflow" className="seq-panel seq-note-panel">
          <h2 id="seq-workflow-h" className="seq-display seq-note-h">AI Workflow</h2>
          <div className="seq-prose"><p>{AI_WORKFLOW.intro}</p></div>
          <h3 id="seq-agents-h" className="seq-eyebrow">The agents, in handoff order</h3>
          <ol aria-labelledby="seq-agents-h" className="seq-tags">
            {AI_WORKFLOW.agents.map((role, i) => <li key={role}>{padNumber(i + 1)} {role}</li>)}
          </ol>
          <h3 id="seq-mcp-h" className="seq-eyebrow">Connected through MCP</h3>
          <ul aria-labelledby="seq-mcp-h" className="seq-tags">{AI_WORKFLOW.connections.map(tool => <li key={tool}>{tool}</li>)}</ul>
          <ul className="seq-tiers">
            {AI_WORKFLOW.tiers.map(tier => (
              <li key={tier.label}><p className="seq-eyebrow">{tier.label}</p><p className="seq-display seq-principle-h">{tier.name}</p><p>{tier.detail}</p></li>
            ))}
          </ul>
          <div className="seq-prose"><p>{AI_WORKFLOW.tiersNote}</p><p>{AI_WORKFLOW.prototyping}</p></div>
          <h3 id="seq-stack-h" className="seq-eyebrow">Stack</h3>
          <ul aria-labelledby="seq-stack-h" className="seq-tags">{AI_WORKFLOW.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
          <div className="seq-prose"><p><strong>{AI_WORKFLOW.closing}</strong></p></div>
        </section>

        <section aria-labelledby="seq-outside-h" data-place="outside" className="seq-panel seq-note-panel">
          <h2 id="seq-outside-h" className="seq-display seq-note-h">Outside of Work</h2>
          <div className="seq-prose"><p>{OUTSIDE.intro}</p></div>
          <h3 id="seq-built-h" className="seq-eyebrow">What I've built there</h3>
          <ul aria-labelledby="seq-built-h" className="seq-bullets">
            {OUTSIDE.built.map(item => (
              <li key={item.text}>
                {item.link && <a href={item.link.href} target="_blank" rel="noopener noreferrer">{item.link.label}<span className="sr-only"> (opens in a new tab)</span></a>}{item.text}
              </li>
            ))}
          </ul>
          <h3 id="seq-rig-h" className="seq-eyebrow">Rig</h3>
          <ul aria-labelledby="seq-rig-h" className="seq-tags">{OUTSIDE.rig.map(gear => <li key={gear}>{gear}</li>)}</ul>
        </section>
        </div>
      </div>

      <section aria-labelledby="seq-prof-h" data-place="proficiencies" className="seq-panel seq-note-panel">
        <h2 id="seq-prof-h" className="seq-display seq-note-h">Proficiencies</h2>
        <div className="seq-skills">
          {PROFICIENCIES.map(group => (
            <div key={group.title}>
              <h3 className="seq-display seq-skills-h">{group.title}</h3>
              <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
