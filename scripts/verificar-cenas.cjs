const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../scene-design.js'),'utf8'),ctx);
const design=ctx.window.MuriloSceneDesign,g=design.goldenGeometry();
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
assert(Math.abs(g.width/g.height-g.phi)<1e-12,'O retângulo deve ter proporção áurea');
for(let i=0;i<5;i++){
 const side=distance(g.points[i],g.points[(i+1)%5]),diagonal=distance(g.points[i],g.points[(i+2)%5]);
 assert(Math.abs(diagonal/side-g.phi)<1e-12,'As diagonais do pentágono devem ter proporção áurea');
}
for(let i=0;i<g.spiral.length-16;i++)assert(Math.abs(g.spiral[i].radius/g.spiral[i+16].radius-g.phi)<1e-12,'A espiral reduz o raio por phi a cada quarto de volta');
console.log('Metodologia: retângulo, pentágono e espiral calculados pela proporção áurea.');
