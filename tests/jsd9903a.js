// 0.9903a: neues Tutorial (Weltreise, 4 Zoos, 4 Tage, feste Pläne Zoo 1/2) und Merkmal-Bänder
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
 T(ev('VERSION')==='0.9903a','Version');
 // ===== A. Tutorial: Zoo 1 Pantanal =====
 ev(base+`META.slots[0]=null;META.active=null;screen='tut';renderAll();startGuide()`);
 const w1=J(`(()=>{const r=runOf();return{scr:screen,step:screenArg.step,wr:!!r.wr,tut:!!r.tut,days:r.days,n:runGoal(r),opts:r.wrOpts.map(o=>({k:o.k,r:o.r,ort:o.ort,off:!!o.off})),sel:(renderScreen(),screenArg.wrSel),jas:!!document.querySelector('.tutwr')}})()`);
 T(w1.scr==='creward'&&w1.step==='wr'&&w1.wr&&w1.tut&&w1.days===4&&w1.n===4,`Tutorial ist eine Weltreise mit 4 Zoos und 4 Tagen (${JSON.stringify(w1).slice(0,80)})`);
 T(w1.opts.length===1&&w1.opts[0].r==='pantanal'&&w1.sel===0&&w1.jas,'Weltkarte vor Zoo 1: nur Pantanal, schon gewählt, Jasper-Text');
 ev(`document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 const z1=J(`(()=>{const P=TUT_DATEN.zoos[0],t=new Map(P.terr);return{board:BOARD.length,terr:[...TERR.entries()].filter(([k,v])=>v).length===t.size&&[...t].every(([k,v])=>TERR.get(k)===v),gold:state.zl.gold.join(' '),crown:state.zl.crown,insp:state.zl.insp,rule:state.rule?state.rule.id:null,tt:[0,1,2,3].map(i=>seOf(i).target),DAYS,TUTNOW,tr:traitsOf(CARDS.affen).length,luck:luckOn(),ch:state.tut&&state.tut.ch,map:runOf().maps[0],ort:runOf().wrDest.ort,wasser:t.get('3,-1'),fels:t.get('4,1')}})()`);
 T(z1.board===91&&z1.terr&&z1.gold==='0,0 0,3 2,-4'&&z1.crown==='2,1'&&z1.wasser==='wasser'&&z1.fels==='block','Gelände Pantanal: Sechseck, Naturfelder 6/6/2, Felsen, ×2-Felder, Krone 2,1');
 T(z1.insp==='frei'&&!z1.rule&&z1.tt.join('/')==='1800/30000/45000/70000'&&z1.DAYS===4&&z1.ort==='Pantanal','Zoo 1 ohne Auflage und Winter-Bedingung, Ziele 1.800/18.000/45.000/70.000, 4 Tage');
 T(z1.TUTNOW&&z1.tr===0&&!z1.luck,'Zoo 1: Merkmale und Freundschaften aus');
 T(z1.ch==='z1fr','Kapitel z1fr startet von selbst');
 const no=J(`(()=>{const r=runOf();return{st:statOff(r),fs:fsSl()===null,fb:fbAsk(r),prof:profOn()}})()`);
 T(no.st&&no.fs&&!no.fb&&!no.prof,'Im Tutorial: keine Bestwerte, keine Freischaltungen, kein Feedback-Kasten, kein Profil-Knopf in Zoo 1');
 // ===== B. Zoo 2 Europa (Bucht, Inselzoo, Winterruhe) =====
 ev(`(()=>{const r=runOf();state=null;r.zoo=1;r.plan=null;r.wrOpts=null;r.game=null;r.reward={step:'wr'};screen='creward';screenArg=r.reward;renderScreen()})()`);
 const w2=J(`(()=>{const r=runOf();return{opts:r.wrOpts.map(o=>({k:o.k,off:!!o.off,rule:o.rule})),grau:document.querySelectorAll('.wpin.off').length,pins:document.querySelectorAll('g.wpin[data-wrsel]').length,sel:screenArg.wrSel}})()`);
 T(w2.opts.length===3&&w2.opts[0].k==='europa'&&w2.opts[0].rule==='insel'&&w2.opts.filter(o=>o.off).length===2&&w2.grau===2&&w2.pins===1&&w2.sel===0,`Weltkarte nach Zoo 1: Europa wählbar, zwei ausgegraut (${JSON.stringify(w2)})`);
 ev(`(()=>{const a=screenArg;a.wrSel=null;const e=document.createElement('button');e.dataset.wrsel='1';document.getElementById('screenRoot').appendChild(e);e.dispatchEvent(new MouseEvent('click',{bubbles:true}))})()`);
 T(ev('screenArg.wrSel')==null,'ausgegrautes Ziel lässt sich nicht wählen');
 ev(`renderScreen();document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 const z2=J(`(()=>{const P=TUT_DATEN.zoos[1];return{board:BOARD.length,cells:BOARD.map(([q,r])=>hk(q,r)).sort().join()===P.felder.slice().sort().join(),rule:state.rule&&state.rule.id,insp:state.zl.insp,map:runOf().maps[1],crown:state.zl.crown,gold:state.zl.gold.join(' '),wald:TERR.get('-2,-3'),TUTNOW,tr:traitsOf(CARDS.affen).join(),luck:luckOn(),prof:profOn(),intro:!!state.ruleIntro,tt:[0,1,2,3].map(i=>seOf(i).target).join('/'),ev:state.events.length}})()`);
 T(z2.board===88&&z2.cells&&z2.map==='bucht'&&z2.crown==='0,1'&&z2.gold==='2,-1 -3,1 4,-4'&&z2.wald==='wald','Zoo 2: Gelände „Bucht“ aus dem Zooplan (88 Felder, Krone 0,1, Gold, Dschungel)');
 T(z2.rule==='insel'&&z2.insp==='ruhe'&&z2.intro,'Zoo 2: Auflage Inselzoo (mit Einblendung), Winter-Bedingung Winterruhe');
 T(!z2.TUTNOW&&/show/.test(z2.tr)&&z2.luck&&z2.prof,'Zoo 2: Merkmale, Freundschaften und Profil-Knopf an');
 T(z2.tt==='1200/14000/40000/60000'&&z2.ev===0,'Zoo 2: Ziele aus tutorial.json, keine Ereignisse');
 ev(`state.ruleIntro=0;render()`);T(ev('state.tut&&state.tut.ch')==='z2fr','Kapitel z2fr startet nach der Auflage-Einblendung');
 // Ende: nichts eingetragen, nichts freigeschaltet
 const en=J(`(()=>{const n0=(META.cscores||[]).length,fs0=JSON.stringify(META.slots.map(s=>s&&s.fs));const r=runOf();r.zoo=4;endRun(true);return{n:(META.cscores||[]).length-n0,fs:JSON.stringify(META.slots.map(s=>s&&s.fs))===fs0,slot:!!META.slots.tut,done:!!(META.tutDone||{}).zl,scr:screen}})()`);
 T(en.n===0&&en.fs&&!en.slot&&en.done&&en.scr==='tut',`Tutorial-Ende: keine Highscores, keine Freischaltung, Slot weg, „geschafft“ (${JSON.stringify(en)})`);
 // ===== C. Alter Spielstand mitten im alten Tutorial =====
 ev(`META.slots.tut={name:'Tutorial',created:1,last:1,game:null,perks:{},run:{v:2,tut:true,zoo:0,zl:true,deck:[],spec:[]}};META.active='tut';META.lastSlot='tut';tutOldFix();screen='tut';screenArg={};renderAll()`);
 T(!ev('META.slots.tut')&&ev('META.active')!=='tut'&&/erneuert/.test(d.getElementById('screenRoot').textContent),'altes Tutorial wird beendet, Hinweis „Das Tutorial wurde erneuert“');
 dom.window.close();
 const old=JSON.stringify({slots:[null,null,null],active:'tut',lastSlot:'tut',lastMode:'camp',seenVer:'0.9902a',st5:1,tutDone:{}});
 dom=neu(5,{'zoodeck-save-v1':old});w=dom.window;d=w.document;await wait(250);
 T(w.eval('screen')==='title'&&!w.eval('META.slots.tut'),'Spielstand mit altem Tutorial lädt ohne Fehler');
 dom.window.close();
 // ===== D. Merkmal-Bänder =====
 dom=neu(7);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wald','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';`+H);
 const b1=J(`(()=>{const sh=one(c=>c.cat==='gehege'&&tg('show')(c)&&!tg('scheu')(c)&&!tg('beute')(c)&&!tg('raubtier')(c))[0],tb=one(c=>c.cat==='essen'&&tg('trubel')(c))[0];put([[sh,A0]]);state.hand=[tb];state.selected=0;state.rot=0;state.preview=previewAt({q:NB[0][0],r:NB[0][1]});const p=bd();
   put([[sh,A0],[tb,NB[0]]]);const q=bd();state.info=100;const r=bd();META.pvOff=1;state.info=100;const s=bd();META.pvOff=0;return{sh,tb,p,q,r,s,f:showF(1)}})()`);
 T(b1.p.t.some(x=>x.startsWith('show:'+b1.f+':×'))&&b1.p.n>=2,`Vorschau: Showtier neben Trubel → oranges Band ${b1.p.t.join(',')} (×${b1.f})`);
 T(b1.q.n===0&&b1.r.t.some(x=>x.startsWith('show:')),'nach dem Bauen kein Bonus-Band, beim Antippen wieder da');
 T(b1.s.n===0&&b1.s.t.length===0,'„Vorschau aus“: keine Bänder');
 const b2=J(`(()=>{const sc=one(c=>c.cat==='gehege'&&tg('scheu')(c)&&!tg('beute')(c)&&!tg('show')(c)&&!tg('raubtier')(c))[0],tb=one(c=>c.cat==='essen'&&tg('trubel')(c))[0];put([[sc,A0],[tb,NB[0]]]);const a=bd();META.pvOff=1;const a2=bd();META.pvOff=0;put([[sc,A0],[tb,NB[0]],['tierarzt',NB[2]]]);const b=bd();return{a,a2,b}})()`);
 T(b2.a.t.some(x=>/^stress:0\.95:×0,95 N/.test(x)),`scheues Tier neben Trubel: rotes Band dauerhaft (${b2.a.t.join(',')})`);
 T(b2.a2.n===0,'„Vorschau aus“: auch keine Stress-Bänder');
 T(!b2.b.t.some(x=>x.startsWith('stress')),'mit Tierarzt kein rotes Band');
 const b3=J(`(()=>{const rt=Object.keys(CARDS).find(k=>{const c=CARDS[k];return!/[~^#]/.test(k)&&!c.ms&&!c.gone&&!c.jt&&!c.sig&&c.cat==='gehege'&&tg('raubtier')(c)&&!tg('beute')(c)&&!tg('show')(c)}),be=one(c=>c.cat==='gehege'&&tg('beute')(c)&&!tg('raubtier')(c)&&!tg('show')(c)&&!tg('scheu')(c))[0];put([[rt,A0],[be,N2]]);const a=bd();state.info=100;const b=bd();return{rt,be,a,b,f:merkF(1,MERK.revier)}})()`);
 T(b3.a.rv===0&&b3.b.rv===1&&b3.b.t.some(x=>x.startsWith('revier:'+b3.f)),`Revier: gestrichelte Linie bei Abstand 2 beim Antippen (${b3.rt}/${b3.be}, ${b3.b.t.join(',')})`);
 const b4=J(`(()=>{const be=one(c=>c.cat==='gehege'&&tg('beute')(c)&&!tg('raubtier')(c)&&!tg('show')(c)&&!tg('scheu')(c))[0],sz=one(c=>c.cat==='schutz'&&!c.ms)[0],vst=one(c=>c.cat==='verst')[0];put([[be,A0],[sz,NB[1]]]);state.info=100;const a=bd();put([[be,A0],[vst,NB[1]]]);state.info=100;const b=bd();return{a,b}})()`);
 T(b4.a.t.some(x=>x.startsWith('versteck:'+String(1+0.4)))&&!b4.b.t.length,`Versteck grün; Promis bekommen kein Band (${b4.a.t.join(',')})`);
 // Tutorial Zoo 1: keine Bänder
 ev(`runOf().tut=true;runOf().zoo=0;syncCtx()`);const b5=J(`(()=>{const sc=one(c=>c.cat==='gehege'&&tg('scheu')(c)&&!tg('beute')(c))[0],tb=one(c=>c.cat==='essen'&&tg('trubel')(c))[0];put([[sc,A0],[tb,NB[0]]]);return bd()})()`);
 T(b5.n===0,'Tutorial-Zoo 1 (Merkmale aus): keine Bänder');
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
