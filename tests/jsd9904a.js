// 0.9904a: Tutorial-Schliff (Sommerziel, Waldkarten), Revier-Ring beim Beutetier, Kurzübersicht gebauter Gehege
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=(seed,store)=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(store)for(const k in store)w.localStorage.setItem(k,store[k]);w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));w.addEventListener('error',e=>console.log('WINERR',e.message));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=1;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const H=`TERR.clear();var A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&DIRS.every(([e,f])=>ONBOARD.has(hk(q+a+e,r+c+f)))));var NB=DIRS.map(([a,c])=>[A0[0]+a,A0[1]+c]);var N2=[A0[0]+2*DIRS[0][0],A0[1]+2*DIRS[0][1]];
var one=(f,n,ex)=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&SHAPES[c.shape].cells.length===1&&f(c)&&!(ex||[]).includes(k)}).slice(0,n||1);
var put=L=>{state.buildings=L.map(([k,cell],i)=>({id:100+i,key:k,cells:[cell],lvl:1}));state.info=null;state.selected=null;state.preview=null;state.moving=null;syncCtx();return state.buildings};
var tg=t=>(c=>(c.tags||[]).includes(t));var bd=()=>{render();const B=document.getElementById('board');return{n:B.querySelectorAll('path.mband,line.mband').length,t:[...B.querySelectorAll('.mbtag')].map(g=>g.dataset.band+':'+g.dataset.f+':'+g.textContent),rv:B.querySelectorAll('line.mband.k-revier').length}};`;
(async()=>{try{
 let dom=neu(),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev('VERSION')==='0.9904a','Version');
 // ===== A. Tutorial =====
 ev(base+`META.slots[0]=null;META.active=null;screen='tut';renderAll();startGuide()`);
 const wald=k=>`(CARDS[${k}].hab==='wald'||CARDS[${k}].rq==='wald')`;
 const a1=J(`(()=>{const r=runOf();return{habs:r.habs.join(),wald:r.deck.filter(k=>${wald('k')}).length}})()`);
 ev(`document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 const a2=J(`(()=>{const r=runOf(),all=[...state.hand,...state.deck,...state.discard];return{tt:[0,1,2,3].map(i=>seOf(i).target).join('/'),wald:r.deck.filter(k=>${wald('k')}).length,st:all.filter(k=>${wald('k')}).length}})()`);
 T(a2.tt==='1800/30000/45000/70000','Zoo 1: Sommerziel 30.000 ('+a2.tt+')');
 T(a1.habs==='wasser,savanne,wueste'&&a1.wald===0&&a2.wald===0&&a2.st===0,`Zoo 1: Lauf-Deck ohne Waldkarten (${JSON.stringify([a1,a2])})`);
 ev(`(()=>{const r=runOf();state=null;r.zoo=1;r.plan=null;r.wrOpts=null;r.game=null;r.reward={step:'wr'};screen='creward';screenArg=r.reward;renderScreen()})()`);
 ev(`renderScreen();document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 const a3=J(`(()=>{const r=runOf(),all=[...state.hand,...state.deck,...state.discard];return{habs:r.habs.join(),wald:r.deck.filter(k=>${wald('k')}).length,st:all.filter(k=>${wald('k')}).length,ch:(state.ruleIntro=0,render(),state.tut&&state.tut.ch),hand:state.hand.join()}})()`);
 T(/wald/.test(a3.habs)&&a3.wald>=3&&a3.st>=3,`Zoo 2: Waldkarten im Lauf-Deck (${JSON.stringify(a3)})`);
 T(a3.ch==='z2fr'&&/affen/.test(a3.hand),'Zoo 2: geführte Hand mit Affeninsel');
 // A3 große Karte: Kärtchen endet über Jaspers Kasten (Feinprüfung im Browser, quer.js)
 dom.window.close();
 // ===== B. Revier-Ring =====
 dom=neu(7);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wald','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';`+H);
 const b1=J(`(()=>{const rt=Object.keys(CARDS).find(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&c.cat==='gehege'&&tg('raubtier')(c)&&!tg('beute')(c)&&!tg('show')(c)}),be=one(c=>c.cat==='gehege'&&tg('beute')(c)&&!tg('raubtier')(c))[0];
   put([[rt,A0]]);state.hand=[be];state.selected=0;state.preview=null;render();const B=document.getElementById('board'),rv=[...B.querySelectorAll('polygon.revz')].length,lab=[...B.querySelectorAll('.trl')].map(g=>g.textContent).join('|');
   const ok2=[...B.querySelectorAll('polygon.revz')].length>0;META.pvOff=1;render();const off=B.querySelectorAll('polygon.revz').length;META.pvOff=0;
   const ringCells=(()=>{let n=0;for(const[q,r]of BOARD){const k=hk(q,r);const dd=Math.max(Math.abs(q-A0[0]),Math.abs(r-A0[1]),Math.abs((q+r)-(A0[0]+A0[1])));if(dd===2&&!mkIndex(state.buildings).has(k)&&TERR.get(k)!=='block')n++}return n})();
   return{rt,be,rv,lab,off,ringCells}})()`);
 T(b1.rv>0&&b1.rv===b1.ringCells,`Beutetier gewählt: Revier-Ring um das Raubtier (${b1.rv} Felder in Abstand 2, erwartet ${b1.ringCells})`);
 T(!/🦷|0,95/.test(b1.lab),`kein altes „🦷 ×0,95“-Schild (${b1.lab||'keine Schilder'})`);
 T(b1.off===0,'„Vorschau aus“: kein Ring');
 // ===== C. Kurzübersicht =====
 const c1=J(`(()=>{runOf().spec=['futtermeister'];state.spec=['futtermeister'];syncCtx();const gk='elefanten';const f=Object.keys(FOOD).find(f=>{try{return!!CARDS[gk+'#'+f]&&fdOf(gk+'#'+f).length===1}catch(e){return false}});
   const key=gk+'#'+f,crown=state.zl.crown||'0,0';state.zl.crown=crown;const[cq,cr]=crown.split(',').map(Number);let cells=null;for(let rot=0;rot<6&&!cells;rot++)for(const[q,r]of BOARD){const c=placeCells(gk,rot,q,r);if(c&&c.some(([a,b])=>a===cq&&b===cr)&&c.every(([a,b])=>ONBOARD.has(hk(a,b))&&TERR.get(hk(a,b))!=='block')){cells=c;break}}
   state.buildings=[{id:300,key,cells,lvl:2}];syncCtx();state.info=300;state.selected=null;state.preview=null;render();const I=document.getElementById('info');
   return{key,max:fdMaxK(key),ic:FOOD[f].icon,paper:I.classList.contains('paper'),row:!!I.querySelector('.pc-row .pc-sm[data-det]'),box:(I.querySelector('.bmh .fdbox')||{}).textContent||'',name:(I.querySelector('.bmh .mkn')||{}).textContent||'',where:/·\\s*(Raute|Linie|Dreieck|Block|Gerade|Bogen)|💧 Wasser ·/.test(I.textContent),detb:!!I.querySelector('.mkdet'),zoo:(I.querySelector('.mknb.zoo')||{}).textContent||'',lv:(I.querySelector('.bmh .lv')||{}).textContent||''}})()`);
 T(c1.paper&&c1.row&&!c1.detb,`Info-Feld gebaut: Papier, Kärtchen mit Pfeil, kein „Details ▾“-Knopf`);
 T(c1.box===c1.ic+'◯'.repeat(c1.max-1),`Futter-Kästchen „${c1.box}“ (1 Futter + ${c1.max-1} frei)`);
 T(c1.name&&!c1.name.includes(c1.ic)&&!c1.where&&c1.lv==='II',`Name ohne Futter-Emoji („${c1.name}“), ohne Lebensraum/Form, Stufe II`);
 T(/👑/.test(c1.zoo),`Zoo-Chip mit Kronen-Icon („${c1.zoo}“)`);
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
