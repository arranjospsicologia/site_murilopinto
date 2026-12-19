// Continuidade, reversão, manobras e apoios da sequência de rolagem.
const assert=require('node:assert/strict');
const {pose,rig,keys,create}=require('../surf-story.js');
const samples=Array.from({length:10001},(_,i)=>i/10000),forward=samples.map(pose);
samples.slice().reverse().forEach(p=>assert.deepEqual(pose(p),forward[Math.round(p*10000)]));
for(const p of keys.slice(1,-1)){
  const left=pose(p-1e-7),right=pose(p+1e-7);
  for(const name of Object.keys(left))assert(Math.abs(left[name]-right[name])<.001,`Salto em ${p}: ${name}`);
}
for(const v of forward){
  for(const n of Object.values(v))assert(Number.isFinite(n));
  for(const name of ['waveOpacity','foamOpacity','paddle','support','air'])assert(v[name]>=0&&v[name]<=1);
  const skeleton=rig(v);assert(Object.values(skeleton).flat(Infinity).every(Number.isFinite));
  for(const height of [56,72]){
    const scale=height<65?.62:.78,angle=v.boardAngle*Math.PI/180;
    for(const name of ['head','handL','handR','footL','footR']){
      const [x,y]=skeleton[name],screenY=height-9+(v.boardY+x*Math.sin(angle)+y*Math.cos(angle))*scale;
      assert(screenY-(name==='head'?4.8*scale:0)>0,'O corpo não deve ser cortado pelo alto da faixa');
      assert(screenY+2.25*scale<height,'As articulações devem permanecer dentro da faixa');
    }
  }
}
assert.equal(pose(-1).p,0);assert.equal(pose(2).p,1);
// Pelo menos duas subidas e descidas completas antes do salto.
for(const [start,top,end] of [[.35,.385,.42],[.42,.455,.49]]){
  assert(pose(top).boardY<pose(start).boardY-8&&pose(top).boardY<pose(end).boardY-8);
  assert(pose(top).boardAngle<0&&pose(end).boardAngle>0,'A prancha deve acompanhar a curva da onda');
}
assert(pose(.735).boardY<pose(.705).boardY&&pose(.735).boardY<pose(.765).boardY,'O salto precisa de ápice');
const grab=rig(pose(.735));assert.deepEqual(grab.handR,[12,-3]);assert(grab.handL[1]<-20,'A manobra combina grab e contrapeso do outro braço');
for(const p of [.30,.905]){
  const v=pose(p),r=rig(v);assert.equal(v.support,1,'Deve passar pelos joelhos ao subir e descer');
  for(const name of ['handL','handR','kneeL','kneeR'])assert.equal(r[name][1],-3,`${name} deve apoiar na prancha`);
}
for(const p of [0,.03,.08,.97,1]){
  const r=rig(pose(p));assert(r.head[0]>r.hip[0]+15,'A remada deve ser em perfil');
  assert(Math.abs(r.shoulder[0]-r.hip[0])>Math.abs(r.shoulder[1]-r.hip[1])*3,'O tronco deve estar deitado');
}
const first=rig(pose(.01)),second=rig(pose(.02));
for(const name of ['head','shoulder','footL','footR'])assert.notDeepEqual(first[name],second[name],'A remada deve envolver mais que os braços');
assert(pose(.14).waveOpacity===0&&pose(.35).waveOpacity===1);
assert(pose(.84).foamOpacity===1&&pose(.95).foamOpacity===0);
const attributes=new Map(),renderer=create({querySelector:id=>({setAttribute:(key,value)=>attributes.set(`${id}:${key}`,String(value))})});
for(const p of samples){renderer.render(p,320,56);for(const value of attributes.values())assert(!/NaN|Infinity|undefined/.test(value));}
const numbers=text=>text.match(/-?\d+(?:\.\d+)?/g).map(Number);
renderer.render(.14,1280,72,.15);
const startScene=numbers(attributes.get('#story-scene:transform')),startWave=numbers(attributes.get('#story-wave:transform'));
const left=startScene[0]+startScene[2]*(startWave[0]-40);assert(left>=0&&left<15,'A onda deve nascer junto da borda esquerda');
renderer.render(.35,1280,72,.30);assert(Math.abs((numbers(attributes.get('#story-wave:transform'))[0]-12)*.78)<20,'A onda deve alcançar a prancha no início da experiência');
renderer.render(1,320,56,1);assert(numbers(attributes.get('#story-scene:transform'))[0]>340,'O personagem deve terminar além da borda');
console.log('Surfista: 10.001 poses reversíveis, duas curvas, grab aéreo, apoio ao subir/descer e remada em perfil verificados.');
console.log('Corpo dentro da faixa em desktop/celular; onda, encontro e saída completa conferidos.');
