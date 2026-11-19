# Processo de imagens base — arquitetura de referência

**Referência compartilhada do processo de imagens, revisada em 18/11/2026.** As seções 1 a 3 descrevem a cadeia informada pelo responsável e os vínculos que permitem verificá-la. A seção 4 confronta a rotina informada com o fluxo-alvo de descoberta, certificação e adoção. Os workflows corporativos originais e suas execuções ainda precisam ser examinados para determinar quais transições já estão automatizadas.

## 1. Finalidade e três camadas

O processo transforma uma imagem de origem autorizada em bases corporativas e, depois, em imagens das aplicações. Cada transformação conserva identidade, procedência, controles e a decisão competente para publicar o resultado.

| Camada e implementação informada | Responsabilidade | Entrada | Saída |
|---|---|---|---|
| **Imagem base certificada** — `Certified IMG Base` / `certifiedimgbase/INGEST`. | Equipe responsável pela base: hardening, políticas e controles de segurança. | Origem autorizada, referência da imagem, tag/digest e plataforma, pelo percurso corporativo de aquisição. | Imagem transformada e avaliada, com digest próprio, decisão e publicação no ECR. |
| **Imagem base derivada pela plataforma** — `ARCH IMG Base` / `archimgbase`. | Plataforma: compor capacidades e compatibilidade para os times consumidores. | Base certificada do ECR, resolvida no `FROM`, mais receita e componentes da plataforma. | Outra imagem, com digest próprio, scans/controles, decisão e publicação no ECR/catálogo conforme o fluxo informado. |
| **Imagem de aplicação** — múltiplos repositórios consumidores. | Time da aplicação e responsáveis pelo seu CI/implantação. | Base derivada no `FROM`, código, dependências e configuração de build da aplicação. | Imagem da aplicação ligada a commit/release/digest, controles do CI e publicação/implantação pelo caminho pertinente. |

Uma base certificada não é a mesma imagem que sua derivada. A derivada também não é a imagem de aplicação. Os nomes dos repositórios identificam implementações dessas responsabilidades; não são novos serviços.

## 2. Percurso informado e pontos de decisão

```mermaid
flowchart TB
  O["Origem autorizada: registry, imagem, tag e digest"] --> J["Aquisição pelo percurso corporativo / JFrog"]
  J --> C["Certified IMG Base: build, hardening e políticas"]
  C --> S1["Scans e controles da primeira camada"]
  S1 --> G1{"Gate / aprovação competente"}
  G1 -->|"reprovada"| F1["Registrar causa; não promover pela decisão reprovada"]
  G1 -->|"aprovada"| E1["ECR: base certificada por digest"]
  E1 --> A["ARCH IMG Base: FROM da base; composição e build"]
  A --> S2["Scans e controles da derivada"]
  S2 --> G2{"Decisão da derivada: modalidade a conciliar"}
  G2 -->|"reprovada"| F2["Registrar motivo e encaminhar tratamento"]
  G2 -->|"aprovada"| E2["ECR / catálogo: derivada por digest"]
  E2 --> APP["Aplicação: FROM da derivada, código e build"]
  APP --> AC["Controles do CI da aplicação conforme seu contrato"]
  AC --> AR["Imagem da aplicação: release, commit e digest"]
  AR --> D["Publicação e implantação no caminho do consumidor"]
```

A rotina diária do GitHub Actions com matrix nas duas bases já está registrada. Não se pressupõe que digest igual autorize cancelar essa rotina. O tratamento de falhas e os thresholds devem vir dos workflows/políticas competentes; esta referência não define outro aprovador ou gate.

O responsável descreveu uma passagem de imagem bruta/`raw` pelo ECR antes do hardening. Sua posição exata e referências ainda não foram verificadas em workflow original, por isso o desenho não a transforma em etapa universal confirmada. O acesso à origem ocorre pelo percurso permitido; JFrog atua como proxy e pode servir conteúdo em cache.

O diagrama não impõe EKS ou outro runtime único. Há caminhos distintos de aplicação e processamento; a cadeia de imagem e o mecanismo de implantação precisam corresponder ao consumidor real. Não se presume que qualquer caminho serverless ou EC2 utilize exatamente o mesmo contrato de Dockerfile.

## 3. Contratos e evidências entre camadas

| Fronteira | Fatos que precisam ser identificáveis | Evidência/decisão a preservar |
|---|---|---|
| Origem → base certificada. | Origem autorizada; tag e digest resolvido; plataforma; conteúdo efetivamente obtido; receita/commit e tentativa. | Identidade recebida pelo proxy, resultado dos controles, digest final, decisão e publicação. Campos concretos do manifesto corporativo ainda não foram inspecionados. |
| Base certificada → derivada. | Digest/plataforma do pai realmente usado no `FROM`; componentes/receita da plataforma; execução. | Digest filho, vínculo com o pai, scans/testes pertinentes, decisão autorizativa e publicação no ECR/catálogo. |
| Derivada → aplicação. | Digest/plataforma da derivada efetivamente usada; commit/release e dependências da aplicação; tentativa de build. | Digest da aplicação, resultados do CI e referências aos artefatos de segurança. Publicação não comprova implantação. |
| Aplicação → ambiente. | Digest publicado e digest efetivamente executado; aplicação, ambiente/runtime e tentativa de implantação quando disponível. | Resultado da implantação/observação. Sem evidência de uso, consumo ou implantação permanece não confirmado. |

Estes são vínculos semânticos para descrever o processo, não um novo schema, API ou banco implantado. O responsável informou SBOM, assinaturas e attestations SLSA existentes. Seu tipo, origem, verificação e vínculo a cada artefato devem ser lidos nos sistemas que os produzem; a mera presença de um arquivo não comprova seu alvo ou validade.

### Identidade por digest

- Tag e alias, como `latest-stable`, são referências; registrar a qual digest/plataforma resolveram naquela tentativa.
- Um índice OCI multi-plataforma e seu manifesto filho são objetos diferentes. A evidência de conteúdo deve corresponder à plataforma avaliada.
- Os digests de origem, certificada, derivada e aplicação podem diferir após transformações. A relação correta é **pai consumido → receita/execução → filho produzido**, não igualdade de todos os hashes.
- Aprovação do pai não aprova o filho. A correção de um pacote na origem também não comprova o conteúdo final após composição ou dependências acrescentadas.
- Atualizar uma tag da base não altera uma aplicação já construída. É necessário reconstruí-la para incorporar o novo pai e verificar sua implantação separadamente.

## 4. Descoberta, certificação e adoção por linha

**Rotina informada.** Os registros descrevem rebuild diário das duas bases em matrix e consumo da derivada no próximo CI da aplicação. Uma reauditoria aprovada dispensa rebuild segundo a DEC-003. Risco crítico ou alto aplicável exige tratamento, com correção, rebuild e redeploy pelo processo competente. A cobertura do mapa de consumidores, a automação de PRs e a observação de cada ambiente ainda precisam de evidência corporativa.

**Fluxo-alvo.** A descoberta diária acompanha o que a origem oficial autorizada publicou e o que mudou para cada linha suportada. Essa entrada orienta o trabalho de homologação ou correção. A rotina diária de builds segue o contrato dos workflows existentes.

<!-- ciclo-por-linha -->
```mermaid
flowchart TB
  D["Descoberta diária nas fontes oficiais autorizadas"] --> Q{"Consulta concluída com evidência?"}
  Q -->|"Falha ou cobertura insuficiente"| I["Disponibilidade indeterminada. Preservar última observação e reconsultar"]
  I --> D
  Q -->|"Sim"| T{"Qual mudança foi identificada?"}
  T -->|"Sem novidade"| M["Registrar consulta e manter linha e pendências existentes"]
  M --> D
  T -->|"Nova major"| H["Encaminhar à homologação e à decisão de suporte"]
  H -->|"Suporte aceito"| N["Cadastrar nova linha e selecionar imagem oficial homologada"]
  H -->|"Pendente ou recusada"| R["Registrar decisão e preservar linhas em uso"]
  T -->|"Correção em linha suportada"| V{"Há imagem oficial da linha e plataforma com a correção?"}
  V -->|"Ainda não ou evidência insuficiente"| W["Registrar pendência e reconsultar a origem no próximo ciclo"]
  W --> D
  V -->|"Sim"| J["Obter pelo repositório remoto JFrog e conferir digest e plataforma"]
  N --> J
  J -->|"Conferência falhou"| X["Registrar bloqueio, tratar causa e validar em nova tentativa"]
  J -->|"Conferência passou"| B["Aplicar hardening, gerar a imagem e executar scans e controles"]
  B --> G{"Decisão do fluxo de certificação com evidências"}
  G -->|"Reprovada"| X
  G -->|"Aprovada"| E["Publicar no ECR com tag imutável e digest próprio"]
  E --> P["Após confirmar a publicação, atualizar a última certificada da linha"]
  P --> A["Identificar o pai usado e atualizar a receita da derivada que o consome"]
  A --> C{"Build da derivada, scans, testes e decisão próprios"}
  C -->|"Reprovada"| X
  C -->|"Aprovada"| U["Publicar e confirmar a derivada no ECR por digest"]
  U --> PR["Abrir ou localizar PR no repositório da aplicação para seu pai real"]
  PR --> REV{"PR incorporado na revisão alvo?"}
  REV -->|"Aberto ou fechado sem merge"| HOLD["Registrar situação do PR e builds de validação disponíveis"]
  REV -->|"Sim"| CI["Verificar build da revisão, pai consumido, testes e digest produzido"]
  CI --> DEP{"Digest desse build observado no ambiente?"}
  DEP -->|"Sim"| OBS["Registrar adoção nesse ambiente com horário e frescor da observação"]
  DEP -->|"Diferente, ausente ou desatualizado"| UNK["Mostrar versão observada e limite da evidência de adoção atual"]
```

### Decisões e evidências do fluxo-alvo

| Transição | Condição de avanço e registro |
|---|---|
| Descoberta → homologação ou acompanhamento | Identificar família, linha, origem oficial, plataforma, versão e instante da consulta. Para uma nova major, o responsável registra a decisão de suporte, compatibilidade avaliada e receita autorizada. A entrada em suporte habilita certificar a linha. A migração das aplicações que usam uma major anterior exige decisão própria. |
| Vulnerabilidade → imagem oficial corrigida | Correlacionar o advisory ou boletim aplicável, o pacote e a versão corrigida com o conteúdo da imagem publicada para a linha/plataforma. Anúncio de fix em pacote ou mudança de digest isolada são sinais para investigar. Enquanto faltar uma imagem com essa evidência, registrar a pendência, a origem consultada e a próxima verificação. Seguir mitigação ou exceção conforme a política aplicável. Uma falha de consulta deixa a disponibilidade indeterminada. |
| Origem → aquisição corporativa | Resolver a imagem pelo repositório remoto do JFrog, registrar referência esperada e efetivamente obtida, conferir digest e plataforma contra a origem autorizada. Em imagem multiplataforma, comparar índice e manifesto da plataforma nos respectivos níveis. Divergência ou cache defasado bloqueia a entrada e requer nova conferência. |
| Aquisição → base certificada | Registrar receita/commit e tentativa de hardening, scan da imagem produzida, políticas e evidências referentes ao digest final. Relacionar a correção ao pacote presente no resultado. O workflow e o responsável pelo gate registram decisão e causa. Em reprovação ou falha, tratar a causa e abrir nova tentativa quando houver nova entrada ou receita adequada. |
| Aprovação → última certificada por linha | Após aprovação, publicar no ECR com tag imutável e digest final. Confirmar a publicação antes de atualizar a referência lógica da última certificada daquela família, linha e plataforma. Registrar a publicação precedente e a nova. Usar a ordem de promoção autorizada da linha para reconciliar eventos e tentativas fora de ordem. Falha de publicação, reprovação e versões de outra linha preservam a referência vigente. |
| Base → derivada → PR da aplicação | Resolver o pai direto a partir da receita e da proveniência do build, incluindo o estágio do Dockerfile quando pertinente. Quando o pai da aplicação for uma derivada, atualizar primeiro essa derivada, obter sua decisão e confirmar a publicação de seu digest. O PR da aplicação propõe esse digest no ponto em que o pai é configurado. Se houver evidência de consumo direto de uma certificada, aplicar o mesmo critério ao pai comprovado. Vínculo desconhecido fica pendente de identificação. |
| PR → adoção por ambiente | Registrar repositório, referência de destino, ponto da receita, digest proposto e estado do PR. Reconciliar PR existente para o mesmo consumidor e alvo antes de abrir outro. Distinguir PR aberto, fechado ou incorporado, build e testes da aplicação, publicação do digest filho, deploy e digest observado no ambiente. Builds de validação do PR podem anteceder o merge. Para confirmar adoção, ligar o artefato implantado ao build que consumiu o pai pretendido e observar esse digest no ambiente indicado. |

A aprovação técnica de cada imagem e a decisão de suporte vêm de seus responsáveis. Cabe ao Hub expor essas decisões e coordenar pedidos autorizados com as respectivas fontes. O estado de produção pode continuar em uma base anterior mesmo depois de um PR incorporado e de um deploy em homologação.

## 5. Estado conhecido e divergências preservadas

| Assunto | Documentação anterior | Relato atual / limite desta referência |
|---|---|---|
| Rotina diária e controles. | Reconstrução nas duas bases; Trivy config/image, Wiz image, Checkov, Docker checks e Hadolint informados. | Rotina e scans nas duas camadas reiterados. Comandos, thresholds e cobertura por execução não foram auditados aqui. |
| Aprovação da derivada. | Mesmo fluxo de aprovação da matrix ainda a aplicar em Arch; modalidade automática/humana/combinada aberta. | Responsável descreve scan, certificação e aprovação. Conciliar o estado atual; não inferir ausência de scan nem aprovação automática pelo desenho. |
| YAML de origem e `raw`. | Relato anterior cita manifestos de origem, digest e etapas `raw`/`hardened`. | Responsável detalha autorização de registry/imagem/tag/último digest e passagem bruta pelo ECR. Arquivo corporativo e percurso exato ainda não inspecionados. |
| SBOM, assinatura e SLSA. | Parte das fontes tratava mecanismos e formatos como evolução. | Responsável informa artefatos existentes. Não reabrir sua adoção por ausência de atualização documental; conferir o mecanismo e vínculo atuais. |
| Destinos das aplicações. | Vários diagramas descrevem o caminho Argo CD/EKS. | Há outros consumidores/runtimes; esse caminho não é uma arquitetura universal de todas as aplicações. |

## 6. Procedência e manutenção

Esta referência consolida os títulos internos **Gerenciamento end-to-end de imagens-base**, **Supply chain e imagens-base**, **Pipeline atual**, **Inventário de plataformas e runtimes** e os esclarecimentos do responsável. Seus registros associados incluem:

- **FACT-029, FACT-031–035:** ECR, cadeia das três camadas, scans, consumo da tag no CI seguinte e limite de rastreabilidade dos consumidores.
- **FACT-075, DEC-034 e REQ-057:** rebuild diário e fluxo de aprovação das duas bases; decisão/requisito não demonstram implementação de todos os detalhes.
- **QUE-050:** modalidade de aprovação a conciliar com o estado atual.
- **DEC-003:** distinguir reauditoria aprovada de correção/rebuild/redeploy por risco aplicável.

Os documentos corporativos originais e execuções não estão publicados aqui. Ao atualizar esta referência, preservar a distinção entre informação relatada, implementação observada, proposta e decisão. As páginas dos temas devem apontar para esta arquitetura compartilhada e descrever somente seu delta, evitando novas versões concorrentes do AS-IS.
