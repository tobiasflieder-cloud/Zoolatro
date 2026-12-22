// 0.9913a: Bot spielt Kampagnen-Zoo 2 „Oase“ und Zoo 3 „Regenwaldstation“ (Absturz-Test; Vorlage kamp9912a.js). ZOO=oase|regenwald (Standard: beide), MEAS=1: Ziele aus, misst die Punkte je Jahreszeit. SEEDS=n Läufe (Standard 1), V=1 ausführlich.
// Vorbereitung: Vorgänger-Zoos mit ★ geschafft, für Zoo 3 eine Expedition (Wald) unterwegs. Im Shop stellt der Bot über die Bewerbermappe ein (geführter Shop).
const {JSDOM}=require('jsdom');const fs=require('fs'),path=require('path');const html=fs.readFileSync(process.env.ZF||path.join(__dirname,'..','build','zoodeck.html'),'utf8');
const MEAS=!!process.env.MEAS,V=!!process.env.V,N=+(process.env.SEEDS||1),ZOOS=(process.env.ZOO||'oase,regenwald').split(',');let ZOO=ZOOS[0];
const run1=async seed=>{const dom=new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));
  let S=seed*7919+13;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
 const w=dom.window,d=w.document,sleep=ms=>new Promise(r=>setTimeout(r,ms)),ev=x=>w.eval(x),L=(...a)=>console.log(...a);await sleep(150);
 const ck=s=>{const e=typeof s==='string'?d.querySelector(s):s;if(!e)return false;e.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));return true};
 ev(`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};SCFAST=1;kampMeta();META.kamp.best={flussufer:[1,0,0],oase:[1,0,0]};META.kamp.exp={hab:'wald',von:'flussufer',zurueck:'regenwald'};META.kamp.expVon={flussufer:1};screen='kamp';screenArg={};renderAll()`);
 if(!ck(`[data-kstart="${ZOO}"]`)){L('FAIL kein Start');return null}await sleep(30);
 ev('window._keep=[render,renderModal,saveMeta,renderAll]');w.eval(fs.readFileSync(path.join(__dirname,'bot7.js'),'utf8'));ev('[render,renderModal,saveMeta,renderAll]=window._keep');ev('BOT.zl=true;BOT.cur={zoos:[],built:0,cd:{},picked:{},specs:[],progs:[]}');
 const T0=JSON.parse(ev('JSON.stringify(state.tT)'));if(MEAS)ev('state.tT=[1e12,1e12,1e12,1e12]');
 const endUI=async()=>{if(MEAS&&ev('state.day')===ev('DAYS-1'))ev('state.tT[state.season]=1');ck('#btnEnd');await sleep(15);for(let g=0;g<80&&ev('state.phase')==='scoring';g++)await sleep(40);if(ev('state.phase')==='review'){ev('render()');ck('#btnEnd');await sleep(15)}};
 const res=[];let guard=0,last='',same=0,out=null,tips=new Set(),shop=0;
 while(guard++<3000){if(!ev('!!state')){L('NOSTATE',ev('screen'));break}
  ev('render()');const K=JSON.parse(ev('JSON.stringify({q:state.kamp.q.length,tip:state.kamp.tip,g:state.kamp.g})'));if(K.tip)tips.add(K.tip);
  if(K.q){ck('[data-kq="1"]');continue}
  if(K.tip)ev('state.kamp.tip=null');if(K.g<2)ev('state.kamp.g=2');ev('state.kamp.bp=0');
  const ph=ev('state.phase'),sig=ph+'|'+ev('state.season')+'|'+ev('state.day')+'|'+ev('modal');if(sig===last&&ph!=='scoring'){if(++same>5){L('STUCK',sig);break}}else same=0;last=sig;if(V)L(sig);
  if(ev('modal')==='mwarn'){const b=d.getElementById('mEndAnyway');if(b){b.click();continue}}if(ev('modal')&&ev('modal')!=='kstern'){ev('modal=null')}
  if(ph==='shop'&&ev('state.season')===1&&!res.kasse){res.kasse=1;ev('render()');L(`${ZOO} Lauf ${seed}: Kasse vor dem Shop nach dem Sommer ${ev('Math.round(state.kamp.kasse0!=null?state.kamp.kasse0:state.money)')} · danach ${ev('Math.round(state.money)')} · Mappe ${ev('mappePrice()')}`)}  /* 0.9915a: Punkt 20 */
  if(ph==='shop'){shop++;ev('render()');if(ev(`(()=>{const it=fixedItems().find(i=>i.kind==='mappe');if(it&&canPay(it.price)&&(state.spec||[]).length<maxSpec()){buy(it);render();return 1}return 0})()`)){await sleep(5);ck('[data-mapick]');await sleep(5)}ev('render()');ev('state.shopSub=null;state.mappe=null;beginNextSeason();render()');continue}
  if(ph==='play'){ev('botDay();render()');await endUI()}
  else if(ph==='draft'){ev(`(()=>{const base=scoreZoo(state.buildings).total;let bi=0,bv=-1e9;state.offer.forEach((k,i)=>{const b=botBest(k,base),v=b?b.g/costOf(k):-1;if(v>bv){bv=v;bi=i}});pick(bi)})();render()`)}
  else if(ph==='review'){ck('#btnEnd');await sleep(10)}
  else if(ph==='seasonWon'||ph==='win'||ph==='lost'){res.push({s:ev('state.season'),ph,pts:ev('state.seasonScore'),tag:ev('state.day')+1,ziel:T0[ev('state.season')]});
    if(ph!=='seasonWon'){out={ph,total:ev('state.totalScore'),st:JSON.parse(ev('JSON.stringify(state.kamp.st)')),tp:ev('JSON.stringify(state.kamp.pers)'),b:ev('state.buildings.length'),sp:ev('(state.spec||[]).length'),deck:ev(`[...state.hand,...state.deck,...state.discard].filter(k=>/nasenbaer|tapir|fossa/.test(k)).join(',')`)};
      for(let g=0;g<20&&!d.querySelector('[data-kfin]');g++){if(!ck('[data-kq="1"]'))ck('[data-kexp="wald"]');await sleep(5)}
      out.exp=ev('JSON.stringify(META.kamp.exp)');ck('[data-kfin]');await sleep(20);out.screen=ev('screen');out.best=ev('JSON.stringify(META.kamp.best)');break}
    ev('state.pendingSeason=true;nextDraft();render()')}
  else if(ph==='scoring'){await sleep(40)}
  else{L('PHASE?',ph);break}}
 L(`${ZOO} Lauf ${seed}: `+res.map(r=>`${['Fr','So','He','Wi'][r.s]} ${r.pts}${MEAS?'':' (Ziel '+r.ziel+', Tag '+r.tag+')'}`).join(' · ')+(out?` → ${out.ph}, ★ ${out.st.join('')}, Nasenbär ${out.tp}, Team ${out.sp}, Erbe ${out.deck}, Gebäude ${out.b}, Expedition ${out.exp}, Bildschirm ${out.screen}`:' → kein Ende')+` · Shop ${shop}× · Tipps ${[...tips].join(',')}`);
 dom.window.close();return res};
(async()=>{for(const z of ZOOS){ZOO=z;const all=[];for(let i=1;i<=N;i++)all.push(await run1(i));
 if(MEAS&&N>1){const m=[0,1,2,3].map(s=>{const v=all.map(r=>(r.find(x=>x.s===s)||{}).pts).filter(x=>x!=null).sort((a,b)=>a-b);return v.length?v[Math.floor(v.length/2)]:null});console.log('Median je Jahreszeit:',m.join(' / '),'· 55 %:',m.map(x=>x==null?'-':Math.round(x*.55/100)*100).join(' / '),'('+z+')')}}
 process.exit(0)})();
