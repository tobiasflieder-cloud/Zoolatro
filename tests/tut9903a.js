// 0.9903a: spielt das neue Tutorial (Weltreise, 4 Zoos, 4 Tage) komplett durch: Zoo 1 (Pantanal) und Zoo 2 (Europa, Bucht) geführt
// (Häppchen weiterklicken, feste Felder, Rückgängig, Neu ziehen, Umzug, Shops, Zoo-/Profil-Fenster), danach frei mit dem Bot bis Ende Zoo 4.
// MEAS=1: Ziele aus, misst die Punkte je Tag. V=1: ausführlich.
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const dom=new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));w.addEventListener('error',e=>console.log('WINERR',e.message))}});
const w=dom.window,d=w.document,sleep=ms=>new Promise(r=>setTimeout(r,ms));const V=!!process.env.V,MEAS=!!process.env.MEAS;
(async()=>{try{await sleep(150);const ev=x=>w.eval(x),L=(...a)=>console.log(...a);const ck=s=>{const e=typeof s==='string'?d.querySelector(s):s;if(!e){L('MISSING',s);return false}e.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));return true};
 ev(`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};SCFAST=1;screen='tut';screenArg={};renderAll()`);ck('[data-tutch]');await sleep(30);
 ev('window._keep=[render,renderModal,saveMeta,renderAll]');w.eval(fs.readFileSync(require('path').join(__dirname,'bot7.js'),'utf8'));ev('[render,renderModal,saveMeta,renderAll]=window._keep');ev('BOT.zl=true;BOT.cur={zoos:[],built:0,cd:{},picked:{},specs:[],progs:[]}');
 ev(`window.putAt=(key,at)=>{const i=state.hand.indexOf(key);if(i<0)return'notinhand '+key+' hand='+state.hand.join();selectCard(i);render();const rot=tutRotFor(key,at);if(rot==null)return'norot';state.rot=rot;for(const[q,r]of BOARD){const c=placeCells(key,rot,q,r);if(c&&tutCellsEq(c,at)){state.preview=previewAt({q,r});const h=hypo();if(!h||!h.ok)return'hypo '+(h&&h.why);render();window._bands=(document.getElementById('board').innerHTML.match(/class="mband[^"]*"/g)||[]).length;let pv=0;const pl=!!tutPvLock(),n0=tB(key).length;build();if(pl&&tB(key).length>n0)return'BUILT-WHILE-LOCKED';while(tutPvLock()&&pv<12){document.getElementById('tutMore').click();pv++}build();render();return'built'+(pv?' pv'+pv:'')}}return'noanchor'}`);
 const step=()=>ev('state&&state.tut?state.tut.ch+":"+state.tut.i+"."+(state.tut.k||0):"-"');
 const endUI=async()=>{if(MEAS&&ev('state.day')===ev('DAYS-1'))ev('state.tT[state.season]=1');ck('#btnEnd');await sleep(20);for(let g=0;g<80&&ev('state.phase')==='scoring';g++)await sleep(50);if(ev('state.phase')==='review'){ev('render()');ck('#btnEnd');await sleep(20)}};
 // Belohnung zwischen den Zoos und Weltkarte
 const reward=async()=>{for(let g=0;g<20&&ev('screen')==='creward';g++){const a=JSON.parse(ev('JSON.stringify({step:screenArg.step,hired:screenArg.hired||null,first:!!screenArg.first})'));
   if(a.step==='wr'){const z=ev('runOf().zoo'),op=ev('JSON.stringify(runOf().wrOpts.map(o=>({k:o.k,ort:o.ort,off:!!o.off,rule:o.rule||null})))');L('WELTKARTE zoo',z+1,op,'jasper',!!d.querySelector('.tutwr'),'pins',d.querySelectorAll('[data-wrsel]').length,'grau',d.querySelectorAll('.wpin.off').length,'sel',ev('screenArg.wrSel'));
     if(z>=2){const o=[...d.querySelectorAll('[data-wrsel]')];ck(o[0])}ck('[data-wrgo]');await sleep(20);continue}
   if(a.step==='wrgift'){if(!ck('[data-wrgk]'))break;continue}
   if(a.step==='perk'){if(!ck('[data-cpr]'))ck('[data-cskip="perk"]');else if(!ck('[data-cprk]'))ck('[data-cskip="perk"]');continue}
   if(a.step==='card'){if(!ck('[data-ccard]:not([disabled])'))ck('[data-cskip="card"]');continue}
   if(a.step==='trim'){ck('[data-cskip="trim"]');continue}
   if(a.step==='spec'||a.step==='next'){const o=!a.hired&&d.querySelector('[data-cspec]:not([disabled])');if(o){ck(o);continue}if(d.querySelector('[data-gend]')){L('BAD: gend im Belohnungsschritt');}if(!ck('[data-cwr]'))break;continue}
   if(a.step==='won'){L('WON-SCREEN');break}
   L('REWARD?',a.step);break}};
 if(ev('screen')==='creward')await reward();
 L('targets',ev('[0,1,2,3].map(i=>seOf(i).target).join("/")'),'days',ev('DAYS'),'insp',ev('state.zl.insp'),'TUTNOW',ev('TUTNOW'),'cells',ev('BOARD.length'));
 if(MEAS)ev('state.tT=[1e12,1e12,1e12,1e12]');
 const res=[];let guard=0,last='',same=0,zoo=0,steps=new Set();
 while(guard++<4000){if(ev('screen')==='creward'){await reward();if(ev('screen')==='creward'){L('STUCK REWARD',ev('screenArg.step'));break}
     zoo=ev('state.zoo');L('ZOO',zoo+1,'targets',ev('[0,1,2,3].map(i=>seOf(i).target).join("/")'),'insp',ev('state.zl.insp'),'rule',ev('state.rule&&state.rule.id'),'TUTNOW',ev('TUTNOW'),'cells',ev('BOARD.length'),'map',ev('runOf().maps[state.zoo]'));if(MEAS)ev('state.tT=[1e12,1e12,1e12,1e12]');continue}
   if(!ev('!!state')){L('NOSTATE screen',ev('screen'));break}
   ev('render()');const ph=ev('state.phase'),s=step(),st=ev('JSON.stringify(tutStep()?{only:tutStep().only,at:tutStep().at||null,undo:!!tutStep().undo,redraw:!!tutStep().redraw,mv:tutStep().mv||null,btn:tutStep().btn||null,end:!!tutStep().end,read:!!tutStep()._read,lock:tutStep().lock||null,spec:tutStep().spec||null,food:tutStep().food||null,leave:!!tutStep().leave,glow:tutGlowAll(tutStep()),t:tutText(tutStep()).replace(/<[^>]+>/g,"").slice(0,60)}:null)'),S=JSON.parse(st);
   if(s!=='-')steps.add(s.split('.')[0]);
   if(ph==='draft'&&!MEAS&&ev('tutGuided()')){const o=ev('JSON.stringify(state.offer)');if(/[~^#]/.test(o))L('BADOFFER',o)}
   const sig=ph+'|'+s+'|'+ev('state.zoo')+'|'+ev('state.season')+'|'+ev('state.day')+'|'+ev('modal');if(V&&sig!==last)L(sig,S?S.t:'');if(sig===last&&ph!=='scoring'){if(++same>4){L('STUCK',sig,st,'modal',ev('modal'));break}}else same=0;last=sig;
   if(ev('modal')==='wetter'||ev('state.ruleIntro')||ev('state.wishIntro')||ev('state.surprise')){L('  Einblendung',ev('modal')||'',ev('state.ruleIntro')?'Auflage':'',ev('state.wishIntro')?'Wunsch':'');ev('modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;render()');continue}
   if(ph==='play'){
     if(S&&S.read){ck('#tutMore')}
     else if(S&&S.mv){L('  ',s,'Umzug',ev(`(()=>{const b=tB('${S.mv}')[0];startMove(b);render();const at=tutStep().at;for(let rot=0;rot<6;rot++){state.rot=rot;for(const[q,r]of BOARD){state.preview=previewAt({q,r});const h=hypo();if(h&&h.ok&&tutCellsEq(h.cells,at)){build();render();return'moved'}}}return'nomove'})()`))}
     else if(S&&S.only&&S.only!=='-'&&S.at){const r=ev(`putAt('${S.only}',${JSON.stringify(S.at)})`);L('  ',s,S.only,r,'bp',ev('state.bp'),'baender',ev('window._bands'));if(!/^built/.test(r)){L('FAIL BAU');break}}
     else if(S&&S.undo){L('  ',s,'undo',ev('(()=>{try{return String(undo())}catch(e){return e.message}})()'),'bp',ev('state.bp'))}
     else if(S&&S.redraw){ck('#btnRedraw');ck('#btnRedraw');L('  ',s,'redraw hand',ev('state.hand.join()'))}
     else if(S&&S.glow&&S.glow.includes('.zoob')&&!S.btn){if(ev('modal')==='zoo'){L('  Zoo-Fenster offen',!!d.querySelector('#modalRoot .modal'));ev('modal=null;render()')}else ck('.zoob')}
     else if(S&&S.glow&&S.glow.includes('btnProf')&&!S.btn){if(ev('modal')==='prof'){L('  Profil-Fenster offen');ev('modal=null;render()')}else{L('  Profil-Knopf sichtbar',!ev('document.getElementById("btnProf").hidden'));ck('#btnProf')}}
     else if(S&&S.btn){ck('#tutBtn')}
     else if(S&&S.end){await endUI()}
     else if(S){L('UNHANDLED',s,st);break}
     else{ev('botDay();render()');await endUI()}
     if(ev('modal')&&!['zoo','prof'].includes(ev('modal')))ck('#mClose');}
   else if(ph==='draft'){ev(`(()=>{if(tutDraft())return pick(0);const base=scoreZoo(state.buildings).total;let bi=0,bv=-1e9;state.offer.forEach((k,i)=>{const b=botBest(k,base),v=b?b.g/costOf(k):-1;if(v>bv){bv=v;bi=i}});pick(bi)})();render()`)}
   else if(ph==='review'){ck('#btnEnd')}
   else if(ph==='seasonWon'||ph==='win'||ph==='lost'){
     if(S&&S.read&&d.querySelector('[data-gmore]')){ck('[data-gmore]');continue}
     if(S&&!S.read&&ph==='seasonWon'&&S.only==='-'&&!S.btn){/* Text nach dem Ziel */}
     const cum=ev('JSON.stringify(state.dayPts.slice(0,state.day+1).reduce((a,x,i)=>{a.push((a[i-1]||0)+x);return a},[]))');res.push({z:ev('state.zoo'),s:ev('state.season'),ph,days:JSON.parse(ev('JSON.stringify(state.dayPts.slice(0,state.day+1))')),cum:JSON.parse(cum),ziel:ev('seOf(state.season).target')});L('SEASON zoo',ev('state.zoo')+1,ev('state.season'),ph,'tage',ev('state.dayPts.slice(0,state.day+1).join("/")'),'summe',JSON.parse(cum).pop(),'ziel',ev('seOf(state.season).target'),'tag',ev('state.day')+1,'step',s);
     if(ph==='lost'){const f=d.querySelector('#mFinish');L('LOST zoo',ev('state.zoo')+1,'(Bot verloren, kein Absturz)');if(f){ck(f);await sleep(30);L('LOST-ENDE screen',ev('screen'),'tutslot',ev('!!META.slots.tut'))}break}
     if(ph==='win'){const g=d.querySelector('[data-gend]'),f=d.querySelector('#mFinish');L('WIN zoo',ev('state.zoo')+1,'jasper',/Jasper/.test(d.getElementById('modalRoot').textContent),'gend',!!g,'finish',!!f);
       if(g){ck(g);await sleep(30);L('GEND screen',ev('screen'),'tutslot',ev('!!META.slots.tut'),'tutDone',ev('JSON.stringify(META.tutDone)'));break}
       if(f){ck(f);await sleep(30);continue}
       if(ev('state.phase')==='win'&&!ev('state.fliv')){ev('modal=null;render()');const b=d.querySelector('#modalRoot button.main');if(b)ck(b);await sleep(20);continue}
       L('WIN?');break}
     ev('state.pendingSeason=true;nextDraft();render()')}
   else if(ph==='shop'){
     if(S){if(S.read){if(!ck('[data-gmore]'))break}
       else if(S.lock&&S.lock.kind==='mappe'){ck('[data-item="f0"]:not([disabled])');ev('render()')}
       else if(S.lock&&S.lock.kind==='sack'){ev('buy(fixedItems().find(i=>i.kind==="sack"));render()')}
       else if(S.food){const b=d.querySelector(`[data-fdpick="${S.food}"]`);if(!b){L('NO FOOD BUTTON');break}ck(b);L('   fdl',ev('JSON.stringify(runOf().fdl)'))}
       else if(S.spec){const b=d.querySelector(`[data-mapick="${S.spec}"]`);if(!b){L('NO SPEC BUTTON',ev('state.shopSub'));break}ck(b);L('   spec',ev('state.spec.join()'))}
       else if(S.btn){ck('[data-gstep]')}
       else if(S.leave){const nx=[...d.querySelectorAll('.modal button,#modalRoot button')].find(b=>/Weiter zum/.test(b.textContent));if(!nx){L('NO NEXT');break}ck(nx)}
       else{L('SHOP?',st);break}}
     else{ev('botShop();render()');const nx=[...d.querySelectorAll('#modalRoot button')].find(b=>/Weiter zum/.test(b.textContent));if(nx)ck(nx);else if(ev('state.phase')==='shop')ev('beginNextSeason()')}}
   else if(ph==='scoring'){await sleep(50)}
   else{L('PHASE?',ph);break}
   await sleep(3)}
 L('KAPITEL',[...steps].map(x=>x.split(':')[0]).filter((x,i,a)=>a.indexOf(x)===i).join(','));
 L('RES',JSON.stringify(res));
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
