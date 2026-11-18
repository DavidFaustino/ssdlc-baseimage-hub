# Geração e validação do Hub

A interface em `../../prototype/index.html` e os leitores HTML já estão gerados: abrir não exige Node nem backend. Fontes editáveis: `../../docs/ESPECIFICACAO.md`, `../../docs/openchoreo/ESTUDO.md` e `build-study.mjs` (diagramas).

Para regenerar/testar, use **Node.js 20 ou superior** e npm. Esta entrega foi testada com Node.js 22. As dependências de desenvolvimento são públicas; o lockfile fixa as versões. Neste diretório:

```sh
npm ci
npx playwright install chromium
npm run build
npm run check
```

Alternativa local: definir `HUB_CHROME_PATH` para um Chrome já instalado. Os testes não acionam CI nem rede corporativa; usam fixtures sintéticas e geram resultados em `../../docs/validation/`. O navegador da validação é distinto de aprovação de backend/segurança.

O leitor é organizado em seis áreas. O acompanhamento (`docs/index.html#06-acompanhamento`) é gerado das tabelas de tarefas P da especificação e O do estudo; edite essas fontes e execute `npm run build`. `docs/reader.css` e `docs/reader.js` são fontes da apresentação, mantidas junto da documentação. A atualização requer regeneração; o leitor estático não observa alterações do Markdown automaticamente.

A escolha OpenChoreo/UI própria controla documentação e tarefas no mesmo `docs/index.html`; a URL `?visao=portal|own` guarda o contexto. A coluna Aplicação nas tabelas P/O é a fonte da filtragem de tarefas. O estudo é incorporado a partir de `docs/openchoreo/ESTUDO.md`, sem manter outra cópia editável.
