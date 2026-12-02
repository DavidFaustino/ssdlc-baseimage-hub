import {fileURLToPath} from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {marked} from 'marked';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=path.join(root,'docs/openchoreo/research');
const output=path.join(root,'docs/openchoreo/index.html');
const source=await fs.readFile(path.join(root,'docs/openchoreo/ESTUDO.md'),'utf8');
const diagrams=[
{title:'Onde o Hub entra',caption:'AD-OC-01: backend independente como direção da proposta, ainda sujeita à aprovação institucional. OpenChoreo oferece a interface; certificação permanece no CI.',src:`flowchart TB
 U[Operador / plataforma / segurança] --> P[Portal OpenChoreo • plugin Imagens base]
 P --> H[Serviço Base Image Hub • consulta e pedidos autorizados]
 H -. Solicita execução permitida .-> C[GitHub Actions • workflows atuais]
 C --> B[Base certificada → base derivada → aplicação]
 B --> E[ECR / catálogo e runtime existente]
 C -. Runs, gates e artefatos .-> H
 E -. Digest, publicação e consumo observado .-> H`},
{title:'Componentes e implantação — opção principal',caption:'Variante com BFF fino. Se o contrato permitir acesso direto autenticado à API, a ponte é retirada; autorização permanece no Hub. Endpoint de eventos e processamento independem do portal. API e worker podem compartilhar deploy próprio.',src:`flowchart TB
 subgraph Portal[Portal substituível / variante com BFF]
 F[Plugin frontend] --> B[Ponte de sessão / principal verificável]
 end
 subgraph Hub[Serviço Base Image Hub independente]
 A[API / regras / autorização] --> D[(Pedidos e auditoria próprios / projeções / inbox e outbox)]
 E[Receptor de eventos / validação] --> D
 D <--> W[Worker / adaptadores / reconciliação]
 end
 B -->|Contrato de domínio| A
 G[GitHub Actions / fontes existentes] -->|Eventos assinados| E
 W -->|Pedidos e consultas autorizados| G
 I[Secrets / logs / backup / runtime autorizado] -. Operação .-> Hub`},
{title:'Pedido de execução até o resultado',caption:'Contrato comum a A/B/C e às duas hospedagens: backend de domínio = serviço independente em A/B ou plugin backend em C. A sessão/ponte foi omitida desta vista. Dispatch e reexecução têm correlações próprias; timeout não autoriza novo envio.',src:`sequenceDiagram
 actor U as Operador
 participant P as Cliente UI
 participant H as Backend de domínio
 participant D as Dados / inbox / outbox
 participant W as Worker
 participant G as GitHub Actions
 U->>P: Confirmar ação e alvo
 P->>H: Principal verificável e chave idempotente
 H->>H: Validar identidade, recurso e operação
 H->>D: Gravar pedido + auditoria + intenção atomicamente
 H-->>P: Aceite durável / não é início da execução
 W->>D: Adquirir intenção com exclusão concorrente
 D-->>W: Pedido e estado anterior do envio
 alt Dispatch
 W->>G: Criar execução pelo contrato validado
 G-->>W: Run ID, ausência de ID ou resposta incerta
 else Reexecução
 W->>G: Reexecutar run conhecido
 W->>G: Identificar nova tentativa conforme contrato
 end
 W->>D: Persistir correlação ou incerteza
 opt Resultado incerto
 W->>G: Reconciliar / sem reenvio cego
 W->>D: Atualizar correlação ou manter indeterminado
 end
 G-->>H: Evento / validar assinatura
 H->>D: Persistir delivery ID + conteúdo na inbox
 H-->>G: Confirmar somente após persistência
 W->>D: Consumir evento durável
 W->>G: Conferir estado e artefatos
 W->>D: Atualizar tentativa / projeções
 P->>H: Consultar pedido e resultado
 H-->>P: Tentativa, gate, publicação e evidências separados`},
{title:'Estados de um pedido de execução',caption:'Aplica-se a A/B/C, nas duas hospedagens. Estado de pedido, tentativa e fatos de certificação são distintos. Uma reexecução acompanha outra tentativa; não reabre a tentativa concluída.',src:`flowchart TB
 R[Pedido recebido] --> A{Autorizado?}
 A -->|Não| N[Negado / sem efeito externo]
 A -->|Sim| P[Persistido / envio pendente]
 P --> S[Enviar operação permitida]
 S -->|Correlação confirmada| E[Execução e tentativa identificadas]
 S -->|Recusa definitiva| REJ[Rejeição externa registrada]
 S -->|Timeout / resposta incerta| X[Reconciliar sem reenvio cego]
 X -->|Correlação confirmada| E
 X -->|Sem conclusão| I[Indeterminado / diagnóstico e intervenção]
 E --> F[Resultado da tentativa]
 F -. Autoridade própria .-> G[Gate]
 G -. Fato independente .-> PUB[Publicação]
 PUB -. Observação independente .-> C[Consumo]`},
{title:'Identidade e linhagem',caption:'Cada transformação pode gerar outro digest. Catálogo externo, quando adotado, vincula aplicações e equipes; o domínio conserva versões, tentativas e relações entre artefatos.',src:`flowchart TB
 O[Origem autorizada • digest e plataforma] -->|Receita + tentativa| C[Base certificada • digest C]
 C -->|FROM efetivamente consumido| D[Base derivada • digest D]
 D -->|Build da aplicação| A[Imagem de aplicação • digest A]
 A -->|Observação do runtime| I[Aplicação / ambiente • digest executado]
 E[Scans, SBOM, assinatura e gate] -. Subject do artefato .-> C
 E -. Subject do artefato .-> D
 E -. Subject do artefato .-> A
 CAT[Component no catálogo • identidade estável] -. Mapeamento explícito .-> I`},
{title:'Duas provas independentes',caption:'Resumo da tabela de tarefas. Escolher uma hospedagem não remove controles. O4.3 testa continuidade independente em A/B e recuperação/acoplamento em C. O0.1 só se aplica ao portal; O0.4 só à UI própria. Distroless não bloqueia o piloto do Hub.',src:`flowchart TB
 S[O0.2 / fontes e escopos] --> C[O1.1 / contrato de domínio]
 A[O0.3 / selecionar A, B ou C] --> C
 C --> H[O1.4 / hospedagem, dados e identidade]
 H --> L[O1.2 / leitura real]
 L --> U[O1.3 / ficha no cliente escolhido]
 V[O0.1 / versão e extensão / somente A e C] --> U
 V -. Exigido na hospedagem C .-> H
 UI[O0.4 / login e hospedagem UI / somente B] --> U
 UI -. Confiança e entrada em B .-> H
 A -. Conforme configuração .-> V
 A -. Conforme configuração .-> UI
 H --> Q[O2.1 / pedido durável e testes de retomada]
 U --> E[O2.2 / habilitar ação]
 Q --> E
 L --> R[O3.1 / linhagem, PR e adoção]
 Q --> R
 R --> CT[O3.2 / contexto da aplicação conforme cliente]
 U --> CT
 E --> T[O4.1 e O4.3 / operação e aceite da hospedagem]
 R --> T
 CT --> T
 T --> F[O4.2 / runbook e decisão de ampliação]
 P[Resultados do piloto Distroless P0–P6] --> D[O5.1 / apresentar resultados no Hub]
 R --> D`}
,
{title:'Troca de plataforma — o que muda e permanece',caption:'A para B ou outro cliente: trocar o portal exige adaptar UI, confiança da identidade, hospedagem e catálogo quando usado. Serviço e dados permanecem se os contratos e sistemas externos continuarem compatíveis; migração não tem custo zero.',src:`flowchart TB
 subgraph M[Adaptar ou substituir]
 O[OpenChoreo / plugin atual] -. Substituição .-> N[UI própria B / outro cliente]
 N --> T[Sessão / delegação / equipes e permissões]
 N --> C[Mapeamento do catálogo para IDs do Hub]
 end
 subgraph P[Preservar sob contratos compatíveis]
 H[API e regras do Hub / autorização própria] --> D[(Histórico / pedidos / linhagem / evidências)]
 H --> A[Adaptadores dos sistemas existentes]
 end
 T -->|Principal verificado| H
 C -->|Vínculos externos| H
 A --> S[Actions / registries / controles / runtime]
 V[Revalidar acesso / callbacks / contrato e continuidade] -. Aceite da troca .-> H`},
{title:'Alternativa — domínio no backend do portal',caption:'C somente se portal aceito e serviço independente rejeitado; não se aplica quando o portal não é adotado. Escolha registrada, sem dupla implementação. Backend do portal indisponível suspende receptor e tarefas; após retorno, reconciliar e reentregar, registrando lacunas. Troca de portal exige portar domínio, jobs e dados.',src:`flowchart TB
 subgraph Portal[Backend e UI no ciclo do portal]
 F[Plugin frontend] --> B[Plugin backend / contrato e autorização]
 B --> D[Domínio / pedidos / auditoria]
 D --> J[Tarefas duráveis / adaptadores]
 E[Receptor de eventos / validação] --> D
 end
 D --> S[(Dados próprios / projeções / inbox e outbox)]
 S <--> J
 G[Actions / fontes existentes] -->|Eventos| E
 J -->|Solicitar ou reconciliar| G
 R[Troca de plataforma] -. Portar módulos e jobs .-> D
 R -. Migrar ou reanexar dados .-> S`}
,
{title:'UI própria — camadas da configuração B',caption:'AD-UI-02 autoriza especificação e protótipo local, não implantação. A UI própria substitui o cliente do portal e consome o mesmo domínio independente de A. BFF/entrada e identidade requerem integração; componentes open source aprovados continuam possíveis.',src:`flowchart TB
 U[Operador / leitor autorizado] --> F[Frontend próprio / navegação e design / acessibilidade]
 F --> ID[Provedor corporativo / login e sessão]
 F --> EN[Entrada HTTPS / roteamento API / BFF se necessário]
 ID -. Contrato de identidade e sessão .-> EN
 subgraph HUB[Mesmo serviço Base Image Hub independente de A]
 API[API versionada / validar principal / autorização por recurso]
 API --> DOM[Domínio / consultas / pedidos / auditoria / correlação]
 DOM --> DB[(Persistência / pedidos e projeções / inbox e outbox)]
 DB <--> W[Worker / adaptadores / reconciliação]
 EV[Entrada de eventos / autenticar origem e deduplicar] --> DB
 end
 EN --> API
 W --> CI[GitHub Actions / workflows e gates existentes]
 W --> REG[Registry / evidências e publicação]
 W --> CONS[Fontes de consumo / build e runtime]
 CI -->|Eventos| EV
 OPS[Operação / releases / TLS / secrets / logs e métricas / backup e recuperação] -. Frontend e identidade .-> F
 OPS -. API e processamento .-> HUB
 NOTES[Sem credenciais CI no navegador / sem depender da sessão para processar] -. Fronteira .-> API`},
{title:'Escolha de configuração — três condições distintas',caption:'A permanece primeira linha. B responde à não adoção do portal; C responde à rejeição do serviço separado com portal aceito. O protótipo não aprova implantação, e rejeitar as duas bases exige nova decisão, não uma combinação incompatível.',src:`flowchart TB
 START[Revisão institucional / AD-OC-01 e AD-UI-02] --> PORTAL{Portal adotado?}
 PORTAL -->|Sim| SERVICE{Serviço independente aceito?}
 SERVICE -->|Sim| A[A / plugin OpenChoreo + serviço independente / principal]
 SERVICE -->|Não| C[C / plugin + domínio no backend do portal]
 PORTAL -->|Não| SOLO{Serviço independente aceito?}
 SOLO -->|Sim| B[B / UI própria + mesmo serviço independente de A]
 SOLO -->|Não| STOP[Nenhuma configuração aprovada / registrar restrições e revisar]
 A --> ONE[Selecionar uma configuração / um domínio autoritativo]
 B --> ONE
 C --> ONE
 PROTO[Prototipação local autorizada / dados sintéticos] -. Não equivale a aprovação .-> START`}
];
// The delivery options share the same operational process and Mermaid source.
const architecture = await fs.readFile(path.join(root, 'docs/processo/ARQUITETURA.md'), 'utf8');
const lifecycleDiagram = architecture.match(/<!-- (?:ciclo-por-linha|fluxo-proposto-do-hub) -->\s*`{3}mermaid\s*\n([\s\S]*?)\n`{3}/);
if (!lifecycleDiagram) throw new Error('Diagrama canônico do ciclo por linha ausente.');
diagrams.push({
  title: 'Da descoberta à adoção por linha de versão',
  caption: 'Fluxo proposto para OpenChoreo e UI própria. A publicação atualiza a linha correspondente. O consumo é acompanhado por aplicação e ambiente.',
  src: lifecycleDiagram[1]
});
const browser=await chromium.launch({headless:true,executablePath:process.env.HUB_CHROME_PATH||undefined});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
await page.setContent('<html><body><div id="out"></div></body></html>');
await page.addScriptTag({path:require.resolve('mermaid/dist/mermaid.min.js')});
await page.evaluate(()=>mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',themeVariables:{fontFamily:'Arial, sans-serif',fontSize:'18px',primaryColor:'#e8f0ff',primaryTextColor:'#132a45',primaryBorderColor:'#1959a6',lineColor:'#50627a',secondaryColor:'#e5f3ed',tertiaryColor:'#f4f6fa'},flowchart:{htmlLabels:false,curve:'linear',nodeSpacing:35,rankSpacing:50},sequence:{useMaxWidth:true,wrap:true,actorMargin:30,width:150}}));
for(let i=0;i<diagrams.length;i++){diagrams[i].svg=await page.evaluate(async({id,src})=>(await mermaid.render(id,src)).svg,{id:'diagram-'+i,src:diagrams[i].src});}
await browser.close();
const chunks=source.split(/^## /m);
const titles=['Decisão em uma página',...chunks.slice(1).map(c=>c.split('\n')[0])];
const labels=['Decisão','1 · Encaixe no processo','2 · Produto e jornadas','3 · Camadas e confiança','4 · Contratos e operação','5 · Plano e aceite','6 · Decisões e fontes','7 · UI própria e portabilidade'];
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages=chunks.map((c,i)=>`<article class="page" id="p${i}" ${i?'hidden':''}>${marked.parse(i?'## '+c:c)}</article>`).join('\n');
const nav=labels.map((l,i)=>`<a href="#p${i}" data-page="p${i}">${l}</a>`).join('');
const figs=diagrams.map((d,i)=>`<figure data-diagram="${i}" ${i?'hidden':''}><h2>${i+1}. ${esc(d.title)}</h2><p>${esc(d.caption)}</p><div class="diagram-stage" tabindex="0" aria-label="Diagrama navegável por rolagem"><div class="diagram-canvas">${d.svg}</div></div><figcaption>Vista proposta · estudo documental · não representa integração implantada.</figcaption></figure>`).join('');
const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Base Image Hub no OpenChoreo — estudo de arquitetura</title><style>
:root{--blue:#132a45;--bg:#f4f6fa;--ink:#202c3c;--line:#dce3eb;--link:#1959a6}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 system-ui,-apple-system,Segoe UI,sans-serif}header{background:var(--blue);color:white;padding:18px 30px;display:flex;justify-content:space-between;gap:16px;align-items:center}header strong{font-size:21px}header small{display:block;color:#d1dfef}.badge{border:1px solid #7490ae;border-radius:20px;padding:4px 12px;font-size:13px;text-align:center}.layout{display:grid;grid-template-columns:290px minmax(0,1fr);max-width:1700px;margin:auto}aside{padding:24px 18px;position:sticky;top:0;align-self:start;max-height:100vh;overflow:auto}input,select,button{font:inherit;border:1px solid #b6c4d6;border-radius:7px;background:white;color:var(--ink);padding:9px 12px}input{width:100%;margin-bottom:14px}nav a{display:block;text-decoration:none;padding:10px 12px;color:#334c68;border-radius:8px;margin:3px 0;font-size:15px}nav a[aria-current=page]{background:#e8f0ff;color:#104c95;font-weight:700}a{color:var(--link)}a:hover{text-decoration:underline}button{cursor:pointer}button:disabled{opacity:.4;cursor:default}:focus-visible{outline:3px solid #db8b20;outline-offset:3px}main{padding:28px 34px 80px;min-width:0}article{background:white;border:1px solid var(--line);border-radius:12px;padding:30px;max-width:1320px}h1{font-size:34px;line-height:1.2;color:var(--blue);margin:0 0 20px}h2{font-size:26px;line-height:1.3;color:var(--blue);margin:0 0 22px}h3{font-size:20px;color:var(--blue);margin-top:32px}p{margin:0 0 18px}strong{color:#172f4e}.table-wrap{overflow:auto;border:1px solid var(--line);border-radius:9px;margin:24px 0}table{border-collapse:collapse;width:100%;min-width:650px;font-size:14px;line-height:1.55}th,td{text-align:left;vertical-align:top;padding:13px 14px;border-bottom:1px solid var(--line)}th{background:#edf2f8;color:#193b61}tbody tr:last-child td{border-bottom:0}code{font:13px ui-monospace,monospace;background:#edf2f8;border-radius:4px;padding:2px 5px;overflow-wrap:anywhere}pre{overflow:auto;padding:18px;background:#edf2f8}aside .note{font-size:13px;color:#586b80;border-top:1px solid var(--line);margin-top:18px;padding-top:16px}.notice{padding:13px 16px;background:#fff7e9;border-left:4px solid #c88327;border-radius:6px;font-size:14px;margin-bottom:22px}.toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;align-items:center}.toolbar select{flex:1;min-width:180px}.diagram-stage{overflow:auto;border:1px solid var(--line);border-radius:10px;background:#fbfcfe;padding:18px;max-height:75vh}.diagram-canvas{min-width:0;width:100%;margin:auto}.diagram-canvas svg{display:block;width:100%;height:auto;max-width:none!important}figure{margin:0}figcaption{font-size:13px;color:#586b80;margin:12px 0}#search-status{font-size:13px;color:#52657a;min-height:1.6em}#results a{display:block;margin:8px 0;padding:10px;background:#e8f0ff;border-radius:7px}footer{border-top:1px solid var(--line);font-size:13px;margin-top:24px;padding-top:14px;color:#586b80}.page[hidden],figure[hidden]{display:none!important}header strong{color:white}.reading{font-size:13px;color:#586b80;margin-bottom:12px}.footer-actions{display:flex;gap:8px;margin-top:18px}.footer-actions button{font-size:14px}@media(max-width:900px){header{padding:16px 20px;align-items:flex-start}header strong{font-size:19px}.layout{display:block}aside{position:static;max-height:none;padding:16px 20px}nav{display:flex;flex-wrap:wrap;gap:3px}nav a{font-size:13px;padding:7px 10px}aside .note{display:none}main{padding:0 14px 40px}article{padding:22px 18px}h1{font-size:28px}h2{font-size:23px}.badge{font-size:11px}.diagram-stage{padding:8px}.table-wrap::before{content:'Tabela completa: deslize na horizontal →';display:block;padding:8px 12px;font-size:12px;color:#52657a;background:#edf2f8}table{min-width:650px}}@media print{header{background:white;color:black}header strong{color:black}aside,.toolbar,.footer-actions,.reading{display:none}.layout{display:block}main{padding:0}.page[hidden],figure[hidden]{display:block!important}article{border:0;page-break-before:always;padding:10px}article:first-child{page-break-before:auto}.diagram-stage{max-height:none;overflow:visible}.diagram-canvas{min-width:0!important;width:100%!important}.table-wrap{overflow:visible}table{min-width:0}a{color:inherit;text-decoration:none}figure{page-break-before:always}}
</style></head><body><header><div><strong>Base Image Hub no OpenChoreo</strong><small>Arquitetura, operação e plano de integração</small></div><span class="badge">AD-OC-01 / AD-UI-02 · 18/11/2026</span></header><div class="layout"><aside><label for="search">Pesquisar neste estudo</label><input id="search" type="search" placeholder="Ex.: workflow, permissão, digest"><div id="search-status" aria-live="polite"></div><nav aria-label="Capítulos">${nav}<a href="#galeria" data-page="galeria">Galeria · ${diagrams.length} diagramas</a></nav><p class="note"><a href="../index.html">Especificação da UI própria</a><br><a href="../../prototype/index.html">Protótipo local</a></p><p class="note">Leitor documental offline. Nenhum botão aciona workflows ou sistemas externos. Todas as tarefas do plano estão propostas.</p></aside><main><div class="reading" id="reading"></div>${pages}<article id="galeria" class="page" hidden><h1>Galeria de arquitetura</h1><div class="notice">Estas vistas distinguem A (OpenChoreo + serviço independente), B (UI própria + mesmo serviço) e C (domínio no portal, apenas com portal aceito e serviço separado rejeitado). AD-UI-02 autoriza prototipação, não implantação. O processo de referência permanece no documento compartilhado do repositório.</div><div class="toolbar"><button id="prev-diagram" aria-label="Diagrama anterior">← Anterior</button><select id="diagram-select" aria-label="Selecionar diagrama">${diagrams.map((d,i)=>`<option value="${i}">${i+1}. ${esc(d.title)}</option>`).join('')}</select><button id="next-diagram" aria-label="Próximo diagrama">Próximo →</button><button id="zoom-out" aria-label="Reduzir diagrama">−</button><button id="zoom-in" aria-label="Ampliar diagrama">+</button><button id="zoom-fit">Ajustar</button></div>${figs}</article><article class="page" id="results" hidden><h1>Resultados da busca</h1><div id="matches"></div></article><div class="footer-actions"><button id="print">Imprimir / salvar PDF</button><button id="top">Voltar ao topo</button></div><footer>Pesquisa documental e proposta de integração. Não houve instalação de plugin, execução corporativa ou alteração dos pilotos existentes.</footer></main></div><script>
const pages=[...document.querySelectorAll('.page')],nav=[...document.querySelectorAll('nav a')];
let currentDiagram=0,zoom=1;
function show(id){if(!document.getElementById(id))id='p0';pages.forEach(p=>p.hidden=p.id!==id);nav.forEach(a=>{if(a.dataset.page===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.getElementById('reading').textContent=id==='galeria'?'Galeria · vistas propostas':id==='results'?'Busca em todo o estudo':document.querySelector('#'+id+' h1,#'+id+' h2')?.textContent||'';if(id==='galeria')requestAnimationFrame(setZoom);}
function route(){show(decodeURIComponent(location.hash.slice(1))||'p0');}
window.addEventListener('hashchange',route);nav.forEach(a=>a.addEventListener('click',()=>{document.getElementById('search').value='';document.getElementById('search-status').textContent='';}));
for(const t of document.querySelectorAll('table')){const w=document.createElement('div');w.className='table-wrap';w.tabIndex=0;w.setAttribute('role','region');w.setAttribute('aria-label','Tabela completa, rolagem horizontal quando necessário');t.replaceWith(w);w.append(t);}
const normalize=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
document.getElementById('search').addEventListener('input',e=>{const q=normalize(e.target.value.trim());if(!q){route();document.getElementById('search-status').textContent='';return;}const matches=pages.filter(p=>p.id!=='results'&&normalize(p.textContent).includes(q));const box=document.getElementById('matches');box.replaceChildren();for(const p of matches){const a=document.createElement('a');a.href='#'+p.id;a.textContent=p.querySelector('h1,h2').textContent;a.onclick=()=>{document.getElementById('search').value='';document.getElementById('search-status').textContent='';show(p.id)};box.append(a)}if(!matches.length)box.textContent='Nenhum capítulo encontrado. Tente outro termo.';document.getElementById('search-status').textContent=matches.length+' capítulo(s) encontrado(s)';show('results');});
function diagram(i){currentDiagram=Math.max(0,Math.min(${diagrams.length-1},i));document.querySelectorAll('[data-diagram]').forEach(f=>f.hidden=Number(f.dataset.diagram)!==currentDiagram);document.getElementById('diagram-select').value=currentDiagram;document.getElementById('prev-diagram').disabled=currentDiagram===0;document.getElementById('next-diagram').disabled=currentDiagram===${diagrams.length-1};zoom=1;setZoom();}
function setZoom(){const c=document.querySelector('figure[data-diagram="'+currentDiagram+'"] .diagram-canvas');const svg=c.querySelector('svg');const natural=svg.viewBox.baseVal.width;const available=Math.max(260,c.parentElement.clientWidth-36);const naturalHeight=svg.viewBox.baseVal.height;const base=Math.min(natural,available,natural*(window.innerHeight*.62)/naturalHeight);c.style.width=(base*zoom)+'px';document.getElementById('zoom-fit').textContent=zoom===1?'Ajustar':Math.round(zoom*100)+'% · Ajustar';}
document.getElementById('diagram-select').onchange=e=>diagram(Number(e.target.value));document.getElementById('prev-diagram').onclick=()=>diagram(currentDiagram-1);document.getElementById('next-diagram').onclick=()=>diagram(currentDiagram+1);document.getElementById('zoom-in').onclick=()=>{zoom=Math.min(3,zoom+.25);setZoom()};document.getElementById('zoom-out').onclick=()=>{zoom=Math.max(.75,zoom-.25);setZoom()};document.getElementById('zoom-fit').onclick=()=>{zoom=1;setZoom()};document.getElementById('print').onclick=()=>window.print();document.getElementById('top').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});window.addEventListener('resize',()=>{if(!document.getElementById('galeria').hidden)setZoom()});diagram(0);route();
</script></body></html>`;
await fs.writeFile(output,html);
await fs.writeFile(path.join(dir,'diagrams.json'),JSON.stringify(diagrams.map(({title,caption,src})=>({title,caption,src})),null,2));
console.log(JSON.stringify({output,bytes:Buffer.byteLength(html),sections:chunks.length,diagrams:diagrams.length}));
