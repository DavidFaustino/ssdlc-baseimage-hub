import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const entry = new URL('../../prototype/index.html', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.HUB_CHROME_PATH });
const failed = [];

async function scenario(name, run) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(entry.href + '#/images');
    await run(page);
    assert.deepEqual(errors, []);
    console.log('OK', name);
  } catch (error) {
    failed.push(name);
    console.error('FALHOU', name, error.message);
  } finally {
    await context.close();
  }
}

const card = (page, line, field) => page.locator('[data-line="' + line + '"] [data-' + field + ']');
const latest = (page, line) => card(page, line, 'certified').innerText();

try {
  for (const [field, value] of [['gate', 'blocked'], ['gate', 'unknown'], ['published', false]]) {
    await scenario('Gate e publicação independentes · ' + field + '=' + value, async page => {
      await page.evaluate(([key, result]) => {
        imageById('cert-ubi9')[key] = result;
        render();
      }, [field, value]);
      assert.doesNotMatch(await latest(page, 'ubi9'), /9\.6-r1|sha256:/i);
    });
  }

  await scenario('Node 24 histórico identifica decisão e recibo para o digest', async page => {
    assert.match(await latest(page, 'node24'), /DEC-node24-r3/);
    assert.match(await latest(page, 'node24'), /ECR-node24-r3/);
    await page.evaluate(() => {
      catalogPromotions.find(p => p.line === 'node24').receipt.digest = dg('dead');
      render();
    });
    assert.doesNotMatch(await latest(page, 'node24'), /debian12-r3|sha256:/i);
  });

  await scenario('Ordem de promoção dentro da linha e da plataforma', async page => {
    await page.evaluate(() => {
      const valid = catalogPromotions.find(p => p.line === 'node24');
      const later = structuredClone(valid);
      later.order += 1;
      later.receipt.tag = 'debian12-r4';
      const foreign = structuredClone(later);
      foreign.order += 1;
      foreign.platform = 'linux/arm64';
      foreign.receipt.tag = 'indevida';
      catalogPromotions.unshift(foreign, later);
      render();
    });
    assert.match(await latest(page, 'node24'), /debian12-r4/);
    assert.doesNotMatch(await latest(page, 'node22'), /debian12-r4/);
    await page.evaluate(() => {
      catalogPromotions.find(p => p.receipt.tag === 'debian12-r4').receipt.confirmed = false;
      render();
    });
    assert.match(await latest(page, 'node24'), /debian12-r3/);
  });

  await scenario('A última consulta é escolhida por instante e falha deixa disponibilidade indeterminada', async page => {
    await page.evaluate(() => {
      const initial = discoveries.find(e => e.line === 'node22');
      discoveries.push({...initial, kind: 'query-error', observedAt: '2026-11-19T06:00:00-03:00', time: '06:00',
        title: 'Falha na consulta', note: 'A origem não respondeu.'});
      render();
    });
    assert.match(await card(page, 'node22', 'candidate').innerText(), /indeterminada|desconhecida/i);
    assert.match(await latest(page, 'node22'), /debian12-r1/);
    await page.goto(entry.href + '#/operation');
    assert.equal(await page.locator('[data-opportunity="waiting-upstream"]').count(), 0);
    assert.equal(await page.locator('[data-opportunity="query-error"]').count(), 1);
  });

  await scenario('Uma tentativa mais recente supera a candidata sem tentativa', async page => {
    await page.evaluate(() => {
      const initial = discoveries.find(e => e.line === 'node22');
      const origin = imageById('cert-distroless').origin;
      discoveries.push({...initial, kind: 'candidate', observedAt: '2026-11-19T06:00:00-03:00', time: '06:00',
        run: 'run-802', candidate: {...origin}, title: 'Candidata encaminhada', note: 'Nova consulta.'});
      render();
    });
    const candidate = card(page, 'node22', 'candidate');
    assert.equal(await candidate.locator('a[href*="run-802"]').count(), 1);
    assert.match(await candidate.innerText(), /correção.*(verific|comprov|confirm)/i);
    assert.doesNotMatch(await candidate.innerText(), /sem novo digest|sem tentativa/i);
  });

  await scenario('Operação → Node 24 → voltar preserva família e filtros', async page => {
    await page.goto(entry.href + '#/images?family=all&status=blocked&search=java');
    await page.goto(entry.href + '#/operation');
    await page.getByRole('link', {name: /Consultar Node 24/}).click();
    await page.waitForFunction(() => document.activeElement?.id === 'line-node24');
    assert.equal(await page.locator('#search').inputValue(), 'java');
    assert.equal(await page.locator('#status-filter').inputValue(), 'blocked');
    await page.goBack();
    assert.equal(await page.locator('#family').inputValue(), 'all');
    assert.equal(await page.locator('[data-opportunity="candidate"]').count(), 1);
    await page.locator('#family').selectOption('distroless');
    await page.getByRole('link', {name: /Consultar Node 24/}).click();
    await page.locator('[data-back]').click();
    assert.equal(await page.locator('#family').inputValue(), 'distroless');
    assert.equal(await page.locator('[data-opportunity="candidate"]').count(), 0);
  });

  await scenario('Editar a busca no catálogo mantém o cursor e restaura o ponto de retorno', async page => {
    await page.goto(entry.href + '#/operation?family=distroless');
    await page.getByRole('link', {name: /Consultar Node 24/}).click();
    await page.waitForFunction(() => document.activeElement?.id === 'line-node24');
    await page.locator('#search').fill('deb');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'search');
    await page.locator('#search').press('i');
    assert.equal(await page.locator('#search').inputValue(), 'debi');
    const inventoryLink = page.locator('table a[href*="cert-distroless"]');
    await inventoryLink.click();
    await page.locator('[data-back]').click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
    assert.equal(await inventoryLink.evaluate(el => el === document.activeElement), true);
  });

  await scenario('Busca pela tag publicada abre ficha com a mesma referência e retorna ao filtro', async page => {
    await page.locator('#search').fill('9.6-r1');
    const link = page.locator('table a[href*="cert-ubi9"]');
    assert.equal(await link.count(), 1);
    await link.click();
    assert.match(await page.locator('#page').innerText(), /ubi9\/minimal:9\.6-r1/);
    await page.locator('[data-back]').click();
    assert.equal(await page.locator('#search').inputValue(), '9.6-r1');
    assert.equal(await link.count(), 1);
  });
} finally {
  await browser.close();
}
assert.deepEqual(failed, []);
