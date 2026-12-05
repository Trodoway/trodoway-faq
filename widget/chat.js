/* Tro Do Way - chatbolletje (CONCEPT 1-12-2026, NIET LIVE).
   Laag 1: zoeken in faq-<taal>.json in de browser.
   Laag 2: geen goede match -> 3 dichtstbijzijnde vragen + mail/WhatsApp.
   Laag 3: pas als de gast op "Vraag het aan onze assistent" klikt -> POST naar de Cloudflare Worker.
   Vereist widget/faq-kern.js (window.TDWFaq). */
(function () {
  var F = window.TDWFaq;
  if (!F || window.TDWChat) return;
  /* Boekpagina (/boeken, /fr/reserver, /en/book, /de/buchen; oude /fr/boeken e.d. blijven herkend): op mobiel geen bolletje (besluit Daniel 1-12-2026).
     Adressen per taal sinds 5-12-2026 (src/data/adressen.mjs van de site).
     Klein scherm = venster < 768 px of toestel waarvan de korte zijde < 768 px is (dus ook niet na draaien naar liggend).
     Op desktop wel; wordt het venster daar smaller dan 768 px, dan verbergt de CSS hieronder het bolletje. */
  var boek = /^\/(?:[a-z]{2}(?:_[A-Z]{2})?\/)?(?:boeken|reserver|book|buchen)\/?$/.test(location.pathname);
  if (boek && (window.innerWidth < 768 || Math.min(screen.width || 9999, screen.height || 9999) < 768)) return;
  window.TDWChat = 1;
  var l = F.taal(null), C = F.CFG, t = function (k) { return F.t(l, k); }, esc = F.esc;

  var css = '' +
    '.tdwc{--g:#22693b;--g2:#1a522e;--gs:#eaf4ec;--fg:#1f2a22;--mu:#66736a;--bd:#d5ded7;--sel:#f0b429;font-family:inherit;color:var(--fg);line-height:1.5;font-size:15px}' +
    '.tdwc *{box-sizing:border-box}' +
    '.tdwc-bol{position:fixed;right:16px;bottom:16px;z-index:9998;width:58px;height:58px;border-radius:50%;border:0;background:var(--g);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.22);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.tdwc-bol:hover{background:var(--g2)}' +
    '.tdwc-bol:focus-visible,.tdwc button:focus-visible,.tdwc a:focus-visible,.tdwc input:focus-visible{outline:3px solid var(--sel);outline-offset:2px}' +
    '.tdwc-paneel{position:fixed;left:16px;right:16px;bottom:86px;z-index:9999;max-height:min(72vh,640px);display:flex;flex-direction:column;background:#fff;border:1px solid var(--bd);border-radius:16px;box-shadow:0 12px 36px rgba(0,0,0,.25);overflow:hidden}' +
    '.tdwc-paneel[hidden]{display:none}' +
    '@media (min-width:600px){.tdwc-paneel{left:auto;width:390px}}' +
    '.tdwc-kop{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 12px 16px;background:var(--g);color:#fff}' +
    '.tdwc-kop h2{margin:0;font-size:16px;color:#fff;font-family:inherit}' +
    '.tdwc-x{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:24px;line-height:1;cursor:pointer}' +
    '.tdwc-x:hover{background:rgba(255,255,255,.15)}' +
    '.tdwc-log{flex:1 1 auto;overflow-y:auto;padding:14px 14px 4px;background:#f7faf7}' +
    '.tdwc-m{max-width:92%;margin:0 0 10px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid var(--bd)}' +
    '.tdwc-m p{margin:0 0 8px}.tdwc-m p:last-child{margin-bottom:0}' +
    '.tdwc-m a{color:var(--g);text-decoration:underline}' +
    '.tdwc-jij{margin-left:auto;background:var(--g);border-color:var(--g);color:#fff}' +
    '.tdwc-q{font-weight:700;margin:0 0 6px!important}' +
    '.tdwc-lab{font-size:12.5px;color:var(--mu);margin-top:6px!important}' +
    '.tdwc-rij{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
    '.tdwc-sug{font:inherit;font-size:14px;text-align:left;padding:7px 12px;border-radius:12px;border:1px solid var(--g);background:#fff;color:var(--g);cursor:pointer}' +
    '.tdwc-sug:hover{background:var(--gs)}' +
    '.tdwc-knop{display:inline-flex;align-items:center;min-height:40px;padding:7px 14px;border-radius:999px;background:var(--g);color:#fff!important;text-decoration:none!important;font-weight:600;font-size:14px;border:0;cursor:pointer;font-family:inherit}' +
    '.tdwc-knop.tdwc-licht{background:#fff;color:var(--g)!important;border:1px solid var(--g)}' +
    '.tdwc .tdwf-contact{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
    '.tdwc .tdwf-knop{display:inline-flex;align-items:center;min-height:40px;padding:7px 14px;border-radius:999px;background:var(--g);color:#fff!important;text-decoration:none!important;font-weight:600;font-size:14px}' +
    '.tdwc .tdwf-knop+.tdwf-knop{background:#fff;color:var(--g)!important;border:1px solid var(--g)}' +
    '.tdwc-duim{display:flex;align-items:center;gap:4px;margin-top:8px;font-size:13px;color:var(--mu)}' +
    '.tdwc-duim button{font-size:17px;line-height:1;width:36px;height:36px;border-radius:50%;border:1px solid var(--bd);background:#fff;cursor:pointer}' +
    '.tdwc-duim button[aria-pressed="true"]{background:var(--gs);border-color:var(--g)}' +
    '.tdwc-duim button:disabled{cursor:default}' +
    '.tdwc-link{font:inherit;font-size:13.5px;background:none;border:0;padding:0;color:var(--g);text-decoration:underline;cursor:pointer}' +
    '.tdwc-form{display:flex;gap:8px;padding:10px 12px 6px;border-top:1px solid var(--bd);background:#fff}' +
    '.tdwc-form input{flex:1 1 auto;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #b9c7bc;border-radius:999px;color:var(--fg)}' +
    '.tdwc-form input:focus{outline:none;border-color:var(--g);box-shadow:0 0 0 3px rgba(34,105,59,.18)}' +
    '.tdwc-stuur{flex:0 0 auto;width:44px;height:44px;border-radius:50%;border:0;background:var(--g);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.tdwc-priv{margin:0;padding:4px 14px 10px;font-size:11.5px;line-height:1.4;color:var(--mu);background:#fff}' +
    '.tdwc-bezig span{display:inline-block;width:6px;height:6px;margin-right:3px;border-radius:50%;background:var(--mu);animation:tdwcb 1s infinite}' +
    '.tdwc-bezig span:nth-child(2){animation-delay:.15s}.tdwc-bezig span:nth-child(3){animation-delay:.3s}' +
    '@keyframes tdwcb{0%,80%,100%{opacity:.25}40%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.tdwc-bezig span{animation:none}}' +
    '@media (max-width:767.98px){.tdwc.tdwc-boek{display:none!important}}';

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var w = document.createElement('div'); w.className = 'tdwc' + (boek ? ' tdwc-boek' : '');
  w.innerHTML =
    '<button type="button" class="tdwc-bol" aria-expanded="false" aria-controls="tdwc-paneel" aria-label="' + esc(t('bubbel')) + '" title="' + esc(t('bubbel')) + '">' +
      '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M5 3.5h14a2.5 2.5 0 0 1 2.5 2.5v9a2.5 2.5 0 0 1-2.5 2.5h-8.2l-4.6 3.6c-.4.3-.9 0-.9-.4v-3.2H5A2.5 2.5 0 0 1 2.5 15V6A2.5 2.5 0 0 1 5 3.5z"/><text x="12" y="14.4" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" style="fill:var(--g)">?</text></svg>' +
    '</button>' +
    '<div class="tdwc-paneel" id="tdwc-paneel" role="dialog" aria-modal="false" aria-labelledby="tdwc-titel" hidden>' +
      '<div class="tdwc-kop"><h2 id="tdwc-titel">' + esc(t('titel')) + '</h2><button type="button" class="tdwc-x" aria-label="' + esc(t('sluit')) + '">&times;</button></div>' +
      '<div class="tdwc-log" aria-live="polite"></div>' +
      '<form class="tdwc-form" novalidate><label class="tdwf-sr" for="tdwc-in" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + esc(t('invoer')) + '</label>' +
        '<input id="tdwc-in" type="text" maxlength="300" autocomplete="off" placeholder="' + esc(t('invoer')) + '">' +
        '<button type="submit" class="tdwc-stuur" aria-label="' + esc(t('stuur')) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
      '<p class="tdwc-priv">' + esc(t('privacy')) + '</p>' +
    '</div>';
  document.body.appendChild(w);

  var bol = w.querySelector('.tdwc-bol'), paneel = w.querySelector('.tdwc-paneel'), log = w.querySelector('.tdwc-log'),
    form = w.querySelector('form'), inp = w.querySelector('#tdwc-in'), D = null, gestart = false;

  function openen() {
    paneel.hidden = false; bol.setAttribute('aria-expanded', 'true');
    if (!gestart) { gestart = true; start(); }
    inp.focus();
  }
  function sluiten() { paneel.hidden = true; bol.setAttribute('aria-expanded', 'false'); bol.focus(); }
  bol.addEventListener('click', function () { paneel.hidden ? openen() : sluiten(); });
  w.querySelector('.tdwc-x').addEventListener('click', sluiten);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) { e.preventDefault(); sluiten(); } });

  function bericht(html, jij) {
    var m = document.createElement('div'); m.className = 'tdwc-m' + (jij ? ' tdwc-jij' : ''); m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }

  function start() {
    var m = bericht('<p>' + esc(t('hallo')) + '</p>');
    F.laad(l).then(function (d) {
      D = d;
      var pop = d.vragen.filter(function (v) { return v.populair; });
      if (!pop.length) pop = d.vragen;
      m.insertAdjacentHTML('beforeend', '<div class="tdwc-rij">' + pop.slice(0, 3).map(sug).join('') + '</div>');
    }).catch(function () { m.insertAdjacentHTML('beforeend', '<p>' + esc(t('fout')) + '</p>' + F.contact(l)); });
  }
  function sug(v) { return '<button type="button" class="tdwc-sug" data-id="' + esc(v.id) + '">' + esc(v.vraag) + '</button>'; }

  function duimen(soort, id) {
    if (!C.worker) return ''; // zonder Worker tellen we niets
    return '<div class="tdwc-duim" data-soort="' + soort + '" data-id="' + esc(id || '') + '"><span>' + esc(t('nuttig')) + '</span>' +
      '<button type="button" data-w="1" aria-pressed="false" aria-label="' + esc(t('ja')) + '">👍</button>' +
      '<button type="button" data-w="-1" aria-pressed="false" aria-label="' + esc(t('nee')) + '">👎</button></div>';
  }

  function toonAntwoord(v, vraag) {
    var link = C.faqUrl + '#' + F.anker(v.id);
    bericht('<p class="tdwc-q">' + esc(v.vraag) + '</p>' + F.md(v.antwoord) +
      '<p><a href="' + esc(link) + '">' + esc(t('meer')) + '</a></p>' + duimen('faq', v.id) +
      (vraag ? '<p class="tdwc-lab"><button type="button" class="tdwc-link" data-niet="' + esc(vraag) + '" data-weg="' + esc(v.id) + '">' + esc(t('nietDit')) + '</button></p>' : ''));
  }

  function laag2(vraag, res, weg) {
    var top = res.filter(function (r) { return r.v.id !== weg; }).slice(0, 3);
    var h = '<p>' + esc(top.length ? t('bedoel') : t('niets')) + '</p>';
    if (top.length) h += '<div class="tdwc-rij">' + top.map(function (r) { return sug(r.v); }).join('') + '</div>';
    h += '<p style="margin-top:10px">' + esc(t('kanNiet')) + '</p>' + F.contact(l, vraag);
    if (C.worker) h += '<div class="tdwc-rij"><button type="button" class="tdwc-knop tdwc-licht" data-ai="' + esc(vraag) + '">' + esc(t('ai')) + '</button></div>';
    bericht(h);
  }

  function vraagStellen(vraag) {
    vraag = vraag.trim(); if (!vraag) return;
    bericht('<p>' + esc(vraag) + '</p>', true);
    if (vraag.length > 300) { bericht('<p>' + esc(t('teLang')) + '</p>'); return; }
    var go = function (d) {
      var res = F.zoek(d, vraag);
      if (res.length && res[0].s >= F.GOED) toonAntwoord(res[0].v, vraag);
      else laag2(vraag, res);
    };
    D ? go(D) : F.laad(l).then(function (d) { D = d; go(d); }).catch(function () { laag2(vraag, []); });
  }

  function vraagAI(vraag, knop) {
    knop.disabled = true;
    var b = bericht('<p class="tdwc-bezig" aria-label="' + esc(t('aiBezig')) + '"><span></span><span></span><span></span></p>');
    F.post('/vraag', { vraag: vraag, taal: l }).then(function (j) {
      b.remove();
      if (j.antwoord) {
        bericht(F.md(j.antwoord) + '<p class="tdwc-lab">' + esc(t('aiLabel')) + '</p>' + (j.beantwoord === false ? F.contact(l, vraag) : '') + duimen('ai', j.id || ''));
      } else {
        bericht('<p>' + esc(j.tekst || t('aiFout')) + '</p>' + F.contact(l, vraag));
      }
    }).catch(function () {
      b.remove(); bericht('<p>' + esc(t('aiFout')) + '</p>' + F.contact(l, vraag));
    });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value; inp.value = ''; vraagStellen(v); });
  log.addEventListener('click', function (e) {
    var s = e.target.closest('.tdwc-sug');
    if (s && D) { var v = D.vragen.filter(function (x) { return x.id === s.getAttribute('data-id'); })[0]; if (v) { bericht('<p>' + esc(v.vraag) + '</p>', true); toonAntwoord(v); } return; }
    var n = e.target.closest('[data-niet]');
    if (n) { n.disabled = true; var q = n.getAttribute('data-niet'); laag2(q, D ? F.zoek(D, q) : [], n.getAttribute('data-weg')); return; }
    var a = e.target.closest('[data-ai]');
    if (a) { vraagAI(a.getAttribute('data-ai'), a); return; }
    var d = e.target.closest('.tdwc-duim button');
    if (d) {
      var box = d.parentNode;
      [].forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; x.setAttribute('aria-pressed', x === d ? 'true' : 'false'); });
      box.firstChild.textContent = t('dank');
      F.post('/duim', { soort: box.getAttribute('data-soort'), id: box.getAttribute('data-id'), waarde: +d.getAttribute('data-w') }).catch(function () {});
    }
  });
})();
