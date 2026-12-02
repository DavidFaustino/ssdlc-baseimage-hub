# Administrar imagens base pelo OpenChoreo

**Estudo de arquitetura · 18 de novembro de 2026 · decisão de desenho registrada; aprovação institucional pendente**

A direção escolhida pelo responsável para esta proposta é **manter o backend Base Image Hub separado e independente da plataforma, usando o plugin no portal Backstage do OpenChoreo como interface**. O serviço administra os workflows atuais do GitHub Actions por integrações próprias. O portal oferece a experiência de operação; o serviço relaciona imagens, execuções, decisões, evidências e consumidores. Certificação, composição, scans, assinatura, publicação e implantação continuam nas ferramentas responsáveis. A motivação é permitir a troca futura do portal sem reconstruir o domínio de imagens. A arquitetura ainda será apresentada para aprovação. Se o portal não for adotado, a alternativa de cliente é uma UI própria consumindo o mesmo serviço independente. O domínio no backend do portal é outra alternativa, aplicável somente se o portal for aceito e o serviço separado rejeitado. Nas configurações com portal (A/C), a implementação depende de confirmar a versão e a extensão suportadas na instalação de destino. Este estudo não implementa o plugin nem comprova integração corporativa. O HTML que apresenta este texto é documentação navegável. A [especificação da UI própria](../index.html) e o [protótipo local](../../prototype/index.html) exploram a alternativa de cliente com dados sintéticos, sem backend real; não são um MVP integrado.

**Validação da alternativa de interface:** [abrir protótipo navegável](../../prototype/index.html) · [requisitos, casos de uso e plano](../index.html). Dados sintéticos; nenhuma integração real é acionada.

## 1. O portal entra ao lado da cadeia

O processo de referência liga **imagem base certificada → imagem base derivada pela plataforma → imagem de aplicação**. A arquitetura compartilhada distingue a rotina diária de builds informada do fluxo-alvo de descoberta, promoção por linha e atualização de consumidores. O Hub permite consultar onde uma linha parou, qual decisão a moveu e em quais ambientes a aplicação já usa o novo pai. GitHub Actions executa os workflows. Os responsáveis pelos gates decidem, JFrog e ECR confirmam o conteúdo disponível e o runtime fornece a observação de uso. O plugin e a UI própria consultam as mesmas projeções e encaminham pedidos ao mesmo backend independente nas configurações A/B. [Processo de referência, decisões e evidências por transição](../processo/ARQUITETURA.md)

O OpenChoreo documenta um portal Backstage e integração com CI externo. Sua Workload API é um caminho para entregar a implantação de aplicações à plataforma; **administrar bases e acompanhar Actions não obriga adotar esse caminho nem migrar builds para o Workflow Plane**. A imagem base também não precisa ser transformada em workload executável só para aparecer no Hub. ([Arquitetura OpenChoreo](https://openchoreo.dev/docs/overview/architecture/), [CI externo](https://openchoreo.dev/docs/platform-engineer-guide/workflows/external-ci/))

| Configuração | Condição e fronteira | Benefício e custo |
|---|---|---|
| **A · Principal: plugin OpenChoreo + serviço independente** | Portal e serviço separados aceitos. UI e eventual ponte no portal; domínio, dados, eventos e worker no Hub. | Navegação integrada e ciclo próprio do domínio; exige operar e proteger o serviço. Direção para apresentação, sem aprovação institucional. |
| **B · Cliente alternativo: UI própria + mesmo serviço independente** | Portal não adotado, mas serviço independente permitido. A UI própria chama o mesmo contrato de domínio. | Preserva domínio e integrações; assume navegação, login, hospedagem, design, acessibilidade e manutenção da interface. Não exige proibir componentes open source. |
| **C · Alternativa de hospedagem: plugin + domínio no backend do portal** | Portal aceito e serviço independente rejeitado; decisão específica registrada. | Menos deploys iniciais; regras, persistência, eventos e processamento ligados ao ciclo do portal. Não resolve a rejeição do próprio portal. |

Link ou iframe para o HTML/SPA anterior serve apenas como referência temporária, com identidade, navegação e dados DEMO próprios. Não é uma quarta configuração operacional nem substitui os contratos destas três opções.

<!-- view:portal -->

A instalação documentada de plugins exige composição ou derivação do portal e construção da imagem. **Não é upload dinâmico de um HTML.** Antes de criar pacotes, registrar versão do OpenChoreo, Backstage, Node, frontend novo ou legado e processo de build existente. A documentação consultada tem caminhos e matriz de compatibilidade específicos; não aplicar exemplos de outra versão como se fossem universais. ([Módulos](https://openchoreo.dev/docs/platform-engineer-guide/modules/overview/), [Instalação em Backstage](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/installing-into-existing-backstage/), [Compatibilidade](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/compatibility-matrix/))

<!-- /view -->

### Decisão AD-OC-01 — independência do Hub

**Estado:** direção de desenho escolhida pelo responsável em 18/11/2026 para compor o estudo e a apresentação. **Não equivale a aprovação institucional, infraestrutura provisionada ou implementação concluída.**

- **Decisão principal:** manter regras, API, persistência, histórico, pedidos e integrações do Hub em um serviço independente do OpenChoreo. O portal é um cliente desse serviço e pode ter uma ponte backend fina para sessão e encaminhamento.
- **Motivo:** permitir substituir o portal ou acrescentar outros clientes sem reescrever a gestão das imagens e as integrações com os sistemas existentes.
- **Custo aceito na proposta:** operar, proteger, monitorar e versionar um serviço adicional e seu acesso; isso não obriga cluster, servidor de banco ou broker exclusivos.
- **Alternativa caso o portal seja aceito e a separação seja rejeitada:** implementar o domínio como plugin no backend Backstage da instalação, preservando regras, permissões e contratos. As mesmas responsabilidades continuam necessárias; muda onde são hospedadas.
- **Regra de escolha:** a revisão deve registrar qual opção será executada e o motivo. Não implementar backends alternativos em paralelo nem manter duas autoridades para os mesmos pedidos e dados. A rejeição da opção principal não ativa silenciosamente a alternativa.

As letras A/B/C abaixo identificam configurações de arquitetura; não correspondem aos experimentos A/B/C da POC anterior.

### Decisão AD-UI-02 — alternativa de cliente sem o portal

**Estado:** direção autorizada para especificação e prototipação local em 18/11/2026. **Não representa aprovação institucional, seleção definitiva de stack ou autorização para implantação corporativa.** OpenChoreo permanece a primeira linha (A).

- **Decisão:** elaborar a UI própria (B) como cliente alternativo do mesmo serviço Base Image Hub, caso o portal não seja adotado. As regras, pedidos, histórico e integrações continuam no backend independente.
- **Escopo da autorização atual:** documentação e protótipo navegável offline, com dados e ações simulados. Login demonstrativo e troca de perfil não validam autenticação nem autorização de produção.
- **O que “própria” significa:** responsabilidade pelo produto e sua interface; não proibição geral de open source. Frameworks, bibliotecas e licenças continuam sujeitos à avaliação da organização.
- **Separação de decisões:** A e B têm o mesmo modelo de hospedagem do domínio; C altera essa hospedagem e só existe se o portal for aceito. Se portal e serviço independente forem ambos rejeitados, nenhuma destas configurações está aprovada; registrar a restrição e revisar a proposta.
- **Regra de implementação:** selecionar uma configuração e um backend autoritativo. Dois clientes futuros só poderão compartilhar o mesmo domínio mediante necessidade e autorização explícitas; este plano não pede construir três produtos.

### O que aproveitar dos dois desenhos DAST

O DAST open source propõe Kubernetes/secureCodeBox como execução. O pacote corporativo de plugin propõe OpenChoreo/Backstage, serviço DAST separado e GitHub Actions. São desenhos distintos, e os documentos não comprovam backend já implementado. Para imagens, o segundo é a referência de fronteiras; o primeiro contribui com organização de tarefas e rastreabilidade. O reaproveitamento imediato é **de desenho e documentação**, não de um serviço pronto. Fontes locais consultadas: [leitor DAST](research/dast-references.md) e seus documentos correntes, identificados nas notas.

| Reaproveitar como padrão | Adaptar ao domínio de imagens | Não importar automaticamente |
|---|---|---|
| Pedido durável, auditoria, identidade, reconciliação e evidência acessível por permissão. | Famílias, artefatos OCI, plataforma, pai/filho, gates, publicação e consumo. | Scanners DAST, secureCodeBox, test packs, protocolo invasivo de execução e novas agendas. |
| UI por recurso e vista transversal autorizada; guia com capítulos, galeria e tarefas. | Base compartilhada por várias aplicações; ficha única e impacto por digest. | Os endpoints, banco, regras, perfis e decisões de stack do DAST como requisitos já aprovados para imagens. |

## 2. Uma experiência operacional com contexto

O protótipo atual tem quatro destinos operacionais e oito casos de uso documentados na especificação compartilhada, com dados demonstrativos e pedidos locais no navegador. A tabela abaixo relaciona apresentações históricas à experiência proposta; não define menus adicionais. O trabalho é transformar esses percursos em ações e observações verificáveis. **Migrar cada menu não é o critério de sucesso.** Um operador deve encontrar um bloqueio, entender imagem e tentativa afetadas, examinar a evidência e encaminhar a ação correta sem perder contexto. [Especificação atual do Hub](../ESPECIFICACAO.md)

| Apresentação histórica | Proposta operacional (cliente do portal ou próprio) | Finalidade e limite |
|---|---|---|
| Visão geral | Página inicial de “Imagens base”. | Execuções do período, bloqueios, pedidos e fontes desatualizadas; mesmos filtros e identidades usados no detalhe. |
| Imagens | Catálogo e **ficha única** com versões/digests. | Pai/filhos, plataforma, execuções, gates, evidências, publicação e consumidores. Não recriar Catálogo/Jornada duplicados. |
| Automações | Execuções e configurações de vínculos autorizados. | Separar workflow que produz imagem de coleta que apenas observa informação. Não apresentar proposta de coleta como job existente. |
| Adoção e cobertura | Impacto na ficha; visão transversal quando houver tarefa própria. | Distinguir referência declarada, pai usado no build e digest implantado. Cobertura desconhecida fica explícita. |
| Arquitetura | Contexto/documentação no cliente escolhido: plugin no OpenChoreo ou UI própria. | Explicar o processo compartilhado e este incremento; não ocupar o painel operacional com diagramas. |
| Roadmap | Evolução do produto e estudos, fora dos indicadores de operação. | Entregas, tarefas, dependências e aceite; commits e POCs não viram estado de produção. |

<!-- view:portal -->

Nas configurações A e C, na página já existente de uma aplicação no portal, uma aba ou card **Imagens base** mostra o pai consumido, atualização pendente e acesso à ficha comum. O vínculo usa identidade estável entre entidade do catálogo e aplicação/repositório; aplicações ainda não cadastradas permanecem visíveis no domínio com vínculo pendente. O catálogo OpenChoreo sincroniza recursos de plataforma para entidades Backstage; isso não fornece automaticamente um inventário OCI por digest. Usar entidade estável para família de base é uma opção a validar; tentativas e digests permanecem registros do domínio. ([Plugins e catálogo](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/overview/), [Modelo do catálogo Backstage](https://backstage.io/docs/features/software-catalog/descriptor-format/))

<!-- /view -->

### Jornadas e ações propostas

| Jornada | Ação na tela | Resultado verificável | Permissão proposta |
|---|---|---|---|
| J1 — Investigar bloqueio | Abrir execução → etapa → evidência. | Mesma tentativa e digest em todos os níveis; motivo e fonte identificados. | Ler imagem/execução/evidência no escopo. |
| J2 — Reexecutar | “Reexecutar” em uma tentativa elegível, com motivo e confirmação. | Pedido ligado ao run e à nova tentativa; não promete entrada corrigida. | Solicitar reexecução no workflow vinculado. |
| J3 — Solicitar atualização | Selecionar atualização/receita permitida e consumidores delimitados. | Pedido usa o contrato do workflow de atualização; novos artefatos e gates são acompanhados separadamente. | Solicitar atualização da família e alvos autorizados. |
| J4 — Encaminhar avaliação | Enviar artefato/evidência para o fluxo de avaliação existente. | Autoridade atual recebe o pedido; o Hub não registra aprovação por conta própria. | Solicitar avaliação, sem concessão implícita de aprovação. |
| J5 — Ver impacto | Abrir pai/filhos e consumidores de um digest. | Relações comprovadas, fonte e horário; ausência de observação não vira “não afetado”. | Ler relações e consumidores permitidos. |
| J6 — Reconciliar informação | “Atualizar dados” da fonte. | Reconsulta do estado, sem build/scan/publicação. | Reconciliar fonte; diferente de atualizar a imagem. |

A confirmação mostra alvo, operação, workflow permitido, entradas relevantes e impacto conhecido. Cancelar a confirmação não cria pedido. Cancelamento de um run, se incluído, exige capacidade e permissão próprias e só aparece como concluído quando confirmado pelo executor. Filtros, posição e contexto devem sobreviver ao retorno do detalhe.

## 3. As camadas têm autoridade definida

O domínio mantém **um backend modular independente da interface**, com regras, API e processamento; não exige um serviço por tela. API e worker podem compartilhar código e banco. PostgreSQL é uma proposta de persistência, não uma exigência da plataforma.

<!-- view:portal -->

No OpenChoreo, o plugin é React/TypeScript conforme a extensão Backstage. A ponte backend/BFF do portal pode ser mínima ou dispensável quando houver acesso seguro equivalente; não deve duplicar estado e regras.

<!-- /view -->

<!-- view:own -->

Na UI própria, o frontend integra navegação, login e sessão com o provedor escolhido e consome o contrato do mesmo serviço independente. O cliente não depende do SDK Backstage nem do backend do portal. As camadas específicas estão detalhadas na seção “UI própria com o mesmo domínio independente”.

<!-- /view -->

| Camada | Responsabilidade proposta | Fronteira | Aplicação |
|---|---|---|---|
| Frontend próprio | Navegação, consulta e pedidos no contrato do serviço; integração própria de login e sessão. | Sem credenciais de CI/registry no navegador nem autoridade de aprovação. | UI própria |
| Plugin frontend | Rotas internas, painel, ficha, execução, evidência, formulários e contexto da aplicação. | Não recebe credenciais GitHub/registry, não chama CI diretamente nem decide aprovação. | OpenChoreo |
| Backend do portal/BFF | Sessão autenticada, encaminhamento com principal verificável e adaptação de consulta quando necessária. | Não mantém segunda máquina de pedidos nem aceita identidade em header livre. | OpenChoreo |
| Serviço Base Image Hub | Consultas, autorização por recurso, pedidos, vínculos, projeções, auditoria e regras de consistência. | Não substitui scanner, registry, workflow ou gate. | Ambas |
| Worker e adaptadores | Actions, registry/proxy, relatórios e consumo; despacho permitido, ingestão e reconciliação. | Não cria outro executor ou agendador diário de builds. | Ambas |
| Persistência | Pedidos, inbox/outbox, tentativas, relações e referências de evidências. | Não copiar imagens, todo o banco de vulnerabilidades ou blobs sem necessidade de retenção. | Ambas |
| Sistemas existentes | Actions executa; ECR mantém artefatos; controles produzem evidências; gates decidem; runtime comprova implantação. | A fonte continua autoritativa pelo fato que produz. | Ambas |

<!-- view:portal -->

Na opção principal, a implantação contempla a imagem customizada do portal e o serviço/API com processamento e persistência em runtime autorizado, integrados a secrets, logs e métricas existentes. API e worker podem começar no mesmo deploy se os requisitos permitirem; separar o domínio do portal não obriga separar cada processo em um novo serviço. Uma única base de código pode produzir API e worker. Broker, Redis, Kafka ou novo storage são decisões condicionais, não consequência automática do diagrama. Se evidências expiram na origem antes da retenção necessária, definir arquivamento com integridade e acesso; caso contrário, conservar referências ao acervo atual.

<!-- /view -->

### O que muda se trocarmos de plataforma

O backend separado reduz o custo da troca, mas **não torna a migração apenas uma troca de frontend**. A independência precisa existir nos contratos e nas identidades, além da separação de deploy.

| Elemento | Tratamento na troca do OpenChoreo por outro portal |
|---|---|
| Telas, rotas e componentes do plugin | Adaptar ou substituir pela extensão nativa da plataforma escolhida; componentes visuais podem ou não ser reutilizáveis. |
| Ponte backend do portal e sessão | Adaptar ou retirar. Reconfigurar login, issuer/audience, delegação confiável e mapeamento de usuários/equipes, sem encaminhar credenciais por suposição. |
| Vínculos com o catálogo de aplicações | Remapear referências externas. IDs próprios do Hub para aplicações, famílias e artefatos permanecem; uma entidade Backstage não deve ser a única identidade do domínio. |
| Regras, API, pedidos, histórico, linhagem e evidências | Preservar no serviço do Hub, desde que a nova interface respeite seus contratos e não exija mudança de domínio. |
| Integrações Actions, registry, controles e consumo | Preservar quando as fontes e suas políticas permanecerem. Revalidar credenciais, callbacks, conectividade e escopos afetados pela troca. |
| Infraestrutura e operação do Hub | Podem permanecer no mesmo local. Mudar o portal não obriga migrar o banco; mudanças de hospedagem ou identidade são projetos adicionais, se necessárias. |

**Condições para essa portabilidade:** API de domínio versionada sem exigir formatos internos do Backstage; autorização efetiva no serviço; identidade própria e mapeamentos de catálogo substituíveis; integrações executadas fora da UI; dados, segredos e configuração do serviço com ciclo independente do portal. Manter o código de domínio livre de dependências obrigatórias do SDK Backstage. Protocolos e adaptadores de autenticação precisam ser substituíveis sem perder a autoria histórica dos pedidos.

**Prova a implementar:** um cliente de contrato autorizado, independente do portal, deve conseguir consultar a mesma imagem e acompanhar um pedido no ambiente de teste. Durante a indisponibilidade controlada do portal, o serviço deve continuar reconciliando tentativas e recebendo eventos. A prova deve também negar acessos indevidos; não é um bypass do login ou autorização. Ela demonstra separação do serviço, não garante migração sem trabalho para qualquer plataforma futura.

<!-- view:portal -->

### Configuração C preservada — domínio no backend do portal

Somente se o portal for aceito e o serviço independente for rejeitado, o plugin backend do Backstage pode conter os módulos de imagens, pedidos, autorização, persistência e integração. A UI chama esse plugin backend, que usa os workflows e fontes existentes. Avaliar o mecanismo de banco e de tarefas disponibilizado pela instalação; não presumir outro servidor de banco, nem ausência de persistência. Processamento durável e recuperação continuam sendo requisitos, mesmo hospedados no portal.

O benefício é reduzir deploys e componentes operacionais iniciais. O custo é acoplar disponibilidade, atualização e recursos de execução ao backend do portal. Numa troca de plataforma, além de interface, identidade e catálogo, será necessário **extrair ou portar os módulos, reconfigurar sua execução e migrar ou reanexar o armazenamento**, preservando pedidos, auditoria e tentativas em andamento. Separar o código de domínio dos adaptadores Backstage reduz esse esforço, mas não elimina o trabalho.

As regras de certificação e os gates continuam nos controles existentes nas três configurações. A alternativa não é uma versão sem controles; é outro local de hospedagem para as mesmas responsabilidades. Os contratos de domínio e as tarefas abaixo são comuns, salvo os critérios explicitamente condicionados à hospedagem. A revisão O0.3 registra uma única configuração e adapta seu empacotamento; não elimina requisitos nem cria dois backends de domínio.

| Fronteira | A e B: serviço independente | C: domínio no portal |
|---|---|---|
| API, autorização, pedidos e dados | Pertencem ao serviço, com release/configuração próprios. | Pertencem ao plugin backend, no ciclo de release do portal. |
| Sessão e identidade | A usa sessão/ponte do portal; B exige entrada própria de identidade. BFF fino opcional conforme contrato; serviço valida principal confiável e aplica a política do Hub. | Sessão do portal é validada pelo plugin backend, que aplica a mesma política do Hub. |
| Eventos e processamento | Endpoint e credenciais do Hub independem do portal; worker acessa dados duráveis. | Endpoint, processamento e tarefas dependem do backend do portal; recuperar eventos após sua volta. |
| Troca da plataforma | Substituir UI, ponte, confiança e mapeamentos; preservar domínio e dados sob contratos compatíveis. | Também portar domínio/jobs e migrar ou reanexar dados, preservando identidades e pedidos. |

Nos diagramas de sequência e estados, “Backend de domínio” designa o serviço independente em A/B ou o plugin backend em C; “cliente UI” designa o plugin ou a UI própria selecionados. Os diagramas de implantação e troca identificam sua opção no título; não são componentes a implantar simultaneamente.

<!-- /view -->

### Identidade não equivale a autorização

<!-- view:portal -->

O login do portal, a autorização de recursos OpenChoreo e a permissão de acionar um workflow são fronteiras distintas. O módulo específico de policy Backstage documentado pelo OpenChoreo delega permissões `openchoreo.*` e permite as demais por padrão. É necessário verificar qual policy e composição estão instaladas; esse comportamento não caracteriza automaticamente toda instalação. Portanto, **permissões próprias do Hub precisam de política explícita e verificação no backend de domínio**, inclusive em leituras de evidências. Não usar botão oculto como proteção. ([Policy OpenChoreo](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/permission-policy/), [Permissões de plugins Backstage](https://backstage.io/docs/permissions/plugin-authors/01-setup/))

<!-- /view -->

O backend de domínio verifica ator, emissor e audiência da credencial, validade, ação, equipe/escopo e recurso. Em A/B, essa verificação pertence ao serviço; em C, ao plugin backend. Na UI própria, o provedor corporativo, o fluxo de sessão e a confiança da API precisam de integração própria, sem dependência obrigatória do login do portal. A identidade histórica usa ID próprio e vínculo com emissor/subject externo, sem reutilizar automaticamente identidades após uma troca de plataforma. A credencial destinada ao serviço ou contexto assinado preserva quem pediu e quem executou; não se encaminha automaticamente o token do navegador. Uma GitHub App com instalação e permissões limitadas é a proposta server-to-server, sujeita à política corporativa. Repositório, workflow, ref e inputs vêm de vínculos validados no backend; não de um formulário de comandos livres. ([Autenticação de instalação GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation), [Router autenticado Backstage](https://backstage.io/docs/backend-system/core-services/http-router/))

## 4. Contratos separam pedido, execução e resultado

O Hub é a autoridade de seus pedidos, chaves idempotentes, vínculos configurados e auditoria; esses registros precisam de persistência e recuperação próprias. Runs, gates, publicação, evidências externas e consumo são projeções rastreáveis das fontes responsáveis, não decisões recriadas pelo Hub. Cada fato observado guarda sistema produtor, identidade externa, instante observado e situação de frescor. Fonte indisponível produz estado desconhecido ou desatualizado, não resultado vazio interpretado como sucesso. As relações mantêm digest e plataforma, distinguindo índice OCI e manifesto filho.

| Registro proposto | Identidade e conteúdo mínimo | Fonte ou autoridade |
|---|---|---|
| Família e artefato | Camada, responsável, registry/repositório, digest/plataforma, alias observado e receita. | Configuração autorizada, registry e build. |
| Linha e descoberta | Família, major/linha, suporte e homologação, origem/plataforma, data da verificação e próxima consulta, advisory/pacote/versão e vínculo com a imagem candidata. Distinguir espera por upstream de coleta com falha. | Responsável pelo suporte, boletim e registro oficial da imagem. |
| Promoção por linha | Digest de origem esperado e obtido no remoto JFrog, identidade de índice/manifesto, digest da imagem endurecida, aprovação e recibo ECR com tag imutável. A referência à última certificada acompanha a promoção confirmada daquela linha e plataforma. | JFrog, workflow/gate de certificação e ECR. O Hub projeta a decisão de promoção do processo. |
| Execução e tentativa | Repositório/workflow, camada, tipo de processo/gatilho, ref/commit, run ID/attempt, etapas e entradas/saídas por digest/plataforma. | Executor da camada; não presumir que toda tentativa pertence à derivada. |
| Decisão de gate | Identidade escopada pela fonte, camada/etapa, sujeito digest/plataforma, decisão, política/revisão, autoridade e evidência. | Controle existente; não herdar aprovação do pai nem inventar gate para um resultado do CI. |
| Publicação e consumo | Destino/digest publicado; pai usado no build; aplicação/ambiente/digest observado. | Registry, proveniência de build e runtime, respectivamente. |
| Atualização do consumidor | Pai direto e ponto da receita, repositório/ref, digest pretendido, ID/URL e estado do PR, commit incorporado, build/testes, digest filho, deploy e observação por ambiente. | Receita/proveniência, provedor Git, CI, registry, sistema de deploy e runtime para cada fato. |
| Pedido e evidência | Ator, operação, alvo, motivo, idempotência, estado; produtor, subject, URI/hash, retenção e acesso. | Hub registra o pedido; produtor sustenta o conteúdo da evidência. |

A [especificação de produto](../index.html) detalha `lifecycle_layer`, tipo/gatilho, etapa/autoridade, sujeito do gate e entradas/saídas. É um refinamento do contrato do Hub, não uma nova versão do [processo canônico](../processo/ARQUITETURA.md). O cenário deve demonstrar tentativas próprias de certificação, derivação e aplicação; scans das duas bases permanecem distintos dos controles contratuais da aplicação. A modalidade de aprovação da derivada continua a conciliar nas fontes. Coleta e reauditoria não são rebuild por inferência; publicar um pai não atualiza automaticamente filhos ou consumidores.

### API de domínio ilustrativa — não é API oficial OpenChoreo

| Operação proposta | Contrato e comportamento |
|---|---|
| `GET /v1/images` e `GET /v1/images/{id}` | Listagem/ficha com escopo, filtros, paginação e frescor. Versões e digests pertencem à mesma identidade de família. |
| `GET /v1/runs/{id}` e `GET /v1/images/{id}/lineage` | Tentativas, gates e vínculos com evidências; ausência de cobertura declarada. |
| `GET /v1/evidence/{id}` | Autoriza cada acesso; devolve metadados e download controlado. HTML de relatório não executa na origem da interface, seja portal ou UI própria. |
| `POST /v1/requests` | Ação tipada, alvo e vínculo permitido, motivo e chave idempotente; aceita duravelmente antes de responder. Mesma chave/conteúdo retorna o pedido; conteúdo diferente gera conflito. |
| `GET /v1/requests/{id}` | Estado interno, correlação externa e motivo de falha/incerteza; 202 do Hub não significa workflow iniciado. |
| Entrada de webhook | Autenticação da origem, deduplicação, persistência e processamento assíncrono; não expor essa entrada como ação livre de usuário. |

**A correlação depende da operação.** Nem todo pedido produz um run; os diagramas de sequência e estados de execução cobrem apenas as operações que acionam CI.

| Tipo de pedido | Correlação e resultado esperado | O que não se infere |
|---|---|---|
| Reexecução | Run conhecido e nova tentativa confirmada pela fonte | Correção de vulnerabilidade ou aprovação. |
| Atualização de imagem | Recibo do workflow permitido, run/tentativa quando criados e artefatos produzidos | Publicação, aprovação e rollout automáticos. |
| PR de atualização do consumidor | Reconciliar o PR para repositório/ref, ponto da receita e digest do pai direto aprovado e publicado. Exibir seu identificador e estado retornados pelo provedor Git. | Abertura e merge não confirmam build aprovado, implantação ou adoção. |
| Encaminhamento de avaliação | Recibo/protocolo da autoridade existente; run somente se esse fluxo o usar | Encaminhamento não decide o gate. |
| Reconciliação de dados | Fonte, operação de coleta e observação válida ou falha | Não exige run; não cria build, scan, publicação ou implantação. |

**Abertura idempotente de PR.** O backend relaciona pedidos para a mesma atualização com uma chave de operação estável composta pelo repositório consumidor, branch de destino, ponto da receita e digest do pai direto pretendido. Ao receber pedidos concorrentes ou perder a resposta do provedor Git, reserva uma única intenção durável e reconcilia a branch e o PR correspondentes antes de qualquer nova criação. Um PR aberto é reutilizado. Para um PR incorporado, confere a referência atual antes de registrar o resultado. Um PR recusado ou fechado conserva a decisão e exige nova ação autorizada para reabertura. Se a fonte estiver indisponível, assinala resultado indeterminado. A autorização da alteração no repositório e a decisão de merge seguem as regras do consumidor.

A visibilidade nativa de runs no portal não equivale aos pedidos e à governança de imagens propostos aqui. A GitHub App é proposta para o adaptador do Hub; não descreve o modo de autenticação já instalado no card nativo de Actions, cuja documentação distingue OAuth do usuário de tokens backend. ([Configuração do portal](https://openchoreo.dev/docs/platform-engineer-guide/backstage-configuration/))

O contrato final precisa de schema, erros, permissões, exemplos reais e versionamento antes de implementação. Os caminhos `/v1` são o contrato lógico do domínio; a publicação pode usar uma rota do serviço ou um prefixo do plugin backend, conforme a opção escolhida. O frontend usa um cliente configurável; não fixa o endereço físico nem tipos internos do Backstage. Pedido, auditoria mínima e intenção de envio devem ser gravados atomicamente; a chamada externa ocorre depois. Se já existe mecanismo corporativo equivalente, o adaptador pode usá-lo, evitando outra fila. Eventos repetidos ou fora de ordem não podem ligar resultado a outra tentativa ou ressuscitar uma tentativa terminal. Uma reexecução cria acompanhamento para a nova tentativa, preservando o histórico anterior; não reabre a tentativa concluída.

**O retorno de dispatch depende da versão da API de destino.** A documentação atual do GitHub apresenta resposta 200 com run ID; o anúncio da evolução preservava 204 no contrato anterior e opção de retorno dos detalhes. Confirmar API/GHES e testar o contrato. Usar o identificador retornado quando suportado; se houver 204, usar correlação explícita, nunca “o último run”. Timeout após envio entra em reconciliação porque a execução pode ter sido criada. Reenviar cegamente pode duplicá-la. Dispatch e reexecução têm contratos próprios: no rerun, correlacionar run e número da nova tentativa conforme a API validada, sem presumir o retorno do dispatch. Se a correlação continuar inconclusiva, manter o pedido em estado indeterminado, com diagnóstico e encaminhamento ao operador; não marcar sucesso nem reenviar automaticamente. A chave idempotente evita pedidos repetidos no Hub, mas não garante efeito externo exatamente uma vez. ([Workflow dispatch](https://docs.github.com/en/rest/actions/workflows?apiVersion=2026-03-10), [Evolução do contrato](https://github.blog/changelog/2026-02-19-workflow-dispatch-api-now-returns-run-ids/))

O receptor valida assinatura/segredo do webhook e grava atomicamente delivery ID e conteúdo necessário na inbox antes de confirmar o recebimento; só depois processa. Falha na persistência não pode produzir confirmação de recebimento durável. Em A/B, esse endpoint é publicado pelo serviço do Hub, sem depender do BFF ou da disponibilidade da interface. Em C, pertence ao plugin backend do portal. A reconciliação periódica consulta a fonte para recuperar eventos perdidos e lidar com rate limit; ela sincroniza dados, não substitui a agenda dos builds. GitHub não reenvia automaticamente entregas falhas. ([Boas práticas de webhooks](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks), [Reentrega](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks))

### Operação e falhas fazem parte da fundação

API/worker precisam de logs correlacionados por pedido, run, tentativa e digest; métricas de idade da fonte, atraso de reconciliação, pedidos pendentes e erros externos; health/readiness; credenciais rotacionáveis; backup e restauração testados. Definir responsáveis, retenção e objetivos de recuperação na instalação. Nas três configurações, indisponibilidade do Hub ou da interface não interrompe builds já iniciados no Actions. Em A/B, retirar a interface não deve parar a ingestão e a reconciliação do serviço; credenciais de máquina, endpoint de eventos e processamento não dependem da sessão do usuário. Em C, indisponibilidade do backend do portal suspende essas funções: a retomada exige reconciliação e reentrega controlada, com lacunas explicitadas quando a fonte não permite recuperação. Não se promete continuidade durante essa interrupção. Reinício retoma intenções pendentes e reconcilia envios incertos antes de qualquer repetição. Nas configurações com OpenChoreo (A/C), o upgrade do portal exige build e testes de compatibilidade do plugin. Na UI própria (B), testar build, release/rollback, sessão e compatibilidade do cliente com a API. Nas duas formas de interface, o contrato versionado com o serviço permite implantação e rollback coordenados.

## 5. Um piloto de integração antes de ampliar

O primeiro recorte deve usar **uma família de base já existente, uma derivada, uma aplicação consumidora e ao menos uma tentativa por camada (certificação, derivação e aplicação), incluindo sucesso e bloqueio**. Primeiro fechar consulta real; depois uma ação permitida. Isso comprova o valor do cliente escolhido e do domínio sem depender de construir uma base Distroless nova. O piloto Distroless continua separado: ele prova receitas, correções e propagação até Quarkus/Angular; o piloto de integração do Hub prova administração, autorização e retorno da execução. ([Especificação Distroless](../piloto-distroless/ESPECIFICACAO.md), [Plano técnico Distroless](../piloto-distroless/PLANO.md))

A tabela abaixo é a fonte do planejamento de integração deste estudo; a especificação ligada na seção 7 detalha requisitos e tarefas de produto com rastreabilidade para estes IDs; o diagrama de fases resume essas dependências, sem substituí-las. Os IDs são referências estáveis, não uma ordenação numérica de execução: O1.1 define o contrato antes da hospedagem O1.4, e O4.3 precede a entrega O4.2. **Todas as tarefas de implementação estão propostas e não executadas.** A data do estudo não é prazo de entrega. Segurança, persistência e recuperação entram antes da primeira ação; a fase operacional amplia e prova esses controles.

| ID | Tarefa / entrega | Estado | Dependência | Aceite verificável | Aplicação |
|---|---|---|---|---|---|
| O0.1 | Fixar versão do portal, extensão, build e ambiente de teste (A/C). | Proposta condicional | O0.3; plataforma de destino | Plugin mínimo compilado e carregado na versão escolhida, sem alterar CI. Não bloqueia B. | OpenChoreo |
| O0.2 | Mapear jornadas, fontes, escopos, amostras e vínculos de workflow. | Proposta | Processo e donos | Para uma linha, identificar fonte oficial e autoridade de suporte, revisão da receita, JFrog, gate, ECR, repositório consumidor e observação do ambiente. Cada lacuna tem dono ou fonte a confirmar. | Ambas |
| O0.3 | Apresentar AD-OC-01/AD-UI-02; selecionar configuração, responsáveis e custo. | Proposta | Este estudo; revisão de arquitetura | Registrar A, B ou C, aceitação do portal e do serviço; C apenas com portal aceito. Sem implementação paralela ou aprovação inferida do protótipo. | Ambas |
| O0.4 | Definir identidade, hospedagem, navegação e manutenção da UI própria (B). | Proposta condicional | O0.3; responsáveis de identidade e operação | Provedor/fluxo de login, sessão, callback, entrada API, design/acessibilidade, build/release e custo de manutenção definidos. Não bloqueia A/C. | UI própria |
| O1.1 | Criar contrato API/dados e autorização por recurso. | Proposta | O0.2; O0.3 | Schemas/exemplos, IDs próprios e testes negativos; contratos não dependem de tipos internos do portal. | Ambas |
| O1.4 | Preparar hospedagem do domínio, persistência e confiança da identidade. | Proposta | O0.3; O1.1; O0.1 em C; O0.4 em B | A/B: release, dados/secrets e endpoint de eventos independentes da interface. C: plugin backend e tarefas duráveis. Nas três: credencial válida/expirada/forjada, audiência errada e escopo indevido testados; responsáveis e recuperação definidos. | Ambas |
| O1.2 | Implementar ingestão de leitura e projeção de imagem/run/evidência. | Proposta | O1.4; O1.1 | Demonstrar descoberta de major, espera por imagem corrigida e falha de consulta distintas. Ligar tentativas das três camadas por digest/plataforma e identificar a fonte, etapa, autoridade, sujeito e frescor de cada decisão. Reprovação ou falha de publicação preserva a última certificada da linha. | Ambas |
| O1.3 | Montar Operação, Imagens, Execuções e Pedidos no cliente escolhido. | Proposta | O1.4; O1.2; O0.1 em A/C; O0.4 em B | Painel, ficha e evidência mostram mesma tentativa; keyboard/mobile e deep links funcionam. | Ambas |
| O2.1 | Implementar pedido durável, auditoria, outbox e correlação. | Proposta | O1.4; O1.1; vínculo autorizado O0.2 | Pedido/auditoria/outbox atômicos; inbox durável; concorrência, queda após persistência e após envio testadas antes de habilitar a ação; timeout reconciliado ou explicitamente indeterminado, sem reenvio cego; negar acesso não aciona CI. | Ambas |
| O2.2 | Fechar uma ação permitida e seu acompanhamento no cliente escolhido. | Proposta | O1.3; O2.1 | Pedido, aceite externo, tentativa e resultado distinguíveis; reexecução não promete atualização. | Ambas |
| O3.1 | Integrar linhagem, promoção por linha, PR de atualização e adoção por ambiente. | Proposta | O1.2; O2.1; artefatos e fontes Git/runtime | Para a aplicação que usa derivada, comprovar aprovação e publicação do pai direto antes do PR. Repetição concorrente e perda da resposta do provedor convergem ao mesmo PR ou a incerteza explícita. Rastrear merge, build/testes, digest filho e deploy por ambiente. Exibir adoção somente com digest observado ligado ao build. | Ambas |
| O3.2 | Vincular consumo à aplicação, com navegação adequada ao cliente. | Proposta | O1.3; O3.1; fonte de identidade da aplicação | A/C: card na entidade do catálogo. B: contexto e links da aplicação na ficha; catálogo externo é integração opcional. Mesmos IDs/escopos, sem lista duplicada ou dependência obrigatória de Backstage. | Ambas |
| O4.1 | Provar falhas, recuperação, rotação, backup e upgrade. | Proposta | O2.2; O3.1; O3.2 | Duplicatas, evento perdido, rate limit, restart e restauração preservam pedidos e vínculos; interrupção da interface e do backend respeita o comportamento de A/B/C; B inclui deploy/rollback da UI e sessão. | Ambas |
| O4.3 | Verificar independência do portal e preparar estratégia de troca. | Proposta | O0.3; O2.2; O3.1; O3.2 | Em A/B, cliente autorizado consulta/acompanha pedidos e serviço processa eventos com interface indisponível; registrar remapeamento de identidade/catálogo, sessão e hospedagem. Em C, documentar extração/migração necessária e seu acoplamento, sem afirmar independência de deploy. | Ambas |
| O4.2 | Entregar runbook de instalação/operação e decisão de ampliação. | Proposta | O4.1; O4.3 | Outra pessoa instala e diagnostica; recuperação, limites e responsabilidades, incluindo troca de portal, explícitos. | Ambas |
| O5.1 | Apresentar no Hub os resultados do piloto Distroless já executado. | Proposta | O3.1; resultados documentados do piloto | Antes/depois e Quarkus/Angular comprovados por camada; resultados parciais continuam parciais. | Ambas |

### Rastreabilidade do aceite

| Compromisso | Tarefas que o entregam | Verificação |
|---|---|---|
| Uma configuração A/B/C, sem duplicar autoridades | O0.3; O1.4 | Decisão registrada e implantação correspondente ao diagrama escolhido. |
| Domínio e identidade independentes de tipos do portal | O1.1; O1.4; O4.3 | Cliente autorizado externo ao portal; troca de mapeamentos sem perder autoria, IDs e pedidos. Em C, validar contrato e registrar dependências de hospedagem. |
| Pedido durável sem duplicação silenciosa | O2.1; O2.2; O4.1 | Concorrência, falha após envio, evento fora de ordem e reinício; incerteza não vira novo envio automático. |
| Continuidade compatível com a opção escolhida | O1.4; O4.1; O4.3 | A/B: eventos/processamento continuam sem interface. C: parada, recuperação e lacunas verificadas. |
| Troca de plataforma com dados preservados | O4.3; O4.2 | Inventário de UI, identidade, catálogo, endpoints e dados; plano de corte/retorno com um único despachante ativo. |

O MVP útil termina quando um operador identifica um bloqueio real, inspeciona sua evidência, solicita uma ação permitida, acompanha o CI e distingue publicação de consumo. O conjunto mínimo de testes deve incluir: acesso negado, digest/plataforma divergentes, fonte vencida, sucesso de build com gate não aprovado, webhook duplicado/perdido, resposta de dispatch perdida, retomada após reinício e publicação sem consumidor confirmado. Testes de contrato, integração controlada e navegação do cliente escolhido sustentam a entrega; fixtures ou testes deste leitor HTML não substituem esses resultados.

## 6. Decisões para fechar e fontes

AD-OC-01 registra a direção escolhida pelo responsável: backend independente e OpenChoreo como interface. A apresentação deve buscar aprovação institucional dessa opção; B oferece UI própria se o portal não for adotado; C preserva o domínio no backend do portal somente se o portal for aceito e o serviço separado rejeitado. Não há aprovação institucional registrada neste estudo. Antes de implementar, faltam **a configuração escolhida, o mecanismo de identidade, o contrato permitido com GitHub e amostras dos workflows/artefatos de imagem**. A/C também exigem versão/extensão efetiva do portal; B exige login, hospedagem e manutenção próprios da interface. Também devem ser definidos ownership do serviço, persistência/retenção, acesso aos consumidores e a primeira ação habilitada. Essas são decisões de instalação e contrato, não uma solicitação para redesenhar o processo já documentado.

O ganho esperado é uma porta de administração coerente com a plataforma, reutilizando a cadeia de produção. O custo é desenvolver e operar o domínio que o portal não entrega pronto: identidade de artefatos, relações, pedidos seguros, conciliação e evidência. Compartilhar padrões com DAST reduz decisões repetidas, mas não elimina essa implementação nem justifica fundir os dois domínios.

| Evidência | O que foi examinado | O que não foi comprovado |
|---|---|---|
| OpenChoreo/Backstage/GitHub oficiais | Extensão, catálogo, CI externo, permissão, dispatch e webhooks; links ao longo do estudo. | Compatibilidade na instalação corporativa e qualquer chamada real de escrita. |
| Base Image Hub publicado | Arquitetura compartilhada, especificação UI e piloto Distroless; snapshot e manifesto da coleta preservados nas notas. | Dados corporativos, backend do Hub ou execução completa Distroless. |
| Dois leitores DAST fornecidos | Documentos correntes e padrão visual/organização, incluindo distinção open source/corporativo. | Plugin DAST instalado ou backend implementado. |
| Este estudo | Comparação, arquitetura proposta, jornadas, contratos e tarefas. | Aprovação de infraestrutura, implementação, certificação ou operação do produto. |

Os materiais locais de pesquisa estão no [índice das notas de OpenChoreo](research/openchoreo.md), [comparação DAST](research/dast-references.md) e [análise do processo de imagens](research/baseimage-process.md). O leitor HTML e esta fonte representam o mesmo estudo; a galeria acrescenta vistas visuais das propostas, sem alterar a UI do produto.

## 7. UI própria com o mesmo domínio independente

A configuração B mantém o serviço de A e acrescenta um cliente com ciclo de entrega próprio. A organização passa a manter a experiência inteira: navegação, páginas, estados vazios e erros, design, acessibilidade, autenticação integrada, hospedagem, dependências e atualização da interface. Uma UI própria pode usar bibliotecas open source aprovadas; a decisão não significa reimplementar componentes básicos nem abandonar o ecossistema aberto.

### Camadas da configuração B

| Camada | Responsabilidade e decisão pendente |
|---|---|
| Frontend próprio | Operação, Imagens, Execuções e Pedidos; ficha comum com consumo/evidências, retorno com filtros e ações confirmadas. Escolher stack/build apenas na implementação; o protótipo HTML/CSS/JS não fixa a stack final. |
| Autenticação e sessão | Integrar provedor corporativo aprovado; definir login/logout, sessão, expiração, emissor/audiência e mapeamento durável de pessoas/equipes. Perfil selecionado no protótipo é simulação. |
| Entrada da API | Publicação HTTPS e roteamento do frontend/API; decidir BFF de sessão ou acesso autenticado direto conforme contratos. Definir origens, cookies e proteção CSRF quando aplicável; nunca confiar em identidade enviada em header livre. |
| API e domínio | Mesmo contrato lógico de A: consultas autorizadas, permissões por recurso, pedidos duráveis, auditoria, vínculo de workflows, idempotência e correlação. Não depender de tipos/entidades internas Backstage. |
| Persistência | Mesmo estado autoritativo do Hub: IDs próprios, pedidos, tentativas, projeções, inbox/outbox e referências de evidência. Uma troca de cliente não pede copiar o banco para outro domínio. |
| Worker e eventos | Processamento fora da UI, receptor autenticado independente da sessão, despacho, coleta e reconciliação. API/worker podem compartilhar deploy; essa decisão requer dimensionamento e recuperação. |
| CI, registry e consumo | Adaptadores do mesmo backend para Actions, registries/controles e runtime. Sem chamadas privilegiadas pelo navegador. Fonte ausente continua desconhecida. |
| Operação | Donos de frontend, API/worker e dados; DNS/TLS, secrets, métricas/logs, releases, backup/restauração e resposta a incidentes. Calcular também custo de design, acessibilidade, login e suporte da UI. |

### Portabilidade e aceite do cliente alternativo

Trocar A por B preserva domínio, histórico e adaptadores **quando o contrato, as fontes e suas políticas permanecerem compatíveis**. É necessário adaptar a confiança de identidade, sessão, roteamento, referências de catálogo, implantação e suporte. Trocar C por B exige ainda extrair/portar os módulos de domínio, receptor e tarefas, migrar ou reanexar dados e planejar corte/retorno com um único despachante ativo. Portanto, não se afirma que “só o frontend muda” em todos os casos.

O1.1 define contratos comuns e O0.3 escolhe a configuração; O0.1 só condiciona extensões do portal e O0.4 só condiciona a UI própria. O1.4 implementa a hospedagem escolhida; O3.2 adapta o contexto da aplicação sem obrigar catálogo Backstage em B. O4.3 testa continuidade, autoria e recuperação conforme a opção. O protótipo adianta a validação de navegação, sem concluir essas tarefas de integração.

**Artefatos para revisão:** [documentação e requisitos da UI própria](../index.html) · [protótipo local navegável](../../prototype/index.html). O protótipo demonstra pedidos e cenários sintéticos; não dispara CI, não produz gates, não publica imagens nem implanta aplicações. A revisão da experiência pode autorizar refinamentos locais; liberar produção continua exigindo os contratos, controles e aceite operacional deste estudo.
