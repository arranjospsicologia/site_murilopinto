/* Elementos editoriais controlados pela posição da rolagem. */
window.MuriloSceneDesign={
  clamp:(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
  skills(items){
    const box=document.createElement('ul');box.className='skills-overview';box.setAttribute('aria-label','Habilidades');
    items.forEach(name=>{const item=document.createElement('li');item.className='overview-skill';item.textContent=name.trim();box.append(item);});return box;
  },
  australia(){
    const box=document.createElement('div');box.className='australia-map';
    box.innerHTML='<svg viewBox="0 0 180 155" role="img" aria-label="Contorno da Austrália"><path pathLength="1" d="M136 125L124 121 114 113 107 116 100 104 85 105 71 110 60 103 47 106 36 114 25 112 23 101 17 96 20 84 18 72 26 59 38 56 44 42 57 44 65 32 77 34 84 19 92 25 96 16 104 21 109 44 119 50 129 38 133 21 139 12 143 39 151 54 153 67 165 82 159 99 148 118Z"/><path class="map-tasmania" pathLength="1" d="M138 150L135 137 146 135 145 145Z"/></svg>';
    return box;
  },
  goldenGeometry(){
    const phi=(1+Math.sqrt(5))/2,radius=97,center=140;
    const points=Array.from({length:5},(_,i)=>{const angle=-Math.PI/2+i*2*Math.PI/5;return{x:center+radius*Math.cos(angle),y:center+radius*Math.sin(angle)};});
    const side={from:points[1],to:points[2]},diagonal={from:points[0],to:points[2]};
    return{phi,radius,center,points,side,diagonal};
  },
  planning(){
    const box=document.createElement('div');box.className='planning-board';box.setAttribute('aria-hidden','true');
    const g=this.goldenGeometry(),path=g.points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join('')+'Z';
    const segment=line=>'M'+line.from.x+' '+line.from.y+'L'+line.to.x+' '+line.to.y;
    const sideLabel={x:(g.side.from.x+g.side.to.x)/2+12,y:(g.side.from.y+g.side.to.y)/2+3};
    const diagonalLabel={x:(g.diagonal.from.x+g.diagonal.to.x)/2+13,y:(g.diagonal.from.y+g.diagonal.to.y)/2};
    const nodes=g.points.map((p,i)=>'<g class="method-node"><circle cx="'+p.x+'" cy="'+p.y+'" r="5"/><text x="'+(140+(p.x-140)*1.22)+'" y="'+(143+(p.y-140)*1.22)+'" text-anchor="middle">'+String(i+1).padStart(2,'0')+'</text></g>').join('');
    box.innerHTML='<svg viewBox="0 0 280 280"><circle class="cycle-track" cx="140" cy="140" r="97"/><path class="planning-pentagon" d="'+path+'"/><path class="ratio-diagonal" d="'+segment(g.diagonal)+'"/><path class="ratio-side" d="'+segment(g.side)+'"/><text class="ratio-length ratio-length-diagonal" x="'+diagonalLabel.x+'" y="'+diagonalLabel.y+'">d</text><text class="ratio-length" x="'+sideLabel.x+'" y="'+sideLabel.y+'">a</text><circle class="cycle-progress" pathLength="1" cx="140" cy="140" r="97" transform="rotate(-90 140 140)"/>'+nodes+'<text class="method-count" x="140" y="144" text-anchor="middle">01 / 05</text><text class="golden-label" x="140" y="268" text-anchor="middle">d / a = φ ≈ 1,618</text><path class="cycle-arrow" d="M122 32L140 43 128 59"/></svg>';
    return box;
  },
  cycle(){const box=this.planning();box.classList.add('method-cycle');return box;},
  timelineCursor(events,y,end){
    const last=events.length-1;
    if(y>=events[last].start)return last+this.clamp((y-events[last].start)/Math.max(1,end-events[last].start))*2;
    let i=0;while(i<last-1&&y>=events[i+1].start)i++;
    return i+this.clamp((y-events[i].start)/Math.max(1,events[i+1].start-events[i].start));
  },
  timeline(events,end){
    const box=document.createElement('div');box.className='career-timeline';box.setAttribute('aria-hidden','true');
    const track=document.createElement('div');track.className='timeline-track';
    events.forEach((event,i)=>{const n=document.createElement('div');n.className='timeline-event';n.style.left=`${i*230}px`;const year=document.createElement('span');year.textContent=event.year;const name=document.createElement('small');name.textContent=event.name;n.append(year,name);track.append(n)});
    const lastYear=Number(events.at(-1).year.match(/\d{4}/g).at(-1));
    for(let i=1;i<=4;i++){
      const tick=document.createElement('div');tick.className='timeline-event timeline-future';tick.style.left=((events.length-1+i)*230)+'px';
      const year=document.createElement('span');year.textContent=lastYear+i;tick.append(year);track.append(tick);
    }
    track.style.width=((events.length+4)*230+800)+'px';
    box.append(track);return{box,track,events,end,nodes:[...track.children]};
  },
  paintTimeline(model,y){
    const cursor=this.timelineCursor(model.events,y,model.end);
    model.track.style.transform=`translate3d(${model.box.clientWidth*.5-cursor*230}px,0,0)`;
    model.nodes.forEach((n,index)=>n.classList.toggle('is-current',index===Math.round(cursor)));
  }
};
