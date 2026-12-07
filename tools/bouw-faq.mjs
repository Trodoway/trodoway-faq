// Bouwt data/faq-<taal>.json uit bron/faq-<taal>.json en vult de placeholders in (nu alleen {stroom_kwh}).
// Weigert te bouwen als het stroomtarief in instellingen.json verschilt van energie_tarief_kwh (STANDAARD)
// in het boekingssysteem: website/boeking/worker/src/regels.js. Zie LEESMIJ.md.
//
//   node tools/bouw-faq.mjs           bouwen (schrijft data/)
//   node tools/bouw-faq.mjs --check   alleen controleren (schrijft niets; faalt als data/ niet klopt)
//
// Waar staat regels.js? Omgevingsvariabele TDW_REGELS, anders zoekt het script omhoog vanaf deze repo
// naar boeking/worker/src/regels.js (zoals in de OneDrive-map Tro Do Way/website). Niet gevonden = weigeren.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TALEN = ['nl', 'fr', 'en', 'de'];

/* Bedrag per taal opmaken: NL "€ 0,60", FR/DE "0,60 €", EN "€0.60". */
export function bedrag(waarde, taal) {
  const n = Number(waarde);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`Ongeldig bedrag: ${waarde}`);
  const komma = n.toFixed(2).replace('.', ',');
  if (taal === 'nl') return '€ ' + komma;
  if (taal === 'en') return '€' + n.toFixed(2);
  return komma + ' €'; // fr, de
}

export function zoekRegels(start = ROOT) {
  if (process.env.TDW_REGELS) return path.resolve(process.env.TDW_REGELS);
  let d = start;
  for (;;) {
    for (const p of ['boeking/worker/src/regels.js', 'website/boeking/worker/src/regels.js']) {
      const f = path.join(d, p);
      if (fs.existsSync(f)) return f;
    }
    const op = path.dirname(d);
    if (op === d) return null;
    d = op;
  }
}

export async function tariefUitRegels(bestand) {
  if (!bestand || !fs.existsSync(bestand)) {
    throw new Error('regels.js van het boekingssysteem niet gevonden. Zet TDW_REGELS=<pad naar website/boeking/worker/src/regels.js>. Bouwen geweigerd.');
  }
  const m = await import(pathToFileURL(bestand).href + '?t=' + Date.now());
  const v = m.STANDAARD && m.STANDAARD.energie_tarief_kwh;
  if (v == null) throw new Error(`Geen STANDAARD.energie_tarief_kwh in ${bestand}. Bouwen geweigerd.`);
  return v;
}

export function vul(tekst, waarden, naam) {
  const onbekend = new Set();
  const uit = tekst.replace(/\{([a-z_]+)\}/g, (m, k) => {
    if (waarden[k] == null) { onbekend.add(k); return m; }
    // waarde komt in een JSON-string terecht: escapen
    return JSON.stringify(String(waarden[k])).slice(1, -1);
  });
  if (onbekend.size) throw new Error(`${naam}: onbekende placeholder(s) ${[...onbekend].map((k) => '{' + k + '}').join(', ')}`);
  JSON.parse(uit); // moet geldige JSON blijven
  return uit;
}

export async function bouw({ root = ROOT, regels = zoekRegels(root) } = {}) {
  const inst = JSON.parse(fs.readFileSync(path.join(root, 'instellingen.json'), 'utf8'));
  const tarief = await tariefUitRegels(regels);
  if (Number(inst.stroom_kwh) !== Number(tarief)) {
    throw new Error(`Stroomtarief verschilt: instellingen.json stroom_kwh = ${inst.stroom_kwh}, boekingssysteem energie_tarief_kwh = ${tarief} (${regels}). Pas instellingen.json aan (bron = boekingssysteem). Bouwen geweigerd.`);
  }
  const uit = {};
  for (const l of TALEN) {
    const bron = path.join(root, 'bron', `faq-${l}.json`);
    if (!fs.existsSync(bron)) continue;
    const tekst = fs.readFileSync(bron, 'utf8').replace(/\r\n/g, '\n');
    uit[l] = vul(tekst, { stroom_kwh: bedrag(inst.stroom_kwh, l) }, `bron/faq-${l}.json`);
  }
  return { uit, tarief, regels };
}

async function main() {
  const check = process.argv.includes('--check');
  const { uit, tarief, regels } = await bouw();
  const fout = [];
  for (const [l, tekst] of Object.entries(uit)) {
    const doel = path.join(ROOT, 'data', `faq-${l}.json`);
    const nu = fs.existsSync(doel) ? fs.readFileSync(doel, 'utf8').replace(/\r\n/g, '\n') : null;
    if (nu === tekst) continue;
    if (check) fout.push(`data/faq-${l}.json komt niet overeen met bron/faq-${l}.json (met de hand gewijzigd? Wijzig bron/ en bouw opnieuw).`);
    else { fs.writeFileSync(doel, tekst); console.log(`geschreven: data/faq-${l}.json`); }
  }
  if (fout.length) { console.error(fout.join('\n')); process.exit(1); }
  console.log(`OK: stroomtarief ${tarief} (uit ${path.relative(ROOT, regels)}), ${Object.keys(uit).length} talen${check ? ', data/ klopt' : ''}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error('FOUT: ' + e.message); process.exit(1); });
}
