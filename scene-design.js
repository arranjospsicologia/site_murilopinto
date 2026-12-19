/* Elementos editoriais controlados pela posição da rolagem. */
window.MuriloSceneDesign={
  clamp:(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
  spiral(count,width,height,sizes){
    const layouts=[],cx=width/2,cy=height/2;
    for(let k=0;k<count;k++){
      const points=Array.from({length:k+1},(_,i)=>{const rank=k-i,angle=i*2.39996+k*.44,r=Math.sqrt(rank/Math.max(1,count-1));return{x:cx+Math.cos(angle)*r*width*.43,y:cy+Math.sin(angle)*r*height*.42};});
      for(let pass=0;pass<200;pass++){
        for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
          const a=points[i],b=points[j],dx=b.x-a.x,dy=b.y-a.y;
          const ox=(sizes[i].w+sizes[j].w)/2+9-Math.abs(dx),oy=(sizes[i].h+sizes[j].h)/2+9-Math.abs(dy);
          if(ox>0&&oy>0){const horizontal=ox<oy,delta=(horizontal?ox:oy)*.55,sign=(horizontal?dx:dy)>=0?1:-1;
            if(horizontal){a.x-=delta*sign;if(j!==k)b.x+=delta*sign;}else{a.y-=delta*sign;if(j!==k)b.y+=delta*sign;}
          }
        }
        points.forEach((p,i)=>{p.x=Math.max(sizes[i].w/2+3,Math.min(width-sizes[i].w/2-3,p.x));p.y=Math.max(sizes[i].h/2+3,Math.min(height-sizes[i].h/2-3,p.y));});
        points[k]={x:cx,y:cy};
      }
      layouts.push(points);
    }
    return layouts;
  },
  skills(items){
    const box=document.createElement('div');box.className='skills-constellation';
    const list=document.createElement('ul');list.className='skills-spiral';list.setAttribute('aria-label','Todas as habilidades');
    items.forEach(text=>{const li=document.createElement('li');li.className='spiral-skill';li.textContent=text.trim();list.append(li)});
    box.append(list);return box;
  },
  prepareSkills(box){
    const list=box.querySelector('ul'),nodes=[...list.children];
    const width=list.clientWidth,height=list.clientHeight;
    const sizes=nodes.map(n=>({w:n.offsetWidth*1.16,h:n.offsetHeight*1.16}));
    return {box,list,nodes,layouts:this.spiral(nodes.length,width,height,sizes)};
  },
  paintSkills(model,phase){
    const cursor=this.clamp(phase/.76)*(model.nodes.length-1),step=Math.floor(cursor),t=cursor-step,e=t*t*(3-2*t);
    model.nodes.forEach((node,i)=>{
      const available=i<=step+1&&i<model.nodes.length;
      const a=model.layouts[step]?.[i]||model.layouts[step].at(-1),b=model.layouts[Math.min(step+1,model.layouts.length-1)]?.[i]||a;
      const seen=i<=step?1:i===step+1?e:0;
      node.style.opacity=available?seen:0;
      node.setAttribute('aria-hidden',String(!available||seen===0));
      if(!available)return;
      const x=a.x+(b.x-a.x)*e,y=a.y+(b.y-a.y)*e;
      const age=Math.max(0,cursor-i),scale=.90+Math.min(age/9,.1);
      const finish=this.clamp(cursor-(model.nodes.length-2)),settle=finish*finish*(3-2*finish);
      const tilt=Math.sin((cursor-i)*.4)*Math.min(age,1)*4*(1-settle);
      node.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale}) rotate(${tilt}deg)`;
      node.classList.toggle('is-current',i===Math.round(cursor));
    });
    model.box.style.setProperty('--spiral-turn',`${cursor*5}deg`);
  },
  australia(){
    const box=document.createElement('div');box.className='australia-map';
    box.innerHTML='<svg viewBox="0 0 180 155" role="img" aria-label="Contorno da Austrália"><path pathLength="1" d="M18 72L26 59 38 56 44 42 57 44 65 32 77 34 84 19 92 25 96 16 104 21 109 44 119 50 129 38 133 21 139 12 143 39 151 54 153 67 165 82 159 99 148 118 136 125 124 121 114 113 107 116 100 104 85 105 71 110 60 103 47 106 36 114 25 112 23 101 17 96 20 84Z M135 137L146 135 145 145 138 150Z"/></svg><span>Austrália</span>';
    return box;
  },
  planning(){
    const box=document.createElement('div');box.className='planning-board';box.setAttribute('aria-hidden','true');
    box.innerHTML='<svg viewBox="0 0 280 280"><path class="planning-grid" d="M0 70H280M0 140H280M0 210H280M70 0V280M140 0V280M210 0V280"/><circle cx="140" cy="140" r="97"/><path d="M140 43L232 110 197 218H83L48 110Z"/><g><circle cx="140" cy="43" r="5"/><circle cx="232" cy="110" r="5"/><circle cx="197" cy="218" r="5"/><circle cx="83" cy="218" r="5"/><circle cx="48" cy="110" r="5"/></g><text x="140" y="144" text-anchor="middle">01—05</text><path class="planning-return" d="M122 32L140 43 128 59"/></svg>';
    return box;
  },
  cycle(){
    const box=document.createElement('div');box.className='method-cycle';box.setAttribute('aria-hidden','true');
    box.innerHTML='<svg viewBox="0 0 100 100"><circle class="cycle-track" cx="50" cy="50" r="40"/><circle class="cycle-progress" pathLength="1" cx="50" cy="50" r="40" transform="rotate(-90 50 50)"/><path class="cycle-arrow" d="M44 5L51 10 44 15"/></svg><span>01 / 05</span>';
    return box;
  },
  timeline(events){
    const box=document.createElement('div');box.className='career-timeline';box.setAttribute('aria-hidden','true');
    const track=document.createElement('div');track.className='timeline-track';
    events.forEach((event,i)=>{const n=document.createElement('div');n.className='timeline-event';n.style.left=`${i*230}px`;const year=document.createElement('span');year.textContent=event.year;const name=document.createElement('small');name.textContent=event.name;n.append(year,name);track.append(n)});
    box.append(track);return{box,track,events,nodes:[...track.children]};
  },
  paintTimeline(model,y){
    const events=model.events;let i=0;while(i<events.length-2&&y>=events[i+1].start)i++;
    const next=events[Math.min(i+1,events.length-1)];
    const cursor=i+this.clamp((y-events[i].start)/Math.max(1,next.start-events[i].start));
    model.track.style.transform=`translate3d(${model.box.clientWidth*.5-cursor*230}px,0,0)`;
    model.nodes.forEach((n,index)=>n.classList.toggle('is-current',index===Math.round(cursor)));
  }
};
