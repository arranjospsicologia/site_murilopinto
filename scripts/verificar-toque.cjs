'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const touch=require('../touch-presentation.js');

// O deslocamento é contínuo e depende apenas da posição física do carrossel.
for(const width of [280,320,375,390,430,768])for(const count of [1,17,29]){
 const positions=Array.from({length:1000},(_,i)=>-width+(i/999)*(count+1)*width);
 const forward=positions.map(left=>touch.positionAt(left,width,count));
 assert.deepEqual(forward,positions.slice().reverse().map(left=>touch.positionAt(left,width,count)).reverse());
 forward.forEach((p,i)=>{assert(Number.isFinite(p)&&p>=0&&p<=count-1);if(i)assert(p>=forward[i-1]);});
 for(let i=0;i<count;i++)assert.equal(touch.positionAt(i*width,width,count),i);
 if(count>1)assert(Math.abs(touch.positionAt(width*.37,width,count)-.37)<1e-12);
}
for(let i=0;i<10000;i++){
 const count=17,start=i%count,delta=Math.sin(i)*1.4,current=touch.positionAt((start+delta)*390,390,count),velocity=Math.cos(i)*3;
 const target=touch.releaseIndex(start,current,velocity,count);
 assert(target>=0&&target<count&&Number.isInteger(target));assert(Math.abs(target-start)<=1,'Uma passada de mouse não pode pular uma sequência de telas.');
 assert.equal(touch.releaseIndex(start,current,velocity,count,true),start,'Cancelar o gesto deve recuperar a tela de partida.');
}
assert.equal(touch.releaseIndex(5,5.1,0,17),5,'Arraste curto retorna.');
assert.equal(touch.releaseIndex(5,5.45,0,17),6,'Arraste suficiente avança.');
assert.equal(touch.releaseIndex(5,4.55,0,17),4,'O mesmo gesto funciona na volta.');
assert.equal(touch.releaseIndex(5,5.03,1.5,17),6,'Impulso curto e rápido também avança.');
assert.equal(touch.releaseIndex(0,0,-2,17),0);assert.equal(touch.releaseIndex(16,16,2,17),16);
console.log('Carrossel: posição contínua, 10.000 solturas, limites, retorno, cancelamento e impulso conferidos.');

// A barra móvel do Safari não pode repaginar nem reconstruir o percurso.
let width=390,height=844,angle=0,header=61,probes=0;
const classes=new Set(),properties=new Map();
const root={get clientWidth(){return width;},classList:{add:(...names)=>names.forEach(n=>classes.add(n)),toggle:(n,on)=>on?classes.add(n):classes.delete(n)},style:{setProperty:(k,v)=>properties.set(k,v)}};
const element=tag=>({style:{},setAttribute(){},append(){},getBoundingClientRect(){if(tag==='div')probes++;return{height};},remove(){}});
const context={module:{exports:{}},URLSearchParams,Math,Set,
 location:{search:''},navigator:{maxTouchPoints:1},matchMedia:()=>({matches:true}),screen:{orientation:{get angle(){return angle;}}},get innerHeight(){return height;},
 getComputedStyle:()=>({paddingBottom:'56px'}),
 document:{documentElement:root,fonts:{status:'loaded'},body:{append(){}},querySelector:s=>s==='.site-header'?{getBoundingClientRect:()=>({height:header})}:element('container'),createElement:element}
};context.window=context;context.globalThis=context;
vm.runInNewContext(fs.readFileSync(require.resolve('../touch-presentation.js'),'utf8'),context);
const api=context.module.exports;assert(api.eligible());const carousel=api.create({stage:{},chapters:[],design:{}});
const first=carousel.prepare();assert(classes.has('native-carousel'));assert.equal(properties.get('--native-view-height'),'844px');
for(const next of [760,928,820,844]){height=next;assert.equal(carousel.shouldMeasure(),false);assert.equal(carousel.prepare(),first);assert.equal(properties.get('--native-view-height'),'844px');}
assert.equal(probes,1);width=844;height=390;angle=90;assert(carousel.shouldMeasure());assert.notEqual(carousel.prepare(),first);assert.equal(probes,2);assert(classes.has('native-landscape'));assert(classes.has('native-short'));
header=65;carousel.prepare();assert.equal(probes,2);
console.log('Geometria: altura estável quando as barras mudam; largura/orientação recompõem a tela.');

const panels=[{kind:'planning',start:0}];let cursor=1;
for(let step=0;step<5;step++)for(let page=0;page<[2,3,1,2,1][step];page++)panels.push({kind:'method',methodIndex:step,start:cursor++});
assert.equal(touch.methodProgressAt(panels,0),0);
for(let step=0;step<5;step++)assert.equal(touch.methodProgressAt(panels,panels.filter(p=>p.methodIndex===step).at(-1).start),(step+1)/5);
let previous=0;
for(let i=0;i<=10000;i++){
 const p=touch.methodProgressAt(panels,i/10000*cursor);assert(p>=previous&&p<=1);previous=p;
 const arc=touch.progressArc(p);assert(!/NaN|Infinity/.test(arc));
 if(p>0){const numbers=arc.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number);assert(Math.abs(Math.hypot(numbers.at(-2)-140,numbers.at(-1)-140)-97)<1e-8);}
}
for(const [preference,system,result] of [['system',true,true],['system',false,false],['reduce',false,true],['full',true,false]])assert.equal(touch.motionReduced(preference,system),result);
console.log('Método: arco contínuo com um quinto por etapa; movimento reduzido preserva a escolha do visitante.');
