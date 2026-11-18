# Base Image Hub

**Comece pelo [guia para baixar e usar no trabalho](COMECE-NO-TRABALHO.md).** Esta branch reúne a documentação de produto revisada, o protótipo aprovado e a POC anterior preservada.

| O que você precisa fazer | Entrada | Estado |
|---|---|---|
| Entender e planejar o produto Hub | [Documentação navegável](docs/index.html) | OpenChoreo como primeira linha; UI própria como alternativa, com contextos no mesmo leitor. |
| Revisar a experiência operacional | [Protótipo](prototype/index.html) | Dados sintéticos e pedidos locais; sem backend ou despacho de CI. |
| Entender a cadeia existente | [Processo compartilhado](docs/processo/ARQUITETURA.md) | Base certificada → base derivada pela plataforma → imagem de aplicação. |
| Preparar o piloto Distroless | [Especificação do piloto](docs/piloto-distroless/ESPECIFICACAO.md) | Receitas e integração ainda precisam ser implementadas no ambiente de trabalho. |
| Reproduzir as provas anteriores | [Runbook da POC](docs/poc-deteccao-e-correcao/RUNBOOK.md) | Provas separadas; não há cadeia integrada A/B/Vunnel→C. |

O [índice documental](docs/README.md) detalha essas entradas. O código da POC permanece em [poc/deteccao-e-correcao](poc/deteccao-e-correcao/README.md), com scripts, fixtures e evidências preservados.

## Obter e abrir no trabalho

Se o trabalho permite copiar Raw mas bloqueia clone/ZIP, use [a transferência por texto](transferencia/README.md): copie dois arquivos e deixe o script local reconstruir as pastas.

Abra `docs/index.html` no navegador para ler a documentação. Escolha **OpenChoreo** ou **UI própria** e navegue pelas seis áreas. Ambas usam o mesmo backend de domínio como direção principal; a alternativa de domínio no backend do portal permanece condicionada à adoção do portal e rejeição do serviço separado.

Abra `prototype/index.html` para revisar o protótipo. Se preferir servir o pacote localmente:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8765/docs/index.html`. A documentação e o protótipo não exigem Node para leitura. [Prévia visual](preview.png).

## Fontes, validação e limites

- [Especificação do produto](docs/ESPECIFICACAO.md) e [estudo de arquitetura](docs/openchoreo/ESTUDO.md) são as fontes editáveis. O leitor incorpora o estudo sem exigir outro HTML.
- [Geração e testes](tools/hub/README.md): dependências públicas com lockfile, geração de diagramas e validação de navegação, contextos, tarefas e links.
- [Plano de integração](docs/index.html#06-acompanhamento): tarefas propostas e aceites; presença do protótipo não comprova API, autenticação, integração com Actions ou implantação.
- A POC anterior é opcional para planejar o Hub ou o piloto Distroless. Os 44 casos históricos não podem ser integralmente recalculados sem as capturas originais; consulte o [inventário](poc/deteccao-e-correcao/EVIDENCE.md).

Esta branch é uma entrega para revisão e desenvolvimento. A decisão institucional de implantação continua pendente.

A [validação do pacote para publicação](docs/validation/publication.json) registra a base da branch, portabilidade e a repetição em uma cópia limpa.
