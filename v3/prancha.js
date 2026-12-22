/* A prancha: um objeto em três dimensões que a rolagem percorre e vira.
   A malha é desenhada em WebGL; os textos são HTML preso à superfície dela. */
(async()=>{
'use strict';
const raiz=document.documentElement,$=s=>document.querySelector(s);
const tela=$('#prancha'),gl=tela.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
if(!gl)throw'sem WebGL 2';                       // fica a página comum
const celular=matchMedia('(max-width:820px)'),calmo=matchMedia('(prefers-reduced-motion:reduce)');
const lim=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),suave=(a,b,n)=>{n=lim((n-a)/(b-a));return n*n*(3-2*n)};
const L=5.4,M2=L/2,ESP=.15,FOCO=1/Math.tan(15*Math.PI/180),RAD=Math.PI/180;

/* ---------- Forma ---------- */
const contorno=[[0,.4],[.012,.55],[.05,.70],[.13,.83],[.28,.95],[.48,1],[1,1]];
function pchip(xs,ys){                           // interpolação que nunca passa do ponto
  const n=xs.length,d=[],m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;
    const h=xs[i+1]-xs[i],t=(x-xs[i])/h,u=1-t;return ys[i]*(1+2*t)*u*u+m[i]*h*t*u*u+ys[i+1]*t*t*(3-2*t)-m[i+1]*h*t*t*u};
}
const larg=pchip(contorno.map(p=>p[0]),contorno.map(p=>p[1]));
const largura=x=>{const t=x/L+.5;return t<.48?larg(t):Math.sqrt(1-Math.pow(lim((t-.48)/.52),2.6))},espessura=x=>{const t=x/L+.5;return ESP*Math.pow(lim(Math.min((t+.012)/.2,(1-t)/.24)),.42)};
const curva=x=>x>0?.17*Math.pow(x/M2,2.6):.07*Math.pow(-x/M2,2.4);
const pos=[],nor=[],cor=[],idx=[];
{
  const N=150;
  // meia seção: lateral reta (onde vai a frase), canto macio e convés levemente abaulado
  const quarto=[[0,0],[0,.03],[0,.05],[.002,.058],[.007,.065],[.016,.07],[.032,.0735],[.07,.0755],[.16,.077],[.3,.0778],[.5,.078]];
  const volta=[],q2=quarto.map(([a,z])=>[a,-z]);
  for(const p of quarto)volta.push([1,p]);for(const p of quarto.slice(0,-1).reverse())volta.push([-1,p]);
  for(const p of q2.slice(1))volta.push([-1,p]);for(const p of q2.slice(0,-1).reverse())volta.push([1,p]);
  const M=volta.length-1;
  const xs=[...Array(N+1)].map((_,i)=>{const t=i/N;return L*((t<.5?.5*Math.pow(2*t,1.35):1-.5*Math.pow(2-2*t,1.6))-.5)});
  const P=(i,j)=>{const x=xs[i],w=largura(x),[l,[a,z]]=volta[j];return[x,l*Math.max(0,w/2-a*w),z*espessura(x)/ESP+curva(x)]};
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
    const p=P(i,j),a=P(Math.max(0,i-1),j),b=P(Math.min(N,i+1),j),c=P(i,j?j-1:M-1),d=P(i,j<M?j+1:1);
    const u=b.map((v,k)=>v-a[k]),v=d.map((q,k)=>q-c[k]);
    let n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);
    pos.push(...p);nor.push(...n);cor.push(0);
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const c0=pos.length/3;pos.push(xs[0],0,curva(xs[0]));nor.push(-1,0,0);cor.push(0);
  for(let j=0;j<M;j++)idx.push(c0,j,j+1);
}
const QUILHAS=[{x:-1.72,y:.3,c:1,id:'q1'},{x:-1.72,y:-.3,c:1,id:'q2'},{x:-2.14,y:0,c:2,id:'q3'}];
{
  const bez=(a,b,c,d,t)=>a.map((_,k)=>{const u=1-t;return u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]});
  for(const q of QUILHAS){
    const base=-espessura(q.x)/2+curva(q.x)+.012,G=22,p=(s,h,lado)=>[q.x+s,q.y+lado*.013*(1-.75*h/.4),base-h];
    const fr=[],tr=[];
    for(let i=0;i<=G;i++){const t=i/G;fr.push(bez([.21,0],[.15,.17],[.02,.36],[-.2,.385],t));tr.push(bez([-.17,0],[-.13,.13],[-.13,.27],[-.215,.375],t))}
    for(const lado of[1,-1]){
      const b0=pos.length/3;
      for(let i=0;i<=G;i++)for(const o of[fr[i],tr[i]]){pos.push(...p(o[0],o[1],lado));nor.push(0,lado,0);cor.push(q.c)}
      for(let i=0;i<G;i++){const a=b0+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    }
    for(const [lin,nx] of[[fr,.8],[tr,-.8]]){
      const b0=pos.length/3;
      for(let i=0;i<=G;i++)for(const lado of[1,-1]){pos.push(...p(lin[i][0],lin[i][1],lado));nor.push(nx,lado*.2,-.55);cor.push(q.c)}
      for(let i=0;i<G;i++){const a=b0+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    }
  }
}

/* ---------- Tinta ---------- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float c;
uniform mat4 mvp;uniform mat3 giro;uniform vec2 desl;uniform highp float estica;out vec3 vp,vo,vn;out float vc;
void main(){vp=p;vo=n;vn=giro*n;vc=c;vec3 q=p;
  if(c>.5)q.z=mix(.03,p.z,1.-smoothstep(1.02,1.5,estica));   // as quilhas crescem quando o fundo termina de passar
  gl_Position=mvp*vec4(q,1.);gl_Position.xy+=desl*gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;in vec3 vp,vo,vn;in float vc;out vec4 s;
uniform sampler2D pintura,nome,frase;uniform vec4 rNome,rFrase;uniform float sombra,vira,agua,estica,pFrase;uniform vec2 faixas,lugar;uniform float cores;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float r(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  if(sombra>0.){s=vec4(0.,.03,.05,1.)*sombra;return;}
  vec3 n=normalize(vn),o=normalize(vo);if(!gl_FrontFacing&&vc>.5)n=n.z<0.?-n:n;
  vec3 k;float brilho=.32;
  if(vc>.5){k=vc>1.5?vec3(.16,.42,.58):vec3(.075,.125,.16);brilho=.5;}
  else{
    vec3 creme=vec3(.937,.922,.875),azul=vec3(.655,.78,.85);
    // fundo da prancha: bico âmbar e rabeta coral, separados do azul por listras de prancha antiga
    float bico=(vp.x-faixas.x)*28.,rabo=(faixas.y-vp.x)*28.;vec3 marinho=vec3(.07,.15,.24),ambar=vec3(.98,.75,.27),coral=vec3(.99,.56,.40);
    vec3 liso=azul;azul=mix(azul,ambar,smoothstep(-.02,.02,bico));azul=mix(azul,coral,smoothstep(-.02,.02,rabo));
    float lb=step(abs(bico),1.),lr=step(abs(rabo),1.);
    azul=mix(azul,creme,max(lb,lr));azul=mix(azul,marinho,max(step(abs(bico-.55),.24),step(abs(rabo-.55),.24)));azul=mix(azul,coral,step(abs(bico+.45),.24));azul=mix(azul,ambar,step(abs(rabo+.45),.24));azul=mix(liso,azul,cores);
    k=mix(creme,azul,smoothstep(.55,.9,-o.z));
    float face=smoothstep(.35,.6,abs(o.z)),fio=(1.-smoothstep(.0045,.0062,abs(vp.y)))*(o.z>0.?1.:1.-smoothstep(1.1,1.5,estica));
    vec3 pau=mix(vec3(.62,.43,.22),vec3(.84,.67,.44),.5+.5*sin(vp.y*900.))*(.9+.2*r(vec2(vp.x*60.,vp.y*900.)));
    k=mix(k,pau,fio*face);
    if(o.z>.2){
      // a pintura é um desenho só, da rabeta ao bico: o nome na ponta e os seis trabalhos em seguida
      float x=vp.x*lugar.x,u=(x-lugar.y)/${L.toFixed(1)}+.5;
      vec4 a=texture(pintura,vec2(u,vira>0.?vp.y+.5:.5-vp.y))*step(0.,u);   // depois do último trabalho a cor segue até o bico
      a*=smoothstep(.45,.8,o.z);k=k*(1.-a.a)+a.rgb;
      vec2 q=vira>0.?vec2(vp.y-rNome.y,x-rNome.x)/rNome.wz:vec2(x-rNome.x,rNome.y-vp.y)/rNome.zw;
      if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 b=texture(nome,q)*smoothstep(.45,.8,o.z);k=k*(1.-b.a)+b.rgb;}
    }
    if(o.y<-.2){
      // em linha reta com a borda naquele ponto
      float g=pFrase/2.7,z=vp.z-.17*pow(g,2.6),d=.17*2.6/2.7*pow(g,1.6)/estica,x=(vp.x-pFrase)*estica;
      vec2 q=1.-vec2((x+d*z-rFrase.x)/rFrase.z,(rFrase.y-z+d*x)/rFrase.w);   // a frase é lida com a prancha já virada
      if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 b=texture(frase,q)*smoothstep(.5,.75,-o.y);k=k*(1.-b.a)+b.rgb;}
    }
  }
  vec3 luz=normalize(vec3(-.45,.62,.85));
  float d=max(dot(n,luz),0.),e=pow(max(dot(reflect(-luz,n),vec3(0,0,1)),0.),38.);
  float borda=pow(1.-max(n.z,0.),2.2);
  k*=mix(.60,.70,agua)+.44*d;k=mix(k,k*vec3(.72,.86,.98),agua*.35);
  k+=e*brilho*vec3(1.,.98,.94)*.55;k=mix(k,k*.72,borda*.55);
  k+=(h(gl_FragCoord.xy*.71+vp.xy)-.5)*.055;
  s=vec4(k,1.);
}`;
const prog=gl.createProgram();
for(const[t,f]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,f);gl.compileShader(o);gl.attachShader(prog,o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw gl.getShaderInfoLog(o)}
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw'programa não montou';gl.useProgram(prog);
const U=Object.fromEntries(['mvp','giro','desl','pintura','nome','frase','rNome','rFrase','sombra','vira','agua','estica','pFrase','faixas','lugar','cores'].map(n=>[n,gl.getUniformLocation(prog,n)]));
[[pos,3],[nor,3],[cor,1]].forEach(([v,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
const texturas=[0,1,2].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return t});
gl.uniform1i(U.pintura,0);gl.uniform1i(U.nome,1);gl.uniform1i(U.frase,2);
function carrega(i,fonte){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texturas[i]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fonte);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);
}
const imagem=src=>new Promise((ok,erro)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=erro;i.src=src});
const script=src=>new Promise((ok,erro)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=erro;document.head.append(s)});
let adesivos;
try{
  await Promise.all([document.fonts.load('100px Bebas'),document.fonts.load('400 16px Inter'),...(adesivos=[],Object.entries(window.ADESIVOS).map(async([k,v])=>{adesivos[k]=await imagem(v)}))]);
}catch(e){throw e||'material não carregou'}
if(raiz.classList.contains('simples'))return;      // demorou demais: a página comum já está aberta
function quadro(l,a,desenha){const c=document.createElement('canvas');c.width=l;c.height=a;const x=c.getContext('2d');x.textBaseline='alphabetic';desenha(x);return c}
function cola(x,nome,cx,cy,l,ang){const i=adesivos[nome],a=l*i.height/i.width;x.save();x.translate(cx,cy);x.rotate(ang*RAD);x.shadowColor='rgba(10,20,30,.4)';x.shadowBlur=9;x.shadowOffsetY=4;x.drawImage(i,-l/2,-a/2,l,a);x.restore()}
let rNome,rFrase;
function pintaLetras(m){
  const x0=-M2*E(m);                             // a rabeta, onde o nome começa
  if(m){
    rNome=[x0,.4,.8,.8];                         // 1 unidade = 1280 px
    carrega(1,quadro(1024,1024,x=>{x.fillStyle='#14212a';x.font='212px Bebas';['MURILO','PINTO','PEREIRA'].forEach((t,i)=>x.fillText(t,372,300+i*190));x.fillStyle='#2c6f96';x.fillText('DESIGNER',372,870)}));
    rFrase=[-.11,.0617,.22,.1234];
    carrega(2,quadro(1720,962,x=>{x.fillStyle='#14212a';x.textAlign='center';x.font='140px Bebas';
      ['“ACREDITO NO DESIGN COMO UMA','FERRAMENTA DE TRANSFORMAÇÃO','CULTURAL E SOCIAL, CAPAZ DE GERAR','ENGAJAMENTO, PROVOCAR NOVAS','PERSPECTIVAS E IMPULSIONAR','MUDANÇAS DE PENSAMENTO.”'].forEach((t,i)=>x.fillText(t,860,142+i*154,1600))}));
  }else{
    rNome=[x0,-.5,.6,1];                         // 1 unidade = 1600 px
    carrega(1,quadro(1600,960,x=>{x.textAlign='center';x.fillStyle='#14212a';x.font='330px Bebas';x.fillText('MURILO',800,350);x.font='236px Bebas';x.fillText('PINTO PEREIRA',800,560);x.fillStyle='#2c6f96';x.fillText('DESIGNER',800,770);
      cola(x,'selo',385,740,170,-10);cola(x,'cifrao',1190,700,170,12)}));
    rFrase=[-.47,.056,.94,.112];
    carrega(2,quadro(3200,382,x=>{x.fillStyle='#14212a';x.font='128px Bebas';
      ['“ACREDITO NO DESIGN COMO UMA FERRAMENTA DE TRANSFORMAÇÃO','CULTURAL E SOCIAL, CAPAZ DE GERAR ENGAJAMENTO, PROVOCAR NOVAS','PERSPECTIVAS E IMPULSIONAR MUDANÇAS DE PENSAMENTO.”'].forEach((t,i)=>x.fillText(t,200,118+i*122,2960))}));
  }
  gl.uniform4fv(U.rNome,rNome);gl.uniform4fv(U.rFrase,rFrase);gl.uniform1f(U.vira,m?-1:1);gl.uniform1f(U.pFrase,PF(m));gl.uniform2f(U.lugar,E(m),S(m));
}

/* ---------- Percurso ----------
   Cada parada tem um trecho de rolagem em que a câmera quase não anda ("fica") e uma passagem até ela ("vem").
   yaw: giro na tela; phi: giro em torno do comprimento; x: ponto da prancha no centro; esc: pixels por largura;
   prof: plano em foco; ox/oy: deslocamento na tela; ceu/fundo: onde o céu termina e a água começa;
   estica: comprimento da malha; sx/sy/st: lugar e tamanho do surfista.
   sy: 0 atrás do contorno da prancha, 1 no pé da tela, -1 na superfície da água.
   Regra: a prancha anda sempre no sentido do gesto (para a esquerda no celular, para cima no computador).
   Só a virada foge dela: a prancha gira de ponta a ponta, a rabeta vai para a direita e o caminho continua até as quilhas. */
const PROJETOS=['boletoflex','praia-sem-bituca','reverse','casa-albornoz','zucchetti','orium'],XP=[-1.93,-1.15,-.37,.41,1.19,1.97];
const E=m=>m?1.2:1.15,S=m=>m?-.06:-.185;        // folga na malha para o nome caber antes da BoletoFlex e a Orium não cair no bico, e quanto os trabalhos andam por isso
const EV=m=>m?2.15:1.75;                        // comprimento do verso
const PF=m=>m?1.6:1.5;                         // ponto da borda onde a frase está escrita
let vw=0,vh=0,ondas,gutter=.06,chaves,interp,total,paradas,lugar,RITMO=.85;
const COLUNAS=['yaw','phi','x','esc','prof','ox','oy','ceu','fundo','estica','sx','sy','st'],LOGS={esc:1,st:1};
function monta(){
  const m=celular.matches,D=ESP/2,k=[],ps=[];let t=0;
  const para=(id,vem,fica,a,b)=>{t+=k.length?vem:0;const base=k.length?k[k.length-1].v:{},v={...base,...a};k.push({t,v});const i=t;if(fica){t+=fica;k.push({t,v:{...v,...b}})}ps.push({id,a:i,b:t})};
  const meio=(vem,a)=>{t+=vem;k.push({t,v:{...k[k.length-1].v,...a}})};
  const s=S(m),estica=E(m),pf=PF(m),ev=EV(m),torto=Math.atan(.17*2.6/M2*Math.pow(pf/M2,1.6)/ev)/RAD;   // a borda sobe para o bico; o giro a deixa no nível do mar
  if(m){
    const e=Math.min(vh*.72,vw*1.44),f=vw*4.6;
    para('inicio',0,0,{yaw:0,phi:0,x:XP[0]+s-.39+.055-vw/2/e,esc:e,prof:D,ox:0,oy:.012,ceu:-.02,fundo:1.06,estica,sx:.36,sy:0,st:100});
    XP.forEach((x,i)=>para(PROJETOS[i],1,0,{x:x+s,sx:[.62,.7,.6,.68,.6,.76][i],st:[70,64,64,62,66,74][i]}));
    para('inteira',1,0,{yaw:66,phi:-24,x:0,esc:vh*.133,sx:.76,sy:.9,st:104,oy:-.02});
    para('pensamento',1,0,{yaw:180-torto,phi:-90,x:pf*ev,estica:ev,esc:f,prof:largura(pf)/2,oy:.03-curva(pf)*f/vh,ceu:.5,fundo:.5,sx:.6,sy:0,st:120});
    const b={yaw:180,phi:-180,esc:e*.98,prof:D,oy:-.005,ceu:.13,fundo:.13,sy:-1,st:42};
    para('resultado',1,0,{...b,x:2.7,sx:.4});para('carreira',1,0,{x:1.85,sx:.6});para('carreira',1,0,{x:1.14,sx:.42});
    para('sobre',1,0,{x:.15,sx:.62});para('sobre',1,0,{x:-.56,sx:.42});para('outras-ondas',1,0,{x:-1.55,sx:.6});
    para('contato',1,0,{phi:-122,x:-1.95,esc:vw*.93,oy:-.02,estica:1,sx:.42});
  }else{
    const e=Math.min(vw*.775,vh*1.244),b=Math.min(vw*.93,vh*1.9),g=Math.min(vh*.74,vw*.46),q=Math.min(1,vh/760),canto=1-(gutter=Math.max(74,(vw-e)/4)/vw),x0=-M2*estica+.315*vh/e;
    para('inicio',0,.15,{yaw:-90,phi:0,x:x0,esc:e,prof:D,ox:0,oy:0,ceu:-.02,fundo:1.06,estica,sx:.5,sy:0,st:100*q},{x:x0+.012});
    XP.forEach((x,i)=>para(PROJETOS[i],i?.85:1,.6,{x:x+s-.012,sx:i===5?1-canto:canto,sy:1,st:118*q},{x:x+s+.012}));
    para('inteira',1.1,.15,{yaw:-155,phi:-26,x:.02,esc:Math.min(vw*.172,vh*.29),oy:.01,sx:.2,sy:1,st:210*q},{yaw:-157});
    para('pensamento',1.15,.6,{yaw:-180-torto,phi:-89,x:pf*ev+.01,estica:ev,esc:b,prof:largura(pf)/2,oy:.12-curva(pf)*b/vh,ceu:.56,fundo:.56,sx:.56,sy:0,st:210*q},{phi:-91,x:pf*ev-.01,sx:.62});
    const f={yaw:-180,phi:-180,esc:g,prof:D,oy:.045,ceu:.135,fundo:.135,sy:-1,st:84*q};
    para('resultado',1.1,.5,{...f,x:2.55,sx:.4},{x:2.52,sx:.44});para('carreira',.9,.6,{x:.57},{x:.54,sx:.5});
    para('sobre',.9,.6,{x:-1.33},{x:-1.36,sx:.56});para('outras-ondas',.9,.5,{x:-3.28},{x:-3.3,sx:.6});
    para('contato',1.15,0,{phi:-124,x:-1.87,esc:Math.min(vw*.62,vh*.98),ox:-.035,oy:.09,estica:1,sx:.76});
  }
  gl.uniform2f(U.faixas,m?1.057:.9,m?-.491:-1.345);
  total=t;chaves=k;paradas=ps;lugar={};for(const p of ps)lugar[p.id]??=p;
  // o surfista entra e sai: cada passagem é uma lista de [tempo, lugar na tela]; fora delas ele não aparece
  const L=lugar;ondas=m?
    [[[-1,.36],[0,.36],[.8,-.45]],[[1.35,-.3],[2,.62],[2.7,1.3]],[[6.35,-.3],[7,.63],[8,.64],[9,.75],[9.7,1.3]],[[14.3,-.3],[15,.42]]]:
    [[[-1,.5],[L.boletoflex.a-.2,.5]],
     [[L['praia-sem-bituca'].a-.6,.8],[L['praia-sem-bituca'].a,1-gutter],[L['praia-sem-bituca'].b,1.005-gutter],[L.reverse.a-.35,1.2]],
     [[L.orium.b+.25,-.3],[L.inteira.a,.56],[L.inteira.b,.565],[L.pensamento.a,.57],[L.pensamento.b,.59],[L.resultado.a,.64],[L.resultado.b,.68],[L.carreira.a-.2,1.15]],
     [[L['outras-ondas'].b+.3,-.15],[L.contato.a,.76]]];
  ondas[2].com='junto';ondas[3].com='morena';   // quem está na onda; sem nada, só o surfista
  for(const o of ondas)o.x=pchip(o.map(p=>p[0]),o.map(p=>p[1]));
  const ts=k.map(l=>l.t);
  interp=COLUNAS.map(n=>pchip(ts,k.map(l=>LOGS[n]?Math.log(l.v[n]):l.v[n])));
  // no celular a prancha acompanha o dedo ponto a ponto; só a virada tem arranque e chegada macios
  if(m){const X=k.map(l=>l.v.x),i0=L.orium.a,i1=L.resultado.a;
    interp[COLUNAS.indexOf('x')]=t=>{const i=Math.max(0,Math.min(X.length-2,Math.floor(t))),q=lim(t-i);return X[i]+(X[i+1]-X[i])*(i>=i0&&i<i1?q*q*(3-2*q):q)}}
}
const estado=t=>Object.fromEntries(COLUNAS.map((n,i)=>[n,LOGS[n]?Math.exp(interp[i](t)):interp[i](t)]));

/* ---------- Matrizes (em colunas) ---------- */
const mult=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let l=0;l<4;l++)o[c*4+l]=a[l]*b[c*4]+a[4+l]*b[c*4+1]+a[8+l]*b[c*4+2]+a[12+l]*b[c*4+3];return o};
let M,giro;
function camera(e,bal){
  const y=(e.yaw+bal*.35)*RAD,f=(e.phi+bal)*RAD,cy=Math.cos(y),sy=Math.sin(y),cf=Math.cos(f),sf=Math.sin(f);
  giro=[cy,sy,0,-sy*cf,cy*cf,sf,sy*sf,-cy*sf,cf];
  const d=e.prof+FOCO*vh/2/e.esc,z=e.yaw*0,cx=-e.x,R=[...giro.slice(0,3),0,...giro.slice(3,6),0,...giro.slice(6),0,
    giro[0]*cx,giro[1]*cx,giro[2]*cx-d+z,1];
  const n=.05,g=60,P=[FOCO*vh/vw,0,0,0,0,FOCO,0,0,0,0,(g+n)/(n-g),-1,0,0,2*g*n/(n-g),0];
  M=mult(P,R);
  // deslocamento na tela, já em coordenadas normalizadas
  M.ox=2*e.ox;M.oy=-2*e.oy;
}
const projeta=(x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return[((M[0]*x+M[4]*y+M[8]*z+M[12])/w+1+M.ox)*vw/2,(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/w-M.oy)*vh/2,w]};

/* ---------- HTML preso à prancha ---------- */
const colas=[];
function arrumaColas(){
  const m=celular.matches,X=[1,0,0],Y=[0,1,0],nX=[-1,0,0],nY=[0,-1,0],Z=[0,0,1];colas.length=0;
  const alto=x=>espessura(x)/2+curva(x)+.001,baixo=(x,k)=>-espessura(x/k)/2+curva(x/k)-.001;
  PROJETOS.forEach((id,i)=>{const x=XP[i]+S(m);colas.push({el:$('#'+id),c:[x,0,alto(x/E(m))],u:m?X:Y,v:m?nY:X,un:m?560:1000,n:Z,k0:E(m)})});
  const F=m?{resultado:2.7,carreira:1.495,sobre:-.205,'outras-ondas':-1.55}:{resultado:2.55,carreira:.55,sobre:-1.31,'outras-ondas':-3.3},k=EV(m);
  for(const id in F)colas.push({el:$('#'+id),c:[F[id],0,baixo(F[id],k)],u:nX,v:nY,un:m?550:640,n:[0,0,-1],k});
  for(const q of QUILHAS)colas.push({el:$('#'+q.id),c:[q.x-.012,-q.y-.014,-espessura(q.x)/2+curva(q.x)-.062],u:nX,v:Z,un:1000,n:nY,k:1});
  for(const c of colas){c.l=c.el.offsetWidth;c.a=c.el.offsetHeight}
}
function posiciona(e){
  for(const c of colas){
    const n=c.n,s=1/c.un,face=giro[2]*n[0]+giro[5]*n[1]+giro[8]*n[2];
    const o=c.c.map((v,i)=>v-c.u[i]*c.l*s/2-c.v[i]*c.a*s/2);
    const r=e.estica/(c.k||c.k0),col=(v,w)=>[0,1,2,3].map(l=>M[l]*r*v[0]+M[4+l]*v[1]+M[8+l]*v[2]+(w?M[12+l]:0));
    const a=col(c.u).map(v=>v*s),b=col(c.v).map(v=>v*s),d=col(o,1),W=d[3];
    let ver=face>.06&&W>.05&&(!c.k||Math.abs(e.estica-c.k)<(c.k===1?.08:.45));
    if(ver){                                      // fora da tela não precisa ser composto
      const p=[[0,0],[c.l,0],[0,c.a],[c.l,c.a]].map(([i,j])=>{const w=a[3]*i+b[3]*j+W;return[((a[0]*i+b[0]*j+d[0])/w+1+M.ox)*vw/2,(1-(a[1]*i+b[1]*j+d[1])/w-M.oy)*vh/2]});
      const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
      if(Math.max(...xs)<-40||Math.min(...xs)>vw+40||Math.max(...ys)<-40||Math.min(...ys)>vh+40)ver=false;
    }
    if(c.ver!==ver){c.ver=ver;c.el.classList.toggle('some',!ver)}
    if(!ver)continue;
    const g=(k)=>[(k[0]+k[3]*(1+M.ox))*vw/2,(k[3]*(1-M.oy)-k[1])*vh/2,0,k[3]].map(v=>v/W);
    c.el.style.transform=`matrix3d(${[...g(a),...g(b),0,0,1,0,...g(d)].map(v=>+v.toFixed(7)).join()})`;
  }
}

/* ---------- Bitucas ---------- */
const bit=$('#bitucas'),numero=$('#n'),tocadas=new Set();let auto=-1,gs=[];
function espalha(){
  const m=celular.matches,p=m?
    [[196,60,30],[262,172,-20],[352,164,60],[62,190,12],[128,184,-50],[386,192,80],[200,192,75],[312,190,15],[386,60,-35],[64,486,20],[126,496,-30],[188,486,64],[250,498,8],[314,486,-48],[372,494,25]]:
    [[96,396,24],[190,412,-50],[300,444,70],[112,510,-14],[240,546,38],[70,622,80],[176,668,12],[320,632,-40],[350,716,20],[640,716,-22],[750,734,40],[852,700,10],[915,620,75],[560,752,-10],[240,726,64]];
  const boca=m?[388,222]:[500,82];
  bit.setAttribute('viewBox',m?'0 0 437 560':'0 0 1000 780');
  bit.innerHTML=p.map(([x,y,r])=>`<g class="b" data-ida="translate(${boca[0]}px,${boca[1]}px) rotate(${m?180:90}deg) scale(${m?.5:.8})" style="transform:translate(${x}px,${y}px) rotate(${r}deg) scale(${m?.62:.92})"><rect x="-40" y="-22" width="80" height="44" fill="transparent"/><rect x="-28" y="-3" width="62" height="17" rx="3" fill="#0a1a22" opacity=".2"/><rect x="-31" y="-8" width="24" height="16" rx="2" fill="#c97f36"/><path d="M-7-8h32v16h-32z" fill="#fff"/><path d="M25-8h6l3 5-4 4 3 4-3 3h-5z" fill="#6b6863"/><g fill="#9c5c20"><circle cx="-24" cy="-3" r="1.2"/><circle cx="-17" cy="3" r="1.2"/><circle cx="-13" cy="-4" r="1.2"/></g></g>`).join('');
  gs=[...bit.children];gs.forEach((g,i)=>{g.volta=g.style.transform;g.addEventListener('click',()=>{tocadas.add(i);recolhe(auto)})});
  const a=auto;auto=-1;recolhe(Math.max(0,a));
}
function recolhe(q){
  auto=q;let n=0;
  gs.forEach((g,i)=>{const foi=i<q||tocadas.has(i);n+=foi;if(g.foi!==foi){g.foi=foi;g.classList.toggle('foi',foi);g.style.transform=foi?g.dataset.ida:g.volta}});
  numero.textContent=n;
}

/* ---------- Surfista ----------
   O desenho, a onda e as manobras são os aprovados (surfista.js, abertura.js). Aqui só se escolhe
   em que ponto da história ele está e em que lugar da tela a onda passa. */
const g$=id=>document.getElementById(id),f1=n=>Math.round(n*10)/10;
const mistura=(a,b,q)=>{const o={};for(const n in a)o[n]=a[n]+(b[n]-a[n])*q;return o};
let chega=0;                                     // de 0 a 1: a prancha entra puxada, no mesmo sentido do gesto, e a introdução vira a abertura
function surfista(e,ms,dt){
  const o=ondas.find(o=>agora>=o[0][0]&&agora<=o[o.length-1][0]+(o===ondas[ondas.length-1]?1:0)),cena=$('#gente');
  if(!!o!==surfista.aqui){surfista.aqui=!!o;cena.style.visibility=o?'visible':'hidden'}
  if(!o)return;
  e.sx=o.x(agora);
  let v=Onda.pose(ms,agora,dt);
  // na virada da prancha ele decola
  const a=lugar.inteira.b,b=lugar.pensamento.a,q=(agora-a)/(b-a);
  if(q>0&&q<1.25)v=mistura(v,MuriloSurf.pose(.655+.15*lim(q/.92)),suave(0,.16,q)*(1-suave(.95,1.25,q)));
  const m=celular.matches,s=FOCO*vh/2/(e.prof+FOCO*vh/2/e.esc),f=e.phi*RAD,gy=Math.sin(e.yaw*RAD),lado=Math.cos(e.yaw*RAD)<-.9?-1:1,X=(e.x+lado*(e.sx-.5-e.ox)*vw/s)/e.estica,
    h=X>-M2&&X<M2?Math.hypot(largura(X)/2*Math.cos(f),espessura(X)/2*Math.sin(f))-lado*curva(X)*Math.sin(f)+(Math.abs(gy)<.2?gy*(X*e.estica-e.x):0):0,
    ponta=!m&&o===ondas[0]?(M2*e.estica+e.x)*s:0,  // no computador ele abre o site em pé na ponta da prancha
    contorno=vh/2-(ponta||h*s)+e.oy*vh+5,y=e.sy>=0&&!ponta?contorno+(vh+1-contorno)*e.sy:e.sy<0?contorno+(e.ceu*vh+2-contorno)*-e.sy:contorno,cabe=m&&agora>lugar.pensamento.b?(y-44)/46:9,esc=Math.max(.7,Math.min(e.st/34,cabe));   // no celular, sob o menu
  const junto=o.com==='junto',so=o.com==='morena';
  const set=(id,n,o)=>g$(id).setAttribute(n,o);
  if(chega<1){const i=Onda.meio(),k=chega*chega*(3-2*chega),de=(a,b)=>a+(b-a)*k;Onda.poe(de(i.x,e.sx*vw),de(i.y,y),de(i.esc,esc),v)}
  else Onda.poe(e.sx*vw-(junto?9*esc:0),y,esc,v);
  // a Morena divide a prancha na virada e surfa sozinha no contato
  if(o.com!==surfista.com){surfista.com=o.com;g$('morena').style.display=junto||so?'':'none';g$('story-body').style.display=so?'none':'';set('story-board','width',junto?52:34)}
  if(junto||so){const ar=junto?v.air:0,n=calmo.matches?0:ms;
    set('morena','transform',`translate(${junto?22.5:0} ${(-9*ar).toFixed(2)}) scale(${junto?.88:1})`);
    Morena.desenha(g$('morena'),{ab:junto?v.crouch*.7:v.crouch,ar,vento:.5+.5*Math.sin(n*.006),rabo:Math.sin(n*.012),olha:so?.35:0})}
  Onda.pinta(v);
  const claro=Math.round(100*suave(-20,40,e.ceu*vh-y+e.st));   // contra o céu, ele vira silhueta
  if(claro!==surfista.claro){surfista.claro=claro;cena.style.setProperty('--claro-ceu',claro+'%')}
}

/* ---------- Quadro a quadro ---------- */
const rolo=$('#rolo'),mar=$('#mar'),ceu=$('#ceu'),fundo=$('#fundo'),rodape=$('.rodape'),topo=$('#topo'),indice=$('#indice'),passo=$('#passo');
let limpa=0,noInicio=true,alvo=0,agora=0,dpr=1,sujo=true,ultimo=0,lento=0,pinturaAtual='';
const le=()=>{const m=celular.matches,p=m?rolo.scrollLeft/Math.max(1,vw):scrollY/Math.max(1,vh*RITMO);return lim(p,0,total)};
let indoPara=null;
const rola=(t,suaveMesmo)=>{const c=suaveMesmo&&!calmo.matches?'smooth':'auto';if(celular.matches)rolo.scrollTo({left:Math.round(t*vw),behavior:c});else scrollTo({top:t*vh*RITMO,behavior:c})};
function vaiPara(id,anima=true){const p=lugar[id]||lugar.inicio;rola(p.a+(p.b-p.a)*.4,anima)}
const paradaAtual=()=>paradas.reduce((m,p,i)=>{const d=agora<p.a?p.a-agora:agora>p.b?agora-p.b:0;return d<m.d?{d,i}:m},{d:9,i:0}).i;
function pula(n){const i=lim(paradaAtual()+n,0,paradas.length-1),p=paradas[i];rola(p.a+(p.b-p.a)*.4,true)}
// no computador, a rolagem que para no meio de uma passagem termina na parada seguinte, no sentido em que a pessoa ia
let fim,antes=0,rumo=1;function acomoda(){const t=le();if(Math.abs(t-antes)>.004){rumo=Math.sign(t-antes);antes=t}clearTimeout(fim);if(celular.matches||calmo.matches)return;fim=setTimeout(()=>{
  const t=le();if(document.querySelector('dialog[open]')||paradas.some(p=>t>=p.a-.02&&t<=p.b+.02))return;
  const i=paradas.findIndex(p=>p.a>t),a=paradas[i-1],d=paradas[i];if(!a||!d)return;
  // um esbarrão volta para onde estava; um gesto de verdade segue adiante
  const segue=rumo>0?t-a.b>.07:d.a-t<.07;rola(segue?d.a+.04:a.b-.04,true)},160)}
function mede(){
  const antes=total?agora:0,m=celular.matches,palco=$('#palco');
  if(!m&&!$('#paradas').style.height)$('#paradas').style.height='300vh';   // faz a barra de rolagem aparecer antes de medir
  vw=palco.clientWidth;vh=palco.clientHeight;monta();
  tela.width=Math.round(vw*dpr);tela.height=Math.round(vh*dpr);
  $('#paradas').innerHTML=m?paradas.map(()=>'<i></i>').join(''):'';
  $('#paradas').style.height=m?'':`${total*vh*RITMO+vh}px`;
  raiz.style.setProperty('--larg',estado(lugar.boletoflex.a).esc+'px');
  fundo.style.clipPath=vaga(m?15:48);arrumaColas();sujo=true;return antes;
}
const vaga=n=>{let p='0% 100%,100% 100%';for(let i=n;i>=0;i--)p+=`,${(i/n*100).toFixed(2)}% ${(1.1+.55*Math.sin(i*1.3)+.35*Math.sin(i*2.9+1)).toFixed(2)}%`;return`polygon(${p})`};

function desenha(ms){
  // ao trocar entre computador e celular, espera a nova pintura
  if(!calmo.matches&&(pinturaAtual==='celular')!==celular.matches){requestAnimationFrame(desenha);return}
  // a largura também muda sem aviso, por exemplo quando surge a barra de rolagem
  if($('#palco').clientWidth!==vw){const p=agora;mede();if(celular.matches)rolo.scrollLeft=p*vw}
  const dt=Math.min(50,ms-ultimo||16);ultimo=ms;alvo=le();
  if(calmo.matches){agora=paradas.map(p=>(p.a+p.b)/2).reduce((a,b)=>Math.abs(b-alvo)<Math.abs(a-alvo)?b:a)}
  else if(celular.matches)agora=alvo;
  else{agora+=(alvo-agora)*(1-Math.exp(-dt/95));if(Math.abs(alvo-agora)<.0004)agora=alvo}
  const e=estado(agora),bal=calmo.matches?0:Math.sin(ms/1700)*.9*lim(1.4-e.esc/900,.15,1);
  let c=e;
  if(chega<1&&noInicio){const v=Math.pow(1-(chega=Math.min(1,chega+dt/1300)),3);c={...e,x:e.x+(-M2*e.estica-(celular.matches?vw:vh)/2/e.esc-.1-e.x)*v}}else chega=1;
  camera(c,bal);
  gl.viewport(0,0,tela.width,tela.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.uniformMatrix3fv(U.giro,false,giro);gl.uniform1f(U.agua,agora>=lugar.resultado.a?1:lim((-e.phi-90)/90));
  gl.uniform1f(U.estica,e.estica);{const a=lugar.pensamento.b,k=Math.min(1,Math.max(0,(agora-a)/(lugar.resultado.a-a)*2));gl.uniform1f(U.cores,k*k*(3-2*k))}
  gl.uniformMatrix4fv(U.mvp,false,[...M].map((v,i)=>i<4?v*e.estica:v));
  const so=lim(1-(e.ceu+.02)*4)*lim((e.phi+88)/50);
  if(so>.01){                                     // sombra macia sobre o mar visto de cima
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    for(let i=0;i<9;i++){const a=i/9*6.283,q=i%2?11:5;gl.uniform1f(U.sombra,.13*so);gl.uniform2f(U.desl,M.ox+(12+Math.cos(a)*q)/vw*2,M.oy-(18+Math.sin(a)*q)/vh*2);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
  }
  gl.uniform1f(U.sombra,0);gl.uniform2f(U.desl,M.ox,M.oy);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
  posiciona(c);surfista(e,ms,dt);
  const ond=calmo.matches?0:Math.sin(ms/2300);
  mar.style.transform=`translate3d(${f1(-c.x*Math.cos(e.yaw*RAD)*vw*.03+ond*5)}px,${f1(c.x*Math.sin(e.yaw*RAD)*vh*.035-e.ceu*vh*.2)}px,0)`;
  ceu.style.transform=`translate3d(0,${f1(e.ceu*vh)}px,0)`;
  fundo.style.transform=`translate3d(${f1(ond*vw*.012)}px,${f1(e.fundo*vh-vh*.012)}px,0)`;
  const op=lim(1-(agora-lugar.inicio.b)*4);rodape.style.opacity=op;rodape.style.visibility=op?'visible':'hidden';
  const i=paradaAtual(),p=paradas[i],pj=lugar.boletoflex.a-.4,po=lugar.orium.b+.3,m=celular.matches;
  topo.classList.toggle('lados',!m&&agora>pj&&agora<po);indice.classList.toggle('some',m||agora<pj||agora>po);
  if(p.id!==desenha.id){desenha.id=p.id;for(const a of indice.querySelectorAll('a'))a.toggleAttribute('aria-current',a.hash==='#'+p.id)}
  if(i!==desenha.i){desenha.i=i;passo.classList.toggle('some',!i);passo.children[1].textContent=p.id==='inteira'?'A prancha inteira':g$(p.id).dataset.nome;passo.children[0].disabled=!i;passo.children[2].disabled=i===paradas.length-1}
  for(const id of PROJETOS)if(!g$(id).classList.contains('chegou')&&agora>lugar[id].a-(id==='boletoflex'?9:m?.75:.4))g$(id).classList.add('chegou');
  // no computador a rolagem recolhe as bitucas; no celular elas vão sozinhas assim que a parada chega
  const l=lugar['praia-sem-bituca'],longe=Math.abs(agora-l.a);if(longe>.9)limpa=0;else if(m&&longe<.1)limpa||=ms;
  const q=Math.round(m?(limpa?(calmo.matches?1:lim((ms-limpa-500)/1800)):0)*15:lim((agora-l.a-.06)/.44)*15);if(q!==auto)recolhe(q);
  // aparelho lento: diminui a resolução antes de perder fluidez
  if(dt>26)lento++;else lento=Math.max(0,lento-.4);
  if(lento>24&&dpr>1&&document.visibilityState==='visible'){dpr=Math.max(1,dpr-.5);lento=0;tela.width=Math.round(vw*dpr);tela.height=Math.round(vh*dpr)}
  if(!calmo.matches)requestAnimationFrame(desenha);
}
async function pinta(){
  const n=celular.matches?'celular':'desktop';if(n===pinturaAtual)return;pinturaAtual=n;
  pintaLetras(celular.matches);espalha();
  await script(`texturas/pintura-${n}.js?3`);carrega(0,await imagem(window.PINTURA));if(calmo.matches)desenha(performance.now());
}
raiz.classList.add('vivo');dpr=Math.min(2,devicePixelRatio||1);
mede();
try{await pinta()}catch(e){console.warn('Prancha: pintura não carregou.',e)}
for(const i of document.querySelectorAll('[data-ad]'))i.src=window.ADESIVOS[i.dataset.ad];
const ini=location.hash.slice(1);if(ini in lugar)vaiPara(ini,false);
agora=antes=le();noInicio=agora<.3&&!calmo.matches;
const temMar=$('#mar').decode().catch(()=>{}).then(()=>raiz.classList.add('com-mar'));
await Promise.race([temMar,new Promise(ok=>setTimeout(ok,800))]);   // espera o mar só se ele não demorar
Onda.para();requestAnimationFrame(ms=>{ultimo=ms;desenha(ms);raiz.classList.add('pronta')});
for(const i of document.querySelectorAll('.cola>img,.cola>figure img,#outras-ondas img'))i.loading='eager';   // as peças chegam antes da parada delas
if(calmo.matches){const re=()=>requestAnimationFrame(desenha);addEventListener('scroll',re,{passive:true});rolo.addEventListener('scroll',re,{passive:true})}
let pausa;addEventListener('resize',()=>{clearTimeout(pausa);pausa=setTimeout(async()=>{
  const m=pinturaAtual==='celular',mesmo=m===celular.matches,t=agora,perto=paradas[paradaAtual()].id;
  mede();await pinta();if(mesmo){if(m)rolo.scrollLeft=t*vw;else scrollTo(0,t*vh*RITMO)}else vaiPara(perto,false);agora=le();if(calmo.matches)desenha(performance.now());
},120)});
document.addEventListener('click',ev=>{const a=ev.target.closest('a[href^="#"]');if(!a)return;ev.preventDefault();const id=a.getAttribute('href').slice(1);vaiPara(id);history.replaceState(null,'','#'+id);if(a.classList.contains('pular'))$('#q1').focus({preventScroll:true})});
document.addEventListener('focusin',ev=>{const s=ev.target.closest('section');if(s&&ev.target.matches(':focus-visible')){$('#palco').scrollTop=$('#palco').scrollLeft=0;if(paradas[paradaAtual()].id!==s.id)vaiPara(s.id)}});
addEventListener('scroll',acomoda,{passive:true});
passo.children[0].addEventListener('click',()=>pula(-1));passo.children[2].addEventListener('click',()=>pula(1));
addEventListener('keydown',ev=>{if(ev.target.closest('dialog,input')||ev.ctrlKey||ev.altKey||ev.metaKey)return;const n={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[ev.key];if(n){ev.preventDefault();pula(n)}});
/* Ficha do projeto: texto completo e peças em tamanho grande */
const ficha=$('#ficha');let origem;
function abre(id){
  const s=g$(id),n=PROJETOS[(PROJETOS.indexOf(id)+1)%6];ficha.dataset.projeto=id;$('#f-titulo').textContent=s.dataset.nome;
  const m=ficha.querySelector('.miolo');m.replaceChildren(...[...s.querySelector('.completo').cloneNode(true).children]);for(const i of m.querySelectorAll('img'))i.loading='eager';
  m.firstElementChild.prepend(...['.lead','.fatos'].map(q=>s.querySelector(q).cloneNode(true)));
  ficha.querySelector('.be').href=s.querySelector('.be').href;const b=ficha.querySelector('.seguinte');b.textContent='Próximo: '+g$(n).dataset.nome;b.dataset.vai=n;
  if(!ficha.open)ficha.showModal();ficha.scrollTop=m.scrollTop=0;
}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ficha]');if(b){origem=b;abre(b.dataset.ficha)}});
ficha.querySelector('.fechar').addEventListener('click',()=>ficha.close());ficha.addEventListener('click',ev=>{if(ev.target===ficha)ficha.close()});
ficha.querySelector('.seguinte').addEventListener('click',ev=>{const n=ev.target.dataset.vai;abre(n);vaiPara(n,false)});
ficha.addEventListener('close',()=>{const b=document.querySelector(`[data-ficha="${ficha.dataset.projeto}"]`);(b||origem)?.focus({preventScroll:true});$('#palco').scrollTop=$('#palco').scrollLeft=0});
tela.addEventListener('webglcontextlost',ev=>{ev.preventDefault();location.reload()});
window.prancha={estado,colas,get lugar(){return lugar},get paradas(){return paradas},ir:t=>{if(celular.matches)rolo.scrollLeft=t*vw;else scrollTo(0,t*vh*RITMO)},get t(){return agora},get dpr(){return dpr}};
})().catch(e=>{console.warn('Prancha:',e);simples()});      // qualquer falha abre a página comum
