'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const touch=require('../touch-presentation.js');

// O progresso é função da posição real, independentemente do percurso ou da direção.
for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
 const m=touch.metrics(width,height,61,56);
 assert.equal(m.height,height);assert(m.frame>0&&m.frame<=height);
 for(const count of [1,2,6,30]){
  assert(touch.extent(count,m)>=m.frame+m.header);
  const positions=Array.from({length:1500},(_,i)=>-400+i*21.3);
  const forward=positions.map(y=>touch.panelAt(y,300,count,m.stride));
  const backward=positions.slice().reverse().map(y=>touch.panelAt(y,300,count,m.stride)).reverse();
  assert.deepEqual(forward,backward);
  forward.forEach((index,i)=>{assert(index>=0&&index<count);if(i)assert(index>=forward[i-1]);});
  for(let i=0;i<count;i++)assert.equal(touch.panelAt(300+i*m.stride,300,count,m.stride),i);
 }
}

// A barra do Safari muda a altura visual sem invalidar a composição/paginação.
let width=390,height=844,angle=0,header=61,probes=0;
const classes=new Set(),properties=new Map();
const root={get clientWidth(){return width;},classList:{add:x=>classes.add(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)},style:{setProperty:(k,v)=>properties.set(k,v)}};
const context={module:{exports:{}},URLSearchParams,Math,Set,WeakSet,
 location:{search:''},navigator:{maxTouchPoints:1},matchMedia:()=>({matches:true}),
 screen:{orientation:{get angle(){return angle;}}},scrollY:0,get innerHeight(){return height;},
 getComputedStyle:()=>({paddingBottom:'56px'}),cancelAnimationFrame:()=>{},
 document:{documentElement:root,fonts:{status:'loaded'},body:{append:()=>{}},querySelector:()=>({getBoundingClientRect:()=>({height:header})}),createElement:()=>({style:{},getBoundingClientRect:()=>{probes++;return{height};},remove:()=>{}})}
};
context.window=context;context.globalThis=context;
vm.runInNewContext(fs.readFileSync(require.resolve('../touch-presentation.js'),'utf8'),context);
const api=context.module.exports;
assert(api.eligible());
const native=api.create({stage:{},chapters:[],design:{}});
const first=native.prepare();assert.equal(properties.get('--native-view-height'),'844px');
for(const next of [760,820,660,844]){
 height=next;assert.equal(native.shouldMeasure(),false);assert.equal(native.prepare(),first);
 assert.equal(properties.get('--native-view-height'),'844px');
}
assert.equal(probes,1,'Altura visual não deve medir novamente o svh.');
width=844;height=390;angle=90;assert(native.shouldMeasure());assert.notEqual(native.prepare(),first);
assert.equal(properties.get('--native-view-height'),'390px');assert(classes.has('native-landscape'));assert(classes.has('native-short'));
assert.equal(probes,2);assert.equal(native.shouldMeasure(),false);
header=65;assert.notEqual(native.prepare(),first);assert.equal(probes,2,'Alteração de cabeçalho preserva a altura estável.');
console.log('Toque: percurso reversível, quadros locais e geometria estável durante alterações da barra do navegador.');

// Cada etapa ocupa apenas o seu quinto do círculo, inclusive com texto paginado.
for(let step=0;step<5;step++)for(const pages of [1,2,4]){
 const stride=451,first=1000,last=first+(pages-1)*stride;
 const start=first-stride*.5,end=last+stride*.5;
 assert.equal(touch.methodProgress(step,start,first,last,stride),step/5);
 assert.equal(touch.methodProgress(step,end,first,last,stride),(step+1)/5);
 for(let i=0;i<=1000;i++){
  const y=start+(end-start)*i/1000,p=touch.methodProgress(step,y,first,last,stride);
  assert(p>=step/5-1e-12&&p<=(step+1)/5+1e-12);
  if(step<4)assert(p<1,'O círculo só pode se completar na quinta etapa.');
  const arc=touch.progressArc(p);assert(!/NaN|Infinity/.test(arc));
  if(p>0){const numbers=arc.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number),x=numbers.at(-2),cy=numbers.at(-1);assert(Math.abs(Math.hypot(x-140,cy-140)-97)<1e-8);}
 }
}
for(let i=0;i<=1000;i++){
 const t=i/1000,wipe=touch.careerWipe(t);
 assert(!/NaN|Infinity/.test(wipe.incoming+wipe.outgoing));
 const incoming=wipe.incoming.slice(8,-1).split(',').slice(0,7),outgoing=wipe.outgoing.slice(8,-1).split(',').slice(2).reverse();
 assert.deepEqual(incoming,outgoing,'Os dois recortes devem compartilhar exatamente a mesma borda.');
}
let wipe=touch.advanceWipe(null,0,0);
wipe=touch.advanceWipe(wipe,1,0);wipe=touch.advanceWipe(wipe,1,360);assert.equal(wipe.value,.5);
wipe=touch.advanceWipe(wipe,0,360);assert.equal(wipe.value,.5,'A reversão parte do ponto atual.');
wipe=touch.advanceWipe(wipe,0,1080);assert.equal(wipe.value,0);
wipe=touch.advanceWipe(wipe,1,1080);wipe=touch.advanceWipe(wipe,1,1800);assert.equal(wipe.value,1,'A onda conclui sem novos eventos de rolagem.');
console.log('Carreira: onda complementar completa e reversível. Método: cinco setores corretos, independentes de escala e paginação.');

// As cenas mais recentes substituem a fila; a onda conclui sem novo scroll.
let scene=touch.advanceScene(null,0,0);
scene=touch.advanceScene(scene,1,100);assert.equal(scene.value,0);assert.equal(scene.toIndex,1);
scene=touch.advanceScene(scene,1,510);assert.equal(scene.value,.5);
scene=touch.advanceScene(scene,0,510);assert.equal(scene.value,.5,'Reversão não pode saltar para uma cena inteira.');
scene=touch.advanceScene(scene,0,1330);assert.equal(scene.fromIndex,0);assert.equal(scene.toIndex,0);
scene=touch.advanceScene(scene,1,1400);scene=touch.advanceScene(scene,1,2000);
scene=touch.advanceScene(scene,12,2000);assert.equal(scene.toIndex,12);assert.equal(scene.fromIndex,1);
scene=touch.advanceScene(scene,12,2820);assert.equal(scene.fromIndex,12);assert.equal(scene.toIndex,12);
for(let i=0;i<10000;i++){
 const request=(i*7)%19;scene=touch.advanceScene(scene,request,3000+i*17);
 assert(Number.isFinite(scene.value)&&scene.value>=0&&scene.value<=1);
 assert(scene.fromIndex>=0&&scene.fromIndex<19&&scene.toIndex>=0&&scene.toIndex<19);
 const visible=new Set([scene.fromIndex,scene.toIndex]);assert(visible.size<=2);
}
const latest=scene.to===1?scene.toIndex:scene.fromIndex;
scene=touch.advanceScene(scene,latest,200000);assert.equal(scene.fromIndex,latest);assert.equal(scene.toIndex,latest);

const route=Array.from({length:19},(_,i)=>({start:i*451,length:451}));
for(let i=0;i<route.length;i++)assert.equal(touch.sceneAt(route,route[i].start),i);
const positions=Array.from({length:1000},(_,i)=>i*13.7);
assert.deepEqual(positions.map(y=>touch.sceneAt(route,y)),positions.slice().reverse().map(y=>touch.sceneAt(route,y)).reverse());
const methods=[];let start=0;
for(let step=0;step<5;step++)for(let page=0;page<[1,3,2,1,2][step];page++){methods.push({kind:'method',methodIndex:step,start,length:451});start+=451;}
for(let step=0;step<5;step++){
 const range=methods.filter(p=>p.methodIndex===step),first=range[0],last=range.at(-1),finish=last.start+last.length*(step===4?.7:1);
 assert.equal(touch.methodProgressAt(methods,first,first.start),step/5);
 assert.equal(touch.methodProgressAt(methods,last,finish),(step+1)/5);
 for(let i=0;i<=1000;i++){const y=first.start+(finish-first.start)*i/1000,p=touch.methodProgressAt(methods,first,y);assert(p>=step/5&&p<=(step+1)/5);if(step<4)assert(p<1);}
}
assert.equal(touch.motionReduced('system',true),true);
assert.equal(touch.motionReduced('system',false),false);
assert.equal(touch.motionReduced('reduce',false),true);
assert.equal(touch.motionReduced('full',true),false,'A ativação explícita permite movimento sem alterar o aparelho.');
console.log('Palco de toque: 10.000 mudanças rápidas, reversão contínua, conclusão parada, cinco etapas e preferência de movimento verificados.');
assert.equal(touch.sceneAt([{start:0},{start:596.125}],596),1,'Arredondar a rolagem não pode prender a âncora na cena anterior.');
for(const extraViewport of [0,44,84,132,200]){
 const lead=451*.25+extraViewport,actualBottom=route.at(-1).start-extraViewport;
 assert.equal(touch.sceneAt(route,actualBottom,lead),route.length-1,'Contato precisa continuar acessível com a barra do Safari recolhida.');
}
const lastMethod=methods.at(-1),earlyEnd=lastMethod.start+lastMethod.length*.55;
assert.equal(touch.methodProgressAt(methods,lastMethod,earlyEnd,earlyEnd),1);
console.log('Âncoras fracionárias e contato no fim da página continuam acessíveis após mudanças da barra do Safari.');
function polygonPoints(value){return value.slice(8,-1).split(',').map(p=>p.trim().split(/\s+/).map(Number.parseFloat));}
function includesPoint(points,x,y){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
for(const direction of [-1,1])for(let frame=0;frame<=100;frame++){
 const masks=touch.sceneMasks(frame/100,direction),a=polygonPoints(masks.incoming),b=polygonPoints(masks.outgoing);
 for(let x=0;x<9;x++)for(let y=0;y<9;y++)assert.equal(Number(includesPoint(a,5.17+x*10.7,4.31+y*10.9))+Number(includesPoint(b,5.17+x*10.7,4.31+y*10.9)),1,'Os recortes não podem deixar uma lacuna ou sobrepor as duas cenas.');
}
console.log('Máscaras: cobertura complementar da tela nos dois sentidos, sem lacunas nem sobreposição de painéis.');
