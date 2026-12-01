/* Tro Do Way - FAQ-kern (CONCEPT 1-12-2026, niet live).
   Gedeeld door de FAQ-pagina (widget/faq.html) en het chatbolletje (widget/chat.js):
   instellingen, teksten, data laden, eenvoudige opmaak (**vet**, [link](url)) en het zoeken (tikfouten mogen).
   Geen frameworks, geen externe bibliotheken. */
(function () {
  if (window.TDWFaq) return;

  /* ---- Instellingen. De loader kan ze overschrijven via window.TDW_FAQ_CFG = {...}. ---- */
  var CFG = {
    basis: 'https://trodoway.github.io/trodoway-faq/', // GitHub Pages-map (met / op het eind)
    data: '',            // optioneel volledig pad naar de data, {taal} wordt ingevuld (voor testen)
    worker: '',          // URL van de Cloudflare Worker, bv. https://tdw-faq.<account>.workers.dev ; leeg = laag 3 uit
    faqUrl: '/faq',      // pagina met de volledige FAQ (link onder chatantwoorden)
    mail: 'info@trodoway.be',
    whatsapp: '',        // PLACEHOLDER: WhatsApp-nummer in internationaal formaat zonder + of spaties (bv. 32470123456). Leeg = belknop.
    tel: '+3261395293',
    talen: ['nl', 'fr', 'en', 'de']
  };
  var o = window.TDW_FAQ_CFG || {};
  for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) CFG[k] = o[k];

  /* ---- Teksten van de widget zelf (de vragen staan in faq-<taal>.json). ---- */
  var T = {
    nl: {
      zoek: 'Zoek in de veelgestelde vragen', zoekPh: 'Bv. inchecken, hond, brood…', alles: 'Alles',
      geenRes: 'Geen vragen gevonden voor je zoekopdracht.', nietGevonden: 'Staat je vraag er niet bij?',
      mail: 'Stuur ons een bericht', wa: 'WhatsApp', bel: 'Bel ons', laden: 'Vragen laden…',
      fout: 'De veelgestelde vragen konden niet geladen worden.', melding: 'Let op',
      bubbel: 'Vragen? Chat met ons', titel: 'Vragen over je verblijf?', sluit: 'Sluiten',
      hallo: 'Hoi! Stel je vraag, dan zoek ik het antwoord in onze veelgestelde vragen.',
      invoer: 'Typ je vraag', stuur: 'Verstuur',
      bedoel: 'Daar vond ik geen duidelijk antwoord op. Bedoel je misschien:',
      niets: 'Daar vond ik niets over in onze veelgestelde vragen.',
      kanNiet: 'Je kunt ons ook altijd een bericht sturen:',
      ai: 'Vraag het aan onze assistent', aiBezig: 'Even nadenken…',
      aiLabel: 'Antwoord van onze digitale assistent op basis van onze FAQ. Twijfel je? Stuur ons gerust een bericht.',
      aiFout: 'Onze assistent is nu even niet bereikbaar. Stuur ons gerust een bericht.',
      nietDit: 'Niet wat je zocht?', meer: 'Bekijk op de FAQ-pagina', nuttig: 'Was dit nuttig?',
      ja: 'Ja, nuttig', nee: 'Nee, niet nuttig', dank: 'Bedankt!',
      privacy: 'Je vraag wordt in je browser gezocht. Pas als je op "Vraag het aan onze assistent" klikt, gaat alleen de vraagtekst naar onze AI-assistent (Anthropic); onbeantwoorde vragen bewaren we anoniem. Typ geen persoonsgegevens.',
      teLang: 'Je vraag is te lang (max. 300 tekens).',
      onderwerp: 'Vraag via de website'
    },
    fr: {
      zoek: 'Rechercher dans la FAQ', zoekPh: 'P. ex. arrivée, chien, pain…', alles: 'Tout',
      geenRes: 'Aucune question trouvée.', nietGevonden: 'Votre question n’y figure pas ?',
      mail: 'Envoyez-nous un message', wa: 'WhatsApp', bel: 'Appelez-nous', laden: 'Chargement…',
      fout: 'Impossible de charger la FAQ.', melding: 'Attention',
      bubbel: 'Des questions ? Discutez avec nous', titel: 'Une question sur votre séjour ?', sluit: 'Fermer',
      hallo: 'Bonjour ! Posez votre question, je cherche la réponse dans notre FAQ.',
      invoer: 'Tapez votre question', stuur: 'Envoyer',
      bedoel: 'Je n’ai pas trouvé de réponse claire. Vouliez-vous dire :',
      niets: 'Je n’ai rien trouvé à ce sujet dans notre FAQ.',
      kanNiet: 'Vous pouvez aussi toujours nous écrire :',
      ai: 'Demander à notre assistant', aiBezig: 'Un instant…',
      aiLabel: 'Réponse de notre assistant numérique, basée sur notre FAQ. Un doute ? Écrivez-nous.',
      aiFout: 'Notre assistant est momentanément indisponible. N’hésitez pas à nous écrire.',
      nietDit: 'Ce n’est pas ce que vous cherchiez ?', meer: 'Voir dans la FAQ', nuttig: 'Cette réponse vous a-t-elle aidé ?',
      ja: 'Oui, utile', nee: 'Non, pas utile', dank: 'Merci !',
      privacy: 'Votre question est d’abord recherchée uniquement dans votre navigateur. Si vous cliquez sur « Demander à notre assistant », elle est envoyée (sans nom ni autres données) à notre assistant IA (Anthropic). Les questions sans réponse sont conservées anonymement pour améliorer la FAQ. N’indiquez pas de données personnelles.',
      teLang: 'Votre question est trop longue (max. 300 caractères).',
      onderwerp: 'Question via le site'
    },
    en: {
      zoek: 'Search the FAQ', zoekPh: 'E.g. check-in, dog, bread…', alles: 'All',
      geenRes: 'No questions found.', nietGevonden: 'Can’t find your question?',
      mail: 'Send us a message', wa: 'WhatsApp', bel: 'Call us', laden: 'Loading…',
      fout: 'The FAQ could not be loaded.', melding: 'Please note',
      bubbel: 'Questions? Chat with us', titel: 'Questions about your stay?', sluit: 'Close',
      hallo: 'Hi! Ask your question and I’ll look for the answer in our FAQ.',
      invoer: 'Type your question', stuur: 'Send',
      bedoel: 'I couldn’t find a clear answer. Did you mean:',
      niets: 'I couldn’t find anything about that in our FAQ.',
      kanNiet: 'You can always send us a message:',
      ai: 'Ask our assistant', aiBezig: 'Thinking…',
      aiLabel: 'Answer from our digital assistant, based on our FAQ. Not sure? Feel free to message us.',
      aiFout: 'Our assistant is unavailable right now. Feel free to message us.',
      nietDit: 'Not what you were looking for?', meer: 'View in the FAQ', nuttig: 'Was this helpful?',
      ja: 'Yes, helpful', nee: 'No, not helpful', dank: 'Thanks!',
      privacy: 'Your question is first searched only in your browser. If you click “Ask our assistant”, it is sent (without your name or other details) to our AI assistant (Anthropic). Unanswered questions are stored anonymously to improve the FAQ. Please don’t type personal details.',
      teLang: 'Your question is too long (max. 300 characters).',
      onderwerp: 'Question via the website'
    },
    de: {
      zoek: 'In den häufigen Fragen suchen', zoekPh: 'Z. B. Ankunft, Hund, Brot…', alles: 'Alle',
      geenRes: 'Keine Fragen gefunden.', nietGevonden: 'Ihre Frage ist nicht dabei?',
      mail: 'Schreiben Sie uns', wa: 'WhatsApp', bel: 'Rufen Sie uns an', laden: 'Wird geladen…',
      fout: 'Die FAQ konnte nicht geladen werden.', melding: 'Hinweis',
      bubbel: 'Fragen? Chatten Sie mit uns', titel: 'Fragen zu Ihrem Aufenthalt?', sluit: 'Schließen',
      hallo: 'Hallo! Stellen Sie Ihre Frage, ich suche die Antwort in unserer FAQ.',
      invoer: 'Ihre Frage', stuur: 'Senden',
      bedoel: 'Ich habe keine eindeutige Antwort gefunden. Meinten Sie:',
      niets: 'Dazu habe ich in unserer FAQ nichts gefunden.',
      kanNiet: 'Sie können uns auch jederzeit schreiben:',
      ai: 'Unseren Assistenten fragen', aiBezig: 'Einen Moment…',
      aiLabel: 'Antwort unseres digitalen Assistenten auf Basis unserer FAQ. Unsicher? Schreiben Sie uns gern.',
      aiFout: 'Unser Assistent ist gerade nicht erreichbar. Schreiben Sie uns gern.',
      nietDit: 'Nicht das Gesuchte?', meer: 'In der FAQ ansehen', nuttig: 'War das hilfreich?',
      ja: 'Ja, hilfreich', nee: 'Nein, nicht hilfreich', dank: 'Danke!',
      privacy: 'Ihre Frage wird zuerst nur in Ihrem Browser gesucht. Klicken Sie auf „Unseren Assistenten fragen“, wird sie (ohne Namen oder andere Daten) an unseren KI-Assistenten (Anthropic) gesendet. Unbeantwortete Fragen speichern wir anonym, um die FAQ zu verbessern. Bitte keine persönlichen Daten eingeben.',
      teLang: 'Ihre Frage ist zu lang (max. 300 Zeichen).',
      onderwerp: 'Frage über die Website'
    }
  };
  function t(l, key) { return (T[l] || T.nl)[key] || T.nl[key] || key; }

  /* Taal: data-taal op het blok, anders <html lang>, anders nl. */
  function taal(el) {
    var l = ((el && el.getAttribute('data-taal')) || document.documentElement.lang || 'nl').slice(0, 2).toLowerCase();
    return CFG.talen.indexOf(l) >= 0 ? l : 'nl';
  }

  /* ---- Data laden: faq-<taal>.json; bestaat die (nog) niet, dan de NL-versie. ---- */
  var cache = {};
  function url(l) { return CFG.data ? CFG.data.replace('{taal}', l) : CFG.basis + 'data/faq-' + l + '.json'; }
  function haal(u) {
    return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function laad(l) {
    if (!cache[l]) {
      cache[l] = haal(url(l)).catch(function (e) {
        if (l === 'nl') throw e;
        return haal(url('nl'));
      }).then(bereid);
      cache[l].catch(function () { delete cache[l]; });
    }
    return cache[l];
  }
  function vandaag() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  /* Verlopen meldingen eruit, zoekindex per vraag klaarzetten. */
  function bereid(d) {
    var nu = vandaag();
    d.meldingen = (d.meldingen || []).filter(function (m) { return m && m.tekst && (!m.tot || m.tot >= nu) && (!m.van || m.van <= nu); });
    d.categorieen = d.categorieen || [];
    d.vragen = (d.vragen || []).filter(function (v) { return v && v.id && v.vraag && v.antwoord; });
    d.vragen.forEach(function (v) {
      v._v = woorden(v.vraag);
      v._t = (v.trefwoorden || []).map(norm).filter(Boolean);
      v._tw = woorden((v.trefwoorden || []).join(' '));
      v._a = woorden(tekst(v.antwoord));
      v._n = norm(v.vraag);
    });
    return d;
  }

  /* ---- Opmaak: alleen **vet**, [tekst](url) en alinea's. Alles wordt eerst ge-escaped. ---- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function veiligeUrl(u) { return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u) ? u : ''; }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, txt, u) {
      u = veiligeUrl(u.replace(/&amp;/g, '&'));
      if (!u) return txt;
      var ext = /^https?:/i.test(u) && !/^https?:\/\/(www\.)?trodoway\.be/i.test(u);
      return '<a href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>';
    });
    return s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  function md(s) {
    return String(s || '').split(/\n{2,}/).map(function (p) { return '<p>' + inline(p.trim()) + '</p>'; }).join('');
  }
  /* Platte tekst (voor zoeken en JSON-LD). */
  function tekst(s) {
    return String(s || '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s*\n+\s*/g, ' ').trim();
  }

  /* ---- Zoeken: eigen kleine scorer (geen Fuse.js nodig). ----
     Per zoekwoord het beste woord in vraag (x3), trefwoorden (x3) of antwoord (x1);
     gelijk = 1, begint met = 0.85, 1 tikfout (2 bij lange woorden) = 0.7. */
  var STOP = ('de het een en of in op aan te van voor met is zijn ben je jij u uw ik mijn we wij er dat die dit wat hoe waar wanneer kan kun kunnen mag mogen moet ook nog al mee bij om tot naar over hebben heb heeft wordt worden niet geen'
    + ' le la les un une des et ou en au aux du de est sont je tu il nous vous mon ma mes est-ce que qui quoi comment quand peut puis pour avec dans sur pas'
    + ' the a an and or of to in on at for with is are am i you my we can could do does how what when where which there it be may'
    + ' der die das ein eine und oder ist sind ich du sie wir kann können wie was wann wo mit für auf im am zu').split(' ');
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function woorden(s) {
    return norm(s).split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0; });
  }
  function afstand(a, b, max) { // Levenshtein met vroege stop
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var v0 = [], v1 = [], i, j;
    for (j = 0; j <= b.length; j++) v0[j] = j;
    for (i = 0; i < a.length; i++) {
      v1[0] = i + 1; var min = v1[0];
      for (j = 0; j < b.length; j++) {
        v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + (a[i] === b[j] ? 0 : 1));
        if (v1[j + 1] < min) min = v1[j + 1];
      }
      if (min > max) return max + 1;
      var tmp = v0; v0 = v1; v1 = tmp;
    }
    return v0[b.length];
  }
  function lijk(q, w) {
    if (q === w) return 1;
    var kort = Math.min(q.length, w.length), lang = Math.max(q.length, w.length);
    // begint met: alleen als het kortste woord minstens 4 tekens en 60% van het langste is (hond/honden ja, auto/autorise nee)
    if (kort >= 4 && kort / lang >= 0.6 && (w.indexOf(q) === 0 || q.indexOf(w) === 0)) return 0.85;
    if (kort >= 4) { var max = kort >= 7 ? 2 : 1; if (afstand(q, w, max) <= max) return 0.7; }
    else if (kort === 3 && lang <= 4 && q[0] === w[0] && afstand(q, w, 1) <= 1) return 0.6; // hnd -> hond
    return 0;
  }
  function beste(q, lijst) { var b = 0; for (var i = 0; i < lijst.length && b < 1; i++) { var s = lijk(q, lijst[i]); if (s > b) b = s; } return b; }
  /* Geeft [{v: vraag, s: score 0..1}] gesorteerd, hoogste eerst. */
  function zoek(d, vraag) {
    var q = woorden(vraag), nq = norm(vraag);
    if (!q.length) return [];
    return d.vragen.map(function (v) {
      var som = 0;
      q.forEach(function (w) { som += Math.max(3 * beste(w, v._v), 3 * beste(w, v._tw), beste(w, v._a)); });
      var s = som / (3 * q.length);
      v._t.forEach(function (tw) { if (tw.length > 3 && (' ' + nq + ' ').indexOf(' ' + tw + ' ') >= 0) s += 0.25; });
      if (nq.length > 8 && v._n.indexOf(nq) >= 0) s += 0.3;
      return { v: v, s: s }; // bonussen kunnen s boven 1 brengen: hoger = beter
    }).filter(function (r) { return r.s > 0.12; }).sort(function (a, b) { return b.s - a.s; });
  }
  var GOED = 0.5; // vanaf deze score tonen we het antwoord meteen

  /* ---- Contactknoppen (mail, WhatsApp of bellen). ---- */
  function contact(l, vraag) {
    var body = vraag ? '?subject=' + encodeURIComponent(t(l, 'onderwerp')) + '&body=' + encodeURIComponent(vraag) : '';
    var h = '<a class="tdwf-knop" href="mailto:' + CFG.mail + body + '">' + esc(t(l, 'mail')) + '</a>';
    if (CFG.whatsapp) h += '<a class="tdwf-knop" href="https://wa.me/' + encodeURIComponent(CFG.whatsapp) + (vraag ? '?text=' + encodeURIComponent(vraag) : '') + '" target="_blank" rel="noopener">' + esc(t(l, 'wa')) + '</a>';
    else h += '<a class="tdwf-knop" href="tel:' + CFG.tel + '">' + esc(t(l, 'bel')) + '</a>';
    return '<div class="tdwf-contact">' + h + '</div>';
  }

  /* ---- Laag 3: Worker. ---- */
  function post(pad, data) {
    return fetch(CFG.worker.replace(/\/$/, '') + pad, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
  }

  window.TDWFaq = {
    CFG: CFG, t: t, taal: taal, laad: laad, zoek: zoek, GOED: GOED, md: md, inline: inline, tekst: tekst,
    esc: esc, contact: contact, post: post, anker: function (id) { return 'faq-' + id; }
  };
})();
