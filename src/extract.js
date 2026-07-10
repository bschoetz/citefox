/* citefox — Metadaten-Extraktion.
 *
 * Eine reine Funktion über einem DOM-Document, damit sie in beiden Kontexten
 * läuft:
 *   1. als Content-Script auf der lebenden Seite  → extractMetadata(document, location.href)
 *   2. im Background nach fetch()                  → DOMParser → extractMetadata(doc, url)
 *
 * Rückgabe entspricht den Feldern des Citation-Builders (cite/quelle-Shortcode):
 *   { url, titel, autor, via, datum, typ, doi }
 * Leere Felder bleiben leere Strings — der Nutzer prüft/ergänzt im Builder.
 */

function citefoxNormalizeDate(raw) {
  if (!raw) return '';
  raw = String(raw).trim();
  // Primär: ISO-Datumsteil direkt herausschneiden (vermeidet Zeitzonen-Off-by-one).
  const m = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  // Fallback: parsebare Klartext-Daten ("July 1, 2026").
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  return '';
}

function citefoxTypFromUrl(url, ogType, hasDoi) {
  let host = '';
  try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) {}
  const map = [
    [/(^|\.)substack\.com$/, 'substack'],
    [/(^|\.)(x|twitter)\.com$/, 'x'],
    [/(^|\.)bsky\.app$/, 'bluesky'],
    [/(^|\.)reddit\.com$/, 'reddit'],
    [/(^|\.)wikipedia\.org$/, 'wikipedia'],
    [/(^|\.)tiktok\.com$/, 'tiktok'],
    [/(^|\.)instagram\.com$/, 'instagram'],
    [/(^|\.)(facebook|fb)\.com$/, 'facebook'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'video']
  ];
  for (const [re, t] of map) if (re.test(host)) return t;
  if (hasDoi) return 'paper';
  if (ogType && /video/i.test(ogType)) return 'video';
  // blog vs. artikel vs. paper ist eine redaktionelle Entscheidung → offen lassen.
  return '';
}

function extractMetadata(doc, pageUrl) {
  const metaContent = (names) => {
    for (const n of names) {
      const el = doc.querySelector(`meta[property="${n}" i], meta[name="${n}" i]`);
      if (el && el.content && el.content.trim()) return el.content.trim();
    }
    return '';
  };

  // JSON-LD: erstes Article-artiges Objekt (auch in @graph / Arrays).
  let ld = null;
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    let data;
    try { data = JSON.parse(s.textContent); } catch (e) { continue; }
    const arr = Array.isArray(data) ? data : (data['@graph'] || [data]);
    const found = arr.find(o => o && /Article|NewsArticle|BlogPosting|Report|ScholarlyArticle|Posting/i
      .test([].concat(o['@type'] || '').join(' ')));
    if (found) { ld = found; break; }
  }
  const ldName = v => {
    if (!v) return '';
    if (Array.isArray(v)) return v.map(ldName).filter(Boolean).join(' / ');
    return typeof v === 'object' ? (v.name || '') : String(v);
  };

  // URL — kanonisch, relativ gegen die Seiten-URL aufgelöst.
  let url = pageUrl || '';
  const canonical = doc.querySelector('link[rel="canonical"]');
  const ogUrl = metaContent(['og:url']);
  const rawUrl = (canonical && canonical.getAttribute('href')) || ogUrl || pageUrl || '';
  try { if (rawUrl) url = new URL(rawUrl, pageUrl || undefined).href; } catch (e) {}

  const titel = (ld && ld.headline) || metaContent(['og:title', 'twitter:title'])
    || (doc.querySelector('h1') && doc.querySelector('h1').textContent.trim())
    || (doc.title || '').trim();

  const datum = citefoxNormalizeDate(
    (ld && (ld.datePublished || ld.dateCreated))
    || metaContent(['article:published_time', 'og:article:published_time', 'date',
                    'dc.date', 'dc.date.issued', 'citation_publication_date', 'citation_date', 'sailthru.date'])
  );

  const autor = (ld && ldName(ld.author))
    || metaContent(['author', 'article:author', 'citation_author', 'dc.creator', 'parsely-author'])
    || '';

  const via = metaContent(['og:site_name']) || (ld && ld.publisher && ldName(ld.publisher)) || '';

  let doi = metaContent(['citation_doi', 'dc.identifier.doi', 'bepress_citation_doi', 'doi', 'prism.doi'])
    || (ld && (ld.doi || (ld.identifier && ld.identifier.value))) || '';
  doi = String(doi).replace(/^\s*(doi:\s*|https?:\/\/(dx\.)?doi\.org\/)/i, '').trim();
  if (!/^10\.\d{4,9}\/\S+$/.test(doi)) doi = '';

  const typ = citefoxTypFromUrl(url || pageUrl, metaContent(['og:type']), !!doi);

  return { url, titel, autor, via, datum, typ, doi };
}

// Als Background-Skript global; beim Content-Injection ebenfalls global im
// isolierten World. (Kein module.exports — läuft in Browserkontexten.)
if (typeof globalThis !== 'undefined') globalThis.extractMetadata = extractMetadata;

// WICHTIG: scripting.executeScript({files}) serialisiert den Abschlusswert des
// Skripts zurück. Der darf nicht die Funktion sein (nicht structured-clonable
// → "non-structured-clonable data"). Daher endet die Datei bewusst auf true.
true;
