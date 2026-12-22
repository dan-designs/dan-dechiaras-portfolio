import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import {Router} from './router';
import {applyMode, initialMode, loadLab, type Mode} from './mode';
import '@fontsource-variable/space-grotesk';
import './index.css';

const app = (mode: Mode) => (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <Router>
          <App initialMode={mode} />
        </Router>
      </LazyMotion>
    </MotionConfig>
  </StrictMode>
);

const root = document.getElementById('root')!;
const reveal = () => document.documentElement.classList.remove('lab-pending');

// Production pages are prerendered to static HTML in Classic
// (scripts/prerender.mjs), so React attaches to the existing markup. The dev
// server serves an empty root.
function startClassic() {
  applyMode('classic');
  if (root.hasChildNodes()) hydrateRoot(root, app('classic'));
  else createRoot(root).render(app('classic'));
  reveal();
}

// The Lab renders in the browser only, in place of the prerendered page
function startLab() {
  applyMode('lab');
  root.replaceChildren();
  createRoot(root).render(app('lab'));
  reveal();
}

// If the Lab can't load (offline, or a deploy replaced its files), show Classic; the saved choice stands for next time
if (initialMode() === 'lab') loadLab().then(startLab, startClassic);
else startClassic();
