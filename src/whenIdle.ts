/** Runs once the page has loaded and has nothing better to do. Returns a cancel */
export function whenIdle(run: () => void) {
  let idle = 0;
  const wait = () => {
    // Safari has no requestIdleCallback
    idle = 'requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 600) as unknown as number;
  };
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait, { once: true });
  return () => {
    window.removeEventListener('load', wait);
    if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle);
    else clearTimeout(idle);
  };
}
