import type { CaseStudy } from '../types';

// Accuracy: no outcome figures from studies that predate Dan's tenure (the 2013 San Diego
// Police Department study is one). The efficacy line below names who was studied, never results.
const SRTS_SITE = 'https://www.trainresilience.com/';

const EXTERNAL_LINK = 'text-accent underline underline-offset-2 hover:text-accent-dark rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

const caseStudy: CaseStudy = {
  id: 9,
  slug: "reading-your-own-nervous-system",
  title: "Reading Your Own Nervous System",
  metric: "Hardware + Software · Health · Defense",
  timeframe: "2014 – 2017",
  status: "Shipped, still sold today",
  statusShort: "Shipped",
  tags: ["Biofeedback", "HRV", "iPad", "Industrial Design", "Hardware Integration"],
  summary: "An iPad biofeedback trainer built around the fact that watching your own nervous system changes it.",
  categories: ["legible"],
  problem: "SRTS, an iPad biofeedback trainer for US Army, Navy, and Air Force personnel, designed end to end around the fact that watching your own nervous system changes it. Still sold today.",
  cardMetric: { value: "11 years", label: "Still sold today, through the App Store", status: "measured" },
  imageUrl: "/images/work/reading-your-own-nervous-system.webp",
  altText: "A service member in uniform holding the SRTS iPad application, with the ear sensor clipped and its cable visible, on the cover of The Wire, March 2015.",
  figmaLink: SRTS_SITE,
  metrics: [
    { value: "3", label: "Service branches", status: "measured", detail: "Built for the US Army, US Navy, and US Air Force." },
    { value: "1 to 3 weeks", label: "To a reliable baseline", status: "measured", detail: "Set as the expectation up front, because early readings are distorted by watching them." }, // TODO(dan): confirm status (an expectation set for users, not a result)
    { value: "11 years", label: "Still sold today", status: "measured", detail: "SRTS is sold through the App Store." },
  ],
  content: [
    {
      title: "1. The problem",
      body: (
        <div className="space-y-4 text-body">
          <p className="label-base text-muted">Perceptronics Solutions · 2014 to 2017</p>
          <p className="label-base text-muted">Client: US Army, US Navy, US Air Force</p>
          <p className="text-ink">
            An ear sensor reads your pulse. Software computes a heart rate variability coherence score. You see it moving in real time. Now stay calm.
          </p>
          <p>
            SRTS trains stress resilience for people whose job is performing under pressure: Army, Navy, and Air Force personnel, and law enforcement. The method is sound and the physiology is well understood. The design problem is the loop between them, because measuring your own nervous system makes you anxious about measuring your own nervous system, and anxiety is exactly what moves the number you are watching.
          </p>
          <p>
            There is no interface trick that removes that. I looked.
          </p>
        </div>
      )
    },
    {
      title: "2. The constraint that defined the design",
      body: (
        <div className="md:grid md:grid-cols-5 md:gap-8 md:items-center">
          <div className="space-y-4 text-body md:col-span-3">
            <p>
              The ear sensor detects pulse, measures heart rate, and feeds HeartMath algorithms that compute a numerical HRV coherence score. It is good at trend. It is not an instrument of precision, and it was never meant to be.
            </p>
            <p>
              That set the terms for everything above it. A sensor that reports trend cannot support an interface that implies precision. Show someone a number to two decimal places and you have told them the device knows something it does not. So the system was built to be honest about its own resolution: direction over value, movement over measurement, patterns across sessions rather than readings within one.
            </p>
            <p>
              Designing to the real limits of the instrument, rather than to the limits you wish it had, is the same discipline as calibrating how far an operator should trust an automated recommendation. I was doing both in the same building, with some of the same people.
            </p>
          </div>
          <img
            src="/images/work/srts-ipad.webp"
            alt="The SRTS home screen on an iPad, divided into four sections: Know How, Techniques, Games, and Review."
            width={1000}
            height={815}
            loading="lazy"
            decoding="async"
            className="w-full h-auto mt-8 md:mt-0 md:col-span-2"
          />
        </div>
      )
    },
    {
      title: "3. What I did",
      body: (
        <div className="space-y-4 text-body">
          <p>
            I designed the entire application end to end: education, biofeedback, the HRV-controlled training games, and progress review. The games were the mechanism. Make the physiological target something a person plays toward rather than monitors, and the self-observation problem gets quieter, because attention moves to the game and the regulation follows.
          </p>
        </div>
      )
    },
    {
      title: "4. Telling the truth instead of hiding the problem",
      body: (
        <div className="space-y-4 text-body">
          <p>
            SRTS is used across repeated sessions, which meant I did not have to solve the observation effect in a single screen. I set the expectation instead: a reliable baseline takes one to three weeks, precisely because early readings are distorted by watching them. Naming the distortion up front did what a cleverer visualization could not. People stopped reading week one as failure.
          </p>
          <p>
            The change I am most confident in is less glamorous. I rewrote the breathing guidance to be considerably more articulate about pace and depth. The exercises only work if people are actually breathing at the right rate, and the original guidance assumed more than it should have. Every downstream measurement depends on that one instruction landing.
          </p>
        </div>
      )
    },
    {
      title: "5. Hardware in the loop",
      body: (
        <div className="space-y-4 text-body">
          <p>
            My degree is in industrial and product design, which teaches that how a thing is made and how it works are the same problem. This is the project where that stopped being a philosophy. A sensor on someone's ear, a signal that degrades if they move wrong, a score that only means something if the physical setup is right. The interface could not be designed independently of the thing clipped to a person's body.
          </p>
        </div>
      )
    },
    {
      title: "6. Still shipping",
      body: (
        <div className="space-y-4 text-body">
          <p>
            Built for the US Army, Navy, and Air Force. Efficacy studies have been run with personnel across all three branches and in law enforcement. SRTS is sold today, eleven years later, through the App Store.
          </p>
        </div>
      )
    },
    {
      title: "Further reading",
      body: (
        <ul className="space-y-2 text-body">
          <li><a href={SRTS_SITE} target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK}>Stress Resilience Training System{NEW_TAB}</a>, trainresilience.com</li>
        </ul>
      )
    }
  ]
};

export default caseStudy;
