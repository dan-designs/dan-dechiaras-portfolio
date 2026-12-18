import {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import SequencerApp from './sequencer/SequencerApp';
import {Router} from './router';
import {registerSequencer, type View} from './view';

export {PRERENDER_ROUTES, UNLISTED_ROUTES} from './router';
export {getPageMeta, renderHeadTags, SITE_URL} from './seo';
export {renderLlmsTxt, renderArdManifest, renderWorkStatus} from './agentic';

registerSequencer(SequencerApp);

/** Renders one route to HTML for scripts/prerender.mjs, in either view */
export function render(url: string, view: View = 'classic'): string {
  return renderToString(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation} strict>
          <Router initialPath={url}>
            <App initialView={view} />
          </Router>
        </LazyMotion>
      </MotionConfig>
    </StrictMode>
  );
}
