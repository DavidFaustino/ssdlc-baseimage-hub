# Comece no trabalho

Se a prioridade é validar Distroless, comece pelo [plano do piloto](docs/piloto-distroless/PLANO.md#1-ordem-de-execução-e-relação-com-o-hub) e pela [preparação da execução](docs/piloto-distroless/EXECUCAO.md). Use a cópia deste repositório como referência para analisar e adaptar a esteira existente. Após a decisão sobre o piloto, use as seções 2 e 3 para retomar o Hub.

## 1. Obtenha os arquivos no trabalho

**Se você consegue ler e copiar o Raw, mas clone e ZIP são bloqueados:** siga [Copiar e reconstruir por texto](transferencia/README.md). Você copia apenas `restaurar.py` e `pacote.json`, salva os dois arquivos e executa o script local. Ele cria automaticamente as pastas, preserva os bytes e verifica os hashes, sem acesso à internet. Também há partes menores se a cópia do JSON completo for truncada.

Depois da reconstrução, entre na pasta `base-image-hub` e siga a entrada do piloto acima ou a seção 2 para consultar o Hub. Não é necessário Git para esse caminho. Python 3.10 ou superior é necessário apenas para reconstruir os arquivos; a leitura dos HTMLs não exige Node.

Se clone ou ZIP forem permitidos em outro ambiente, a mesma versão está na branch `feat/base-image-hub-produto-20261118`:

```sh
git clone --branch feat/base-image-hub-produto-20261118 --single-branch https://github.com/DavidFaustino/ssdlc-baseimage-hub.git
cd ssdlc-baseimage-hub
```

No GitHub, **Code → Download ZIP** também exige selecionar antes essa branch e extrair o arquivo inteiro. Confira a revisão de origem do pacote por texto antes de usá-lo. Clone e ZIP seguem a ponta da branch, enquanto o pacote por texto registra a revisão em que foi gerado.

## 2. Entenda o produto

Abra [docs/index.html](docs/index.html) no navegador. O GitHub exibe o código HTML: a leitura navegável é feita depois de reconstruir ou obter os arquivos localmente. Não exige instalação para abrir.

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
| Executar o piloto Distroless até aplicações | [Especificação](docs/piloto-distroless/ESPECIFICACAO.md), depois [preparação](docs/piloto-distroless/EXECUCAO.md) | Mapear Dockerfiles e workflows atuais e as aplicações Quarkus/Angular. O piloto está especificado; não há comando único de execução completa. |
| Desenvolver a integração do Hub | [Plano do produto](docs/index.html#06-acompanhamento), itens O0 | Identificar fontes/workflows, amostras, responsáveis e configuração de interface/hospedagem. Fechar contrato e autorização antes da primeira ação real. |
| Reproduzir a POC anterior | [Runbook](docs/poc-deteccao-e-correcao/RUNBOOK.md) | Preparar ambiente e conferir integridade; repetir avaliação histórica e depois detecção controlada. A/B são alternativas; C usa entradas arquivadas; Vunnel coleta fonte. |

A [arquitetura compartilhada](docs/processo/ARQUITETURA.md) é a única referência do processo de imagens. O Hub administra/observa e encaminha pedidos; os controles atuais de CI, certificação, assinatura, SBOM e publicação continuam responsáveis por suas decisões.

## 5. O que ainda precisa ser definido para integrar

Os itens O0–O5 do acompanhamento são o plano único. Antes da implementação correspondente: versão/forma de extensão do portal quando escolhido; responsáveis e ambiente; fonte de identidade/permissões; workflows e inputs permitidos; exemplos reais de runs, gates e evidências; contrato API/schema, correlação, persistência e recuperação; fonte e frescor do consumo. Datas, nomes e configurações que dependem do trabalho permanecem a definir.

Para modificar fontes e regenerar o leitor, é necessário Node.js 20 ou superior com npm (a leitura dos HTMLs não exige Node). Siga [tools/hub/README.md](tools/hub/README.md). Para executar as provas antigas, siga apenas o runbook da POC. Os dois ambientes de teste têm finalidades distintas.
