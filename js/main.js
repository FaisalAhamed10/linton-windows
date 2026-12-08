// Shared header, footer and interactions
const page = document.body.dataset.page;

const NAV = [
  { id: 'home', label: 'Home', href: 'index.html' },
  { id: 'gallery', label: 'Gallery', soon: true },
  { id: 'products', label: 'Products', soon: true },
  { id: 'services', label: 'Services', href: 'services.html' },
  { id: 'energy', label: 'Energy Efficiency', soon: true },
  { id: 'contact', label: 'Contact', href: 'contact.html' },
];

const ic = {
  pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  fax: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 14h12v8H6z"/></svg>',
  clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  fb: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V5h-3c-2.8 0-4 1.8-4 4v2H8v4h2v8h4v-8h3l1-4h-4V9.5c0-.3.2-.5.5-.5z"/></svg>',
  ig: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  map: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>',
};

const brand = `<a href="index.html" class="brand" aria-label="Linton Windows & Glass home">
  <img class="brand-logo on-light" src="img/logo-dark.png" alt="Linton Windows &amp; Glass — Windows · Doors · Awnings · Mirrors" width="238" height="168">
  <img class="brand-logo on-dark" src="img/logo-light.png" alt="" aria-hidden="true" width="238" height="168"></a>`;

const navLink = n => n.soon
  ? `<li><a href="#" class="soon" data-soon="${n.label}">${n.label}</a></li>`
  : `<li><a href="${n.href}" class="${n.id === page ? 'active' : ''}"${n.id === page ? ' aria-current="page"' : ''}>${n.label}</a></li>`;

document.body.insertAdjacentHTML('afterbegin', `
<header class="site-header" id="top">
  <nav class="container nav" aria-label="Main">
    ${brand}
    <ul class="nav-links">${NAV.map(navLink).join('')}</ul>
    <div class="nav-cta">
      <a class="nav-phone" href="tel:9053722442"><small>Call the shop</small>905-372-2442</a>
      <a class="btn btn-primary" href="contact.html#quote">Free quote <span class="arr">→</span></a>
      <button class="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </nav>
</header>`);

const year = new Date().getFullYear();
document.body.insertAdjacentHTML('beforeend', `
<section class="footer-cta">
  <div class="container">
    <div><span class="eyebrow" style="color:var(--ink)">Let's talk glass</span><h2 style="margin-top:.8rem">Ready for windows that last another generation?</h2></div>
    <div class="hero-actions"><a class="btn btn-primary" href="contact.html#quote">Request a free quote <span class="arr">→</span></a><a class="btn btn-ghost" href="tel:9053722442">905-372-2442</a></div>
  </div>
</section>
<footer class="site-footer">
  <div class="container">
    <div class="foot-grid">
      <div class="foot-brand">
        ${brand}
        <p>Where quality isn't just a word, it's a promise. Craftsman-level windows, doors and glass for Northumberland County since 1959.</p>
        <div class="foot-badges"><span>Family run</span><span>Since 1959</span><span>Shop &amp; on-site</span></div>
        <div class="foot-social">
          <a href="#" data-soon="Facebook" aria-label="Facebook">${ic.fb}</a>
          <a href="#" data-soon="Instagram" aria-label="Instagram">${ic.ig}</a>
          <a href="https://maps.google.com/?q=28+Covert+St+Cobourg+ON+K9A+2L6" target="_blank" rel="noopener" aria-label="Open in Google Maps">${ic.map}</a>
        </div>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>${NAV.map(n => `<li><a href="${n.href || '#'}"${n.soon ? ` data-soon="${n.label}"` : ''}>${n.label}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h4>Services</h4>
        <ul>
          <li><a href="services.html">Glass &amp; mirror cutting</a></li>
          <li><a href="services.html">Insulated glass replacement</a></li>
          <li><a href="services.html">Wood sash reglazing</a></li>
          <li><a href="services.html">Screen repair &amp; fabrication</a></li>
          <li><a href="services.html">Commercial aluminum &amp; glazing</a></li>
        </ul>
      </div>
      <div>
        <h4>Visit the shop</h4>
        <ul class="foot-contact">
          <li>${ic.pin}<span>28 Covert St.<br>Cobourg, ON K9A 2L6</span></li>
          <li>${ic.phone}<a href="tel:9053722442">905-372-2442</a></li>
          <li>${ic.mail}<a href="mailto:focus@lintonwindows.com">focus@lintonwindows.com</a></li>
          <li>${ic.fax}<span>Fax 905-372-1581</span></li>
        </ul>
        <div class="foot-hours"><b>Mon – Fri</b> 8:00am – 4:30pm<br><b>Sat &amp; Sun</b> Closed</div>
      </div>
    </div>
    <div class="wordmark" aria-hidden="true">Linton</div>
    <div class="foot-bottom">
      <span>© ${year} Linton Windows &amp; Glass · Cobourg, Ontario</span>
      <span>Unofficial concept redesign · demo build — not the official Linton website</span>
      <a href="#top" class="to-top" aria-label="Back to top">${ic.up}</a>
    </div>
  </div>
</footer>
<div class="toast" role="status" aria-live="polite"><i></i><span></span></div>`);

// header on scroll
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// mobile menu
const burger = document.querySelector('.burger');
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
});

// toast for pages not in the demo
const toast = document.querySelector('.toast');
let tt;
export function showToast(msg) {
  toast.querySelector('span').textContent = msg;
  toast.classList.add('show');
  clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 3200);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-soon]');
  if (!a) return;
  e.preventDefault();
  document.body.classList.remove('menu-open');
  showToast(`${a.dataset.soon} is part of the full build — this demo shows Home, Services & Contact.`);
});

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// 3D tilt cards
const fine = matchMedia('(hover:hover)').matches;
document.querySelectorAll('.tilt').forEach(card => {
  if (!fine) return;
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.transform = `perspective(900px) rotateX(${(.5 - y) * 12}deg) rotateY(${(x - .5) * 14}deg) translateZ(6px)`;
    card.style.setProperty('--mx', x * 100 + '%');
    card.style.setProperty('--my', y * 100 + '%');
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});
