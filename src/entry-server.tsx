import {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import {Router} from './router';

export {PRERENDER_ROUTES, UNLISTED_ROUTES} from './router';
export {getPageMeta, renderHeadTags, SITE_URL} from './seo';
export {renderLlmsTxt, renderArdManifest, renderWorkStatus} from './agentic';

/** Renders one route to HTML for scripts/prerender.mjs */
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation} strict>
          <Router initialPath={url}>
            <App />
          </Router>
        </LazyMotion>
      </MotionConfig>
    </StrictMode>
  );
}
