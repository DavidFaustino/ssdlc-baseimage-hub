# Base Image Hub no processo e no portal

> Nota de pesquisa preservada como fonte. A decisão corrente, as alternativas e o plano de implementação estão no [estudo consolidado](../ESTUDO.md), AD-OC-01. Recomendações preliminares e fases abaixo não constituem um segundo plano aprovado.

Pesquisa em 18/11/2026; não altera repositório, UI, CI ou vault. Os seis arquivos correntes foram obtidos pela API do GitHub na branch documental e preservados em `baseimage-snapshot/`; o manifesto registra o hash Git de cada arquivo. O checkout temporário antigo estava vazio e não foi usado como prova atual. A documentação de processo é relato consolidado, não auditoria de workflows corporativos. Capacidades de extensão nativas do OpenChoreo devem ser confirmadas pela pesquisa oficial paralela; abaixo, arquitetura e fases são propostas para decisão.

## 1. O que existe e onde o OpenChoreo entra no processo?

### Takeaway

O OpenChoreo deve hospedar a experiência de gestão e seus pontos de acesso, enquanto o domínio Base Image Hub relaciona fatos e encaminha ações aos sistemas atuais. Ele não é uma quarta etapa de certificação inserida entre as três camadas de imagem nem substitui o GitHub Actions.

### Cited Findings

- O processo compartilhado distingue imagem base certificada, imagem base derivada pela plataforma e imagem de aplicação. A primeira transforma origem autorizada com hardening/controles; a segunda compõe capacidades da stack; a terceira incorpora aplicação/dependências. Cada build pode produzir digest próprio. A agenda diária e os controles permanecem nas ferramentas existentes. [Arquitetura, §§1–4](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/processo/ARQUITETURA.md).
- O relato atual informa assinatura, SBOM, SLSA e aprovação da base derivada. As fontes antigas ainda tratam parte disso como futuro. O texto conserva o conflito, não comprova falta de gate. Origem autorizada/último digest e passagem raw ao ECR ainda não foram confirmados nos arquivos corporativos. [Arquitetura, §5](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/processo/ARQUITETURA.md).
- O Hub atual possui seis entradas: Visão geral, Imagens, Automações, Adoção e cobertura, Arquitetura e Roadmap. A UI tem três execuções fictícias e oito perfis, pedidos apenas em localStorage, sem backend, autorização ou disparo real. As mesmas execuções e imagens são reutilizadas nos percursos. [Especificação da UI, §§1–4](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md); [HTML, linhas 47, 223–291 no snapshot](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/index.html).
- A UI já explicita invariantes úteis: build não é gate; pai aprovado não aprova filho; publicação não comprova consumo; pedido não muda o resultado. Falha de build pode significar gate ainda não avaliado. [Especificação da UI, §3](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md).
- O piloto Distroless adiciona uma trilha ao processo atual, usa Quarkus e Angular existentes, compõe bases por contrato real de runtime e comprova correções por camada até aplicações efêmeras. É especificação a implementar, com backend do Hub fora do recorte. [Piloto, §§1–6](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/piloto-distroless/ESPECIFICACAO.md).
- O plano Distroless P0–P6 cobre contratos, receitas, derivados, hooks no CI, apps efêmeras, correções SO/runtime/dependência e consolidação. Não fornece plugin OpenChoreo, integração de portal ou serviço de domínio pronto. [Plano P0–P6](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/piloto-distroless/PLANO.md).

### Inferences

**Encaixe arquitetural proposto:** a cadeia de produção continua origem → base certificada → base derivada → aplicação. Em paralelo, eventos/artefatos dos workflows e observações dos registries/consumidores entram no serviço Base Image Hub; a UI no OpenChoreo consulta esse serviço. Ações autorizadas retornam aos workflows existentes. Assim, o portal pode atender já as bases convencionais, enquanto a trilha Distroless amadurece sem bloquear a integração do Hub.

**Duas entregas independentes:** (a) piloto técnico Distroless comprova construção, correção e propagação; (b) piloto de integração OpenChoreo comprova observação, identidade, autorização, solicitação e retorno de uma execução atual. Não exigir Distroless para validar o portal; não dizer que um plugin funcional prova mitigação Distroless. Os dois se encontram quando os artefatos daquele piloto alimentam o contrato do Hub.

**Ponto sensível de produto:** reexecutar uma tentativa e solicitar atualização não são sinônimos. Reexecução pode repetir refs/receita; atualização exige entrada ou receita corrigida, build, gates e consumo comprovado. Um botão genérico “corrigir” seria enganoso. “Atualizar fonte” também deve distinguir reconciliar informação do registro de solicitar mudança do artefato.

### Gaps

Ainda faltam amostras de workflows/Dockerfiles/artefatos e contratos corporativos para confirmar campos, evento de gate, hooks de atualização, armazenamento, consumidores e autorização. Essas lacunas constam da [preparação](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/piloto-distroless/EXECUCAO.md). Não são evidência de ausência de capacidade. A versão/configuração OpenChoreo implantada e seu catálogo precisam ser conhecidos antes de congelar APIs e registro de plugin.

## 2. Como seria o produto, seus dados e todas as camadas?

### Takeaway

Recomenda-se uma extensão de interface no portal, com ponte backend fina e serviço de domínio Base Image Hub separado, consumindo os workflows atuais. A integração precisa transformar a prévia DEMO em percursos auditáveis, não embutir o HTML existente como se fosse um produto conectado.

### Cited Findings

- Os quatro objetivos já aprovados são acompanhar operação, relacionar imagem/execução/versão/digest/gate/publicação/consumo, encaminhar avaliação/atualização/reexecução e investigar bloqueio/evidência. [UI, §1](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md).
- A especificação da interface exige campos hoje ausentes para solicitante autenticado, destino, autorização, idempotência, aceite externo e resultado; também pede tentativa imutável, frescor, fonte, política/revisão e evidência por digest. [UI, §§3 e 5](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md).
- O catálogo e jornada já foram unificados na ficha Imagens. Adoção pretende uma visão transversal, mas ainda não tem consumidores reais; Automações inclui capacidades propostas de inventário/coleta, não jobs comprovados. Roadmap guarda registros de trabalho e propostas, não operação real. [UI, §2](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md).

### Inferences

**Alternativas para decisão, não capacidades automaticamente nativas:**

| Opção | Consequência | Parecer |
|---|---|---|
| Plugin frontend + ponte backend no portal + serviço de domínio externo | Reutiliza navegação/identidade do portal, permite regras e integração com release/ciclo próprios; exige contrato de identidade entre serviços e operação do serviço. | Recomendada para produto enterprise e convivência DAST/Base Image, condicionada ao mecanismo de extensão suportado na versão instalada. |
| Plugin frontend + backend de domínio dentro do processo Backstage | Menos deploys iniciais, porém estado/worker/regra de domínio e release ficam acoplados ao portal. | Alternativa pequena se autonomia operacional não for requisito. Não manter duas implementações das mesmas regras. |
| iframe/link para o HTML ou outro SPA | Pode demonstrar acesso, mas mantém aplicação separada, roteamento, identidade e UX próprios; dados DEMO continuam DEMO. | Não atende a intenção de uma UI integrada como produto; somente referência transitória, se necessária. |

**Camadas propostas e autoridade:**

| Camada | Papel | Não deve fazer |
|---|---|---|
| Plugin frontend OpenChoreo/Backstage | Rotas internas, painel operacional, lista/ficha de imagem, execução, evidência, ações; contexto de time/componente e deep link. | Guardar token GitHub/registry; decretar aprovação; disparar diretamente CI com credencial de usuário no navegador. |
| Ponte backend do portal/BFF | Receber contexto autenticado, encaminhar chamadas autorizadas e token server-side, adaptar contrato de UI quando necessário. | Virar segunda base de estado ou duplicar máquina de pedidos/regra de gate. Pode ser mínimo quando serviço já atende contrato seguro. |
| Serviço Base Image Hub | API de consulta/pedidos; autorização por recurso/equipe/ação; identidade e relações; rastreabilidade; reconciliação; auditoria; idempotência e projeções. | Substituir o CI, gerar outro SBOM por padrão, promover ECR ou aprovar artefatos fora do gate existente. |
| Adaptadores e worker | Obter runs/jobs/artefatos GitHub, observar ECR/JFrog conforme permissão, normalizar outputs atuais, reconciliar lacunas, encaminhar ações permitidas. | Tratar chegada de webhook como prova suficiente do domínio; executar build/scan próprio paralelo. |
| Dados | PostgreSQL como proposta para pedidos, vínculos, projeções, inbox/outbox e auditoria; referências a evidências existentes. Worker pode compartilhar codebase/banco e ser processo separado; fila/broker novo não obrigatório. | Copiar registry ou banco inteiro de vulnerabilidade. Armazenamento de blob novo somente quando origem/retention não preservar evidência necessária. |
| Execução | GitHub Actions e runners já autorizados; workflows atuais de base, derivada e aplicação, preservando agenda e gates. | Migrar implicitamente para WorkflowPlane/Argo ou supor que Kubernetes do portal exige migrar todas as aplicações. |
| Operação transversal | Secrets server-side, gestão de configuração, health/frescor/reconciliação, backups/restauração, retenção, logs e métricas com IDs de correlação. | Confundir indisponibilidade da UI com autorização para interromper CI ou ocultar falhas como resultado vazio. |

Banco/worker/stack são decisões propostas para estudo, não dependências impostas pelo OpenChoreo. Se o DAST tiver componentes operacionais aproveitáveis, reusar bibliotecas/convenções de identidade, auditoria e adaptadores; não misturar datasets ou estados de DAST e base image num modelo artificial de “scan genérico”. Separar namespaces/permissões e manter ownership.

**Objetos mínimos do domínio, com vínculos e estados distintos:**

- ImageFamily: camada, responsável, origem permitida, aliases/variantes; Artifact: registry/repository/digest/platform, index/child quando aplicável; RecipeRevision e SourceRevision para explicar conteúdo.
- WorkflowBinding: repositório/workflow/ref e ações/inputs allowlisted. Run identifica execução externa; Attempt distingue reruns; Stage/JobResult indica build/scan etc.
- GateDecision: resultado/autorizador/política/revisão/evidência/subject digest; não derivar de `run.conclusion=success` sem contrato explícito.
- Publication: destino/digest/alias/tempo comprovados. ConsumptionEdge: pai consumido no build filho; DeploymentObservation: aplicação/ambiente/digest observado/tempo. Declaração no Dockerfile, build e deployment são evidências diferentes.
- ActionRequest: alvo, ação, motivo, principal, escopo, chave de idempotência, estado, sistema/execução externa. EvidenceRef preserva produtor, subject, revisão/hash/ref, tempo de produção e coleta, acesso/retention e condição ausente/vencida.

**Máquina de pedido proposta:** solicitado → autorizado/rejeitado → envio pendente → aceito com correlação externa → em execução → concluído/falhou/cancelado. Timeout com resultado de envio incerto entra em reconciliação, não em retry cego. Rejeição de autorização não cria efeito externo. Events duplicados/fora de ordem não podem ressuscitar tentativa terminada nem anexar um output ao digest errado. Registrar webhook recebido, estado reconciliado e instante observado separadamente. GitHub dispatch pode retornar run ID em versões atuais: usar o resultado e confirmar capacidade da instalação; não presumir universalmente HTTP204 nem polling como único caminho. No rerun, preservar run externo e número de tentativa quando a API assim representar.

**Navegação proposta com uma função por lugar:**

| Local | Conteúdo/ação | Reuso e mudança |
|---|---|---|
| Entrada global “Imagens base” no portal | Painel de operação do conjunto: execuções do período, bloqueios, pendências, fonte vencida, pedidos em andamento; catálogo/famílias e lista de execuções como abas/rotas. | Reusa UC01/02/04/05/07. Indicadores calculados sobre fontes reais e mesmos filtros; nada de arquitetura ocupando dashboard. |
| Ficha única da imagem/versão | Digest/plataforma, pai/filhos, tentativas, gates, evidências, publicações, impacto e consumidores; ações compatíveis. | Reusa UC02–06; acrescenta histórico real e deeplinks. Catálogo e Jornada não voltam a ser menus duplicados. |
| Página de Component já existente no portal | Aba/card “Imagens base”: digest realmente consumido, atualização/pendência e link para ficha; ação de rebuild só no escopo permitido. | Contexto da aplicação, não clone de outra lista. Não criar Component por digest ou misturar aplicação com família de base. |
| Impacto/adoção global | Comparar bases e consumidores quando houver cobertura suficiente; desconhecidos e frescor explícitos. | Pode começar como filtro/visão de Imagens. Só ganha aba própria se responder tarefa transversal distinta. |
| Arquitetura e evolução | Documentação do processo e backlog executivo rastreável; detalhe técnico/tarefas de estudos. | Reusar como conteúdo de contexto; não como estados de produção. POC/Distroless ligados a marcos, nunca fila operacional fictícia. |

A relação entre um Component do OpenChoreo e uma aplicação consumidora deve ser um mapeamento explícito por identidade estável, sem presumir que todos os repositórios já estejam onboardados. A POC de integração pode operar inicialmente pelo serviço do Hub e sua UI no portal, sem registrar Workloads ou migrar o deploy das aplicações para o OpenChoreo.

### Gaps

Não há evidência de identidade real de equipes/componentes, catálogo implantado, versão OpenChoreo ou API contratada. O estudo deve apresentar schema/API como proposta e exigir aceite do contrato com amostras; não chamar o modelo acima de API oficial do OpenChoreo. Sem instrumento de consumo confiável, mostrar desconhecido e sua origem, não percentual de cobertura fabricado. A leitura do HTML foi estrutural; não se repetiu teste de cliques nesta pesquisa.

## 3. Que piloto e tarefas demonstram valor sem refazer o CI?

### Takeaway

A primeira prova deve seguir uma execução real já existente até sua imagem e evidências dentro do portal; a segunda deve fechar uma solicitação autorizada e reconciliada. O roadmap de integração é separado do plano Distroless e só se cruza com ele pelos contratos compartilhados.

### Cited Findings

- A UI atual documenta nove casos de uso, mas seus resultados são demonstrativos; o contrato futuro pede testes de fonte vencida, identidade divergente, permissão negada, envio aceito/rejeitado, resposta perdida e retomada. [UI, §§4–6](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/hub/ESPECIFICACAO.md).
- O piloto técnico tem pré-condições de amostras reais e execução efêmera, e sua conclusão exige correção verificada e aplicações operando com a nova cadeia. [Guia de execução](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/piloto-distroless/EXECUCAO.md); [Plano P4–P6](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/docs/base-image-hub-milestone-20261110/docs/piloto-distroless/PLANO.md).

### Inferences

Todas as fases seguintes são **propostas, não executadas**. Não atribuir datas ou prazos sem capacidade/dependências conhecidas.

| Fase | Trabalho concreto / entregável | Dependência | Aceite verificável |
|---|---|---|---|
| O0 — Contrato e limites | Fixar versão console/plugin; mapear personas/escopos; selecionar uma família atual, duas execuções (sucesso/bloqueio), artefatos e um consumidor; decidir eventos/leitura e ação permitida. Documento de decisão + matriz UC→rota→API→fonte→permissão→teste. | Acesso a contratos e responsáveis; fonte atual do processo. | Cada campo de tela aponta para fonte ou ausência explícita; nenhuma função pressupõe migração de CI. |
| O1 — Portal somente leitura | Plugin com rotas internas/deep links e contexto; serviço projeta imagem/run/attempt/gate/evidências. Fixtures saneadas primeiro, depois uma fonte real autorizada. | O0 e extensão comprovada na versão-alvo. | Mesmo digest/attempt em visão geral, ficha e evidência; desconhecido em lacuna; não há segredo/browser; acesso fora do escopo negado. Fixture não conta como integração real. |
| O2 — Solicitação fechada | Uma ação permitida contra workflow existente, motivo/confirmar/cancelar, autorização server-side, request-id, idempotência, correlação resposta/evento e acompanhamento. | O1; GitHub App/token e hook autorizados; receita da ação definida. | Duplicar clique não duplica efeito; resposta perdida é reconciliada; negar permissão não dispara CI; pedido registrado não equivale a run executado ou imagem aprovada. |
| O3 — Cadeia e impacto | Capturar pai/filho de certificada, derivada, aplicação; publicação e observação de consumo; aba no Component quando mapeado. | O1; outputs de build e fonte de deploy disponíveis. | Caso publicado sem consumidor continua sem uso confirmado; pai afetado lista apenas consumidores provados e desconhecidos; UI não infere produção por publicação ECR. |
| O4 — Resiliência e operação | Webhooks assinados, inbox/outbox, reconciliação, retries limitados, rate-limit/backpressure, credenciais rotacionáveis, logs/métricas, backup/restauração e permissões negativas. | O2/O3 e ambiente operacional. | Falha de webhook e reinício não perdem pedido/estado; duplicata/out-of-order não corrompe vínculos; fonte expirada é visível; restore e degradação testados. |
| O5 — Distroless como consumidor do contrato | Receber evidências do piloto P1–P6 conforme executado; apresentar antes/depois SO/runtime/dependência, cadeia reconstruída e testes Quarkus/Angular. | Piloto Distroless efetivamente executado + O3. | Exibe resultados reais por camada sem converter sucesso do portal em sucesso de correção; piloto parcial permanece parcial. |

**Critério de MVP útil:** operador entra no portal, identifica execução bloqueada, vê a imagem/digest e a razão com evidência, solicita uma ação permitida, acompanha aceite/resultado no CI e vê publicação/consumo como fatos separados. Isso resolve a tarefa inteira; migrar todos os menus do HTML não é critério de MVP.

**Organização documental proposta:** manter `docs/processo/ARQUITETURA.md` como referência única; estudo OpenChoreo em tema próprio dentro de Hub (apenas incremento), ligando casos de uso, contratos, decisões e tarefas; piloto Distroless permanece no tema próprio. Um leitor HTML pode apresentar capítulos e galeria de diagramas como os exemplos DAST, mas o estudo não atualiza automaticamente a UI do produto nem substitui fontes. Um mapa de rastreabilidade e uma lista de tarefas com estado/dependência/aceite bastam inicialmente; evitar multiplicar arquivos por endpoint ou copiar a arquitetura de processo em cada tema.

### Gaps

Integração OpenChoreo não implementada nem testada; nenhuma ação GitHub/ECR/corporativa foi executada. Não há estimativa de prazo defendível sem versão do portal, ambiente e contratos. As fases podem paralelizar contrato UI/API e leitura de fontes, mas ação de escrita depende do escopo e autoridade estabelecidos; operação não deve ser deixada apenas para o fim quando impacta a fundação.
