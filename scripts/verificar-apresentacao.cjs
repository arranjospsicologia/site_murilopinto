const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../presentation.js'),'utf8'),context);
const {opacity}=context.window.MuriloPresentation;
for(let i=0;i<=10000;i++){
  const t=i/10000;
  for(const a of [0,.045,.09,.16])for(const b of [0,.045,.09,.16]){
    const out=opacity(t,a,true),incoming=opacity(t,b,false);
    assert(out>=0&&out<=1&&incoming>=0&&incoming<=1);
    assert(out*incoming===0,'Textos de duas cenas não podem se sobrepor');
  }
}
assert.equal(opacity(0,0,true),1);assert.equal(opacity(1,0,false),1);
const {water}=context.window.MuriloPresentation;
let previous=Infinity;
for(let i=0;i<=10000;i++){
  const p=i/10000,path=water(p),edge=Number(path.match(/V(-?[\d.]+)/)[1]);
  assert(!/NaN|Infinity|undefined/.test(path));
  assert(edge<=previous,'A água deve revelar a imagem continuamente');previous=edge;
  assert.equal(water(p),path,'A mesma posição deve produzir a mesma forma');
}
assert(Number(water(0).match(/V(-?[\d.]+)/)[1])>1);
assert(Number(water(1).match(/V(-?[\d.]+)/)[1])<0);
console.log('Apresentação: 10.001 quadros; entradas/saídas sem sobreposição entre cenas.');
console.log('Água: 10.001 recortes finitos, contínuos, reversíveis e com revelação completa.');

const {shore}=context.window.MuriloPresentation;
for(let i=0;i<=10000;i++){
 const phase=i/10000,wet=water(phase),dry=shore(phase);
 assert.equal(wet.slice(wet.indexOf('V'),wet.lastIndexOf('V')),dry.slice(dry.indexOf('V'),dry.lastIndexOf('V')),'As duas áreas devem compartilhar exatamente a borda da onda, sem lacuna');
}
console.log('Formação/carreira: 10.001 recortes complementares sem lacuna entre as cenas.');
