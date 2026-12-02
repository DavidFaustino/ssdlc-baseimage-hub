# Base Image Hub — especificação de produto e protótipo

**18 de novembro de 2026 · especificação para implementação · protótipo local com dados sintéticos**

[Explorar o protótipo](../prototype/index.html) · [Estudo de arquitetura e diagramas](openchoreo/index.html)

Esta é a documentação da experiência operacional do Base Image Hub e de sua alternativa de interface própria. O OpenChoreo continua como caminho principal; o protótipo permite avaliar a experiência caso o portal não seja adotado.

**Para revisar:** abra o protótipo, siga as tentativas da base certificada, da derivada e da aplicação, identifique a camada do bloqueio e registre um pedido simulado no escopo correto. Depois confira os requisitos e casos de uso correspondentes. A galeria separa a interface própria, o plugin com serviço independente e o domínio hospedado no portal.

**O que existe aqui:** quatro telas navegáveis, fixtures, pedidos locais e documentação. **O que continua futuro:** login corporativo, API, persistência de servidor, conexões com CI/registry e operação real.

### Como navegar pela documentação

O leitor organiza o mesmo conteúdo em seis áreas: **Produto** explica objetivo, pessoas e RF/RNF (seções 1, 3–5); **Arquitetura** apresenta alternativas e componentes (seção 2 e estudo); **Jornadas** liga ações às decisões e falhas (seções 6–7); **Contratos** define dados, autoridades e interfaces propostas (seções 8–9); **Validação** mostra critérios, provas e limites (seção 10); **Acompanhamento** reúne as tarefas locais e a projeção do plano de integração (seção 11 e capítulo 5 do estudo). A numeração das fontes permanece estável; a navegação não cria seis documentos concorrentes.

A entrada do leitor é única para o **Base Image Hub**. A seleção **OpenChoreo** (primeira linha) ou **UI própria** (alternativa) acompanha a navegação de Produto, Arquitetura, Jornadas, Contratos, Validação e Acompanhamento. A URL guarda a seleção (`?visao=portal` ou `?visao=own`) e a preserva ao recarregar. O estudo técnico está incorporado ao mesmo leitor a partir da fonte `openchoreo/ESTUDO.md`; seus links de leitura, arquitetura e origem de tarefas abrem seções internas. Requisitos comuns continuam compartilhados; os capítulos específicos, diagramas e tarefas seguem a opção. As tabelas de tarefas registram sua aplicação na coluna própria, sem outro backlog. Um link direto de tarefa específica abre o contexto compatível; ao trocar de opção durante esse detalhe, o leitor volta ao acompanhamento da opção selecionada.

A navegação pelo histórico restaura a seleção da URL. Trechos exclusivos de instalação, camadas e hospedagem no portal ficam restritos à visão OpenChoreo; comparação de alternativas permanece identificada como comparação. A identidade visual do exemplo CertFlow é a mesma para as duas opções. “Open source” não as distingue: adoção e licença são decisões próprias. A alternativa de domínio no backend do portal permanece documentada na visão OpenChoreo. O acompanhamento usa cartões de estado clicáveis, com aceite visível e detalhes expansíveis; não exige busca por ID ou seleção de frente.

## 1. Objetivo e limite desta entrega

O Base Image Hub organiza a operação de imagens base: encontrar um bloqueio, entender a versão e a tentativa afetadas, consultar evidências, observar consumidores e encaminhar uma ação autorizada. A informação deve permitir responder **o que ocorreu, em qual artefato, segundo qual fonte e qual é o próximo passo permitido**.

Esta entrega especifica o produto e demonstra sua interface em HTML/CSS/JavaScript local, sem build obrigatório, chamadas de rede, credenciais ou backend real. O protótipo pode ser aberto por arquivo ou servidor local. Pedidos demonstrativos permanecem locais e identificados como simulação. O código da interface não comprova integração, segurança de servidor ou operação corporativa.

O processo canônico de imagens permanece na [referência compartilhada](processo/ARQUITETURA.md). Este documento não cria outra certificação, outro gate ou outra agenda diária. O Hub consulta as fontes existentes e encaminha pedidos às autoridades responsáveis. As divergências entre documentação histórica e prática atual devem ser resolvidas com os responsáveis; não autorizam concluir que um controle esteja ausente.

O recorte integrado futuro começa com uma família existente, uma derivada, uma aplicação consumidora e ao menos uma tentativa observada de cada uma das três camadas, incluindo situações de sucesso e bloqueio. O piloto técnico de novas receitas permanece separado: demonstrar uma UI não valida a receita, sua segurança ou a propagação até a aplicação.

**Delta da revisão de ciclo:** a aprovação anterior preserva a identidade visual e a navegação. Ela não comprova cobertura completa do processo: o cenário anterior tinha três execuções da derivada, sem tentativas próprias da certificação e da aplicação. Esta revisão acrescenta essa cobertura e identifica a camada/etapa/autoridade de cada decisão. A [referência canônica](processo/ARQUITETURA.md) continua a única descrição do processo: registra rotina diária e scans nas duas bases; controles da aplicação dependem do contrato de seu CI. A modalidade de aprovação da derivada permanece a conciliar entre documentação histórica e relato atual. Uma fixture de decisão é exemplo, não resolução dessa divergência nem constatação de controle ausente.

## 2. Alternativas e responsabilidades

A decisão AD-OC-01 mantém o domínio independente como direção escolhida para apresentação. AD-UI-02 acrescenta a UI própria como alternativa de cliente. A escolha institucional continua pendente; a execução autônoma deste protótipo não a substitui.

| Opção | Condição de adoção | Interface e domínio | Consequência |
|---|---|---|---|
| **A — principal** | OpenChoreo adotado e serviço independente aprovado | Plugin no portal OpenChoreo/Backstage + backend Base Image Hub independente | Integração ao portal; domínio, dados, eventos e processamento com ciclo próprio. |
| **B — UI própria** | Portal OpenChoreo não adotado e serviço independente aprovado | Interface própria + o mesmo backend independente | Substituir cliente, sessão e vínculos de catálogo; preservar contratos e autoridades. É a experiência explorada pelo protótipo. |
| **C — domínio no portal** | Portal adotado, mas serviço separado rejeitado | Plugin frontend + domínio hospedado no backend do portal | Aceitar acoplamento de release e disponibilidade; futura saída exige portar também processamento e dados. |

As letras A/B/C identificam apenas configurações deste estudo; não são os experimentos A/B/C da POC anterior.

Rejeitar o portal não ativa a opção de domínio no backend do portal. Rejeitar o serviço independente não aprova automaticamente outra solução. Registrar uma opção e um único responsável pelo despacho; não operar dois domínios concorrentes sobre os mesmos pedidos. UI própria significa independência de um portal específico, **não proibição de bibliotecas, serviços ou componentes open source**. A adoção de cada componente e licença depende das regras da instalação.

| Responsável técnico | O que entrega | O que não deve assumir |
|---|---|---|
| Interface | Navegação, leitura, contexto e formulário de pedido | Credenciais de CI/registry; decisão de autorização ou de gate. |
| Backend de domínio | Identidades próprias, consultas, autorização, pedidos, auditoria e projeções | Execução dos builds, aprovação de risco ou confirmação de implantação por inferência. |
| Worker/adaptadores | Despacho permitido, ingestão e reconciliação | Nova agenda de builds ou comandos livres originados no navegador. |
| Fontes existentes | Execução, evidências, gates, publicação e observação de consumo | Estado de pedido interno do Hub. |

API e worker podem compartilhar código e infraestrutura. Um backend independente não exige um microserviço por tela, cluster exclusivo, broker ou banco exclusivo. Stack, hospedagem e parâmetros operacionais serão definidos na integração; não são consequência do protótipo buildless.

## 3. Pessoas, tarefas e quatro telas

| Pessoa / responsabilidade | Trabalho principal | Limite de acesso |
|---|---|---|
| Leitor de engenharia | Entender situação, evidência e dependências de sua aplicação | Consulta no escopo concedido; nenhuma solicitação operacional. |
| Operador de plataforma | Investigar bloqueios e pedir ações nas famílias sob seu mandato | Permissão específica por operação, recurso e vínculo de workflow. |
| Segurança / avaliador | Examinar evidências e receber encaminhamento pelo processo existente | Encaminhar não concede autoridade para aprovar; decisão pertence ao controle existente. |
| Responsável por serviço / auditor | Reconstruir impacto, origem e histórico | Visibilidade de consumidores e evidências também é autorizada por objeto. |

Personas descrevem responsabilidades, não novos papéis corporativos aprovados. O seletor Leitor/Operador do protótipo demonstra affordances; qualquer pessoa com acesso ao arquivo pode inspecionar seus dados sintéticos. Não constitui RBAC.

| Destino operacional | Conteúdo e tarefa | Detalhe e saída |
|---|---|---|
| **Operação** | Fila por imagem, com bloqueios primeiro e lacunas de evidência em seguida. Resumo por camada abre o histórico filtrado. Fontes e consumo ficam sob consulta | Acesso ao mesmo registro usado nas outras telas; indicadores com unidade e contexto. |
| **Imagens** | Famílias e versões, digest/plataforma e situação observada | Ficha única com pai/filhos, gates, evidências, publicação, consumo e ações permitidas. |
| **Execuções** | Runs e tentativas, etapas, resultados e vínculos | Investigar evidência, abrir imagem e solicitar reexecução elegível. |
| **Pedidos** | Intenções locais ou, no produto futuro, recibos duráveis | Alvo, tipo, ator, motivo, estado e correlação; navegar para tentativa quando conhecida. |

Documentação e estudo ficam no cabeçalho. Não criar menu “Candidatas” nem duplicar Catálogo/Jornada. Consumo e evidências pertencem ao detalhe comum da imagem; detalhes de execução são projeções do mesmo conjunto de dados. Ambiente pertence à observação do consumidor, não à identidade global da imagem base.

### Etapas do ciclo e telas do Hub

O [diagrama do fluxo proposto](index.html#fluxo-proposto) mostra os caminhos de avanço, espera e bloqueio. Esta tabela indica onde investigar cada etapa e o que a fonte precisa confirmar. A definição de cada transição está na [referência do processo](processo/ARQUITETURA.md#4-descoberta-certificação-e-adoção-por-linha).

<!-- view:portal -->

**OpenChoreo.** O plugin está especificado. Operação, Imagens, Execuções e Pedidos são os destinos propostos no portal. Os exemplos de versão, PR e tentativa abaixo podem ser explorados no [protótipo da UI própria](../prototype/index.html). O plugin dependerá da identidade e das permissões do portal e da API do Hub. Na opção principal, o backend do Hub tem ciclo de entrega independente.

<!-- /view -->

<!-- view:own -->

**UI própria.** As quatro telas do [protótipo local](../prototype/index.html) permitem percorrer os exemplos abaixo com dados sintéticos. Pedidos guarda o recibo local das ações simuladas. A integração desta interface usará o mesmo backend independente da opção principal.

<!-- /view -->

| Etapa do processo | Onde acompanhar | Evidência ou execução ilustrada na UI própria | O que depende de integração |
|---|---|---|---|
| Descobrir nova major | Operação → Descoberta diária. Imagens → Linhas por major | Node 26 aparece como candidata à homologação, ainda sem certificada e sem tentativa de build. As aplicações nas linhas em uso conservam suas referências. | Consultar a origem oficial autorizada e obter a decisão de compatibilidade e suporte do responsável pela homologação. |
| Procurar a correção em uma linha suportada | Operação → Descoberta diária | Node 22 aguarda imagem oficial corrigida. O achado registra uma pendência. UBI 9.6 exemplifica uma candidata já associada à tentativa de certificação #801. | Comparar versão e digest da origem com a referência conhecida da mesma linha e plataforma. Conferir o advisory, o pacote e o conteúdo da imagem. Enquanto faltar evidência da correção, reconsultar a origem e preservar a referência vigente. |
| Adquirir e conferir o digest | Execuções → certificação #801 | A tentativa #801 ilustra a conferência entre o digest esperado da origem autorizada e o digest obtido pelo remoto JFrog antes do hardening. | Comparar o conteúdo obtido pelo remoto do JFrog com a referência autorizada. Conferir índice e manifesto da plataforma quando aplicável. Divergência de digest ou cache desatualizado requer tratamento. |
| Aplicar hardening, executar scans e tratar a decisão | Execuções → tentativa da base. Imagens → ficha. Em caso de ação, Pedidos → recibo | A tentativa #801 ilustra hardening, scan e decisão de certificação. A tentativa #842 ilustra outro sujeito e outro bloqueio, na derivada. A ficha identifica as evidências disponíveis. O recibo guarda o motivo informado no encaminhamento. | Ler a receita, o scan do digest produzido e a decisão do gate no CI existente. Registrar e tratar a causa de reprovação. A próxima tentativa precisa de entrada ou receita adequada e de seu próprio resultado. |
| Publicar e identificar a última certificada | Imagens → Linhas por major. Execuções → publicação da base | A publicação de UBI 9 pela tentativa #801 ilustra tag imutável e digest final no ECR. Node 22 e 24 têm suporte e últimas certificadas independentes. Para Node 24, a ficha de linha põe lado a lado a última publicação histórica no ECR e uma nova candidata upstream ainda sem tentativa. Node 26 ainda aguarda homologação. | Confirmar no ECR a tag imutável e o digest aprovado antes de avançar a última certificada da família, linha e plataforma. Reconciliar a ordem de promoção e guardar a anterior. |
| Atualizar a derivada da plataforma | Execuções → derivação #841. Imagens → pai e filhos na ficha | A tentativa identifica a base consumida, a composição e o digest próprio da derivada. O resultado e a decisão se referem àquela derivada. | Resolver o pai efetivamente usado pela receita. Seguir o build, scans, testes, decisão e publicação do processo existente da plataforma. Conferir no ECR o digest da derivada disponível para a aplicação. |
| Propor o novo pai à aplicação | Execuções → Do upstream à aplicação | O PR hipotético #73 de payments-api associa o consumidor ao digest da derivada proposta. O estado do PR e o build da aplicação são registros distintos. | Localizar ou abrir o PR no repositório e no ponto da receita que consomem o pai comprovado. Correlacionar alvo, revisão e incorporação antes de repetir uma solicitação. |
| Medir adoção por ambiente | Execuções → build da aplicação #601. Imagens → consumidores. Operação → consumo por ambiente | O exemplo distingue pai consumido, digest filho, testes sem resultado recebido, observação histórica de payments-api em Produção e adoção desconhecida dessa mesma aplicação em Homologação. | Ligar o digest construído ao pai efetivamente usado e aos testes do CI da aplicação. Conferir deploy, digest observado e instante por ambiente para afirmar qual versão chegou a cada destino. |

O GitHub Actions continua responsável pelas rotinas e tentativas das bases. A descoberta pode registrar um fato mesmo sem execução vinculada. O Hub consulta a autoridade de cada decisão e acompanha os pedidos enviados aos sistemas existentes.

### Da tela ao contrato e à arquitetura

Use esta matriz para partir da navegação aprovada do protótipo e localizar o comportamento especificado. Os contratos são **propostos para o produto integrado**: hoje a interface lê fixtures e mantém pedidos locais. Os capítulos citados pertencem ao [estudo de arquitetura](openchoreo/index.html); “domínio” designa o serviço independente nas opções com OpenChoreo ou UI própria e o plugin backend na alternativa de domínio hospedado no portal.

| Tela / ação no protótipo | Requisitos | Jornada | Contrato proposto | Componente e capítulo do estudo |
|---|---|---|---|---|
| Operação: ciclo por camada, indicadores, alertas, fontes e cobertura | RF-02/12/19/20 | UC-01/05 | `GET /v1/overview`; ficha e consumidores por ID | Domínio de consulta + adaptadores de fontes; cap. 2 (experiência), 3 (camadas) e 4 (autoridade). |
| Imagens: busca, família, versão e retorno ao contexto | RF-01/03/15 | UC-01/05 | `GET /v1/images`, `GET /v1/images/{id}` | Cliente + projeção de famílias/artefatos; cap. 2 e 4. UI própria: cap. 7. |
| Ficha: linhagem, consumidor, vulnerabilidades e controles | RF-05/09/12/18 | UC-01/05 | Ficha; `GET /v1/images/{id}/lineage`, `/consumers`; `GET /v1/evidence/{id}` | Domínio de relações/evidência + adaptadores de registry, controles e consumo; cap. 3–4. |
| Execuções: lista, tentativa, camada, etapas e evidência | RF-04/05/12/20 | UC-01 | `GET /v1/runs`, `GET /v1/runs/{id}`, `GET /v1/evidence/{id}` | Projeção de run/tentativa + adaptador Actions; cap. 2 e 4. |
| Execuções: rotinas produtoras/coletoras, previsão e histórico conhecidos | RF-12/17 | UC-01/06 | `GET /v1/routines`; não depende de um run existente | Adaptadores + projeção de fonte/rotina; cap. 3–4. Agenda continua no executor. |
| Ficha/execução: reexecutar, atualizar imagem ou encaminhar avaliação | RF-06/07/08/13/14 | UC-02/03/04 | `POST /v1/requests` tipado; `GET /v1/requests/{id}` | Domínio de autorização/pedidos + persistência/outbox + worker; cap. 3–4. O executor ou avaliador conserva sua autoridade. |
| Ficha: reconciliar dados, alcançada também a partir de Operação | RF-10/11/12/14 | UC-06 | `POST /v1/requests` com `reconcile_source`; consulta do recibo | Domínio de pedidos + adaptador de coleta; cap. 4. Reconsulta não dispara build. |
| Pedidos: filtrar, abrir recibo e seguir correlação conhecida | RF-01/11/15 | UC-07 | `GET /v1/requests`, `GET /v1/requests/{id}` | Domínio de pedidos/auditoria + persistência; cap. 4. Link externo depende de correlação comprovada. |
| Shell: perfil demonstrativo, filtros, refresh e reset | RF-01/13/15/16; RNF-01/02/04 | UC-08 | Futuro: `GET /v1/session` e autorização por objeto; reset de cenário não possui API de produto | Cliente local hoje; identidade/sessão e domínio autorizado no produto futuro, cap. 3 e 7. |

A matriz complementa o aceite AP/AI da seção 10. Não substitui schemas nem contratos de adaptadores: a tarefa O1.1 fecha esses contratos antes da implementação, e O2.1/O2.2 comprovam o pedido e sua primeira ação real. Nas opções de interface, muda o cliente e a integração de identidade; as relações RF → UC → contrato permanecem.

### Consolidação com o HTML visual aprovado

A [referência `main/index.html`](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/main/index.html), fornecida pelo usuário em 18/11/2026, define a identidade visual aprovada. Sua cópia examinada contém sete entradas, oito imagens e cinco automações **demonstrativas**. A versão final conserva essa linguagem visual e reúne suas capacidades úteis nas quatro telas acima; o HTML antigo é referência, não uma segunda versão operacional a manter. Quantidades, datas, nomes de rotinas e estados antigos não comprovam operação atual.

| Origem no HTML aprovado | Destino na versão consolidada | Decisão e justificativa |
|---|---|---|
| Visão geral: KPIs, alertas e últimas execuções | Operação | Cada pendência abre a tentativa bloqueada ou a ficha com evidências. O histórico completo fica em Execuções, com resultado do workflow e decisão da camada em colunas distintas. Rotinas e fontes ficam recolhidas até consulta. |
| Jornada das imagens + Catálogo | Imagens e ficha única | Unificar busca, versões e acompanhamento. Etapas de execução ficam na tentativa; gate/publicação/consumo permanecem separados. Não recriar dois inventários. |
| Fluxo “da origem à produção” | Resumo da cadeia na ficha e contexto na documentação | Preservar orientação; ambiente é observação do consumidor, não etapa global obrigatória de toda base. Não reinterpretar processo canônico. |
| Automações: resultado, última/próxima execução e histórico | Execuções, com contexto das rotinas produtoras e coletoras | Recuperar observabilidade de rotina e atraso. Previsão e histórico só aparecem se conhecidos na fixture/fonte; não criar agendador do Hub nem barras de sete dias inventadas. |
| Detalhe: CVEs totais, com correção e “não avaliado” | Ficha da imagem → vulnerabilidades/evidências | Recuperar resumo por artefato, fonte e instante; desconhecido não é zero e existência de CVE não decide gate por si só. |
| Controles: hardening, SBOM, assinatura e proveniência | Ficha → controles e evidências | Mostrar referência/observação ou ausência explícita, sem conferir validade criptográfica a dados sintéticos. |
| Adoção: consumo por ambiente | Operação → resumo de cobertura; ficha → consumidores | Recuperar síntese transversal calculada das mesmas observações. Separar atual, histórico/desatualizado e desconhecido; não declarar “produção confirmada” com fonte vencida. |
| Saúde de Catálogo, ECR, GitHub e coletor planejado | Operação → Fontes e cobertura | Preservar parcial/atrasado/não integrado; coletor planejado não conta como rotina executada. As fontes disponíveis são as do cenário final. |
| Arquitetura interativa | Documentação → galeria e estudo | Acesso no cabeçalho, fora do menu operacional; a decisão de hospedagem tem diagramas próprios. |
| Roadmap com cartões “Entregue/Em andamento” | Documentação → tarefas e aceites | Preservar planejamento rastreável; não importar os estados e prazos fictícios antigos como entregas concluídas. |
| “Baixar HTML” | Distribuição do pacote local pelo artefato final | Não copiar exportação de DOM: a versão final contém HTML/CSS/JS relacionados e documentação. O link do pacote deve preservar os arquivos; não é exportação de evidências do produto. |
| Novos pedidos, perfis, confirmações e persistência local | Pedidos e ações contextuais existentes | Preservar os avanços da proposta atual: motivo, cancelamento, contexto de retorno, leitor sem escrita e recibo sem despacho real. |

**Prioridade de consolidação:** recuperar contexto de rotinas/atrasos (RF-17), vulnerabilidades e controles (RF-18) e cobertura por ambiente (RF-19), além da identidade visual aprovada. A integração real dessas capacidades continua futura. O cenário mínimo não precisa reproduzir as oito imagens antigas para demonstrar esses comportamentos.

## 4. Requisitos funcionais

“Demonstrar” significa apresentar comportamento sintético. “Integrar” significa comprovar comportamento com backend, autorização e fonte reais. A matriz de aceite ao final não concede aprovação automática a nenhum requisito.

| ID | Requisito | Critério observável |
|---|---|---|
| RF-01 | Oferecer as quatro telas e links de contexto | Navegar, abrir detalhe e voltar sem perder filtros; destino ativo identificável. |
| RF-02 | Agregar a operação a partir dos mesmos registros de detalhe | Contagem e lista correspondente concordam dentro do filtro, período e cobertura declarados. |
| RF-03 | Agrupar artefatos por família e apresentar versão, digest e plataforma | Dois artefatos de plataformas distintas não são fundidos por tag ou nome. |
| RF-04 | Relacionar execução, tentativa, camada, etapa e evidência | Manter run/attempt, fase, autoridade e sujeito corretos; distinguir tentativa própria, pai consumido e filho produzido. |
| RF-05 | Consultar origem, referência e conteúdo permitido de evidência | Mostrar produtor, sujeito, horário e limitação; ausência não gera relatório fictício. |
| RF-06 | Solicitar reexecução de tentativa elegível | Fixar camada, workflow, run/attempt, entradas e escopo autorizados na confirmação e recibo; resultado anterior permanece. |
| RF-07 | Solicitar atualização de imagem por vínculo permitido | Fixar camada, família/artefato, vínculo e entradas permitidas; certificação e derivação têm vínculos próprios. Aplicação usa seu CI, sem propagação implícita. |
| RF-08 | Encaminhar avaliação ao processo existente | Referenciar camada, etapa, sujeito/evidência e autoridade/destino permitidos; não criar ou aprovar um gate. |
| RF-09 | Consultar linhagem e impacto por digest/plataforma | Separar dependência declarada, pai usado no build e digest observado no ambiente. |
| RF-10 | Solicitar reconciliação de dados da fonte | Pedido é de sincronização; não cria build, scan, publicação ou implantação. |
| RF-11 | Acompanhar pedido separado da execução | Mostrar recebido/pendente/falha/incerteza e ligação externa somente quando conhecida. |
| RF-12 | Representar fonte ausente ou desatualizada | Informar fonte, horários conhecidos e motivo; dado desconhecido não vira zero ou sucesso. |
| RF-13 | Aplicar capacidade e escopo por ação e objeto | Leitor sem escrita; produto futuro nega também chamadas diretas não autorizadas. |
| RF-14 | Confirmar escritas com motivo e contexto | Cancelar ou fechar o diálogo não cria pedido; alvo e tipo ficam claros antes de confirmar. |
| RF-15 | Oferecer busca, filtros e vazio explicado | Nenhum resultado distingue filtro sem correspondência de fonte indisponível. |
| RF-16 | Controlar a sessão demonstrativa | Informar que o cenário é local, definir sobrevivência a refresh e confirmar reset antes de restaurar fixtures. |
| RF-17 | Consultar contexto e saúde das rotinas produtoras/coletoras | Mostrar papel, camada atendida, tipo de processo, gatilho, fonte e observações. Previsão/histórico desconhecidos ficam explícitos; coletor não produz imagem. |
| RF-18 | Consultar resumo de vulnerabilidades e controles do artefato | Vincular scan/controle ao sujeito e tentativa da camada, incluindo ambas as bases; na aplicação respeitar seu contrato de CI. Ausência de observação não significa ausência do controle. |
| RF-19 | Consultar síntese de consumo por ambiente | Agregar as mesmas observações da ficha dentro do filtro; separar evidência recente, histórica e ausente, com unidade e cobertura. |
| RF-20 | Identificar o ciclo de produção em Operação, Execuções e ficha | Cobrir certificação, derivação e aplicação com tentativas próprias; distinguir gatilho, etapa e decisão de cada camada, sem herdar aprovação do pai ou atualizar filhos automaticamente. |
| RF-21 | Acompanhar a descoberta oficial por linha e plataforma | Uma consulta com falha conserva o último fato observado e identifica a incerteza. Uma consulta concluída pode identificar correção ainda sem imagem, nova major ou candidata. Só uma tentativa identificada abre uma execução. |
| RF-22 | Exibir a promoção vigente e reconstruir promoções históricas | A última certificada exige decisão e publicação confirmadas para o mesmo sujeito. Uma candidata ou promoção posterior preserva o registro vinculado a cada tentativa anterior. |
| RF-23 | Acompanhar o PR do consumidor e sua adoção por ambiente | Correlacionar pai direto aprovado e publicado, revisão do PR, build da aplicação e digest observado. Mostrar ambiente esperado sem observação, digest diferente ou observação vencida com o estado correspondente. |

## 5. Requisitos não funcionais

| ID | Requisito e aceite esperado | Protótipo / integração |
|---|---|---|
| RNF-01 | Teclado, foco visível, rótulos e mensagens além da cor; diálogo prende foco e devolve-o à origem | Validar no protótipo e repetir na UI integrada. Escape cancela sem escrita. |
| RNF-02 | Layout legível em desktop e celular, sem esconder informação essencial | Validar pelo menos em larguras de 1280 e 390 px, incluindo tabelas e diálogos. |
| RNF-03 | Dados sintéticos, execução local e ausência de rede externa | Inspecionar requisições; nenhum CDN, font remota, analytics ou credencial. Links documentais externos só abrem por ação explícita. |
| RNF-04 | Autorização de servidor, identidade verificável e privilégio mínimo | Futuro: testar sujeito/escopo indevidos, credencial vencida e revogação entre lista, detalhe e ação. |
| RNF-05 | Idempotência, registro durável e reconciliação de envio incerto | Futuro: mesmo pedido não duplica efeito por retry do cliente; incerteza externa não vira reenvio cego. |
| RNF-06 | Conteúdo de evidência seguro, acesso revalidado e sem segredo no cliente | Futuro: sanitizar/escapar, isolar HTML e controlar download; no protótipo, somente conteúdo sintético. |
| RNF-07 | Rastreabilidade temporal, frescor e observabilidade | Futuro: logs/métricas correlacionam pedido, run, tentativa e digest; tempos e limitações ficam visíveis. |
| RNF-08 | Recuperação e continuidade coerentes com a opção de hospedagem escolhida | Futuro: backup/restauração, retomada, eventos perdidos e indisponibilidade do portal testados. |
| RNF-09 | Contratos versionados e identidades do Hub independentes do portal | Futuro: outro cliente autorizado consulta e acompanha pedidos sem tipos internos Backstage. |
| RNF-10 | Desempenho e capacidade com escopo mensurável | Antes do piloto, pactuar volume, latência, frescor, retenção e recuperação; nenhum SLA é inferido das fixtures. |

## 6. Casos de uso ponta a ponta

### UC-01 — Investigar um bloqueio

**Entrada:** leitor ou operador, execução bloqueada e permissão de consulta. **Processo:** Operação/Execuções → camada → tentativa → etapa → evidência; identificar papel do workflow, gatilho, autoridade e sujeito/digest/plataforma; comparar com pai consumido e filho produzido sem confundir suas decisões. **Saída:** causa observada, evidência ou ausência explícita e próximo passo permitido. **Falhas:** fonte desatualizada, evidência indisponível, tentativa sem correlação ou acesso negado não viram aprovação. **Aceite:** RF-02/04/05/12/17/18/20; conservar identificação e filtros no retorno.

### UC-02 — Pedir reexecução

**Entrada:** operador, tentativa elegível e vínculo de workflow permitido. **Processo:** abrir a ação, revisar camada, workflow, tentativa/ref/entradas conhecidas e escopo, informar motivo e confirmar; acompanhar recibo em Pedidos. **Saída:** pedido de reexecução; nova tentativa só aparece após confirmação da fonte na integração. **Falhas:** cancelar não grava; motivo vazio bloqueia; falta de permissão impede envio; resposta perdida exige resolução do mesmo pedido. **Aceite:** RF-06/11/13/14/20; não prometer entrada corrigida nem transformar reexecução em atualização.

### UC-03 — Pedir atualização de uma imagem

**Entrada:** camada e família/artefato, receita ou vínculo de atualização autorizado. Certificação e derivação podem expor pedidos simbólicos por vínculos distintos da fixture; reconstruir aplicação depende do vínculo de seu próprio CI. **Processo:** abrir ficha, revisar alvo e impacto conhecido, selecionar apenas entradas permitidas, justificar e confirmar. **Saída:** pedido tipado para a camada e vínculo selecionados; novos digests, controles e publicação seguem ciclos separados. Não reconstruir derivadas/aplicações ou implantar consumidores por consequência implícita. **Falhas:** receita inválida, alvo fora do escopo, contrato incompleto ou fonte sem cobertura impedem promessas de alcance. **Aceite:** RF-07/09/11/14/20; nenhum formulário de comandos livres ou rollout implícito.

### UC-04 — Encaminhar avaliação

**Entrada:** artefato, evidência disponível ou ausência justificada e destino do fluxo existente. **Processo:** revisar camada, etapa, sujeito, autoridade e destino existentes, indicar motivo, confirmar encaminhamento e acompanhar pedido. **Saída:** solicitação rastreável para a autoridade existente. **Falhas:** destino não configurado, evidência inacessível ou acesso insuficiente; conservar estado do gate. **Aceite:** RF-08/11/13/14/20; a ação nunca produz “aprovado” por conta própria.

### UC-05 — Ver impacto e consumo

**Entrada:** família/versão com digest e plataforma. **Processo:** consultar origem externa quando pertinente, pais, todos os filhos observados (inclusive bloqueados/não publicados) e consumidores na ficha; distinguir referência declarada, build e runtime; observar ambiente e horário de cada consumidor. **Saída:** alcance comprovado e lacunas identificadas, com acesso às tentativas de cada camada. Uma nova versão da base não altera os digests de filhos já construídos ou de consumidores implantados. **Falhas:** tag sem digest, plataforma divergente ou observação ausente ficam desconhecidas; ausência em coleta parcial não prova ausência de consumo. **Aceite:** RF-03/09/12/19/20; publicação não é implantação.

### UC-06 — Reconciliar informação

**Entrada:** fonte identificada, escopo autorizado e permissão de reconciliação. **Processo:** revisar fonte/alvo, fornecer motivo e confirmar “Atualizar dados”; acompanhar pedido e última observação. **Saída:** intenção de reconsulta; frescor só muda com nova observação válida no produto integrado. **Falhas:** rate limit, credencial revogada ou indisponibilidade conservam diagnóstico, sem criar build. **Aceite:** RF-10/11/12/14/17; chamar a operação de sincronização/reconciliação, distinta de atualizar imagem.

### UC-07 — Acompanhar e navegar entre pedidos

**Entrada:** pedido visível no escopo. **Processo:** filtrar Pedidos, abrir recibo, conferir ação/alvo/motivo/ator e navegar à execução somente se correlacionada. **Saída:** posição verificável da solicitação, com pendência ou incerteza explícita. **Falhas:** pedido sem run, envio indeterminado e execução concluída antes da última coleta não recebem estado inventado. **Aceite:** RF-01/11/15; refresh da consulta não repete a escrita.

### UC-08 — Explorar e restaurar a demonstração

**Entrada:** cenário sintético local e perfil demonstrativo. **Processo:** alternar Leitor/Operador, filtrar, abrir detalhes, criar pedido simulado e testar refresh; solicitar reset e confirmar ou cancelar. **Saída:** demonstração coerente, com política de persistência local indicada e fixtures restauradas apenas após confirmação. **Falhas:** armazenamento indisponível ou dados locais inválidos exigem aviso e recuperação segura, se usados. **Aceite:** RF-13/15/16; nenhum controle local é apresentado como autenticação real.

## 7. Regras de domínio e semântica dos estados

| ID | Regra |
|---|---|
| RD-01 | Família, versão, tag, digest e plataforma têm funções diferentes. Tag é alias observado; preservar distinção entre índice OCI e manifesto filho. |
| RD-02 | Run e tentativa são identidades separadas. Reexecução preserva tentativa anterior e vincula a nova quando conhecida. |
| RD-03 | Pedido aceito não prova despacho, run iniciado, gate aprovado, publicação ou implantação. Cada fato tem sua fonte. |
| RD-04 | Sucesso de CI não substitui decisão do gate; publicação não comprova consumo. Aprovação do pai não aprova o filho; a decisão é atribuída à camada, etapa, autoridade e sujeito avaliados. |
| RD-05 | Ausência de dado é desconhecimento. Lista vazia requer consulta bem-sucedida e cobertura declarada. |
| RD-06 | Ambiente descreve onde uma aplicação foi observada; a mesma base pode servir aplicações e ambientes distintos. |
| RD-07 | Autorizar leitura, evidência e escrita no backend; validar novamente a operação antes do despacho conforme política vigente. |
| RD-08 | Escrita exige motivo, confirmação e alvo definido. Cancelar diálogo não produz pedido nem evento de execução. |
| RD-09 | Reconciliação atualiza projeções; não executa trabalho produtor. A agenda atual permanece com seu responsável. Rebuild diário e reauditoria são tipos de processo distintos; reauditoria aprovada não cria rebuild por inferência. |
| RD-10 | Eventos repetidos/fora de ordem não duplicam pedidos, trocam tentativas ou fazem regredir uma projeção terminal. |
| RD-11 | Fonte, sujeito, revisão e horário acompanham evidências. Texto de relatório não comanda o Hub. |
| RD-12 | Dados locais e qualquer avanço manual do cenário carregam rótulo de simulação; nunca fingir resposta do GitHub Actions. |
| RD-13 | Atualização/publicação de um pai não atualiza o filho existente. Reconstrução e implantação downstream exigem vínculos e fatos próprios; pedido local não cria nenhum desses efeitos. |
| RD-14 | Etapas e modalidade de aprovação vêm das fontes competentes. Divergência histórica na derivada fica registrada; não criar um gate universal nem copiar controles das bases para todo CI de aplicação. |

O contrato futuro deve separar pelo menos: **estado do pedido**, **estado/resultado da tentativa**, **decisão do gate**, **publicação** e **observação de consumo**. Não criar um status universal “saudável” que apague essas diferenças. No pedido, distinguir recebimento, pendência, correlação, falha e resultado indeterminado; o catálogo exato de enums será fechado no schema antes da integração.

A interface também possui estados de apresentação: carregando, vazio autorizado, parcial, desatualizado, indisponível e acesso negado. Eles não alteram os estados de domínio. O protótipo cobre somente os estados que suas fixtures e interações oferecem; não simula autenticação de servidor ou falhas de transporte como se fossem testes reais.

## 8. Dados mínimos e autoridade

| Registro | Campos/identidade propostos | Fonte / regra de consistência |
|---|---|---|
| Família | `image_id`, nome, camada, responsável, receitas e vínculos autorizados | ID do Hub independente do catálogo do portal. |
| Artefato | `artifact_id`, `image_id`, registry/repositório, digest, plataforma, tipo OCI, versão/aliases | Registry e build; tag mutável não é chave histórica. |
| Linhagem | artefato pai/filho, tipo de relação, evidência e horário | Proveniência observada; não deduzir parentesco só pelo nome. |
| Run/tentativa | `run_id`, fonte/repo/workflow, ID externo, attempt, `lifecycle_layer`, `process_type`, `trigger`, ref/commit, entradas/saídas e etapas | Executor; camada e tentativa não são deduzidas do nome; pai consumido e filho produzido têm identidades próprias. |
| Gate / decisão observada | `gate_id`, camada, etapa, sujeito/digest/plataforma, política/revisão, decisão, autoridade, evidência e instante | Controle existente; identidade deve ser escopada pela fonte. Resultado técnico sem gate identificado não recebe gate inventado. |
| Publicação | artefato, registry/repositório de destino, digest publicado e instante | Registry; não contém garantia de implantação. |
| Consumidor | `consumer_id`, aplicação, repo, vínculo de catálogo opcional, ambiente e observações | Build/runtime; separar declarado, construído e observado. |
| Pedido | `request_id`, tipo, camada/escopo, alvo, vínculo, run/attempt ou fonte, entradas, ator, motivo, chave idempotente, estado, correlação | Hub; registro/auditoria/intenção de despacho atômicos no produto futuro. |
| Evidência | `evidence_id`, produtor, sujeito, tipo, referência opaca, hash quando disponível, acesso e retenção | Produtor; disponibilizar representação autorizada. |
| Fonte | identificador, escopo/cobertura, observação, coleta, último sucesso e erro | Tempos separados; horário da UI não renova frescor da fonte. |
| Descoberta oficial | família, linha/major, plataforma, versão e digest anteriores e observados, fonte, instante, natureza da descoberta, advisory e evidência de correção quando aplicáveis | Origem autorizada. A correlação com tentativa é opcional, inclusive durante homologação ou espera por correção. |
| Suporte e última certificada | família, linha, plataforma, decisão de suporte, digest vigente, publicação confirmada no ECR e promoção anterior | Responsável pelo suporte e registros de decisão/publicação. A referência vigente avança separadamente em cada linha. |
| PR e adoção | consumidor, repositório, ponto da receita, pai proposto, PR e revisão, build e digest filho, deploy, ambiente, digest observado e horário | Repositório e CI da aplicação, registro de deploy e observação do ambiente. Cada vínculo conserva sua fonte e pode estar pendente. |
| Rotina | identificador, papel produtor/coletor, camadas atendidas, tipo de processo/gatilho, fonte, vínculo, última observação, histórico e previsão quando conhecidos | Agenda pertence ao executor atual; previsão é consulta, não programação do Hub. |
| Resumo de controles | artefato, produtor, observado em, total/com correção quando avaliados e referências de controles | Projeção das evidências; valores nulos e ausência de controle não são aprovação. |

Nulos devem guardar motivo quando necessário para interpretação; IDs desconhecidos não geram links inventados. A chave do domínio nunca depende exclusivamente do nome de uma entidade Backstage. O modelo físico, índices, migrações e retenção ainda não estão implementados ou aprovados por esta especificação.

## 9. Contrato proposto entre UI e API

**Proposta de domínio, não API oficial OpenChoreo e não serviço existente.** Os caminhos abaixo seguem o estudo e acrescentam as consultas necessárias às quatro telas. Precisam de OpenAPI/schema, exemplos, erros e testes antes da integração. O cliente resolve a URL por configuração; na opção de domínio no backend do portal, o mesmo contrato lógico pode ser publicado sob prefixo do plugin backend.

| Operação proposta | Entrada e saída | Consumidor / condição |
|---|---|---|
| `GET /v1/session` | Identidade corrente, escopos e capacidades apresentáveis | Shell; a resposta orienta a UI, mas não concede autorização por si só. |
| `GET /v1/overview` | Filtros por família e plataforma → agregados, ambientes esperados, observações com horário e descobertas por linha (sucesso, sem mudança ou consulta indisponível) | Operação; unidade e universo iguais aos links de detalhe. |
| `GET /v1/images` e `GET /v1/images/{id}` | Busca/filtros/cursor → famílias e linhas com suporte, candidata e última promoção confirmada por plataforma. ID → ficha com decisão, registro de publicação e digest | Imagens; filtrar no servidor dentro do escopo. |
| `GET /v1/images/{id}/lineage` e `/consumers` | Família + seleção de artefato/plataforma → relações/observações | Ficha; vínculo ausente não é ausência comprovada. |
| `GET /v1/runs` e `GET /v1/runs/{id}` | Filtros por camada/tipo/gatilho e cursor → execuções; ID + tentativa → detalhe contextualizado, referências de aquisição, artefatos, PR do consumidor, build da revisão e observações dos ambientes | Execuções; evitar “última tentativa” implícita ao investigar histórico. |
| `GET /v1/routines` | Escopo/fonte/tipo/cursor → rotinas produtoras ou coletoras, `last_observed_at`, `schedule`, `history` e razões de desconhecimento | Contexto de Execuções, inclusive fonte sem run; autorização de leitura por escopo/fonte, sem cadastro de cron nem execução via GET. |
| `GET /v1/evidence/{id}` | ID → metadados e representação/download controlado | Autorizar objeto; não devolver URL privada permanente. |
| `POST /v1/requests` | Tipo, alvo, vínculo permitido, entradas tipadas e motivo; chave idempotente | Operador autorizado; `202` e recibo somente após persistência durável. |
| `GET /v1/requests` e `GET /v1/requests/{id}` | Filtros/cursor ou ID → pedidos e correlação conhecida | Pedidos; consulta não reenfileira nem repete comando. |

**Contexto mínimo de execução e decisão (RF-04/18/20).** Este é um refinamento proposto do contrato, não uma API implementada nem uma alteração no processo. `run.lifecycle_layer` admite `certification`, `derivation` e `application`, com rótulos correspondentes às três camadas da referência. `process_type` descreve o trabalho (por exemplo, construção, reauditoria ou coleta), enquanto `trigger` informa como foi iniciado (agenda, evento de código, pedido autorizado ou desconhecido). A agenda relatada das bases não preenche automaticamente o gatilho observado de um run. O campo local `layer` do protótipo pode mapear para `lifecycle_layer` no futuro cliente de API.

| Unidade do contrato | Identidade/contexto mínimo | Regra de interpretação |
|---|---|---|
| Run/tentativa | Fonte, repositório/workflow, run/attempt, camada, tipo, gatilho, ref/commit e responsável pela execução | Uma tentativa produz observações de sua própria camada; reexecutar preserva o contexto e não aciona as outras camadas implicitamente. |
| Entrada/saída | `input_artifact_refs`, `output_artifact_refs`; digest/plataforma, receita e proveniência quando conhecidos | Certificação pode consumir origem externa sem artefato cadastrado no Hub: `parent: null` não significa origem não aplicável. Mostrar descrição da origem e digest conhecido, ou motivo de desconhecimento; nunca acessar um pai inexistente ou reutilizar o digest filho como entrada. Reauditoria/coleta podem não produzir novo artefato. |
| Etapa | `stage_id`, tipo/nome da fonte, estado/resultado, `authority_ref` e `evidence_refs` | Identificar aquisição, transformação, scan, avaliação/publicação ou controles de aplicação somente quando presentes no contrato/fonte; não impor uma sequência universal. |
| Gate/decisão | `gate_id` escopado pela fonte, `lifecycle_layer`, `stage_id`, `subject_ref` com digest/plataforma, política/revisão, autoridade, decisão, instante e evidência | `gate_id` nulo com motivo quando não identificado. Scans das duas bases e resultados do CI da aplicação não são o mesmo gate. Mostrar modalidade conhecida, desconhecida ou divergente; nenhum campo local decide autoridade real. |
| Pedido | Tipo, camada/escopo, `binding_id`, alvo e contexto de tentativa ou fonte, entradas permitidas e motivo | Servidor deriva/revalida contexto contra o vínculo autorizado, sem confiar no `lifecycle_layer` enviado. Confirmação e recibo mostram o mesmo alvo. Encaminhar avaliação exige destino existente; coletar dados exige fonte, não um run fictício. |

A identidade de gates e evidências deve impedir associação entre camadas ou sujeitos apenas por igualdade de nome, status ou timestamp. Aprovação de um digest certificado não é resposta válida para o gate de sua derivada. Na aplicação, exibir controles previstos por seu CI; um resultado sem gate informado permanece resultado técnico. A divergência sobre aprovação da derivada continua ligada à referência canônica, inclusive quando a fixture ilustrar uma decisão aprovada/bloqueada.

**Rotinas sem run (RF-17).** A consulta proposta aceita filtros `scope_id`, `source_id` e `kind` (`producer`/`collector`), sempre limitados à autorização vigente. Cada item contém `routine_id` quando identificado, `scope_id`, `source_id`, `kind`, `lifecycle_layers`, `process_type`, `trigger` quando observados, `binding_id` quando conhecido, `last_observed_at`, `schedule` e `history`. Coletor pode cobrir várias camadas e não recebe um artefato de saída fictício. Uma fonte cuja rotina não foi identificada permanece representável com `routine_id: null` e motivo `routine_not_identified`; não fabricar workflow, run ou data para completar o registro. `last_observed_at` significa observação da rotina/fonte, não comprovação de execução. `schedule` informa somente previsão conhecida na fonte, com `next_expected_at`, fuso e origem da previsão; se ausente, usar nulo e motivo `schedule_unknown`. `history` contém observações datadas e vínculos de run quando existentes, com cobertura/período; lista vazia sem cobertura exige indicação de histórico desconhecido, não “nunca executou”. Os nomes são campos/códigos propostos a formalizar no schema. Nenhuma resposta cria agenda ou concede permissão de escrita.

A criação ou recuperação de um PR de atualização prevista em O3.1 é uma operação futura do adaptador Git, vinculada à promoção confirmada do pai direto. O backend deve reconciliar repositório, ramo alvo, receita e digest proposto com o PR existente antes de repetir um envio. O PR observado tem identidade e estado próprios.

Tipos candidatos de pedido: `rerun`, `update_image`, `request_evaluation`, `reconcile_source` e `open_update_pr`. Para `open_update_pr`, o vínculo autorizado identifica o consumidor, repositório, ramo e caminho da receita. O alvo é o digest promovido do pai direto. O adaptador devolve a identidade do PR criado ou localizado, seu estado e a referência de revisão quando disponível. O protótipo exibe um PR histórico demonstrativo; os quatro tipos de ação local permanecem simulados. O schema deve restringir campos por tipo: reexecução exige tentativa; avaliação exige sujeito e destino; reconciliação exige fonte; atualização exige receita/vínculo e entradas admitidas. Repositório, workflow, ref e destinos são resolvidos por vínculos cadastrados, nunca aceitos como comandos arbitrários do navegador. O servidor deriva o ator da identidade verificada.

Leituras devem expor `items`, `next_cursor`, `as_of`, limitações/cobertura e horários de fonte quando aplicáveis. Mudança de filtro/escopo invalida cursor; paginação e comparação entre respostas precisam de uma política de revisão explícita. A UI descarta respostas de contextos anteriores e não mistura silenciosamente revisões incompatíveis.

Erros devem conter código estável, mensagem segura e correlação. Definir casos de 400/422 (entrada inválida), 401 (sessão), 403/404 (acesso sem revelar inventário indevido), 409 (estado ou chave conflitante), 429 (limite) e 503 (indisponibilidade). A lista final de códigos e política de polling é tarefa contratual, não comportamento já entregue.

Mesma chave idempotente com mesmo conteúdo retorna o mesmo pedido; chave com conteúdo diferente gera conflito. Após resposta perdida, consultar o recibo conhecido; sem recibo, conservar chave e corpo para resolução autorizada, sem criar nova chave automaticamente. Idempotência interna não garante efeito externo exatamente uma vez. O adaptador deve reconciliar timeout e correlação antes de repetir um envio.

A UI não chama Actions diretamente. O backend registra pedido, auditoria mínima e intenção de envio atomicamente; o worker aciona o vínculo e observa retorno. Webhooks autenticados e deduplicados entram por interface técnica, com persistência antes da confirmação. Reconciliação recupera eventos perdidos. Detalhes de dispatch/rerun dependem do contrato da instalação e não podem ser inferidos de um run “mais recente”.

## 10. Rastreabilidade e aceite do protótipo

A [revisão adversarial do ciclo por linha](validation/revisao-adversarial-por-linha.json) registra dez achados e suas correções. Os testes de catálogo e entrega verificam a navegação e alteram os dados do cenário para exercitar bloqueios, ausência de evidência, promoções posteriores e divergências de identidade. O [percurso pelas duas interfaces documentadas](validation/release-lines.json) cobre o processo comum.

A reformulação deste leitor foi validada com [verificações de navegação, busca, tarefas e diagramas](validation/reader-redesign-verification.json), [regeneração das duas fontes em cópia temporária](validation/docs-source-projection.json), [links e rotas locais](validation/links-verification.json) e [revisão independente](validation/reader-review.json). O defeito encontrado ao repetir uma busca para a mesma seção foi corrigido e retestado. A aprovação visual da documentação pelo responsável continua pendente. A [nova auditoria independente de navegação e conteúdo](validation/context-navigation-independent.json) percorreu ambas as opções; os achados de escopo textual e histórico foram corrigidos e retestados. A seleção persistente e os percursos de cada opção no mesmo HTML estão cobertos pela [validação de contexto](validation/context-navigation.json) e pela [revisão independente de contexto](validation/context-review.json).

As [56 verificações do protótipo](validation/prototype-verification.json), [verificações de consolidação e vínculos com o leitor](validation/consolidation-verification.json) e [verificações do estudo e dos diagramas](validation/study/verification.json) documentam o escopo demonstrativo e a arquitetura apresentada. O leitor antigo registrava 26 verificações; a suíte atual substitui aquela navegação. A revisão de cobertura do ciclo encontrou tentativas somente da derivada e contexto insuficiente das decisões. Após a correção, AP-01–13 foram revalidados nas suítes de regressão. AP-14–18 foram verificados no cenário sintético pelas [40 verificações de ciclo](validation/lifecycle-verification.json) e pela [revisão BMad independente com 43 verificações](validation/lifecycle-review.json), sem achados abertos. A aceitação pelo responsável desta nova representação do ciclo continua pendente. Os testes locais não validam backend, autenticação ou integração real, nem concedem aprovação integral de cada RF.

| Aceite | Requisitos / caso | Tela e ação | Cobertura e prova exigida |
|---|---|---|---|
| AP-01 | RF-01/02/15 · UC-01/07 | Operação → detalhe → voltar | Simulado: contagens coerentes, filtros e contexto preservados; revalidado nesta rodada no cenário sintético. |
| AP-02 | RF-03/04/05/12 · UC-01 | Execuções → etapa/evidência → imagem | Simulado: mesma tentativa/digest/plataforma, origem e desconhecido; revalidado nesta rodada no cenário sintético. |
| AP-03 | RF-06/11/14 · UC-02 | Reexecutar → cancelar/confirmar → Pedidos | Simulado: cancelamento sem pedido, motivo obrigatório e um recibo por confirmação; revalidado nesta rodada no cenário sintético. |
| AP-04 | RF-07/09/14 · UC-03 | Imagens → solicitar atualização | Simulado: alvo explícito, motivo, entradas permitidas e nenhum rollout automático; revalidado nesta rodada no cenário sintético. |
| AP-05 | RF-08/11/14 · UC-04 | Imagem → encaminhar avaliação | Simulado: pedido visível e gate inalterado; revalidado nesta rodada no cenário sintético. |
| AP-06 | RF-03/09/12 · UC-05 | Imagem → linhagem/consumidores | Simulado: ambiente no consumidor, dados desconhecidos e publicação separados; revalidado nesta rodada no cenário sintético. |
| AP-07 | RF-10/11/12/14 · UC-06 | Operação → atualizar dados | Simulado: pedido de reconciliação não aumenta runs nem aprova gates; revalidado nesta rodada no cenário sintético. |
| AP-08 | RF-13/16 · UC-08 | Troca de perfil, refresh e reset | Simulado: leitor sem escrita; persistência indicada; cancelar reset preserva cenário; revalidado nesta rodada no cenário sintético. |
| AP-09 | RNF-01/02 · todos | Teclado, Escape, foco e celular | Navegação real no browser, 1440/390 px e capturas; revalidado nesta rodada no cenário sintético. |
| AP-10 | RNF-03/06 · todos | Abrir, navegar e inspecionar rede/conteúdo | Zero requisições externas automáticas, zero segredo e conteúdo sintético; revalidado nesta rodada no cenário sintético. |
| AP-11 | RF-17 · UC-01/06 | Execuções → rotina/observações | Novidade: tipo produtor/coletor, previsão ausente e atraso sem despacho ou agenda criada; revalidado nesta rodada no cenário sintético. |
| AP-12 | RF-18 · UC-01 | Imagem → vulnerabilidades/controles | Novidade: desconhecido distinto de zero, fontes/horários e ausência de SBOM/assinatura explícitas; revalidado nesta rodada no cenário sintético. |
| AP-13 | RF-19 · UC-05 | Operação → cobertura → ficha | Novidade: contagem consistente com consumidores e filtros, sem promover evidência antiga a consumo atual; revalidado nesta rodada no cenário sintético. |
| AP-14 | RF-04/17/18/20 · UC-01 | Operação → cada camada → tentativa própria | Verificado no cenário sintético: abrir certificação, derivação e aplicação; ver tipo/gatilho/repo, scans nas duas bases e controles contratuais da aplicação; entrada externa/nula não quebra detalhe. |
| AP-15 | RF-05/08/18/20 · UC-01/04 | Tentativa → decisão/evidência de cada camada | Verificado no cenário sintético: gate/sujeito/autoridade/etapa distintos; aprovação do pai não aprova o filho, modalidade da derivada não é inventada, aplicação sem gate identificado mantém resultado técnico. |
| AP-16 | RF-10/12/17/20 · UC-06 | Rotina produtora versus fonte coletora | Verificado no cenário sintético: coleta não cria run produtor/artefato/gate; schedule e gatilho desconhecidos permanecem explícitos; reauditoria não equivale a rebuild diário. |
| AP-17 | RF-06/07/08/13/14/20 · UC-02/03/04 | Pedido de cada tentativa elegível | Verificado no cenário sintético: camada/workflow/run/attempt/alvo/motivo iguais na confirmação e recibo; só operações com vínculo/destino do cenário são oferecidas. Cancelar ou negar não grava nem altera gate. |
| AP-18 | RF-03/09/19/20 · UC-03/05 | Pai atualizado → derivada → aplicação/ambiente | Verificado no cenário sintético: enumerar todos os filhos observados, inclusive bloqueados, preservando seus digests/pais consumidos; impacto lista observações, sem rebuild/redeploy automático ou consumo atual inferido de publicação. |
| AI-01 | RF-13; RNF-04/06 | API direta, evidência e revogação | Integração futura: testes positivos/negativos por recurso e identidade. Não implementado. |
| AI-02 | RF-06/11; RNF-05/07/08 | Despacho, eventos e recuperação | Integração futura: duplicata, timeout, restart, evento perdido e restauração. Não implementado. |
| AI-03 | RF-04/09/12/20; RNF-09/10 | Cadeia real, consumo e troca de cliente | Integração futura: tentativas/decisões das três camadas, fontes/runtime, contrato independente e medições acordadas. Não implementado. |

**Limites verificados:** todas as fixtures usam `linux/amd64`; a distinção entre múltiplas plataformas está especificada, mas não foi demonstrada. O histórico de execução demonstra seis artefatos associados a seis tentativas sintéticas nas três camadas: duas de certificação, três de derivação e uma de aplicação. AP-14–18 cobrem essa amostra; não comprovam cobertura da matrix corporativa. Workflows, horários e decisões ilustrados são dados demonstrativos, não inventário confirmado das automações reais. A atualização usa o vínculo/receita permitido para a camada e artefato, sem seleção livre de runtime ou rollout de consumidores. Os pedidos permanecem recibos locais e não avançam uma execução real. Perfis e persistência no navegador não implementam autenticação, RBAC ou idempotência distribuída. As observações de descoberta, suporte por linha e PR são exemplos adicionais, com ou sem vínculo a uma dessas tentativas. Os controles de SBOM, assinatura e hardening aparecem como desconhecidos quando não existe evidência sintética específica.

## 11. Trabalho do protótipo e integração futura

| ID | Entrega | Estado | Dependência | Aceite e evidência | Aplicação |
|---|---|---|---|---|---|
| P-01 | Especificar telas, regras, alternativas e contratos | Verificado localmente | — | RF-20, contrato por camada/decisão e AP-14–18 alinhados à demonstração e à referência única do processo; aceite do responsável pendente. | Ambas |
| P-02 | Construir UI local e fixtures coerentes | Aguardando revisão | P-01 | Identidade visual/navegação preservadas; seis tentativas nas três camadas, decisões contextualizadas e pedidos simulados. AP-01–18 verificados localmente; nova representação do ciclo aguarda aceite do responsável. | UI própria |
| P-03 | Reorganizar leitor, diagramas e navegação | Aguardando revisão | P-01 | Seis áreas, tarefas derivadas das fontes, busca com contexto, zoom e links do protótipo preservados. Disponível para revisão do responsável. | Ambas |
| P-04 | Validar leitor, rastreabilidade e experiência | Verificado localmente | P-02; P-03 | Regressão do leitor/protótipo e documentação regenerada; ciclo coberto por 40 verificações automatizadas e 43 independentes, sem achados abertos. Não é auditoria completa de acessibilidade ou segurança. | Ambas |
| P-05 | Entregar pacote local e registrar avaliação | Aguardando revisão | P-03; P-04 | Material neste repositório, com limites e evidências. Aceite da documentação pelo responsável ainda pendente; não é aprovação institucional da arquitetura. | Ambas |

As tarefas de integração **O0.1–O5.1 no estudo** são a fonte única do planejamento de produto integrado. Este documento não mantém cópia concorrente desse backlog. O0 fecha plataforma/autoridades e opção; O0.4 especifica a adoção da UI própria quando o portal não for adotado; O1 fecha contrato, identidade e leitura real; O2 prova pedido durável e primeira ação; O3 liga publicação/consumo; O4 prova operação, recuperação e troca de plataforma; O5 apresenta no Hub os resultados do piloto técnico já executado, após a integração de linhagem. Todas dependem das evidências de saída registradas no estudo.

O painel **Acompanhamento** é uma projeção de P-01–P-05 desta seção e das linhas O0–O5 do capítulo 5 do estudo. Deve exibir ID, entrega, estado, dependência, aceite e acesso à fonte, sem manter uma terceira lista editável. Estado de uma tarefa só muda na fonte correspondente. Não inventar responsáveis nominais ou datas; quando ausentes, indicar “a definir”. Contagens devem separar o trabalho documental/demonstrativo das tarefas de integração propostas: testes de UI não concluem O1–O5 e conclusão de P-02 não representa percentual de implementação do backend.

Antes da implementação afetada, responsáveis de plataforma/identidade devem definir a configuração de interface e hospedagem, versão do portal quando aplicável e confiança de sessão; responsáveis das fontes devem fornecer workflows, gates, artefatos e amostras; engenharia deve fechar schemas, permissões e correlação; operação deve pactuar retenção, frescor, capacidade e recuperação. Essas lacunas não impedem o protótipo local, mas impedem tratar a proposta como serviço pronto.

## 12. Base de referência e o que foi reaproveitado

O [estudo de arquitetura](openchoreo/index.html) mantém diagramas, alternativas, processo e planejamento da integração. O [plano local](openchoreo/research/prototype-plan.md) fixa o escopo desta demonstração. Os documentos DAST de produto, arquitetura, contratos e operação foram consultados como referência de engenharia: requisitos identificados, jornadas ponta a ponta, autoridades, pedido assíncrono, desconhecido explícito e aceite verificável.

A referência de apresentação indicada posteriormente pelo usuário, a página de acompanhamento do projeto externo CertFlow, é a documentação **CertFlow**, não o DAST. Seu padrão contribui com leitura por áreas, diagramas contextualizados, tarefas e aceites acessíveis; não transfere requisitos de certificados para o domínio de imagens.

Não foram importados scanners, agenda, permissões, stack, endpoints ou decisões específicas do DAST. Seus documentos não foram alterados. Este artefato preserva a aprovação visual e verificações locais anteriores, com correção da cobertura do ciclo verificada localmente e aguardando revisão do responsável; não registra aprovação institucional. O leitor HTML, a revisão e as provas atualizadas de navegação completam a entrega local, enquanto os aceites de integração continuam futuros.
