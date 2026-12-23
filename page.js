// The pen drawings, the roadmap cards and their stories, the Next button and the book picker.
{
const all = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
// ink and margin notes appear as they come into view
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: .2 });
all('.ink-in').forEach(e => seen.observe(e));
// a card on the roadmap opens its page of the notebook
function story(k, go) {
  const s = $('#story'); s.replaceChildren($('#st-' + k).content.cloneNode(true));
  s.querySelectorAll('.flow, .note').forEach(e => seen.observe(e));
  all('[data-story]').forEach(b => b.setAttribute('aria-pressed', b.dataset.story === k));
  if (go) s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
}
all('[data-story]').forEach(b => b.addEventListener('click', () => { story(b.dataset.story, true); window.clarity?.('event', 'opened_' + b.dataset.story); })); story('bill');

// the Next button and the menu highlight
const stops = all('#roadmap, #story, #experience, #books, #contact'), glide = calm ? 'auto' : 'smooth';
function read() {
  document.body.classList.toggle('end', $('#contact').getBoundingClientRect().top < innerHeight * .5);
  const now = all('section').filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop();
  all('nav a').forEach(a => now && a.hash === '#' + (now.id === 'story' ? 'roadmap' : now.id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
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
