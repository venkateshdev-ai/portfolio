// Scrolling through the stops, the Next button, and the panels that open for detail.
const PAGE = { at: 0, pos: 0, inside: false };
{
const $ = s => document.querySelector(s), stops = [...document.querySelectorAll('section:not(#contact)')], contact = $('#contact'), prev = $('#prev'), next = $('#next');
const smooth = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
document.body.classList.add('on');

const NAV = { experience: 1, work: 2, aid: 2, finance: 2, projects: 3, meetpilot: 3, contact: 4 };
function read() {
  const h = stops[0].offsetHeight || innerHeight;
  PAGE.pos = Math.max(0, Math.min(stops.length - 1, scrollY / h));
  PAGE.covered = contact.getBoundingClientRect().top <= 0;
  const end = contact.getBoundingClientRect().top < innerHeight * .5;
  document.body.classList.toggle('end', end);
  PAGE.at = Math.round(PAGE.pos);
  stops.forEach((s, i) => s.classList.toggle('now', i === PAGE.at && !end));
  prev.hidden = !PAGE.at;
  const here = NAV[end ? 'contact' : stops[PAGE.at].id];
  document.querySelectorAll('header nav a').forEach((a, i) => i + 1 === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
const go = i => (i >= stops.length ? contact : stops[Math.max(0, i)]).scrollIntoView({ behavior: smooth });
addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
next.addEventListener('click', () => go(PAGE.at + 1)); prev.addEventListener('click', () => go(PAGE.at - 1));
addEventListener('keydown', e => {
  if (PAGE.inside || e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); go((document.body.classList.contains('end') ? stops.length : PAGE.at) + d);
});

// panels
const flag = v => { PAGE.inside = v; document.body.classList.toggle('inside', v); document.documentElement.style.overflow = v ? 'hidden' : ''; };
PAGE.open = id => { const d = document.getElementById(id); if (d && !d.open) { d.showModal(); d.scrollTop = 0; flag(true); } };
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => PAGE.open(b.dataset.open)));
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('close', () => flag(false));
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('.shut')) return d.close();                   // a click on the world around the panel also closes it
    const b = e.target.closest('.pick button'); if (!b) return;
    d.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    d.querySelector('.say').textContent = b.dataset.say;
  });
});
}
