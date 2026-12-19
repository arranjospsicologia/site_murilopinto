/* Leitura nativa para toque: sticky local, medidas estáveis e nenhum scroll virtual. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MuriloTouch=api;})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  function metrics(width,height,header,bottom){
    const frame=Math.max(180,height-header-bottom);
    return{width,height,header,bottom,frame,stride:Math.max(340,frame*.82),hold:Math.max(90,height*.16),short:height<=620,landscape:width>height};
  }
  const extent=(count,m)=>m.frame+m.header+Math.max(0,count-1)*m.stride+m.hold;
  const panelAt=(y,start,count,stride)=>clamp(Math.floor((y-start)/stride+.5),0,count-1);
  function progressArc(progress){
    const t=clamp(progress),angle=t*Math.PI*2-Math.PI/2,x=140+97*Math.cos(angle),y=140+97*Math.sin(angle);
    if(!t)return 'M140 43';
    if(t<=.5)return 'M140 43A97 97 0 0 1 '+x+' '+y;
    return 'M140 43A97 97 0 0 1 140 237A97 97 0 0 1 '+x+' '+y;
  }
  function careerWipe(progress){
    const t=clamp(progress),level=108-116*t,a=5*Math.sin(Math.PI*t);
    const seam=[[0,level],[16,level-a],[34,level+a],[52,level-a*.7],[72,level+a*.6],[88,level-a*.4],[100,level]].map(([x,y])=>x+'% '+y+'%').join(',');
    return{incoming:'polygon('+seam+',100% 100%,0% 100%)',outgoing:'polygon(0% 0%,100% 0%,'+seam.split(',').reverse().join(',')+')'};
  }
  function methodProgress(step,y,first,last,stride){return (step+clamp((y-first+stride*.5)/Math.max(1,last-first+stride)))/5;}
  function advanceWipe(previous,goal,now){
    if(!previous)return{from:goal,to:goal,value:goal,start:now};
    const t=clamp((now-previous.start)/720),value=previous.from+(previous.to-previous.from)*t*t*(3-2*t);
    return previous.to===goal?{...previous,value}:{from:value,to:goal,value,start:now};
  }
  function eligible(){return new URLSearchParams(location.search).get('touch')==='1'||matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);}
  function create({stage,chapters,design}){
    const root=document.documentElement;
    root.classList.add('native-scroll');
    let geometry=null,angle=null,key='',groups=[],panels=[],cycle=null,bookmark=null,generation=0,paused=false,reduced=false,lastY=scrollY;
    let diagram=null,diagramGoal=null,diagramFrame=0,diagramTime=0,careerWrapper=null;
    const imageSeen=new Set(),entered=new WeakSet();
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
      key=[width,currentAngle,header,bottom,document.fonts?.status].join(':');return key;
    }
    function groupAt(y){let selected=groups[0];for(const group of groups)if(group.start<=y+geometry.header+geometry.frame*.32)selected=group;return selected;}
    function beforeBuild(existingCycle){
      if(groups.length){const g=groupAt(lastY),p=g.panels[g.current];bookmark={chapter:p.chapter,index:g.panels.filter(n=>n.chapter===p.chapter).indexOf(p)};}
      if(existingCycle)stage.append(existingCycle);
      groups.forEach(g=>{cancelAnimationFrame(g.wipeFrame);g.host.remove();});groups=[];
      if(careerWrapper){careerWrapper.replaceWith(...careerWrapper.querySelectorAll(':scope>section'));careerWrapper=null;}
      cancelAnimationFrame(diagramFrame);diagramFrame=0;
      diagram=null;diagramGoal=null;diagramTime=0;
    }
    function activate(group,index){
      if(group.current===index)return;
      group.current=index;
      group.panels.forEach((p,i)=>{const on=i===index;p.panel.style.clipPath='none';p.panel.classList.toggle('is-native-active',on);p.panel.setAttribute('aria-hidden',String(!on));p.panel.inert=!on;});
    }
    function enter(p){
      if(entered.has(p.panel))return;entered.add(p.panel);
      p.panel.classList.add('native-copy-arrival');
      if(p.skillList)p.skillList.classList.add('is-entering');
      if(p.map)p.map.classList.add('is-drawing');
      if(p.visual){const imageKey=p.chapter.id+':'+p.imageKey;if(!imageSeen.has(imageKey)){imageSeen.add(imageKey);p.panel.classList.add('native-photo-arrival');}}
    }
    function paintCareer(g,time){
      g.wipeFrame=0;if(paused||reduced)return;
      const goal=g.current>=g.boundary?1:0;
      if(g.current!==g.boundary-1&&g.current!==g.boundary){g.wipeMotion=advanceWipe(null,goal,time);return;}
      g.wipeMotion=advanceWipe(g.wipeMotion,goal,time);
      const t=g.wipeMotion.value,outgoing=g.panels[g.boundary-1],incoming=g.panels[g.boundary];
      if(t>0&&t<1){
        const wipe=careerWipe(t);
        outgoing.panel.classList.add('is-native-active');incoming.panel.classList.add('is-native-active');outgoing.panel.style.clipPath=wipe.outgoing;incoming.panel.style.clipPath=wipe.incoming;
        enter(outgoing);enter(incoming);
      }else{const visible=t===0?g.boundary-1:g.boundary;g.panels.forEach((p,i)=>{p.panel.classList.toggle('is-native-active',i===visible);p.panel.style.clipPath='none';});}
      if(t!==goal)g.wipeFrame=requestAnimationFrame(next=>paintCareer(g,next));
    }
    function mount(nextPanels,nextCycle){
      panels=nextPanels;cycle=nextCycle;generation++;
      for(const chapter of chapters){
        if(chapter.id==='work')continue;
        const career=chapter.id==='writing',members=career?[chapter,chapters.find(c=>c.id==='work')]:[chapter];
        const entries=panels.filter(p=>members.includes(p.chapter)),host=document.createElement('div');host.className='native-stage';host.dataset.layout=String(generation);
        const group={chapter,panels:entries,host,start:0,current:-1,timeline:null,career,boundary:career?entries.findIndex(p=>p.chapter.id==='work'):-1,wipeFrame:0,wipeMotion:advanceWipe(null,0,performance.now())};groups.push(group);
        const distance=chapter.id==='contato'?Math.max(geometry.height-geometry.bottom,geometry.frame+geometry.header):extent(entries.length,geometry);
        if(career){
          careerWrapper=document.createElement('div');careerWrapper.className='native-career';careerWrapper.style.height=distance+'px';careerWrapper.style.setProperty('--career-work-offset',group.boundary*geometry.stride+'px');chapter.before(careerWrapper);careerWrapper.append(host,...members);
          members[0].style.setProperty('--chapter-distance',group.boundary*geometry.stride+'px');members[1].style.setProperty('--chapter-distance',distance-group.boundary*geometry.stride+'px');
        }else{chapter.style.setProperty('--chapter-distance',distance+'px');chapter.append(host);}
        entries.forEach(p=>{
          p.panel.style.visibility='';p.panel.style.pointerEvents='';p.panel.style.clipPath='none';p.panel.style.opacity='1';
          p.visual?.querySelector('.water-defs')?.remove();p.visual?.querySelector('.water-frame')?.style.removeProperty('clip-path');
          if(p.visual)p.visual.style.setProperty('--visual-progress','1');
          host.append(p.panel);
        });
        activate(group,0);
      }
      for(const group of groups){group.start=group.chapter.getBoundingClientRect().top+scrollY;group.panels.forEach((p,i)=>{p.start=group.start+i*geometry.stride;p.length=geometry.stride;});}
      const methods=groups.find(g=>g.chapter.id==='education');methods.host.append(cycle);
      const old=cycle.querySelector('circle.cycle-progress');if(old){const arc=document.createElementNS('http://www.w3.org/2000/svg','path');arc.setAttribute('class','cycle-progress');old.replaceWith(arc);}
      Object.assign(cycle.style,{opacity:'1',left:'0px',top:'0px',width:'280px',height:'280px',transformOrigin:'0 0'});
      const base=methods.host.getBoundingClientRect();
      methods.panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space,.planning-diagram-space');if(space){const r=space.getBoundingClientRect();p.diagramRect={left:r.left-base.left,top:r.top-base.top,width:r.width,height:r.height};}});
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));
      for(const group of groups.filter(g=>g.career)){group.timeline=design.timeline(events,methods.start);group.timeline.box.style.opacity='1';group.host.append(group.timeline.box);}
      if(bookmark){const entries=panels.filter(p=>p.chapter===bookmark.chapter),p=entries[Math.min(bookmark.index,entries.length-1)];if(p){window.scrollTo({top:p.start,behavior:'instant'});lastY=p.start;}bookmark=null;}
      root.dataset.nativeLayout=String(generation);
      render(document.scrollingElement.scrollTop);
    }
    function paintDiagram(time){
      diagramFrame=0;if(paused||reduced||!diagramGoal)return;
      if(!diagram)diagram={...diagramGoal};
      diagram=design.followDiagram(diagram,diagramGoal,diagramTime?time-diagramTime:16);diagramTime=time;
      const d=diagram;
      cycle.style.width=d.width+'px';cycle.style.height=d.height+'px';cycle.style.transform='translate('+d.left+'px,'+d.top+'px)';
      cycle.style.setProperty('--diagram-overview',d.overview);cycle.style.setProperty('--diagram-scale',d.width/280);
      cycle.querySelector('.cycle-progress').setAttribute('d',progressArc(d.progress));cycle.querySelector('.cycle-arrow').style.opacity=d.progress>.999?1:0;
      cycle.dataset.progress=d.progress.toFixed(4);
      if(Object.keys(diagramGoal).some(k=>diagram[k]!==diagramGoal[k]))diagramFrame=requestAnimationFrame(paintDiagram);else diagramTime=0;
    }
    function render(y){
      if(paused||reduced||!groups.length)return;lastY=Math.max(0,y);
      const visibleTop=y-geometry.frame,visibleBottom=y+geometry.height;
      for(const g of groups){
        const selected=panelAt(y,g.start,g.panels.length,geometry.stride);activate(g,selected);
        if(g.career){cancelAnimationFrame(g.wipeFrame);paintCareer(g,performance.now());}
        if(g.start<=visibleBottom&&g.start+extent(g.panels.length,geometry)>=visibleTop)enter(g.panels[selected]);
        if(g.timeline&&groupAt(y)===g)design.paintTimeline(g.timeline,y);
      }
      const method=groups.find(g=>g.chapter.id==='education'),p=method.panels[method.current];
      if(p.diagramRect){
        const step=p.methodIndex??0,range=method.panels.filter(n=>n.methodIndex===step);
        const progress=p.kind==='planning'?0:methodProgress(step,y,range[0].start,range.at(-1).start,geometry.stride);
        diagramGoal={...p.diagramRect,opacity:1,overview:p.kind==='planning'?1:0,progress};
        cycle.querySelector('.method-count').textContent=String(step+1).padStart(2,'0')+' / 05';cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===step);n.classList.toggle('is-done',i<step);});
        if(!diagramFrame)diagramFrame=requestAnimationFrame(paintDiagram);
      }
    }
    function surfProgress(y){
      const at=id=>panels.find(p=>p.chapter.id===id).start,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1),end=at('contato');
      const knots=[[0,0],[at('skills'),.14],[at('work'),.35],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+geometry.stride*.2,.87],[end,1]];
      let i=0;while(i<knots.length-2&&y>knots[i+1][0])i++;const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*clamp((y-a[0])/Math.max(1,b[0]-a[0]));
    }
    return{isNative:true,prepare,beforeBuild,mount,render,surfProgress,
      viewportHeight:()=>geometry?.height||innerHeight,
      shouldMeasure:()=>!geometry||root.clientWidth!==geometry.width||(screen.orientation?.angle??window.orientation??0)!==angle,
      pause(value){paused=value;if(value){cancelAnimationFrame(diagramFrame);diagramFrame=0;groups.forEach(g=>{cancelAnimationFrame(g.wipeFrame);g.wipeFrame=0;});}else render(document.scrollingElement.scrollTop);},
      setReduced(value){reduced=value;if(value){cancelAnimationFrame(diagramFrame);diagramFrame=0;groups.forEach(g=>{cancelAnimationFrame(g.wipeFrame);g.wipeFrame=0;});}},
      anchorY(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0];return panels.find(p=>p.chapter===c)?.start||0;},
      focusTarget(target){const c=chapters.find(c=>c===target||c.contains(target))||chapters[0],first=panels.find(p=>p.chapter===c),g=groups.find(g=>g.panels.includes(first));return g?.panels[g.current]===first&&!g.wipeFrame?first.inner.querySelector('h1,h2,h3'):null;},
      section(y){const g=groupAt(y);return g?.panels[g.current]?.chapter.id||'inicio';}
    };
  }
  return{eligible,metrics,extent,panelAt,progressArc,careerWipe,methodProgress,advanceWipe,create};
});

