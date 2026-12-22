// The Next button, the menu highlight, the panels that open for detail, and cards that rise in as you scroll.
{
const $$ = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s);
const stops = $$('section:not(#numbers)'), next = $('#next'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const head = () => $('header').offsetHeight;
const MENU = { story: '', experience: 'experience', work: 'work', projects: 'projects', books: 'books', contact: 'contact' };

function read() {
  const at = stops.filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop() || stops[0];
  document.body.classList.toggle('end', $('#contact').getBoundingClientRect().top < innerHeight * .5);
  $$('header nav a').forEach(a => a.hash === '#' + MENU[at.id] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
next.addEventListener('click', () => {
  const s = stops.find(s => s.getBoundingClientRect().top > head() + 20) || stops.at(-1);
  s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});

// panels
const pick = b => {
  const d = b.closest('dialog');
  d.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
  d.querySelector('.say').textContent = b.dataset.say;
};
$$('[data-open]').forEach(b => b.addEventListener('click', () => {
  const d = document.getElementById(b.dataset.open);
  if (b.dataset.pick) pick(document.getElementById(b.dataset.pick));
  d.showModal(); d.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
}));
$$('dialog').forEach(d => {
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  d.addEventListener('click', e => {
    if (e.target.closest('.shut')) return d.close();
    if (e.target === d) {                                                                 // a click outside the panel closes it
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      return;
    }
    const b = e.target.closest('.pick button'); if (b) pick(b);
  });
});

// pause or play the drawing
$('#pause').addEventListener('click', e => {
  const still = $('#idea').classList.toggle('still'); e.currentTarget.setAttribute('aria-pressed', still);
});

// bookshelf: pick a book, then start a message about it
const books = $$('#books li button'), note = $('[name=message]'); let started = '';
const pickBook = i => { window.chooseBook ? chooseBook(i) : books.forEach((b, j) => { b.setAttribute('aria-pressed', i === j); if (i === j) { $('#book-title').textContent = b.children[0].textContent; $('#book-by').textContent = b.children[1].textContent; $('#book-kind').textContent = b.dataset.kind; } }); };
books.forEach((b, i) => b.addEventListener('click', () => pickBook(i)));
$('#book-next').addEventListener('click', () => pickBook((books.findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1) % books.length));
$('#book-talk').addEventListener('click', () => {
  if (!note.value || note.value === started) note.value = started = `I’d like to talk about ${$('#book-title').textContent}. `;
  $('#contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});

// cards rise in once
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
  $$('.four>*,.three>*,.spot>*,.wide,section>.wrap>h2,.reading').forEach(el => {
    el.style.setProperty('--d', [...el.parentNode.children].indexOf(el) % 4 * .08 + 's');
    el.classList.add('rise'); io.observe(el);
  });
}
}
