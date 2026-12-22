import {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {LazyMotion, MotionConfig, domAnimation} from 'motion/react';
import App from './App.tsx';
import SequencerApp from './sequencer/SequencerApp';
import {Router} from './router';
import {registerLab, type Mode} from './mode';

export {PRERENDER_ROUTES, UNLISTED_ROUTES} from './router';
export {getPageMeta, renderHeadTags, SITE_URL} from './seo';
import {renderLlmsTxt as renderSiteLlmsTxt} from './agentic';
import {renderPatternsLlms} from './sequencer/patterns/llms';
export {renderArdManifest, renderWorkStatus} from './agentic';
export {placesFor} from './places';
export {DEFAULT_VARIANT} from './lab/variants';

/** llms.txt: the site guide, then each case study told as a pattern, in plain-list form */
export function renderLlmsTxt(): string {
  return `${renderSiteLlmsTxt()}\n${renderPatternsLlms()}`;
}

registerLab(SequencerApp);

/** Renders one route to HTML for scripts/prerender.mjs, in either mode */
export function render(url: string, mode: Mode = 'classic'): string {
  return renderToString(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation} strict>
          <Router initialPath={url}>
            <App initialMode={mode} />
          </Router>
        </LazyMotion>
      </MotionConfig>
    </StrictMode>
  );
}
