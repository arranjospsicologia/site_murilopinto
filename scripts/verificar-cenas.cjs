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
