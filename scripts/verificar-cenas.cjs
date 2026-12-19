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
