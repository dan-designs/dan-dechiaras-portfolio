import {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {MotionConfig} from 'motion/react';
import App from './App.tsx';
import {Router} from './router';

export {PRERENDER_ROUTES} from './router';
export {getPageMeta, renderHeadTags, SITE_URL} from './seo';

/** Renders one route to HTML for scripts/prerender.mjs */
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <Router initialPath={url}>
          <App />
        </Router>
      </MotionConfig>
    </StrictMode>
  );
}
