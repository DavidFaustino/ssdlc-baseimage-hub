# Extensão OpenChoreo e operação do Base Image Hub

> Nota de pesquisa preservada como fonte. A decisão corrente, as alternativas e o plano de implementação estão no [estudo consolidado](../ESTUDO.md), AD-OC-01. Recomendações preliminares e fases abaixo não constituem um segundo plano aprovado.

Pesquisa documental em 18/11/2026. Nenhum cluster instalado, nenhuma API corporativa exercitada, nenhum workflow acionado. Capacidades oficiais abaixo não equivalem à homologação na instalação do usuário. A versão de destino ainda precisa ser identificada. Notas para síntese; arquitetura do produto é proposta, não decisão aprovada.

## 1. Qual extensão existe e como hospedar a UI?

### Takeaway

O encaixe tecnicamente sustentado é um plugin React/TypeScript no portal Backstage usado pelo OpenChoreo. Isso permite substituir a UI independente, mas não elimina o backend de domínio de imagens. O HTML atual é referência de experiência/requisitos, não um plugin instalável.

### Cited Findings

- OpenChoreo descreve uma experience plane com portal Backstage, CLI, APIs e MCP. Control/data planes executam recursos de plataforma; workflow e observability planes são separáveis. Isso distingue a interface do executor. [Arquitetura oficial](https://openchoreo.dev/docs/overview/architecture/).
- Módulos da plataforma integram pontos dos planes e são empacotados em Helm. Módulos Backstage são plugins compilados no portal: o caminho documentado para adicionar é derivar o portal, adicionar plugin e construir imagem própria. Não é instalação independente/dinâmica de um HTML. [Modules](https://openchoreo.dev/docs/platform-engineer-guide/modules/overview/).
- É possível instalar os pacotes OpenChoreo num Backstage próprio. O core fornece sync de catálogo e vistas; pacotes de CI, observabilidade e workflows são opcionais. A distribuição externa não leva automaticamente toda a configuração de integrações CI da distribuição in-tree. [Overview dos plugins](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/overview/).
- Os caminhos suportados são NFS (features em createApp) e frontend legado, com montagem explícita. A compatibilidade consultada indica Backstage 1.51.0, Node22/24, Yarn4.13.x e pacotes OpenChoreo1.3.x; exports /alpha atendem NFS e default legado. Isso deve ser pinado e testado em conjunto, não misturado com a versão instalada sem inspeção. [Instalação](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/installing-into-existing-backstage/), [matriz](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/compatibility-matrix/).
- O site consultado aponta v1.3.3 como release estável e v1.4.0-m.2 como pré-release. A release v1.3.3 referencia commit5336791 e publicação em29out na página consultada. Não foi verificado o ano do timestamp nem a versão da empresa. [Release](https://github.com/openchoreo/openchoreo/releases/tag/v1.3.3).
- O código main consultado tem App.tsx delegando a createPortalApp e backend index.ts adicionando portalBackendFeatures; portanto snippets de README antigos que editam diretamente createApp podem não corresponder ao checkout efetivo. Main é mutável e não foi tratado como release instalada. [App atual](https://github.com/openchoreo/backstage-plugins/blob/main/packages/app/src/App.tsx), [backend atual](https://github.com/openchoreo/backstage-plugins/blob/main/packages/backend/src/index.ts).
- Backstage define frontend plugins e extensions; um plugin pode conter páginas e contribuições às entidades. [Autoria frontend](https://backstage.io/docs/frontend-system/building-plugins/index/).

### Inferences

- Recomendação: manter um fork mínimo ou composição de portal mantida pela plataforma e adicionar pacote base-image-hub. Reusar o shell/navegação/design system do portal; reaproveitar do HTML jornadas, textos e contratos — não colar iframe como produto final nem reaproveitar seu estado DEMO como backend.
- Duas opções reais: (A) plugin frontend + backend plugin com todo o domínio, menor quantidade inicial de deploys porém acoplado ao ciclo do portal; (B) plugin frontend + backend fino/BFF e serviço de domínio separado, evolução e workers independentes. Para ações assíncronas, reconciliação e potencial reuso com DAST, B é a direção recomendada, sem obrigar microserviços por camada.
- API e worker do Hub podem compartilhar um deploy próprio. Na opção independente de AD-OC-01, esse deploy permanece separado do backend/BFF do portal; hospedar o domínio junto ao portal corresponde à alternativa, não à opção principal. Não instalar Kafka/Redis/novo scheduler como consequência automática de um diagrama.

### Gaps

- Versão/commit do portal e do control plane corporativo, frontend NFS versus legado, customizações existentes e processo de build de imagem do portal não fornecidos.
- Não validada nenhuma compatibilidade binária, compilação ou renderização de plugin novo nesta pesquisa.

## 2. Como preservar GitHub Actions e modelar imagens sem trocar o processo?

### Takeaway

OpenChoreo admite CI externo. O Hub pode observar e solicitar os workflows atuais sem migrá-los ao Workflow Plane. O endpoint Workload nativo atende implantação de aplicações; usar o portal como UI do Hub não exige converter cada imagem base em workload executável.

### Cited Findings

- A integração External CI mantém o build na ferramenta existente e permite chamar a Workload API quando se deseja entregar a implantação ao OpenChoreo. O próprio guia separa esse caminho da visibilidade de builds no portal. [External CI](https://openchoreo.dev/docs/platform-engineer-guide/workflows/external-ci/).
- O guia atual de configuração do portal diz que o card GitHub Actions usa OAuth App por usuário; o token backend é outra credencial para catálogo/scaffolder/TechDocs. Há discrepância com o README main que ainda resume token de integração para Actions. Deve prevalecer contrato validado da release-alvo, não copiar uma configuração sem teste. [Configuração Backstage](https://openchoreo.dev/docs/platform-engineer-guide/backstage-configuration/), [README do código](https://github.com/openchoreo/backstage-plugins).
- O sync OpenChoreo mapeia Namespace→Domain, Project→System, Component→Component. [Plugins core](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/overview/).
- Backstage possui entidade Resource e relações/annotations extensíveis. Isso não significa que o domínio de artefatos OCI por digest venha pronto no OpenChoreo. [Formato do catálogo](https://backstage.io/docs/features/software-catalog/descriptor-format/).

### Inferences

- O catálogo do portal deve referenciar aplicações/equipes/sistemas; o serviço de imagens guarda a relação imagem/repositório/tag/digest/plataforma/receita/execução/gate/publicação/consumo. Não criar uma entidade gigante por cada run nem usar Component como substituto do registro OCI.
- Um recurso estável para uma família de base pode ser modelado como Resource ou entidade customizada, mas a escolha precisa spike de catálogo e autoridade de sync. Digests/versões/tentativas permanecem registros de domínio. Não importar dados em conflito com entidades geradas pelo provider do OpenChoreo.
- UI recomendada: uma entrada Imagens base; visão operacional geral; lista/detalhe de imagem com camadas, versões, linhagem, evidências e consumidores; execuções como subvisão vinculada. Card/tab no Component consumidor pode abrir a imagem correspondente. Arquitetura/roadmap são contexto, não duplicação de operação.
- O fluxo físico permanece registry permitido/JFrog→Actions certificação→ECR→Actions plataforma→ECR/catálogo→Actions apps→runtime existente. O novo Hub lê evidências e encaminha pedidos autorizados lateralmente. Não se torna registry, scanner, autoridade de assinatura ou novo aprovador.
- Fonte autoritativa por fato: Actions para run/job/attempt; registry para artefato/digest; decisão existente para aprovação; storage/report para evidência; sistema de runtime para digest realmente implantado. O banco do Hub é projeção com origem, instante observado, versão e freshness, não declaração automática de verdade operacional.

### Gaps

- Sem workflow YAML, schemas de relatórios, allowlist, credenciais, runners, ECR e inventário de consumo corporativos, não se pode fixar adapters/endpoints de produção ou afirmar que tudo já está integrado.
- Não foi encontrada capacidade nativa que realize toda a governança de bases, gates das três camadas, lineage e impacto por aplicação exigidos pelo usuário. Isso é lacuna desta pesquisa, não prova de inexistência universal.

## 3. Quais backend, segurança e operação o plugin exige?

### Takeaway

O domínio exige API, autorização própria e processamento assíncrono confiável. Login do portal, permissões OpenChoreo e permissão de acionar GitHub são três fronteiras distintas. A proposta mínima preserva CI e gate existentes, com leitura primeiro e ações controladas depois.

### Cited Findings

- Backstage backend permite routers de plugin em /api/<pluginId>, com autenticação exigida por padrão e credenciais de usuário ou serviço. Autenticar não resolve autorização por recurso. [Http router](https://backstage.io/docs/backend-system/core-services/http-router/).
- A policy OpenChoreo documentada delega openchoreo.* à autorização da plataforma e retorna ALLOW para demais permissões; só uma policy top-level fica ativa. Logo permissões baseimage.* não são protegidas automaticamente pela policy oficial. [Permission policy](https://openchoreo.dev/docs/platform-engineer-guide/backstage-plugins/permission-policy/).
- OpenChoreo autentica via OIDC e oferece RBAC/ABAC de recursos de plataforma; autorização pode ser desabilitada em desenvolvimento. [Authorization configuration](https://openchoreo.dev/docs/platform-engineer-guide/authorization/).
- Backstage documenta checks de permissões nos plugins frontend/backend, inclusive regras por recurso. [Tutorial de permissions](https://backstage.io/docs/permissions/plugin-authors/01-setup/).
- GitHub App installation token permite acesso server-to-server limitado à instalação/permissões, atribuindo a chamada à App. Auditoria do Hub precisa conservar o usuário que originou o pedido. [Installation auth](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation).
- workflow_dispatch requer workflow configurado e Actions:write. A documentação API2026-03-10 apresenta HTTP200 com workflow_run_id/run_url/html_url. O anúncio de19/02/2026 descreve return_run_details opcional com200 e compatibilidade204 sem parâmetro. Fixar versão da API/GHES e testar resposta suportada; não afirmar204 universal. [API workflows](https://docs.github.com/en/rest/actions/workflows?apiVersion=2026-03-10), [changelog](https://github.blog/changelog/2026-02-19-workflow-dispatch-api-now-returns-run-ids/).
- Webhooks precisam de validação de segredo/HTTPS, resposta rápida e deduplicação por X-GitHub-Delivery; redelivery preserva o delivery ID. GitHub não redelivera automaticamente falhas. [Boas práticas](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks), [redelivery](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks).

### Inferences

- Componentes propostos: frontend plugin React/TS; BFF autenticado no Backstage; API de domínio; worker/adapters Actions+registry+reports+consumo; banco relacional para projeção/pedidos/auditoria/outbox; acesso a acervo de evidências existente; secrets e observabilidade operacionais. API/worker podem compartilhar codebase e armazenamento mantendo tarefas e falhas isoladas.
- Autorização em toda API de domínio: ator/grupo, imagem/equipe/repositório, operação e escopo. UI esconder botão não basta. BFF não deve encaminhar token OIDC arbitrariamente ao serviço: definir audience e principal verificável via token destinado ao serviço ou contexto assinado entre serviços, preservando ator e executor. GitHub App/service credentials apenas no backend, preferencialmente instalação restrita aos repos/workflows permitidos.
- Pedido controlado: validar repo/workflow/ref/inputs no backend→persistir requestId e idempotencyKey→outbox/worker→dispatch→capturar runId quando suportado→webhook/poll→reconciliação→projeção. Timeout após dispatch vira resultado de envio incerto e reconciliação, não resend cego. Reexecução guarda run_id+run_attempt; sucesso do envio não equivale a job executado, gate aprovado ou imagem publicada.
- Estado deve separar pedido/execução/avaliação/publicação/consumo; preservar desconhecido/desatualizado e motivo. Gate de segurança continua na origem competente; Hub pode encaminhar avaliação, não fabricar aprovação.
- Aceites de operação: evento duplicado/out-of-order, webhook perdido, worker reiniciado, API externa indisponível/rate-limited, token expirado, usuário sem permissão, publicação sem consumo, CI verde com gate reprovado, OCI index≠manifesto da plataforma, stale data, timeout de dispatch e rastreio de tentativas.
- Instalação: imagem customizada do portal; serviço/worker em runtime autorizado; banco/evidências/secret store com backup/restauração; logs correlacionados requestId/runId/digest, métricas de lag/idade/erros. Não há necessidade de instalar Workflow Plane só para pedir execuções existentes no Actions.

### Gaps

- Não homologados SSO/audience/RBAC corporativo nem políticas de dados e rede; pin de dependências e teste de webhook/API alvo são tarefas do piloto.
- Não comprovada integração pronta entre plugin DAST proposto e Base Image Hub. Reusar padrões/bibliotecas de contrato é diferente de fundir domínios, bancos ou filas sem análise.
