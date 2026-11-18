# Interface própria do Base Image Hub — escopo e execução

Solicitação de 18/11/2026: construir autonomamente um protótipo local navegável e a especificação que permite implementá-lo; OpenChoreo continua primeira linha. A UI própria é alternativa caso a plataforma não seja adotada. Não significa substituir toda dependência open source por tecnologia proprietária. Aprovação de componentes/licenças ainda depende da organização.

## Decisões e limites
- AD-OC-01 permanece: domínio independente, com alternativa hospedada no backend do portal.
- AD-UI-02: cliente principal OpenChoreo + serviço independente; cliente alternativo UI própria + o mesmo serviço. Terceiro desenho mantém domínio no portal apenas se o portal for adotado e serviço separado rejeitado. Não combinar condições incompatíveis.
- Protótipo buildless HTML/CSS/JS local, dados sintéticos, sem chamadas de rede, sem credenciais, sem backend real. Pode ser aberto por arquivo ou servidor local. Não implantar recursos corporativos nem publicar externamente.
- Quatro destinos operacionais: Operação, Imagens, Execuções, Pedidos. Consumo e evidências no detalhe comum da imagem; documentação e contexto acessíveis no cabeçalho. Sem novo menu Candidatas ou duplicação Catálogo/Jornada.
- Operação agrega execuções, bloqueios, pedidos e dados desatualizados do mesmo conjunto de dados. Imagem agrupa versões por família, plataforma/digest, pais/filhos, gates, publicação e consumidores. Ambiente pertence ao consumidor.
- Fluxos: investigar bloqueio e evidência; pedir reexecução; pedir atualização; encaminhar avaliação; ver impacto/consumo; reconciliar dados sem build. Confirmação+motivo obrigatórios nas ações de escrita; cancelar não cria pedido. Leitor sem ações; operador autorizado demonstrativo. Retorno preserva filtros. Reset confirma e restaura cenário. Fonte ausente significa desconhecida.
- Pedido simulado não equivale a run, gate, publicação ou implantação. Eventual avanço de cenário é explicitamente simulado/manual, sem fingir chamada ao Actions.

## Arquivos / responsabilidades
1. Produto: docs/ESPECIFICACAO.md — personas, RF/RNF, UC, regras, contratos UI/API, cobertura protótipo versus futuro, tarefas e aceite. Usar fontes DAST em leitura. Não copiar nomes internos.
2. Arquitetura: docs/openchoreo/ESTUDO.md + tools/hub/build-study.mjs — opções segregadas, decisão, migração, tarefas e diagramas; manter oito anteriores e acrescentar alternativa própria.
3. Protótipo: prototype/index.html — UI independente offline, baseada nos requisitos acima. Cabeçalho liga ../docs/index.html; documentação liga ../prototype/index.html.
4. Integração: root gera docs/index.html a partir da especificação e liga ao estudo original. Testa cliques/volta/filtros/permissões/estados em desktop e celular, inspeciona capturas e aplica revisão BMad adversarial.

## Verificação
- Abrir as duas referências DAST e examinar organização, navegação e requisitos; não alterar DAST.
- Conferir três opções mutuamente condicionadas e contratos comuns. Matriz RF→UC→tela→ação→aceite com estados reais de cobertura.
- Browser: cada rota, detalhe, confirmação/cancelamento, leitor/operador, pedido visível, filtragem vazia, teclado/Escape/foco, responsividade, refresh/reset, zero rede externa.
- Conferir links locais, renderizar todos diagramas, revisar fonte final contra o protótipo. QA demonstra simulação, não integração de produto.
- Entregar links locais do protótipo, documentação e estudo, com limitações explícitas. Sem push/deploy externo nesta tarefa.

## Estado
Plano aprovado para execução autônoma pelo pedido do usuário; não representa aprovação institucional da arquitetura.

## Consolidação com a interface existente

O usuário indicou o `index.html` da branch `main` como identidade visual aprovada em 18/11/2026. Comparar essa referência com o produto proposto e manter uma única implementação final em `prototype/`. Reaproveitar barra vermelha, sidebar branca, cartões claros e capacidades úteis; manter as correções semânticas de autorização, gates, publicação e consumo. A matriz de incorporação integra a especificação, não cria outro produto. Estados e números antigos são demonstrativos e não comprovam entregas.

## Entrega local consolidada

Em 18/11/2026, fontes, protótipo, leitores, geradores e evidências foram registrados em `Engineer/2_pocs/base_image_hub`. O README é o ponto de entrada. Verificações finais em `docs/validation/`; os arquivos anteriores do Codex são atalhos de migração, não outra versão mantida. OpenChoreo permanece primeira linha e o backend independente permanece direção escolhida, ainda sujeita a aprovação institucional.
