import fs from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../../',import.meta.url));
const url=pathToFileURL(root+'/prototype/index.html').href;
const b=await chromium.launch({headless:true,executablePath:process.env.HUB_CHROME_PATH||undefined});
const p=await b.newPage({viewport:{width:1440,height:1000}});const checks=[],errors=[],external=[];
p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
const check=(name,pass)=>{checks.push({name,pass:!!pass});if(!pass)throw Error(name)};
const go=async(route,heading)=>{await p.goto(url+'#/'+route);await p.waitForFunction(t=>document.querySelector('#page h1')?.textContent===t,heading)};
try {
await go('operation','Operação');
check('Identidade aprovada: barra vermelha',await p.locator('.brandbar').evaluate(e=>getComputedStyle(e).backgroundColor==='rgb(236, 0, 0)'));
check('Identidade aprovada: sidebar branca',await p.locator('.sidebar').evaluate(e=>getComputedStyle(e).backgroundColor==='rgb(255, 255, 255)'));
check('Sem menus duplicados',await p.locator('[data-route]').count()===4);
await p.getByText('Fontes e consumo por ambiente',{exact:true}).click();const coverage=p.locator('#consumption-summary');
check('Produção e homologação são consumo',await coverage.locator('.row').count()===2&&(await coverage.innerText()).includes('Ambientes dos consumidores'));
check('Observação de produção desatualizada',/Desatualizado/.test(await coverage.locator('.row').filter({hasText:'Produção'}).innerText()));
check('Runtime homologação desconhecido',/2 runtime desconhecido/.test(await coverage.locator('.row').filter({hasText:'Homologação'}).innerText()) && (await coverage.locator('.row').filter({hasText:'Homologação'}).innerText()).includes('payments-api'));
await coverage.getByRole('link',{name:'Ver relações →'}).first().click();await p.locator('#consumers').waitFor();
check('Cobertura abre mesma ficha com digest',(await p.locator('#consumers').innerText()).includes('payments-api')&&(await p.locator('#page').innerText()).includes('sha256:'));
await go('operation','Operação');await p.locator('#family').selectOption('distroless');await p.getByText('Fontes e consumo por ambiente',{exact:true}).click();
check('Família sem coleta não vira zero uso',(await coverage.innerText()).includes('Cobertura desconhecida')&&await coverage.locator('.row').count()===0);
await go('runs','Execuções');await p.getByText('Consultar rotinas e fontes de coleta',{exact:true}).click();
check('Rotinas respeitam família',await p.locator('.routine-card').count()===4&&!(await p.locator('#routine-context').innerText()).includes('build-base-java.yml'));
await p.locator('#family').selectOption('all');await p.getByText('Consultar rotinas e fontes de coleta',{exact:true}).click();
check('Cinco produtores e duas fontes, seis tentativas',await p.locator('.routine-card').count()===7&&await p.locator('[data-runs-table] tbody tr').count()===6);
check('Coleta sem run explícita',await p.getByText('Não identificada · sem run de coleta',{exact:true}).count()===2);
check('Previsão desconhecida não inventa agenda',await p.locator('[data-producer-layer] dd').filter({hasText:'Horário não informado'}).count()===5&&await p.locator('[data-observer-source] dd').filter({hasText:'Não informada'}).count()===2);
check('Histórico limitado à fonte',/2 tentativa\(s\) observada\(s\)/.test(await p.locator('#routine-context').innerText()));
for (const [id,expected] of [['java21-18',['1','1','1']],['java21-17',['0','0','0']],['node22-08',['Não avaliado','Não avaliado','Não avaliado']]]) {
 await p.goto(url+'#/image/'+id);await p.waitForFunction(id=>document.querySelector('#page')?.textContent.includes(id==='node22-08'?'platform/node22':id==='java21-18'?'2026.11.18-rc1':'2026.11.17'),id);
 await p.locator('#security-evidence').waitFor();check('Scan por artefato '+id,JSON.stringify(await p.locator('.scan-metrics dd').allTextContents())===JSON.stringify(expected));
 check('Controles sem evidência explícitos '+id,await p.locator('.control-list .badge').filter({hasText:'Desconhecido'}).count()===3);
}
await go('operation','Operação');await p.getByRole('link',{name:'Arquitetura',exact:true}).click();await p.locator('#diagramas').waitFor({state:'visible'});
check('Contexto arquitetura abre galeria local',p.url().includes('/docs/index.html#diagramas')&&await p.locator('#diagramas svg').count()===5);
await p.getByRole('link',{name:/^Abrir protótipo/}).click();await p.getByRole('link',{name:'Roadmap',exact:true}).click();
await p.locator('#capitulo-11-trabalho-do-prototipo-e-integracao-futura').waitFor({state:'visible'});
check('Roadmap abre plano real do material',(await p.locator('#capitulo-11-trabalho-do-prototipo-e-integracao-futura').innerText()).includes('O0.1–O5.1'));
await p.setViewportSize({width:390,height:844});
for(const route of ['operation','images','runs','requests','image/java21-18','image/node22-08']){
 await p.goto(url+'#/'+route);await p.locator('#page h1').waitFor();await p.waitForTimeout(50);check('Mobile sem overflow '+route,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
check('Sem erros JS',!errors.length);check('Sem chamadas externas',!external.length);
console.log(JSON.stringify({checks:checks.length,passed:checks.filter(c=>c.pass).length,errors,external}));
} finally {await fs.writeFile(root+'/docs/validation/consolidation-verification.json',JSON.stringify({checks,errors,external,scope:'UI consolidada contra main; dados sintéticos, não valida backend.'},null,2));await b.close()}
