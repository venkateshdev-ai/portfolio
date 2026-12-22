// The "Message me" form, and the heatmap (Microsoft Clarity).
{
const $ = s => document.querySelector(s);
const track = name => window.clarity?.('event', name);

// ---------- message form: emails the message through Web3Forms, or opens the visitor's email app if no key is set ----------
const form = $('#message'), note = $('#sent'), send = form.querySelector('button');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (d.botcheck) return;
  if (!SETTINGS.formKey) {
    location.href = `mailto:${SETTINGS.email}?subject=${encodeURIComponent('Message from ' + d.name)}&body=${encodeURIComponent(d.message + '\n\n' + d.name + '\n' + d.email)}`;
    note.textContent = 'Your email app should open with this message ready to send.';
    return;
  }
  send.disabled = true; note.textContent = 'Sending…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: SETTINGS.formKey, subject: 'Portfolio message from ' + d.name, name: d.name, email: d.email, message: d.message }),
    });
    if (!r.ok) throw new Error(r.status);
    form.reset(); note.textContent = 'Sent. Thank you, I’ll reply by email.'; track('message_sent');
  } catch { note.textContent = `That didn’t send. Please email ${SETTINGS.email} instead.`; }
  send.disabled = false;
});

// ---------- heatmap: runs without cookies unless the visitor allows them ----------
if (SETTINGS.clarityId) {
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  const cookies = v => window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: v });
  let saved; try { saved = localStorage.getItem('cookies'); } catch {}
  cookies(saved === 'granted' ? 'granted' : 'denied');
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + SETTINGS.clarityId; document.head.append(s);

  const ask = $('#cookies');                                                            // ask once the visitor has moved past the first screen, so the cards stay clear
  if (!saved) new IntersectionObserver(([e], io) => { if (!e.isIntersecting) { ask.hidden = false; io.disconnect(); } }, { rootMargin: '-55% 0px 0px' }).observe($('#top'));
  ask.addEventListener('click', e => {
    const v = e.target.dataset.v; if (!v) return;
    ask.hidden = true; cookies(v); try { localStorage.setItem('cookies', v); } catch {}
  });

  // Clarity can't see inside the 3D room, so record what people do there and which sections they reach
  const seen = new Set(), wait = {};
  const watch = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: { id } }) => {
    clearTimeout(wait[id]);                                                             // count a section once someone stays on it for a second
    if (isIntersecting && !seen.has(id)) wait[id] = setTimeout(() => { seen.add(id); track('saw_' + id); }, 1000);
  }), { rootMargin: '-55% 0px -35%' });
  document.querySelectorAll('section').forEach(el => watch.observe(el));
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a');
    if (b?.closest('#menu')) track('menu_' + b.textContent.toLowerCase().replace(/[^a-z]+/g, '_'));
    else if (b?.id) track('tapped_' + b.id);
    else if (b?.href?.includes('meetpilot-underwriting.vercel.app')) track('opened_insurtech_app');
    else if (!b && e.target.closest('#room')) track('touched_3d_object');
  });
}
}
