// 0.9905a: Tutorial-Shop (Sperre beim Erklären, Absicherung Futter/Bewerber), Startdeck ohne doppelte Gehege, Safari-Ranger Gastro +1 BP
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
 T(ev('VERSION')==='0.9905a','Version');
 // ===== 1. Tutorial-Shop: Erklär-Schritt sperrt den Kauf, Absicherung Futter/Bewerber =====
 ev(base+`META.slots[0]=null;META.active=null;screen='tut';renderAll();startGuide()`);ev(`document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 const s1=J(`(()=>{state.season=1;state.phase='review';state.money=999;openShop();modal='shop';state.tut={ch:'z1sosh',i:0,k:0};TUT.z1sosh.steps[0].setup&&TUT.z1sosh.steps[0].setup(state);render();
   const it=fixedItems().findIndex(i=>i.kind==='sack'),b=document.querySelector('[data-item="f'+it+'"]');const lk=tShopLk();
   const o={lk:lk&&lk.kind,btn:!!b,dis:!!b&&b.disabled,ch:state.tut.ch,step:state.tut.i};if(b)b.click();o.sack=!!state.sack;o.sub=state.shopSub||null;return o})()`);
 T(s1.lk==='-'&&s1.btn&&s1.dis&&!s1.sack,`Sommer-Shop Schritt 0 (nur erklären): Futtersack nicht kaufbar (${JSON.stringify(s1)})`);
 const s2=J(`(()=>{state.tut={ch:'z1sosh',i:2,k:0};const other=Object.keys(FOOD).filter(f=>f!=='h:savanne').slice(0,2);state.sack={opts:other.slice()};state.shopSub='sack';render();return{before:other,after:state.sack.opts}})()`);
 T(s2.after.includes('h:savanne')&&!s2.before.includes('h:savanne'),`Absicherung: Steppenheu wird in den Sack gelegt (${s2.after.join(', ')})`);
 const s3=J(`(()=>{state.tut={ch:'z1frsh',i:1,k:0};const L=Object.keys(SPEC).filter(x=>x!=='pfleger_savanne').slice(0,3);state.mappe={opts:L.slice(),pick:null};state.shopSub='mappe';render();return{after:state.mappe.opts,btn:!!document.querySelector('[data-mapick="pfleger_savanne"]')}})()`);
 T(s3.after.includes('pfleger_savanne')&&s3.btn,`Absicherung: Savannen-Pflegerin liegt in der Mappe (${s3.after.join(', ')})`);
 const s4=J(`(()=>{state.tut={ch:'z1sosh',i:3,k:0};render();const lk0=tShopLk();state.tut.k=1;render();const lk=tShopLk();return{lk0:lk0&&lk0.kind,lk:lk&&lk.kind||null}})()`);
 T(s4.lk0==='-'&&s4.lk===null,'Letzter Shop-Schritt: gesperrt, bis das letzte Häppchen gelesen ist, dann frei');
 dom.window.close();
 // ===== 2. Startdeck ohne doppelte Gehege (wie beim echten Start: Deck wird gebaut, bevor der Lauf seine Lebensräume kennt) =====
 dom=neu(3);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 const HS=[['wasser','savanne','wueste'],['wasser','savanne','wald','wueste'],['wasser','savanne','arktis'],['wald','wueste','gebirge'],['savanne','arktis','gebirge'],['wasser','arktis','gebirge'],['wueste','arktis']];
 for(const mode of['gesperrt','frei']){const sl=mode==='gesperrt'?`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:1},ch:{}}}`:`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{}}`;
   const r=J(`(()=>{const out=[],arkt=[];let n=0;for(const H of ${JSON.stringify(HS)})for(const id of Object.keys(DECKS)){${base.replace(/META.slots\[0\]=\{[^;]*\};/,'')}state=null;META.slots[0]=${sl};META.lastSlot=0;META.active=0;
     CTX.habs=['wasser','savanne','wueste'];enterCamp(0,true,id,'z2',H,NOPROF,1);const dk=runOf().deck,G=dk.filter(k=>CARDS[k]&&CARDS[k].cat==='gehege'),dup=G.filter((k,i)=>G.indexOf(k)!==i);n++;
     for(const h of['arktis','gebirge'])if(H.includes(h)&&DECKS[id].type!==h&&G.filter(k=>CARDS[k].hab===h).length&&dup.some(k=>CARDS[k].hab===h))arkt.push(id+'/'+h);
     if(dup.length){const alt=H.flatMap(h=>subGeh(h)).filter(k=>!G.includes(k)&&okK(k));out.push(id+' '+H.join('+')+': '+dup.join(',')+(alt.length?' (frei wären: '+alt.slice(0,3).join(',')+')':' (keine freie Alternative)'))}}return{n,out,arkt}})()`);
   const hard=r.out.filter(x=>!/keine freie Alternative/.test(x));
   T(!hard.length,`Startdeck ${mode}: ${r.n} Läufe (Profil × Lebensräume), kein vermeidbares Doppel${r.out.length?' – nur ohne freie Alternative: '+r.out.join(' | '):''}${hard.length?' – FEHLER: '+hard.join(' | '):''}`)}
 {const r=J(`(()=>{${base}state=null;CTX.habs=['wasser','savanne','wueste'];const dk=deckCards('kueste',['wasser','savanne','arktis']),G=dk.filter(k=>CARDS[k].cat==='gehege');return{ark:G.filter(k=>CARDS[k].hab==='arktis'),dup:G.filter((k,i)=>G.indexOf(k)!==i)}})()`);
  T(!r.dup.length&&r.ark.length>=2,`Küste mit Arktis, Deck vor dem Lauf gebaut: ${r.ark.join(', ')} – kein Doppel, Arktis-Tiere bleiben Arktis`)}
 // ===== 3. Safari-Ranger: Gastro +1 BP, 1-Feld-Gehege nicht mehr =====
 const cst=deck=>J(`(()=>{${base}enterCamp(0,true,'${deck}','z2',['wasser','savanne','wald','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;syncCtx();const K=['popcorn','picknick','cafe','affen','warzenschweine'].filter(k=>CARDS[k]);return Object.fromEntries(K.map(k=>[k,costOf(k)]))})()`);
 const g=cst('grund'),st=cst('steppe');
 T(['popcorn','picknick','cafe'].filter(k=>g[k]!=null).every(k=>st[k]===g[k]+1),`Safari-Ranger: Gastro +1 BP (${JSON.stringify(st)} gegen ${JSON.stringify(g)})`);
 T(st.affen===g.affen&&st.warzenschweine===g.warzenschweine,'Safari-Ranger: 1-Feld-Gehege kosten gleich viel wie ohne');
 T(/Gastro-Gebäude kosten 1 BP mehr/.test(ev('DECKRULE.steppe')),'Profil-Text: „Gastro-Gebäude kosten 1 BP mehr“');
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
