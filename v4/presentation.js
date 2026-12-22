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
    const native=window.MuriloTouch?.eligible()?window.MuriloTouch.create({stage,chapters,design}):null;
    let timeline,cycle,methodRanges=[],maxTravel=1;
    const svgNS='http://www.w3.org/2000/svg';
    let handoff=null,diagramState=null,diagramPending=false,diagramClock=0;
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
        if(kind==='method'){const step=Number(caption.match(/\d+/)[0])-1;panel.dataset.method=step;const guides=design.methodGuides(step);if(guides)frame.append(guides);}
        const defs=document.createElementNS(svgNS,'svg');defs.classList.add('water-defs');defs.setAttribute('aria-hidden','true');
        const clip=document.createElementNS(svgNS,'clipPath');clip.id=`tide-${panels.length}`;clip.setAttribute('clipPathUnits','objectBoundingBox');waterPath=document.createElementNS(svgNS,'path');clip.append(waterPath);defs.append(clip);frame.style.clipPath=`url(#${clip.id})`;visual.append(defs,frame);
        if(kind==='hero'){const hint=document.createElement('p');hint.className='scene-hint';hint.textContent='Role para explorar';inner.append(hint);}
        if(caption){const c=document.createElement('figcaption');c.textContent=caption;if(kind==='method'){const verb=document.createElement('span');verb.className='method-verb';verb.textContent=['Escutar','Orientar','Sintetizar','Construir','Entregar'][Number(caption.match(/\d+/)[0])-1];c.append(verb);}visual.append(c);}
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
        if(native&&kind==='about'){
          const ratio=Number(image.getAttribute('height'))/Number(image.getAttribute('width'))||.75;
          const landscape=root.classList.contains('native-landscape'),width=entry.inner.clientWidth;
          const photoWidth=landscape?Math.min(width*.3,(entry.inner.clientHeight-50)/ratio):width*.75;
          entry.inner.style.setProperty('--about-photo-width',photoWidth+'px');entry.inner.style.setProperty('--about-photo-height',photoWidth*ratio+'px');
        }
        lines(entry.inner.querySelector('.scene-title'));
        const style=getComputedStyle(entry.panel),limit=Math.min(entry.inner.clientHeight,stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));
        if(native&&kind==='about'){
          let size=parseFloat(getComputedStyle(p).fontSize);
          const landscape=root.classList.contains('native-landscape'),minimum=root.classList.contains('native-short')?13:15;
          const gap=parseFloat(getComputedStyle(entry.inner).rowGap)||0;
          const fits=()=>{
            const body=p.getBoundingClientRect(),photo=entry.visual.getBoundingClientRect(),heading=entry.inner.querySelector('.scene-title').getBoundingClientRect(),bounds=entry.inner.getBoundingClientRect();
            return entry.inner.scrollHeight<=limit+1&&body.top>=heading.bottom+gap-1&&photo.bottom<=bounds.bottom+1&&(landscape?body.bottom<=bounds.bottom+1&&body.right<=photo.left-gap+1:body.bottom<=photo.top-gap+1);
          };
          do{p.style.fontSize=size+'px';p.textContent=words.join(' ');lines(p);if(fits())break;size-=.25;}while(size>=minimum);
          const width=entry.inner.clientWidth,minPhoto=Math.min(entry.visual.getBoundingClientRect().width,width*(landscape?.18:.55)),ratio=Number(image.getAttribute('height'))/Number(image.getAttribute('width'))||.75;
          let photoWidth=entry.visual.getBoundingClientRect().width;
          while(!fits()&&photoWidth>minPhoto){
            photoWidth=Math.max(minPhoto,photoWidth-4);entry.inner.style.setProperty('--about-photo-width',photoWidth+'px');entry.inner.style.setProperty('--about-photo-height',photoWidth*ratio+'px');
            if(landscape){p.textContent=words.join(' ');lines(p);}
          }
          return;
        }
        const gap=parseFloat(getComputedStyle(entry.inner).rowGap)||0;
        const clearsPhoto=()=>kind!=='method'||innerWidth>767||p.getBoundingClientRect().bottom<=entry.visual.getBoundingClientRect().top-gap+1;
        let low=1,high=words.length,best=1;
        while(low<=high){const mid=(low+high)>>1;p.textContent=words.slice(0,mid).join(' ');lines(p);if(entry.inner.scrollHeight<=limit+1&&clearsPhoto()){best=mid;low=mid+1}else high=mid-1;}
        best=design.readingCut(words,best);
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
        const reference=job.querySelector('[data-project-ref]')?.dataset.projectRef;
        if(reference){const pieces=document.createElement('button');pieces.type='button';pieces.className='career-pieces';pieces.dataset.openProject=reference;pieces.dataset.piece='0';pieces.textContent='Ver as peças +';aside.append(pieces);}
        const details=document.createElement('div');details.className='career-details';const p=document.createElement('p');p.className='scene-paragraph';details.append(p);
        const entry=add(chapter,[title('EXPERIÊNCIAS PROFISSIONAIS'),aside,details],'career');entry.jobName=name;
        if(first){entry.event={year:period,name};first=false;}
        lines(entry.inner.querySelector('.scene-title'));
        // O atalho só aparece quando cabe sem encurtar o relato.
        if(entry.inner.scrollHeight>entry.inner.clientHeight+1)aside.querySelector('.career-pieces')?.remove();
        const limit=entry.inner.clientHeight;let low=1,high=words.length,best=1;
        while(low<=high){const mid=(low+high)>>1;p.textContent=words.slice(0,mid).join(' ');lines(p);if(entry.inner.scrollHeight<=limit+1){best=mid;low=mid+1}else high=mid-1;}
        best=design.readingCut(words,best);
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
      native?.beforeBuild(cycle);stage.replaceChildren();panels=[];handoff=null;
      for(const chapter of chapters){
        const id=chapter.id;
        if(id==='inicio')add(chapter,[clone(chapter.querySelector('.hero-title')),clone(chapter.querySelector('.portfolio-cta'))],'hero',document.querySelector('#education .method-step:nth-child(4) img'));
        if(id==='about'){
          text(chapter,'Sobre Murilo',chapter.querySelector('.about-intro').textContent,'about',chapter.querySelector('img'));
          add(chapter,[clone(chapter.querySelector('.about-quote'))],'quote');
        }
        if(id==='projects'){
          for(const project of chapter.querySelectorAll('.project')){
            const lead=document.createElement('p');lead.className='scene-paragraph';lead.textContent=project.querySelector('.project-lead').textContent;
            const art=project.querySelector('.project-art'),entry=add(chapter,[title(project.querySelector('.project-title').textContent),lead,clone(project.querySelector('.tags')),clone(project.querySelector('.project-actions'))],'project',art.querySelector('img'));
            entry.visual.querySelector('.water-frame').replaceChildren(clone(art));
          }
          add(chapter,[title(chapter.querySelector('.more-title').textContent),clone(chapter.querySelector('.works-grid'))],'works');
        }
        if(id==='skills'){
          const names=[...chapter.querySelectorAll('.skill')].map(n=>n.textContent);
          const entry=add(chapter,[title('HABILIDADES'),design.skills(names)],'skills');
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
          add(chapter,[title(chapter.querySelector('.section-title').textContent),design.planningSpace()],'planning');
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
        p.inner.querySelectorAll('.scene-paragraph .line-ink,.about-quote .line-ink').forEach(ink=>{
          const value=ink.textContent,pattern=/346%|R\$ \d+(?: milhões| milhão)?|15 anos|transformação|novas perspectivas/gi;let last=0;const fragment=document.createDocumentFragment();
          for(const match of value.matchAll(pattern)){fragment.append(document.createTextNode(value.slice(last,match.index)));const emphasis=document.createElement('em');emphasis.className='content-emphasis';emphasis.textContent=match[0];fragment.append(emphasis);last=match.index+match[0].length;}
          fragment.append(document.createTextNode(value.slice(last)));ink.replaceChildren(fragment);
        });
        p.targets=[...p.inner.children].filter(n=>n!==p.visual&&n!==p.mark);
        p.inks=[...p.inner.querySelectorAll('.line-ink')];
        p.map=p.inner.querySelector('.australia-map');
        p.skillList=p.inner.querySelector('.skills-overview');
        p.items=[...p.inner.querySelectorAll('.work-heading>*,.academic-institution,.hero-title>span')];
      });
      cycle=cycle||design.cycle();stage.append(cycle);Object.assign(cycle.style,{left:'0px',top:'0px',width:'280px',height:'280px',transformOrigin:'0 0'});active=-1;
    }
    function measure(){
      if(native){const next=native.prepare();if(next!==key){key=next;build();native.mount(panels,cycle);}return;}
      if(reduced)return;
      const next=[innerWidth,innerHeight,getComputedStyle(root).getPropertyValue('--header-height'),document.fonts?.status].join(':');
      if(next!==key){key=next;build();}
      stride=Math.max(650,innerHeight*1.05);starts=[];let count=0;
      chapters.forEach(chapter=>{
        starts.push({chapter,index:count,y:count*stride});let amount=0;
        panels.filter(p=>p.chapter===chapter).forEach(p=>{p.start=count*stride;p.length=p.duration*stride;count+=p.duration;amount+=p.duration;});
        chapter.style.setProperty('--chapter-distance',amount*stride+'px');
      });
      const stageRect=stage.getBoundingClientRect();panels.forEach(p=>{const space=p.inner.querySelector('.method-diagram-space,.planning-diagram-space');if(space){const r=space.getBoundingClientRect();p.diagramRect={left:r.left-stageRect.left,top:r.top-stageRect.top,width:r.width,height:r.height};}});
      maxTravel=panels.at(-1).start;
      const events=panels.filter(p=>p.event).map(p=>({...p.event,start:p.start}));
      if(timeline)timeline.box.remove();timeline=design.timeline(events,starts.find(s=>s.chapter.id==='education').y);stage.append(timeline.box);
      methodRanges=Array.from({length:5},(_,i)=>{const group=panels.filter(p=>p.methodIndex===i);return{start:group[0].start,end:group.at(-1).start+group.at(-1).length,finish:group.at(-1).start+group.at(-1).length*.70};});
      chapters.at(-1).style.setProperty('--chapter-distance',`${stride+innerHeight-parseFloat(getComputedStyle(document.body).paddingBottom)}px`);
    }
    function paint(y,time=performance.now()){
      if(reduced)return;
      let raw=0;while(raw<panels.length-1&&y>=panels[raw+1].start)raw++;
      const phase=Math.max(0,Math.min(1,(y-panels[raw].start)/panels[raw].length)),threshold=panels[raw].kind==='skills'?.90:.68;
      const requested=raw+(raw<panels.length-1&&phase>(1+threshold)/2?1:0);
      handoff=design.advanceHandoff(handoff,requested,time);
      const index=handoff.index,change=handoff.value;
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
          if(hold){ink.style.transform='none';ink.style.clipPath='none';ink.style.opacity='1';return;}
          const delay=Math.min((j%9)*.025,.16),f=outgoing?smooth(Math.min(1,exit*(1+delay))):smooth(Math.max(0,(a-delay)/(1-delay)));
          const amount=outgoing?f:1-f;
          let x=0,yy=0,rotation=0;
          if(p.kind==='quote'){x=0;yy=0;}
          else if(p.kind==='course'){x=amount*(outgoing?-10:16);}
          else if(heading){x=amount*(outgoing?-12:22);}
          else{x=amount*(outgoing?-4:6);}
          ink.style.transform=`translate3d(${x}px,${yy}px,0) rotate(${rotation}deg)`;
          ink.style.clipPath=p.kind==='quote'?'inset(0 '+(amount*50)+'% 0 '+(amount*50)+'%)':'none';
          ink.style.opacity=outgoing?1-f:f;
        });
        if(p.map&&selected&&a>.55)p.map.classList.add('is-drawing');
        p.items.forEach((node,j)=>{const t=outgoing?a:smooth(Math.max(0,(a-Math.min(j*.055,.25))/(1-Math.min(j*.055,.25))));node.style.opacity=t;node.style.transform=p.kind==='skills'?`translateX(${(1-t)*(j%2?24:-24)}px)`:`translateY(${(1-t)*10}px)`;if(p.kind==='hero')node.style.transform=`translate3d(${(1-t)*(j%2?36:-36)}px,${(1-t)*(j===2?16:0)}px,0)`;node.style.setProperty('--rule',t);});
        if(p.visual){
          const same=other?.imageKey===p.imageKey;
          const underlay=p.kind!=='project'&&Boolean(other?.visual)&&!same&&p.kind!=='hero'&&other?.kind!=='hero';
          const v=same?(outgoing?1:0):outgoing?(underlay?1:1-smooth(change)):smooth(change);
          const caption=p.visual.querySelector('figcaption');if(caption)caption.style.opacity=same?(outgoing?1:0):window.MuriloPresentation.opacity(change,0,outgoing);
          const tide=p.kind==='project'&&other?.kind==='project';
          p.waterPath.setAttribute('d',tide?(outgoing?window.MuriloPresentation.shore(smooth(change)):window.MuriloPresentation.water(smooth(change))):p.kind==='method'?design.methodPath(p.methodIndex,v):window.MuriloPresentation.water(v));
          p.visual.style.setProperty('--visual-progress',v);
          p.visual.style.opacity=p.kind==='hero'?.58:1;
          p.img.style.transform=p.kind==='method'?'scale(1.02)':`scale(${1.035+(1-v)*.025})`;
        }
        p.mark.style.opacity=a;p.mark.style.setProperty('--draw',a);
      });const shown=change>.5?Math.min(index+1,panels.length-1):index;if(shown!==active){active=shown;window.dispatchEvent(new Event('murilo:carousel'));}
      const current=panels[active],inCareer=['writing','work'].includes(current.chapter.id);
      timeline.box.style.opacity=inCareer?'1':'0';if(inCareer)design.paintTimeline(timeline,y);
      const from=panels[index],to=panels[index+1],a=from?.diagramRect,b=to?.diagramRect;
      const alpha=a&&b?1:a?1-change:b?change:0;
      if(a||b){
        const mix=(x,z)=>x+(z-x)*change,rect=a&&b?Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k])])):a||b;
        const overview=a&&b?mix(from.kind==='planning'?1:0,to.kind==='planning'?1:0):(a?from:to).kind==='planning'?1:0;
        let step=0;while(step<4&&y>=methodRanges[step+1].start)step++;
        const range=methodRanges[step],progress=(step+design.clamp((y-range.start)/((step===4?range.finish:range.end)-range.start)))/5;
        const goal={...rect,opacity:alpha,overview,progress};
        if(!diagramState)diagramState={...goal,opacity:0};
        diagramState=design.followDiagram(diagramState,goal,diagramClock?time-diagramClock:16);
        diagramPending=Object.keys(goal).some(k=>goal[k]!==diagramState[k]);
        const displayed=current.methodIndex??(current.kind==='planning'?0:to?.methodIndex??from?.methodIndex??0);
        cycle.querySelector('.method-count').textContent=String(displayed+1).padStart(2,'0')+' / 05';
        cycle.querySelectorAll('.method-node').forEach((n,i)=>{n.classList.toggle('is-current',i===displayed);n.classList.toggle('is-done',i<displayed);});
      }else if(diagramState){
        const goal={...diagramState,opacity:0};diagramState=design.followDiagram(diagramState,goal,diagramClock?time-diagramClock:16);diagramPending=diagramState.opacity!==0;
      }
      diagramClock=time;
      if(diagramState){
        const d=diagramState;cycle.style.opacity=d.opacity;cycle.style.transform='translate3d('+d.left+'px,'+d.top+'px,0) scale('+d.width/280+','+d.height/280+')';
        cycle.style.setProperty('--diagram-overview',d.overview);cycle.style.setProperty('--diagram-scale',d.width/280);
        cycle.querySelector('.cycle-progress').style.strokeDashoffset=1-d.progress;
        cycle.querySelector('.cycle-arrow').style.opacity=d.progress>.97?1:0;
      }
    }

    function tick(time){
      raf=0;if(paused||reduced)return;
      const dt=clock?Math.min(48,time-clock):16;clock=time;position+=(target-position)*(1-Math.exp(-dt/85));
      if(Math.abs(target-position)<.08)position=target;
      paint(position,time);if(position!==target||handoff&&handoff.value!==handoff.to||diagramPending)raf=requestAnimationFrame(tick);else clock=0;
    }
    return {
      measure,
      isNative:Boolean(native),
      isHorizontal:Boolean(native),
      position:()=>native?.position()||0,
      progress:()=>native?.progress()||0,
      navigate(target){native?.navigate(target);},
      viewportHeight:()=>native?native.viewportHeight():innerHeight,
      shouldMeasure:()=>native?native.shouldMeasure():true,
      render(y){if(native){native.render(y);return;}if(reduced)return;target=y;if(Math.abs(position-y)>stride*1.25){position=y;paint(y);}if(!raf)raf=requestAnimationFrame(tick);},
      pause(value){if(native){native.pause(value);return;}paused=value;if(!value&&!raf)raf=requestAnimationFrame(tick);},
      setReduced(value){reduced=value;if(native){native.setReduced(value);root.classList.add('cinematic');return;}root.classList.toggle('cinematic',!value);if(value){cancelAnimationFrame(raf);raf=0;chapters.forEach(c=>c.style.removeProperty('--chapter-distance'));}else key='';},
      anchorY(target){if(native)return native.anchorY(target);const c=target.closest('main>section,footer')||chapters[0];return starts.find(s=>s.chapter===c)?.y||0;},
      // Nasce na tela da BoletoFlex e encontra a prancha na pós-graduação.
      // Acertado no olho, em três rodadas: vinha cedo demais, depois saltava em Outros trabalhos, depois em Habilidades.
      surfWave(y){
        if(native)return native.surfWave();
        const at=y,start=starts.find(s=>s.chapter.id==='projects').y,meet=panels.find(p=>p.map).start,from=start+stride*.35;
        // A troca de tela termina depois da rolagem: a onda espera a BoletoFlex estar mesmo à vista.
        return{amount:(at-from)/(meet-from),opacity:at>=from&&(panels[active]?.start??0)>=start?1:0,ratio:meet/Math.max(.001,at)};
      },
      surfProgress(y){
        if(native)return native.surfProgress(y);
        const at=id=>starts.find(s=>s.chapter.id===id).y,lastWork=panels.filter(p=>p.chapter.id==='work').at(-1),lastMethod=panels.filter(p=>p.kind==='method').at(-1);
        // Rema nos projetos, ajoelha em Habilidades e só fica em pé na pós: nesta história, o surfe começa na Austrália.
        const works=panels.find(p=>p.kind==='works').start,course=at('writing'),abroad=panels.find(p=>p.map).start,step=stride;
        const knots=[[0,0],[at('projects')-step,.14],[at('projects'),.22],[works+step*.4,.25],[at('skills')-step*.12,.292],[course+step*.5,.31],[abroad,.362],[at('work'),.385],[lastWork.start,.55],[at('education'),.67],[lastMethod.start+lastMethod.length*.2,.87],[maxTravel,1]];
        let i=0;while(i<knots.length-2&&y>knots[i+1][0])i++;
        const a=knots[i],b=knots[i+1];return a[1]+(b[1]-a[1])*design.clamp((y-a[0])/Math.max(1,b[0]-a[0]));
      },
      focusTarget(target){if(native)return native.focusTarget(target);const expected=target?panels.find(p=>p.chapter===(target.closest('main>section,footer')||chapters[0])):panels[active];return expected===panels[active]?expected?.inner.querySelector('h1,h2,h3'):null},
      section(y){if(native)return native.section(y);let i=0;while(i<panels.length-1&&y>=panels[i+1].start)i++;const p=panels[i],threshold=p.kind==='skills'?.90:.68,phase=design.clamp((y-p.start)/p.length);return panels[Math.min(panels.length-1,i+(phase>(1+threshold)/2?1:0))].chapter.id;}
    };
  }
};
