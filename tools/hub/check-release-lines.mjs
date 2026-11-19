import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = new URL('../../', import.meta.url);
const reader = new URL('docs/index.html', root);
const prototype = new URL('prototype/index.html', root);
const browser = await chromium.launch({ executablePath: process.env.HUB_CHROME_PATH });
const page = await browser.newPage();
page.setDefaultTimeout(5000);
const checks = [];
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function verify(name, test) {
  await test();
  checks.push(name);
}

try {
  const architecture = await readFile(new URL('docs/processo/ARQUITETURA.md', root), 'utf8');
  const diagrams = JSON.parse(await readFile(new URL('docs/openchoreo/research/diagrams.json', root), 'utf8'));
  assert.ok(architecture.includes(diagrams[10].src));
  checks.push('Mermaid da galeria idêntico à fonte canônica');
  for (const view of ['portal', 'own']) {
    await verify('Fluxo compartilhado e contexto persistente: ' + view, async () => {
      const mapping = '#capitulo-3-pessoas-tarefas-e-quatro-telas--etapas-do-ciclo-e-telas-do-hub';
      await page.goto(reader.href + '?visao=' + view + mapping);
      const chapter = page.locator('.chapter:visible');
      const matrix = chapter.locator('table').filter({ hasText: 'Etapa do processo' });
      await matrix.waitFor();
      assert.equal(await matrix.locator('tbody tr').count(), 8);
      await chapter.getByRole('link', { name: 'diagrama do fluxo proposto', exact: true }).click();
      assert.equal(new URL(page.url()).pathname, reader.pathname);
      const diagram = page.locator('#diagramas svg:visible');
      await diagram.waitFor();
      assert.equal(await page.locator('#diagram-select').inputValue(), '4');
      const labels = (await diagram.textContent()).replace(/\s+/g, '');
      for (const label of ['ECR', 'Disponibilidade indeterminada', 'Sem novidade', 'Aberto ou fechado sem merge', 'digest']) {
        assert.ok(labels.includes(label.replace(/\s+/g, '')), view + ' / ramo ausente: ' + label);
      }
      await page.reload();
      await diagram.waitFor();
      assert.equal(await page.locator('#diagram-select').inputValue(), '4');
      assert.equal(new URL(page.url()).searchParams.get('visao'), view);
    });
  }
  await page.goto(prototype.href + '#/operation');
  const pending = page.locator('[data-opportunity="waiting-upstream"]');
  await verify('Aguardando upstream tem pendência própria, anterior à tentativa', async () => {
    await pending.waitFor();
    assert.match(await pending.innerText(), /upstream|origem/i);
    assert.equal(await pending.locator('a[href*="#/run/"]').count(), 0);
    assert.ok(await page.locator('[data-opportunity="new-major"]').isVisible());
  });
  await page.goto(prototype.href + '#/images');
  await verify('Catálogo mantém certificadas distintas para linhas da mesma família', async () => {
    const latest = key => page.locator('[data-line="' + key + '"] [data-certified]').innerText();
    const first = await latest('node22');
    const second = await latest('node24');
    assert.match(first, /sha256:/i);
    assert.match(second, /sha256:/i);
    assert.notEqual(first.match(/sha256:[\da-f]+/i)?.[0], second.match(/sha256:[\da-f]+/i)?.[0]);
    assert.doesNotMatch(await latest('node26'), /sha256:/i);
  });
  await page.goto(prototype.href + '#/runs?role=all&status=all&search=');
  await page.locator('[data-runs-table]').waitFor();
  assert.equal(await page.locator('[data-runs-table] tbody tr').count(), 6);
  checks.push('Somente as seis tentativas produtoras entram em Execuções');
  await page.goto(prototype.href + '#/run/run-801');
  const chain = page.locator('#delivery-path');
  await chain.waitFor();
  assert.match(await chain.textContent(), /JFrog/i);
  assert.match(await chain.textContent(), /imutável/i);
  await chain.locator('[data-stage="derivation"] a[href*="#/run/run-841"]').click();
  await page.getByRole('heading', { name: 'Execução #841', exact: true }).waitFor();
  await chain.locator('[data-stage="application"] a[href*="#/run/run-601"]').click();
  await page.getByRole('heading', { name: 'Execução #601', exact: true }).waitFor();
  checks.push('Aquisição via JFrog, publicação e passagem da certificada para a derivada e a aplicação');
  const delivery = page.locator('#delivery-path');
  await delivery.waitFor();
  const text = await delivery.textContent();
  assert.match(text, /PR\b|pull request/i);
  assert.match(text, /homologa/i);
  assert.match(text, /produç/i);
  assert.doesNotMatch(await delivery.locator('[data-stage="adoption"]').innerText(), /billing-worker/i);
  checks.push('PR e observações de adoção por ambiente acessíveis pela execução da aplicação');
  await verify('Ficha e Operação conservam os destinos esperados de payments-api', async () => {
    await page.goto(prototype.href + '#/image/payments-42');
    const coverage = page.locator('#consumers');
    assert.match(await coverage.innerText(), /payments-api · Homologação/);
    assert.match(await coverage.innerText(), /payments-api · Produção/);
    await page.goto(prototype.href + '#/operation');
    await page.getByText('Fontes e consumo por ambiente', {exact:true}).click();
    const row = page.locator('#consumption-summary .row').filter({hasText:'Homologação'});
    assert.match(await row.innerText(), /payments-api/);
    assert.match(await row.innerText(), /billing-worker/);
  });
  assert.deepEqual(errors, []);
  const report = { checks, errors, scope: 'Documentação e protótipo sintético local.' };
  await writeFile(new URL('docs/validation/release-lines.json', root), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
} finally {
  await browser.close();
}
