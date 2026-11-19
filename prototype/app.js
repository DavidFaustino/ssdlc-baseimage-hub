'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dg=seed=>'sha256:'+seed.repeat(64).slice(0,64);
const families={ubi9:{name:'UBI 9 · Java',desc:'Runtime Java 21 · equipe Plataforma',recipe:'java21-ubi9@r17'},distroless:{name:'Distroless · Node',desc:'Runtimes Node · equipe Plataforma',recipe:'node22-distroless@r08'}};
const layerInfo={
 certification:{name:'Certificação da base',short:'Certificação',process:'Produção da base certificada',repoRole:'Repositório responsável pela certificação',trigger:'Rotina diária das bases · matrix sintética',impact:'Produz somente a base certificada. Derivadas precisam de seus próprios builds e decisões; aplicações não são reconstruídas automaticamente.'},
 derivation:{name:'Derivação da plataforma',short:'Derivação',process:'Composição da base derivada',repoRole:'Repositório da plataforma',trigger:'Rotina diária das bases · matrix sintética',impact:'Produz somente a derivada da plataforma. Consumidores incorporam o novo pai no próprio CI; nenhum rollout é disparado pelo Hub.'},
 application:{name:'Build da aplicação',short:'Aplicação',process:'CI do consumidor',repoRole:'Repositório da aplicação consumidora',trigger:'CI do consumidor · commit / release sintéticos',impact:'Reconstrói somente a aplicação neste workflow. Controles do CI, publicação e implantação continuam independentes; não atualiza outras aplicações.'}
};
const images=[
{id:'cert-ubi9',family:'ubi9',name:'ubi9/minimal',version:'9.6',layer:'Base certificada',layerKey:'certification',digest:dg('a14f'),parent:null,origin:{reference:'origin.invalid/ubi9/minimal:9.6',digest:dg('012a'),path:'Origem autorizada → proxy corporativo → build e hardening (fixture)'},gate:'approved',published:true,fresh:'fresh',observed:'18 nov, 07:05',source:'Actions de certificação + registro sintético',owner:'Certificação',run:'run-801'},
{id:'java21-17',family:'ubi9',name:'platform/java21',version:'2026.11.17',layer:'Derivada da plataforma',layerKey:'derivation',digest:dg('b3c7'),parent:'cert-ubi9',gate:'approved',published:true,fresh:'fresh',observed:'18 nov, 07:25',source:'Registry + Actions de derivação',owner:'Plataforma',run:'run-841'},
{id:'java21-18',family:'ubi9',name:'platform/java21',version:'2026.11.18-rc1',layer:'Derivada da plataforma',layerKey:'derivation',digest:dg('c91e'),parent:'cert-ubi9',gate:'blocked',published:false,fresh:'fresh',observed:'18 nov, 09:42',source:'Actions de derivação + relatório sintético',owner:'Plataforma',run:'run-842'},
{id:'payments-42',family:'ubi9',name:'apps/payments-api',version:'4.2.0',layer:'Imagem de aplicação',layerKey:'application',digest:dg('d24b'),parent:'java21-17',gate:'unknown',published:true,fresh:'stale',observed:'18 nov, 08:00',source:'CI do consumidor + observação de runtime',owner:'Pagamentos',run:'run-601'},
{id:'cert-distroless',family:'distroless',name:'distroless/nodejs22',version:'debian12',layer:'Base certificada',layerKey:'certification',digest:dg('e83a'),parent:null,origin:{reference:'origin.invalid/distroless/nodejs22:debian12',digest:dg('023b'),path:'Origem autorizada → proxy corporativo → build e hardening (fixture)'},gate:'approved',published:true,fresh:'fresh',observed:'18 nov, 08:10',source:'Actions de certificação + registro sintético',owner:'Certificação',run:'run-802'},
{id:'node22-08',family:'distroless',name:'platform/node22',version:'2026.11.18',layer:'Derivada da plataforma',layerKey:'derivation',digest:dg('f512'),parent:'cert-distroless',gate:'unknown',published:false,fresh:'unknown',observed:null,source:'Relatório da derivação ausente',owner:'Plataforma',run:'run-843'}
];
const runs=[
{id:'run-842',number:'842',image:'java21-18',status:'blocked',time:'09:42',duration:'4 min 18 s',workflow:'build-base-java.yml',attempt:1,commit:'8f30b72',ref:'main',result:'Composição da derivada concluída; publicação interrompida por controle desta camada.',reason:'Fixture derivation-v1: 1 vulnerabilidade crítica sem exceção válida. A modalidade real de aprovação da derivada permanece a conciliar.',steps:['FROM da base certificada · resolvido','Composição da plataforma · concluída','Controles da derivada · bloqueio sintético','Publicação da derivada · não executada']},
{id:'run-843',number:'843',image:'node22-08',status:'success',time:'09:35',duration:'3 min 52 s',workflow:'build-base-node.yml',attempt:1,commit:'ab41e28',ref:'main',result:'Workflow da derivada concluído; decisão e publicação não comprovadas.',reason:'Fonte da decisão da derivada não observada. Sucesso do CI não autoriza consumo.',steps:['FROM da base certificada · resolvido','Composição da plataforma · concluída','Workflow produtor · sucesso','Decisão da derivada · fonte ausente']},
{id:'run-802',number:'802',image:'cert-distroless',status:'success',time:'08:10',duration:'6 min 12 s',workflow:'certify-node-base.yml',attempt:1,commit:'ce482ad',ref:'main',result:'Base certificada produzida e publicada no cenário.',reason:'Gate de certificação observado em atestado sintético. A aprovação pertence a esta base, não à sua derivada.',steps:['Origem autorizada e aquisição · observadas','Build e hardening · etapa reportada','Scan da base certificada · relatório sintético observado','Gate de certificação · aprovado na fixture','Publicação da base certificada · confirmada']},
{id:'run-601',number:'601',image:'payments-42',status:'success',time:'07:45',duration:'4 min 31 s',workflow:'build-payments-app.yml',attempt:1,commit:'app42c7',ref:'release/4.2.0',result:'Imagem da aplicação construída e publicada; evidência dos controles de CI não recebida.',reason:'A proveniência identifica o pai usado. A aprovação da derivada não aprova a aplicação; controles específicos do CI são desconhecidos.',steps:['FROM da derivada · resolvido','Código e dependências da aplicação · build concluído','CI do consumidor · execução concluída / controles sem evidência','Publicação da aplicação · observada separadamente']},
{id:'run-841',number:'841',image:'java21-17',status:'success',time:'07:25',duration:'5 min 09 s',workflow:'build-base-java.yml',attempt:1,commit:'7e29a61',ref:'main',result:'Derivada produzida; decisão e publicação observadas na fixture.',reason:'Atestado sintético derivation-v1 satisfeito. Isso não define se o processo real de aprovação da derivada é humano, automático ou combinado.',steps:['FROM da base certificada · resolvido','Composição da plataforma · concluída','Decisão da derivada · aprovada na fixture','Publicação da derivada · confirmada']},
{id:'run-801',number:'801',image:'cert-ubi9',status:'success',time:'07:05',duration:'7 min 10 s',workflow:'certify-ubi-base.yml',attempt:1,commit:'ce913a2',ref:'main',result:'Base certificada produzida e publicada no cenário.',reason:'Gate de certificação observado em atestado sintético. A composição e aprovação de cada filho permanecem independentes.',steps:['Origem autorizada e aquisição · observadas','Build e hardening · etapa reportada','Scan da base certificada · relatório sintético observado','Gate de certificação · aprovado na fixture','Publicação da base certificada · confirmada']}
];
for(const i of images){
 const app=i.layerKey==='application',cert=i.layerKey==='certification';
 i.decision={id:'DEC-'+i.id,layer:i.layerKey,point:app?'Controles / gateway do CI da aplicação':cert?'Gate de certificação da base':'Decisão / controles da derivada',authority:app?'CI do consumidor · evidência da autoridade não recebida':cert?'Controle competente da certificação · atestado sintético':'Controle competente da derivação · atestado sintético',policy:i.gate==='unknown'?null:cert?'fixture-certification-v1':'fixture-derivation-v1',observed:i.gate==='unknown'?null:i.observed,mode:cert?'Modalidade não definida pelo Hub':app?'Contrato próprio do CI consumidor':'Modalidade real de aprovação a conciliar; não inferir humana, automática ou combinada'};
 const r=runs.find(r=>r.id===i.run),parent=images.find(x=>x.id===i.parent),layer=layerInfo[i.layerKey];
 Object.assign(r,{layer:i.layerKey,process:layer.process,repoRole:layer.repoRole,trigger:layer.trigger,repository:app?'synthetic/payments-api':cert?'synthetic/certified-images':'synthetic/platform-images',date:'18 nov',input:{artifact:parent?.id||null,platform:'linux/amd64',reference:parent?parent.name+'@'+parent.digest:i.origin.reference,digest:parent?.digest||i.origin.digest,recipe:cert?'certify-'+i.family+'@demo':app?'payments-api@4.2.0':families[i.family].recipe},output:{artifact:i.id,digest:i.digest,platform:'linux/amd64'},scopeStages:r.steps.map((label,index)=>({label,index,layer:i.layerKey,decisionPoint:/Gate de certificação|Decisão da derivada|Controles da derivada|controles sem evidência/.test(label)}))});
}
const consumers=[{id:'payments',name:'payments-api',image:'payments-42',base:'java21-17',environment:'Produção',declared:'platform/java21:2026.11.17@'+dg('b3c7'),built:dg('b3c7'),deployed:dg('d24b'),observed:'18 nov, 08:00',fresh:'stale',owner:'Pagamentos'},{id:'billing',name:'billing-worker',image:null,base:'java21-17',environment:'Homologação',declared:'platform/java21:2026.11.17',built:dg('b3c7'),deployed:null,observed:null,fresh:'unknown',owner:'Cobrança'}];
// Observações sintéticas de catálogo. Uma descoberta pode existir antes de qualquer tentativa.
const releaseLines = [
  {id: 'ubi9', family: 'ubi9', name: 'UBI 9', repository: 'ubi9/minimal', platform: 'linux/amd64', support: 'Suportada'},
  {id: 'node22', family: 'distroless', name: 'Node 22', repository: 'distroless/nodejs22', platform: 'linux/amd64', support: 'Suportada'},
  {id: 'node24', family: 'distroless', name: 'Node 24', repository: 'distroless/nodejs24', platform: 'linux/amd64', support: 'Suportada'},
  {id: 'node26', family: 'distroless', name: 'Node 26', repository: 'distroless/nodejs26', platform: 'linux/amd64', support: 'Homologação pendente'}
];
// Ordem autorizada de promoção por linha e plataforma, independente da chegada das observações.
const catalogPromotions = [
  {line: 'ubi9', family: 'ubi9', platform: 'linux/amd64', order: 1, image: 'cert-ubi9',
   name: 'ubi9/minimal', digest: dg('a14f'),
   decision: {id: 'DEC-cert-ubi9', gate: 'approved', digest: dg('a14f')},
   receipt: {id: 'ECR-ubi9-r1', confirmed: true, immutable: true, tag: '9.6-r1', digest: dg('a14f'), observed: '18 nov, 07:05'}},
  {line: 'node22', family: 'distroless', platform: 'linux/amd64', order: 1, image: 'cert-distroless',
   name: 'distroless/nodejs22', digest: dg('e83a'),
   decision: {id: 'DEC-cert-distroless', gate: 'approved', digest: dg('e83a')},
   receipt: {id: 'ECR-node22-r1', confirmed: true, immutable: true, tag: 'debian12-r1', digest: dg('e83a'), observed: '18 nov, 08:10'}},
  {line: 'node24', family: 'distroless', platform: 'linux/amd64', order: 3,
   name: 'distroless/nodejs24', digest: dg('ad24'),
   decision: {id: 'DEC-node24-r3', gate: 'approved', digest: dg('ad24')},
   receipt: {id: 'ECR-node24-r3', confirmed: true, immutable: true, tag: 'debian12-r3', digest: dg('ad24'), observed: '17 nov, 16:20'}}
];
const discoveries = [
  {kind: 'new-major', line: 'node26', platform: 'linux/amd64', observedAt: '2026-11-18T09:20:00-03:00', time: '09:20', source: 'Catálogo upstream', title: 'Nova major aguarda homologação',
   note: 'A origem publicou Node 26. A equipe de certificação ainda precisa homologar esta linha.',
   candidate: {reference: 'origin.invalid/distroless/nodejs26:debian12', digest: dg('c026'), state: 'Homologação pendente'}},
  {kind: 'waiting-upstream', line: 'node22', platform: 'linux/amd64', observedAt: '2026-11-18T09:10:00-03:00', time: '09:10', source: 'Aviso de pacote e catálogo upstream',
   title: 'Correção aguarda imagem upstream', note: 'O pacote fictício lib-demo tem correção na versão 1.1. A consulta diária encontrou o mesmo digest upstream usado na última certificação de Node 22. A próxima consulta diária verificará a imagem dessa linha.'},
  {kind: 'pending-candidate', line: 'node24', platform: 'linux/amd64', observedAt: '2026-11-18T08:55:00-03:00', time: '08:55', source: 'Catálogo upstream',
   title: 'Candidata da linha suportada identificada', note: 'A consulta encontrou um novo digest de Node 24. A correção do pacote nessa imagem ainda precisa ser verificada.',
   candidate: {reference: 'origin.invalid/distroless/nodejs24:debian12', digest: dg('c024'), state: 'Aguardando certificação'}},
  {kind: 'candidate', line: 'ubi9', platform: 'linux/amd64', observedAt: '2026-11-18T06:50:00-03:00', time: '06:50', source: 'Catálogo upstream', title: 'Novo digest encaminhado à certificação',
   note: 'A origem publicou UBI 9.6 com novo digest para a linha suportada. A mudança de digest, por si só, não comprova a correção do pacote.',
   candidate: {reference: 'origin.invalid/ubi9/minimal:9.6', digest: dg('012a')}, run: 'run-801'}
];
// Comparação do manifesto da mesma plataforma no exemplo de aquisição da #801.
const acquisition = {
  run: 'run-801', publicationReceipt: 'ECR-ubi9-r1', remoteReference: 'jfrog.invalid/remote/ubi9/minimal:9.6',
  receivedDigest: dg('012a'), platform: 'linux/amd64'
};
const consumerChange = {
  consumer: 'payments', environments: ['Produção', 'Homologação'], pr: 73, merged: '18 nov, 07:33',
  certificationRun: 'run-801', derivationRun: 'run-841', applicationRun: 'run-601',
  state: 'merged', mergeCommit: 'app42c7', repository: 'synthetic/payments-api',
  previous: 'platform/java21:2026.11.16', proposed: 'platform/java21:2026.11.17@' + dg('b3c7'),
  tests: 'Resultado dos testes sem evidência.'
};

// Avaliações sintéticas explícitas; ausência de entrada significa não avaliado.
const scanEvidence={
 'cert-ubi9':{id:'SCAN-cert-ubi9',total:0,fixable:0,critical:0,observed:'18 nov, 07:04',source:'Relatório de scan sintético da certificação'},
 'cert-distroless':{id:'SCAN-cert-distroless',total:0,fixable:0,critical:0,observed:'18 nov, 08:09',source:'Relatório de scan sintético da certificação'},
 'java21-17':{id:'SCAN-java21-17',total:0,fixable:0,critical:0,observed:'18 nov, 07:23',source:'Relatório de scan sintético'},
 'java21-18':{id:'SCAN-java21-18',total:1,fixable:1,critical:1,observed:'18 nov, 09:41',source:'Relatório de scan sintético'}
};
const KEY='base-image-hub-standalone-v1';
const defaults=()=>({persona:'operator',family:'all',requests:[],filters:{images:{search:'',status:'all'},runs:{search:'',status:'all',role:'all'},requests:{search:'',status:'all'}}});
let state=defaults(),storageAvailable=true,recoveredStorage=false;
function hydrate(raw){
 const clean=defaults();
 if(!raw||typeof raw!=='object'||Array.isArray(raw)){recoveredStorage=true;return clean;}
 if(['operator','reader'].includes(raw.persona))clean.persona=raw.persona;else recoveredStorage=true;
 if(['all',...Object.keys(families)].includes(raw.family))clean.family=raw.family;else recoveredStorage=true;
 const filterStatuses={images:['all','approved','blocked','unknown','attention'],runs:['all','success','blocked'],requests:['all','rerun','update','evaluate','reconcile']};
 for(const page of Object.keys(clean.filters)){
  const f=raw.filters?.[page];
  if(!f||typeof f!=='object'){recoveredStorage=true;continue;}
  if(typeof f.search==='string'&&f.search.length<=1000)clean.filters[page].search=f.search;else recoveredStorage=true;
  if(page==='runs'&&['all',...Object.keys(layerInfo)].includes(f.role))clean.filters.runs.role=f.role;
  if(filterStatuses[page].includes(f.status))clean.filters[page].status=f.status;else recoveredStorage=true;
 }
 const ids=new Set(),keys=new Set();
 if(!Array.isArray(raw.requests)){recoveredStorage=true;return clean;}
 for(const r of raw.requests){
  const im=r&&images.find(i=>i.id===r.image),run=r&&runs.find(x=>x.id===r.target);
  const valid=r&&typeof r==='object'&&im&&['rerun','update','evaluate','reconcile'].includes(r.type)&&typeof r.id==='string'&&/^REQ-\d+$/.test(r.id)&&Number.isSafeInteger(r.sequence)&&r.sequence>0&&r.sequence<10000000&&typeof r.key==='string'&&r.key.length>0&&r.key.length<=128&&typeof r.reason==='string'&&r.reason.trim().length>=8&&r.reason.length<=500&&typeof r.inputs==='string'&&r.inputs.length<=4000&&(r.type==='rerun'?run?.image===im.id:r.target===im.id)&&(!['update','evaluate'].includes(r.type)||im.layerKey!=='application')&&!ids.has(r.id)&&!keys.has(r.key);
  if(!valid){recoveredStorage=true;continue;}
  ids.add(r.id);keys.add(r.key);
  clean.requests.push({id:r.id,sequence:r.sequence,key:r.key,type:r.type,target:r.target,image:r.image,reason:r.reason,inputs:r.inputs,...(typeof r.workflow==='string'&&r.workflow.length<500?{workflow:r.workflow}:{}),...(typeof r.impact==='string'&&r.impact.length<2000?{impact:r.impact}:{}),...(r.layer===im.layerKey?{layer:r.layer}:{})});
 }
 return clean;
}
try{const stored=localStorage.getItem(KEY);if(stored!==null){try{state=hydrate(JSON.parse(stored));}catch{recoveredStorage=true;}}}catch{storageAvailable=false;}

function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageAvailable=false;}$('storage-note').textContent=storageAvailable?'Pedidos mantidos neste navegador':'Armazenamento indisponível · pedidos apenas nesta página';}
const imageById=id=>images.find(i=>i.id===id),runById=id=>runs.find(r=>r.id===id);
const scoped=i=>state.family==='all'||i.family===state.family;
const short=d=>d?d.slice(0,19)+'…':'Desconhecido';
const badge=(label,kind='gray')=>`<span class="badge ${kind}">${esc(label)}</span>`;
const decisionStatus=i=>i.gate==='approved'?badge('Aprovado · sintético','good'):i.gate==='blocked'?badge('Bloqueado · sintético','bad'):badge('Desconhecido','gray');
const gate=i=>`<div class="decision-summary" data-decision-layer="${i.layerKey}"><span class="decision-label">${esc(i.decision.point)}</span>${decisionStatus(i)}</div>`;
const runStatus=r=>r.status==='blocked'?badge('Bloqueada nesta camada','bad'):badge('Workflow concluído','good');
const fresh=i=>i.fresh==='fresh'?badge('Observado','good'):i.fresh==='stale'?badge('Desatualizado','warn'):badge('Fonte desconhecida','gray');
const titles={operation:'Operação',images:'Imagens',runs:'Execuções',requests:'Pedidos',image:'Ficha da imagem',run:'Detalhe da execução',request:'Detalhe do pedido'};
let route={page:'operation',id:null,params:new URLSearchParams()},draft=null,returnFocus=null,toastTimer;
const routeString=()=>location.hash.slice(1)||'/operation';
function href(page,id,extra=''){const from=encodeURIComponent(routeString());return `#/${page}/${encodeURIComponent(id)}?from=${from}${extra}`;}
function imageLink(i,label,focusKey='image-'+i.id){return `<a href="${href('image',i.id)}" data-focus="${esc(focusKey)}">${esc(label||i.name)}</a>`;}
function runLink(r,label){return `<a href="${href('run',r.id)}" data-focus="run-${r.id}">${esc(label||'#'+r.number+' · tentativa '+r.attempt)}</a>`;}
function head(title,desc,right=''){return `<div class="pagehead"><div><p class="eyebrow">BASE IMAGE HUB / ${esc(state.family==='all'?'TODAS AS FAMÍLIAS':families[state.family].name)}</p><h1>${title}</h1><p class="sub">${desc}</p></div>${right}</div>`;}
function table(headers,rows){return `<div class="tablewrap"><table${headers[0]==='Execução'?' data-runs-table':''}><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;}
function empty(title='Nenhum resultado neste contexto',text='Ajuste a busca ou os filtros para encontrar registros.'){return `<div class="empty"><h3>${title}</h3><p>${text}</p><button class="btn" data-action="clear-filters">Limpar busca e filtros</button></div>`;}
function action(type,id,label,cls=''){return `<button class="btn ${cls}" data-action="${type}" data-id="${id}" data-focus="${type}-${id}" ${state.persona==='reader'?'disabled aria-disabled="true" title="Leitor não pode criar pedidos"':''}>${label}</button>`;}
function toolbar(page,placeholder,options){const f=state.filters[page];return `<div class="toolbar"><label class="search">Buscar<input id="search" type="search" value="${esc(f.search)}" placeholder="${placeholder}" data-filter="search" autocomplete="off"></label>${page==='runs'?`<label>Camada<select id="role-filter" data-filter="role"><option value="all" ${f.role==='all'?'selected':''}>Todas as camadas</option>${Object.entries(layerInfo).map(([key,l])=>`<option value="${key}" ${f.role===key?'selected':''}>${l.name}</option>`).join('')}</select></label>`:''}<label>${page==='requests'?'Operação':page==='runs'?'Resultado do workflow':'Estado'}<select id="status-filter" data-filter="status">${options.map(([v,l])=>`<option value="${v}" ${f.status===v?'selected':''}>${l}</option>`).join('')}</select></label><button class="btn" data-action="clear-filters">Limpar</button></div>`;}

function runsTable(list) {
  return table(['Execução', 'Imagem e camada', 'Workflow', 'Decisão da camada'], list.map(r => {
    const i = imageById(r.image);
    const decision = i.gate === 'unknown' ? 'Sem evidência' : i.gate === 'approved' ? 'Aprovada' : 'Bloqueada';
    const color = {approved: 'good', blocked: 'bad', unknown: 'gray'}[i.gate];
    return `<tr data-run-id="${r.id}" data-layer="${r.layer}">
      <td>${runLink(r, '#' + r.number)}<small>${r.date} · ${r.time} BRT</small></td>
      <td>${imageLink(i)}<small>${i.version} · ${layerInfo[r.layer].short}</small></td>
      <td><span class="mobile-field">Workflow</span>${r.workflow}<small>${r.status === 'blocked' ? 'Interrompido' : 'Concluído'} · tentativa ${r.attempt}</small></td>
      <td><span class="mobile-field">Decisão da camada</span>${badge(decision, color)}</td></tr>`;
  }));
}

function consumerCoverage() {
  const consumer = consumers.find(item => item.id === consumerChange.consumer);
  if (!consumer) return consumers;
  const missing = consumerChange.environments.filter(environment =>
    !consumers.some(item => item.name === consumer.name && item.image === consumer.image && item.environment === environment)
  );
  return consumers.concat(missing.map(environment => ({
    ...consumer, environment, observed: null, deployed: null, fresh: 'unknown'
  })));
}

function consumptionSummary(){
 const visible=consumerCoverage().filter(c=>scoped(imageById(c.base)));
 const environments=[...new Set(visible.map(c=>c.environment))];
 return `<section class="panel" id="consumption-summary"><div class="panelhead"><div><h2>Consumo por ambiente</h2><p>Ambientes dos consumidores · mesma origem das fichas</p></div>${badge('COBERTURA','blue')}</div>${environments.length?environments.map(environment=>{const rows=visible.filter(c=>c.environment===environment),historical=rows.filter(c=>c.deployed).length,stale=rows.filter(c=>c.deployed&&c.fresh==='stale').length,current=rows.filter(c=>c.deployed&&c.observed&&c.fresh==='fresh').length,unknown=rows.filter(c=>!c.deployed).length;return `<div class="row"><div><strong>${esc(environment)} · ${rows.length} ${rows.length===1?'relação':'relações'}</strong><p>${rows.map(c=>esc(c.name)).join(', ')}</p><div class="consumption-counts">${rows.filter(c=>c.declared).length} referência declarada · ${rows.filter(c=>c.built).length} pai de build observado<br>${historical} digest de aplicação observado · ${unknown} runtime desconhecido<br>${current+' atual(is) · '+stale+' desatualizada(s)'}</div></div><div class="end">${badge(current===rows.length?'Atual':current?'Parcial':stale?'Desatualizado':'Desconhecido',current===rows.length?'good':current||stale?'warn':'gray')}<p><a href="${href('image',rows[0].base,'&section=consumers')}" class="link">Ver relações →</a></p></div></div>`;}).join(''):'<div class="pad"><p class="sub">Nenhuma relação de consumo observada para esta família. Cobertura desconhecida.</p></div>'}<div class="pad"><p class="flow-note">Digest implantado, quando observado, pertence à aplicação. Histórico não comprova o estado atual; ausência de fonte não significa ausência de uso.</p></div></section>`;
}
function productionContext(i){const parent=imageById(i.parent),own=runById(i.run),children=images.filter(child=>child.parent===i.id);return `<section class="panel" id="production-context"><div class="panelhead"><div><h2>Produção e propagação observada</h2><p>Pai consumido, produção própria e todos os filhos conhecidos</p></div></div><div class="pad"><dl class="fields"><div><dt>Produção da entrada</dt><dd>${parent?runLink(runById(parent.run))+`<br>${layerInfo[parent.layerKey].name}`:'Origem externa autorizada · referência e digest sintéticos; execução upstream fora da cobertura'}</dd></div><div><dt>Produção deste artefato</dt><dd>${runLink(own)}<br>${layerInfo[own.layer].name} · ${own.time} BRT</dd></div></dl><p class="flow-note">${layerInfo[i.layerKey].impact}</p></div>${children.map(child=>`<div class="row"><div>${imageLink(child)}<p>${runLink(runById(child.run))} · ${layerInfo[child.layerKey].name}</p><code>Pai consumido: ${short(i.digest)}</code></div><div>${decisionStatus(child)}<p>${child.published?'Publicação observada':'Publicação não confirmada'}</p></div></div>`).join('')}${!children.length?'<div class="pad"><p class="sub">Sem build de filho observado para este digest; próximos consumidores continuam desconhecidos até existir evidência.</p></div>':''}<div class="pad"><p class="flow-note">A lista não comprova cobertura completa do parque. Consumidores declarados, builds e runtime são observações diferentes.</p></div></section>`;}
function layerOperations() {
  return `<div id="lifecycle-overview" class="layer-operations">${Object.entries(layerInfo).map(([key, layer]) => {
    const attempts = runs.filter(r => r.layer === key && scoped(imageById(r.image)));
    const count = attempts.length;
    return `<article class="layer-operation lifecycle-card" data-layer="${key}">
      <h3>${layer.name}</h3><p>${count ? count + (count === 1 ? ' execução' : ' execuções') + ' · última às ' + attempts[0].time : 'Sem execução observada'}</p>
      <a href="#/runs?role=${key}&status=all&search=&family=${state.family}">Ver execuções</a>
    </article>`;
  }).join('')}</div>`;
}

function routineContext(){
 const allRuns=runs.filter(r=>scoped(imageById(r.image))),visibleRuns=allRuns.filter(r=>state.filters.runs.role==='all'||r.layer===state.filters.runs.role),workflows=[...new Set(visibleRuns.map(r=>r.workflow))];
 const visibleImages=images.filter(scoped),visibleConsumers=consumers.filter(c=>scoped(imageById(c.base))),gateTimes=visibleImages.map(i=>i.decision.observed).filter(Boolean).sort(),runtimeTimes=visibleConsumers.filter(c=>c.deployed&&c.observed).map(c=>c.observed).sort(),missing=visibleImages.filter(i=>i.gate==='unknown').length;
 return `<section class="panel section-gap" id="routine-context"><div class="panelhead"><div><h2>Workflows produtores e fontes de coleta</h2><p>Produtores respeitam família e papel; fontes abaixo descrevem o contexto da família</p></div></div><div class="notice routines-note">As tentativas apresentadas são exemplos sintéticos, não IDs, repositórios ou topologia real da matrix. O vínculo job/matrix depende de observar os workflows reais. As duas bases têm rotina diária no processo informado; o CI da aplicação pertence ao consumidor. O Hub não substitui esses workflows nem cria um agendador. Evento extraordinário de reexecução é apenas um pedido separado, sem cancelar a rotina diária.</div><div class="routine-grid">${workflows.map(workflow=>{const r=visibleRuns.find(r=>r.workflow===workflow);return `<article class="routine-card" data-producer-layer="${r.layer}"><div class="actions">${badge(layerInfo[r.layer].name,'blue')}${runStatus(r)}</div><h3>${workflow}</h3><dl class="fields"><div class="wide"><dt>Papel do repositório / processo</dt><dd>${r.repoRole}<br>${r.process}</dd></div><div class="wide"><dt>Gatilho</dt><dd>${r.trigger}</dd></div><div><dt>Última execução observada</dt><dd>${r.date}, ${r.time} BRT</dd></div><div><dt>Próxima prevista</dt><dd>Horário não informado</dd></div><div class="wide"><dt>Histórico desta camada</dt><dd>${visibleRuns.filter(x=>x.workflow===workflow).length} tentativa(s) observada(s) · ${runLink(r,'abrir última')}</dd></div></dl><p class="flow-note">${layerInfo[r.layer].impact}</p></article>`;}).join('')||'<p class="sub">Nenhum produtor observado para este papel no contexto. Cobertura desconhecida.</p>'}</div><div class="panelhead"><div><h2>Fontes observadoras · não produtoras</h2><p>Não entram na contagem de execuções nem comprovam um workflow de coleta existente</p></div></div><div class="routine-grid"><article class="routine-card" data-observer-source="decisions"><div class="actions">${badge('Fonte de coleta','gray')}${badge(missing?'Parcial':'Observada',missing?'warn':'good')}</div><h3>Decisões e controles por camada</h3><dl class="fields"><div><dt>Última observação conhecida</dt><dd>${gateTimes.at(-1)||'Desconhecida'}</dd></div><div><dt>Próxima coleta prevista</dt><dd>Não informada</dd></div><div class="wide"><dt>Rotina responsável pela coleta</dt><dd>Não identificada · sem run de coleta</dd></div></dl><p class="flow-note">${missing} decisão(ões)/controle(s) sem fonte. Observar uma decisão não aprova nenhum artefato.</p></article><article class="routine-card" data-observer-source="runtime"><div class="actions">${badge('Fonte de coleta','gray')}${badge(runtimeTimes.length?'Desatualizada':'Desconhecida',runtimeTimes.length?'warn':'gray')}</div><h3>Consumo em runtime</h3><dl class="fields"><div><dt>Última observação conhecida</dt><dd>${runtimeTimes.at(-1)||'Desconhecida'}</dd></div><div><dt>Próxima coleta prevista</dt><dd>Não informada</dd></div><div class="wide"><dt>Rotina responsável pela coleta</dt><dd>Não identificada · sem run de coleta</dd></div></dl><p class="flow-note">${runtimeTimes.length?'Às 10:00, o dado das 08:00 excede a janela sintética de 60 min.':'Nenhuma observação runtime neste contexto.'} Sem agenda conhecida, atraso de execução é indeterminado.</p></article></div></section>`;
}

function securitySection(i){const scan=scanEvidence[i.id];return `<section class="panel" id="security-evidence"><div class="panelhead"><div><h2>Vulnerabilidades e controles</h2><p>Avaliação por digest · dados sintéticos, sem verificação real</p></div>${badge(scan?'Scan observado':'Não avaliado',scan?'blue':'gray')}</div><div class="pad"><dl class="scan-metrics">${[['Vulnerabilidades totais',scan?.total],['Com correção disponível',scan?.fixable],['Críticas',scan?.critical]].map(([label,value])=>`<div><dt>${label}</dt><dd ${value===undefined?'class="unknown"':''}>${value===undefined?'Não avaliado':value}</dd></div>`).join('')}</dl><p class="source-note">${scan?`${scan.source} · ${scan.observed} · ${scan.id}. ${scan.fixable?'Correção disponível não significa correção aplicada; o gate permanece bloqueado.':'Zero achados nesta avaliação fictícia não comprova ausência real de vulnerabilidades.'}`:'Fonte de scan não observada. Não inferir zero vulnerabilidades a partir da aprovação do gate ou do sucesso do CI.'}</p></div>${scan?`<details class="evidence"><summary>${scan.id} · evidência sanitizada ${badge('SINTÉTICA','blue')}</summary><dl class="fields"><div class="wide"><dt>Entrada / subject OCI · linux/amd64</dt><dd><code>${i.digest}</code></dd></div><div><dt>Tentativa produtora</dt><dd>${runLink(runById(i.run))} · ${layerInfo[i.layerKey].name}</dd></div><div><dt>Resultado observado</dt><dd>${scan.total} achado(s), ${scan.fixable} com correção, ${scan.critical} crítico(s)</dd></div><div><dt>Motivo / fonte</dt><dd>${scan.source}; fixture local de ${scan.observed}</dd></div></dl>${scan.critical?'<pre>package: libexample 1.0 (sintético)\nfixed_version: 1.1 (sintética)\nseverity: CRITICAL\nexception: absent\nfix_applied: false</pre>':''}<p class="flow-note">A avaliação não assina o artefato nem muda o resultado do gate.</p></details>`:''}<div class="control-list">${['SBOM','Assinatura','Hardening'].map(control=>`<div class="row"><div><strong>${control}</strong><p>Evidência específica não observada para este digest</p></div>${badge('Desconhecido')}</div>`).join('')}</div><div class="pad"><p class="flow-note">Aprovação de gate, publicação e proveniência não substituem as evidências específicas destes controles.</p></div></section>`;}
function confirmedPublication(line, promotion) {
  if (!line || !promotion || promotion.line !== line.id || promotion.family !== line.family ||
      promotion.platform !== line.platform || promotion.name !== line.repository) return;
  const {decision, receipt, digest} = promotion;
  if (!Number.isSafeInteger(promotion.order) || promotion.order < 1 || !/^sha256:[a-f0-9]{64}$/.test(digest) ||
      decision?.gate !== 'approved' || !decision.id || decision.digest !== digest ||
      receipt?.confirmed !== true || receipt.immutable !== true || !receipt.id || !receipt.tag ||
      !receipt.observed || receipt.digest !== digest) return;

  const artifact = imageById(promotion.image);
  if (promotion.image) {
    const run = artifact && runById(artifact.run);
    if (!artifact || artifact.layerKey !== 'certification' || artifact.family !== line.family ||
        artifact.name !== promotion.name || artifact.digest !== digest || artifact.gate !== 'approved' ||
        artifact.published !== true || artifact.decision?.id !== decision.id || !artifact.decision.observed ||
        run?.output?.digest !== digest || run.output.artifact !== artifact.id || run.output.platform !== line.platform) return;
  }
  return {artifact, name: promotion.name, tag: receipt.tag, digest, observed: receipt.observed,
    decisionId: decision.id, receiptId: receipt.id};
}

function currentPublication(line) {
  const promotions = catalogPromotions.filter(p => p.line === line.id).sort((a, b) => b.order - a.order);
  for (const promotion of promotions) {
    const publication = confirmedPublication(line, promotion);
    if (publication) return publication;
  }
}

function artifactPublication(image) {
  const promotions = catalogPromotions.filter(p => p.image === image.id).sort((a, b) => b.order - a.order);
  for (const promotion of promotions) {
    const publication = confirmedPublication(releaseLines.find(line => line.id === promotion.line), promotion);
    if (publication) return publication;
  }
}

function latestDiscovery(line) {
  return discoveries.filter(event => event.line === line.id && event.platform === line.platform &&
    Number.isFinite(Date.parse(event.observedAt))).sort((a, b) => Date.parse(b.observedAt) - Date.parse(a.observedAt))[0];
}

function certificationAttempt(line, event) {
  const run = event?.run && runById(event.run);
  const artifact = run && imageById(run.image);
  if (run?.layer === 'certification' && artifact?.family === line.family && artifact.name === line.repository &&
      artifact.run === run.id && run.output.platform === line.platform &&
      run.input.digest === event.candidate?.digest && run.input.reference === event.candidate?.reference) return run;
}

function catalogLink(line, label) {
  const params = new URLSearchParams({family: state.family, line: line.id, from: routeString()});
  return `<a href="#/images?${esc(params)}" data-focus="line-${line.id}">${esc(label)}</a>`;
}

function discoveryPanel() {
  const latest = releaseLines.filter(scoped).map(line => ({line, event: latestDiscovery(line)}))
    .filter(({event}) => event).sort((a, b) => Date.parse(b.event.observedAt) - Date.parse(a.event.observedAt));
  const rows = latest.map(({line, event}) => {
    const attempt = certificationAttempt(line, event);
    const context = event.kind === 'query-error' ? ' Disponibilidade da imagem indeterminada. Reconsultar a origem.' :
      attempt ? '' : ' Sem tentativa de certificação confirmada para este evento.';
    return `<article class="triage-row" data-opportunity="${esc(event.kind)}">
      <div><small>${esc(families[line.family].name)} · ${esc(line.name)} · ${esc(event.source)} · <time datetime="${esc(event.observedAt)}">${esc(event.observedAt.slice(0, 10))} · ${esc(event.time)} BRT</time></small>
        <h3>${esc(event.title)}</h3><p>${esc(event.note)}${context}</p></div>
      ${attempt ? runLink(attempt, 'Abrir certificação #' + attempt.number + ' →') : catalogLink(line, 'Consultar ' + line.name + ' →')}
    </article>`;
  });
  return `<section class="panel section-gap" id="discovery"><div class="panelhead"><div><h2>Descoberta diária</h2>
    <p>Consulta mais recente por linha e plataforma · observações sintéticas</p></div></div>${rows.join('') || '<p class="pad">Sem consulta observada neste contexto.</p>'}</section>`;
}

function candidateStatus(line, event) {
  if (!event) return 'Disponibilidade desconhecida · sem consulta observada';
  if (event.kind === 'query-error') return 'Falha na consulta · disponibilidade indeterminada. Reconsultar a origem.';
  if (event.kind === 'waiting-upstream') return 'Aguardando imagem upstream com a correção do pacote · consulta observou o mesmo digest';
  if (!event.candidate) return 'Sem candidata identificada nesta consulta';
  const attempt = certificationAttempt(line, event);
  const candidate = event.candidate;
  const status = attempt ? runLink(attempt, 'Certificação #' + attempt.number) :
    event.run ? 'Correlação com a tentativa sem confirmação' : esc(candidate.state || 'Candidata identificada') + ' · sem tentativa';
  return `${esc(candidate.reference)}<code>${esc(candidate.digest)}</code><small>${status}</small>
    <small>Correção do pacote nessa imagem ainda não verificada.</small>`;
}

function catalogPanel() {
  const selectedLine = releaseLines.find(line => line.id === route.params.get('line') && scoped(line));
  const cards = releaseLines.filter(scoped).map(line => {
    const latest = currentPublication(line);
    const reference = latest && latest.name + ':' + latest.tag;
    const publication = latest
      ? `${latest.artifact ? imageLink(latest.artifact, reference, 'publication-' + line.id) : esc(reference)}
         <code>${esc(latest.digest)}</code><small>Decisão aprovada · ${esc(latest.decisionId)}<br>
         Recibo de publicação · ${esc(latest.receiptId)}<br>Tag imutável no ECR sintético · ${esc(latest.observed)} BRT${latest.artifact ? '' : ' · tentativa fora do histórico exibido'}</small>`
      : 'Sem certificada publicada confirmada';
    return `<article id="line-${line.id}" class="major-line" data-line="${line.id}" tabindex="-1">
      <div><h3>${esc(line.name)}</h3><small>${esc(families[line.family].name)}</small>${badge(line.support, line.support === 'Suportada' ? 'good' : 'warn')}</div>
      <dl><div data-certified><dt>Última certificada publicada</dt><dd>${publication}</dd></div>
          <div data-candidate><dt>Candidata upstream</dt><dd>${candidateStatus(line, latestDiscovery(line))}</dd></div></dl>
    </article>`;
  });
  const backLink = selectedLine && route.params.has('from') ? crumb(selectedLine.name) : '';
  return backLink + `<section id="release-lines" class="panel catalog-panel"><div class="panelhead"><div><h2>Linhas por major</h2>
    <p>Suporte interno e última publicação em linux/amd64 por linha. Versões e decisões sintéticas.</p></div></div>${cards.join('')}</section>`;
}

function deliveryPath(r) {
  const change = consumerChange;
  const certRun = runById(change.certificationRun);
  const derivedRun = runById(change.derivationRun);
  const appRun = runById(change.applicationRun);
  if (!r || ![certRun, derivedRun, appRun].some(run => run?.id === r.id)) return '';

  const certified = imageById(certRun?.image);
  const derived = imageById(derivedRun?.image);
  const app = imageById(appRun?.image);
  const consumer = consumers.find(item => item.id === change.consumer);
  const discovery = discoveries.find(event => certRun && event.run === certRun.id);
  const candidate = discovery?.candidate;
  const input = certRun?.input;
  const line = releaseLines.find(item => item.id === discovery?.line);
  const promotion = catalogPromotions.find(item => certified && item.image === certified.id &&
    item.line === line?.id && item.receipt?.id === acquisition.publicationReceipt);
  const receipt = line && promotion && confirmedPublication(line, promotion);

  // Uma comparação incompleta nunca identifica dois valores ausentes como iguais.
  function identity(...pairs) {
    if (pairs.some(([a, b]) => a && b && a !== b)) return 'blocked';
    return pairs.every(([a, b]) => a && b) ? 'linked' : 'unknown';
  }
  function output(image, run) {
    return identity([image?.id, run?.output?.artifact], [image?.digest, run?.output?.digest],
      [image?.run, run?.id]);
  }
  function parentInput(parent, producer, child, build) {
    return identity([parent?.id, child?.parent], [parent?.id, build?.input?.artifact],
      [parent?.digest, build?.input?.digest], [producer?.output?.platform, build?.input?.platform]);
  }
  function publication(image, run, prior) {
    if (prior !== 'linked') return prior;
    if (image?.gate === 'blocked' || run?.status === 'blocked') return 'blocked';
    const subject = output(image, run);
    if (subject !== 'linked') return subject;
    return image?.gate === 'approved' && image.decision?.observed && image.decision.layer === run?.layer &&
      run?.status === 'success' && image.published === true ? 'linked' : 'unknown';
  }
  const acquired = identity([candidate?.reference, input?.reference], [candidate?.digest, input?.digest],
    [discovery?.platform, input?.platform], [certified?.origin?.digest, input?.digest],
    [input?.digest, acquisition.receivedDigest], [input?.platform, acquisition.platform],
    [certRun?.id, acquisition.run]);
  let certification = publication(certified, certRun, acquired);
  if (certification === 'linked' && !receipt) certification = 'unknown';
  const derivation = certification === 'linked'
    ? publication(derived, derivedRun, parentInput(certified, certRun, derived, derivedRun)) : 'unknown';

  const proposal = change.proposed;
  const expectedFrom = derived && derived.name + ':' + derived.version + '@' + derived.digest;
  let pr = 'unknown';
  if (derivation === 'linked' && change.pr && change.repository && proposal) {
    if (proposal !== expectedFrom && proposal !== derived.name + '@' + derived.digest) pr = 'blocked';
    else if (change.state === 'open') pr = 'open';
    else if (change.state === 'merged' && change.merged && change.mergeCommit) pr = 'linked';
  }
  let application = 'unknown';
  if (pr === 'linked') {
    const checks = [parentInput(derived, derivedRun, app, appRun), output(app, appRun),
      identity([change.mergeCommit, appRun?.commit], [change.repository, appRun?.repository],
        [consumer?.image, app?.id], [consumer?.built, derived?.digest])];
    if (checks.includes('blocked') || appRun?.status === 'blocked' || app?.gate === 'blocked') application = 'blocked';
    else if (checks.every(state => state === 'linked') && appRun?.status === 'success' && app?.published === true) application = 'linked';
  }

  const reference = image => image.name + ':' + image.version;
  const attemptLink = run => !run ? '' : run.id === r.id
    ? '<strong aria-current="step">#' + esc(r.number) + ' · esta tentativa</strong>'
    : runLink(run, 'Abrir #' + run.number + ' →');
  const code = value => '<code>' + esc(value) + '</code>';
  const stageText = (state, positive, blocked, missing) => state === 'linked' ? positive
    : state === 'blocked' ? blocked : missing;

  const environments = (change.environments || []).map(environment => {
    const observed = consumers.find(item => consumer && app && item.name === consumer.name &&
      item.image === app.id && item.environment === environment);
    const comparable = observed?.deployed && observed.observed && app?.digest;
    let status = 'unknown';
    let note = 'Sem observação datada desta aplicação neste ambiente. Adoção desconhecida.';
    if (comparable) {
      if (observed.deployed !== app.digest) {
        status = 'different';
        note = 'O digest em runtime é diferente do digest produzido por esta aplicação.';
      } else if (application === 'linked') {
        status = 'linked';
        note = 'O digest em runtime corresponde à imagem produzida neste percurso.';
      } else {
        note = 'O runtime registrou o digest da aplicação. O vínculo com este percurso permanece desconhecido.';
      }
      const freshness = { stale: 'Observação desatualizada.', fresh: 'Observação atual na fixture.' };
      note += ' Coleta em ' + esc(observed.observed) + ' BRT. ' + (freshness[observed.fresh] || 'Atualidade desconhecida.');
    }
    return `<li data-environment="${esc(environment)}" data-state="${status}"><strong>${esc(consumer?.name)} · ${esc(environment)}</strong>
      <p>${note}</p>${observed?.deployed ? code(observed.deployed) : ''}</li>`;
  }).join('');
  const certNote = stageText(certification,
    'Gate de certificação aprovado e publicação vinculada à saída desta tentativa.',
    acquired === 'blocked' ? 'Divergência de identidade na aquisição. Certificação desta entrada bloqueada.' : 'Decisão ou identidade da saída bloqueia esta certificação.',
    'Certificação e publicação desta entrada sem vínculo comprovado.');
  const certSteps = acquired === 'linked' && certRun?.steps?.some(step => step.includes('hardening'))
    ? ' O workflow registrou uma etapa de hardening.' : '';
  const scan = certified && scanEvidence[certified.id];
  const scanNote = acquired === 'linked' && scan?.observed ? ' Scan registrado em ' + esc(scan.observed) + ' BRT.' : '';
  const derivedNote = stageText(derivation,
    'A receita registrou o digest certificado como pai. A derivada foi aprovada e publicada.',
    'Derivação bloqueada por decisão da camada ou divergência na identidade do pai ou da saída.',
    'Publicação da derivada com este pai sem vínculo comprovado.');
  const prNote = stageText(pr, 'PR integrado em ' + esc(change.merged) + ' BRT. Commit do merge ' + code(change.mergeCommit) + '.',
    'A referência proposta no PR diverge da derivada publicada.',
    pr === 'open' ? 'PR aberto. O merge está pendente.' : 'Merge desta derivada no repositório consumidor sem vínculo comprovado.');
  const appNote = stageText(application,
    'O build do commit integrado registrou o digest da derivada como entrada e publicou a imagem da aplicação.',
    'Build bloqueado ou evidências de identidade divergentes para este commit, pai ou saída.',
    'Build e publicação da aplicação sem vínculo comprovado com esta alteração.');
  return `<section class="panel" id="delivery-path"><div class="panelhead"><div><h2>Do upstream à aplicação</h2>
    <p>Percurso hipotético · UBI 9 → Java 21 → payments-api</p></div></div><ol class="delivery-stages">
    <li data-stage="certification" data-state="${certification}"><h3>Descoberta e certificação</h3>
      <p>${discovery ? 'Consulta da origem às ' + esc(discovery.time) + ' BRT.' : 'Descoberta vinculada à tentativa desconhecida.'} Comparação do manifesto de plataforma com a entrada da tentativa e o recebimento pelo JFrog remote.</p>
      <dl><dt>Referência da origem</dt><dd>${code(candidate?.reference)}</dd>
        <dt>Digest descoberto na origem · ${esc(discovery?.platform)}</dt><dd data-expected-digest>${code(candidate?.digest)}</dd>
        <dt>Entrada da certificação · ${esc(input?.platform)}</dt><dd>${code(input?.digest)}</dd>
        <dt>Referência do remoto</dt><dd>${code(acquisition.remoteReference)}</dd>
        <dt>Digest obtido pelo JFrog · ${esc(acquisition.platform)}</dt><dd data-received-digest>${code(acquisition.receivedDigest)}</dd></dl>
      <p>${acquired === 'linked' ? 'Digest e plataforma conferidos. ' : ''}${certNote}${certSteps}${scanNote} A comprovação de um fix exige verificar o pacote e a versão na imagem produzida.</p>
      ${certification === 'linked' ? `<dl><dt>Tag imutável publicada no ECR sintético</dt><dd data-ecr-tag>${imageLink(certified, receipt.name + ':' + receipt.tag)}</dd>
        <dt>Digest certificado no ECR</dt><dd>${code(certified.digest)}</dd></dl>` : ''}${attemptLink(certRun)}</li>
    <li data-stage="derivation" data-state="${derivation}"><h3>Derivação da plataforma</h3><p>${derivedNote}</p>
      ${derivation === 'linked' ? imageLink(derived, reference(derived)) + ' ' + code(derived.digest) : ''}${attemptLink(derivedRun)}</li>
    <li data-stage="pr" data-state="${pr}"><h3>${change.pr ? 'PR #' + esc(change.pr) : 'PR'} da aplicação</h3>
      <p>${prNote}</p>${change.pr ? `<dl><dt>Repositório do PR</dt><dd>${code(change.repository)}</dd>
        <dt>FROM anterior</dt><dd>${code(change.previous)}</dd><dt>FROM proposto no PR</dt><dd>${code(proposal)}</dd></dl>` : ''}</li>
    <li data-stage="application" data-state="${application}"><h3>Build e testes do consumidor</h3><p>${appNote}</p>
      ${application === 'linked' ? imageLink(app, reference(app)) + ' · ' + esc(change.tests) : ''}${attemptLink(appRun)}</li>
    <li data-stage="adoption"><h3>Deploy e adoção por ambiente</h3><ul class="adoption-list">${environments}</ul>
      ${app ? `<a href="${href('image', app.id, '&section=consumers')}">Conferir declaração, pai do build e runtime →</a>` : ''}</li>
    </ol></section>`;
}

function operationPage() {
  const list = images.filter(scoped);
  const rs = runs.filter(r => scoped(imageById(r.image)));
  const pending = list.filter(i => i.gate !== 'approved' || i.fresh === 'stale')
    .sort((a, b) => Number(b.gate === 'blocked') - Number(a.gate === 'blocked') ||
      runById(b.run).time.localeCompare(runById(a.run).time));
  return head('Operação', 'Pendências da família selecionada no último ciclo observado.') + `
    <section class="panel triage">
      <div class="panelhead"><h2>Precisa de atenção</h2><span>${pending.length} imagens</span></div>
      ${pending.map(i => {
        const blocked = i.gate === 'blocked';
        const title = blocked ? 'Publicação bloqueada' : i.published ? 'Controles do CI sem evidência' : 'Decisão da derivada sem evidência';
        const description = blocked ? 'O scan registrou uma vulnerabilidade crítica sem exceção válida.' :
          i.published ? 'Imagem publicada. A última observação de consumo está desatualizada.' :
          'Build concluído. Falta confirmar a decisão para este digest e a publicação.';
        return `<article class="triage-row ${blocked ? 'stopped' : ''}">
          <div><small>${layerInfo[i.layerKey].name} · ${esc(i.name)} · ${esc(i.version)}</small>
          <h3>${title}</h3><p>${description}</p></div>
          ${blocked ? runLink(runById(i.run), 'Investigar bloqueio →') : imageLink(i, 'Conferir evidências →')}
        </article>`;
      }).join('') || '<p class="pad">Nenhuma pendência observada nesta família.</p>'}
    </section>
    ${discoveryPanel()}
    <section class="shift"><div class="panelhead"><h2>Execuções por camada</h2><a href="#/runs?role=all&status=all&search=">Ver histórico</a></div>${layerOperations()}</section>
    <details class="context-fold"><summary>Fontes e consumo por ambiente</summary>
      ${sourcesPanel(list, rs)}${consumptionSummary()}
    </details>`;
}
function sourcesPanel(list, rs) { return `<section class="panel"><div class="panelhead"><div><h2>Fontes e cobertura</h2><p>Retrato sintético · nenhuma consulta em tempo real</p></div></div><div class="row"><div><strong>GitHub Actions</strong><p>Último evento · 18 nov, ${rs[0]?.time||'sem observação'}</p></div>${badge('Observado','good')}</div><div class="row"><div><strong>Decisões por camada</strong><p>${list.some(i=>i.gate==='unknown')?list.filter(i=>i.gate==='unknown').length+' decisão(ões) / controle(s) sem fonte · '+list.filter(i=>i.gate==='unknown').map(i=>i.name).join(', '):'Decisões observadas para todos os artefatos do contexto'}</p></div>${list.some(i=>i.gate==='unknown')?badge('Parcial','warn'):badge('Observado','good')}</div><div class="row"><div><strong>Consumo em runtime</strong><p>${state.family==='distroless'?'Nenhuma fonte de consumo observada':'Produção desatualizada · homologação desconhecida'}</p></div>${badge(state.family==='distroless'?'Desconhecido':'Parcial','warn')}</div></section>`; }

function imagesPage(){
  const f = state.filters.images;
  const references = new Map();
  for (const image of images.filter(scoped)) {
    const publication = artifactPublication(image);
    if (publication) references.set(image.id, publication.name + ':' + publication.tag);
  }
  const list = images.filter(i => scoped(i) &&
    [i.name, i.version, i.digest, families[i.family].name, references.get(i.id)].join(' ').toLowerCase().includes(f.search.toLowerCase()) &&
    (f.status === 'all' || f.status === i.gate || (f.status === 'attention' && i.fresh !== 'fresh')));
  return head('Imagens','Famílias e versões com identidade OCI, relações e decisões explícitas.')+catalogPanel()+`<section class="panel"><div class="panelhead"><div><h2>Inventário por família</h2><p>${list.length} artefatos no contexto · digests sintéticos · linux/amd64</p></div>${badge('OCI / DIGEST','blue')}</div>${toolbar('images','Nome, versão, tag ou digest',[['all','Todos os estados'],['approved','Decisão aprovada'],['blocked','Decisão bloqueada'],['unknown','Decisão desconhecida'],['attention','Lacunas de informação']])}${list.length?Object.entries(families).map(([key,fam])=>{const group=list.filter(i=>i.family===key);return group.length?`<div class="family-heading"><div class="family-title"><span class="family-icon" aria-hidden="true">◇</span><div><h3>${fam.name}</h3><p>${fam.desc}</p></div></div>${badge(group.length+' artefatos')}</div>${table(['Artefato / versão','Camada / plataforma','Decisão / autoridade','Publicação','Frescor'],group.map(i=>`<tr><td>${imageLink(i)}<small>${esc(references.get(i.id) || i.version)}</small><code>${short(i.digest)}</code></td><td>${i.layer}<small>linux/amd64</small></td><td>${gate(i)}<small>${i.decision.authority}</small></td><td>${i.published?badge('Confirmada','good'):badge(i.gate==='blocked'?'Não publicada':'Não comprovada')}</td><td>${fresh(i)}<small>${i.observed||'Sem observação'}</small></td></tr>`))}`:'';}).join(''):empty()}</section>`;}
function runsPage(){const f=state.filters.runs,list=runs.filter(r=>scoped(imageById(r.image))&&`${r.id} #${r.number} ${r.workflow} ${r.process} ${r.repoRole} ${imageById(r.image).name}`.toLowerCase().includes(f.search.toLowerCase())&&(f.status==='all'||f.status===r.status)&&(f.role==='all'||f.role===r.layer));return head('Execuções','Histórico dos workflows de certificação, derivação e aplicação.')+`<section class="panel"><div class="panelhead"><h2>Tentativas por horário</h2><span>${list.length} de ${runs.filter(r=>scoped(imageById(r.image))).length}</span></div>${toolbar('runs','Número, workflow ou imagem',[['all','Todos'],['blocked','Interrompido'],['success','Concluído']])}${list.length?runsTable(list):empty()}</section><details class="context-fold"><summary>Consultar rotinas e fontes de coleta</summary>${routineContext()}</details>`;}

function back(){const from=route.params.get('from');return from&&/^\/(operation|images|runs|requests|image|run|request)(\/[^?#]+)?(\?.*)?$/.test(from)?from:'/operation';}
function crumb(label){return `<div class="crumb"><a href="#${esc(back())}" data-back>← Voltar ao contexto</a><span>/</span><span>${esc(label)}</span></div>`;}
function evidence(i){const r=runById(i.run),d=i.decision;return `<details class="evidence" id="evidence-gate" ${i.gate==='blocked'?'open':''}><summary>EV-${i.id} · ${d.point} ${decisionStatus(i)}</summary><dl class="fields"><div><dt>Camada / ponto da decisão</dt><dd>${layerInfo[i.layerKey].name}<br>${d.point}</dd></div><div><dt>Autoridade / produtor da evidência</dt><dd>${d.authority}</dd></div><div><dt>Política observada</dt><dd>${d.policy||'Desconhecida · fonte ausente'}</dd></div><div><dt>Modalidade</dt><dd>${d.mode}</dd></div><div class="wide"><dt>Entrada e tentativa</dt><dd>${r.input.recipe} · ${r.id} / tentativa ${r.attempt}<br><code>${r.input.digest}</code></dd></div><div class="wide"><dt>Subject OCI avaliado · linux/amd64</dt><dd><code>${i.digest}</code></dd></div><div class="wide"><dt>Resultado e motivo</dt><dd>${r.reason}</dd></div><div><dt>Observação da decisão</dt><dd>${d.observed||'Desconhecida'}</dd></div><div><dt>Integridade do exemplo</dt><dd>Fixture sintética · sem assinatura verificável</dd></div></dl>${i.gate==='blocked'?'<pre>policy: fixture-derivation-v1\nlayer: derivation\ncritical_without_exception: 1\nresult: DENY\naffected_package: libexample 1.0 (sintético)\npublication: NOT_EXECUTED</pre>':''}</details><details class="evidence"><summary>Origem e proveniência ${badge(i.parent?'Pai consumido':'Origem upstream','blue')}</summary><dl class="fields"><div class="wide"><dt>Entrada · referência efetivamente consumida</dt><dd><code>${esc(r.input.reference)}</code></dd></div><div class="wide"><dt>Entrada · digest linux/amd64</dt><dd><code>${r.input.digest}</code></dd></div><div class="wide"><dt>Resultado · subject filho</dt><dd><code>${i.digest}</code></dd></div><div class="wide"><dt>Transformação / fonte</dt><dd>${i.origin?i.origin.path:'Pai consumido → receita / build → artefato produzido. Relação sintética do workflow '+r.workflow}</dd></div></dl><p class="flow-note">A base certificada é uma transformação da origem, não a raiz sem entrada. Posição exata de etapas raw/hardened e mecanismos reais dependem da fonte competente.</p></details>`;}

function lineage(i){const parent=imageById(i.parent),children=images.filter(x=>x.parent===i.id);return `<div class="flow"><div class="flow-card"><small>Entrada consumida</small>${parent?imageLink(parent)+`<code>${short(parent.digest)}</code>`:`<strong>${esc(i.origin.reference)}</strong><code>${short(i.origin.digest)}</code>`}</div><div class="flow-card current"><small>${layerInfo[i.layerKey].name}</small><strong>${i.name}</strong><code>${short(i.digest)}</code></div><div class="flow-card"><small>Filhos observados</small><strong>${children.length} artefato(s)</strong><p class="flow-note">Cada filho tem build e controles próprios.</p></div></div>${children.length?`<div class="lineage-children">${children.map(child=>`<div class="row"><div>${imageLink(child)}<small>${child.version} · ${layerInfo[child.layerKey].short}</small><code>${short(child.digest)}</code></div><div>${gate(child)}<p>${runLink(runById(child.run),'Ver produção')}</p></div></div>`).join('')}</div>`:'<p class="flow-note">Nenhum filho observado para este digest; isso não comprova ausência de uso. Consumidores e ambientes aparecem abaixo.</p>'}<p class="flow-note">Todos os filhos conhecidos deste digest estão listados, inclusive candidatas bloqueadas. Aprovação do pai não aprova filhos; publicação não os reconstrói.</p>`;}

function consumerSection(i){const list=consumerCoverage().filter(c=>c.base===i.id||c.image===i.id||(i.layer==='Base certificada'&&imageById(c.base).parent===i.id));return `<section class="panel" id="consumers"><div class="panelhead"><div><h2>Impacto e consumo</h2><p>Referência declarada ≠ pai usado no build ≠ digest implantado</p></div>${badge(list.length+' relações')}</div>${list.length?list.map(c=>`<details class="evidence" open><summary>${c.name} · ${c.environment} ${fresh(c)}</summary><dl class="fields"><div><dt>Responsável / ambiente</dt><dd>${c.owner} · ${c.environment}</dd></div><div><dt>Fonte / horário</dt><dd>${c.deployed?'Inventário, proveniência e observação do ambiente':'Inventário e proveniência do build'}<br>${c.observed||'Runtime não observado'}</dd></div><div class="wide"><dt>Referência declarada</dt><dd><code>${c.declared}</code></dd></div><div class="wide"><dt>Pai usado no build · linux/amd64</dt><dd><code>${c.built}</code></dd></div><div class="wide"><dt>Digest de aplicação implantado · linux/amd64</dt><dd><code>${c.deployed||'Desconhecido · sem fonte runtime'}</code></dd></div></dl><p class="flow-note">${c.fresh==='stale'?'Observação histórica, desatualizada em relação ao cenário. Estado atual não confirmado.':c.deployed && c.fresh==='fresh'?'Digest observado neste ambiente no horário informado.':'Referência e build observados; implantação não comprovada.'}</p></details>`).join(''):`<div class="pad"><div class="notice">Nenhum consumidor observado para este digest. Isso não comprova ausência de uso.</div>${i.id==='java21-18'?`<p class="sub">Impacto potencial de atualização: payments-api e billing-worker usam a versão anterior. Adoção da candidata depende de gates e builds futuros.</p><a class="link" href="${href('image','java21-17','&section=consumers')}">Ver consumidores da versão anterior →</a>`:''}</div>`}</section>`;}
function imagePage(i){const r=runById(i.run),publication=artifactPublication(i);return crumb(i.name)+head(i.name,`${i.version} · ${i.layer} · linux/amd64`,'<div class="meta">IDENTIDADE DO ARTEFATO<br><strong>'+esc(i.id)+'</strong></div>')+`<div class="detail-grid"><div class="stack"><section class="panel"><div class="panelhead"><h2>Identidade e estado</h2>${fresh(i)}</div><div class="pad"><dl class="fields"><div><dt>Família / responsável</dt><dd>${families[i.family].name}<br>${i.owner}</dd></div><div><dt>Fonte / observação</dt><dd>${i.source}<br>${i.observed||'Desconhecida'}</dd></div><div class="wide"><dt>Digest OCI · manifesto de plataforma linux/amd64</dt><dd><code>${i.digest}</code></dd></div>${publication ? `<div class="wide"><dt>Tag imutável publicada no ECR sintético</dt><dd><code>${esc(publication.name + ':' + publication.tag)}</code><br>Recibo ${esc(publication.receiptId)}</dd></div>` : ''}<div class="wide"><dt>Localização sintética</dt><dd><code>${i.published?'registry.invalid/':'workspace.invalid/candidates/'}${i.name}@${i.digest}</code></dd></div></dl><hr class="divider"><div class="states"><div class="state-card"><h3>Decisão desta camada</h3>${gate(i)}<p>${esc(i.decision.authority)}</p></div><div class="state-card"><h3>Publicação</h3>${i.published?badge('Confirmada','good'):badge(i.gate==='blocked'?'Não executada':'Não comprovada')}<p>${i.published?'Registro sintético no registry':'Nenhuma publicação confirmada'}</p></div><div class="state-card"><h3>Consumo</h3>${badge(consumers.some(c=>c.base===i.id||c.image===i.id)?'Parcial / histórico':'Sem observação','warn')}<p>Depende de fonte por aplicação e ambiente</p></div></div></div></section><section class="panel"><div class="panelhead"><h2>Cadeia de origem</h2>${badge('PROVENIÊNCIA','blue')}</div><div class="pad">${lineage(i)}</div></section>${productionContext(i)}<section class="panel" id="evidence"><div class="panelhead"><div><h2>Evidências do artefato</h2><p>Conteúdo sanitizado e sintético; não comprova certificação real</p></div></div>${evidence(i)}</section>${securitySection(i)}${consumerSection(i)}</div><div class="stack"><section class="panel"><div class="panelhead"><h2>Próxima ação</h2></div><div class="pad detail-actions">${i.layerKey!=='application'?action('update',i.id,'Pedir atualização')+action('evaluate',i.id,'Encaminhar avaliação'):''}${r?action('rerun',r.id,'Pedir reexecução'):''}${action('reconcile',i.id,'Reconciliar dados')}<p>As ações criam somente pedidos locais. Não executam builds, não aprovam gates e não implantam imagens.</p></div></section><section class="panel"><div class="panelhead"><h2>Execução relacionada</h2></div><div class="pad">${r?runLink(r)+`<p class="sub">${r.workflow}</p><p class="sub">${runStatus(r)} · ${r.time} BRT</p>`:'<p class="sub">Execução fora da cobertura deste cenário.</p>'}</div></section><section class="panel"><div class="panelhead"><h2>Contexto da família</h2></div><div class="pad"><p class="sub">${families[i.family].desc}</p><p class="flow-note">Receita permitida: <code>${runById(i.run).input.recipe}</code></p><a class="link" href="#/images?family=${i.family}">Ver todas as versões →</a></div></section></div></div>`;}
function runPage(r){const i=imageById(r.image);
 if (!i || !i.decision || !r.input || !r.output) {
   return crumb('#'+r.number)+head('Execução #'+esc(r.number),esc(r.workflow))+
     '<section class="panel"><div class="panelhead"><h2>Evidência incompleta</h2></div><p class="pad">Falta o registro do artefato, da decisão, da entrada ou da saída desta tentativa. Consulte a fonte antes de encaminhar uma ação.</p></section>'+deliveryPath(r);
 }
 return crumb('#'+r.number)+head('Execução #'+r.number,`${layerInfo[r.layer].name} · ${r.workflow} · tentativa ${r.attempt} · ${r.date} 2026, ${r.time} BRT`)+`<div class="notice ${r.status==='blocked'?'warn':''}">${esc(r.result)} ${esc(r.reason)}</div><div class="detail-grid"><div class="stack">${deliveryPath(r)}<section class="panel"><div class="panelhead"><h2>Etapas da ${layerInfo[r.layer].short.toLowerCase()}</h2></div><ol class="timeline">${r.scopeStages.map((stage,n)=>`<li><strong>0${n+1} · ${stage.label}</strong><small>${stage.decisionPoint?i.decision.point+' · '+i.decision.authority:''}</small></li>`).join('')}</ol></section><section class="panel"><div class="panelhead"><h2>Evidência vinculada à tentativa e ao artefato</h2></div>${evidence(i)}</section><details class="context-fold"><summary>Entradas, saída e identificação do workflow</summary><section class="panel"><div class="panelhead"><h2>Entradas e resultado desta camada</h2>${runStatus(r)}</div><div class="pad"><dl class="fields"><div><dt>Papel / processo produtor</dt><dd>${layerInfo[r.layer].name}<br>${r.process}</dd></div><div><dt>Gatilho informado no cenário</dt><dd>${r.trigger}<br>Próxima prevista: não informada</dd></div><div><dt>Papel do repositório</dt><dd>${r.repoRole}<br><code>${r.repository}</code></dd></div><div><dt>Workflow / ref / commit</dt><dd>${r.workflow}<br>${r.ref} · <code>${r.commit}</code></dd></div><div class="wide"><dt>Entrada · referência, digest e receita</dt><dd><code>${esc(r.input.reference)}</code><br>${r.input.recipe}</dd></div><div class="wide"><dt>Saída própria · subject OCI · linux/amd64</dt><dd>${imageLink(i)}<br><code>${r.output.digest}</code></dd></div></dl></div></section></details>${productionContext(i)}</div><div class="stack"><section class="panel"><div class="panelhead"><h2>Investigar e encaminhar</h2></div><div class="pad detail-actions"><a class="btn primary" href="${href('image',i.id)}">Abrir ficha da imagem</a>${action('rerun',r.id,'Pedir reexecução')}${i.layerKey!=='application'?action('evaluate',i.id,'Encaminhar avaliação'):''}<p>${layerInfo[r.layer].impact}</p><p>Reexecução repete as entradas desta tentativa, sem prometer correção. Pedido local não inicia CI.</p></div></section><section class="panel"><div class="panelhead"><h2>Responsabilidades separadas</h2></div><div class="pad"><p class="sub">${gate(i)}</p><p class="sub">Autoridade: ${i.decision.authority}</p><p class="sub">Publicação: ${i.published?'confirmada no cenário':'não confirmada'}</p><p class="sub">Implantação pertence ao consumidor. Este pedido não atravessa as próximas camadas.</p></div></section></div></div>`;}

const actionNames={rerun:'Pedir reexecução',update:'Pedir atualização',evaluate:'Encaminhar avaliação',reconcile:'Reconciliar dados'};
function requestsPage(){const f=state.filters.requests,list=state.requests.filter(r=>scoped(imageById(r.image))&&`${r.id} ${r.reason} ${imageById(r.image).name}`.toLowerCase().includes(f.search.toLowerCase())&&(f.status==='all'||f.status===r.type));return head('Pedidos','Registro local de intenção, autoria e alvo. Nenhum executor foi acionado.')+`<div class="notice">Todo pedido permanece <strong>registrado localmente · simulado</strong>. Não há nova tentativa, decisão de gate, publicação ou implantação associada.</div><section class="panel"><div class="panelhead"><div><h2>Pedidos deste navegador</h2><p>${list.length} pedidos neste contexto · autoria demonstrativa</p></div><button class="btn small" data-action="reset">Restaurar cenário</button></div>${toolbar('requests','Pedido, imagem ou motivo',[['all','Todas as operações'],...Object.entries(actionNames)])}${list.length?table(['Pedido / operação','Alvo','Motivo','Estado'],list.map(r=>`<tr><td><a href="${href('request',r.id)}">${r.id}</a><small>${actionNames[r.type]}</small></td><td>${imageLink(imageById(r.image))}<small>${layerInfo[imageById(r.image).layerKey].name}</small><small>${esc(r.workflow||'Recibo anterior sem vínculo estruturado')}</small><small>${r.target}</small></td><td>${esc(r.reason)}<small>Operador do Hub · simulado · registro ${r.sequence}</small></td><td>${badge('Registrado localmente','blue')}<small>Simulado · sem despacho</small></td></tr>`)):empty('Nenhum pedido encontrado','Abra uma imagem ou execução para registrar uma intenção simulada.')}</section>`;}
function requestPage(r){const i=imageById(r.image);return crumb(r.id)+head(r.id,actionNames[r.type]+' · pedido demonstrativo')+`<div class="notice">Pedido registrado apenas neste navegador. Nenhum sistema externo recebeu esta intenção.</div><section class="panel"><div class="panelhead"><h2>Registro e rastreabilidade</h2>${badge('Simulado · local','blue')}</div><div class="pad"><dl class="fields"><div><dt>Imagem / alvo</dt><dd>${imageLink(i)}<br>${esc(r.target)}</dd></div><div><dt>Camada / papel do produtor</dt><dd>${layerInfo[i.layerKey].name}<br>${layerInfo[i.layerKey].repoRole}</dd></div><div><dt>Workflow / vínculo do pedido</dt><dd>${esc(r.workflow||'Contexto não registrado no recibo anterior; consultar a execução vinculada')}</dd></div><div class="wide"><dt>Impacto permitido</dt><dd>${esc(r.impact||'Recibo anterior sem impacto estruturado; nenhuma propagação automática autorizada.')}</dd></div><div><dt>Autor / escopo</dt><dd>Operador do Hub · simulado · persona demonstrativa<br>${families[i.family].name}</dd></div><div class="wide"><dt>Motivo informado</dt><dd>${esc(r.reason)}</dd></div><div class="wide"><dt>Entradas confirmadas</dt><dd>${esc(r.inputs)}</dd></div><div class="wide"><dt>Subject</dt><dd><code>${i.digest}</code></dd></div><div><dt>Idempotência local</dt><dd><code>${esc(r.key)}</code></dd></div><div><dt>Ordem / cenário</dt><dd>Registro ${r.sequence} · 18 nov 2026</dd></div><div><dt>Correlação externa</dt><dd>Não existente · sem despacho</dd></div><div><dt>Decisão da camada após o pedido</dt><dd>${gate(i)} · inalterado</dd></div></dl><hr class="divider"><ol class="timeline"><li><strong>Intenção confirmada pelo operador</strong><small>Registro ${r.sequence} persistido localmente.</small></li><li><strong>Despacho externo não implementado</strong><small>O protótipo encerra o fluxo no registro do pedido.</small></li></ol></div></section>`;}
function decodeSafe(value){try{return decodeURIComponent(value);}catch{return value;}}
function parse(){const raw=routeString(),[path,q='']=raw.split('?');const [page,id]=path.replace(/^\//,'').split('/');route={page:page||'operation',id:id?decodeSafe(id):null,params:new URLSearchParams(q)};if(route.params.has('family')&&['all',...Object.keys(families)].includes(route.params.get('family')))state.family=route.params.get('family');if(state.filters[route.page]&&route.params.has('status')){const allowed=route.page==='images'?['all','approved','blocked','unknown','attention']:route.page==='runs'?['all','success','blocked']:['all',...Object.keys(actionNames)];const status=route.params.get('status');if(allowed.includes(status))state.filters[route.page].status=status;}if(route.page==='runs'&&route.params.has('role')&&['all',...Object.keys(layerInfo)].includes(route.params.get('role')))state.filters.runs.role=route.params.get('role');if(state.filters[route.page]&&route.params.has('search'))state.filters[route.page].search=route.params.get('search');}
function render(focus=false){$('recovery-note').hidden=!recoveredStorage;$('recovery-note').textContent=recoveredStorage?'Armazenamento local recuperado: registros ou filtros inválidos foram descartados. Os dados sintéticos originais e os pedidos válidos foram preservados.':'';$('family').value=state.family;$('persona').value=state.persona;$('request-count').textContent=state.requests.length;$('permission-note').textContent=state.persona==='reader'?'Perfil leitor: consulta permitida; criação de pedidos indisponível. Permissões demonstrativas, sem autenticação real.':'';let page;const i=route.page==='image'?imageById(route.id):null,r=route.page==='run'?runById(route.id):null,p=route.page==='request'?state.requests.find(x=>x.id===route.id):null;const subject=i||(r&&imageById(r.image))||(p&&imageById(p.image));if(subject&&!scoped(subject)){page=head('Recurso fora do contexto','A família selecionada não inclui este recurso.')+`<div class="panel"><div class="empty"><p>O filtro atual é ${families[state.family].name}. O recurso pertence a ${families[subject.family].name}.</p><button class="btn primary" data-action="switch-context" data-id="${subject.family}">Consultar família do recurso</button></div></div>`;}else if(route.page==='operation')page=operationPage();else if(route.page==='images')page=imagesPage();else if(route.page==='runs')page=runsPage();else if(route.page==='requests')page=requestsPage();else if(i)page=imagePage(i);else if(r)page=runPage(r);else if(p)page=requestPage(p);else page=head('Registro não encontrado','O endereço não corresponde a um registro disponível neste cenário.')+'<a class="btn" href="#/operation">Voltar à operação</a>';$('page').innerHTML=page;document.title='Base Image Hub · '+(titles[route.page]||'Não encontrado');document.querySelectorAll('[data-route]').forEach(a=>{const active=a.dataset.route===({image:'images',run:'runs',request:'requests'}[route.page]||route.page);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});save();if(focus){$('main').focus({preventScroll:true});window.scrollTo(0,0);}const selectedLine=route.page==='images'&&releaseLines.find(line=>line.id===route.params.get('line')&&scoped(line));if(focus&&selectedLine)requestAnimationFrame(()=>$('line-'+selectedLine.id)?.focus());if(route.params.get('section')==='consumers')requestAnimationFrame(()=>document.getElementById('consumers')?.scrollIntoView());}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',6500);}
function close(){draft=null;$('action-dialog').close();if(returnFocus?.isConnected)returnFocus.focus();}
function actionContext(type,id){const r=type==='rerun'?runById(id):null,i=imageById(r?r.image:id);if(!i)return null;const producer=runById(i.run),layer=layerInfo[i.layerKey];let inputs;if(type==='rerun')inputs=`${r.workflow} · ${r.ref} / ${r.commit} · tentativa original ${r.attempt} · entrada ${r.input.digest} · receita ${r.input.recipe}. Evento extraordinário de reexecução; não remove a rotina diária das bases. Mesmas entradas; tentativa futura só se o executor competente aceitar.`;if(type==='update')inputs=`Binding permitido ${producer.workflow} · receita ${producer.input.recipe} · entrada fixa ${producer.input.reference}. Escopo exclusivo: ${layer.name}. A política e os controles existentes permanecem.`;if(type==='evaluate')inputs=`Encaminhamento à autoridade existente: ${i.decision.authority} · ponto ${i.decision.point} · evidência EV-${i.id}. Modalidade real não é definida pelo Hub; pedido não concede aprovação.`;if(type==='reconcile')inputs=`Reconsulta proposta: ${i.source}. Coleta de informação, sem build, scan, publicação ou implantação.`;return {i,r,inputs,layer:i.layerKey,workflow:type==='reconcile'?'Coleta sem workflow identificado':type==='evaluate'?'Encaminhamento de avaliação · sem disparo de build':producer.workflow,impact:type==='reconcile'?'Apenas informação; não altera nenhuma camada.':layer.impact};}

function openAction(type,id,trigger){returnFocus=trigger;if(type==='reset'){draft={type:'reset'};$('dialog-title').textContent='Restaurar cenário local';$('dialog-body').innerHTML='<div class="notice warn">Remove todos os pedidos deste protótipo e restaura perfil e filtros. Os dados sintéticos originais permanecem. Não afeta outros arquivos.</div><label>Motivo da restauração<textarea id="reason" required maxlength="500" placeholder="Ex.: reiniciar a demonstração"></textarea></label><label class="check-label"><input type="checkbox" id="ack" required> Entendo que os pedidos locais serão removidos.</label><p id="form-error" class="error" role="alert"></p>';$('confirm-action').textContent='Confirmar restauração';$('confirm-action').disabled=false;$('action-dialog').showModal();$('reason').focus();return;}const ctx=actionContext(type,id);if(state.persona!=='operator'){toast('Acesso negado: o perfil leitor não pode criar pedidos.');return;}if(!ctx||!scoped(ctx.i)||(['update','evaluate'].includes(type)&&ctx.i.layerKey==='application')){toast('Ação indisponível para este alvo ou contexto.');return;}draft={type,target:id,image:ctx.i.id,inputs:ctx.inputs,layer:ctx.layer,workflow:ctx.workflow,impact:ctx.impact,key:'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)};$('dialog-title').textContent=actionNames[type];$('dialog-body').innerHTML=`<div class="notice">Você criará um pedido <strong>somente local e simulado</strong>. O estado da imagem e dos gates permanece igual.</div><dl class="fields"><div><dt>Alvo</dt><dd>${esc(ctx.i.name)}<br>${esc(ctx.i.version)}</dd></div><div><dt>Escopo / ator</dt><dd>${families[ctx.i.family].name}<br>Operador do Hub · simulado</dd></div><div class="wide"><dt>Subject OCI · linux/amd64</dt><dd><code>${ctx.i.digest}</code></dd></div><div class="wide"><dt>Camada / processo alvo</dt><dd>${layerInfo[ctx.i.layerKey].name} · ${layerInfo[ctx.i.layerKey].process}</dd></div><div class="wide"><dt>Workflow / vínculo autorizado na fixture</dt><dd>${esc(ctx.workflow)}</dd></div><div class="wide"><dt>Operação e entradas</dt><dd>${esc(ctx.inputs)}</dd></div><div class="wide"><dt>Impacto conhecido</dt><dd>${esc(ctx.impact)} Nenhum controle é pulado e nenhum consumidor é atualizado automaticamente.</dd></div></dl><label>Motivo obrigatório<textarea id="reason" required minlength="8" maxlength="500" placeholder="Descreva a necessidade desta ação (mínimo 8 caracteres)"></textarea></label><label class="check-label"><input type="checkbox" id="ack" required> Conferi alvo e entradas; entendo que este pedido não executa a operação real.</label><p id="form-error" class="error" role="alert"></p>`;$('confirm-action').textContent='Confirmar pedido simulado';$('confirm-action').disabled=false;$('action-dialog').showModal();$('reason').focus();}
$('action-form').addEventListener('submit',event=>{event.preventDefault();if(!draft)return;const reason=$('reason').value.trim();if(reason.length<8){$('form-error').textContent='Informe um motivo com pelo menos 8 caracteres.';$('reason').focus();return;}if(!$('ack').checked){$('form-error').textContent='Confirme que revisou o alvo e as entradas.';return;}$('confirm-action').disabled=true;const pending={...draft};draft=null;if(pending.type==='reset'){state=defaults();recoveredStorage=false;save();close();location.hash='/operation';parse();render();toast('Cenário restaurado. Pedidos locais removidos.');return;}const ctx=actionContext(pending.type,pending.target);if(state.persona!=='operator'||!ctx||!scoped(ctx.i)){close();toast('Acesso negado: contexto ou permissão alterado.');return;}const existing=state.requests.find(r=>r.key===pending.key);if(existing){close();toast('Pedido já registrado. Nenhuma duplicata foi criada.');location.hash='/request/'+existing.id+'?from='+encodeURIComponent('/requests');return;}const sequence=Math.max(0,...state.requests.map(r=>r.sequence))+1;const request={...pending,reason,sequence,id:'REQ-'+String(sequence).padStart(3,'0')};state.requests.unshift(request);save();close();const from=routeString();location.hash='/request/'+request.id+'?from='+encodeURIComponent(from);toast(request.id+' registrado localmente. Nenhum workflow foi acionado.');});
$('action-dialog').addEventListener('cancel',event=>{event.preventDefault();close();});
$('action-dialog').addEventListener('keydown',event=>{if(event.key!=='Tab')return;const dialog=$('action-dialog');const focusable=[...dialog.querySelectorAll('button,input,textarea,select,a[href],[tabindex]')].filter(el=>!el.disabled&&el.tabIndex>=0&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden');if(!focusable.length){event.preventDefault();return;}const first=focusable[0],last=focusable[focusable.length-1],active=document.activeElement;if(event.shiftKey&&(active===first||!dialog.contains(active))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(active===last||!dialog.contains(active))){event.preventDefault();first.focus();}});
$('family').addEventListener('change',()=>{state.family=$('family').value;const params=new URLSearchParams(route.params);params.delete('family');history.replaceState(null,'','#/'+route.page+(route.id?'/'+encodeURIComponent(route.id):'')+(params.size?'?'+params:''));parse();render();});
$('persona').addEventListener('change',()=>{state.persona=$('persona').value;render();toast(state.persona==='reader'?'Perfil leitor ativado. Ações de escrita indisponíveis.':'Perfil operador ativado. Ações continuam simuladas.');});
const focusHistory=new Map();
document.addEventListener('click',event=>{if(event.target.closest('a.skip')){event.preventDefault();$('main').focus();return;}const link=event.target.closest('a[href^="#/"]');if(link){focusHistory.set(routeString(),{scroll:window.scrollY,key:link.dataset.focus});}const button=event.target.closest('[data-action]');if(!button)return;const type=button.dataset.action;if(type==='close'){close();return;}if(type==='clear-filters'){if(state.filters[route.page])state.filters[route.page]={search:'',status:'all',...(route.page==='runs'?{role:'all'}:{})};const params=new URLSearchParams(route.params);params.delete('status');params.delete('search');params.delete('role');history.replaceState(null,'','#/'+route.page+(params.size?'?'+params:''));parse();render();toast('Busca e filtros da lista foram limpos.');return;}if(type==='switch-context'){state.family=button.dataset.id;route.params.set('family',state.family);history.replaceState(null,'','#/'+route.page+'/'+encodeURIComponent(route.id)+'?'+route.params);render();return;}if(type==='reset'||actionNames[type])openAction(type,button.dataset.id,button);});
function filterChanged(event){const el=event.target;if(!el.matches('[data-filter]')||!state.filters[route.page])return;const key=el.dataset.filter;state.filters[route.page][key]=el.value;const pos=el.selectionStart;const params=new URLSearchParams(route.params);params.set(key,el.value);history.replaceState(null,'','#/'+route.page+'?'+params);parse();render();const target=key==='search'?$('search'):key==='role'?$('role-filter'):$('status-filter');target?.focus();if(key==='search'&&pos!==null)target.setSelectionRange(pos,pos);}
document.addEventListener('input',event=>{if(event.target.matches('input[data-filter]'))filterChanged(event);});document.addEventListener('change',event=>{if(event.target.matches('select[data-filter]'))filterChanged(event);});
window.addEventListener('hashchange',()=>{if($('action-dialog').open)close();parse();render(true);const saved=focusHistory.get(routeString());if(saved){requestAnimationFrame(()=>{window.scrollTo(0,saved.scroll);if(saved.key)document.querySelector(`[data-focus="${CSS.escape(saved.key)}"]`)?.focus({preventScroll:true});});}});
parse();render(route.page === 'images' && route.params.has('line'));
