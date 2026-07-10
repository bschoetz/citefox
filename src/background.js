/* citefox — Background (Event-Page).
 *
 * Empfängt Befehle vom Popup, beschafft die Metadaten und öffnet den
 * gebündelten Builder mit vorbefüllten Feldern (Übergabe via storage.local).
 * extract.js ist als vorheriges Background-Skript geladen → extractMetadata()
 * ist hier global verfügbar.
 */

const PREFILL_KEY = 'citefox_prefill';

async function openBuilderWith(data) {
  await browser.storage.local.set({ [PREFILL_KEY]: data });
  await browser.tabs.create({ url: browser.runtime.getURL('src/builder.html') });
}

// Aktiven Tab auslesen: extract.js injizieren, dann extractMetadata() im
// Seitenkontext aufrufen und das Ergebnis zurückgeben.
async function extractActiveTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) throw new Error('Kein aktiver Tab.');
  if (/^(about:|moz-extension:|view-source:|resource:)/.test(tab.url || '')) {
    throw new Error('Diese Seite kann nicht ausgelesen werden (interne Firefox-Seite).');
  }
  await browser.scripting.executeScript({ target: { tabId: tab.id }, files: ['src/extract.js'] });
  const results = await browser.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => extractMetadata(document, location.href)
  });
  const data = results && results[0] && results[0].result;
  if (!data) throw new Error('Extraktion lieferte kein Ergebnis.');
  return data;
}

// Beliebige URL serverlos holen und parsen (Firefox-Event-Page hat DOMParser).
async function extractUrl(url) {
  let u = url.trim();
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  const resp = await fetch(u, { credentials: 'omit', redirect: 'follow' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} beim Laden der Seite.`);
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return extractMetadata(doc, resp.url || u);
}

browser.runtime.onMessage.addListener(async (msg) => {
  try {
    if (msg.cmd === 'extractTab') {
      await openBuilderWith(await extractActiveTab());
      return { ok: true };
    }
    if (msg.cmd === 'extractUrl') {
      await openBuilderWith(await extractUrl(msg.url));
      return { ok: true };
    }
    if (msg.cmd === 'openBuilder') {
      await browser.tabs.create({ url: browser.runtime.getURL('src/builder.html') });
      return { ok: true };
    }
  } catch (e) {
    return { ok: false, error: e && e.message ? e.message : String(e) };
  }
  return { ok: false, error: 'Unbekannter Befehl.' };
});
