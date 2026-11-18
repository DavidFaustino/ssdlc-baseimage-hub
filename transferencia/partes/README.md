# Partes menores para copiar por Raw

Use esta alternativa se a área de transferência cortar o JSON completo. Na [pasta de partes no GitHub](https://github.com/DavidFaustino/ssdlc-baseimage-hub/tree/feat/base-image-hub-produto-20261118/transferencia/partes), copie o Raw de **todos** os arquivos `pacote-NNN.json` para uma pasta local chamada `partes`, mantendo os nomes. A quantidade e os tamanhos estão no [manifesto](https://github.com/DavidFaustino/ssdlc-baseimage-hub/blob/feat/base-image-hub-produto-20261118/transferencia/manifesto.json).

Depois, na pasta que contém `restaurar.py` e a subpasta `partes`:

```sh
python3 restaurar.py --partes partes --destino base-image-hub
```

Não é necessário copiar também o JSON completo. Não misture partes de versões distintas. O script aponta partes ausentes ou repetidas e valida os hashes antes de gravar.
