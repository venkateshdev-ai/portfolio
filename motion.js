// Motion for the page itself: things rise into place when first seen, and the page takes a hint of each section's colour.
{
const TINT = { top: '#19c3e6', sense: '#7a5cff', experience: '#ff2e88', work: '#4d6bff', aid: '#ff2e88', finance: '#e8b020', mba: '#7a5cff', projects: '#20c98a', meetpilot: '#7a5cff', contact: '#19c3e6' };
const colour = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) document.documentElement.style.setProperty('--tint', TINT[e.target.id]); }), { rootMargin: '-55% 0px -44%' });
document.querySelectorAll('section').forEach(el => colour.observe(el));

if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const rise = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach(({ target: el }, i) => {
    el.style.setProperty('--d', i * 70 + 'ms'); el.classList.replace('wait', 'rise'); rise.unobserve(el);
  }), { rootMargin: '0px 0px -6%' });
  document.querySelectorAll('section>div>:not(.call,.story,.jobs,.cards,.doors,form),.call button,.story>*,.jobs li,.cards a,.doors a,form>:not([hidden])').forEach(el => { el.classList.add('wait'); rise.observe(el); });
}
}
