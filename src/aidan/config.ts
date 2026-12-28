import { DISPLAY_NAME } from './name';

/**
 * The off switch. Aidan is on unless VITE_AIDAN is set to "off" (vite.config.ts).
 * Off removes the ways in and the route, and api/chat.ts, which reads the same
 * variable, stops answering as Aidan. It takes a redeploy, not a code change.
 */
export const AIDAN_ENABLED = import.meta.env.VITE_AIDAN === 'on';

export const AIDAN_PATH = '/aidan';
export const AIDAN_ENTRY = `Talk to ${DISPLAY_NAME}`;
export const AIDAN_TAGLINE = 'AI version of Dan';
