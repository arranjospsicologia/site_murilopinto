(() => {
  'use strict';
  const root=document.documentElement,header=document.querySelector('.site-header');
  const dialog=document.querySelector('#site-menu'),menuButton=document.querySelector('.menu-toggle');
  const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const story=document.querySelector('.scroll-story'),stage=document.querySelector('.story-stage'),progress=document.querySelector('.story-progress');
  const presentation=window.MuriloPresentation?.create();
  const links=[...document.querySelectorAll('[data-section-link]')],units=presentation?[]:[...document.querySelectorAll('[data-unit],[data-water]')];
  let preference='system';try{preference=localStorage.getItem('murilo-motion')||'system';}catch{}
  let reduced=false,frame=0,geometryDirty=true,observer,positions=[],sectionPositions=[];
  let headerHeight=0,normalBottom=0,stageHeight=0,width=0,maxScroll=1,trigger=0,compact=false;
  let previousY=window.scrollY,menuLock=null,pendingNavigation=0;
  const scene=window.MuriloSurf?.create(story),shown=new WeakSet();
  const sections=[...document.querySelectorAll('main>section[id],footer[id]')];
  const bodyStyle=()=>({position:document.body.style.position,top:document.body.style.top,width:document.body.style.width,overflow:document.body.style.overflow});
  const scrollY=()=>document.scrollingElement.scrollTop;
  function reveal(unit,instant=false){
    if(instant)unit.classList.add('is-settled');
    if(shown.has(unit))return;
    unit.classList.add(unit.hasAttribute('data-water')?'water-revealed':'is-revealed');
    shown.add(unit);observer?.unobserve(unit.querySelector('.unit-sentinel'));
  }
  function revealDestination(target){
    const y=target.getBoundingClientRect().top+scrollY();
    positions.forEach(({unit,top,bottom})=>{if(bottom>=y-headerHeight&&top<=y+innerHeight)reveal(unit,true);});
    const enclosing=target.closest('[data-unit],[data-water]');if(enclosing)reveal(enclosing,true);
  }
  function setMotion(){
    reduced=window.MuriloTouch?.motionReduced?.(preference,systemMotion.matches)??(preference==='reduce'||systemMotion.matches);root.classList.toggle('motion-reduced',reduced);root.classList.toggle('motion-full',preference==='full'&&!reduced);presentation?.setReduced(reduced);
    document.querySelectorAll('.motion-toggle').forEach(button=>{button.removeAttribute('aria-pressed');button.textContent=reduced?'Ativar animações':'Reduzir animações';button.disabled=false;button.title=reduced?'Ativar os movimentos neste site':'Reduzir os movimentos neste site';});
    if(reduced)units.forEach(unit=>reveal(unit,true));schedule(true);
  }
  function rebuildObserver(){
    observer?.disconnect();if(!('IntersectionObserver' in window)||reduced)return;
    const bottom=Math.max(0,innerHeight-trigger);
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)reveal(entry.target.parentElement);}),{rootMargin:`-${Math.round(headerHeight)}px 0px -${Math.round(bottom)}px 0px`,threshold:0});
    units.forEach(unit=>{if(!shown.has(unit))observer.observe(unit.querySelector('.unit-sentinel'));});
  }
  function measure(){
    if(menuLock)return;
    headerHeight=header.getBoundingClientRect().height;root.style.setProperty('--header-height',`${headerHeight}px`);
    stageHeight=parseFloat(getComputedStyle(root).getPropertyValue('--story-height'));normalBottom=parseFloat(getComputedStyle(document.body).paddingBottom);width=stage.clientWidth;
    const available=presentation?.isNative?presentation.viewportHeight():window.visualViewport?.height||innerHeight,normalSpace=available-headerHeight-normalBottom;
    if(normalSpace<320)compact=true;else if(normalSpace>=352)compact=false;root.classList.toggle('story-compact',compact);
    if(!reduced||presentation?.isHorizontal)presentation?.measure();
    maxScroll=Math.max(1,document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight);
    const y=scrollY(),occupied=reduced||compact?4+Math.max(0,normalBottom-stageHeight):normalBottom;
    trigger=headerHeight+Math.max(1,innerHeight-headerHeight-occupied)*.8;
    positions=units.map(unit=>{const rect=unit.getBoundingClientRect();return{unit,top:rect.top+y,bottom:rect.bottom+y};});
    sectionPositions=sections.map(section=>({id:section.id,top:section.getBoundingClientRect().top+y}));
    rebuildObserver();geometryDirty=false;
  }
  function update(){
    frame=0;if(menuLock)return;if(geometryDirty)measure();if(presentation?.isNative)maxScroll=Math.max(1,document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight);
    const y=scrollY(),p=presentation?.isHorizontal?presentation.progress():Math.max(0,Math.min(1,y/maxScroll)),jumped=Math.abs(y-previousY)>innerHeight*.65;
    positions.forEach(({unit,top,bottom})=>{if(!shown.has(unit)&&top<=y+trigger)reveal(unit,jumped||bottom<y+headerHeight||reduced);});
    let active='inicio';for(const s of sectionPositions){if(s.top<=y+headerHeight+100)active=s.id;}
    if(presentation&&(!reduced||presentation.isHorizontal)){presentation.render(y);active=presentation.section(y);}
    links.forEach(link=>{const match=link.hash===`#${active}`;link.classList.toggle('is-active',match);if(match)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    progress.style.transform=`scaleX(${p})`;if(scene&&!reduced&&!compact){const wave=presentation?.surfWave(y);scene.render(presentation?presentation.surfProgress(y):p,width,stageHeight,p,wave&&{...wave,contact:p*wave.ratio});}previousY=y;
  }
  function schedule(dirty=false){if(dirty)geometryDirty=true;if(!frame)frame=requestAnimationFrame(()=>{try{update();}catch(error){failOpen(error);}});}
  function failOpen(error){observer?.disconnect();units.forEach(unit=>unit.classList.remove('is-prepared','water-prepared'));root.classList.remove('story-ready','cinematic');console.error('Não foi possível ativar os efeitos.',error);}
  function openMenu(){
    if(dialog.open)return;pendingNavigation++;presentation?.pause(true);menuLock={y:scrollY(),styles:bodyStyle()};
    Object.assign(document.body.style,{position:'fixed',top:`-${menuLock.y}px`,width:'100%',overflow:'hidden'});dialog.showModal();menuButton.setAttribute('aria-expanded','true');
  }
  function closeMenu(restoreFocus=true){
    if(!menuLock)return;const lock=menuLock;dialog.close();Object.assign(document.body.style,lock.styles);window.scrollTo({top:lock.y,behavior:'instant'});menuLock=null;presentation?.pause(false);menuButton.setAttribute('aria-expanded','false');if(restoreFocus)menuButton.focus({preventScroll:true});schedule(true);
  }
  function navigate(target,hash){
    closeMenu(false);measure();revealDestination(target);
    const anchor=target.matches('main')?target:target.querySelector('.section-label')||target.querySelector('h1,h2')||target;
    const horizontal=presentation?.isHorizontal,desired=presentation&&(!reduced||horizontal)?presentation.anchorY(target):Math.max(0,Math.min(maxScroll,anchor.getBoundingClientRect().top+scrollY()-headerHeight-24));
    if(location.hash!==hash)history.pushState(null,'',hash);const token=++pendingNavigation;
    if(horizontal)presentation.navigate(target);else window.scrollTo({top:desired,behavior:reduced?'instant':'smooth'});
    let stable=0,last=-1;
    function settle(){if(token!==pendingNavigation)return;const current=horizontal?presentation.position():scrollY();stable=Math.abs(last-current)<(horizontal ? .002 : .5)?stable+1:0;last=current;if(stable>=5){const heading=presentation&&(!reduced||horizontal)?presentation.focusTarget(target):target.matches('h1,h2,h3,main')?target:target.querySelector('h1,h2,h3');if(presentation&&(!reduced||horizontal)&&!heading){requestAnimationFrame(settle);return;}if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}schedule(true);return;}requestAnimationFrame(settle);}
    requestAnimationFrame(settle);
  }
  try{
    units.forEach(unit=>{
      const sentinel=document.createElement('span');sentinel.className='unit-sentinel';sentinel.setAttribute('aria-hidden','true');unit.prepend(sentinel);
      if(unit.hasAttribute('data-water')){const cover=document.createElement('div');cover.className='photo-curtain';cover.setAttribute('aria-hidden','true');cover.innerHTML='<svg viewBox="0 0 100 8" preserveAspectRatio="none"><path d="M0 0H100V3C82 8 70 0 51 4S18 8 0 3Z"/></svg>';unit.append(cover);}
    });
    measure();const y=scrollY();
    units.forEach(unit=>{const pos=positions.find(item=>item.unit===unit);if(pos.top<=y+trigger)reveal(unit,true);else unit.classList.add(unit.hasAttribute('data-water')?'water-prepared':'is-prepared');});
    setMotion();if(scene)root.classList.add('story-ready');menuButton.hidden=false;
    menuButton.addEventListener('click',openMenu);dialog.querySelector('.menu-close').addEventListener('click',()=>closeMenu());
    dialog.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
    dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right)closeMenu();}});
    document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const target=document.getElementById(link.hash.slice(1));if(!target)return;event.preventDefault();navigate(target,link.hash);});
    dialog.querySelectorAll('a:not([href^="#"])').forEach(link=>link.addEventListener('click',()=>closeMenu(false)));
    document.querySelectorAll('.motion-toggle').forEach(button=>button.addEventListener('click',()=>{preference=reduced?'full':'reduce';try{localStorage.setItem('murilo-motion',preference);}catch{}setMotion();}));
    systemMotion.addEventListener('change',setMotion);window.addEventListener('scroll',()=>schedule(),{passive:true});
    window.addEventListener('murilo:carousel',()=>schedule());
    window.addEventListener('resize',()=>{if(presentation?.isNative&&!presentation.shouldMeasure()){schedule();return;}if(matchMedia('(min-width:1200px) and (min-height:650px)').matches&&dialog.open)closeMenu();schedule(true);});
    window.addEventListener('pageshow',()=>schedule(true));
    window.addEventListener('popstate',()=>{pendingNavigation++;const target=document.getElementById(location.hash.slice(1));if(target)navigate(target,location.hash);else schedule(true);});
    // Uma ação do visitante interrompe a transferência de foco da navegação anterior.
    window.addEventListener('wheel',()=>{pendingNavigation++;},{passive:true});
    window.addEventListener('touchstart',()=>{pendingNavigation++;},{passive:true});
    window.addEventListener('pointerdown',()=>{pendingNavigation++;},{passive:true});
    window.addEventListener('keydown',event=>{if(['Tab','Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' '].includes(event.key))pendingNavigation++;});
    window.visualViewport?.addEventListener('resize',()=>schedule(!presentation?.isNative));
    document.querySelectorAll('img').forEach(img=>img.addEventListener('load',()=>schedule(true),{once:true}));document.fonts?.ready.then(()=>{schedule(true);const target=document.getElementById(location.hash.slice(1));if(target&&pendingNavigation===0&&performance.getEntriesByType('navigation')[0]?.type==='navigate')navigate(target,location.hash);});
    if('ResizeObserver' in window){const ro=new ResizeObserver(()=>schedule(true));ro.observe(header);ro.observe(document.querySelector('main'));ro.observe(document.querySelector('footer'));}
    document.addEventListener('focusin',event=>{
      if(menuLock||root.classList.contains('cinematic')||header.contains(event.target)||event.target.matches('main')||event.target.closest('.desktop-nav'))return;
      const unit=event.target.closest('[data-unit],[data-water]');if(unit)reveal(unit,true);
      const r=event.target.getBoundingClientRect();let occupied=reduced||compact?4:normalBottom;
      if(r.height>innerHeight-headerHeight-occupied-32){root.classList.add('story-compact');compact=true;occupied=4;}
      const delta=r.top<headerHeight+16?r.top-headerHeight-16:r.bottom>innerHeight-occupied-16?r.bottom-innerHeight+occupied+16:0;
      if(delta)window.scrollBy({top:delta,behavior:'instant'});
    });
    schedule(true);
  }catch(error){failOpen(error);}
})();
