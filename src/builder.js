/* citefox — Citation-Builder Logik (extern, da Extension-CSP kein Inline-JS erlaubt). */
"use strict";

// ── Quellentypen: Label + SVG, exakt wie in partials/bf/cite.html ──────
const TYPES = {
  artikel:   { label: "Nachrichtenartikel",              svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h13v12a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12.5h7M7 16h4"/></svg>` },
  blog:      { label: "Blogbeitrag",                     svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>` },
  video:     { label: "Video",                           svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg>` },
  podcast:   { label: "Podcast",                         svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>` },
  paper:     { label: "Wissenschaftliche Publikation",   svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15.5h6"/></svg>` },
  mastodon:  { label: "Beitrag auf Mastodon",            svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z"/></svg>` },
  x:         { label: "Beitrag auf X",                   svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg>` },
  bluesky:   { label: "Beitrag auf Bluesky",             svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026"/></svg>` },
  reddit:    { label: "Beitrag auf Reddit",              svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z"/></svg>` },
  wikipedia: { label: "Wikipedia-Artikel",               svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.09 13.119c-.936 1.932-2.217 4.548-2.853 5.728-.616 1.074-1.127.931-1.532.029-1.406-3.321-4.293-9.144-5.651-12.409-.251-.601-.441-.987-.619-1.139-.181-.15-.554-.24-1.122-.271C.103 5.033 0 4.982 0 4.898v-.455l.052-.045c.924-.005 5.401 0 5.401 0l.051.045v.434c0 .119-.075.176-.225.176l-.564.031c-.485.029-.727.164-.727.436 0 .135.053.33.166.601 1.082 2.646 4.818 10.521 4.818 10.521l.136.046 2.411-4.81-.482-1.067-1.658-3.264s-.318-.654-.428-.872c-.728-1.443-.712-1.518-1.447-1.617-.207-.023-.313-.05-.313-.149v-.468l.06-.045h4.292l.113.037v.451c0 .105-.076.15-.227.15l-.308.047c-.792.061-.661.381-.136 1.422l1.582 3.252 1.758-3.504c.293-.64.233-.801.111-.947-.07-.084-.305-.22-.812-.24l-.201-.021c-.052 0-.098-.015-.145-.051-.045-.031-.067-.076-.067-.129v-.427l.061-.045c1.247-.008 4.043 0 4.043 0l.059.045v.436c0 .121-.059.178-.193.178-.646.03-.782.095-1.023.439-.12.186-.375.589-.646 1.039l-2.301 4.273-.065.135 2.792 5.712.17.048 4.396-10.438c.154-.422.129-.722-.064-.895-.197-.172-.346-.273-.857-.295l-.42-.016c-.061 0-.105-.014-.152-.045-.043-.029-.072-.075-.072-.119v-.436l.059-.045h4.961l.041.045v.437c0 .119-.074.18-.209.18-.648.03-1.127.18-1.443.421-.314.255-.557.616-.736 1.067 0 0-4.043 9.258-5.426 12.339-.525 1.007-1.053.917-1.503-.031-.571-1.171-1.773-3.786-2.646-5.71l.053-.036z"/></svg>` },
  substack:  { label: "Beitrag auf Substack",            svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"/></svg>` },
  tiktok:    { label: "Beitrag auf TikTok",              svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>` },
  instagram: { label: "Beitrag auf Instagram",           svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>` },
  facebook:  { label: "Beitrag auf Facebook",            svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>` }
};

const LOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

// Typ-Auswahl befüllen
const typSel = document.querySelector('select[name="typ"]');
for (const key of Object.keys(TYPES)) {
  const o = document.createElement('option');
  o.value = key; o.textContent = `${key} — ${TYPES[key].label}`;
  typSel.appendChild(o);
}

// ── Helfer ─────────────────────────────────────────────────────────
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
}
// Nur http(s) in href zulassen — citefox verarbeitet fremde Metadaten, ein
// gescraptes javascript:/data: og:url darf nicht ins href wandern.
function safeUrl(u) {
  u = String(u || '').trim();
  return /^https?:\/\//i.test(u) ? u : '#';
}
const isISO = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
function fmtDate(s) { const [y,m,d] = s.split('-'); return `${d}.${m}.${y}`; }
function domainOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return ''; }
}

function todayISO() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Datum aus gängigen URL-Pfaden ableiten: /JJJJ/MM/TT/, /JJJJ/M/T/ oder
// JJJJ-MM-TT im Slug. Monatsnamen (…/mar/09/) werden bewusst nicht geraten.
function dateFromUrl(url) {
  let path = url;
  try { const u = new URL(url); path = u.pathname + u.search; } catch (e) {}
  const m = path.match(/(20\d{2})[\/-](\d{1,2})[\/-](\d{1,2})/);
  if (!m) return '';
  const mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  const p = n => String(n).padStart(2, '0');
  return `${m[1]}-${p(mo)}-${p(d)}`;
}

function ensureAbgerufen() {
  const a = document.getElementById('form').elements['abgerufen'];
  if (!a.value.trim()) a.value = todayISO();
}

function readForm() {
  const f = document.getElementById('form');
  const g = n => (f.elements[n].value || '').trim();
  return {
    variant: f.elements['variant'].value,
    url: g('url'), titel: g('titel'), autor: g('autor'), via: g('via'),
    datum: g('datum'), typ: g('typ'), doi: g('doi'),
    paywall: f.elements['paywall'].checked, abgerufen: g('abgerufen')
  };
}

// Meta-Zeile bauen — spiegelt die Logik aus partials/bf/cite.html
function buildMetaLine(v) {
  const pill = `<a class="bf-cite-domain" href="${esc(safeUrl(v.url))}">${esc(domainOf(v.url) || '…')}</a>`;
  const paywall = v.paywall ? ` <span class="bf-cite-paywall" role="img" aria-label="Paywall" title="Paywall">${LOCK_SVG}</span>` : '';

  const abgTxt = v.abgerufen ? (isISO(v.abgerufen) ? fmtDate(v.abgerufen) : v.abgerufen) : '';
  const parts = [];
  if (v.autor) parts.push(esc(v.autor));
  if (v.via) parts.push(esc(v.via));
  if (v.datum) {
    const hint = abgTxt ? ` class="bf-cite-hint" title="Abgerufen: ${esc(abgTxt)}"` : '';
    parts.push(isISO(v.datum)
      ? `<time datetime="${esc(v.datum)}"${hint}>${fmtDate(v.datum)}</time>`
      : `<span${hint}>${esc(v.datum)}</span>`);
  }
  if (!v.datum && abgTxt) parts.push('abgerufen ' + esc(abgTxt));
  if (v.doi) parts.push(`<a class="bf-cite-doi" href="https://doi.org/${esc(v.doi)}">doi:${esc(v.doi)}</a>`);

  const meta = parts.join(' <span class="bf-cite-sep">/</span> ');
  let line = pill + paywall;
  if (meta) line += ' ' + meta;
  return line;
}

function typHtml(v) {
  const t = v.typ ? TYPES[v.typ] : null;
  if (!t) return '';
  return `<span class="bf-cite-typ" role="img" aria-label="${esc(t.label)}" title="${esc(t.label)}">${t.svg}</span>`;
}

function renderPreview(v) {
  const icon = typHtml(v);
  const iconMod = v.typ ? ' bf-quelle--icon' : '';
  const iconModC = v.typ ? ' bf-cite--icon' : '';
  const titel = esc(v.titel || '…');
  const href = esc(safeUrl(v.url));
  const meta = buildMetaLine(v);

  if (v.variant === 'quelle') {
    document.getElementById('pvContext').textContent = 'Linklisten-Header (Block)';
    return `<div class="bf-quelle${iconMod}">
      <p class="bf-quelle-eyebrow">—Quelle</p>
      <p class="bf-quelle-titel">${icon}<cite><a href="${href}">${titel}</a></cite></p>
      <p class="bf-quelle-meta bf-cite-meta">${meta}</p>
    </div>`;
  }
  // cite — im Fußnoten-Kontext (Nummer + Backref) gezeigt
  document.getElementById('pvContext').textContent = 'Fußnoten-Kontext (inline)';
  return `<div class="fn">
    <span class="fn-num">1.</span>
    <span class="fn-body"><span class="bf-cite${iconModC}">${icon}<cite class="bf-cite-titel"><a href="${href}">${titel}</a></cite><br class="bf-cite-br"><span class="bf-cite-meta">${meta}</span></span><a class="fn-back" href="#" onclick="return false">&#8617;</a></span>
  </div>`;
}

function buildCode(v) {
  const attrs = [];
  const add = (k, val) => { if (val) attrs.push(`${k}="${val}"`); };
  add('url', v.url);
  add('titel', v.titel);
  add('autor', v.autor);
  add('via', v.via);
  add('datum', v.datum);
  add('typ', v.typ);
  add('doi', v.doi);
  if (v.paywall) attrs.push('paywall="true"');
  add('abgerufen', v.abgerufen);
  return `{{< ${v.variant}${attrs.length ? ' ' + attrs.join(' ') : ''} >}}`;
}

const IRC_TAG = {
  artikel: 'Artikel', blog: 'Blog', video: 'Video', podcast: 'Podcast', paper: 'Paper',
  mastodon: 'Mastodon', x: 'X', bluesky: 'Bluesky', reddit: 'Reddit', wikipedia: 'Wikipedia',
  substack: 'Substack', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook'
};

// Einzeiler zum Teilen (IRC/Chat): [Typ] Titel — Autor, Datum + URL.
// Bewusst nur diese fünf Eckdaten; via/doi/paywall/abgerufen bleiben außen vor.
function buildOneLiner(v) {
  let head = (v.typ && IRC_TAG[v.typ]) ? `[${IRC_TAG[v.typ]}] ` : '';
  head += (v.titel || '').trim() || '(ohne Titel)';
  const meta = [];
  if (v.autor) meta.push(v.autor);
  if (v.datum) meta.push(isISO(v.datum) ? fmtDate(v.datum) : v.datum);
  let s = head + (meta.length ? ' — ' + meta.join(', ') : '');
  if (v.url) s += ' ' + v.url;
  return s;
}

// Markdown-Sonderzeichen im Klartext entschärfen (fremde Titel!).
function mdEsc(s) {
  return String(s).replace(/([\\`*_\[\]<>])/g, '\\$1');
}

// Mehrzeilige Markdown-Referenz: Blockquote mit fett verlinktem Titel,
// Typ als Inline-Code-Badge, darunter die Meta-Zeile (DOI verlinkt).
// URL-Ziel in <…>, damit Klammern/Leerzeichen die Linksyntax nicht brechen.
function buildMarkdown(v) {
  const titel = mdEsc((v.titel || '').trim() || '(ohne Titel)');
  const head = (v.url ? `[${titel}](<${v.url}>)` : titel);
  let line1 = `**${head}**`;
  if (v.typ && IRC_TAG[v.typ]) line1 += ` \`${IRC_TAG[v.typ]}\``;

  const meta = [];
  if (v.autor) meta.push(mdEsc(v.autor));
  if (v.via) meta.push(mdEsc(v.via));
  if (v.datum) meta.push(isISO(v.datum) ? fmtDate(v.datum) : mdEsc(v.datum));
  if (v.doi) meta.push(`[doi:${mdEsc(v.doi)}](<https://doi.org/${v.doi}>)`);
  if (v.paywall) meta.push('hinter Paywall');
  if (v.abgerufen) meta.push(`abgerufen ${isISO(v.abgerufen) ? fmtDate(v.abgerufen) : mdEsc(v.abgerufen)}`);

  let md = `> ${line1}`;
  if (meta.length) md += `\n>\n> ${meta.join(' · ')}`;
  return md;
}

function warnings(v) {
  const w = [];
  if (!v.url || !v.titel) w.push('url und titel sind Pflichtfelder — der Shortcode bricht den Build sonst ab.');
  const quoted = ['url','titel','autor','via','datum','doi','abgerufen']
    .filter(k => (v[k] || '').includes('"'));
  if (quoted.length) w.push('Achtung: gerade Anführungszeichen (") in ' + quoted.join(', ') + ' brechen die Shortcode-Syntax. Bitte typografische „ " verwenden.');
  return w.join(' ');
}

// ── Rendern + Persistenz ───────────────────────────────────────────
const STORAGE_KEY = 'bf-citation-builder';

function update() {
  const v = readForm();
  document.getElementById('surface').innerHTML = renderPreview(v);
  document.getElementById('code').value = buildCode(v);
  document.getElementById('oneliner').value = buildOneLiner(v);
  document.getElementById('markdown').value = buildMarkdown(v);
  document.getElementById('warn').textContent = warnings(v);
  document.querySelectorAll('.field[data-req]').forEach(fld => {
    const inp = fld.querySelector('input');
    fld.classList.toggle('invalid', !inp.value.trim());
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); } catch (e) {}
}

function restore() {
  let v;
  try { v = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) {}
  if (!v) return false;
  const f = document.getElementById('form');
  ['url','titel','autor','via','datum','typ','doi','abgerufen'].forEach(k => {
    if (f.elements[k] != null && v[k] != null) f.elements[k].value = v[k];
  });
  if (v.paywall) f.elements['paywall'].checked = true;
  if (v.variant) f.querySelector(`input[name="variant"][value="${v.variant}"]`).checked = true;
  return true;
}

function prefillExample() {
  const f = document.getElementById('form');
  f.querySelector('input[name="variant"][value="quelle"]').checked = true;
  f.elements['url'].value = 'https://ketanjoshi.co/2026/07/01/googles-exponential-path-to-climate-wrecking-digital-bloat/';
  f.elements['titel'].value = 'Google’s exponential path to climate-wrecking digital bloat';
  f.elements['autor'].value = 'Ketan Joshi';
  f.elements['datum'].value = '2026-07-01';
  f.elements['typ'].value = 'blog';
  // abgerufen wird von ensureAbgerufen() auf heute gesetzt
}

document.getElementById('form').addEventListener('input', update);
document.getElementById('form').addEventListener('change', update);

// URL-Eingabe: Datum aus dem Pfad ableiten und datum vorbefüllen — aber nur,
// solange das Feld leer ist (kein Überschreiben manueller Eingaben). Läuft in
// der Target-Phase vor dem Form-Listener, sodass update() den Wert schon sieht.
document.querySelector('input[name="url"]').addEventListener('input', (e) => {
  const datum = document.getElementById('form').elements['datum'];
  if (!datum.value.trim()) {
    const d = dateFromUrl(e.target.value.trim());
    if (d) datum.value = d;
  }
});

// Kalender-Button pro Datumsfeld: nativer date-Picker, füllt ISO ins Textfeld.
// Das Textfeld bleibt Quelle der Wahrheit (Freitext weiterhin möglich).
document.querySelectorAll('.date-row').forEach(row => {
  const text = row.querySelector('input[type="text"]');
  const btn = row.querySelector('.dp-btn');
  const dp = row.querySelector('.dp-native');
  btn.addEventListener('click', () => {
    const cur = text.value.trim();
    dp.value = isISO(cur) ? cur : '';
    try { dp.showPicker(); }
    catch (e) { dp.focus(); dp.click(); }
  });
  dp.addEventListener('change', () => {
    if (dp.value) {
      text.value = dp.value; // native date-Werte sind stets ISO JJJJ-MM-TT
      text.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
});

document.getElementById('darkToggle').addEventListener('change', e => {
  document.getElementById('surface').classList.toggle('dark', e.target.checked);
});

document.getElementById('resetBtn').addEventListener('click', () => {
  const f = document.getElementById('form');
  f.reset();
  f.querySelector('input[name="variant"][value="cite"]').checked = true;
  ensureAbgerufen();
  update();
  f.elements['url'].focus();
});

function wireCopy(btnId, taId) {
  const btn = document.getElementById(btnId);
  const ta = document.getElementById(taId);
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(ta.value); }
    catch (e) { ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e2) {} }
    const label = btn.textContent;
    btn.textContent = 'Kopiert!'; btn.classList.add('copied');
    setTimeout(() => { btn.textContent = label; btn.classList.remove('copied'); }, 1500);
  });
  ta.addEventListener('focus', e => e.target.select()); // Klick markiert alles
}
wireCopy('copyBtn', 'code');
wireCopy('copyOne', 'oneliner');
wireCopy('copyMd', 'markdown');

// Von citefox übergebene Extraktion anwenden (nur befüllte Felder), sonst wie
// gehabt starten. Läuft die Datei außerhalb der Extension (kein browser.*),
// greift direkt der localStorage-/Beispiel-Pfad.
function applyPrefill(v) {
  const f = document.getElementById('form');
  f.reset();
  f.querySelector('input[name="variant"][value="cite"]').checked = true;
  ['url', 'titel', 'autor', 'via', 'datum', 'typ', 'doi'].forEach(k => {
    if (f.elements[k] != null && v[k]) f.elements[k].value = v[k];
  });
  // Datum aus URL nachziehen, falls die Extraktion keins fand
  if (!f.elements['datum'].value.trim() && f.elements['url'].value.trim()) {
    const d = dateFromUrl(f.elements['url'].value.trim());
    if (d) f.elements['datum'].value = d;
  }
  if (v._error) document.getElementById('warn').textContent = v._error;
}

async function boot() {
  let prefilled = false;
  if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
    try {
      const store = await browser.storage.local.get('citefox_prefill');
      if (store && store.citefox_prefill) {
        await browser.storage.local.remove('citefox_prefill');
        applyPrefill(store.citefox_prefill);
        prefilled = true;
      }
    } catch (e) { /* außerhalb der Extension: ignorieren */ }
  }
  if (!prefilled && !restore()) prefillExample();
  ensureAbgerufen();
  update();
}
boot();
