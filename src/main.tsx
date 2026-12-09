import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import {Router} from './router';
import '@fontsource-variable/space-grotesk';
import './index.css';

const app = (
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <Router>
          <App />
        </Router>
      </LazyMotion>
    </MotionConfig>
  </StrictMode>
);

const root = document.getElementById('root')!;

// Production pages are prerendered to static HTML (scripts/prerender.mjs), so
// React attaches to the existing markup. The dev server serves an empty root.
if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
