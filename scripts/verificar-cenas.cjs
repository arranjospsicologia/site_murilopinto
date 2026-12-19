const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../scene-design.js'),'utf8'),ctx);
const design=ctx.window.MuriloSceneDesign,g=design.goldenGeometry();
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(const point of g.points)assert(Math.abs(distance(point,{x:g.center,y:g.center})-g.radius)<1e-12,'Todos os vértices devem pertencer ao círculo');
assert(Math.abs(distance(g.diagonal.from,g.diagonal.to)/distance(g.side.from,g.side.to)-g.phi)<1e-12,'Os segmentos exibidos devem satisfazer d/a=phi');
for(let i=0;i<5;i++){
 const side=distance(g.points[i],g.points[(i+1)%5]),diagonal=distance(g.points[i],g.points[(i+2)%5]);
 assert(Math.abs(diagonal/side-g.phi)<1e-12,'As diagonais do pentágono devem ter proporção áurea');
}
console.log('Metodologia: pentágono regular inscrito e diagonal/lado = phi conferidos.');

const events=[{start:0},{start:500},{start:1300}],end=3300;
let previous=-1;
for(let i=0;i<=10000;i++){
 const y=i*end/10000,cursor=design.timelineCursor(events,y,end);
 assert(cursor>=previous,'A linha cronológica deve avançar continuamente');previous=cursor;
 assert(Number.isFinite(cursor));
}
assert(design.timelineCursor(events,2300,end)>events.length-1,'A linha deve continuar após o começo da última experiência');
assert(design.timelineCursor(events,2800,end)>design.timelineCursor(events,2300,end),'A linha não pode estacionar após 2026');
for(const event of events)assert(Math.abs(design.timelineCursor(events,event.start-.000001,end)-design.timelineCursor(events,event.start+.000001,end))<.000001,'Não deve haver salto nas junções');
console.log('Linha do tempo: 10.001 posições contínuas e avanço além da última experiência.');

// Recortes distintos, contínuos e limitados ao progresso normalizado.
for(let step=0;step<5;step++){
 let previous;
 for(let i=0;i<=10000;i++){
  const path=design.methodPath(step,i/10000);assert(!/NaN|Infinity|undefined/.test(path));
  const coordinates=path.match(/-?(?:\d*\.\d+|\d+)/g).map(Number);assert(coordinates.every(Number.isFinite));
  if(previous)coordinates.forEach((n,j)=>assert(Math.abs(n-previous[j])<.004,'O recorte não pode saltar entre quadros'));
  previous=coordinates;
 }
 assert.equal(design.methodPath(step,-1),design.methodPath(step,0));
 assert.equal(design.methodPath(step,2),design.methodPath(step,1));
}
assert.equal(new Set(Array.from({length:5},(_,i)=>design.methodPath(i,.5))).size,5);
const sentence='Primeira frase completa para compreender o contexto da marca e seus objetivos. Segunda frase para aprofundar as decisões visuais e organizar a entrega final.'.split(' ');
assert.equal(design.readingCut(sentence,20),12,'Privilegiar um final de frase quando houver espaço suficiente');
for(const capacity of [7,18,24,60]){
 const remaining=sentence.slice(),pages=[];
 while(remaining.length){const count=design.readingCut(remaining,Math.min(capacity,remaining.length));assert(count>0&&count<=capacity);pages.push(...remaining.splice(0,count));}
 assert.deepEqual(pages,sentence,'A paginação deve preservar todas as palavras, na mesma ordem');
}
console.log('Método: cinco gestos distintos em 50.005 quadros contínuos; paginação preserva frases e conteúdo.');

// A passagem de um limite de rolagem não reinicia a transição visual.
let transition=design.advanceHandoff(null,4,0);
transition=design.advanceHandoff(transition,5,10);
transition=design.advanceHandoff(transition,5,370);
assert(Math.abs(transition.index+transition.value-4.5)<1e-12);
const beforeReverse=design.advanceHandoff(transition,5,400),reversed=design.advanceHandoff(transition,4,400);
assert.equal(beforeReverse.index+beforeReverse.value,reversed.index+reversed.value,'A reversão começa na pose já alcançada');
transition=design.advanceHandoff(reversed,4,1200);assert.equal(transition.index+transition.value,4);
transition=design.advanceHandoff(transition,5,1300);
transition=design.advanceHandoff(transition,5,2100);assert.equal(transition.index+transition.value,5,'A entrada conclui mesmo sem nova rolagem');
transition=design.advanceHandoff(transition,4,2200);
transition=design.advanceHandoff(transition,4,3000);assert.equal(transition.index+transition.value,4,'A volta também conclui');
// O diagrama preserva posição, escala e opacidade quando o destino muda.
const overview={left:60,top:120,width:400,height:400,opacity:1,overview:1,progress:0};
const compact={left:300,top:700,width:64,height:64,opacity:1,overview:0,progress:.2};
let moving={...overview};
for(let i=0;i<20;i++)moving=design.followDiagram(moving,compact,16);
const exact={...moving},returning=design.followDiagram(moving,overview,0);assert.deepEqual(JSON.parse(JSON.stringify(returning)),exact,'Sem salto ao inverter');
for(let i=0;i<160;i++){
 const next=design.followDiagram(moving,overview,16);
 for(const key of Object.keys(next)){assert(Number.isFinite(next[key]));assert(next[key]>=Math.min(moving[key],overview[key])-1e-10&&next[key]<=Math.max(moving[key],overview[key])+1e-10,'Não deve haver overshoot');}
 assert.equal(next.opacity,1,'O diagrama não pode desaparecer entre título e etapas');moving=next;
}
assert.deepEqual(JSON.parse(JSON.stringify(moving)),overview,'O reposicionamento termina integralmente');
console.log('Continuidade: transições completas nos dois sentidos e diagrama persistente sem saltos nas reversões.');
