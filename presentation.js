/* Maré: composição editorial e gestos distintos; surfista continua independente. */
window.MuriloPresentation={
  opacity(change,stagger,outgoing){const s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};return outgoing?1-s((change-stagger*.2)/(.5-stagger*.2)):s((change-.5-stagger*.2)/(.5-stagger*.2));},
  water(reveal){const y=1.08-1.16*reveal,a=.075*Math.sin(Math.PI*reveal);return `M0 1.1V${y}C.18 ${y-a} .32 ${y+a} .52 ${y}S.84 ${y-a} 1 ${y}V1.1Z`;},
  shore(reveal){const y=1.08-1.16*reveal,a=.075*Math.sin(Math.PI*reveal);return `M0 -.1V${y}C.18 ${y-a} .32 ${y+a} .52 ${y}S.84 ${y-a} 1 ${y}V-.1Z`;},
  create(){
    const root=document.documentElement;root.classList.add('cinematic');
    const stage=document.createElement('div');stage.className='presentation-stage';stage.setAttribute('aria-label','Apresentação de Murilo');document.body.append(stage);
    const main=document.querySelector('main'),formation=document.querySelector('#writing'),work=document.querySelector('#work');
    main.insertBefore(formation,work);
    const chapters=[...document.querySelectorAll('main>section,footer')],design=window.MuriloSceneDesign;
    let timeline,cycle,methodRanges=[],maxTravel=1;
    const svgNS='http://www.w3.org/2000/svg';
    let panels=[],starts=[],stride=800,reduced=false,key='',active=-1,raf=0,position=scrollY,target=scrollY,clock=0,paused=false;
    const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    const clone=node=>{const c=node.cloneNode(true);[c,...c.querySelectorAll('*')].forEach(n=>{n.removeAttribute('id');n.removeAttribute('data-unit');n.removeAttribute('data-water')});return c};
    const title=text=>{const h=document.createElement('h2');h.className='scene-title display';h.textContent=text;return h};
    const indexFor=c=>Math.max(0,chapters.indexOf(c));
    function add(chapter,nodes,kind='text',image=null,caption=''){
      const panel=document.createElement('article');panel.className=`scroll-panel scene-${kind}${image?' scene-composed':''}`;panel.setAttribute('aria-hidden','true');panel.inert=true;if(chapter.id==='writing'||chapter.id==='work')panel.dataset.timeline='true';
      const inner=document.createElement('div');inner.className='scene-inner';
      const label=document.createElement('p');label.className='scene-kicker eyebrow';
      const source=chapter.querySelector('.section-label')?.textContent.trim()||'Contato';
      const heading=nodes.find(n=>n.matches('h1,h2'))?.textContent.trim();
      label.textContent=chapter.id==='inicio'?'':`${String(indexFor(chapter)).padStart(2,'0')} / ${source.toLowerCase()===heading?.toLowerCase()?'':source}`;
      inner.append(label,...nodes);panel.append(inner);stage.append(panel);
      const gateSVG=document.createElementNS(svgNS,'svg');gateSVG.setAttribute('class','scene-gate-defs');gateSVG.setAttribute('aria-hidden','true');
      const gateClip=document.createElementNS(svgNS,'clipPath');gateClip.id='scene-gate-'+panels.length;gateClip.setAttribute('clipPathUnits','objectBoundingBox');
      const gatePath=document.createElementNS(svgNS,'path');gateClip.append(gatePath);gateSVG.append(gateClip);stage.append(gateSVG);
      let visual,waterPath,img;
      if(image){
        visual=document.createElement('figure');visual.className='scene-visual';
        const frame=document.createElement('div');frame.className='water-frame';img=clone(image);img.loading='eager';frame.append(img);
        const defs=document.createElementNS(svgNS,'svg');defs.classList.add('water-defs');defs.setAttribute('aria-hidden','true');
        const clip=document.createElementNS(svgNS,'clipPath');clip.id=`tide-${panels.length}`;clip.setAttribute('clipPathUnits','objectBoundingBox');waterPath=document.createElementNS(svgNS,'path');clip.append(waterPath);defs.append(clip);frame.style.clipPath=`url(#${clip.id})`;visual.append(defs,frame);
        if(kind==='hero'){const hint=document.createElement('p');hint.className='scene-hint';hint.textContent='Role para explorar';inner.append(hint);}
        if(caption){const c=document.createElement('figcaption');c.textContent=caption;visual.append(c);}
        inner.append(visual);
      }
      const mark=document.createElement('div');mark.className='tide-rule';mark.setAttribute('aria-hidden','true');
      mark.innerHTML='<svg viewBox="0 0 120 12"><path pathLength="1" d="M0 8C24 8 28 1 50 3S90 11 120 4"/></svg>';inner.append(mark);
      const p={duration:1,gatePath,gateId:gateClip.id,panel,inner,chapter,kind,heading,imageKey:image?.getAttribute('src'),visual,waterPath,img,mark};panels.push(p);return p;
    }
    function text(chapter,heading,value,kind='text',image=null,caption=''){
      const words=value.trim().split(/\s+/);
      while(words.length){
        const p=document.createElement('p');p.className='scene-paragraph';const entry=add(chapter,[title(heading),p],kind,image,caption);
        if(kind==='method'){const space=document.createElement('div');space.className='method-diagram-space';entry.inner.insertBefore(space,entry.mark);}
        lines(entry.inner.querySelector('.scene-title'));
        const style=getComputedStyle(entry.panel),limit=Math.min(entry.inner.clientHeight,stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));
        let low=1,high=words.length,best=1;
        while(low<=high){const mid=(low+high)>>1;p.textContent=words.slice(0,mid).join(' ');lines(p);if(entry.inner.scrollHeight<=limit+1){best=mid;low=mid+1}else high=mid-1;}
        const remainder=words.length-best;if(remainder>0&&remainder<Math.min(8,best*.4))best-=Math.ceil((best-remainder)/2);
        p.textContent=words.splice(0,best).join(' ');
      }
    }
    function career(chapter,job){
      const name=job.querySelector('.work-company').textContent.trim(),role=job.querySelector('.work-title').textContent.trim();
      const period=job.querySelector('.work-period').textContent.trim(),city=job.querySelector('.work-city').textContent.trim();
      const words=[...job.querySelectorAll('.work-description')].map(p=>p.textContent.trim()).join(' ').split(/\s+/);
      let first=true;
      while(words.length){
        const aside=document.createElement('aside');aside.className='career-context';
        const company=document.createElement('h3');company.className='career-company';company.textContent=name;
        const jobRole=document.createElement('p');jobRole.className='career-role';jobRole.textContent=role;
        const meta=document.createElement('p');meta.className='career-meta';meta.textContent=period+' · '+city;
        const tags=clone(job.querySelector('.tags'));tags.classList.add('career-tags');aside.append(company,jobRole,meta,tags);
        const details=document.createElement('div');details.className='career-details';const p=document.createElement('p');p.className='scene-paragraph';details.append(p);
        const entry=add(chapter,[title('EXPERIÊNCIAS PROFISSIONAIS'),aside,details],'career');entry.jobName=name;
        if(first){entry.event={year:period,name};first=false;}
        lines(entry.inner.querySelector('.scene-title'));
        const limit=entry.inner.clientHeight;let low=1,high=words.length,best=1;
        while(low<=high){const mid=(low+high)>>1;p.textContent=words.slice(0,mid).join(' ');lines(p);if(entry.inner.scrollHeight<=limit+1){best=mid;low=mid+1}else high=mid-1;}
        const remainder=words.length-best;if(remainder>0&&remainder<Math.min(8,best*.4))best-=Math.ceil((best-remainder)/2);
        p.textContent=words.splice(0,best).join(' ');
      }
    }
    function lines(node){
      const value=node.textContent,words=value.trim().split(/\s+/);if(words.length<2)return;
      node.replaceChildren();const spans=words.map(word=>{const s=document.createElement('span');s.textContent=word;s.className='measure-word';node.append(s,document.createTextNode(' '));return s});
      const widest=Math.max(...spans.map(s=>s.getBoundingClientRect().width));
      if(widest>node.clientWidth&&node.matches('h2,h3'))node.style.fontSize=Math.max(18,parseFloat(getComputedStyle(node).fontSize)*node.clientWidth/widest*.98)+'px';
      const groups=[];let top=-Infinity;
      spans.forEach(s=>{const y=s.offsetTop;if(Math.abs(y-top)>3){groups.push([]);top=y;}groups.at(-1).push(s.textContent)});
      node.replaceChildren();groups.forEach((group,i)=>{const line=document.createElement('span');line.className='motion-line';const ink=document.createElement('span');ink.className='line-ink';ink.textContent=group.join(' ');line.append(ink);node.append(line,document.createTextNode(' '));});
      node.setAttribute('aria-label',value.trim());node.querySelectorAll('.motion-line').forEach(n=>n.setAttribute('aria-hidden','true'));
    }
    function build(){
      stage.replaceChildren();panels=[];
      for(const chapter of chapters){
        const id=chapter.id;
        if(id==='inicio')add(chapter,[clone(chapter.querySelector('.hero-title')),clone(chapter.querySelector('.portfolio-cta'))],'hero',document.querySelector('#education .method-step:nth-child(4) img'));
        if(id==='about'){
          text(chapter,'Sobre Murilo',chapter.querySelector('.about-intro').textContent,'about',chapter.querySelector('img'));
          add(chapter,[clone(chapter.querySelector('.about-quote'))],'quote');
        }
        if(id==='skills'){
          const names=[...chapter.querySelectorAll('.skill')].map(n=>n.textContent);
          const entry=add(chapter,[title('HABILIDADES'),design.skills(names)],'skills');entry.duration=1.6;
        }
        if(id==='work'){
          for(const job of [...chapter.querySelectorAll('.work-item')].reverse())career(chapter,job);
        }
        if(id==='writing')for(const course of chapter.querySelectorAll('.academic-item')){
          const entry=add(chapter,[title('FORMAÇÃO ACADÊMICA'),clone(course)],'course');
          entry.event={year:course.querySelector('.academic-institution').textContent.match(/\d{4}/)?.[0]||'',name:course.querySelector('.academic-title').textContent.split('\n')[0]};
          if(/AUSTRÁLIA/.test(course.textContent))entry.inner.insertBefore(design.australia(),entry.mark);
        }
        if(id==='education'){
          add(chapter,[title(chapter.querySelector('.section-title').textContent),design.planning()],'planning');
          for(const method of chapter.querySelectorAll('.method-step'))text(chapter,method.querySelector('.method-title').textContent,method.querySelector('.method-description').textContent,'method',method.querySelector('img'),method.querySelector('figcaption').textContent);
        }
        if(id==='contato')add(chapter,[title('Contato'),clone(chapter.querySelector('.footer-actions')),clone(chapter.querySelector('.footer-email')),clone(chapter.querySelector('.back-top'))],'contact');
      }
      panels.forEach(p=>{
        if(p.kind==='method')p.methodIndex=Number(p.visual.querySelector('figcaption').textContent.match(/\d+/)[0])-1;
        if(p.kind==='quote'){
          const quote=p.inner.querySelector('.about-quote h2'),style=getComputedStyle(p.panel),limit=stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
          let size=parseFloat(getComputedStyle(quote).fontSize);
          while(p.inner.scrollHeight>limit&&size>18){size--;quote.style.fontSize=size+'px';}
        }
        p.inner.querySelectorAll('.scene-title,.scene-paragraph,.about-quote h2,.academic-title').forEach(lines);
        p.targets=[...p.inner.children].filter(n=>n!==p.visual&&n!==p.mark);
        p.inks=[...p.inner.querySelectorAll('.line-ink')];
        p.map=p.inner.querySelector('.australia-map');
        p.skillList=p.inner.querySelector('.skills-overview');
        p.items=[...p.inner.querySelectorAll('.work-heading>*,.academic-institution,.hero-title>span')];
      });
      cycle=design.cycle();stage.append(cycle);active=-1;
    }
    function measure(){
      if(reduced)return;
      const next=[innerWidth,innerHeight,getComputedStyle(root).getPropertyValue('--header-height'),document.fonts?.status].join(':');
      if(next!==key){key=next;build();}
      stride=Math.max(650,innerHeight*1.05);starts=[];let count=0;
      chapters.forEach(chapter=>{
        starts.push({chapter,index:count,y:count*stride});let amount=0;
        panels.filter(p=>p.chapter===chapter).forEach(p=>{p.start=count*stride;p.length=p.duration*stride;count+=p.duration;amount+=p.duration;});
        chapter.style.setProperty('--chapter-distance',amount*stride+'px');
      });
      const stageRect=stage.getBoundingClientRect();panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space');if(space){const r=space.getBoundingClientRect();p.diagramRect={left:r.left-stageRect.left,top:r.top-stageRect.top,width:r.width,height:r.height};}});
      maxTravel=panels.at(-1).start;
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));
      if(timeline)timeline.box.remove();timeline=design.timeline(events,starts.find(s=>s.chapter.id==='education').y);stage.append(timeline.box);
      methodRanges=Array.from({length:5},(_,i)=>{const group=panels.filter(p=>p.methodIndex===i);return{start:group[0].start,end:group.at(-1).start+group.at(-1).length,finish:group.at(-1).start+group.at(-1).length*.70};});
      chapters.at(-1).style.setProperty('--chapter-distance',`${stride+innerHeight-parseFloat(getComputedStyle(document.body).paddingBottom)}px`);
    }
    function paint(y){
      if(reduced)return;
      let index=0;while(index<panels.length-1&&y>=panels[index+1].start)index++;
      const phase=Math.max(0,Math.min(1,(y-panels[index].start)/panels[index].length)),threshold=panels[index].kind==='skills'?.90:.52,change=index===panels.length-1?0:smooth((phase-threshold)/(1-threshold));
      panels.forEach((p,i)=>{
        const outgoing=i===index,incoming=i===index+1,visible=outgoing||incoming&&change>0;
        p.panel.style.visibility=visible?'visible':'hidden';
        const selected=i===(change>.5?index+1:index);p.panel.inert=!selected;p.panel.setAttribute('aria-hidden',String(!selected));p.panel.style.pointerEvents=selected?'auto':'none';
        if(!visible){p.map?.classList.remove('is-drawing');p.skillList?.classList.remove('is-entering');return;}
        if(p.skillList&&selected)p.skillList.classList.add('is-entering');
        const other=panels[outgoing?i+1:i-1],career=['identity','work','tags'],shared=p.heading&&other?.heading===p.heading&&(other?.kind===p.kind||career.includes(p.kind)&&career.includes(other?.kind));
        const tidal=other&&['writing','work'].includes(p.chapter.id)&&['writing','work'].includes(other.chapter.id)&&p.chapter!==other.chapter;
        p.panel.classList.toggle('is-tidal',Boolean(tidal));
        p.panel.style.clipPath=tidal?'url(#'+p.gateId+')':'none';
        if(tidal)p.gatePath.setAttribute('d',outgoing?window.MuriloPresentation.shore(change):window.MuriloPresentation.water(change));
        const a=tidal?1:window.MuriloPresentation.opacity(change,0,outgoing),entry=incoming?(1-a):0,exit=outgoing?(1-a):0;
        p.targets.forEach(node=>{
          const persistent=!tidal&&((shared&&(node.matches('.scene-title')||node.matches('.scene-kicker')))||(p.jobName&&p.jobName===other?.jobName&&node.matches('.career-context')));
          const sectionLabel=tidal&&node.matches('.scene-title,.scene-kicker');
          node.style.opacity=node===p.skillList&&incoming?1:sectionLabel?window.MuriloPresentation.opacity(change,0,outgoing):persistent?(outgoing?1:0):a;
          node.style.transform='none';
        });
        p.inks.forEach((ink,j)=>{
          const heading=ink.closest('h1,h2,h3'),hold=tidal||(shared&&ink.closest('.scene-title'));
          if(hold){ink.style.transform='none';ink.style.opacity='1';return;}
          const delay=Math.min((j%9)*.025,.16),f=outgoing?smooth(Math.min(1,exit*(1+delay))):smooth(Math.max(0,(a-delay)/(1-delay)));
          const amount=outgoing?f:1-f;
          let x=0,yy=0,rotation=0;
          if(p.kind==='quote'){yy=amount*(outgoing?-14:34);rotation=amount*(outgoing?-.35:.6);}
          else if(p.kind==='course'){yy=amount*(outgoing?-18:26);}
          else if(heading){x=amount*(outgoing?-24:42);yy=amount*(outgoing?-7:4);}
          else{x=amount*(outgoing?8:0);yy=amount*(outgoing?-5:15);}
          ink.style.transform=`translate3d(${x}px,${yy}px,0) rotate(${rotation}deg)`;
          ink.style.opacity=outgoing?1-f:f;
        });
        if(p.map&&selected&&a>.55)p.map.classList.add('is-drawing');
        p.items.forEach((node,j)=>{const t=outgoing?a:smooth(Math.max(0,(a-Math.min(j*.055,.25))/(1-Math.min(j*.055,.25))));node.style.opacity=t;node.style.transform=p.kind==='skills'?`translateX(${(1-t)*(j%2?24:-24)}px)`:`translateY(${(1-t)*10}px)`;if(p.kind==='hero')node.style.transform=`translate3d(${(1-t)*(j%2?36:-36)}px,${(1-t)*(j===2?16:0)}px,0)`;node.style.setProperty('--rule',t);});
        if(p.visual){
          const same=other?.imageKey===p.imageKey;
          const v=same?(outgoing?1:0):outgoing?1-smooth(change):smooth(change);
          p.waterPath.setAttribute('d',window.MuriloPresentation.water(v));
          p.visual.style.opacity=p.kind==='hero'?.58:1;
          p.img.style.transform=`scale(${1.035+(1-v)*.045}) translateY(${(1-v)*8}px)`;
        }
        p.mark.style.opacity=a;p.mark.style.setProperty('--draw',a);
      });active=change>.5?Math.min(index+1,panels.length-1):index;
      const current=panels[active],inCareer=['writing','work'].includes(current.chapter.id);
      timeline.box.style.opacity=inCareer?'1':'0';if(inCareer)design.paintTimeline(timeline,y);
      const inMethod=current.chapter.id==='education';cycle.style.opacity=inMethod&&current.kind==='method'?'1':'0';
      if(current.diagramRect)Object.assign(cycle.style,{left:current.diagramRect.left+'px',top:current.diagramRect.top+'px',width:current.diagramRect.width+'px',height:current.diagramRect.height+'px'});
      if(inMethod){let step=0;while(step<4&&y>=methodRanges[step+1].start)step++;
        const range=methodRanges[step],progress=(step+design.clamp((y-range.start)/((step===4?range.finish:range.end)-range.start)))/5;
        cycle.querySelector('.cycle-progress').style.strokeDashoffset=1-progress;
        cycle.querySelector('.method-count').textContent=String(step+1).padStart(2,'0')+' / 05';cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===step);n.classList.toggle('is-done',i<step);});cycle.querySelector('.cycle-arrow').style.opacity=progress>.97?1:0;
      }
    }
    function tick(time){
      raf=0;if(paused||reduced)return;
      const dt=clock?Math.min(48,time-clock):16;clock=time;position+=(target-position)*(1-Math.exp(-dt/85));
      if(Math.abs(target-position)<.08)position=target;
      paint(position);if(position!==target)raf=requestAnimationFrame(tick);else clock=0;
    }
    return {
      measure,
      render(y){if(reduced)return;target=y;if(Math.abs(position-y)>stride*1.25){position=y;paint(y);}else if(!raf)raf=requestAnimationFrame(tick);},
      pause(value){paused=value;if(!value&&!raf)raf=requestAnimationFrame(tick);},
      setReduced(value){reduced=value;root.classList.toggle('cinematic',!value);if(value){cancelAnimationFrame(raf);raf=0;chapters.forEach(c=>c.style.removeProperty('--chapter-distance'));}else key='';},
      anchorY(target){const c=target.closest('main>section,footer')||chapters[0];return starts.find(s=>s.chapter===c)?.y||0;},
      surfProgress(y){
        const at=id=>starts.find(s=>s.chapter.id===id).y,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1);
        const knots=[[0,0],[at('skills'),.14],[at('work'),.35],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+lastMethod.length*.2,.87],[maxTravel,1]];
        let i=0;while(i<knots.length-2&&y>knots[i+1][0])i++;
        const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*design.clamp((y-a[0])/Math.max(1,b[0]-a[0]));
      },
      focusTarget(){return panels[active]?.inner.querySelector('h1,h2,h3')},
      section(y){let id='inicio';for(const s of starts)if(s.y<=y+1)id=s.chapter.id;return id;}
    };
  }
};
