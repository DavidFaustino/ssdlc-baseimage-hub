import fs from 'node:fs/promises';import {fileURLToPath,pathToFileURL} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../../',import.meta.url));const url=pathToFileURL(root+'/docs/index.html').href;
const b=await chromium.launch({headless:true,executablePath:process.env.HUB_CHROME_PATH||undefined});const p=await b.newPage({viewport:{width:1440,height:1000}});p.setDefaultTimeout(6000);
const checks=[],errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
const check=(name,ok)=>{checks.push({name,pass:!!ok});if(!ok)throw Error(name)};
const visibleTasks=()=>p.locator('.task-card:visible');
try{
await p.goto(url);check('Seis áreas de navegação',await p.locator('aside nav [data-route]').count()===6);
const routes=await p.locator('aside nav [data-route]').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
for(const href of routes){await p.locator('aside nav a[href="'+href+'"]').click();await p.waitForTimeout(70);check('Área '+href,await p.locator('aside nav a[href="'+href+'"]').getAttribute('aria-current')==='page');check('Desktop sem overflow '+href,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
await p.goto(url+'#06-acompanhamento');await p.locator('.task-card').first().waitFor();
const taskIds=await p.locator('.task-card').evaluateAll(es=>es.map(e=>e.dataset.taskId));check('21 tarefas únicas de duas fontes',taskIds.length===21&&new Set(taskIds).size===21&&taskIds.filter(x=>x.startsWith('P-')).length===5&&taskIds.filter(x=>x.startsWith('O')).length===16);
await p.screenshot({path:root+'/docs/validation/reader-tasks-desktop.png'});
check('Acompanhamento sem buscador e selects',await p.locator('#task-search,#task-scope,#task-state').count()===0);
const stateButtons=await p.locator('[data-task-state]:visible').evaluateAll(es=>es.map(e=>({value:e.dataset.taskState,count:Number(e.querySelector('strong').textContent)})));
for(const state of stateButtons){await p.locator('[data-task-state="'+state.value+'"]').click();check('Cartão de estado '+state.value,await visibleTasks().count()===state.count&&await p.locator('[data-task-state="'+state.value+'"]').getAttribute('aria-pressed')==='true');}
await p.locator('[data-task-state="all"]').click();check('Aceite visível sem abrir detalhes',await p.locator('.task-acceptance:visible').count()===19);
await p.locator('.task-card details summary').first().click();check('Detalhe da tarefa abre',await p.locator('.task-card details').first().evaluate(e=>e.open));
await p.goto(url+'#01-produto');await p.locator('#delivery-guide').waitFor({state:'visible'});
check('Entrada única com duas opções',await p.locator('[data-delivery]').count()===2&&await p.locator('[data-delivery-panel="portal"]').isVisible());
await p.locator('[data-delivery="own"]').click();check('Selecionar UI própria',await p.locator('[data-delivery-panel="own"]').isVisible()&&!await p.locator('[data-delivery-panel="portal"]').isVisible());
await p.locator('[data-delivery-panel="own"] [data-delivery-diagram]').click();await p.locator('#diagramas').waitFor({state:'visible'});check('Opção UI própria abre arquitetura correspondente',await p.locator('#diagram-select').inputValue()==='2');
await p.goto(url+'#01-produto');await p.locator('[data-delivery="portal"]').click();await p.locator('[data-delivery-panel="portal"] [data-delivery-diagram]').click();await p.locator('#diagramas').waitFor({state:'visible'});check('OpenChoreo abre arquitetura principal',await p.locator('#diagram-select').inputValue()==='0');
await p.goto(url+'#diagramas');await p.locator('#diagram-select').waitFor();check('Galeria inclui as quatro vistas e o ciclo por linha',await p.locator('#diagramas svg').count()===5);
for(const opt of await p.locator('#diagram-select option').evaluateAll(es=>es.filter(e=>!e.hidden).map(e=>e.value))){await p.locator('#diagram-select').selectOption(opt);check('Selecionar diagrama '+opt,await p.locator('#diagramas svg:visible').count()===1);}
const width=()=>p.locator('#diagramas svg:visible').evaluate(e=>e.getBoundingClientRect().width);const before=await width();await p.locator('#zoom-in').click();check('Ampliar diagrama',await width()>before);await p.locator('#zoom-fit').click();check('Ajustar diagrama',Math.abs(await width()-before)<2);
await p.screenshot({path:root+'/docs/validation/reader-diagram-desktop.png'});
await p.locator('#search').fill('idempotência');check('Busca contextual',await p.locator('#matches a').count()>0);await p.locator('#matches a').first().click();await p.locator('#search-results').waitFor({state:'hidden'});check('Resultado abre conteúdo',!await p.locator('#search-results').isVisible());
await p.locator('#search').fill('Contrato proposto entre UI e API');await p.locator('#matches a').first().click();await p.locator('#search-results').waitFor({state:'hidden'});await p.locator('#search').fill('Contrato proposto entre UI e API');await p.locator('#matches a').first().click();await p.locator('#search-results').waitFor({state:'hidden'});check('Repetir busca com mesmo destino funciona',await p.locator('#search').inputValue()==='');
await p.locator('#search').fill('zzz-nao-existe');check('Busca global vazia explicada',/nenhum/i.test(await p.locator('#matches').innerText()));await p.locator('#search').fill('');
for(const alias of ['inicio','capitulo-3-pessoas-tarefas-e-quatro-telas','capitulo-11-trabalho-do-prototipo-e-integracao-futura']){await p.goto(url+'#'+alias);await p.locator('#'+alias).waitFor({state:'visible'});check('Link antigo '+alias,await p.locator('#'+alias).isVisible());}
await p.goto(url+'#06-acompanhamento');await p.setViewportSize({width:390,height:844});check('Acompanhamento mobile sem overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:root+'/docs/validation/reader-tasks-mobile.png'});
for(const href of routes){await p.goto(url+href);await p.waitForTimeout(60);check('Mobile sem overflow '+href,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
await p.goto(url+'#diagramas');check('Diagrama mobile sem overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.locator('#zoom-in').focus();await p.keyboard.press('Enter');check('Zoom acessível teclado',await p.locator('#zoom-in').evaluate(e=>document.activeElement===e));
check('Sem erros JavaScript',errors.length===0);check('Sem requisições externas',external.length===0);
console.log(JSON.stringify({checks:checks.length,passed:checks.filter(x=>x.pass).length,errors,external}));
}finally{await fs.writeFile(root+'/docs/validation/reader-redesign-verification.json',JSON.stringify({checks,errors,external,scope:'Leitor documental e tarefas derivadas. Não valida integração de backend.'},null,2));await b.close()}
