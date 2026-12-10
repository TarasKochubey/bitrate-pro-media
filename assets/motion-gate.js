// Bitrate Pro home page: turns scroll motion on (template part "motion-gate").
// Runs in <head> before the page is drawn: sets data-8b-live only with scroll-driven animation support and motion allowed.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && CSS.supports('animation-timeline: view()')) document.documentElement.setAttribute('data-8b-live', '');
