/* Morena, a cachorra do Murilo: preta, focinho e patas caramelo, orelhas dobradas e bandana rosa. Mesma família do surfista (membros de ponta redonda, corpo cheio, membros de trás mais claros).
   ab: agachado 0..1, ar: salto 0..1, vento: orelhas, rabo: abano -1..1 */
(function(r){
  const f=n=>Math.round(n*100)/100,m=(a,b,t)=>a+(b-a)*t;
  function pose({ab=0,ar=0,vento=0,rabo=0,olha=0}={}){
    const d=2.6*ab,quad=[-6.2,-9.6+d*1.15-ar*1.2],peito=[4.6,-10.8+d-ar*2.6],
      cab=[10-.5*ab,-18.4+d*.9-ar*2.4-olha*.8],foc=[cab[0]+5.9,cab[1]+1.6-olha*2.4-ar*.6],
      pata=(b,j,p,ja,pa)=>`M${f(b[0])} ${f(b[1])}L${f(m(j[0],ja[0],ar))} ${f(m(j[1],ja[1],ar))}L${f(m(p[0],pa[0],ar))} ${f(m(p[1],pa[1],ar))}`,
      pe=(j,p,ja,pa)=>{const a=[m(j[0],ja[0],ar),m(j[1],ja[1],ar)],b=[m(p[0],pa[0],ar),m(p[1],pa[1],ar)];return`M${f(m(a[0],b[0],.62))} ${f(m(a[1],b[1],.62))}L${f(b[0])} ${f(b[1])}`},
      g=[m(peito[0]+.4,cab[0]-.6,.42),m(peito[1]-.4,cab[1]+.6,.42)],
      o=[cab[0]-2,cab[1]-2.8],v=vento;
    return{
      tras:pata([quad[0]+.8,quad[1]+1.5],[-9.6-ab,-6.6+d*.4],[-7.4-ab*.6,-3.1],[-10.5,-7.6],[-14.6,-5.4]),
      frente:pata([peito[0]-1,peito[1]+1.5],[3.4-ab*.8,-6.6+d*.4],[4.2,-3.1],[7.6,-9.6],[11.2,-7]),
      tras2:pata([quad[0]-.6,quad[1]+1],[-4.6-ab*.6,-6.4+d*.4],[-3.2,-3.1],[-9,-6],[-12.4,-3]),
      frente2:pata([peito[0]+.4,peito[1]+1],[6.6-ab*.4,-6.6+d*.4],[8.6,-3.1],[9.2,-8],[13.4,-5.2]),
      petras:pe([-9.6-ab,-6.6+d*.4],[-7.4-ab*.6,-3.1],[-10.5,-7.6],[-14.6,-5.4]),
      pefrente2:pe([6.6-ab*.4,-6.6+d*.4],[8.6,-3.1],[9.2,-8],[13.4,-5.2]),
      nariz:[f(foc[0]+.9),f(foc[1]-.6)],
      focinhoClaro:`M${f(m(cab[0],foc[0],.62))} ${f(m(cab[1]+.7,foc[1],.62))}L${f(foc[0])} ${f(foc[1])}`,
      lenco:`M${f(g[0]-3.3)} ${f(g[1]-1.9)}Q${f(g[0]+.6)} ${f(g[1]+.4)} ${f(g[0]+3.6)} ${f(g[1]+.5)}L${f(g[0]+3.4)} ${f(g[1]+6.6-v)}Q${f(g[0]+.2)} ${f(g[1]+4.4)} ${f(g[0]-3.6)} ${f(g[1]+.6)}Z`,
      pontas:`M${f(g[0]-3)} ${f(g[1]-1)}Q${f(g[0]-5.4)} ${f(g[1]-2.8-v)} ${f(g[0]-8.2)} ${f(g[1]-1-v*2.2-ar*2)}M${f(g[0]-3)} ${f(g[1]-.8)}Q${f(g[0]-5)} ${f(g[1]-.2+v*.5)} ${f(g[0]-7.2)} ${f(g[1]+1.6-v*1.2-ar*2)}`,
      corpo:`M${f(quad[0])} ${f(quad[1])}L${f(peito[0])} ${f(peito[1])}`,
      pescoco:`M${f(peito[0]+.4)} ${f(peito[1]-.4)}L${f(cab[0]-.6)} ${f(cab[1]+.6)}`,
      cabeca:cab.map(f),
      focinho:`M${f(cab[0]+.6)} ${f(cab[1]+.7)}L${f(foc[0])} ${f(foc[1])}`,
      orelha:`M${f(o[0]+.4)} ${f(o[1]+1.2)}Q${f(o[0]-2.6)} ${f(o[1]-.4-v*.8-ar*1.2)} ${f(o[0]-5.6)} ${f(o[1]+1.6-v*1.8-ar*3)}`,
      rabo:`M${f(quad[0]-1.6)} ${f(quad[1]-1.4)}Q${f(quad[0]-6.4)} ${f(quad[1]-2.6)} ${f(quad[0]-7.4+rabo*1.8)} ${f(quad[1]-9.4+Math.abs(rabo)*.6)}`
    }
  }
  let pecas;
  // desenha só trocando os traços: a marcação fica no index.html
  r.Morena={pose,desenha(g,o){pecas||=[...g.querySelectorAll('[data-p]')];const p=pose(o);
    for(const e of pecas){const v=p[e.dataset.p];if(typeof v==='string')e.setAttribute('d',v);else{e.setAttribute('cx',v[0]);e.setAttribute('cy',v[1])}}}};
})(typeof window==='undefined'?globalThis:window);
