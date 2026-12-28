import { DISPLAY_NAME } from './name';

/**
 * The off switch. VITE_AIDAN is "on" or "off"; without it, Aidan is on for the dev
 * server and Vercel previews and off in production (vite.config.ts). Off removes the
 * ways in and the route, and api/chat.ts, which reads the same variable, stops
 * answering as Aidan. Changing it takes a redeploy, not a code change.
 */
export const AIDAN_ENABLED = import.meta.env.VITE_AIDAN === 'on';

export const AIDAN_PATH = '/aidan';
export const AIDAN_ENTRY = `Talk to ${DISPLAY_NAME}`;
export const AIDAN_TAGLINE = 'AI version of Dan';
