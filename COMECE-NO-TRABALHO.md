# Comece no trabalho

Este é o ponto de partida após baixar o repositório. Primeiro entenda o produto e escolha qual trabalho vai executar; não é necessário reproduzir toda a pesquisa anterior.

## 1. Baixe esta versão

```sh
git clone --branch feat/base-image-hub-produto-20261118 --single-branch https://github.com/DavidFaustino/ssdlc-baseimage-hub.git
cd ssdlc-baseimage-hub
```

Se usar **Code → Download ZIP** no GitHub, selecione antes a branch `feat/base-image-hub-produto-20261118` e extraia o arquivo inteiro. Preserve a estrutura de pastas.

## 2. Entenda o produto

Abra [docs/index.html](docs/index.html) no navegador. O GitHub exibe o código HTML: a leitura navegável é feita depois de baixar. Não exige instalação para abrir.

1. Em **Produto**, leia “Comece aqui”, objetivo, telas e requisitos.
2. Escolha **OpenChoreo** (primeira linha) ou **UI própria** (alternativa). A seleção acompanha documentação, arquitetura, busca e tarefas no mesmo index; o conteúdo comum é compartilhado.
3. Em **Arquitetura**, confira as camadas, decisões e diagramas. O backend independente é a direção principal. A alternativa de domínio no backend do portal só se aplica com portal adotado e serviço separado rejeitado.
4. Em **Jornadas** e **Contratos**, confira o que a pessoa pede, quais dados entram/saem e quem tem autoridade. Os contratos ainda precisam virar schemas e implementação.
5. Em **Acompanhamento**, clique nos estados para ver as tarefas, dependências e critérios de aceite. Os itens P tratam do pacote demonstrativo; os itens O tratam da integração a implementar.

Se o navegador impedir algum recurso de arquivo local, sirva a raiz com `python3 -m http.server 8765 --bind 127.0.0.1` e abra `http://127.0.0.1:8765/docs/index.html`.

## 3. Confira o protótipo

Abra [prototype/index.html](prototype/index.html). Investigue o bloqueio Java, consulte digest/evidências e registre um pedido simulado. Depois confira sua rastreabilidade nos requisitos e casos de uso. Isso não chama Actions, registry ou scanners. Leitor/operador são perfis demonstrativos; os pedidos ficam neste navegador.

## 4. Escolha o trabalho concreto

| Trabalho | Onde começar | O que já existe / primeira entrega |
|---|---|---|
| Desenvolver a integração do Hub | [Plano do produto](docs/index.html#06-acompanhamento), itens O0 | Identificar fontes/workflows, amostras, responsáveis e configuração de interface/hospedagem. Fechar contrato e autorização antes da primeira ação real. |
| Executar o piloto Distroless até aplicações | [Especificação](docs/piloto-distroless/ESPECIFICACAO.md), depois [preparação](docs/piloto-distroless/EXECUCAO.md) | Mapear Dockerfiles e workflows atuais e as aplicações Quarkus/Angular. O piloto está especificado; não há comando único de execução completa. |
| Reproduzir a POC anterior | [Runbook](docs/poc-deteccao-e-correcao/RUNBOOK.md) | Preparar ambiente e conferir integridade; repetir avaliação histórica e depois detecção controlada. A/B são alternativas; C usa entradas arquivadas; Vunnel coleta fonte. |

A [arquitetura compartilhada](docs/processo/ARQUITETURA.md) é a única referência do processo de imagens. O Hub administra/observa e encaminha pedidos; os controles atuais de CI, certificação, assinatura, SBOM e publicação continuam responsáveis por suas decisões.

## 5. O que ainda precisa ser definido para integrar

Os itens O0–O5 do acompanhamento são o plano único. Antes da implementação correspondente: versão/forma de extensão do portal quando escolhido; responsáveis e ambiente; fonte de identidade/permissões; workflows e inputs permitidos; exemplos reais de runs, gates e evidências; contrato API/schema, correlação, persistência e recuperação; fonte e frescor do consumo. Datas, nomes e configurações que dependem do trabalho permanecem a definir.

Para modificar fontes e regenerar o leitor, é necessário Node.js 20 ou superior com npm (a leitura dos HTMLs não exige Node). Siga [tools/hub/README.md](tools/hub/README.md). Para executar as provas antigas, siga apenas o runbook da POC. Os dois ambientes de teste têm finalidades distintas.
