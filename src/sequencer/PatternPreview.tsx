import type { CSSProperties } from 'react';
import { OptimizedImage } from '../App';
import type { CaseStudy } from '../content/types';
import { LANE_ORDER, STEPS, patternBySlug } from './patterns';

// Geometry, in SVG units: sixteen steps in four sections, three lanes
const STEP = 10;
const SECTION_GAP = 5;
const LANE = 12;
const WIDTH = STEPS * STEP + 3 * SECTION_GAP - 2;
const HEIGHT = LANE_ORDER.length * LANE - 2;
const stepX = (step: number) => (step - 1) * STEP + Math.floor((step - 1) / 4) * SECTION_GAP;

/** Pictures render at most this wide in the bank */
const THUMB_SIZES = '(min-width: 1024px) 280px, 45vw';

/** A still frame for the projects whose media is a video */
const videoStill = (url: string) => {
  const [base, path] = url.split('/upload/');
  return `${base}/upload/so_0,f_auto,q_auto,c_limit,w_640/${path.replace(/\.\w+$/, '.jpg')}`;
};

/**
 * A project's glyph in the bank: its own pattern, drawn from the same beats as
 * its case study. Projects with no pattern yet show their picture, and a
 * project with neither shows the grid unlit. It repeats what the title and
 * summary beside it say, so it stays hidden from screen readers.
 */
export function PatternPreview({ study }: { study: CaseStudy }) {
  const pattern = patternBySlug(study.slug);
  if (!pattern) {
    const image = study.imageUrl ?? (study.videoUrl && videoStill(study.videoUrl));
    if (image) {
      return (
        <span className="seq-preview seq-preview-img" aria-hidden="true">
          {study.imageUrl
            ? <OptimizedImage src={image} alt="" width={560} height={120} sizes={THUMB_SIZES} referrerPolicy="no-referrer" />
            : <img src={image} alt="" width={560} height={120} loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
        </span>
      );
    }
  }
  return (
    <span className="seq-preview" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} focusable="false">
        {LANE_ORDER.map((lane, row) => Array.from({ length: STEPS }, (_, i) => {
          const lit = pattern?.trigs.some(t => t.lane === lane && t.step === i + 1);
          return <rect key={`${lane}-${i}`} x={stepX(i + 1)} y={row * LANE} width={STEP - 2} height={LANE - 2} className={lit ? 'is-lit' : undefined} style={{ '--col': i } as CSSProperties} />;
        }))}
      </svg>
    </span>
  );
}
