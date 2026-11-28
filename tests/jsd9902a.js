// 0.9902a: Einmal-Angebote je Merkmal, Umbau-Vorschau, Tagesverlauf, Kronenfeld-Absicherung
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=(seed,store)=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(store)for(const k in store)w.localStorage.setItem(k,store[k]);w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));w.addEventListener('error',e=>console.log('WINERR',e.message));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};HTMLCanvasElement.prototype.getContext=()=>null;META.noHints=1;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const start=(w,o={})=>w.eval(base+`META.wr=${o.wr?1:0};META.klassik=(${o.wr?1:0})?0:1;enterCamp(0,true,'${o.deck||'grund'}','z2',${JSON.stringify(o.habs||['wasser','savanne','wueste'])},NOPROF,${o.stage||1});if(!${o.wr?1:0}){modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;render()}`);
// Helfer im Spiel: freie Mitte A mit Ring N[0..5]; Karten nach Bedingung (1 Feld); Aufstellen; Zeilen der Wertung
const H=`TERR.clear();var A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&DIRS.every(([e,f])=>ONBOARD.has(hk(q+a+e,r+c+f)))));var NB=DIRS.map(([a,c])=>[A0[0]+a,A0[1]+c]);
var one=(f,n,ex)=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&SHAPES[c.shape].cells.length===1&&f(c)&&!(ex||[]).includes(k)}).slice(0,n||1);
var anyk=(f,n)=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&f(c)}).slice(0,n||1);
var put=L=>{state.buildings=L.map(([k,cell],i)=>({id:100+i,key:k,cells:[cell],lvl:1}));syncCtx();return state.buildings};
var lines=b=>breakdown(b,state.buildings).parts.map(p=>p.label).join(' | ');var team=L=>{runOf().spec=L.slice();state.spec=L.slice();syncCtx()};`;
(async()=>{try{
 let dom=neu(),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev('VERSION')==='0.9902a','Version');
 start(w);ev(H);ev(`state.rule=null;var L1=b=>breakdown(b,state.buildings).parts.map(p=>p.label).join('|');`);
 // 1. Einmal-Angebote
 const em=J(`(()=>{const o={};o.keys=['radio','doku','foto'].every(k=>!!EINMAL[k]&&EINMAL[k].price===20);state.zl.news=0;let n=0,seen=new Set();for(let i=0;i<300;i++){const L=genEinmal();n=Math.max(n,L.length);L.forEach(x=>seen.add(x.key))}o.n=n;o.pool=['radio','doku','foto'].every(k=>seen.has(k));
   const r=runOf();r.ausbau=(r.ausbau||[]).concat(['shop']);o.n4=genEinmal().length;r.ausbau=r.ausbau.filter(x=>x!=='shop');
   state.money=999;state.phase='shop';state.shop={items:[],note:null};const it={kind:'einmal',key:'radio',price:priced(20)};state.shop.items.push(it);buy(it);o.flag=state.zl.radio===1;o.note=state.shop.note||'';
   let gone=true;for(let i=0;i<200;i++)if(genEinmal().some(x=>x.key==='radio'))gone=false;o.gone=gone;
   const sc=one(c=>c.cat==='gehege'&&c.tags.includes('scheu')&&!c.tags.includes('beute'))[0],ns=one(c=>c.cat==='gehege'&&!c.tags.includes('scheu'))[0];put([[sc,A0],[ns,NB[0]]]);state.phase='play';o.ls=L1(state.buildings[0]);o.ln=L1(state.buildings[1]);
   ev2=null;const Zb=todayHtml?todayHtml():'';o.chip=/🎙️/.test(Zb);state.zl.radio=0;return o})()`.replace('ev2=null;',''));
 T(em.keys&&em.pool&&em.n===3&&em.n4===4,`Radio, Naturdoku, Fotoreportage im Pool, 3 Angebote (mit Shop-Ausbau ${em.n4})`);
 T(em.flag&&/Radiobeitrag/.test(em.note)&&em.gone,`Kauf setzt den Merker, Shop-Notiz, nicht doppelt im selben Zoo („${em.note}“)`);
 T(/🎙️ Radiobeitrag.*×1,5|🎙️ Radiobeitrag/.test(em.ls)&&!/Radiobeitrag/.test(em.ln),'scheues Gehege ×1,5, anderes nicht');
 const em2=J(`(()=>{const be=one(c=>c.cat==='gehege'&&c.tags.includes('beute')&&!c.tags.includes('raubtier'))[0],rt=one(c=>c.cat==='gehege'&&c.tags.includes('raubtier')&&!c.tags.includes('beute'))[0];state.zl.doku=1;state.zl.foto=1;put([[be,A0],[rt,NB[3]]]);const o={b:L1(state.buildings[0]),r:L1(state.buildings[1])};state.zl.doku=0;state.zl.foto=0;return o})()`);
 T(/📺 Naturdoku/.test(em2.b)&&/📸 Fotoreportage/.test(em2.r)&&!/Fotoreportage/.test(em2.b),'Naturdoku für Beute, Fotoreportage für Raubtiere');
 // 2. Umbau-Vorschau: Aufstieg
 const ub=J(`(()=>{const g=one(c=>c.cat==='gehege')[0];put([[g,A0]]);state.phase='play';const r=runOf();r.umb=['aufst'];state.umbT={i:0,id:'aufst',step:0};const b=state.buildings[0],v0=scoreZoo(state.buildings).total;
   umbClick(A0[0],A0[1]);render();const h=umbHintHtml(),o={lvl1:b.lvl,pend:!!state.umbPend,pv:/jetzt .* → danach/.test(h),inv:r.umb.length};
   const ok=document.querySelector('[data-umbok]');ok.click();o.lvl2=b.lvl;o.inv2=r.umb.length;o.v1=scoreZoo(state.buildings).total>v0;return o})()`);
 T(ub.lvl1===1&&ub.pend&&ub.pv&&ub.inv===1,'Aufstieg antippen: Brett unverändert, Vorschau „jetzt … → danach …“');
 T(ub.lvl2===2&&ub.inv2===0&&ub.v1,'erst „✅ Einsetzen“ hebt die Stufe und verbraucht den Umbau');
 const uh=J(`(()=>{const g=one(c=>c.cat==='gehege')[0];put([[g,A0]]);const r=runOf();r.umb=['habw'];state.umbT={i:0,id:'habw',step:0};const b=state.buildings[0],h0=b.hab;umbClick(A0[0],A0[1]);render();
   const btns=[...document.querySelectorAll('[data-umbhab]')],o={n:btns.length,num:btns.every(x=>/[+−]\\d/.test(x.textContent)),h0:b.hab===h0};const other=btns.find(x=>x.dataset.umbhab&&x.dataset.umbhab!==CARDS[g].hab);other.click();o.h1=b.hab===h0;o.sel=!!document.querySelector('[data-umbhab].main');
   document.querySelector('[data-umbx]').click();o.inv=r.umb.length;o.h2=b.hab===h0;return o})()`);
 T(uh.n>=2&&uh.num&&uh.h0&&uh.h1&&uh.sel,`Lebensraum ändern: ${uh.n} Knöpfe mit ±-Zahl, Wahl ändert das Brett noch nicht`);
 T(uh.inv===1&&uh.h2,'Abbrechen lässt den Umbau in der Ablage und das Gehege unverändert');
 // 3. Verlauf
 const vl=J(`(()=>{const r=runOf();r.log=[];r.zlog=[{z:0,won:1,pts:1,mult:[],built:{},top:[]}];state.season=1;state.day=2;state.dayPts=[1000,2000,4000];logSeason(1);const L=r.log[r.log.length-1];state.season=0;state.day=0;state.dayPts=[];return{tg:L.tg,t:L.t,txt:runText(r)}})()`);
 T(vl.tg.length===3&&/Verlauf \d+ % → \d+ % → \d+ %/.test(vl.txt),`Verlauf je Tag in % (${vl.tg.join(' → ')} von ${vl.t})`);
 dom.window.close();
 // 4. Kronenfeld: Stufe 5
 dom=neu(55);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 start(w,{stage:5});ev(H);
 const kr=J(`(()=>{state.rule=null;const big=Object.keys(CARDS).find(k=>!/[~^#]/.test(k)&&CARDS[k].cat==='gehege'&&!CARDS[k].ms&&SHAPES[CARDS[k].shape].cells.length===4);const cells=placeCells(big,0,A0[0],A0[1]);state.buildings=[{id:1,key:big,cells,lvl:1}];
   const ck=hk(...cells[0]),has=()=>scoreZoo(state.buildings).mults.filter(m=>m.label==='Kronenfeld').map(m=>m.ma);const o={};
   state.zl.crown=ck;state.zl.crown2=[];syncCtx();o.plan=has();
   state.zl.crown=null;syncCtx();CTX.zl.crown=ck;o.stale=has();
   state.zl.crown2=[ck];syncCtx();o.kauf=has();state.zl.crown2=[];syncCtx();o.st=stOf();o.f=CROWNF;return o})()`);
 T(kr.st===5&&kr.plan.length===0,`Stufe 5: Kronenfeld aus dem Plan zählt nicht (keine Krone) ${JSON.stringify(kr.plan)}`);
 T(kr.stale.length===0,'alte Kopie im Wertungs-Kontext ohne Feld im Zoo: kein Kronenfeld-Bonus');
 T(kr.kauf.length===1&&kr.kauf[0]===1.15&&kr.f===1.15,`mit „Mehr Kronen“ ×1,15 (${kr.kauf})`);
 dom.window.close();
}catch(e){L('FAIL Absturz',e&&e.stack||e)}})();
