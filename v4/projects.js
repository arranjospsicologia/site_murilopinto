/* Projeto aberto: peças em tamanho grande e o texto completo, sem sair do site. */
(()=>{
  'use strict';
  const viewer=document.querySelector('#project-viewer');
  const projects=[...document.querySelectorAll('#projects .project')];
  if(!viewer||typeof viewer.showModal!=='function'||!projects.length)return;
  const root=document.documentElement,find=selector=>viewer.querySelector(selector);
  const slides=find('.viewer-slides'),count=find('.viewer-count'),heading=find('#viewer-title'),next=find('.viewer-next');
  const steps=[...viewer.querySelectorAll('[data-step]')];
  let current=0,opener=null,overflow='',frame=0;
  const index=()=>Math.round(slides.scrollLeft/Math.max(1,slides.clientWidth));
  function status(){
    frame=0;const i=index(),total=slides.children.length;
    const text='Peça '+(i+1)+' de '+total;if(count.textContent!==text)count.textContent=text;
    steps.forEach(button=>{button.disabled=Number(button.dataset.step)<0?i<=0:i>=total-1;});
  }
  function go(i,instant=false){
    const last=slides.children.length-1,target=Math.max(0,Math.min(last,i));
    slides.scrollTo({left:target*slides.clientWidth,behavior:instant||root.classList.contains('motion-reduced')?'instant':'smooth'});
  }
  function fill(project,piece){
    current=projects.indexOf(project);
    const extra=project.querySelector('.project-extra'),images=[...project.querySelectorAll('.piece img'),...(extra?extra.content.querySelectorAll('img'):[])];
    slides.replaceChildren(...images.map((source,i)=>{
      const slide=document.createElement('div'),image=source.cloneNode(true);slide.className='viewer-slide';
      if(root.classList.contains('motion-reduced')&&image.dataset.still)image.src=image.dataset.still;
      image.loading=Math.abs(i-piece)<2?'eager':'lazy';image.draggable=false;
      if(Number(image.getAttribute('height'))>Number(image.getAttribute('width'))*2&&Number(image.getAttribute('width'))>600)slide.classList.add('is-tall');
      slide.append(image);return slide;
    }));
    heading.textContent=project.querySelector('.project-title').textContent;
    find('.viewer-text').replaceChildren(...[...project.querySelector('.project-text').children].map(n=>n.cloneNode(true)));
    find('.tags').replaceChildren(...[...project.querySelector('.tags').children].map(n=>n.cloneNode(true)));
    const link=project.querySelector('.project-behance');find('.viewer-behance').href=link.href;find('.viewer-behance').setAttribute('aria-label',link.getAttribute('aria-label'));
    next.textContent='Próximo projeto: '+projects[(current+1)%projects.length].querySelector('.project-title').textContent+' →';
    find('.viewer-body').scrollTop=0;find('.viewer-copy').scrollTop=0;
    go(piece,true);status();
  }
  function close(){if(!viewer.open)return;viewer.close();}
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-open-project]');if(!button||event.defaultPrevented)return;
    const project=projects.find(p=>p.dataset.project===button.dataset.openProject);if(!project)return;
    opener=button;overflow=root.style.overflow;root.style.overflow='hidden';viewer.showModal();fill(project,Number(button.dataset.piece)||0);
    heading.focus({preventScroll:true});
  });
  viewer.addEventListener('close',()=>{root.style.overflow=overflow;slides.replaceChildren();opener?.focus?.({preventScroll:true});opener=null;});
  find('.viewer-close').addEventListener('click',close);
  next.addEventListener('click',()=>{fill(projects[(current+1)%projects.length],0);heading.focus({preventScroll:true});});
  steps.forEach(button=>button.addEventListener('click',()=>go(index()+Number(button.dataset.step))));
  slides.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(status);},{passive:true});
  viewer.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();go(index()+(event.key==='ArrowRight'?1:-1));}});
  addEventListener('resize',()=>{if(viewer.open)go(index(),true);});
})();
