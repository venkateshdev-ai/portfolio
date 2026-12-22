// Motion for the page itself: things rise into place when first seen, and the page takes a hint of each section's colour.
{
const TINT = { top: '#ff6b35', sense: '#4da3ff', experience: '#a98bff', work: '#4d6bff', aid: '#ffb238', finance: '#ffc93c', projects: '#35c98a', meetpilot: '#ff6b35', find: '#4ecbd6', contact: '#ff8d70' };
const colour = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) document.documentElement.style.setProperty('--tint', TINT[e.target.id]); }), { rootMargin: '-55% 0px -44%' });
document.querySelectorAll('section').forEach(el => colour.observe(el));

if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const rise = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach(({ target: el }, i) => {
    el.style.setProperty('--d', i * 70 + 'ms'); el.classList.replace('wait', 'rise'); rise.unobserve(el);
  }), { rootMargin: '0px 0px -6%' });
  document.querySelectorAll('section>div>:not(.call,.story,.jobs,.cards,.doors,form),.call button,.story>*,.jobs li,.cards a,.doors a,form>:not([hidden])').forEach(el => { el.classList.add('wait'); rise.observe(el); });
}
}
