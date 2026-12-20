/* Toque: rolagem nativa, palco sticky estável e transições visíveis nos dois sentidos. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MuriloTouch=api;})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const motionReduced=(preference,system)=>preference==='reduce'||preference!=='full'&&system;
  function metrics(width,height,header,bottom){const frame=Math.max(180,height-header-bottom);return{width,height,header,bottom,frame,stride:Math.max(340,frame*.82),hold:Math.max(90,height*.16),short:height<=620,landscape:width>height};}
  const extent=(count,m)=>m.frame+m.header+Math.max(0,count-1)*m.stride+m.hold;
  const panelAt=(y,start,count,stride)=>clamp(Math.floor((y-start)/stride+.5),0,count-1);
  function sceneAt(panels,y,footerLead=0){let index=0;while(index<panels.length-1&&y+.75>=panels[index+1].start-(index+1===panels.length-1?footerLead:0))index++;return index;}
  function progressArc(progress){
    const t=clamp(progress),angle=t*Math.PI*2-Math.PI/2,x=140+97*Math.cos(angle),y=140+97*Math.sin(angle);
    if(!t)return 'M140 43';
    if(t<=.5)return 'M140 43A97 97 0 0 1 '+x+' '+y;
    return 'M140 43A97 97 0 0 1 140 237A97 97 0 0 1 '+x+' '+y;
  }
  function careerWipe(progress){
    const t=clamp(progress),level=108-116*t,a=4*Math.sin(Math.PI*t);
    const seam=[[0,level],[16,level-a],[34,level+a],[52,level-a*.7],[72,level+a*.6],[88,level-a*.4],[100,level]].map(([x,y])=>x+'% '+y+'%').join(',');
    return{incoming:'polygon('+seam+',100% 100%,0% 100%)',outgoing:'polygon(0% 0%,100% 0%,'+seam.split(',').reverse().join(',')+')'};
  }
  function sceneMasks(progress,direction){const mask=careerWipe(direction<0?1-progress:progress);return direction<0?{incoming:mask.outgoing,outgoing:mask.incoming}:mask;}
  function methodProgress(step,y,first,last,stride){return (step+clamp((y-first+stride*.5)/Math.max(1,last-first+stride)))/5;}
  function methodProgressAt(panels,p,y,footerThreshold=Infinity){
    if(p.kind!=='method')return 0;
    const step=p.methodIndex,range=panels.filter(n=>n.methodIndex===step),first=range[0],last=range.at(-1);
    const finish=step===4?Math.min(last.start+last.length*.7,footerThreshold):last.start+last.length;
    return(step+clamp((y-first.start)/Math.max(1,finish-first.start)))/5;
  }
  function advanceWipe(previous,goal,now,duration=720){
    if(!previous)return{from:goal,to:goal,value:goal,start:now};
    const t=clamp((now-previous.start)/duration),value=previous.from+(previous.to-previous.from)*t*t*(3-2*t);
    return previous.to===goal?{...previous,value}:{from:value,to:goal,value,start:now};
  }
  function advanceScene(previous,requested,now){
    const rest=(index,serial=0)=>({fromIndex:index,toIndex:index,from:0,to:0,value:0,start:now,serial});
    if(!previous)return rest(requested);
    let state={...previous,...advanceWipe(previous,previous.to,now,820)};
    if(state.value===state.to)state=rest(state.value===1?state.toIndex:state.fromIndex,state.serial);
    if(state.fromIndex===state.toIndex){
      return requested===state.fromIndex?state:{fromIndex:state.fromIndex,toIndex:requested,from:0,to:1,value:0,start:now,serial:state.serial+1};
    }
    if(requested===state.fromIndex||requested===state.toIndex)return{...state,...advanceWipe(state,requested===state.toIndex?1:0,now,820)};
    const dominant=state.value<.5?state.fromIndex:state.toIndex;
    return{fromIndex:dominant,toIndex:requested,from:0,to:1,value:0,start:now,serial:state.serial+1};
  }
  function eligible(){return new URLSearchParams(location.search).get('touch')==='1'||matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);}
  function create({stage,chapters,design}){
    const root=document.documentElement;root.classList.add('native-scroll');
    let geometry=null,angle=null,panels=[],cycle=null,sequence=null,host=null,timeline=null,bookmark=null,generation=0,paused=false,reduced=false,lastY=scrollY;
    let state=null,frame=0,diagram=null,diagramTime=0,serial=-1;
    const main=document.querySelector('main'),footer=chapters.at(-1);
    const footerLead=()=>geometry.stride*.25+Math.max(0,innerHeight-geometry.height);
    const requestedAt=y=>sceneAt(panels,y,footerLead());
    function stopAnimations(p){p.animations?.forEach(a=>a.cancel());p.animations?.clear();}
    function animate(p,node,keyframes,duration=1000,delay=0,finished){
      if(typeof node?.animate!=='function')return;
      let animation;try{animation=node.animate(keyframes,{duration,delay,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});}catch{finished?.();return;}p.animations.add(animation);
      animation.onfinish=()=>{finished?.();p.animations.delete(animation);animation.cancel();};animation.oncancel=()=>p.animations.delete(animation);
    }
    function enter(p,direction=1,other=null){
      if(!p||paused||reduced)return;
      stopAnimations(p);p.panel.dataset.entry=String(Number(p.panel.dataset.entry||0)+1);
      const sameJob=p.kind==='career'&&p.jobName===other?.jobName;
      const unchangedTitle=p.kind===other?.kind&&['career','course'].includes(p.kind);
      const title=p.inner.querySelector('.scene-title,.hero-title,.about-quote h2');
      if(!unchangedTitle&&p.kind!=='hero'){
        const lines=[...(title?.querySelectorAll('.line-ink')||[])];
        if(lines.length)lines.forEach((n,i)=>animate(p,n,[{opacity:.3,transform:'translateX('+direction*(i%2?-18:18)+'px)'},{opacity:1,transform:'none'}],1100,Math.min(i*55,220)));
        else animate(p,title,[{opacity:.35,transform:'translateX('+direction*20+'px)'},{opacity:1,transform:'none'}],1100);
      }
      p.inner.querySelectorAll('.scene-paragraph .line-ink').forEach((n,i)=>animate(p,n,[{opacity:.28,transform:'translateX('+direction*(p.kind==='about'?12:18)+'px)'},{opacity:1,transform:'none'}],1050,Math.min(i*32,240)));
      if(p.kind==='hero')p.inner.querySelectorAll('.hero-title>span').forEach((n,i)=>animate(p,n,[{opacity:.3,transform:'translateX('+direction*(i%2?-24:24)+'px)'},{opacity:1,transform:'none'}],1200,i*85));
      if(p.kind==='skills')p.skillList.querySelectorAll('.overview-skill').forEach((n,i)=>animate(p,n,[{opacity:.2,transform:'translateX('+(i%2?14:-14)+'px)'},{opacity:1,transform:'none'}],1450,i*65));
      if(!sameJob)p.inner.querySelectorAll('.career-context,.academic-item,.footer-actions,.footer-email,.back-top,.about-signature').forEach((n,i)=>animate(p,n,[{opacity:.35,transform:'translateX('+direction*-14+'px)'},{opacity:1,transform:'none'}],1000,i*65));
      if(p.map)p.map.querySelectorAll('path').forEach((n,i)=>animate(p,n,[{strokeDashoffset:1},{strokeDashoffset:0}],i?240:950,i?780:160,()=>{n.style.strokeDashoffset='0';}));
      const frameNode=p.visual?.querySelector('.water-frame');
      if(frameNode&&p.imageKey!==other?.imageKey){
        if(p.kind==='method'){
          const starts=['circle(8% at 50% 50%)','polygon(0% 0%,20% 0%,0% 40%)','inset(0% 42% 0% 42%)','inset(48% 48% 0% 0%)','inset(38% 0% 38% 0%)'];
          const ends=['circle(72% at 50% 50%)','polygon(0% 0%,220% 0%,0% 220%)','inset(0% 0% 0% 0%)','inset(0% 0% 0% 0%)','inset(0% 0% 0% 0%)'];
          animate(p,frameNode,[{clipPath:starts[p.methodIndex],opacity:.55},{clipPath:ends[p.methodIndex],opacity:1}],1150,100);
        }else animate(p,frameNode,[{opacity:.45},{opacity:1}],1050,120);
        frameNode.querySelectorAll('.process-guides path').forEach(n=>animate(p,n,[{strokeDashoffset:1},{strokeDashoffset:0}],1100,220));
      }
      const rule=p.mark?.querySelector('path');if(rule)animate(p,rule,[{strokeDashoffset:1},{strokeDashoffset:0}],1100,160);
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
      if(panels.length){const p=panels[requestedAt(lastY)],peers=panels.filter(n=>n.chapter===p.chapter&&n.kind===p.kind&&n.methodIndex===p.methodIndex&&n.jobName===p.jobName);bookmark={chapter:p.chapter,kind:p.kind,methodIndex:p.methodIndex,jobName:p.jobName,index:peers.indexOf(p)};}
      cancelAnimationFrame(frame);frame=0;panels.forEach(stopAnimations);
      if(existingCycle)stage.append(existingCycle);
      host?.remove();if(sequence){sequence.replaceWith(main,footer);sequence=null;}host=null;timeline=null;panels=[];state=null;diagram=null;diagramTime=0;serial=-1;
    }
    function mount(nextPanels,nextCycle){
      panels=nextPanels;cycle=nextCycle;generation++;
      let cursor=0;
      for(const chapter of chapters){
        const entries=panels.filter(p=>p.chapter===chapter),start=cursor;
        entries.forEach(p=>{p.start=cursor;p.length=geometry.stride*(p.duration||1);cursor+=p.length;p.animations=new Set();});
        chapter.style.setProperty('--native-start',start+'px');chapter.style.setProperty('--chapter-distance',(chapter===footer?geometry.height-geometry.bottom:cursor-start)+'px');
      }
      const end=panels.find(p=>p.chapter===footer).start;
      sequence=document.createElement('div');sequence.className='native-sequence';sequence.style.height=end+geometry.height-geometry.bottom+'px';
      host=document.createElement('div');host.className='native-stage';host.setAttribute('aria-label','Apresentação de Murilo');
      main.before(sequence);sequence.append(main,footer);main.prepend(host);main.style.setProperty('--native-main-height',end+geometry.height-geometry.bottom+'px');
      panels.forEach(p=>{
        p.panel.style.visibility='';p.panel.style.pointerEvents='';p.panel.style.clipPath='none';p.panel.style.webkitClipPath='none';p.panel.style.opacity='1';
        p.visual?.querySelector('.water-defs')?.remove();p.visual?.querySelector('.water-frame')?.style.removeProperty('clip-path');
        if(p.visual)p.visual.style.setProperty('--visual-progress','1');host.append(p.panel);
      });
      stage.querySelectorAll('.scene-gate-defs').forEach(n=>n.remove());host.append(cycle);
      const old=cycle.querySelector('circle.cycle-progress');if(old){const arc=document.createElementNS('http://www.w3.org/2000/svg','path');arc.setAttribute('class','cycle-progress');old.replaceWith(arc);}
      Object.assign(cycle.style,{opacity:'0',left:'0px',top:'0px',width:'280px',height:'280px',transformOrigin:'0 0'});
      const base=host.getBoundingClientRect();panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space,.planning-diagram-space');if(space){const r=space.getBoundingClientRect();p.diagramRect={left:r.left-base.left,top:r.top-base.top,width:r.width,height:r.height};}});
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));timeline=design.timeline(events,panels.find(p=>p.chapter.id==='education').start);host.append(timeline.box);
      if(bookmark){const entries=panels.filter(p=>p.chapter===bookmark.chapter&&p.kind===bookmark.kind&&p.methodIndex===bookmark.methodIndex&&p.jobName===bookmark.jobName),p=entries[Math.min(bookmark.index,entries.length-1)];if(p){window.scrollTo({top:Math.ceil(p.start),behavior:'instant'});lastY=p.start;}bookmark=null;}
      lastY=document.scrollingElement.scrollTop;state=advanceScene(null,requestedAt(lastY),performance.now());serial=state.serial;
      root.dataset.nativeLayout=String(generation);draw(performance.now());enter(panels[state.fromIndex]);
    }
    function show(p,on,clip='none',accessible=false){
      if(p.active!==on){p.panel.classList.toggle('is-native-active',on);p.active=on;}
      if(p.mask!==clip){p.panel.style.clipPath=clip;p.panel.style.webkitClipPath=clip;p.mask=clip;}
      if(p.accessible!==accessible){p.panel.style.pointerEvents=accessible?'auto':'none';p.panel.setAttribute('aria-hidden',String(!accessible));p.panel.inert=!accessible;p.accessible=accessible;}
    }
    function draw(time){
      if(!state)return false;
      const outgoing=panels[state.fromIndex],incoming=panels[state.toIndex],moving=state.fromIndex!==state.toIndex;
      const direction=state.toIndex>=state.fromIndex?1:-1,mask=moving?sceneMasks(state.value,direction):null;
      const destination=state.to===1?state.toIndex:state.fromIndex;
      panels.forEach((p,i)=>{
        const on=i===state.fromIndex||moving&&i===state.toIndex;
        show(p,on,moving&&on?(i===state.fromIndex?mask.outgoing:mask.incoming):'none',i===destination);
        if(!on&&p.animations.size)stopAnimations(p);
      });
      host.dataset.scene=panels[destination].chapter.id;host.dataset.phase=moving?'transition':'settled';host.dataset.progress=state.value.toFixed(4);
      const isCareer=p=>['writing','work'].includes(p.chapter.id),alpha=moving?(isCareer(outgoing)?1-state.value:0)+(isCareer(incoming)?state.value:0):Number(isCareer(outgoing));
      timeline.box.style.opacity=alpha;if(alpha&&timeline.lastY!==lastY){design.paintTimeline(timeline,lastY);timeline.lastY=lastY;}
      const p=panels[destination],method=p.chapter.id==='education',fallback=panels.find(n=>n.diagramRect),rect=p.diagramRect||diagram||fallback.diagramRect;
      const goal={left:rect.left,top:rect.top,width:rect.width,height:rect.height,opacity:Number(method),overview:p.kind==='planning'?1:0,progress:method?methodProgressAt(panels,p,lastY,panels.at(-1).start-footerLead()):p.chapter===footer?1:diagram?.progress||0};
      if(!diagram)diagram={...goal};diagram=design.followDiagram(diagram,goal,diagramTime?time-diagramTime:16);diagramTime=time;
      const d=diagram;Object.assign(cycle.style,{opacity:String(d.opacity),width:d.width+'px',height:d.height+'px',transform:'translate('+d.left+'px,'+d.top+'px)'});
      cycle.style.setProperty('--diagram-overview',d.overview);cycle.style.setProperty('--diagram-scale',d.width/280);
      cycle.querySelector('.cycle-progress').setAttribute('d',progressArc(d.progress));cycle.querySelector('.cycle-arrow').style.opacity=d.progress>.999?1:0;cycle.dataset.progress=d.progress.toFixed(4);
      if(method){const step=p.methodIndex??0;cycle.querySelector('.method-count').textContent=String(step+1).padStart(2,'0')+' / 05';cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===step);n.classList.toggle('is-done',i<step);});}
      return moving||Object.keys(goal).some(k=>diagram[k]!==goal[k]);
    }
    function tick(time){
      frame=0;if(paused||reduced||!panels.length)return;
      state=advanceScene(state,requestedAt(lastY),time);
      if(state.serial!==serial){serial=state.serial;enter(panels[state.toIndex],state.toIndex>state.fromIndex?1:-1,panels[state.fromIndex]);}
      if(draw(time))frame=requestAnimationFrame(tick);else diagramTime=0;
    }
    function render(y){if(paused||reduced||!panels.length)return;lastY=Math.max(0,y);if(!frame)frame=requestAnimationFrame(tick);}
    function surfProgress(y){
      const at=id=>panels.find(p=>p.chapter.id===id).start,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1),end=Math.min(at('contato'),Math.max(1,document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight));
      const knots=[[0,0],[at('skills'),.14],[at('work'),.35],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+lastMethod.length*.2,.87],[end,1]];
      let i=0;while(i<knots.length-2&&y>knots[i+1][0])i++;const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*clamp((y-a[0])/Math.max(1,b[0]-a[0]));
    }
    return{isNative:true,prepare,beforeBuild,mount,render,surfProgress,
      viewportHeight:()=>geometry?.height||innerHeight,
      shouldMeasure:()=>!geometry||root.clientWidth!==geometry.width||(screen.orientation?.angle??window.orientation??0)!==angle,
      pause(value){paused=value;if(value){cancelAnimationFrame(frame);frame=0;panels.forEach(p=>p.animations?.forEach(a=>a.pause()));}else{panels.forEach(p=>p.animations?.forEach(a=>a.play()));render(document.scrollingElement.scrollTop);}},
      setReduced(value){reduced=value;if(value){cancelAnimationFrame(frame);frame=0;panels.forEach(stopAnimations);}},
      anchorY(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0];return Math.ceil(panels.find(p=>p.chapter===c)?.start||0);},
      focusTarget(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0],first=panels.find(p=>p.chapter===c);return state?.fromIndex===state?.toIndex&&panels[state.fromIndex]===first?first.inner.querySelector('h1,h2,h3'):null;},
      section(){const i=state?(state.value<.5?state.fromIndex:state.toIndex):0;return panels[i]?.chapter.id||'inicio';}
    };
  }
  return{eligible,motionReduced,metrics,extent,panelAt,sceneAt,progressArc,careerWipe,sceneMasks,methodProgress,methodProgressAt,advanceWipe,advanceScene,create};
});
