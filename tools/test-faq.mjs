// Tests voor het centrale stroomtarief in de FAQ.   node tools/test-faq.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { ROOT, TALEN, bedrag, bouw, vul } from './bouw-faq.mjs';

let ok = 0, fout = 0;
async function t(naam, f) {
  try { await f(); ok++; console.log('OK   ' + naam); } catch (e) { fout++; console.log('FOUT ' + naam + '\n     ' + e.message); }
}
function tijdelijkeRegels(waarde) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tdw-regels-'));
  const f = path.join(d, 'regels.mjs');
  fs.writeFileSync(f, `export const STANDAARD = { energie_tarief_kwh: ${JSON.stringify(waarde)} };\n`);
  return f;
}

await t('opmaak per taal (0.6)', () => {
  assert.equal(bedrag('0.6', 'nl'), '€ 0,60');
  assert.equal(bedrag('0.6', 'fr'), '0,60 €');
  assert.equal(bedrag('0.6', 'de'), '0,60 €');
  assert.equal(bedrag('0.6', 'en'), '€0.60');
});
await t('opmaak per taal (0.75 en 1)', () => {
  assert.equal(bedrag(0.75, 'nl'), '€ 0,75');
  assert.equal(bedrag('1', 'en'), '€1.00');
  assert.throws(() => bedrag('abc', 'nl'));
});
await t('bron/ bevat geen getypt bedrag, wel 1x {stroom_kwh} per taal', () => {
  for (const l of TALEN) {
    const s = fs.readFileSync(path.join(ROOT, 'bron', `faq-${l}.json`), 'utf8');
    assert.equal(s.split('{stroom_kwh}').length - 1, 1, l);
    assert.ok(!/0[,.]60/.test(s), l + ': bedrag nog getypt');
  }
});
await t('data/ = bouw(bron/) met het echte regels.js (instellingen = boekingssysteem)', async () => {
  const { uit } = await bouw();
  for (const l of TALEN) {
    const nu = fs.readFileSync(path.join(ROOT, 'data', `faq-${l}.json`), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(nu, uit[l], `data/faq-${l}.json wijkt af`);
  }
});
await t('stroomantwoord bevat het opgemaakte bedrag in elke taal', async () => {
  const { uit } = await bouw();
  const inst = JSON.parse(fs.readFileSync(path.join(ROOT, 'instellingen.json'), 'utf8'));
  for (const l of TALEN) {
    const v = JSON.parse(uit[l]).vragen.find((x) => x.id === 'stroom');
    assert.ok(v.antwoord.includes(bedrag(inst.stroom_kwh, l)), l);
  }
});
await t('weigert als regels.js een ander tarief heeft (0.7)', async () => {
  await assert.rejects(bouw({ regels: tijdelijkeRegels('0.7') }), /verschilt.*Bouwen geweigerd/s);
});
await t('weigert zonder regels.js', async () => {
  await assert.rejects(bouw({ regels: path.join(os.tmpdir(), 'bestaat-niet', 'regels.js') }), /niet gevonden/);
});
await t('aanvaardt hetzelfde tarief in andere schrijfwijze (0.60)', async () => {
  const { tarief } = await bouw({ regels: tijdelijkeRegels('0.60') });
  assert.equal(Number(tarief), 0.6);
});
await t('weigert een onbekende placeholder', () => {
  assert.throws(() => vul('{"a":"{prijs_x}"}', { stroom_kwh: '€ 0,60' }, 'test'), /onbekende placeholder/);
});

console.log(fout ? `${fout} test(s) mislukt, ${ok} geslaagd` : `Alle ${ok} tests geslaagd`);
process.exit(fout ? 1 : 0);
