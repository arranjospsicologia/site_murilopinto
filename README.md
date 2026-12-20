# Murilo Pinto Pereira

Recriação estática do portfólio, com HTML, CSS, JavaScript puro e imagens locais. Não requer instalação de dependências, framework, build ou conexão com o Lovable. Fontes e imagens são servidas a partir desta pasta.

Implementa cenas editoriais no desktop, carrossel horizontal por arraste nos dispositivos de toque, surfista ligado ao percurso, menus responsivos e acesso imediato a portfólio, e-mail e WhatsApp.

## GitHub Pages

Repositório: [arranjospsicologia/site_murilopinto](https://github.com/arranjospsicologia/site_murilopinto).

Endereço de publicação: [arranjospsicologia.github.io/site_murilopinto/](https://arranjospsicologia.github.io/site_murilopinto/).

Em **Settings → Pages → Source**, use **GitHub Actions**. O workflow `.github/workflows/pages.yml` verifica os textos e a animação, prepara `dist/` e publica automaticamente a cada envio para `main`. Também pode ser iniciado em **Actions → Publicar no GitHub Pages → Run workflow**.

`dist/` inclui somente o HTML, CSS, JavaScript, fotos derivadas e fontes utilizadas. Originais do Drive, propostas e registros de trabalho ficam fora do Git e da publicação. Todos os caminhos do site são relativos, compatíveis com o subdiretório `/site_murilopinto/`.

No desktop, o conteúdo usa cenas fixas com composição editorial: texto e fotografia compartilham o quadro no Sobre e na Metodologia. As imagens usam recortes SVG associados ao conteúdo: foco no diagnóstico, direção na estratégia, convergência no conceito, construção no desenvolvimento e horizonte na entrega. Títulos se revelam por linhas, parágrafos por movimentos menores, a citação muda sua inclinação suavemente e as dez habilidades compartilham uma tela com divisores discretos. Nas experiências, título da seção, empresa, cargo, período e tags permanecem como contexto dos relatos. A rolagem dispara transições de conteúdo que se completam em 720 ms, inclusive com a rolagem parada, e podem ser revertidas durante o movimento. O surfista continua ligado diretamente à posição real da página.

A altura disponível determina a divisão dos parágrafos em cenas. Voltar a rolagem reverte a sequência. As formas da água dependem da posição, sem partículas, vídeo ou textura animada adicional.

A tipografia foi restaurada conforme a referência: Bebas Neue 400 no Hero, nos títulos principais e na citação; Inter 300/400 nos demais textos. A opção “Reduzir animações” oferece leitura convencional no desktop e desativa os efeitos decorativos no carrossel, mantendo a navegação lateral. A escolha é persistida no navegador; a preferência do dispositivo também é respeitada.

## Abrir

Abra `index.html` diretamente no navegador. Para uma prévia por HTTP, com Node.js instalado, execute `npm start` nesta pasta e acesse [127.0.0.1:3000](http://127.0.0.1:3000). Encerre o servidor com Ctrl+C. Não é necessário executar `npm install`.

## Editar

- `index.html`: seis seções originais, rodapé de contato, navegação e SVG do surfista.
- `styles.css`: fontes, layout responsivo, cores e efeitos CSS.
- `script.js`: menu modal, navegação, foco, entradas, geometria e atualização por rolagem.
- `touch-presentation.js` e `touch-presentation.css`: carrossel horizontal nativo, encaixe dos quadros, indicadores contínuos e paginação em dispositivos de toque.
- `surf-story.js`: poses e desenho da cena; toda a sequência depende apenas do progresso da página.
- `assets/fotos/`: versões JPEG de 720 e 1400 px derivadas das fotos com grain do Drive.
- `assets/fontes/`: Bebas Neue e Inter locais.
- `referencia/conteudo.json`: registro dos textos públicos, utilizado pelo gerador e pelos testes.
- `scripts/gerar-pagina.mjs`: gera o HTML a partir do conteúdo registrado. Se editar o HTML manualmente, atualize também este gerador antes de executá-lo novamente.
- `scripts/otimizar-fotos.ps1`: recria as imagens derivadas no Windows com System.Drawing.
- `scripts/preparar-publicacao.mjs`: prepara a pasta `dist/` com os arquivos de produção.

As fontes da referência são utilizadas na interface. Rubik e sua licença continuam preservadas nos materiais recebidos. Na pasta local, `referencia/drive/` preserva os 24 arquivos recebidos. Os documentos de planejamento e relatório também permanecem locais.

## Publicar como site estático

Execute `npm run build` e envie o conteúdo de `dist/` à hospedagem, preservando a estrutura. No GitHub Pages, o workflow faz isso automaticamente. O ZIP de entrega existente na pasta local também contém somente os arquivos de produção.

Os textos profissionais, a ordem das seções e a identidade tipográfica seguem a referência. Foram acrescentados o CTA inicial, o menu modal, o rodapé e a faixa animada. As fotos usam os materiais atualizados do Drive. O título de abertura se ajusta à altura disponível para deixar o CTA acessível. Os contatos são os do site original: [e-mail](mailto:murilo.pintopereira@gmail.com), [WhatsApp](https://wa.me/5551997738316) e [Behance](https://www.behance.net/murilopereira).

## Verificação

Execute `npm test` para continuidade e reversibilidade da cena; `npm run check` para preservação dos textos, recursos e âncoras. Com o servidor ativo, `node scripts/verificar-projeto.mjs --http` verifica também as rotas de produção.

Verificação visual em navegador Chromium integrado, com larguras de 320, 390, 768, 844, 1280 e 1440 px. Não houve teste em aparelhos físicos ou Safari. Os resultados completos estão no relatório local de implementação.

## Percursos por seção

- Habilidades: dez nomes na mesma tela, em duas colunas e na ordem original, com divisores discretos e revelações individuais de 1,45 s, defasadas em 35 ms; a entrada se completa mesmo com a rolagem parada.
- Formação antes da carreira, com linha do tempo contínua, que continua avançando após 2026 apenas pelo traço, sem exibir anos futuros. A passagem acontece por recortes complementares em onda; o título de experiências permanece e empresa, cargo, período e tags acompanham todos os trechos do respectivo relato. O contorno da Austrália aparece na pós-graduação.
- Metodologia: a mesma construção de planejamento acompanha todas as etapas, com cinco pontos ativos e círculo de progresso. A razão áurea aparece na relação diagonal/lado do próprio pentágono regular inscrito no círculo.
- Portfólio do cabeçalho removido; mantidos Hero e menu, além da chamada no contato final.
- Onda sincronizada às seções: surge à esquerda em Habilidades, alcança o surfista em Experiência e o personagem termina além da borda direita. O surfista continua uma função da rolagem real: curvas verticais na onda, aéreo com grab, apoio sobre os joelhos ao subir e descer e remada em perfil com articulação de braços, tronco e pernas.


## Direção visual e leitura

- Abertura: o portfólio é a ação principal; o papel de designer recebe contraste legível. O nome no cabeçalho oferece retorno ao início.
- Sobre e citação: o texto mantém sua posição; a citação abre o campo de leitura a partir do centro. Destaques pontuais usam somente palavras e números já presentes no conteúdo.
- Carreira: a paginação prefere finais de frase e evita artigos ou preposições isolados no fim dos trechos; empresas, funções e tags permanecem como contexto. Valores e resultados existentes recebem ênfase, sem contadores que alterem os números.
- Método: cada imagem tem um gesto associado à etapa. A fotografia anterior sustenta a transição da próxima; legendas trocam sem sobreposição e o ponto do diagrama acompanha o conteúdo ativo. Na estratégia há um vetor discreto de direção; no desenvolvimento, guias em 38,2%/61,8% remetem ao planejamento.
- Navegação: índices acompanham os capítulos; o destaque segue a cena predominante; o endereço direto de uma seção é corrigido após carregar as fontes. O foco aguarda o título de destino ficar ativo.
- Contato: WhatsApp como ação principal, e-mail selecionável e clicável, portfólio como alternativa. O quadro permanece no fim da página.
- Celular: cabeçalho em uma linha, com 61 px na verificação em 320 px; mais espaço para leitura. O modo de movimento reduzido conserva o conteúdo estático.

Referência de acessibilidade: [W3C — animação decorrente de interações](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

Na metodologia móvel, título e descrição aparecem antes da fotografia em toda a largura. A altura da imagem se adapta à tela e o diagrama fica junto à legenda. A paginação também mede a distância até a foto para manter o texto fora da área da imagem; em telas curtas, preserva a foto enquanto a descrição continua.

O desenho do método é um único SVG persistente: sai da posição de abertura, diminui e se reposiciona junto às etapas, retornando ao enquadramento amplo ao voltar. A posição, escala e traçado são acomodados sem recriar o desenho. As transições vizinhas se completam mesmo após cruzar o limite da seção; reversões partem do ponto atual, sem reiniciar.

## Navegação em dispositivos de toque — versão 21

Telefones e tablets usam um carrossel horizontal: os próprios quadros acompanham o dedo, sem uma transição cronometrada intermediária. Arrastar para a esquerda avança e para a direita volta; o navegador encaixa a tela ao soltar. O documento fica imóvel na vertical. Um contador discreto junto ao menu indica a posição. A navegação usa overflow horizontal e CSS scroll snap, com eventos passivos de toque; não há bloqueio de touchmove ou biblioteca adicional.

O conteúdo permanece visível durante o gesto. Surfista, linha do tempo e diagrama respondem à posição fracionária real, inclusive ao inverter o sentido. O mesmo pentágono sai da abertura, diminui e acompanha as etapas, sem sumir e reaparecer. O círculo completa um quinto por etapa e fecha na quinta. Empresa, cargo, período e tags permanecem nos relatos; texto integral e fotografia inteira de Sobre são preservados.

A composição usa uma altura estável baseada em 100svh: abrir e fechar as barras do navegador não reconstrói as cenas. Largura e orientação recompõem a paginação e restauram o contexto em leitura. O menu leva diretamente às seções. Setas, Home/End e controles acessíveis também permitem navegar. Movimento reduzido conserva o carrossel e remove os detalhes animados.

Execute `node scripts/verificar-toque.cjs` para conferir posições contínuas, reversibilidade, 10.000 solturas do arraste com mouse, limites, cancelamento, geometria estável e progresso do método. Para conferir num computador, use `/?touch=1`; em dispositivos de toque a seleção é automática. O suporte a arraste com mouse dessa prévia não substitui a validação de gestos num aparelho físico.

Conferência visual no Chromium: 320 × 568, 390 × 667, 390 × 844 e 844 × 390; avanço e retorno por arraste; arraste curto; rolagem horizontal nativa; menu; modo reduzido; contato; rotação mantendo o contexto; mudança somente de altura sem reconstrução; desktop preservado. Sem erros de execução observados. Safari em iPhone físico permanece pendente de validação.

### Revelação perceptível durante a entrada — versão 26

A revelação começa quando 30% da próxima tela já está visível, ainda durante o arraste e antes do encaixe. O disparo com apenas 8% podia consumir a animação enquanto o conteúdo estava quase todo fora de vista. O contraste inicial passou de 40–55% para 8–22%, e a curva de opacidade distribui melhor a mudança ao longo do tempo. Durações, composição do carrossel e textos em blocos sem deslocamento foram preservados.

Inspeção no Chromium, em composição de 390 × 844: o quadro continuou preparado em 20% do gesto e já estava animando em 35%, antes de soltar. Aos 200 ms, parágrafo em 29,8% de opacidade; aos 600 ms, 83,7%; no fim, 100%. Nenhuma translação nas linhas, e o encaixe manteve o mesmo contador de entrada. O modo de movimento reduzido continua sendo respeitado; o botão “Ativar animações” indica quando os efeitos estão desativados. Safari em iPhone físico não foi testado.

### Histórico: início das entradas durante o gesto — versão 25

O conteúdo começa a aparecer assim que os primeiros 8% do novo quadro ficam visíveis, ainda durante o arraste, sem aguardar soltar o dedo ou encaixar a tela. O encaixe não reinicia a animação. Um gesto mantido parado permite que a entrada termine; ao sair completamente do campo de visão, o quadro é preparado para uma nova visita. Atalhos não enfileiram entradas de quadros intermediários.

Títulos e parágrafos aparecem em blocos coesos, por opacidade, sem linhas alternando de lado. As fotos também usam apenas opacidade, sem zoom ou deslocamento. O ritmo suave das entradas foi mantido: o ajuste principal é antecipar o disparo, com título, texto, foto e primeira habilidade começando sem atraso adicional. As dez habilidades conservam a sequência gradual de 65 ms. A prévia começa em 40–55% de opacidade para manter a composição perceptível durante o gesto.

Verificação no Chromium com gesto mantido: em 5% o próximo quadro estava preparado; em 10% já estava animando, com parágrafo a 73% de opacidade aos 200 ms e todas as linhas sem transformações. Ao completar o gesto, a entrada continuou com o mesmo contador e terminou em opacidade integral. Testes cobrem disparo antes do encaixe, retorno, ausência de reinício, blocos sem deslocamento e preservação dos atalhos.

### Histórico: entradas do conteúdo — versão 24

O arraste mantém a passagem simples do carrossel. Ao encaixar um quadro, seu conteúdo faz uma entrada própria que se completa mesmo sem novos gestos: títulos se compõem por linhas, parágrafos têm revelação gradual, habilidades entram individualmente com 65 ms de intervalo e fotos ganham opacidade e um pequeno movimento de aproximação. Empresa, cargo, período e tags entram juntos. A entrada se repete na volta; um gesto curto na mesma tela não reinicia a apresentação.

Quadros ainda não visitados mantêm uma prévia discreta da composição, preparada antes de entrar no campo de visão. Não há faixa de água, reflexo sobreposto, inclinação ou movimento de camadas vinculado ao dedo. Surfista, linha do tempo e o único diagrama do método continuam acompanhando a posição do carrossel. A seta cinza do Hero foi preservada.

Entradas usam Web Animations API com duração de 900–1450 ms e retornam à opacidade integral e posição original. Interrupção, retorno rápido, mudança de orientação, preferência de movimento reduzido e ausência da API preservam a leitura. No modo reduzido todo o conteúdo fica integralmente visível. Os testes verificam o ciclo de preparação, chegada, conclusão, retorno e cancelamento; uma inspeção local em 450 ms confirmou a gradação real entre linhas e habilidades no Chromium. Conferidos também repouso integral, foto inteira, revisita, menu e composição de 320 × 568 e 390 × 844. Safari físico ainda precisa de validação.

### Histórico: efeitos durante o arraste — versões 22–23

Os efeitos entre telas descritos abaixo foram removidos na versão 24. A seta do Hero foi mantida.

A passagem horizontal agora recebe um contorno duplo de água com uma faixa azul translúcida, desenhado por um único SVG. Títulos, linhas de texto e habilidades percorrem distâncias diferentes; cada linha recebe uma pequena defasagem espacial. Empresa, função e tags se movem como um conjunto. Fotografias têm deslocamento próprio, leve recuo e reflexo que percorre a superfície. A imagem inteira de Sobre retorna ao enquadramento original em cada chegada.

Os efeitos são funções da posição fracionária do carrossel, sem fila ou espera pelo fim do gesto. Arraste incompleto, inversão e encaixe usam as mesmas curvas; na posição final todos os textos ficam com opacidade integral e os elementos retornam à posição original. Apenas os dois quadros visíveis recebem transformações. Não há filtros de desfoque, partículas ou dependências adicionais. Movimento reduzido remove as camadas e a faixa de água, conservando o carrossel.

Conferidos o meio exato da passagem Hero/Sobre e título/etapas da metodologia numa ferramenta local de inspeção, retorno ao repouso, foto inteira, gesto curto, avanço, navegação com efeitos reduzidos e composição em tela curta no Chromium. Testes numéricos cobrem continuidade, simetria, limites e ausência de apagamento de conteúdo. Safari em aparelho físico continua pendente.

Na versão 23, o Hero do carrossel ganhou uma seta linear de 72 × 24 px em cinza escuro (#53585d), alinhada à direita da indicação “Deslize para o lado”. O SVG é decorativo, sem novo botão ou animação contínua. Encaixe conferido em 320 e 390 px; a apresentação desktop permanece igual.

## Histórico dos ajustes de toque

Os registros abaixo descrevem versões anteriores, substituídas pelo carrossel da versão 21.

Telefones e tablets com ponteiro primário de toque usam rolagem nativa e um palco sticky de altura estável. A rolagem seleciona o quadro mais recente; a troca em onda se completa em 820 ms, inclusive quando a rolagem para. Entradas de texto e imagem são disparadas apenas ao chegar ao quadro e se repetem na volta. Não há fila de cenas intermediárias nas passadas rápidas. As fotos conservam a apresentação editorial e o surfista continua vinculado à rolagem real.

A altura de composição usa 100svh, medida na inicialização e preservada quando a barra do navegador abre ou fecha. Largura e orientação recompõem a paginação, com restauração da seção em leitura. No Hero/Sobre, a fotografia de outra composição não fica por baixo da cena.

Execute `node scripts/verificar-toque.cjs` para os testes de reversão e de estabilidade da geometria. Para conferir o percurso de toque num computador, use `/?touch=1#inicio`; em aparelhos de toque ele é selecionado automaticamente. A simulação de mudanças de altura no Chromium não equivale a um teste no Safari físico.

Validação desta alteração: Chromium em 320 × 568, 390 × 844 e 844 × 390; alturas 844 → 760 → 820 sem reconstruir as cenas; navegação e reversão Hero/Sobre; fotos e descrições completas das cinco etapas; diagrama único; movimento reduzido; desktop preservado. Safari em iPhone físico ainda precisa de validação.

### Ajustes móveis de composição — versão 17

Formação e Experiência compartilham um único quadro sticky. A transição em onda termina em 720 ms mesmo sem novos eventos de rolagem e pode voltar a partir do ponto atual. Os atalhos do menu mantêm destinos separados para as duas seções. Ao reduzir os movimentos, a estrutura volta ao fluxo convencional.

Sobre Murilo preserva o texto integral em um único quadro, com corpo ajustado à área disponível e fotografia inteira abaixo do texto, seguindo a referência móvel. A citação seguinte ocupa mais espaço com a fonte de destaque original.

No toque, o progresso do método é desenhado como arco geométrico, sem tracejado dependente da escala. Cada etapa corresponde a um quinto do círculo; a divisão de um parágrafo em várias telas não adianta as próximas etapas. O círculo fecha somente no fim da quinta etapa.

Conferidos Chromium 320 × 568, 390 × 667, 390 × 844 e 844 × 390, conteúdo integral, transição e reversão com quadro imóvel, menu, movimento reduzido e altura estável. Safari físico permanece pendente de validação.

### Foto de Sobre Murilo — versão 18

A fotografia volta ao primeiro plano, com opacidade integral, sem máscara de fundo ou zoom. O enquadramento preserva toda a imagem em 4:3. No toque, a altura da foto fica reservada antes de ajustar o corpo do texto; o cálculo também impede que o parágrafo invada a imagem ou o divisor inferior. O texto integral permanece em um quadro. Conferidos 320 × 568, 390 × 667, 390 × 844, orientação horizontal e desktop; Safari físico continua pendente.

### Composição móvel de Sobre — versão 19

A referência enviada orienta a hierarquia no telefone em pé: rótulo SOBRE MURILO em Inter 14 px, pequeno traço, texto integral e fotografia abaixo, à esquerda. A foto ocupa até 75% da largura do conteúdo e preserva a proporção original. Em telas curtas, o corpo e a foto se ajustam juntos para evitar paginação do parágrafo e sobreposição; na horizontal, o campo mais largo permite texto e foto em colunas. O desktop conserva sua apresentação.

Conferidos no Chromium: 390 × 844 com corpo de 18 px e foto 250,5 × 187,875 px; 390 × 667 com corpo de 15 px; 320 × 568 com corpo de 13 px e foto 174 × 130,5 px; orientação horizontal 844 × 390 com corpo de 14,75 px. Texto integral e foto inteira, sem erros de execução; Safari físico permanece pendente.

### Transições no toque — versão 20

A área animada permanece no campo de visão enquanto os quadros trocam por recortes complementares em onda. Entradas não começam mais uma tela antes de aparecer; cada retorno dispara a composição novamente. Títulos, parágrafos e habilidades usam variações horizontais e entradas graduais. As fotos da metodologia recebem gestos de foco, direção, convergência, construção e horizonte; a fotografia inteira de Sobre é preservada. O desenho do método é único e continua mudando de posição e tamanho.

Movimentos de conteúdo usam a [Web Animations API documentada pelo WebKit](https://webkit.org/blog/10266/web-animations-in-safari-13-1/), sem depender de CSS scroll timelines. As máscaras de troca usam polígonos CSS com versão prefixada para WebKit. A altura continua estável ao abrir/fechar as barras do Safari, e Contato permanece acessível ao recolher as barras.

A preferência do aparelho é o padrão. O botão Ativar animações permite uma escolha explícita somente neste site, persistida no navegador; Reduzir animações oferece a leitura convencional. O usuário não precisa mudar as configurações do iPhone.

Verificação: 10.000 mudanças rápidas de cena, reversões durante a onda, cobertura complementar da tela, conclusão com scroll parado, âncoras fracionárias e cinco etapas do círculo. Chromium em 320 × 568, 390 × 844 e 844 × 390; altura 844 → 928 sem reconstrução e contato alcançado no fim real da página. Conteúdo integral, foto inteira, modo reduzido, atalhos e desktop conferidos. Safari em iPhone físico ainda precisa de validação.
