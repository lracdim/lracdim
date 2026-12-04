import './config.js'; // must be first: defines the runtime config before any other module evaluates
import { initDiagnosticModal } from './modal.js';
import { initStartModal } from './start-modal.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('[data-nav-toggle]');
const drawer = document.querySelector('[data-drawer]');
if (toggle && drawer) {
  drawer.inert = true;
  const setOpen = (open) => {
    drawer.inert = !open;
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('[data-nav-toggle-label]').textContent = open ? 'Close' : 'Menu';
    if (!open) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const items = [toggle, ...drawer.querySelectorAll('a,button')];
      const index = items.indexOf(document.activeElement);
      if (e.shiftKey && index === 0) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && index === items.length - 1) { e.preventDefault(); toggle.focus(); }
    }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', e => {
    if(e.matches && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
}

// Content stays visible without scripts. Animate only elements that scroll
// into view later: the observer's first callback reports what is already on
// screen at load, and those are left as painted. Replaying them from 30 %
// opacity re-painted the hero after first paint, which delays (and on slow
// devices loses) the Largest Contentful Paint.
let initialPass = true;
const entering = new IntersectionObserver(entries => {
  const animate = !initialPass && !reduced.matches;
  initialPass = false;
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    if (animate) entry.target.classList.add('is-entering');
    entering.unobserve(entry.target);
  });
}, { threshold: .08 });
document.querySelectorAll('[data-enter]').forEach(el => entering.observe(el));
// Preserve visibility of legacy service and process elements.
document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));

const steps = [...document.querySelectorAll('[data-pipeline]')];
let current = 0;
const descriptions = [
  'The Researcher stage gathers context for the article and passes it to the writing stage.',
  'The Writer stage turns the research into an article draft for the next stage of the pipeline.',
  'The SEO Generator prepares search-oriented content before the article reaches WordPress.',
  'The WordPress publisher receives the prepared content. The connected workflow brings these four stages together.'
];
let timer;
const play = document.querySelector('[data-play-pipeline]');
const selectStep = index => {
  current = index;
  steps.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
  document.querySelector('[data-pipeline-description]').textContent = descriptions[index];
};
const stop = () => { clearInterval(timer); timer = null; if(play) play.textContent = 'Play walkthrough ↗'; };

// Auto-cycle: the active card advances every 10 s while the section is on
// screen and the tab is visible. A click restarts the countdown; the
// walkthrough and reduced motion suspend it. The active card carries a
// progress line (CSS) that runs for the same 10 s.
const CYCLE_MS = 10000;
const section = document.getElementById('automation');
let cycle = null, cycleVisible = false;
const restartProgress = () => {
  if (!section) return;
  section.classList.remove('is-cycling');
  // Two frames later the removal has been rendered, so re-adding restarts the
  // progress line without forcing a synchronous layout (offsetWidth did).
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (cycle) section.classList.add('is-cycling');
  }));
};
const stopCycle = () => { clearInterval(cycle); cycle = null; section?.classList.remove('is-cycling'); };
const startCycle = () => {
  if (cycle || !steps.length || reduced.matches || !cycleVisible || document.hidden || timer) return;
  cycle = setInterval(() => { current = (current + 1) % steps.length; selectStep(current); restartProgress(); }, CYCLE_MS);
  restartProgress();
};
const bumpCycle = () => { stopCycle(); startCycle(); };
if (section) {
  new IntersectionObserver(entries => {
    cycleVisible = entries[0].isIntersecting;
    if (cycleVisible) startCycle(); else stopCycle();
  }, { threshold: .25 }).observe(section);
}
steps.forEach((button,index) => button.addEventListener('click', () => {stop(); current = index; selectStep(index); bumpCycle();}));
play?.addEventListener('click', () => {
  if(timer) {stop(); startCycle(); return;}
  stopCycle();
  let index=0; selectStep(index); play.textContent='Stop walkthrough';
  timer=setInterval(() => {if(++index === steps.length){stop();startCycle();return;} selectStep(index);},2400);
});
document.addEventListener('visibilitychange', () => {if(document.hidden) {stop(); stopCycle();} else startCycle();});
reduced.addEventListener('change', () => {stop(); stopCycle(); startCycle();});
document.querySelectorAll('[data-print]').forEach(button => {button.hidden=false;button.addEventListener('click',()=>window.print());});
initDiagnosticModal();
initStartModal();
window.addEventListener('pagehide',()=>{stop();stopCycle();entering.disconnect();},{once:true});

// Dimension modules load only on their pages.
if (document.querySelector('[data-vector]')) import('./vector.js').then((m) => m.initVector());
if (document.querySelector('[data-vector-badge]')) import('./vector.js').then((m) => m.initVectorBadge());
if (document.querySelector('[data-vector-fullreport]')) import('./vector.js').then((m) => m.initVectorReport());
if (document.querySelector('[data-vector-unsubscribe]')) import('./vector.js').then((m) => m.initVectorUnsubscribe());
if (document.querySelector('[data-forge]')) import('./forge.js').then((m) => m.initForge());
if (document.querySelector('[data-signal]')) import('./signal.js').then((m) => m.initSignal());
if (document.querySelector('[data-diagnose]')) import('./diagnose.js').then((m) => m.initDiagnose());
