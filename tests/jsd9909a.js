// 0.9909a: Schalter „Lage am Rand“ beim Laufstart, gilt je Lauf (run.lage)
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
 T(ev('VERSION')==='0.9909a','Version');
 ev(base);
 // Menü ohne Lage-Schalter
 T(!ev(`helpHtml()`).includes('data-lagem'),'☰-Menü hat keinen Lage-Schalter mehr');
 // Laufstart-Bildschirm: Knopf neben 5 Tage, schaltet META.lage
 const s1=J(`(()=>{META.lage=0;screen='zlsetup';screenArg={slot:0,step:'habs',prof:NOPROF,opts:[],habs:[],z2:true};renderAll();const b=document.querySelector('[data-zslage]'),d4=document.querySelector('[data-zsd4]');const o={has:!!b,txt:b?b.textContent:'',next:!!b&&b.previousElementSibling===d4,tip:b?b.title:''};b.click();o.m1=META.lage;o.txt1=(document.querySelector('[data-zslage]')||{}).textContent;document.querySelector('[data-zslage]').click();o.m2=META.lage;return o})()`);
 T(s1.has&&s1.next&&/Lage am Rand: aus/.test(s1.txt)&&/Autobahn/.test(s1.tip),`Knopf „🧪 Lage am Rand“ direkt neben „🐢 5 Tage“ (${s1.txt})`);
 T(s1.m1===1&&/an/.test(s1.txt1)&&s1.m2===0,'Klick schaltet META.lage an und wieder aus');
 const start=`modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;`;
 // Lauf mit Lage: Umschalten im META wirkt nicht
 const a=J(`(()=>{${base}META.lage=1;LAGE_DATEN.chance=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);${start}const r=runOf(),o={rl:r.lage,l0:!!state.lage};META.lage=0;state.lage=undefined;lageRoll(r);o.l1=!!(state.lage&&LAGE[state.lage.key]);o.prof=(()=>{modal='prof';return profHtml()})().includes('Lage am Rand: an (Test)');o.zoo=zooBoxHtml().includes('Lage am Rand');o.rt=runText(r).includes('Lage am Rand');return o})()`);
 T(a.rl===1&&a.l0,`Laufstart mit Lage an → run.lage=1, Lage gerollt (${JSON.stringify(a)})`);
 T(a.l1,'META.lage später aus → im Lauf wird trotzdem weiter gerollt');
 T(a.prof&&a.zoo&&a.rt,'Profil-Fenster, Zoo-Übersicht und Lauftext nennen die Lage');
 const b=J(`(()=>{${base}META.lage=0;LAGE_DATEN.chance=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);${start}const r=runOf(),o={rl:r.lage,l0:!!state.lage};META.lage=1;let n=0;for(let i=0;i<5;i++){state.lage=undefined;lageRoll(r);if(state.lage)n++}o.n=n;modal='prof';o.prof=profHtml().includes('Lage am Rand');o.zoo=zooBoxHtml().includes('Lage am Rand');o.rt=runText(r).includes('Lage am Rand');return o})()`);
 T(b.rl===0&&!b.l0&&b.n===0,`Laufstart mit Lage aus → run.lage=0, nie eine Lage (${JSON.stringify(b)})`);
 T(!b.prof&&!b.zoo&&!b.rt,'Ohne Lage keine Zeile im Profil, in der Zoo-Übersicht und im Lauftext');
 // Highscore-Schild und Feedback
 T(ev(`sumTags({lage:1})`).includes('🧪 Lage am Rand')&&!ev(`sumTags({})`).includes('Lage'),'Highscore-Schild mit „🧪 Lage am Rand“');
 // alter Spielstand ohne run.lage
 const st=J(`(()=>{${base}META.lage=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);delete runOf().lage;saveMeta();return localStorage.getItem(SAVE_KEY)?1:0})()`);
 const key=ev('SAVE_KEY'),raw=ev(`localStorage.getItem(SAVE_KEY)`);T(st===1&&!JSON.parse(raw).slots[0].run.hasOwnProperty('lage'),'Alter Stand ohne run.lage gespeichert');
 dom.window.close();
 let dom2=neu(6,{[key]:raw});await wait(300);const w2=dom2.window;T(w2.eval(`(()=>{const sl=META.slots[0];return sl.run.lage})()`)===1,'Beim Laden bekommt der alte Lauf run.lage aus META.lage');dom2.window.close();
 // Tutorial
 let dom3=neu(7),w3=dom3.window;await wait(200);const tl=w3.eval(`(()=>{${base}META.lage=1;startGuide();const r=runOf();return r?r.lage:'kein Lauf'})()`);T(tl===0,`Tutorial: run.lage ist 0 (${tl})`);dom3.window.close();
}catch(e){L('EXC',e.stack)}process.exit(0)})();
