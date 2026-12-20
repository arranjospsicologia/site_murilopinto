/* Carrossel móvel: o navegador acompanha o dedo; nenhuma fila de transições. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MuriloTouch=api;})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const motionReduced=(preference,system)=>preference==='reduce'||preference!=='full'&&system;
  function metrics(width,height,header,bottom){return{width,height,header,bottom,frame:Math.max(180,height-header-bottom),short:height<=620,landscape:width>height};}
  const positionAt=(left,width,count)=>clamp(left/Math.max(1,width),0,Math.max(0,count-1));
  // Funções da posição, não do tempo: parar ou inverter o dedo conserva o mesmo desenho.
  function dragMotion(delta,role='body',rank=0){
    const d=clamp(delta,-1,1),a=Math.abs(d),s=a*a*(3-2*a),r=clamp(rank/12);
    const travel={title:64,body:24,skill:40,photo:-28,context:16,detail:18}[role]??24;
    const ripple=Math.sin(Math.PI*a)*Math.sin(rank*.65)*3;
    return{x:-d*travel*(1+r*.35),y:role==='skill'?ripple:role==='title'?0:ripple*.45,
      opacity:1-s*(role==='photo'?.18:role==='context'?.18:.42+r*.12),
      scale:role==='photo'?1-.035*s:1,skew:role==='title'?d*1.4:0,light:Math.sin(Math.PI*a)*.24};
  }
  function dragWater(progress,width,height){
    const t=clamp(progress),w=Math.max(1,width),h=Math.max(1,height),pulse=Math.sin(Math.PI*t),x=(1-t)*w,a=Math.min(82,w*.2)*pulse,spread=(18+w*.055)*pulse;
    const curve=(offset,reverse=false)=>{
      const q=x+offset;
      return reverse?`L${q-a*.15} ${h}C${q+a} ${h*.8} ${q+a*1.15} ${h*.6} ${q} ${h*.45}C${q-a*.85} ${h*.3} ${q-a} ${h*.15} ${q+a*.15} 0`:
        `M${q+a*.15} 0C${q-a} ${h*.15} ${q-a*.85} ${h*.3} ${q} ${h*.45}C${q+a*1.15} ${h*.6} ${q+a} ${h*.8} ${q-a*.15} ${h}`;
    };
    return{opacity:Math.pow(Math.max(0,pulse),.8),x,spread,edge:curve(0),echo:curve(spread*.65),band:curve(-spread)+curve(spread,true)+'Z'};
  }
  function releaseIndex(start,position,velocity,count,cancelled=false){
    const base=Math.round(start),delta=position-start;
    const direction=cancelled?0:Math.abs(delta)>=.18?Math.sign(delta):Math.abs(velocity)>=1.1?Math.sign(velocity):0;
    return clamp(base+direction,0,count-1);
  }
  function progressArc(progress){
    const t=clamp(progress),angle=t*Math.PI*2-Math.PI/2,x=140+97*Math.cos(angle),y=140+97*Math.sin(angle);
    if(!t)return 'M140 43';
    if(t<=.5)return 'M140 43A97 97 0 0 1 '+x+' '+y;
    return 'M140 43A97 97 0 0 1 140 237A97 97 0 0 1 '+x+' '+y;
  }
  function methodProgressAt(panels,position){
    const methods=panels.filter(p=>p.kind==='method'),intro=panels.find(p=>p.kind==='planning')?.start??methods[0].start-1;
    const knots=[[intro,0],...Array.from({length:5},(_,step)=>[methods.filter(p=>p.methodIndex===step).at(-1).start,(step+1)/5])];
    let i=0;while(i<knots.length-2&&position>knots[i+1][0])i++;const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*clamp((position-a[0])/Math.max(.001,b[0]-a[0]));
  }
  function eligible(){return new URLSearchParams(location.search).get('touch')==='1'||matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);}
  function create({stage,chapters,design}){
    const root=document.documentElement;root.classList.add('native-scroll','native-carousel');
    const main=document.querySelector('main'),footer=chapters.at(-1),headerStart=document.querySelector('.header-start');
    const counter=document.createElement('span');counter.className='carousel-count';counter.setAttribute('aria-hidden','true');counter.textContent='01 / —';headerStart.append(counter);
    let geometry=null,angle=null,panels=[],cycle=null,sequence=null,host=null,overlay=null,timeline=null,water=null,bookmark=null,generation=0,paused=false,reduced=false;
    let frame=0,settleTimer=0,committed=-1,touching=false,mouse=null,focusOnSettle=false,pausedPosition=0,suppressClickUntil=0,announcement=null;
    const position=()=>host?positionAt(host.scrollLeft,host.clientWidth,panels.length):0;
    const progress=()=>position()/Math.max(1,panels.length-1);
    function changed(){window.dispatchEvent(new Event('murilo:carousel'));}
    function stopAnimations(p){p.animations?.forEach(a=>a.cancel());p.animations?.clear();p.map?.querySelectorAll('path').forEach(n=>{n.style.strokeDashoffset='0';});}
    function animate(p,node,keyframes,duration=900,delay=0,finished){
      if(reduced||typeof node?.animate!=='function'){finished?.();return;}
      let animation;try{animation=node.animate(keyframes,{duration,delay,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});}catch{finished?.();return;}
      p.animations.add(animation);animation.onfinish=()=>{finished?.();p.animations.delete(animation);animation.cancel();};animation.oncancel=()=>p.animations.delete(animation);
    }
    function decorate(p,first=false){
      stopAnimations(p);p.panel.dataset.entry=String(Number(p.panel.dataset.entry||0)+1);
      // O conteúdo já fica inteiro durante o gesto. Apenas os detalhes se desenham ao pousar.
      if(first&&p.kind==='hero')p.inner.querySelectorAll('.hero-title>span').forEach((n,i)=>animate(p,n,[{opacity:.55,transform:'translateX('+(i%2?-12:12)+'px)'},{opacity:1,transform:'none'}],700,i*50));
      if(p.map)p.map.querySelectorAll('path').forEach((n,i)=>animate(p,n,[{strokeDashoffset:1},{strokeDashoffset:0}],i?240:950,i?780:0,()=>{n.style.strokeDashoffset='0';}));
      p.visual?.querySelectorAll('.process-guides path').forEach(n=>animate(p,n,[{strokeDashoffset:1},{strokeDashoffset:0}],1000));
    }
    function smallHeight(){
      const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;width:0;height:100svh;top:0;left:0';document.body.append(probe);
      const height=probe.getBoundingClientRect().height;probe.remove();return Math.round(height||Math.min(innerHeight,window.visualViewport?.height||innerHeight));
    }
    function prepare(){
      const width=root.clientWidth,currentAngle=screen.orientation?.angle??window.orientation??0;
      const header=document.querySelector('.site-header').getBoundingClientRect().height,bottom=parseFloat(getComputedStyle(document.body).paddingBottom)||0;
      const height=!geometry||geometry.width!==width||angle!==currentAngle?smallHeight():geometry.height;
      geometry=metrics(width,height,header,bottom);angle=currentAngle;
      root.style.setProperty('--native-view-height',height+'px');root.style.setProperty('--native-frame-height',geometry.frame+'px');
      root.classList.toggle('native-short',geometry.short);root.classList.toggle('native-landscape',geometry.landscape);
      return[width,currentAngle,header,bottom,document.fonts?.status].join(':');
    }
    function beforeBuild(existingCycle){
      if(panels.length){const p=panels[Math.round(position())],peers=panels.filter(n=>n.chapter===p.chapter&&n.kind===p.kind&&n.methodIndex===p.methodIndex&&n.jobName===p.jobName);bookmark={chapter:p.chapter,kind:p.kind,methodIndex:p.methodIndex,jobName:p.jobName,index:peers.indexOf(p)};}
      cancelAnimationFrame(frame);clearTimeout(settleTimer);frame=0;settleTimer=0;panels.forEach(stopAnimations);mouse=null;touching=false;
      if(existingCycle)stage.append(existingCycle);
      host?.remove();overlay?.remove();sequence?.querySelector('.carousel-tools')?.remove();announcement?.remove();
      if(sequence){sequence.replaceWith(main,footer);sequence=null;}host=null;overlay=null;timeline=null;panels=[];committed=-1;
    }
    function labelFor(p){return(p.heading||p.inner.querySelector('h1,h2,h3')?.textContent||p.chapter.id).replace(/\s+/g,' ').trim();}
    function mount(nextPanels,nextCycle){
      panels=nextPanels;cycle=nextCycle;generation++;
      panels.forEach((p,i)=>{p.start=i;p.length=1;p.animations=new Set();});
      chapters.forEach(c=>c.style.setProperty('--chapter-distance','0px'));
      sequence=document.createElement('div');sequence.className='native-sequence';main.before(sequence);sequence.append(main,footer);
      host=document.createElement('div');host.className='native-stage';host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-roledescription','carrossel');host.setAttribute('aria-label','Apresentação de Murilo. Deslize para os lados');main.prepend(host);
      panels.forEach((p,i)=>{
        Object.assign(p.panel.style,{visibility:'visible',pointerEvents:'',clipPath:'none',webkitClipPath:'none',opacity:'1'});
        p.panel.classList.remove('is-native-active');p.panel.setAttribute('role','group');p.panel.setAttribute('aria-roledescription','slide');p.panel.setAttribute('aria-label',(i+1)+' de '+panels.length+' — '+labelFor(p));
        p.visual?.querySelector('.water-defs')?.remove();p.visual?.querySelector('.water-frame')?.style.removeProperty('clip-path');
        if(p.visual)p.visual.style.setProperty('--visual-progress','1');
        if(p.kind==='hero'){const hint=p.inner.querySelector('.scene-hint');if(hint)hint.innerHTML='<span>Deslize para o lado</span><svg class="hero-carousel-arrow" viewBox="0 0 72 24" aria-hidden="true" focusable="false"><path d="M2 12H68M59 3L68 12L59 21"/></svg>';}
        host.append(p.panel);
        const layers=[];
        const addLayers=(selector,role)=>p.inner.querySelectorAll(selector).forEach((node,rank)=>layers.push({node,role,rank}));
        addLayers('.scene-title .line-ink,.hero-title>span,.about-quote h2 .line-ink','title');
        addLayers('.scene-paragraph .line-ink','body');addLayers('.overview-skill','skill');
        addLayers('.career-context,.academic-item','context');
        addLayers('.scene-kicker,.portfolio-cta,.footer-actions,.footer-email,.back-top,.about-signature','detail');
        addLayers('.water-frame','photo');
        p.dragLayers=layers;p.dragDistance=null;
      });
      stage.querySelectorAll('.scene-gate-defs').forEach(n=>n.remove());
      overlay=document.createElement('div');overlay.className='carousel-overlay';overlay.setAttribute('aria-hidden','true');main.append(overlay);overlay.append(cycle);
      const ns='http://www.w3.org/2000/svg',waterSVG=document.createElementNS(ns,'svg');waterSVG.setAttribute('class','carousel-water');waterSVG.setAttribute('aria-hidden','true');
      waterSVG.innerHTML='<defs><linearGradient id="carousel-water-light" gradientUnits="userSpaceOnUse"><stop stop-color="#6294ab" stop-opacity="0"/><stop offset=".48" stop-color="#6fa5bc" stop-opacity=".23"/><stop offset=".52" stop-color="#badce8" stop-opacity=".28"/><stop offset="1" stop-color="#53849a" stop-opacity="0"/></linearGradient></defs><path class="carousel-water-band" fill="url(#carousel-water-light)"/><path class="carousel-water-echo"/><path class="carousel-water-edge"/>';
      overlay.prepend(waterSVG);water={svg:waterSVG,gradient:waterSVG.querySelector('linearGradient'),band:waterSVG.querySelector('.carousel-water-band'),edge:waterSVG.querySelector('.carousel-water-edge'),echo:waterSVG.querySelector('.carousel-water-echo')};
      const old=cycle.querySelector('circle.cycle-progress');if(old){const arc=document.createElementNS('http://www.w3.org/2000/svg','path');arc.setAttribute('class','cycle-progress');old.replaceWith(arc);}
      Object.assign(cycle.style,{opacity:'0',left:'0px',top:'0px',transformOrigin:'0 0'});
      const base=host.getBoundingClientRect();panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space,.planning-diagram-space');if(space){const r=space.getBoundingClientRect(),card=p.panel.getBoundingClientRect();p.diagramRect={left:r.left-card.left,top:r.top-base.top,width:r.width,height:r.height};}});
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));timeline=design.timeline(events,panels.find(p=>p.chapter.id==='education').start);overlay.append(timeline.box);
      const tools=document.createElement('div');tools.className='carousel-tools';
      for(const [text,delta]of [['Tela anterior',-1],['Próxima tela',1]]){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>goTo(Math.round(position())+delta));tools.append(b);}main.append(tools);
      announcement=document.createElement('p');announcement.className='carousel-announcement';announcement.setAttribute('role','status');announcement.setAttribute('aria-live','polite');announcement.setAttribute('aria-atomic','true');main.append(announcement);
      host.addEventListener('scroll',()=>{render();changed();armSettle();},{passive:true});host.addEventListener('scrollend',()=>settle());
      host.addEventListener('touchstart',()=>{touching=true;focusOnSettle=false;panels.forEach(stopAnimations);render();},{passive:true});
      const touchDone=e=>{touching=e.touches.length>0;if(!touching)armSettle();render();};host.addEventListener('touchend',touchDone,{passive:true});host.addEventListener('touchcancel',touchDone,{passive:true});
      host.addEventListener('pointerdown',mouseDown);host.addEventListener('pointermove',mouseMove);host.addEventListener('pointerup',()=>mouseDone(false));host.addEventListener('pointercancel',()=>mouseDone(true));host.addEventListener('lostpointercapture',()=>mouseDone(false));
      host.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();}},true);
      host.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;const actions={ArrowLeft:-1,ArrowRight:1};let index;if(e.key in actions)index=Math.round(position())+actions[e.key];else if(e.key==='Home')index=0;else if(e.key==='End')index=panels.length-1;else return;e.preventDefault();goTo(index,{focus:true});});
      let initial=0;if(bookmark){const entries=panels.filter(p=>p.chapter===bookmark.chapter&&p.kind===bookmark.kind&&p.methodIndex===bookmark.methodIndex&&p.jobName===bookmark.jobName),p=entries[Math.min(bookmark.index,entries.length-1)];if(p)initial=p.start;bookmark=null;}
      host.scrollLeft=initial*host.clientWidth;root.dataset.nativeLayout=String(generation);paint();settle(true);changed();
    }
    function goTo(index,{focus=false,instant=false}={}){
      if(!host)return;index=clamp(index,0,panels.length-1);focusOnSettle=focusOnSettle||focus;
      const distance=Math.abs(index-position());host.scrollTo({left:index*host.clientWidth,behavior:reduced||instant||distance>1.1?'instant':'smooth'});armSettle();render();changed();
    }
    function armSettle(){clearTimeout(settleTimer);settleTimer=setTimeout(()=>settle(),150);}
    function settle(first=false){
      clearTimeout(settleTimer);settleTimer=0;if(paused||touching||mouse||!host)return;
      const value=position(),index=Math.round(value);
      if(Math.abs(value-index)*host.clientWidth>1.25){goTo(index);return;}
      if(index!==committed){const previous=panels[committed];if(previous)stopAnimations(previous);committed=index;decorate(panels[index],first);announcement.textContent=labelFor(panels[index])+'. Tela '+(index+1)+' de '+panels.length;}
      host.dataset.phase='settled';
      if(focusOnSettle){const heading=panels[index].inner.querySelector('h1,h2,h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}focusOnSettle=false;}
      paint();changed();
    }
    function mouseDown(e){
      if(e.pointerType!=='mouse'||e.button!==0||paused||e.target.closest('a,button,input,textarea,select'))return;
      const start=position();focusOnSettle=false;host.scrollLeft=start*host.clientWidth;mouse={id:e.pointerId,x:e.clientX,start,last:start,time:performance.now(),velocity:0,moved:false};
      host.classList.add('is-dragging');host.setPointerCapture?.(e.pointerId);panels.forEach(stopAnimations);clearTimeout(settleTimer);e.preventDefault();render();
    }
    function mouseMove(e){
      if(!mouse||mouse.id!==e.pointerId)return;
      const now=performance.now(),value=positionAt(mouse.start*host.clientWidth+mouse.x-e.clientX,host.clientWidth,panels.length),dt=now-mouse.time;
      if(dt>0)mouse.velocity=(value-mouse.last)/dt*1000;mouse.last=value;mouse.time=now;mouse.moved=mouse.moved||Math.abs(e.clientX-mouse.x)>6;
      host.scrollLeft=value*host.clientWidth;render();changed();e.preventDefault();
    }
    function mouseDone(cancelled){
      if(!mouse)return;const gesture=mouse,value=position(),velocity=performance.now()-gesture.time>100?0:gesture.velocity;mouse=null;host.classList.remove('is-dragging');
      if(host.hasPointerCapture?.(gesture.id))host.releasePointerCapture(gesture.id);if(gesture.moved)suppressClickUntil=performance.now()+250;
      goTo(releaseIndex(gesture.start,value,velocity,panels.length,cancelled));
    }
    function paint(){
      if(!host||!panels.length)return;
      const value=position(),index=Math.round(value),from=Math.floor(value),to=Math.min(panels.length-1,from+1),t=value-from,a=panels[from],b=panels[to],width=host.clientWidth;
      panels.forEach((p,i)=>{
        const distance=reduced||Math.abs(i-value)>=1?0:i-value;if(p.dragDistance===distance)return;p.dragDistance=distance;
        for(const {node,role,rank}of p.dragLayers){const m=dragMotion(distance,role,rank);
          node.style.transform=distance===0?'none':`translate(${m.x.toFixed(3)}px,${m.y.toFixed(3)}px) skewX(${m.skew.toFixed(3)}deg) scale(${m.scale.toFixed(5)})`;node.style.opacity=m.opacity.toFixed(4);
          if(role==='photo'){node.style.setProperty('--drag-light',m.light.toFixed(4));node.style.setProperty('--drag-reflection',(-distance*75).toFixed(3)+'%');}
        }
      });
      const wash=dragWater(t,width,geometry.frame);water.svg.style.opacity=reduced?'0':wash.opacity.toFixed(4);
      if(!reduced&&wash.opacity>.001){water.svg.setAttribute('viewBox',`0 0 ${width} ${geometry.frame}`);water.band.setAttribute('d',wash.band);water.edge.setAttribute('d',wash.edge);water.echo.setAttribute('d',wash.echo);water.gradient.setAttribute('x1',wash.x-wash.spread);water.gradient.setAttribute('x2',wash.x+wash.spread);}
      panels.forEach((p,i)=>{const active=i===index;if(p.active!==active){p.panel.classList.toggle('is-native-active',active);p.panel.setAttribute('aria-hidden',String(!active));p.panel.inert=!active;p.active=active;}});
      counter.textContent=String(index+1).padStart(2,'0')+' / '+String(panels.length).padStart(2,'0');host.dataset.scene=panels[index].chapter.id;host.dataset.index=String(index);host.dataset.position=value.toFixed(4);
      host.dataset.phase=mouse||touching?'dragging':Math.abs(value-index)*width<=1.25?'settled':'moving';
      const isCareer=p=>['writing','work'].includes(p.chapter.id),careerA=isCareer(a),careerB=isCareer(b);
      timeline.box.style.opacity=careerA||careerB?'1':'0';
      if(careerA||careerB){const shift=careerA&&careerB?0:careerA?-t*width:(1-t)*width;timeline.box.style.transform='translateX('+shift+'px)';if(timeline.lastValue!==value){design.paintTimeline(timeline,value);timeline.lastValue=value;}const p=panels[index],current=timeline.events.findIndex(e=>p.jobName?e.name===p.jobName:e.start===p.start);if(current>=0)timeline.nodes.forEach((n,i)=>n.classList.toggle('is-current',i===current));}
      const methodA=a.chapter.id==='education',methodB=b.chapter.id==='education';
      if(methodA||methodB){
        const ra=a.diagramRect||b.diagramRect,rb=b.diagramRect||a.diagramRect,both=methodA&&methodB;
        const mix=k=>both?ra[k]+(rb[k]-ra[k])*t:(methodA?ra:rb)[k];
        const shift=both?0:methodA?-t*width:(1-t)*width,left=mix('left')+shift,top=mix('top'),w=mix('width'),h=mix('height');
        Object.assign(cycle.style,{opacity:'1',width:w+'px',height:h+'px',transform:'translate('+left+'px,'+top+'px)'});
        const overview=both?Number(a.kind==='planning')*(1-t)+Number(b.kind==='planning')*t:Number((methodA?a:b).kind==='planning');
        cycle.style.setProperty('--diagram-overview',overview);cycle.style.setProperty('--diagram-scale',w/280);
        const method=panels[index].chapter.id==='education'?panels[index]:methodA?a:b,step=method.methodIndex??0;
        const progressValue=methodProgressAt(panels,value);cycle.querySelector('.cycle-progress').setAttribute('d',progressArc(progressValue));cycle.querySelector('.cycle-arrow').style.opacity=progressValue>.999?1:0;cycle.dataset.progress=progressValue.toFixed(4);
        cycle.querySelector('.method-count').textContent=String(step+1).padStart(2,'0')+' / 05';cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===step);n.classList.toggle('is-done',i<step);});
      }else cycle.style.opacity='0';
    }
    function render(){if(paused||!host)return;if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint();});}
    function surfProgress(){
      if(!panels.length)return 0;const at=id=>panels.find(p=>p.chapter.id===id).start,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1),value=position();
      const knots=[[0,0],[at('skills'),.14],[at('work'),.35],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+.2,.87],[at('contato'),1]];
      let i=0;while(i<knots.length-2&&value>knots[i+1][0])i++;const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*clamp((value-a[0])/Math.max(.001,b[0]-a[0]));
    }
    return{isNative:true,isHorizontal:true,prepare,beforeBuild,mount,render,surfProgress,position,progress,
      viewportHeight:()=>geometry?.height||innerHeight,
      shouldMeasure:()=>!geometry||root.clientWidth!==geometry.width||(screen.orientation?.angle??window.orientation??0)!==angle,
      pause(value){paused=value;if(value){pausedPosition=position();cancelAnimationFrame(frame);clearTimeout(settleTimer);frame=0;touching=false;mouse=null;host?.classList.remove('is-dragging');panels.forEach(stopAnimations);}else if(host){host.scrollLeft=pausedPosition*host.clientWidth;goTo(Math.round(pausedPosition),{instant:true});}},
      setReduced(value){reduced=value;if(value)panels.forEach(stopAnimations);render();},
      navigate(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0],p=panels.find(p=>p.chapter===c);if(p)goTo(p.start);},
      anchorY(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0];return panels.find(p=>p.chapter===c)?.start||0;},
      focusTarget(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0],first=panels.find(p=>p.chapter===c),index=Math.round(position());return panels[index]===first&&Math.abs(position()-index)*host.clientWidth<1.25?first.inner.querySelector('h1,h2,h3'):null;},
      section(){return panels[Math.round(position())]?.chapter.id||'inicio';}
    };
  }
  return{eligible,motionReduced,metrics,positionAt,dragMotion,dragWater,releaseIndex,progressArc,methodProgressAt,create};
});
