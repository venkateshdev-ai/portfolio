// The pen drawings, the Next button and the book picker.
{
const all = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
// ink and margin notes appear as they come into view
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: .2 });
all('.ink-in, .flow').forEach(e => seen.observe(e));
all('#roadmap .card').forEach(a => a.addEventListener('click', () => window.clarity?.('event', 'opened_' + a.hash.slice(1))));

// the Next button and the menu highlight
const stops = all('#roadmap, #experience, #pay, #aid, #bill, #projects, #books, #contact'), glide = calm ? 'auto' : 'smooth';
function read() {
  document.body.classList.toggle('end', $('#contact').getBoundingClientRect().top < innerHeight * .5);
  const now = all('section').filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop();
  all('nav a').forEach(a => now && a.hash === '#' + now.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
$('#next').addEventListener('click', () => (stops.find(s => s.getBoundingClientRect().top > $('header').offsetHeight + 24) || stops.at(-1)).scrollIntoView({ behavior: glide }));

// bookshelf: pick a book, then start a message about it
const books = all('#books li button'), note = $('[name=message]'); let started = '';
const pickBook = i => { window.chooseBook ? chooseBook(i) : books.forEach((b, j) => { b.setAttribute('aria-pressed', i === j); if (i === j) { $('#book-title').textContent = b.children[0].textContent; $('#book-by').textContent = b.children[1].textContent; $('#book-kind').textContent = b.dataset.kind; } }); };
books.forEach((b, i) => b.addEventListener('click', () => pickBook(i)));
$('#book-next').addEventListener('click', () => pickBook((books.findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1) % books.length));
$('#book-talk').addEventListener('click', () => {
  if (!note.value || note.value === started) note.value = started = `I’d like to discuss ${$('#book-title').textContent}. `;
  $('#contact').scrollIntoView({ behavior: glide });
});
}
