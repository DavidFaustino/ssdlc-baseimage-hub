# Copiar o projeto quando clone e ZIP não estão disponíveis

Este fluxo usa a leitura e a cópia de Raw que você já consegue fazer. Você copia texto; o script cria os arquivos equivalentes automaticamente no computador de trabalho. Ele não acessa internet, não usa Git e não executa o conteúdo recebido.

## Caminho mais curto: copiar dois arquivos

Na branch `feat/base-image-hub-produto-20261118`, abra cada arquivo abaixo, clique **Raw**, selecione todo o texto e copie:

1. [restaurar.py](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/feat/base-image-hub-produto-20261118/transferencia/restaurar.py) → crie um arquivo local com esse nome e cole o conteúdo.
2. [pacote.json](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/feat/base-image-hub-produto-20261118/transferencia/pacote.json) → crie outro arquivo local com esse nome e cole o conteúdo inteiro.

Salve ambos na mesma pasta de transferência, usando UTF-8, e confira que os nomes não ganharam uma extensão `.txt`. Não copie números de linha nem as cercas de código do GitHub. O Raw é texto puro. É necessário **Python 3.10 ou superior**, sem bibliotecas adicionais.

Nessa pasta, execute:

```sh
python3 restaurar.py --pacote pacote.json --destino base-image-hub
```

No Windows, se o comando disponível for o Python Launcher:

```powershell
py -3 restaurar.py --pacote pacote.json --destino base-image-hub
```

O destino deve ser uma pasta nova ou vazia. O script confere o pacote inteiro antes de criar a pasta final. Depois, abra **`base-image-hub/docs/index.html`** no navegador e siga **`base-image-hub/COMECE-NO-TRABALHO.md`**.

## Se a cópia do JSON grande vier incompleta

Use [as partes menores](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/feat/base-image-hub-produto-20261118/transferencia/partes/README.md) em vez do JSON completo. Copie cada Raw `pacote-NNN.json` para uma pasta local chamada `partes`, mantendo os nomes e todas as partes da mesma versão. Não misture o JSON completo com as partes.

```sh
python3 restaurar.py --partes partes --destino base-image-hub
```

O número de partes, tamanhos e identidade do pacote estão no [manifesto](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/feat/base-image-hub-produto-20261118/transferencia/manifesto.json). Parte faltante, repetida ou de outra versão é rejeitada. Nesse caso, o destino não é criado; basta corrigir os textos copiados e executar novamente.

## O que é reconstruído

O perfil `trabalho-sem-capturas` inclui documentação navegável e suas fontes, protótipo completo, diagramas já renderizados, ferramentas de geração/teste, processo compartilhado, plano Distroless e a POC com scripts, fixtures e evidências binárias necessárias. Os arquivos recebem os mesmos bytes e hashes do manifesto. Quebras de linha das capturas históricas são preservadas.

As capturas de tela em `docs/validation/*.png` e subpastas são opcionais e não acompanham esse perfil para reduzir o texto a copiar; os relatórios JSON acompanham. A prévia da raiz é incluída. Os diagramas SVG estão embutidos nos HTMLs. A lista exata de imagens omitidas está no manifesto. As capturas podem ser regeneradas pela suíte; não são necessárias para ler ou executar as provas da POC.

Conteúdo textual é representado como texto JSON; arquivos binários são identificados explicitamente com `encoding: base64`. Não há arquivo compactado oculto nem instalação de software dentro do pacote. O script restaura os arquivos, sem executar comandos de projeto, instalar dependências ou iniciar CI.

## Conferir ou repetir

```sh
python3 restaurar.py --pacote pacote.json --destino base-image-hub --verificar
```

Uma pasta já reconstruída com arquivos idênticos é apenas conferida. Em sistemas POSIX, a flag executável também é verificada; no Windows essa flag não é aplicada. Se houver um arquivo diferente, o script para sem sobrescrevê-lo: use um destino novo para outra versão e preserve seu trabalho. Alterar a formatação externa do JSON é permitido; modificar, truncar ou perder conteúdo é detectado pelos hashes.

Os hashes detectam erro de cópia e diferença de conteúdo; não substituem a origem. Copie o script e o pacote da branch indicada, no repositório do responsável. Os JSONs de transporte ficam fora da pasta reconstruída; mantenha-os na pasta de transferência se quiser repetir a conferência. A pasta reconstruída não contém o histórico `.git`; ela pode ser incorporada ao repositório interno pelo processo do time.

## Atualização do pacote na origem

Esta etapa é para quem mantém o repositório, fora do computador de trabalho:

```sh
python3 -m unittest discover -s tools/transferencia -p 'test_*.py' -v
python3 tools/transferencia/gerar.py
```

O gerador lê arquivos versionados, exclui os próprios JSONs gerados e as capturas opcionais, e publica as duas representações do mesmo conteúdo: JSON único e partes. O `bundle_id` identifica o manifesto exato; `base_revision` informa o commit-base na geração. Nenhum dos dois substitui os critérios de aceite do produto integrado.
