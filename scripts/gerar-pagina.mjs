// Geração opcional: o resultado é HTML estático, sem dependências em produção.
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(new URL('../referencia/conteudo.json', import.meta.url), 'utf8'));
const e = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const portfolio = 'https://www.behance.net/murilopereira';
const external = 'target="_blank" rel="noopener noreferrer"';
const portfolioLink = (label,cls='') => `<a class="${cls}" href="${portfolio}" ${external} aria-label="${label} (abre em nova aba)">${label}<span aria-hidden="true"> ↗</span></a>`;
const contacts = `<a href="mailto:murilo.pintopereira@gmail.com">E-mail</a><a href="https://wa.me/5551997738316" ${external} aria-label="WhatsApp (abre em nova aba)">WhatsApp <span aria-hidden="true">↗</span></a>`;
const nav = [...d.menu].sort((a,b)=>{const order=['about','skills','writing','work','education'];return (a.href?99:order.indexOf(a.id))-(b.href?99:order.indexOf(b.id))}).map(m=>m.href ? portfolioLink(m.label,'nav-link') : `<a class="nav-link" href="#${m.id}" data-section-link data-nav-index="${String(['about','skills','writing','work','education'].indexOf(m.id)+1).padStart(2,'0')}">${e(m.label)}</a>`).join('\n');
const u = (html,kind='P',cls='') => `<div class="reveal-unit ${cls}" data-unit="${kind}"><div class="motion-target">${html}</div></div>`;
const label = (text,heading=false) => `<div class="section-label" data-unit="H"><${heading?'h2 tabindex="-1"':'span'} class="eyebrow motion-target">${e(text)}</${heading?'h2':'span'}><div class="label-rule draw-rule" aria-hidden="true"></div></div>`;
const title = (text,id,cls='')=>u(`<h2 id="${id}" tabindex="-1" class="section-title display preserve-lines ${cls}">${e(text)}</h2>`,'H');
const photo = (n,alt,cls='')=>`<div class="photo-frame ${cls}" data-water><img src="assets/fotos/${n}-1400.jpg" srcset="assets/fotos/${n}-720.jpg 720w, assets/fotos/${n}-1400.jpg 1400w" sizes="(min-width:1200px) 40vw, (min-width:1024px) 45vw, 85vw" width="1400" height="1050" alt="${e(alt)}" loading="lazy" decoding="async"></div>`;
const m=d.methodology.blocksInDomOrder;
const steps=[{t:m[2],p:m[3],c:m[4],n:1,alt:'Luz atravessando a água, com bolhas e textura grain'}, {t:m[5],p:m[6],c:m[7],n:3,alt:'Bússola em uma mão diante do mar'}, {t:m[9],p:m[10],c:m[8],n:2,alt:'Espuma do mar vista de cima em movimento circular'}, {t:m[12],p:m[13],c:m[11],n:4,alt:'Onda azul se formando'}, {t:m[15],p:m[16],c:m[14],n:5,alt:'Praia, horizonte e pássaros sobre o mar'}];
const html=`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0a0a0a">
  <title>${e(d.metadata.title)}</title>
  <meta name="description" content="${e(d.metadata.description)}">
  <meta name="author" content="Murilo Pinto Pereira">
  <meta property="og:title" content="${e(d.metadata.title)}">
  <meta property="og:description" content="${e(d.metadata.socialDescription)}">
  <meta property="og:type" content="website">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230a0a0a'/%3E%3Ctext x='5' y='25' fill='white' font-family='sans-serif' font-size='25' font-weight='700'%3EM%3C/text%3E%3C/svg%3E">
  <link rel="preload" href="assets/fontes/bebas-neue-regular.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="styles.css?v=19">
  <link rel="stylesheet" href="presentation.css?v=19">
  <script src="scene-design.js?v=19" defer></script>
  <link rel="stylesheet" href="touch-presentation.css?v=19">
  <script src="touch-presentation.js?v=19" defer></script>
  <script src="presentation.js?v=19" defer></script>
  <script src="surf-story.js?v=19" defer></script>
  <script src="script.js?v=19" defer></script>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header">
    <div class="header-start"><a class="header-home" href="#inicio" data-section-link>Murilo Pinto Pereira</a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" hidden>Menu <span aria-hidden="true">+</span></button></div>
    <div class="header-contacts" aria-label="Contato">${contacts}</div>
  </header>
  <dialog id="site-menu" aria-labelledby="menu-title">
    <div class="menu-top"><p id="menu-title" class="eyebrow">Navegação</p><button class="menu-close" autofocus type="button">Fechar <span aria-hidden="true">×</span></button></div>
    <nav class="dialog-nav" aria-label="Menu principal"><a class="nav-link" href="#inicio" data-section-link>Início</a>${nav}<a class="nav-link" href="#contato" data-section-link data-nav-index="06">Contato</a></nav>
    <div class="menu-contacts">${contacts}</div>
    <button class="motion-toggle" type="button" aria-pressed="false">Reduzir animações</button>
  </dialog>
  <nav class="desktop-nav" aria-label="Navegação principal">${nav}<a class="nav-link" href="#contato" data-section-link data-nav-index="06">Contato</a><button class="motion-toggle" type="button" aria-pressed="false">Reduzir animações</button></nav>
  <noscript><nav class="no-script-nav" aria-label="Navegação">${nav}</nav></noscript>
  <main id="conteudo" tabindex="-1">
    <section class="hero" id="inicio" aria-labelledby="intro-title">
      <div class="hero-inner"><div class="hero-copy">
        <h1 class="hero-title display" id="intro-title" tabindex="-1">${d.hero.map((s,i)=>`<span${i===2?' class="hero-role"':''}>${e(s)}</span>`).join('')}</h1>
        ${portfolioLink('Ver portfólio','portfolio-cta')}
      </div></div>
    </section>
    <section class="section" id="about" aria-label="Sobre Murilo">
      <div class="container">
        ${label(d.about.blocks[0],true)}
        <div class="about-row two-columns">
          <div class="about-media">${photo(6,'Mesa de trabalho com computador, materiais e plantas')}</div>
          ${u(`<p>${e(d.about.blocks[1])}</p>`,'P','about-intro')}
        </div>
        <div class="about-quote">${u(`<h2 class="display" tabindex="-1">${e(d.about.blocks[2])}</h2>`,'H')}${u(`<p class="about-signature eyebrow">${e(d.about.blocks[3])}</p>`)}</div>
        <div class="about-empty-row" aria-hidden="true"></div>
      </div>
    </section>
    <section class="section section--surface" id="skills" aria-labelledby="skills-title"><div class="container">
      ${label(d.skills.eyebrow)}${title(d.skills.title,'skills-title','skills-title')}
      <ul class="skills-grid">${d.skills.items.map(s=>`<li class="skill" data-unit="T"><span class="motion-target">${e(s)}</span><span class="draw-rule" aria-hidden="true"></span></li>`).join('')}</ul>
    </div></section>
    <section class="section" id="work" aria-labelledby="work-title"><div class="container">
      ${label(d.work.eyebrow)}${title(d.work.title,'work-title')}
      <div class="work-list">${d.work.items.map(j=>`<article class="work-item">
        <div class="work-identification" data-unit="T"><span class="draw-rule" aria-hidden="true"></span><div class="motion-target work-identification-grid"><div class="work-heading"><h3 class="work-title">${e(j.title)}</h3><p class="work-company">${e(j.company)}</p><p class="work-city">${e(j.location)}</p></div><p class="work-period eyebrow">${e(j.period)}</p></div></div>
        <div class="work-body">${j.description.split(/\n\s*\n/).map(p=>u(`<p class="work-description">${e(p)}</p>`)).join('')}${u(`<ul class="tags" aria-label="Áreas de atuação">${j.skills.map(s=>`<li class="tag">${e(s)}</li>`).join('')}</ul>`,'G')}</div>
      </article>`).join('')}</div>
    </div></section>
    <section class="section" id="writing" aria-labelledby="academic-title"><div class="container">
      ${label(d.academic.eyebrow)}${title(d.academic.title,'academic-title')}
      <div class="academic-list">${d.academic.items.map(c=>`<div class="academic-item" data-unit="T"><span class="draw-rule" aria-hidden="true"></span><h3 class="academic-title motion-target">${e(c.title)}</h3><p class="academic-institution motion-target">${e(c.institution)} — ${e(c.year)}</p></div>`).join('')}</div>
    </div></section>
    <section class="section section--surface" id="education" aria-labelledby="method-title"><div class="container">
      ${label(m[0])}${title(m[1],'method-title')}
      <div class="method-list">${steps.map((s,i)=>{
        const text=u(`<h3 class="method-title">${e(s.t)}</h3><p class="method-description">${e(s.p)}</p>`,'P','method-text');
        const image=`<figure class="method-media">${photo(s.n,s.alt)}<figcaption class="method-caption">${e(s.c)}</figcaption></figure>`;
        return `<article class="method-step two-columns${i<2?' method-step--text-first':''}">${i<2?text+image:image+text}</article>`;
      }).join('')}</div>
    </div></section>
  </main>
  <footer class="contact-footer" id="contato" aria-labelledby="contact-title"><div class="container">
    ${u('<h2 id="contact-title" class="display" tabindex="-1">Contato</h2>','H')}
    <div class="footer-actions"><a class="contact-primary" href="https://wa.me/5551997738316" ${external} aria-label="WhatsApp (abre em nova aba)">WhatsApp <span aria-hidden="true">↗</span></a><a href="mailto:murilo.pintopereira@gmail.com">E-mail</a>${portfolioLink('Ver portfólio')}</div>
    <a class="footer-email" href="mailto:murilo.pintopereira@gmail.com">murilo.pintopereira@gmail.com</a>
    <a class="back-top" href="#inicio" data-section-link>Voltar ao início <span aria-hidden="true">↑</span></a>
  </div></footer>
  <div class="scroll-story" aria-hidden="true">
    <div class="story-stage"><svg class="story-svg" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <g id="story-scene"><g id="story-wave" fill="#63899d"><path id="wave-mass" d="M-40 0C-43-13-32-29-21-29C-15-29-11-26-11-22C-24-28-28-10-12 0Z"/></g><g id="story-foam" fill="#63899d"><path d="M-17 0Q-14-8-8-5Q-3-13 3-6Q10-8 17 0Z"/></g><g id="story-rider" fill="#f5f5f3"><rect id="story-board" x="-17" y="-2" width="34" height="4" rx="2"/><g id="story-body"><g fill="none" stroke="#f5f5f3" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity=".65"><path id="arm-left"/><path id="leg-left"/></g><path id="story-torso"/><g fill="none" stroke="#f5f5f3" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path id="leg-right"/><path id="arm-right"/></g><circle id="story-head" r="4.8"/></g></g></g>
    </svg></div>
    <div class="story-track"><div class="story-progress"></div></div>
  </div>
</body>
</html>\n`;
const formation=html.match(/    <section class="section" id="writing"[\s\S]*?<\/section>/)[0];
const career=html.match(/    <section class="section" id="work"[\s\S]*?<\/section>/)[0];
const ordered=html.replace(career,'__CAREER__').replace(formation,career).replace('__CAREER__',formation);
fs.writeFileSync(new URL('../index.html',import.meta.url),ordered);
console.log('index.html atualizado com o conteúdo da referência.');
