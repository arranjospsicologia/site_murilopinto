const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../scene-design.js'),'utf8'),ctx);
const design=ctx.window.MuriloSceneDesign;
for(const [width,height] of [[264,258],[1000,330]]){
  const sizes=Array.from({length:10},()=>({w:width<300?99:205,h:40}));
  const layouts=design.spiral(10,width,height,sizes);
  assert.equal(layouts.length,10);assert.equal(layouts[9].length,10);
  layouts.forEach((points,k)=>points.forEach((p,i)=>{
    assert(Number.isFinite(p.x)&&Number.isFinite(p.y));
    assert(p.x>=sizes[i].w/2&&p.x<=width-sizes[i].w/2);
    assert(p.y>=sizes[i].h/2&&p.y<=height-sizes[i].h/2);
  }));
  assert.equal(JSON.stringify(layouts),JSON.stringify(design.spiral(10,width,height,sizes)));
}
console.log('Espiral: dez habilidades acumuladas, posições finitas, dentro da área e determinísticas.');
