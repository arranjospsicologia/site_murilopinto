/* A cena é uma função pura da rolagem: nenhum relógio, inércia ou fila. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MuriloSurf=api;})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  // p, altura prancha, rotação prancha, rotação corpo, y corpo, onda, x onda, altura onda, espuma.
  const keys=[
    [0,0,0,78,-7,0,-20,.05,0],[.14,0,0,78,-7,0,-20,.05,0],
    [.25,0,-2,78,-7,1,-10,.78,0],[.30,-1,-5,32,-11,1,-6,.9,0],
    [.35,-3,-8,0,-20,1,-2,1,0],[.48,-6,-5,-4,-20,1,3,1.08,0],
    [.55,-4,-9,3,-19,1,5,1.1,0],[.60,-7,-18,5,-17,1,10,1.14,0],
    [.67,-11,-22,-7,-20,1,16,1.16,0],[.725,-20,-8,2,-20,1,19,.92,0],
    [.78,-13,9,7,-20,.9,24,.62,.25],[.825,-5,5,0,-18,.35,32,.3,.9],
    [.87,0,0,0,-20,0,41,.1,1],[.90,0,0,30,-11,0,49,.05,.8],
    [.93,0,0,78,-7,0,57,.05,0],[1,0,0,78,-7,0,68,.05,0]
  ];
  function pose(progress){
    const p=clamp(progress);let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;
    const a=keys[i],b=keys[i+1],t=smooth(clamp((p-a[0])/(b[0]-a[0])));
    const v=a.map((n,j)=>mix(n,b[j],t));
    const paddle=clamp((v[3]-25)/53),stroke=Math.sin(p*Math.PI*48)*paddle;
    const support=smooth(clamp((p-.25)/.05))*smooth(clamp((.35-p)/.05));
    return{p,boardY:v[1],boardAngle:v[2],bodyAngle:v[3],bodyY:v[4],waveOpacity:v[5],waveX:v[6],waveScaleY:v[7],foamOpacity:v[8],stroke,paddle,support};
  }
  function create(container){
    const ids=['story-scene','story-wave','wave-mass','story-foam','story-rider','story-body','arm-left','arm-right','leg-left','leg-right'];
    const el=Object.fromEntries(ids.map(id=>[id,container.querySelector('#'+id)]));
    const set=(id,key,value)=>el[id].setAttribute(key,value),f=n=>Math.round(n*1000)/1000;
    function render(progress,width,height,travel=progress){
      const v=pose(progress),scale=height<65?.62:.78;
      const x=mix(24,width-24,travel)+64*smooth(clamp((travel-.92)/.08)),y=height-9;
      set('story-scene','transform',`translate(${f(x)} ${y}) scale(${scale})`);
      set('story-rider','transform',`translate(0 ${f(v.boardY)}) rotate(${f(v.boardAngle)})`);
      set('story-body','transform',`translate(-2 ${f(v.bodyY)}) rotate(${f(v.bodyAngle)})`);
      // Apoios em coordenadas da prancha, convertidos para o corpo articulado.
      const angle=v.bodyAngle*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
      const onBoard=(x,y)=>[c*(x+2)+s*(y-v.bodyY),-s*(x+2)+c*(y-v.bodyY)];
      const blend=(a,b)=>a.map((n,i)=>f(mix(n,b[i],v.support)));
      const handL=blend([-14-v.stroke*4,2+v.stroke*7],onBoard(-12,-3));
      const handR=blend([14+v.stroke*3,1-v.stroke*6],onBoard(12,-3));
      const footL=blend([-7,17],onBoard(-8,-3)),footR=blend([7,17],onBoard(7,-3));
      const elbowL=blend([-11-v.stroke*3,v.stroke*3],[-9,5]),elbowR=blend([10+v.stroke*2,-1-v.stroke*4],[10,4]);
      const kneeL=blend([-9,12-v.paddle*2],[-8,9]),kneeR=blend([9,12+v.paddle*2],[8,9]);
      set('arm-left','d',`M-4-3Q${elbowL} ${handL}`);set('arm-right','d',`M4-3Q${elbowR} ${handR}`);
      set('leg-left','d',`M-4 6Q${kneeL} ${footL}`);set('leg-right','d',`M4 6Q${kneeR} ${footR}`);
      set('story-wave','opacity',f(v.waveOpacity));
      const catchUp=smooth(clamp((v.p-.14)/.21)),waveX=mix((36-x)/scale,v.waveX,catchUp);
      set('story-wave','transform',`translate(${f(waveX)} 0) scale(1 ${f(v.waveScaleY)})`);
      const curl=smooth(clamp((v.p-.60)/.22));
      set('wave-mass','d',`M-40 0C-43-13-32-29-21-29C${f(-15+curl*6)}-29 ${f(-11+curl*9)} ${f(-26+curl*10)} ${f(-11+curl*7)} ${f(-22+curl*12)}C-24-28-28-10-12 0Z`);
      set('story-foam','opacity',f(v.foamOpacity));
      set('story-foam','transform',`translate(${f(v.waveX-16)} 0) scale(${f(1+v.foamOpacity*.4)} 1)`);
      return v;
    }
    return{render};
  }
  return{pose,create,keys:keys.map(k=>k[0])};
});
