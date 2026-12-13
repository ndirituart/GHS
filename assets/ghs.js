/* Gear Health Systems — shared site behaviour (menu, search, motion) */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.GHS = { reduce };

/* ---------- Full-screen menu ---------- */
const menu = document.getElementById('menu');
const mOpen = document.getElementById('menuOpen');
const mClose = document.getElementById('menuClose');
const setMenu = on => {
  menu.classList.toggle('open', on);
  mOpen.setAttribute('aria-expanded', on);
  document.body.style.overflow = on ? 'hidden' : '';
  (on ? mClose : mOpen).focus({ preventScroll: true });
};
mOpen.addEventListener('click', () => setMenu(true));
mClose.addEventListener('click', () => setMenu(false));

/* ---------- Site search ---------- */
// Add entries as the site grows. Keywords help match synonyms.
const siteIndex = [
  { title: "Self Help", url: "./SelfHelp.html", description: "BMI, walking pace and pulse rate calculators", keywords: "bmi calculator self help weight pulse walking fitness" },
  { title: "Home", url: "./index.html", description: "Welcome to Gear Health Systems", keywords: "home start landing welcome gear health" },
  { title: "About Us", url: "./AboutUs.html", description: "Our mission, vision and core values", keywords: "about mission vision values partners diversity commitment respect" },
  { title: "Locations & Directions", url: "./Locations.html", description: "Marsabit Plaza, Ngong Road, Nairobi", keywords: "location directions map address office marsabit plaza ngong nairobi visit" },
  { title: "Departments & Services", url: "./Services.html", description: "Healthcare services we offer", keywords: "services departments treatment care what we offer" },
  { title: "Healthcare Products", url: "./Products.html", description: "Wellness, devices, skincare and supplements", keywords: "products buy shop wellness devices skincare supplements health" },
  { title: "Request an Appointment", url: "./Appointment.html", description: "Book or review an appointment", keywords: "appointment booking book schedule review contact form" },
  { title: "News & Health Library", url: "./HealthNews.html", description: "Latest health news and articles", keywords: "news health library articles blog tips updates" },
  { title: "Contact Us", url: "./ContactUs.html", description: "Get in touch with our team", keywords: "contact email phone call whatsapp help support" }
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.GHS.esc = esc;
const so = document.getElementById('searchOverlay');
const si = document.getElementById('searchInput');
const sr = document.getElementById('searchResults');
const hint = '<li class="search-hint">Start typing to search…</li>';
const openS = () => { so.classList.add('open'); so.setAttribute('aria-hidden', 'false'); setTimeout(() => si.focus(), 100); };
const closeS = () => { so.classList.remove('open'); so.setAttribute('aria-hidden', 'true'); si.value = ''; sr.innerHTML = hint; };
document.getElementById('searchToggle').addEventListener('click', openS);
document.getElementById('searchClose').addEventListener('click', closeS);
so.addEventListener('click', e => { if (e.target === so) closeS(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeS(); if (menu.classList.contains('open')) setMenu(false); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openS(); }
});
let deb;
si.addEventListener('input', e => {
  clearTimeout(deb);
  deb = setTimeout(() => {
    const raw = e.target.value, q = raw.trim().toLowerCase();
    if (!q) { sr.innerHTML = hint; return; }
    const m = siteIndex
      .map(p => ({ ...p, s: (p.title.toLowerCase().includes(q) ? 3 : 0) + (p.keywords.includes(q) ? 2 : 0) + (p.description.toLowerCase().includes(q) ? 1 : 0) }))
      .filter(p => p.s).sort((a, b) => b.s - a.s);
    sr.innerHTML = m.length
      ? m.map(p => `<li><a href="${p.url}"><i class="fas fa-file-alt result-icon"></i><div><b>${esc(p.title)}</b><small>${esc(p.description)}</small></div></a></li>`).join('')
      : `<li>No results for "${esc(raw)}"</li>`;
  }, 150);
});

/* ---------- Reveal on view ---------- */
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .15 });
window.GHS.reveal = root => (root || document).querySelectorAll('.rv:not(.in), .giant:not(.in)').forEach(el => io.observe(el));
window.GHS.reveal();

/* ---------- Scroll: progress thread, sticky header, image parallax ---------- */
const hdr = document.getElementById('hdr');
const thread = document.querySelector('.thread i');
const hooks = [];
window.GHS.onScroll = fn => { hooks.push(fn); fn(); };
let ticking = false;
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  thread.style.setProperty('--p', max > 0 ? y / max : 0);
  hdr.classList.toggle('stuck', y > 40);
  if (!reduce) document.querySelectorAll('[data-par]').forEach(img => {
    const b = img.parentElement.getBoundingClientRect();
    if (b.bottom < 0 || b.top > vh) return;
    const k = ((b.top + b.height / 2) - vh / 2) / vh;
    img.style.translate = `0 ${(-k * +img.dataset.par * 100).toFixed(2)}%`;
  });
  hooks.forEach(fn => fn());
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
frame();

/* ---------- Magnetic buttons ---------- */
if (!reduce && matchMedia('(hover: hover)').matches) {
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.pill, .bigbtn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.translate = `${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .25).toFixed(1)}px`;
  });
  document.addEventListener('pointerout', e => {
    const b = e.target.closest && e.target.closest('.pill, .bigbtn');
    if (b && !b.contains(e.relatedTarget)) b.style.translate = '';
  });
}
document.addEventListener('touchstart', () => {}, true);
}
