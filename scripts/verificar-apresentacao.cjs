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
console.log('Apresentação: 10.001 quadros; entradas/saídas sem sobreposição entre cenas.');
