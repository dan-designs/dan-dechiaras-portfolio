import type { CaseStudy } from '../types';

// External sources. The VizSec paper is by de Visser, Dorfman, Cohen, Srivastava, Eck, and Hassell;
// this case study claims the UI design, not authorship or the trust-cue research.
const VIZSEC_ABSTRACT = 'https://vizsec.org/files/2015/deVisser-abstract.pdf';
const SRTS_PAGE = 'https://www.percsolutions.com/srts';
const TRUMAN_ARCHIVE = 'https://humanfactors.gmu.edu/archives/defunct-labs/truman';

const EXTERNAL_LINK = 'text-accent underline underline-offset-2 hover:text-accent-dark rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

const caseStudy: CaseStudy = {
  id: 8,
  slug: "calibrated-trust",
  title: "Calibrated Trust",
  metric: "Decision Support · Trust in Automation · Defense Research",
  timeframe: "2014 – 2017",
  status: "Still in service",
  statusShort: "Shipped",
  tags: ["Data Visualization", "Human Factors", "Section 508", "AFRL", "Trust Calibration"],
  problem: "Interfaces that move an operator's trust in automated cyber-defense recommendations toward what the system deserves, for the Air Force Research Laboratory, plus a stress resilience product still in service 11 years on.",
  cardMetric: { value: 3, label: "Trust-calibration visualizations, presented at IEEE VizSec 2015" },
  imageUrl: "/images/work/calibrated-trust.webp",
  altText: "The CyberViz experiment workstation. On the left, a defensive strategy panel lists Cleansing, Network Maneuver, Remediation, and Firewall, each with duration and interval settings, above simulation settings and a Run Simulation button. On the right, a 3D network view shows routers as blue cubes linked to pink cylinders representing IP addresses, each labeled with its address.",
  metrics: [
    { value: "3", label: "Visualizations designed", description: "The DICON, Vulnerability Rings, and Flexible 3D Network Displays." },
    { value: "2015", label: "IEEE VizSec", description: "The work was presented at the IEEE Symposium on Visualization for Cyber Security." },
    { value: "11 years", label: "Still in service", description: "SRTS is still sold today as a commercial product." },
  ],
  content: [
    {
      title: "1. The problem",
      body: (
        <div className="space-y-4 text-body">
          <p className="label-base text-muted">Perceptronics Solutions · 2014 to 2017 · Air Force Research Laboratory</p>
          <p className="text-ink">
            In 2016 this was a research problem. It is now most of the industry.
          </p>
          <p>
            An automated cyber-defense system produces a threat projection and a recommended response. Both are imperfect. The operator has seconds, and two ways to be wrong: trusting a bad recommendation, or ignoring a good one.
          </p>
          <p>
            The research goal was not to make the system look confident. It was bidirectional: measure the operator's trust in real time and move it in whichever direction they were miscalibrated. Push the over-truster down. Pull the under-truster up. The program was the Adaptive Trustworthiness Calibration Interface, funded by the Air Force Research Laboratory and built with Raytheon Space and Airborne Systems.
          </p>
        </div>
      )
    },
    {
      title: "2. What I did",
      body: (
        <div className="space-y-4 text-body">
          <p>
            I owned the UI for all three visualizations the project produced: the DICON, Vulnerability Rings, and Flexible 3D Network Displays. The work was presented at the IEEE Symposium on Visualization for Cyber Security in 2015 (<a href={VIZSEC_ABSTRACT} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>read the abstract{NEW_TAB}</a>).
          </p>
          <p>
            The real job was translation. The human factors researchers and UX researchers knew what the data meant and had strong instincts about what would be legible. Those instincts were calibrated to people who had spent years with the underlying model. My job was to find out what was actually readable to an operator under time pressure, and to simplify toward that without losing the uncertainty information the whole system existed to communicate. That was a collaboration, not a handoff, and the direction of travel ran both ways.
          </p>
        </div>
      )
    },
    {
      title: "3. Three decisions",
      body: (
        <div className="space-y-4 text-body">
          <p>
            <strong className="text-ink">Both views, not one.</strong> We treated it like 3D modeling software, where you either get four orthographic viewports or a single perspective view. We built both. The 3D view carried the overview and was the more engaging entry point as the technology became approachable. The four viewports carried detail, nuance, and tracking. Neither alone did the job.
          </p>
          <p>
            <strong className="text-ink">Hierarchy from glance frequency, not from importance.</strong> We tested with real operators and resized elements based on what they told us they looked at most often, which was not the same as what the model considered most significant. The display reorganized around attention, not around data structure.
          </p>
          <p>
            <strong className="text-ink">Configurable, with a floor.</strong> Operators got micro-configuration, closer to filters on a list than to a settings panel, so they could tune the display to their own workflow. Certain elements stayed mandatory and could not be turned off. Personalization improves efficiency; it should not let an operator quietly remove the thing that would have told them not to trust the machine.
          </p>
        </div>
      )
    },
    {
      title: "4. SRTS",
      body: (
        <div className="space-y-4 text-body">
          <p>
            Separately, I designed the <a href={SRTS_PAGE} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>Stress Resilience Training System{NEW_TAB}</a> end to end: an iPad application using heart rate variability biofeedback to train stress resilience in military, law enforcement, and first responder personnel. The concept and the hardware decisions predated me. Everything the user touches did not.
          </p>
          <p>
            The central tension is that measuring your own nervous system makes you anxious about measuring your own nervous system. There is no interface trick that removes that. What worked was telling the truth about it: SRTS is used across repeated sessions, so we set the expectation up front that a reliable baseline takes one to three weeks precisely because of that early observation effect. The honest explanation did what a clever visualization could not.
          </p>
          <p>
            The change I am most confident in: considerably more articulate breathing guidance, because the exercises only work if people are actually breathing at the right rate, and the original guidance assumed more than it should have.
          </p>
          <p>
            SRTS is still sold today, eleven years on, as a commercial product.
          </p>
        </div>
      )
    },
    {
      title: "5. The brand",
      body: (
        <div className="space-y-4 text-body">
          <p>
            I also ran the end-to-end modernization of the Perceptronics corporate identity and website. The core colors survived; everything else was rebuilt, and the system extended back across the previously shipped product line. It still stands, and the products shipped since have been built on it.
          </p>
        </div>
      )
    },
    {
      title: "6. The through-line",
      body: (
        <div className="space-y-4 text-body">
          <p>
            When should a system assert. When should it show uncertainty. What does it state versus what does it suggest. How do you let someone configure a display without letting them hide the thing that protects them.
          </p>
          <p>
            I have been answering versions of those questions ever since, for campground operators deciding whether to accept an automated price, and for product teams deciding whether to accept what an agent wrote.
          </p>
        </div>
      )
    },
    {
      title: "Further reading",
      body: (
        <ul className="space-y-2 text-body">
          <li><a href={VIZSEC_ABSTRACT} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>IEEE VizSec 2015 abstract{NEW_TAB}</a>, by de Visser, Dorfman, Cohen, Srivastava, Eck, and Hassell</li>
          <li><a href={SRTS_PAGE} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>SRTS product page{NEW_TAB}</a>, Perceptronics Solutions</li>
          <li><a href={TRUMAN_ARCHIVE} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>TRUMAN lab archive{NEW_TAB}</a>, George Mason University</li>
        </ul>
      )
    }
  ]
};

export default caseStudy;
