/* citefox — Popup-Steuerung. Sendet Befehle an den Background und zeigt Status. */
"use strict";

const status = document.getElementById('status');
const btnTab = document.getElementById('btnTab');
const btnUrl = document.getElementById('btnUrl');
const btnBlank = document.getElementById('btnBlank');
const urlInput = document.getElementById('urlInput');

function setStatus(text, kind) {
  status.textContent = text || '';
  status.className = 'status' + (kind ? ' ' + kind : '');
}
function setBusy(on) {
  [btnTab, btnUrl, btnBlank].forEach(b => b.disabled = on);
}

async function send(msg, busyText) {
  setBusy(true);
  setStatus(busyText, 'busy');
  let res;
  try {
    res = await browser.runtime.sendMessage(msg);
  } catch (e) {
    res = { ok: false, error: e && e.message ? e.message : String(e) };
  }
  setBusy(false);
  if (res && res.ok) {
    setStatus('Builder geöffnet.', '');
    window.close(); // Fokus wandert ohnehin zum neuen Tab
  } else {
    setStatus((res && res.error) || 'Fehlgeschlagen.', 'err');
  }
}

btnTab.addEventListener('click', () => send({ cmd: 'extractTab' }, 'Seite wird ausgelesen …'));

btnBlank.addEventListener('click', () => send({ cmd: 'openBuilder' }, 'Öffne Builder …'));

btnUrl.addEventListener('click', () => {
  const url = urlInput.value.trim();
  if (!url) { setStatus('Bitte eine URL eingeben.', 'err'); urlInput.focus(); return; }
  send({ cmd: 'extractUrl', url }, 'URL wird geladen …');
});
urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') btnUrl.click(); });
