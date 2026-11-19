import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const url = new URL('../../prototype/index.html#/run/run-801', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.HUB_CHROME_PATH });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

const cases = [
  ['percurso do exemplo', () => {}, { certification: 'linked', derivation: 'linked', pr: 'linked', application: 'linked', Produção: 'linked', Homologação: 'unknown' }],
  ['JFrog entregou outro manifesto', () => { acquisition.receivedDigest = dg('ffff'); }, { certification: 'blocked', derivation: 'unknown', pr: 'unknown', application: 'unknown', Produção: 'unknown' }],
  ['origem oficial publicou outro digest', () => { discoveries.find(item => item.run === 'run-801').candidate.digest = dg('eeee'); }, { certification: 'blocked', derivation: 'unknown' }],
  ['entrada em outra plataforma', () => { runById('run-801').input.platform = 'linux/arm64'; }, { certification: 'blocked', derivation: 'unknown' }],
  ['JFrog em outra plataforma', () => { acquisition.platform = 'linux/arm64'; }, { certification: 'blocked', derivation: 'unknown' }],
  ['aquisição sem os dois digests', () => { acquisition.receivedDigest = null; runById('run-801').input.digest = null; }, { certification: 'unknown', derivation: 'unknown' }],
  ['decisão da certificação bloqueou', () => { imageById('cert-ubi9').gate = 'blocked'; }, { certification: 'blocked', derivation: 'unknown', pr: 'unknown' }],
  ['publicação da certificada ausente', () => { imageById('cert-ubi9').published = false; }, { certification: 'unknown', derivation: 'unknown' }],
  ['build da derivada resolveu outro pai', () => { runById('run-841').input.digest = dg('ffff'); }, { derivation: 'blocked', pr: 'unknown', application: 'unknown' }],
  ['decisão da derivada bloqueou', () => { imageById('java21-17').gate = 'blocked'; }, { derivation: 'blocked', pr: 'unknown' }],
  ['PR aberto', () => { consumerChange.state = 'open'; consumerChange.merged = null; }, { pr: 'open', application: 'unknown', Produção: 'unknown' }],
  ['merge sem data observada', () => { consumerChange.merged = null; }, { pr: 'unknown', application: 'unknown' }],
  ['FROM atual mudou após o merge', () => { consumers[0].declared = 'outra:versão'; }, { pr: 'linked', application: 'linked' }],
  ['promoção posterior do mesmo digest', () => {
    const later = structuredClone(catalogPromotions.find(item => item.image === 'cert-ubi9'));
    later.order += 1;
    later.receipt.id = 'ECR-ubi9-r2';
    later.receipt.tag = '9.6-r2';
    catalogPromotions.unshift(later);
  }, { certification: 'linked', derivation: 'linked' }],
  ['PR sem registro', () => { consumerChange.pr = null; }, { pr: 'unknown', application: 'unknown' }],
  ['commit do merge diferente do build', () => { runById('run-601').commit = 'outro'; }, { pr: 'linked', application: 'blocked', Produção: 'unknown' }],
  ['CI do consumidor resolveu outro pai', () => { runById('run-601').input.digest = dg('eeee'); }, { application: 'blocked', Produção: 'unknown' }],
  ['runtime de outra imagem', () => { consumers[0].deployed = dg('eeee'); }, { application: 'linked', Produção: 'different' }],
  ['runtime com observação atual', () => { consumers[0].fresh = 'fresh'; }, { Produção: 'linked' }],
  ['runtime sem coleta datada', () => { consumers[0].observed = null; }, { application: 'linked', Produção: 'unknown' }],
  ['merge sem coleta de runtime', () => { consumers[0].deployed = null; }, { pr: 'linked', application: 'linked', Produção: 'unknown' }],
  ['entrada ausente', () => { runById('run-841').input = null; }, { derivation: 'unknown', pr: 'unknown' }],
  ['observação de aquisição sem descoberta', () => { discoveries.find(item => item.run === 'run-801').run = null; }, { certification: 'unknown', derivation: 'unknown' }],
];

try {
  await page.goto(url.href);
  for (const [name, mutate, expected] of cases) {
    await page.reload();
    await page.evaluate(mutate);
    await page.evaluate(() => render());
    const path = page.locator('#delivery-path');
    for (const [step, status] of Object.entries(expected)) {
      const selector = ['Produção', 'Homologação'].includes(step) ? 'data-environment' : 'data-stage';
      const item = path.locator('[' + selector + '="' + step + '"]');
      assert.equal(await item.getAttribute('data-state'), status, name + ' · ' + step);
      assert.ok((await item.innerText()).trim(), name);
    }
    if (expected.certification && expected.certification !== 'linked') {
      assert.equal(await path.locator('[data-ecr-tag]').count(), 0, name);
      assert.doesNotMatch(await path.locator('[data-stage="certification"]').innerText(), /aprovação do gate|Gate de certificação aprovado/i, name);
    }
    if (name === 'promoção posterior do mesmo digest') {
      assert.equal(await path.locator('[data-ecr-tag]').innerText(), 'ubi9/minimal:9.6-r1', name);
    }
    if (name === 'runtime com observação atual') {
      assert.doesNotMatch(await path.locator('[data-environment="Produção"]').innerText(), /desatualizada/i);
    }
    if (name === 'FROM atual mudou após o merge') {
      assert.doesNotMatch(await path.locator('[data-stage="pr"]').innerText(), /outra:versão/);
    }
    if (expected.Produção === 'different') {
      assert.match(await path.locator('[data-environment="Produção"]').innerText(), /divergente|diferente/i, name);
      assert.match(await path.locator('[data-environment="Produção"] code').innerText(), /eeee/, name);
    }
  }
  assert.deepEqual(errors, []);
  console.log(cases.length + ' cenários sintéticos de entrega verificados no navegador.');
} finally {
  await browser.close();
}
