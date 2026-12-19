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
  function eligible(){return new URLSearchParams(location.search).get('touch')==='1'||matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);}
  function create({stage,chapters,design}){
    const root=document.documentElement;
    root.classList.add('native-scroll');
    let geometry=null,angle=null,key='',groups=[],panels=[],cycle=null,bookmark=null,generation=0,paused=false,reduced=false,lastY=scrollY;
    let diagram=null,diagramGoal=null,diagramFrame=0,diagramTime=0;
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
      if(groups.length){const g=groupAt(lastY);bookmark={chapter:g.chapter,index:g.current};}
      if(existingCycle)stage.append(existingCycle);
      groups.forEach(g=>g.host.remove());groups=[];
      cancelAnimationFrame(diagramFrame);diagramFrame=0;
    }
    function activate(group,index){
      if(group.current===index)return;
      group.current=index;
      group.panels.forEach((p,i)=>{const on=i===index;p.panel.classList.toggle('is-native-active',on);p.panel.setAttribute('aria-hidden',String(!on));p.panel.inert=!on;});
    }
    function enter(p){
      if(entered.has(p.panel))return;entered.add(p.panel);
      p.panel.classList.add('native-copy-arrival');
      if(p.skillList)p.skillList.classList.add('is-entering');
      if(p.map)p.map.classList.add('is-drawing');
      if(p.visual){const imageKey=p.chapter.id+':'+p.imageKey;if(!imageSeen.has(imageKey)){imageSeen.add(imageKey);p.panel.classList.add('native-photo-arrival');}}
    }
    function mount(nextPanels,nextCycle){
      panels=nextPanels;cycle=nextCycle;generation++;
      for(const chapter of chapters){
        const entries=panels.filter(p=>p.chapter===chapter),host=document.createElement('div');host.className='native-stage';host.dataset.layout=String(generation);
        const group={chapter,panels:entries,host,start:0,current:-1,timeline:null};groups.push(group);
        chapter.style.setProperty('--chapter-distance',(chapter.id==='contato'?Math.max(geometry.height-geometry.bottom,geometry.frame+geometry.header):extent(entries.length,geometry))+'px');
        entries.forEach(p=>{
          p.panel.style.visibility='';p.panel.style.pointerEvents='';p.panel.style.clipPath='none';p.panel.style.opacity='1';
          p.visual?.querySelector('.water-defs')?.remove();p.visual?.querySelector('.water-frame')?.style.removeProperty('clip-path');
          if(p.visual)p.visual.style.setProperty('--visual-progress','1');
          host.append(p.panel);
        });
        chapter.append(host);activate(group,0);
      }
      for(const group of groups){group.start=group.chapter.offsetTop;group.panels.forEach((p,i)=>{p.start=group.start+i*geometry.stride;p.length=geometry.stride;});}
      const methods=groups.find(g=>g.chapter.id==='education');methods.host.append(cycle);
      Object.assign(cycle.style,{opacity:'1',left:'0px',top:'0px',width:'280px',height:'280px',transformOrigin:'0 0'});
      const base=methods.host.getBoundingClientRect();
      methods.panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space,.planning-diagram-space');if(space){const r=space.getBoundingClientRect();p.diagramRect={left:r.left-base.left,top:r.top-base.top,width:r.width,height:r.height};}});
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));
      for(const group of groups.filter(g=>['writing','work'].includes(g.chapter.id))){group.timeline=design.timeline(events,methods.start);group.timeline.box.style.opacity='1';group.host.append(group.timeline.box);}
      if(bookmark){const g=groups.find(g=>g.chapter===bookmark.chapter);if(g){const y=g.start+Math.min(bookmark.index,g.panels.length-1)*geometry.stride;window.scrollTo({top:y,behavior:'instant'});lastY=y;}bookmark=null;}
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
      cycle.querySelector('.cycle-progress').style.strokeDashoffset=1-d.progress;cycle.querySelector('.cycle-arrow').style.opacity=d.progress>.97?1:0;
      if(Object.keys(diagramGoal).some(k=>diagram[k]!==diagramGoal[k]))diagramFrame=requestAnimationFrame(paintDiagram);else diagramTime=0;
    }
    function render(y){
      if(paused||reduced||!groups.length)return;lastY=Math.max(0,y);
      const visibleTop=y-geometry.frame,visibleBottom=y+geometry.height;
      for(const g of groups){
        const selected=panelAt(y,g.start,g.panels.length,geometry.stride);activate(g,selected);
        if(g.start<=visibleBottom&&g.start+extent(g.panels.length,geometry)>=visibleTop)enter(g.panels[selected]);
        if(g.timeline&&['writing','work'].includes(groupAt(y).chapter.id))design.paintTimeline(g.timeline,y);
      }
      const method=groups.find(g=>g.chapter.id==='education'),p=method.panels[method.current];
      if(p.diagramRect){
        const step=p.methodIndex??0,range=method.panels.filter(n=>n.methodIndex===step);
        const progress=p.kind==='planning'?0:(step+clamp((y-range[0].start)/Math.max(1,range.at(-1).start+geometry.stride*.7-range[0].start)))/5;
        diagramGoal={...p.diagramRect,opacity:1,overview:p.kind==='planning'?1:0,progress};
        cycle.querySelector('.method-count').textContent=String(step+1).padStart(2,'0')+' / 05';cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===step);n.classList.toggle('is-done',i<step);});
        if(!diagramFrame)diagramFrame=requestAnimationFrame(paintDiagram);
      }
    }
    function surfProgress(y){
      const at=id=>groups.find(g=>g.chapter.id===id).start,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1),end=at('contato');
      const knots=[[0,0],[at('skills'),.14],[at('work'),.35],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+geometry.stride*.2,.87],[end,1]];
      let i=0;while(i<knots.length-2&&y>knots[i+1][0])i++;const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*clamp((y-a[0])/Math.max(1,b[0]-a[0]));
    }
    return{isNative:true,prepare,beforeBuild,mount,render,surfProgress,
      viewportHeight:()=>geometry?.height||innerHeight,
      shouldMeasure:()=>!geometry||root.clientWidth!==geometry.width||(screen.orientation?.angle??window.orientation??0)!==angle,
      pause(value){paused=value;if(value){cancelAnimationFrame(diagramFrame);diagramFrame=0;}else render(document.scrollingElement.scrollTop);},
      setReduced(value){reduced=value;if(value){cancelAnimationFrame(diagramFrame);diagramFrame=0;}},
      anchorY(target){const c=target.closest('main>section,footer')||chapters[0];return groups.find(g=>g.chapter===c)?.start||0;},
      focusTarget(target){const c=target?.closest('main>section,footer')||chapters[0],g=groups.find(g=>g.chapter===c);return g?.current===0?g.panels[0].inner.querySelector('h1,h2,h3'):null;},
      section(y){return groupAt(y)?.chapter.id||'inicio';}
    };
  }
  return{eligible,metrics,extent,panelAt,create};
});

