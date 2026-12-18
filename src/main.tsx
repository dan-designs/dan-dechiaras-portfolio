import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import {Router} from './router';
import {initialView, loadSequencer} from './view';
import '@fontsource-variable/space-grotesk';
import './index.css';

const view = initialView();

const app = (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <Router>
          <App initialView={view} />
        </Router>
      </LazyMotion>
    </MotionConfig>
  </StrictMode>
);

const root = document.getElementById('root')!;

// Production pages are prerendered to static HTML (scripts/prerender.mjs), so
// React attaches to the existing markup. The dev server serves an empty root.
// A Sequencer page was swapped in from its <template> before first paint; it
// hydrates once the Sequencer chunk has loaded. If the markup in the root is
// not the view the visitor chose (no template, as in dev), render it fresh.
function start() {
  const markupView = root.dataset.view || (root.hasChildNodes() ? 'classic' : '');
  if (markupView === view) {
    hydrateRoot(root, app);
    return;
  }
  root.replaceChildren();
  createRoot(root).render(app);
  // Rendered here rather than swapped in (the dev server, or a page without a template): show it now
  document.documentElement.classList.remove('seq-pending');
}

if (view === 'sequencer') loadSequencer().then(start);
else start();
