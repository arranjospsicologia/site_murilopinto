/* A onda e o surfista na tela: usados pela introdução, enquanto a prancha carrega, e depois pela própria prancha.
   O desenho e as manobras são os aprovados (surfista.js); aqui eles só são postos no SVG. */
window.Onda=(()=>{
'use strict';
const calmo=matchMedia('(prefers-reduced-motion:reduce)'),g$=id=>document.getElementById(id),f1=n=>Math.round(n*10)/10,xy=p=>p.map(f1).join(' ');
const lim=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),suave=(a,b,n)=>{n=lim((n-a)/(b-a));return n*n*(3-2*n)};
const mistura=(a,b,q)=>{const o={};for(const n in a)o[n]=a[n]+(b[n]-a[n])*q;return o};
const set=(id,n,o)=>g$(id).setAttribute(n,o);
let entrada=calmo.matches?1:0,roda=true,ultimo=0;
// primeiro ele rema e fica em pé; depois vai e volta entre as manobras, e a rolagem também o empurra
function pose(ms,t,dt){
  const u=(calmo.matches?0:ms*.00007)+t*.12,z=u%2,v=MuriloSurf.pose(.37+.165*(z<1?z:2-z));
  if(entrada<1&&t<.6){entrada=Math.min(1,entrada+dt/2600);return mistura(MuriloSurf.pose(.18+.24*entrada),v,suave(.75,1,entrada))}
  entrada=1;return v;
}
function poe(x,y,esc,v){
  set('story-scene','transform',`translate(${f1(x)} ${f1(y)}) scale(${esc.toFixed(3)})`);
  set('story-rider','transform',`translate(0 ${v.boardY.toFixed(2)}) rotate(${v.boardAngle.toFixed(2)})`);
}
function pinta(v){
  const r=MuriloSurf.rig(v),T=r.torso;
  set('story-torso','d',`M${xy(T[0])}Q${xy(T[1])} ${xy(T[2])}L${xy(T[3])}Q${xy(T[4])} ${xy(T[5])}Z`);
  set('story-head','cx',f1(r.head[0]));set('story-head','cy',f1(r.head[1]));
  set('arm-left','d',`M${xy(r.shoulderL)}Q${xy(r.elbowL)} ${xy(r.handL)}`);set('arm-right','d',`M${xy(r.shoulderR)}Q${xy(r.elbowR)} ${xy(r.handR)}`);
  set('leg-left','d',`M${xy(r.hipL)}L${xy(r.kneeL)}L${xy(r.footL)}`);set('leg-right','d',`M${xy(r.hipR)}L${xy(r.kneeR)}L${xy(r.footR)}`);
  set('story-wave','opacity',v.waveOpacity.toFixed(2));set('story-wave','transform',`translate(${v.waveX.toFixed(2)} 0) scale(1 ${v.waveScaleY.toFixed(3)})`);
  const c=suave(.6,.82,v.p);
  set('wave-mass','d',`M-40 0C-43-13-32-29-21-29C${f1(-15+c*6)}-29 ${f1(-11+c*9)} ${f1(-26+c*10)} ${f1(-11+c*7)} ${f1(-22+c*12)}C-24-28-28-10-12 0Z`);
  set('story-foam','opacity',v.foamOpacity.toFixed(2));set('story-foam','transform',`translate(${(v.waveX-16).toFixed(2)} 0) scale(${(1+v.foamOpacity*.4).toFixed(3)} 1)`);
}
// lugar da introdução: no meio da tela, maior do que na prancha
const meio=()=>{const l=document.documentElement.clientWidth,a=innerHeight;return{x:l*.52,y:a*.56,esc:Math.min(6,l/78)}};
(function quadro(ms){
  if(!roda)return;
  const m=meio(),v=pose(ms,0,Math.min(50,ms-ultimo));ultimo=ms;pinta(v);poe(m.x,m.y,m.esc,v);
  if(!calmo.matches)requestAnimationFrame(quadro);
})(performance.now());
return{pose,poe,pinta,meio,para(){roda=false}};
})();
