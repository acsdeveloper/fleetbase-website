// Shared by every page: icons, language list, phone menu, footer and demo form.
const ICO = {
  globe: 'M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM1.5 8h13M8 1.5c4 4 4 9 0 13M8 1.5c-4 4-4 9 0 13',
  chev: 'M4 6l4 4 4-4', check: 'M3 8.5l3.5 3.5L13 4.5', menu: 'M2 4h12M2 8h12M2 12h12', pause: 'M5.5 3v10M10.5 3v10', play: 'M5 3l8 5-8 5z',
  clock: 'M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM8 4v4l3 2', pin: 'M8 14.5C5 11 3 8.7 3 6.5a5 5 0 0110 0c0 2.2-2 4.5-5 8zM8 5v3', filter: 'M2 4h12M4 8h8M6 12h4',
  fit: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4', person: 'M8 7.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM3 14c0-3 2-5 5-5s5 2 5 5',
};
const ico = n => `<svg class="ico ico-${n}" viewBox="0 0 16 16" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
document.querySelectorAll('[data-ico]').forEach(e => { e.outerHTML = ico(e.dataset.ico); });

function toast(text) {
  document.querySelector('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${text}</div>`);
  const t = document.querySelector('.toast');
  setTimeout(() => t.remove(), 4000);
}

const foot = document.getElementById('foot');
if (foot) foot.innerHTML = `<div class="wrap">
  <div><a class="brand" href="transport.html"><img src="img/logo.svg" alt="">FleetYes</a><address>Suite RA01, 195–197 Wood Street<br>London E17 3NU<br>United Kingdom</address><a href="mailto:sales@fleetyes.com">sales@fleetyes.com</a></div>
  <nav aria-label="Platform"><b>Platform</b>${['Planning', 'Drivers', 'Compliance', 'Vehicles', 'Costs', 'Control'].map(a => `<a href="platform.html#${a.toLowerCase()}">${a}</a>`).join('')}</nav>
  <nav aria-label="Customers"><b>Customers</b><a href="https://app.fleetyes.com/">Log in</a><a href="https://app.fleetyes.com/onboard">Create an account</a><a href="https://afp-dashboard.fleetyes.com/">Open the AFP portal</a></nav>
  <nav aria-label="Legal"><b>Legal</b><a href="https://fleetyes.com/privacy-policy">Privacy policy</a><a href="https://fleetyes.com/extension-privacy">Extension privacy</a><a href="https://fleetyes.com/terms-and-conditions">Terms and conditions</a></nav>
  <small>© 2026 FleetYes. All rights reserved.</small></div>`;

// shortcut: the form does not send, connect it to mail/send with Turnstile before launch.
document.getElementById('demoForm')?.addEventListener('submit', e => {
  e.preventDefault();
  toast('This prototype does not send messages yet. Please email sales@fleetyes.com.');
});

// Flags are drawn because Windows does not show flag emoji.
const bars = (a, b, c, down) => [a, b, c].map((f, i) => down ? `<path fill="${f}" d="M0 ${i * 20 / 3}h30v7H0z"/>` : `<path fill="${f}" d="M${i * 10} 0h10v20H${i * 10}z"/>`).join('');
const LANGS = [
  ['en', 'English', '<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="4" d="M0 0l30 20M30 0L0 20"/><path stroke="#c8102e" stroke-width="1.6" d="M0 0l30 20M30 0L0 20"/><path stroke="#fff" stroke-width="6.6" d="M15 0v20M0 10h30"/><path stroke="#c8102e" stroke-width="4" d="M15 0v20M0 10h30"/>'],
  ['de', 'Deutsch', bars('#000', '#d00', '#ffce00', true)],
  ['fr', 'Français', bars('#002395', '#fff', '#ed2939')],
  ['es', 'Español', '<path fill="#c60b1e" d="M0 0h30v20H0z"/><path fill="#ffc400" d="M0 5h30v10H0z"/>'],
  ['it', 'Italiano', bars('#009246', '#fff', '#ce2b37')],
  ['pl', 'Polski', '<path fill="#fff" d="M0 0h30v10H0z"/><path fill="#dc143c" d="M0 10h30v10H0z"/>'],
];
// Translates text on the page, including text app.js adds later. Each node keeps its English original.
let col = -1; // column in T, -1 is English
const PATTERNS = [[/^Step (.+)$/, 'Step {}'], [/^Language: (.+)$/, 'Language: {}'], [/^ETA (\d\d:\d\d)$/, 'ETA {}'], [/^(\d+) min to spare$/, '{} min to spare'], [/^Trip (FY-\d+)$/, 'Trip {}'], [/^Shift starts (.+)$/, 'Shift starts {}'], [/^With (HGV.+)$/, 'With {}']];
function tr(s) {
  if (col < 0) return s;
  if (T[s]) return T[s][col];
  if (s.startsWith('✓ ')) return '✓ ' + tr(s.slice(2));
  for (const [re, key] of PATTERNS) {
    const m = s.match(re);
    if (m) return T[key][col].replace('{}', tr(m[1]));
  }
  return s.replace(/^([A-Z][a-z]+) to ([A-Z][a-z]+)$/, '$1 – $2'); // route, such as Leeds to Wakefield
}
const trAll = v => v.split(' · ').map(p => p.replace(/\S(?:.*\S)?/s, m => tr(m.replace(/\s+/g, ' ')))).join(' · ');
const english = new WeakMap(), ATTRS = ['aria-label', 'title', 'alt'];
function translate(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = root; n; n = w.nextNode()) {
    if ((n.parentElement || n).closest?.('script,style,.menu#langs')) continue;
    if (n.nodeType === 3) {
      if (!english.has(n)) english.set(n, n.nodeValue);
      const out = trAll(english.get(n));
      if (n.nodeValue !== out) n.nodeValue = out;
    } else if (n.nodeType === 1) ATTRS.forEach(a => {
      const now = n.getAttribute(a);
      if (!now) return;
      const seen = english.get(n) || {};
      english.set(n, seen);
      if (!seen[a] || seen[a].out !== now) seen[a] = {en: now};
      seen[a].out = trAll(seen[a].en);
      if (now !== seen[a].out) n.setAttribute(a, seen[a].out);
    });
  }
}
new MutationObserver(list => list.forEach(m => m.type === 'attributes' ? translate(m.target) : m.addedNodes.forEach(translate)))
  .observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ATTRS});

const langBtn = document.getElementById('lang'), langs = document.getElementById('langs');
langs.innerHTML = LANGS.map(([c, n, f]) => `<button lang="${c}" data-lang="${c}"><svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${f}</svg>${n}${ico('check')}</button>`).join('');
function setLang(code) {
  const l = LANGS.find(l => l[0] === code) || LANGS[0];
  langBtn.innerHTML = `${ico('globe')}<span>${l[0].toUpperCase()}</span>${ico('chev')}`;
  langBtn.setAttribute('aria-label', `Language: ${l[1]}`);
  langs.querySelectorAll('button').forEach(b => b.dataset.lang === l[0] ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  localStorage.setItem('lang', l[0]);
  col = LANGS.indexOf(l) - 1;
  document.documentElement.lang = l[0];
  translate(document.documentElement);
  return l;
}
setLang(localStorage.getItem('lang'));
langs.onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const [code] = setLang(b.dataset.lang);
  langs.hidePopover();
  if (code !== 'en') toast('Draft translation. A native speaker still needs to review it.');
};

// Phone menu: the same links the wide header shows.
const links = document.getElementById('links');
document.querySelectorAll('header nav > a:not(.btn)').forEach(a => links.append(a.cloneNode(true)));
links.onclick = e => { if (e.target.closest('a')) links.hidePopover(); };

// The browser handles outside click and Escape; this places the menu and adds arrow keys.
document.querySelectorAll('.menu').forEach(m => {
  const b = document.querySelector(`[popovertarget=${m.id}]`);
  m.addEventListener('toggle', e => {
    if (e.newState !== 'open') return document.activeElement === document.body && b.focus({preventScroll: true});
    const r = b.getBoundingClientRect();
    m.style.top = r.bottom + scrollY + 10 + 'px';
    m.style.left = Math.max(12, Math.min(r.right - m.offsetWidth, document.documentElement.clientWidth - m.offsetWidth - 12)) + 'px';
    (m.querySelector('[aria-current]') || m.firstElementChild).focus({preventScroll: true});
  });
  m.addEventListener('keydown', e => {
    const all = [...m.children], i = all.indexOf(document.activeElement);
    const to = {ArrowDown: i + 1, ArrowUp: i - 1 + all.length, Home: 0, End: all.length - 1}[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[to % all.length].focus();
  });
  addEventListener('resize', () => m.matches(':popover-open') && m.hidePopover());
});
