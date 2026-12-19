/* Cenas fixas: o scroll controla a montagem, nunca desloca a página visual. */
window.MuriloPresentation={
opacity(change,stagger,outgoing){const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};return outgoing?1-smooth((change-stagger*.25)/(.5-stagger*.25)):smooth((change-.5-stagger*.25)/(.5-stagger*.25));},
create(){
  const root=document.documentElement;root.classList.add('cinematic');
  const stage=document.createElement('div');stage.className='presentation-stage';stage.setAttribute('aria-label','Apresentação de Murilo');
  document.body.append(stage);
  const chapters=[...document.querySelectorAll('main>section,footer')];
  let panels=[],starts=[],stride=800,reduced=false,key='',active=-1;
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const clone=node=>{const c=node.cloneNode(true);c.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));c.removeAttribute('id');c.querySelectorAll('[data-unit],[data-water]').forEach(n=>{n.removeAttribute('data-unit');n.removeAttribute('data-water')});return c};
  const title=text=>{const h=document.createElement('h2');h.className='scene-title display';h.textContent=text;return h};
  function add(chapter,nodes,kind='text'){
    const panel=document.createElement('article');panel.className=`scroll-panel scene-${kind}`;
    panel.setAttribute('aria-hidden','true');panel.inert=true;
    const inner=document.createElement('div');inner.className='scene-inner';
    const label=document.createElement('p');label.className='scene-kicker eyebrow';label.textContent=chapter.id==='inicio'?'':chapter.querySelector('.section-label')?.textContent.trim()||'Contato';
    inner.append(label,...nodes);panel.append(inner);stage.append(panel);
    panels.push({panel,inner,chapter});return inner;
  }
  function text(chapter,heading,value){
    // Paginação pelo espaço real disponível: nenhum parágrafo fica cortado.
    let words=value.trim().split(/\s+/);
    while(words.length){
      const p=document.createElement('p');p.className='scene-paragraph';
      const inner=add(chapter,[title(heading),p]);
      let low=1,high=words.length,best=1;
      while(low<=high){const mid=(low+high)>>1;p.textContent=words.slice(0,mid).join(' ');if(inner.scrollHeight<=stage.clientHeight-48){best=mid;low=mid+1}else high=mid-1;}
      p.textContent=words.splice(0,best).join(' ');
    }
  }
  function build(){
    stage.replaceChildren();panels=[];
    for(const chapter of chapters){
      const id=chapter.id;
      if(id==='work'||id==='education')add(chapter,[title(chapter.querySelector('.section-title').textContent)]);
      if(id==='inicio'){add(chapter,[clone(chapter.querySelector('.hero-title')),clone(chapter.querySelector('.portfolio-cta'))],'hero');}
      if(id==='about'){
        add(chapter,[title('Sobre Murilo'),clone(chapter.querySelector('.photo-frame'))],'photo');
        text(chapter,'Sobre Murilo',chapter.querySelector('.about-intro').textContent);
        add(chapter,[clone(chapter.querySelector('.about-quote'))],'quote');
      }
      if(id==='skills'){
        const items=[...chapter.querySelectorAll('.skill')];
        const count=stage.clientHeight<500?4:6;
        for(let i=0;i<items.length;i+=count){const list=document.createElement('ul');list.className='skills-grid';list.append(...items.slice(i,i+count).map(clone));add(chapter,[title('Habilidades'),list]);}
      }
      if(id==='work')for(const job of chapter.querySelectorAll('.work-item')){
        const name=job.querySelector('.work-company').textContent;
        add(chapter,[title(name),clone(job.querySelector('.work-identification'))],'job');
        for(const p of job.querySelectorAll('.work-description'))text(chapter,name,p.textContent);
        add(chapter,[title(name),clone(job.querySelector('.tags'))],'job');
      }
      if(id==='writing')for(const course of chapter.querySelectorAll('.academic-item'))add(chapter,[title('Formação acadêmica'),clone(course)],'course');
      if(id==='education')for(const method of chapter.querySelectorAll('.method-step')){
        add(chapter,[title(method.querySelector('.method-title').textContent),clone(method.querySelector('figure'))],'photo');
        text(chapter,method.querySelector('.method-title').textContent,method.querySelector('.method-description').textContent);
      }
      if(id==='contato')add(chapter,[title('Contato'),clone(chapter.querySelector('.footer-actions')),clone(chapter.querySelector('.footer-email')),clone(chapter.querySelector('.back-top'))],'contact');
    }
    panels.forEach(({inner})=>{
      inner.querySelectorAll('img').forEach(img=>{img.loading='eager'});
      const photo=inner.querySelector('.photo-frame');
      if(photo){const overflow=inner.scrollHeight-(stage.clientHeight-48);if(overflow>0){photo.style.height=`${Math.max(40,photo.getBoundingClientRect().height-overflow-2)}px`;photo.style.aspectRatio='auto';}}
    });
    active=-1;
  }
  function measure(){
    if(reduced)return;
    const next=[innerWidth,innerHeight,getComputedStyle(root).getPropertyValue('--header-height'),document.fonts?.status].join(':');
    if(next!==key){key=next;build();}
    stride=Math.max(600,innerHeight*.95);starts=[];let count=0;
    chapters.forEach(chapter=>{
      const amount=panels.filter(p=>p.chapter===chapter).length;
      starts.push({chapter,index:count,y:count*stride});
      chapter.style.setProperty('--chapter-distance',`${amount*stride}px`);count+=amount;
    });
    // A última cena fica no fim do percurso, sem uma tela vazia depois dela.
    const last=chapters.at(-1);last.style.setProperty('--chapter-distance',`${stride+innerHeight-parseFloat(getComputedStyle(document.body).paddingBottom)}px`);
  }
  function render(y){
    if(reduced)return;
    const q=Math.max(0,Math.min(panels.length-1,y/stride)),index=Math.floor(q),phase=q-index;
    const change=smooth((phase-.70)/.30);
    panels.forEach(({panel,inner},i)=>{
      const outgoing=i===index,incoming=i===index+1;
      const visible=outgoing||incoming&&change>0;
      panel.style.visibility=visible?'visible':'hidden';
      const selected=i===(change>.5?index+1:index);
      panel.inert=!selected;panel.setAttribute('aria-hidden',String(!selected));
      if(!visible)return;
      [...inner.children,...inner.querySelectorAll('.skill,.work-heading>*,.tag,.academic-item>*')].forEach((node,j)=>{
        const stagger=Math.min(j*.045,.16);
        const a=window.MuriloPresentation.opacity(change,stagger,outgoing);
        node.style.opacity=a;
        node.style.transform=`translateX(${(1-a)*(outgoing?-18:24)}px) scale(${.99+a*.01})`;
      });
      panel.style.pointerEvents=selected?'auto':'none';
    });active=change>.5?Math.min(index+1,panels.length-1):index;
  }
  return {
    measure,render,
    setReduced(value){reduced=value;root.classList.toggle('cinematic',!value);if(value)chapters.forEach(c=>c.style.removeProperty('--chapter-distance'));else key='';},
    anchorY(target){const c=target.closest('main>section,footer')||chapters[0];return starts.find(s=>s.chapter===c)?.y||0;},
    focusTarget(){return panels[active]?.inner.querySelector('h1,h2,h3')},
    section(y){let id='inicio';for(const s of starts)if(s.y<=y+1)id=s.chapter.id;return id;}
  };
}};
