// Verifica continuidade, reversibilidade e extremos da sequência de rolagem.
const assert=require('node:assert/strict');
const {pose,keys,create}=require('../surf-story.js');
const samples=Array.from({length:10001},(_,i)=>i/10000);
const forward=samples.map(p=>pose(p));
samples.slice().reverse().forEach(p=>assert.deepEqual(pose(p),forward[Math.round(p*10000)]));
for(const p of keys.slice(1,-1)){
  const left=pose(p-1e-7),right=pose(p+1e-7);
  for(const name of Object.keys(left))assert(Math.abs(left[name]-right[name])<.001,`Salto em ${p}: ${name}`);
}
for(const v of forward){
  for(const n of Object.values(v))assert(Number.isFinite(n));
  for(const name of ['waveOpacity','foamOpacity','paddle'])assert(v[name]>=0&&v[name]<=1);
}
assert.equal(pose(-1).p,0);assert.equal(pose(2).p,1);
assert(pose(.725).boardY<pose(.67).boardY&&pose(.725).boardY<pose(.78).boardY,'O salto precisa de ápice');
assert(pose(.14).waveOpacity===0&&pose(.35).waveOpacity===1);
assert(pose(.825).foamOpacity>.8&&pose(.93).foamOpacity===0);
const attributes=new Map();
const renderer=create({querySelector:id=>({setAttribute:(key,value)=>attributes.set(`${id}:${key}`,String(value))})});
for(const p of samples){renderer.render(p,320,56);for(const value of attributes.values())assert(!/NaN|Infinity|undefined/.test(value));}
renderer.render(.30,1280,72);
const numbers=text=>text.match(/-?\d+(?:\.\d+)?/g).map(Number);
const [tx,ty,rotation]=numbers(attributes.get('#story-body:transform'));
for(const [id,expected] of [['arm-left',[-12,-3]],['arm-right',[12,-3]],['leg-left',[-8,-3]],['leg-right',[7,-3]]]){
  const n=numbers(attributes.get(`#${id}:d`)),x=n.at(-2),y=n.at(-1),a=rotation*Math.PI/180;
  const world=[tx+x*Math.cos(a)-y*Math.sin(a),ty+x*Math.sin(a)+y*Math.cos(a)];
  world.forEach((coordinate,i)=>assert(Math.abs(coordinate-expected[i])<.005,`${id} fora da prancha`));
}
console.log('Surfista: 10.001 posições verificadas; reversão exata, fases contínuas, ápice e apoios na prancha válidos.');
renderer.render(.14,1280,72,.15);
const startScene=numbers(attributes.get('#story-scene:transform'));
const startWave=numbers(attributes.get('#story-wave:transform'));
const left=startScene[0]+startScene[2]*(startWave[0]-40);
assert(left>=0&&left<15,'A onda precisa nascer junto da borda esquerda');
renderer.render(.35,1280,72,.30);
const catchWave=numbers(attributes.get('#story-wave:transform'));
assert(Math.abs((catchWave[0]-12)*.78)<20,'A onda precisa alcançar a prancha no início da experiência');
renderer.render(1,320,56,1);
assert(numbers(attributes.get('#story-scene:transform'))[0]>340,'O personagem deve terminar inteiramente além da borda');
console.log('Onda junto da borda, alcance da prancha e saída completa conferidos.');
