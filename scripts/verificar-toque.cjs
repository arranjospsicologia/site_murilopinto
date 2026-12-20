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

// Entradas se completam sem novos gestos e não deslocam as linhas do texto.
for(const kind of ['hero','about','quote','skills','course','career','planning','method','contact'])for(const role of ['title','body','skill','photo','context','detail'])for(const direction of [-1,1]){
 for(let rank=0;rank<30;rank++){
  const plan=touch.entryPlan(kind,role,rank,direction);assert(plan.duration>=900&&plan.duration<=1450);assert(plan.delay>=0&&plan.duration+plan.delay<=2035);
  assert(plan.frames[0].opacity>=.08&&plan.frames[0].opacity<=.22,'A entrada precisa ter contraste perceptível em vez de começar quase pronta.');
  assert.equal(plan.easing,'cubic-bezier(.25,.1,.25,1)');
  assert(plan.frames.every(frame=>frame.transform==='none'),'A entrada não deve deslocar nem ampliar texto ou foto.');
  assert.deepEqual(plan.frames.at(-1),{opacity:1,transform:'none'});assert(!/NaN|Infinity/.test(JSON.stringify(plan)));
 }
}
const skills=Array.from({length:10},(_,rank)=>touch.entryPlan('skills','skill',rank));
skills.forEach((p,i)=>{if(i)assert(p.delay>skills[i-1].delay);});assert.equal(skills[0].delay,0);assert.equal(touch.entryPlan('about','body').delay,0);
assert.deepEqual(touch.entryPlan('about','body',0,1),touch.entryPlan('about','body',12,-1),'O parágrafo deve aparecer coeso, sem alternância por linha ou direção.');
let reduce=false,created=[];
const makeNode=()=>({style:{},animate(frames,options){const effect={frames,options,cancel(){this.oncancel?.();},finish(){this.onfinish?.();}};created.push(effect);return effect;}});
const layers=[{node:makeNode(),role:'title',rank:0},{node:makeNode(),role:'body',rank:1},{node:makeNode(),role:'photo',rank:0}];
const entry=touch.createEntrance('about',layers,()=>reduce);
entry.prepare();assert.equal(entry.state,'pending');assert.equal(created.length,0);assert(layers.every(l=>Number(l.node.style.opacity)<1));
entry.play();assert.equal(entry.state,'arriving');assert.equal(created.length,3);assert(created.every(a=>a.options.fill==='both'));
created[0].finish();assert.equal(entry.state,'arriving');created[1].finish();created[2].finish();assert.equal(entry.state,'ready');
assert(layers.every(l=>l.node.style.opacity==='1'&&l.node.style.transform==='none'));
entry.prepare(-1);created=[];entry.play(-1);assert.equal(entry.direction,-1);assert.equal(entry.state,'arriving');
const interrupted=[...created];entry.prepare(1);interrupted.forEach(a=>a.finish());assert.equal(entry.state,'pending','Uma conclusão antiga não pode alterar o quadro preparado para a volta.');
created=[];entry.play();assert.equal(created.length,3);reduce=true;entry.finish();assert.equal(entry.state,'ready');assert(layers.every(l=>l.node.style.opacity==='1'));
entry.prepare();entry.play();assert.equal(entry.state,'ready');assert.equal(created.length,3,'Movimento reduzido não cria novas animações.');
for(const node of [{style:{}},{style:{},animate(){throw Error('unsupported');}}]){
 const fallback=touch.createEntrance('hero',[{node,role:'title',rank:0}]);fallback.prepare();fallback.play();assert.equal(fallback.state,'ready');assert.equal(node.style.opacity,'1');
}
console.log('Conteúdo: entrada completa ao chegar, habilidades graduais, retorno, interrupção, movimento reduzido e fallback legível conferidos.');

// A entrada deve começar com conteúdo suficiente visível, ainda antes de soltar ou encaixar.
reduce=false;created=[];
const cards=Array.from({length:4},()=>({entrance:touch.createEntrance('about',[{node:makeNode(),role:'body',rank:0}]),starts:0}));
cards.forEach(p=>p.entrance.prepare());
const enter=(p,d)=>{p.starts++;p.entrance.play(d);};
touch.updateEntrances(cards,0,1,enter);assert.equal(cards[0].starts,1);
touch.updateEntrances(cards,.08,1,enter);touch.updateEntrances(cards,.29,1,enter);assert.equal(cards[1].starts,0,'A entrada não deve acabar enquanto o quadro está quase inteiro fora de vista.');
touch.updateEntrances(cards,.3,1,enter);assert.equal(cards[1].starts,1);assert.equal(cards[1].entrance.state,'arriving');
touch.updateEntrances(cards,.3,0,enter);touch.updateEntrances(cards,.7,1,enter);touch.updateEntrances(cards,1,1,enter);
assert.equal(cards[1].starts,1,'Encaixar a tela não pode reiniciar a entrada já disparada.');
assert.equal(cards[0].entrance.state,'pending');
touch.updateEntrances(cards,.7,-1,enter);assert.equal(cards[0].starts,2);assert.equal(cards[0].entrance.direction,-1);
touch.updateEntrances(cards,3,1,enter);assert.equal(cards[2].starts,0,'Atalhos não devem enfileirar telas intermediárias.');assert.equal(cards[3].starts,1);
console.log('Disparo: entrada a 30% visível, com dedo ainda em movimento; contraste perceptível, encaixe sem reinício e retorno sem fila.');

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
