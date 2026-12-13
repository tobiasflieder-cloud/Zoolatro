// 0.9908a: Platzier-Vorschau im Papier-Look, Texte über tx() aus texte_de.json
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=(seed,store)=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(store)for(const k in store)w.localStorage.setItem(k,store[k]);w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));w.addEventListener('error',e=>console.log('WINERR',e.message));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=1;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const H=`TERR.clear();var A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&DIRS.every(([e,f])=>ONBOARD.has(hk(q+a+e,r+c+f)))))||BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))))||BOARD[0];var NB=DIRS.map(([a,c])=>[A0[0]+a,A0[1]+c]);var N2=[A0[0]+2*DIRS[0][0],A0[1]+2*DIRS[0][1]];
var one=(f,n,ex)=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&SHAPES[c.shape].cells.length===1&&f(c)&&!(ex||[]).includes(k)}).slice(0,n||1);
var put=L=>{state.buildings=L.map(([k,cell],i)=>({id:100+i,key:k,cells:[cell],lvl:1}));state.info=null;state.selected=null;state.preview=null;state.moving=null;syncCtx();return state.buildings};
var lines=b=>breakdown(b,state.buildings).parts.map(p=>p.label).join(' | ');var pfl=b=>[...profFx(b,K(b),nbrs(b,mkIndex(state.buildings))),...lageFx(b,K(b))].map(x=>x[0]+' '+x[1]+'/'+x[2]).join(' | ')+' | '+lines(b);var tg=t=>(c=>(c.tags||[]).includes(t));var bd=()=>{render();const B=document.getElementById('board');return{n:B.querySelectorAll('path.mband,line.mband').length,t:[...B.querySelectorAll('.mbtag')].map(g=>g.dataset.band+':'+g.dataset.f+':'+g.textContent),rv:B.querySelectorAll('line.mband.k-revier').length}};`;
(async()=>{try{
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev('VERSION')==='0.9908a','Version');
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';state.bp=9;`+H);
 const r=J(`(()=>{put([['flamingos',NB[0]]]);state.hand=['korallenriff','otter'];selectCard(0);DET=false;const rot=0;state.rot=0;state.preview=previewAt({q:A0[0],r:A0[1]});const h=hypo(),cur=scoreZoo(state.buildings);render();const I=document.getElementById('info');
   const big=[...I.querySelectorAll('.mkr2 .mkbig')].map(e=>e.textContent.replace(/\\s+/g,' ').trim());
   const o={ok:h&&h.ok,paper:I.classList.contains('paper'),row:!!I.querySelector('.pc-row .pc-sm[data-det]'),mk:!!I.querySelector('#info > .mk:not(.paper), .mk:not(.paper)'),detb:!!I.querySelector('.detb,.mkdet'),head:(I.querySelector('.bmh')||{}).textContent||'',big,
     own:sgn(h.own.a)+' B '+sgn(h.own.s)+' N',zoo:sgn(h.r.A-cur.A)+' B '+sgn(h.r.S-cur.S)+' N',len0:I.innerHTML.length};
   I.querySelector('.pc-sm[data-det]').click();const sh=document.getElementById('detSheet');o.det1=!!sh;o.calc=!!sh&&/Grund|=/.test(sh.textContent);document.querySelector('#info .pc-sm[data-det]').click();o.det2=!!document.getElementById('detSheet');
   META.pvOff=1;render();o.off=!document.querySelector('#info .mkr2');META.pvOff=0;return o})()`);
 T(r.ok&&r.paper&&r.row&&!r.mk&&!r.detb,`Platzier-Vorschau: Papier, Kärtchen mit ▾, kein dunkler Kasten, kein „Details“-Knopf („${r.head}“)`);
 T(r.big[0]===r.own&&r.big[1]===r.zoo,`Zahlen stimmen: Karte ${r.big[0]} (= ${r.own}), Zoo ${r.big[1]} (= ${r.zoo})`);
 T(r.det1&&r.calc&&!r.det2,'▾ öffnet die Details (Rechenweg) und ein zweiter Tipp schließt sie wieder');
 T(r.off,'„Vorschau aus“: keine Zahlen');
 // Texte aus texte_de.json
 const t=J(`({h:HINTS.find(x=>x.id==='wish').t,ok:HINTS.every(x=>typeof x.t==='string'&&!/^hinweise\\./.test(x.t)),rule:tx('hinweise.rule.x',{icon:'🏝️',name:'Inselzoo',zoo:2}),miss:tx('gibt.es.nicht')})`);
 T(t.h==='Besucherwünsche'&&t.ok&&/🏝️ <b>Inselzoo<\/b>/.test(t.rule)&&/„Zoo 2 ▾“/.test(t.rule)&&t.miss==='gibt.es.nicht',`tx(): Hinweise aus der Textdatei, Platzhalter ersetzt („${t.rule.slice(0,60)}…“)`);
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
