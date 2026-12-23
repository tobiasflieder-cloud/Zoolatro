// 0.9906a: kein Streik bei Kasse im Minus (Spezialisten wirken), Kaufsperre/Zinsen/Hinweis bleiben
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
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev('VERSION')==='0.9906a','Version');
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wald','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';`+H);
 T(ev(`typeof strike`)==='undefined'&&ev(`typeof strikeNote`)==='undefined'&&ev("!('strike' in CTX)"),'strike/strikeNote/CTX.strike gelöscht');
 const r=J(`(()=>{const per='pfleger_savanne',L=['spekulant',per];runOf().spec=L.slice();state.spec=L.slice();
   const sv=one(c=>c.cat==='gehege'&&c.hab==='savanne',3);put([[sv[0],A0],[sv[1]||sv[0],NB[0]],[one(c=>c.cat==='essen')[0],NB[1]]]);
   const sc=m=>{state.money=m;syncCtx();const z=scoreZoo(state.buildings);return{tot:z.total,sp:z.mults.filter(x=>x.spec).map(x=>x.spec+':'+(x.ma||x.ms)).join(),parts:state.buildings.map(b=>breakdown(b,state.buildings).parts.map(p=>p.label).filter(l=>SPEC[per]&&l.includes(SPEC[per].name)).length).reduce((a,b)=>a+b,0),act:hasSpec('spekulant')}};
   const plus=sc(50),minus=sc(-50);
   state.money=-50;syncCtx();const i1=dayIncome(100,20,-50),i0=dayIncome(100,20,0);
   /* 0.9917a: Kasse kann nicht mehr ins Minus, debtNote/Zinsen entfallen */const mod=typeof debtNote,mt='',again=null;
   state.money=-50;state.phase='shop';openShop&&0;const cp=canPay(5);
   renderTeam&&renderTeam();const team=document.getElementById('team').innerHTML;
   return{per,plus,minus,int1:i1.interest,int0:i0.interest,spk:i1.spec,mod,mt,again,cp,team:/🪧|class="tm st/.test(team)}})()`);
 T(r.plus.tot===r.minus.tot&&r.plus.sp===r.minus.sp&&/spekulant/.test(r.minus.sp)&&r.minus.act,`Kasse −50: Wertung gleich wie +50 (${r.minus.tot}), Spekulant ×1,3 wirkt (${r.minus.sp}), ${r.per} wirkt (${r.minus.parts} Zeilen)`);
 T(r.minus.parts>0&&r.minus.parts===r.plus.parts,`Spezialist mit per (${r.per}) wirkt auch im Minus`);
 T(r.int1===0&&r.int0===0&&r.spk===-2,`0.9917a: keine Zinsen mehr (${r.int1}), Spekulant −2`);
 T(r.mod==='undefined','0.9917a: kein Fenster „Kasse im Minus“ mehr (debtNote entfällt)');
 
 T(r.cp===false,'Im Minus: Kauf weiterhin gesperrt');
 T(!r.team,'Team-Leiste ohne alte Streik-Anzeige (0.9917a: Lohn-Streik ✊ siehe jsd9917a)');
 const tx=ev(`[TXT.de.spec?JSON.stringify(TXT.de.spec):'',JSON.stringify(HINTS.map(h=>h.x)),document.documentElement.innerHTML].join(' ')`);
 /* 0.9917a: Streik ist als Lohn-Streik zurück (Texte geld.streik_*), Prüfung entfällt */
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
