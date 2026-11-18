> Nota de proveniência: as fontes DAST foram consultadas em outro projeto. Não são dependências deste repositório e não estão incluídas. Os links privados foram substituídos por descrições; a implementação deste Hub parte da especificação e do estudo incluídos aqui.

# Referências DAST para o Base Image Hub

> Nota de pesquisa preservada como fonte. A decisão corrente, as alternativas e o plano de implementação estão no [estudo consolidado](../ESTUDO.md), AD-OC-01. Recomendações preliminares e fases abaixo não constituem um segundo plano aprovado.

## O que os dois HTMLs realmente representam?

### Takeaway

São dois produtos/desenhos distintos, não versões intercambiáveis de um mesmo backend. O padrão corporativo OpenChoreo é o mais próximo do pedido de imagens base, pois mantém GitHub Actions e coloca gerenciamento fora da UI; o Hub DAST open source oferece referências de organização documental e produto, mas sua stack/executor não devem ser herdados automaticamente.

### Cited Findings

- O Hub DAST open source possui protótipo HTML simulado e fontes correntes em cinco documentos. Ingestão real, API, SSO/RBAC, persistência, agenda e orquestração estão especificados, não implementados. O leitor `docs/index.html` é documentação, distinto de `prototype/index.html`. README do Hub (fonte externa consultada, não incluída no pacote)
- A arquitetura aprovada nesse produto open source é React Router/SPA/TypeScript/Vite, Fastify/Node, PostgreSQL/Kysely/pg, worker/pg-boss, Kubernetes/secureCodeBox, armazenamento S3 compatível e OIDC externo. Aprovação do desenho não comprova implementação ou compatibilidade das versões. Arquitetura open source (fonte externa consultada, não incluída no pacote)
- O desenho open source delimita Hub autoriza/registra/agenda, adaptador reconcilia e secureCodeBox executa. O worker não é scanner; processos API/worker usam persistência compartilhada, sem microserviço por tela. Arquitetura, módulos e implantação (fonte externa consultada, não incluída no pacote)
- O pacote `plugin-openchoreo` r0.4, de 18/11/2026, é independente do Hub open source. Propõe UI no OpenChoreo/Backstage, serviço DAST separado e executor GitHub Actions. Declara ausência de implementação do produto e de aprovação de infraestrutura. README corporativo (fonte externa consultada, não incluída no pacote)
- O escopo corporativo explicitamente exclui OpenShift/secureCodeBox; IA, MCP, multiempresa e funcionalidades do produto open source não são importadas por padrão. Produto corporativo (fonte externa consultada, não incluída no pacote)
- O contrato corporativo é OpenAPI 3.1, versão 0.4.0, 23 caminhos, 25 operações HTTP e 40 schemas, conferidos por leitura/parsing do JSON nesta pesquisa. Há 11 jornadas OC-UC-01–11. Esses números descrevem contratos, não endpoints executados. OpenAPI local (fonte externa consultada, não incluída no pacote) · Jornadas (fonte externa consultada, não incluída no pacote)
- O leitor corporativo foi gerado como 66 páginas de assunto e 13 diagramas; o relatório pré-existente registra navegação, busca, zoom e overflow sem erros. Isso valida o leitor, não o produto. A pesquisa inspecionou também a captura da galeria. Build registrado (fonte externa consultada, não incluída no pacote) · Checagem registrada (fonte externa consultada, não incluída no pacote) · Captura da galeria (fonte externa consultada, não incluída no pacote)

### Inferences

- Para o estudo Base Image Hub, usar o desenho corporativo como padrão de **fronteiras e contratos**, não como código existente disponível para reutilizar. Não há serviço DAST pronto comprovado que possa simplesmente hospedar um módulo de imagens.
- DAST e imagens podem compartilhar host visual, integração de identidade e bibliotecas de infraestrutura no futuro. Isso não exige banco, serviço de domínio, regras de aprovação ou executor único.
- Reusar o padrão de organização documental é imediatamente possível; reusar backend exige implementação e contratos comuns ainda não demonstrados.

### Gaps

- Nenhum teste de plugin DAST instalado em OpenChoreo foi encontrado nesses artefatos; as capacidades do host precisam de confirmação oficial externa e da distribuição alvo.
- Os arquivos podem ser alterados por outra frente. Esta leitura corresponde às fontes disponíveis em 18/11/2026, não congela nem aprova o pacote DAST.
- O `STATUS.md` do Hub contém longo histórico com títulos que dizem vigente; só o topo e o plano ativo são normativos. Não copiar estados históricos como tarefas atuais do estudo de imagens.

## O que reaproveitar na arquitetura e no produto de imagens?

### Takeaway

O reaproveitamento mais útil é a separação UI → serviço de domínio → adaptadores → ferramentas existentes, com contratos verificáveis e uma trilha durável de pedidos. O conteúdo de segurança DAST e o protocolo invasivo dos scanners precisam ser substituídos pelas regras de imagens, nunca renomeados mecanicamente.

### Cited Findings

- O corporativo define frontend de navegação, entrada confiável/API/BFF opcional, gerenciamento durável, coordenação, executor Actions, motores, persistência e governança. Callbacks não dependem de portal disponível e o browser não recebe credenciais GitHub/Kubernetes. Camadas (fonte externa consultada, não incluída no pacote)
- São comparadas duas opções: lógica no deployment Backstage ou serviço separado. A separação é recomendada para pedidos de pipelines, callbacks, recuperação e operação durante manutenção do portal; custa deployment/pipeline e responsabilidades operacionais adicionais. Não exige vários microserviços nem framework novo. Alternativas (fonte externa consultada, não incluída no pacote)
- Backend contém módulos configuração, autorização, solicitações, adaptador Actions, reconciliação, ingestão, política, consulta/auditoria. Pedido, auditoria mínima e intenção de despacho devem ser atômicos; chamadas externas fora da transação. Módulos e consistência (fonte externa consultada, não incluída no pacote)
- Serviço verifica principal, audiência e escopo; não aceita header livre como identidade nem encaminha automaticamente token do browser a sistemas externos. Permissões DAST precisam de política explícita no host. Identidade (fonte externa consultada, não incluída no pacote)
- O modelo separa pedido interno e tentativa externa, snapshot de configuração, `externalRunId`, versão/posse, eventos e manifesto. Chave idempotente com mesmo conteúdo retorna pedido; conteúdo divergente retorna conflito. 202 significa aceitação durável, não execução iniciada. Envelope e dados (fonte externa consultada, não incluída no pacote)
- Estados operacionais incluem requested, validating, awaiting_executor, running, collecting, reconciling, cancel_requested, cancelled, blocked, failed e completed. `completed` não equivale a promoção; a decisão de política e identidade da release são separadas. Estados (fonte externa consultada, não incluída no pacote)
- UI corporativa é aba DAST por componente, com vista transversal restrita. Preserva componente/owner/ambiente, filtros, contexto, vazio, erro, parcialidade e dado antigo. Não oferece formulário de comandos/YAML livres. Navegação (fonte externa consultada, não incluída no pacote)
- Contratos de evidência preservam hash/localização/classificação/retencão, autorização a cada download e tratamento de HTML não confiável em download ou origem isolada. Ausência/expiração não deve destruir toda a referência histórica. Evidências (fonte externa consultada, não incluída no pacote)
- Integração portal depende de distribuição/versão/build; não presume hot-install. BFF pequeno não duplica persistência/despacho/autorização do serviço. Actions usa workflows permitidos, correlação explícita e GitHub App; não associa pedido ao último run. Integrações (fonte externa consultada, não incluída no pacote)
- Operação cobre GitHub indisponível, runner perdido, storage indisponível, restauração, retenção e métricas com responsáveis/valores pendentes da instalação. Operação (fonte externa consultada, não incluída no pacote)

### Inferences

Mapeamento recomendado, explicitamente proposta do estudo de imagens:

| Padrão DAST | Aplicação ao Base Image Hub | Adaptação/limite |
|---|---|---|
| Aba por componente e vista transversal | Visão por aplicação consumidora e catálogo transversal de bases/digests | Base compartilhada não pertence exclusivamente a um componente; registro do domínio precisa manter relação muitos-para-muitos com consumidores. |
| Serviço separado modular | Serviço de gerenciamento de imagens com módulos de catálogo, runs, evidências, linhagem, pedidos e consulta | O plugin é a UI; o serviço não substitui Actions, registry ou scanner. Avaliar se módulo no backend do portal basta na primeira fatia. |
| Binding `entityRef` → `componentId` | `entityRef` ↔ aplicação/repositório/ambiente e grafo origem→certificada→derivada→aplicação | Não representar consumo por tag apenas; preservar digest/plataforma e fonte/tempo da observação. |
| Solicitação durável + outbox/intenção | Pedido autorizado de avaliação/rebuild/reexecução encaminhado ao workflow existente | Se integrações atuais já fazem a garantia, reutilizar. Não impor novo broker ou agenda. |
| Run interno e tentativa Actions | Request interno ↔ repo/workflow/ref/run ID/run attempt e artefatos produzidos | Re-run não é novo artefato garantido; evitar duplicidade e confirmar estados pela fonte. |
| Configuração governada e snapshot | Allowlist origem/tag/plataforma, workflow permitido, versões de receita/política, destinos ECR | Não criar cópia independente da allowlist corporativa; registrar referência/revisão e autoridade. |
| Resultados por motor e política distinta | Scan/SBOM/assinatura/attestation/gate ligados ao digest avaliado | Workflow verde ≠ base certificada ≠ publicada ≠ consumida; manter cada estado separado. |
| Comparação contextual | Comparar base anterior/nova, pacotes, CVEs, políticas e consumidores afetados | Queda de CVEs não prova fix quando cobertura/scanner/regras mudaram. Fix deve referir componente/versão/digest. |
| Evidência privada e auditável | Ingestão de relatórios existentes, metadados, URI privada, integridade e acesso | Não regenerar SBOM ou assinatura apenas para mostrar na UI; validar procedência/cobertura. |
| Cancelamento/reconciliação | Solicitar cancelamento permitido ao workflow; distinguir pedido de parada externa confirmada | Não copiar protocolo claim/fence/heartbeat obrigatório dos scanners para workflows já existentes sem necessidade demonstrada. |
| Pós-deploy e identidade de release | Observação do digest efetivamente implantado para consumo, quando integração existe | Publicar no ECR ou resolver FROM não prova que o consumidor foi implantado. |

Não reaproveitar automaticamente: ZAP AF, Nuclei, Schemathesis, test packs de autorização, preflight de autenticação HTTP, quotas por alvo, catálogo de testes DAST, secureCodeBox, integração DefectDojo, nova agenda central, ssdlcpol como única autoridade de imagens, tenancy/stack/banco exatos do open source. Cada item exige necessidade específica; o AS-IS já tem fontes autorizadas, scans e gates.

Uma primeira fatia de imagens pode ser consulta integrada real: uma base certificada, uma derivada, uma aplicação, um run Actions e evidências por digest. Em seguida habilitar pedidos governados com deduplicação/reconciliação. Isso evita confundir leitor/protótipo com operação pronta e não depende de terminar o piloto Distroless.

### Gaps

- Sem prova de compatibilidade entre contratos DAST e APIs internas do Base Image Hub. Os 25 endpoints DAST não são backlog de 25 endpoints de imagens.
- Declarações locais sobre API GitHub/Backstage devem ser confrontadas com fontes oficiais pelo pesquisador externo, especialmente retorno do dispatch e permissões desconhecidas do host.
- Deploy, stack corporativa, namespace, banco, storage, delegation/audience, ownership e parâmetros não foram homologados pelas referências. Não converter proposta DAST em decisão já aprovada para imagens.

## Como reproduzir o padrão de documentação e tarefas sem duplicar o produto?

### Takeaway

Usar a apresentação azul do guia corporativo para capítulos, galeria e busca; usar do Hub open source a ideia de acompanhamento derivado de uma fonte única de tarefas. O novo HTML deve ser um estudo de arquitetura, separado do protótipo operacional e gerado com conteúdo próprio, sem copiar decisões e achados DAST.

### Cited Findings

- O guia corporativo é gerado de fontes Markdown em páginas por assunto. Remapeia links entre capítulos para navegação interna, pré-renderiza Mermaid em SVG, inclui resumo após cada diagrama e galeria com seletor/anterior/próximo/zoom. Usa `securityLevel:strict`, SVG inline, busca normalizada sem acentos, `aria-current`, foco visível e layout responsivo. Gerador (fonte externa consultada, não incluída no pacote)
- Paleta corporativa: fundo `#f4f6fa`, texto `#202c3c`, cabeçalho `#132a45`, bordas `#dce3eb`, links `#1959a6`, ativo `#e8f0ff`, aviso `#fff7e9` com borda `#c88327`. Cabeçalho 76px, sidebar 290px, conteúdo até1500px, cards brancos12px, fonte system-ui16px/1.65. Mobile ≤900px transforma sidebar em bloco e cards em uma coluna. CSS embutido no gerador (fonte externa consultada, não incluída no pacote)
- O gerador está hardcoded ao DAST: grupos/arquivos, introdução, nomes/título, textos de escopo, paths de fonte, nome de relatório e todas as fontes de diagramas. Executá-lo no diretório original atualizaria o DAST; o estudo não deve fazer isso. Gerador corporativo (fonte externa consultada, não incluída no pacote)
- O leitor open source deriva o painel de acompanhamento de uma única tabela `Plano ativo`, com colunas ID, Tarefa, Estado, Dependências, Detalhe. Verifica IDs únicos, estados conhecidos e link para detalhe. Os estados aceitos são Em execução, Próximo, Pendente de decisão, Concluído, Backlog e Detalhamento pendente; os cards são gerados da tabela, não editados separadamente. Gerador principal (fonte externa consultada, não incluída no pacote)
- O corporativo organiza trabalho em decisões OC-D01–09, etapas E0 adequação, E1 fluxo vertical, E2 administração/pipeline, E3 operação/ampliação e aceites rastreados a jornadas/documentos/diagramas. A01–A23 são critérios futuros, não resultados de testes. Plano e aceite (fonte externa consultada, não incluída no pacote)
- Há treze vistas no guia corporativo: camadas; módulos; implantação; motores; execução; identidade; dados; estados/cancelamento; jornada UI; evidência/política; preparação; ciclo de regras; cobertura. Galeria-fonte (fonte externa consultada, não incluída no pacote)
- Dependências já presentes verificadas por existência: `dependência do ambiente original; não necessária para usar este pacote`, `.../marked` e `dependência do ambiente original; não necessária para usar este pacote`. O gerador permite `DAST_NODE_RUNTIME` e `DAST_MERMAID_JS`; usa Chrome local se necessário. Isso não é validação de execução destas dependências nesta pesquisa. Configuração do gerador principal (fonte externa consultada, não incluída no pacote) · Gerador corporativo (fonte externa consultada, não incluída no pacote)

### Inferences

Estrutura de leitor recomendada, com conteúdo próprio e sem simular operação:

1. Decisão executiva: onde OpenChoreo entra, o que permanece no AS-IS e alternativas.
2. Produto e jornadas: base/run/evidência/consumidor/ação e matriz de recursos.
3. Arquitetura: contexto, componentes, implantação e identidade.
4. Operação e contratos: leitura de fontes, pedidos Actions, eventos/reconciliação, dados, segurança e falhas.
5. Plano: tarefa, finalidade, dependência, entrega, aceite e estado real; separar concluído neste estudo de proposto para implementação.
6. Galeria: ciclo das três camadas com sobreposição do Hub, componentes, fluxo leitura/ação, dados/linhagem, implantação/confiança e sequência de falha/reconciliação.
7. Evidências e fontes: referência local lida, capacidade oficial confirmada, proposta e pendência corporativa claramente identificadas.

Reutilização técnica limitada: escrever um gerador novo em workspace com lista de capítulos e título próprios; reaproveitar padrões de CSS/rotas/galeria, remover links quebrados para Markdown DAST e não embutir conteúdo empresarial. Um único modelo de tarefas alimenta cards e detalhes; data do estudo não vira data de implementação. Não editar HTML existente do Base Image Hub nem o DAST para entregar a análise.

Galera de diagramas precisa explicar propósito e fronteiras antes/depois da figura; diagrama grande exige zoom legível. A captura existente mostra uma figura complexa reduzida a uma página; para novo estudo, preferir vistas menores por responsabilidade em vez de acumular todos os elementos numa única figura.

### Gaps

- Esta pesquisa não executou testes de browser do novo estudo nem criou leitor; apenas leu fontes, verificou contagens e inspecionou captura existente. O escritor deve testar links, rotas, busca, zoom, desktop/mobile e JavaScript antes de declarar a nova entrega pronta.
- Não há necessidade de copiar a quantidade de capítulos/diagramas/aceites DAST. Cobertura do domínio de imagens determina o tamanho.
