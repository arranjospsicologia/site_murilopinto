# Site original com os projetos

Cópia da página principal (versão 26) com o capítulo **Projetos**. A página da raiz não foi alterada; esta pasta funciona sozinha.

- `index.html`: editado à mão. `scripts/gerar-pagina.mjs` não o gera. Projetos e textos ficam na seção `#projects`; peças que só aparecem no projeto aberto ficam em `<template class="project-extra">`.
- `projects.css` e `projects.js`: montagem das peças, projeto aberto e ajustes desta versão.
- `presentation.js` e `touch-presentation.js`: iguais aos da raiz, mais as cenas `project` e `works` e o ritmo do surfista.
- `assets/projetos/`: peças do Behance. Para trocar por originais, mantenha nome e proporção; se a proporção mudar, ajuste `--a` da peça e `--k` da montagem (1 dividido pela soma de 1/largura relativa de cada fileira).

Para ver no computador: `npm start` na raiz e abra http://127.0.0.1:3000/v4/index.html (`?touch=1` mostra o carrossel do celular).
