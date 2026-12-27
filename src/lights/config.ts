// Christmas lights on the Classic landing view: one string under the header, one
// around the photo. LIGHTS_ENABLED is the master switch: false removes the lights,
// their settings and controls, their download, and the room the hero makes for them.
export const LIGHTS_ENABLED = true;

/** What the controller on a real string offers, in the order the arrows step through */
export const PATTERNS = [
  { id: 'steady', name: 'Steady' },
  { id: 'glow', name: 'Slow glow' },
  { id: 'waves', name: 'Waves' },
  { id: 'chase', name: 'Chase' },
  { id: 'twinkle', name: 'Twinkle' },
] as const;
export type Pattern = (typeof PATTERNS)[number]['id'];
export type LightColor = 'colored' | 'warm';

/** Dan's pick. It moves on its own, so the arrows under the photo, one of which goes straight to Steady,
 *  and the switch in Settings are what let a visitor stop it (WCAG 2.2.2). With reduced motion the lights hold still */
export const DEFAULT_PATTERN: Pattern = 'twinkle';
export const DEFAULT_COLOR: LightColor = 'colored';

// ---------- Look ----------
/** Glass colors: the hot center, the glass, and its darker edge */
export const GLASS: Record<LightColor, { core: string; glass: string; edge: string }[]> = {
  // The classic C9 order
  colored: [
    { core: '#ffd9cf', glass: '#ff2e1f', edge: '#a80f0a' },
    { core: '#d8ffd9', glass: '#1fc24a', edge: '#0a6b27' },
    { core: '#fff0cc', glass: '#ff9417', edge: '#b55400' },
    { core: '#d5e6ff', glass: '#2b6bff', edge: '#1233a6' },
    { core: '#fffbe0', glass: '#ffd52e', edge: '#b88a00' },
  ],
  warm: [{ core: '#fffaf0', glass: '#ffc877', edge: '#c9822e' }],
};
export const WIRE = '#2f6b42';
export const SOCKET = '#1f4a2d';
export const SOCKET_LIGHT = '#3f8757';

/** Bulb size, 1 being 27px long */
export const BULB_DESKTOP = 0.84;
export const BULB_MOBILE = 0.62;
/** Distance between bulbs at size 1 (px) */
export const SPACING = 44;
/** How far the header's string droops between clips at size 1, and how far apart the clips are (px) */
export const DROOP = 16;
export const CLIP_SPACING = 210;
