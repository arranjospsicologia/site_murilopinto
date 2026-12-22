/* A cena e suas articulações são funções puras da rolagem. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MuriloSurf=api;})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const point=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
  // Se ajustar esses valores, o bonequinho faz coisas incríveis. Mexa em um de cada vez.
  // p, altura/ângulo da prancha, postura (0 deitado, 1 joelhos, 2 em pé),
  // inclinação, flexão, onda (opacidade/x/altura), espuma, grab aéreo.
  const keys=[
    [0,0,0,0,0,0,0,-20,.05,0,0],
    [.14,0,0,0,0,0,0,-20,.05,0,0],
    [.25,0,-2,0,0,0,1,-10,.78,0,0],
    [.29,-1,-4,1,0,0,1,-3,.9,0,0],
    [.31,-1,-5,1,0,0,1,3,.96,0,0],
    [.35,-3,-8,2,-.15,.2,1,14,1.08,0,0],
    [.385,-14,-17,2,-.4,.15,1,22,1.16,0,0],
    [.42,-3,10,2,.45,.75,1,16,1.16,0,0],
    [.455,-14,-16,2,-.4,.12,1,23,1.16,0,0],
    [.49,-3,10,2,.45,.7,1,17,1.16,0,0],
    [.525,-12,-14,2,-.35,.18,1,24,1.16,0,0],
    [.55,-4,-9,2,.3,.55,1,20,1.14,0,0],
    [.60,-6,-12,2,.35,.7,1,20,1.16,0,0],
    [.67,-13,-30,2,-.2,.35,1,20,1.16,0,0],
    [.705,-28,-46,2,.3,.9,1,23,1.05,0,.8],
    [.735,-33,8,2,.2,1,1,26,.85,.1,1],
    [.765,-24,27,2,-.3,.9,.95,30,.65,.35,.65],
    [.80,-10,10,2,.3,.85,.65,34,.42,.65,0],
    [.84,-2,-3,2,0,.7,.2,40,.2,1,0],
    [.865,0,0,2,0,.15,0,44,.1,1,0],
    [.895,0,0,1,0,0,0,49,.05,.8,0],
    [.915,0,0,1,0,0,0,53,.05,.5,0],
    [.95,0,0,0,0,0,0,59,.05,0,0],
    [1,0,0,0,0,0,0,68,.05,0,0]
  ];
  function pose(progress,travel=progress){
    const p=clamp(progress);let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;
    const a=keys[i],b=keys[i+1],t=smooth(clamp((p-a[0])/(b[0]-a[0])));
    const v=a.map((n,j)=>mix(n,b[j],t)),paddle=1-clamp(v[3]),strokePhase=clamp(travel)*Math.PI*48; // remada segue a página, mesmo com a pose parada
   
    const stroke=Math.sin(strokePhase)*paddle;
    return{p,boardY:v[1]+Math.sin(strokePhase*2)*.35*paddle,boardAngle:v[2]+stroke*.65,posture:v[3],bodyLean:v[4],crouch:v[5],waveOpacity:v[6],waveX:v[7],waveScaleY:v[8],foamOpacity:v[9],air:v[10],stroke,strokePhase,paddle,support:1-Math.abs(v[3]-1)};
  }
  // Dois segmentos de braço; o cotovelo acompanha a trajetória da mão.
  function elbow(shoulder,hand){
    const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],distance=Math.max(.001,Math.hypot(dx,dy));
    const upper=7.5,forearm=8,d=clamp(distance,.501,15.499),along=(upper*upper-forearm*forearm+d*d)/(2*d),height=Math.sqrt(Math.max(0,upper*upper-along*along));
    return[shoulder[0]+dx/distance*along+dy/distance*height,shoulder[1]+dy/distance*along-dx/distance*height];
  }
  function rig(v){
    const phase=v.strokePhase,s=Math.sin(phase),roll=Math.sin(phase*2),c=v.crouch,lean=v.bodyLean;
    const prone={hip:[-8,-6+roll*.35],shoulder:[4,-8-roll*.45],head:[10.5,-12-roll*.45],handL:[5+12*Math.cos(phase+Math.PI),-2+5*Math.sin(phase+Math.PI)],handR:[5+12*Math.cos(phase),-1+5*s],kneeL:[-13,-6.5],footL:[-19,-4.5+Math.sin(phase+Math.PI)*.9],kneeR:[-13,-3.5],footR:[-18,-3+s*.9]};
    const kneel={hip:[-5,-8],shoulder:[-1,-15],head:[4,-21],handL:[-9,-3],handR:[11,-3],kneeL:[-4,-3],footL:[-12,-3],kneeR:[5,-3],footR:[-5,-3]};
    const stand={hip:[-1+lean,-12+5*c],shoulder:[lean*4,-22+7*c],head:[1+lean*4,-29+7*c],handL:[-14-lean*2,-19+4*c],handR:[14-lean*2,-20+3*c],kneeL:[-8-3*c,-8+3*c],footL:[-9,-3],kneeR:[7+3*c,-8+3*c],footR:[8,-3]};
    const from=v.posture<=1?prone:kneel,to=v.posture<=1?kneel:stand,t=v.posture<=1?v.posture:v.posture-1;
    const r=Object.fromEntries(Object.keys(from).map(name=>[name,point(from[name],to[name],t)]));
    r.handR=point(r.handR,[12,-3],v.air);r.handL=point(r.handL,[-15,-24],v.air);
    const upright=clamp(v.posture/2),axis=[r.shoulder[0]-r.hip[0],r.shoulder[1]-r.hip[1]],length=Math.hypot(...axis),u=axis.map(n=>n/length),normal=[-u[1],u[0]],halfWidth=mix(3.5,4.8,upright);
    r.shoulderL=[r.shoulder[0]-normal[0]*3.8,r.shoulder[1]-normal[1]*3.8];
    r.shoulderR=[r.shoulder[0]+normal[0]*3.8,r.shoulder[1]+normal[1]*3.8];
    r.hipL=[r.hip[0]-normal[0]*2.5,r.hip[1]-normal[1]*2.5];r.hipR=[r.hip[0]+normal[0]*2.5,r.hip[1]+normal[1]*2.5];
    r.elbowL=elbow(r.shoulderL,r.handL);r.elbowR=elbow(r.shoulderR,r.handR);
    r.torso=[
      [r.shoulder[0]+normal[0]*halfWidth,r.shoulder[1]+normal[1]*halfWidth],
      [r.shoulder[0]+u[0]*4,r.shoulder[1]+u[1]*4],
      [r.shoulder[0]-normal[0]*halfWidth,r.shoulder[1]-normal[1]*halfWidth],
      [r.hip[0]-normal[0]*halfWidth,r.hip[1]-normal[1]*halfWidth],
      [r.hip[0]-u[0]*3,r.hip[1]-u[1]*3],
      [r.hip[0]+normal[0]*halfWidth,r.hip[1]+normal[1]*halfWidth]
    ];return r;
  }
  function create(container){
    const ids=['story-scene','story-wave','wave-mass','story-foam','story-rider','story-body','story-torso','story-head','arm-left','arm-right','leg-left','leg-right'];
    const el=Object.fromEntries(ids.map(id=>[id,container.querySelector('#'+id)]));
    const set=(id,key,value)=>el[id].setAttribute(key,value),f=n=>Math.round(n*1000)/1000;
    const xy=p=>p.map(f).join(' ');
    // approach: { amount 0..1, opacity 0..1, contact: posição da página em que a onda alcança a prancha }.
    const contactPose=pose(.362);
    function render(progress,width,height,travel=progress,approach=null){
      const v=pose(progress,travel),r=rig(v),scale=height<65?.62:.78;
      const along=t=>mix(24,width-24,t)+64*smooth(clamp((t-.92)/.08)),x=along(travel),y=height-9;
      set('story-scene','transform',`translate(${f(x)} ${y}) scale(${scale})`);
      set('story-rider','transform',`translate(0 ${f(v.boardY)}) rotate(${f(v.boardAngle)})`);
      set('story-body','transform','translate(0 0)');
      set('story-torso','d',`M${xy(r.torso[0])}Q${xy(r.torso[1])} ${xy(r.torso[2])}L${xy(r.torso[3])}Q${xy(r.torso[4])} ${xy(r.torso[5])}Z`);
      set('story-head','cx',f(r.head[0]));set('story-head','cy',f(r.head[1]));
      set('arm-left','d',`M${xy(r.shoulderL)}Q${xy(r.elbowL)} ${xy(r.handL)}`);
      set('arm-right','d',`M${xy(r.shoulderR)}Q${xy(r.elbowR)} ${xy(r.handR)}`);
      set('leg-left','d',`M${xy(r.hipL)}L${xy(r.kneeL)}L${xy(r.footL)}`);
      set('leg-right','d',`M${xy(r.hipR)}L${xy(r.kneeR)}L${xy(r.footR)}`);
      const coming=approach&&approach.amount<1;
      set('story-wave','opacity',f(coming?approach.opacity:v.waveOpacity));
      const catchUp=smooth(clamp((v.p-.14)/.21));
      // Já testei a onda mais cedo, mais devagar e aos saltos. Deixa assim.
      // Até o encontro, a onda cruza a tela em velocidade constante, sem depender da pose.
      const waveX=coming?(mix(36,along(approach.contact)+contactPose.waveX*scale,clamp(approach.amount))-x)/scale:mix((36-x)/scale,v.waveX,approach?1:catchUp);
      const waveHeight=coming?mix(.45,contactPose.waveScaleY,clamp(approach.amount)):v.waveScaleY;
      set('story-wave','transform',`translate(${f(waveX)} 0) scale(1 ${f(waveHeight)})`);
      const curl=smooth(clamp((v.p-.60)/.22));
      set('wave-mass','d',`M-40 0C-43-13-32-29-21-29C${f(-15+curl*6)}-29 ${f(-11+curl*9)} ${f(-26+curl*10)} ${f(-11+curl*7)} ${f(-22+curl*12)}C-24-28-28-10-12 0Z`);
      set('story-foam','opacity',f(v.foamOpacity));
      set('story-foam','transform',`translate(${f(v.waveX-16)} 0) scale(${f(1+v.foamOpacity*.4)} 1)`);
      return v;
    }
    return{render};
  }
  return{pose,rig,create,keys:keys.map(k=>k[0])};
});
