// 0.9910a: Tutorial-Spotlight, Aufgabe im Jasper-Kasten, Karte groß, B/N farbig, Vorschau-Beschriftungen, Text Ruhe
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
 T(ev('VERSION')==='0.9910a','Version');
 ev(base+`DET=true;META.slots[0]=null;META.active=null;screen='tut';renderAll();startGuide()`);await wait(30);
 ev(`document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(60);
 // bis zum Warzenschweine-Häppchen mit der Karte
 let a=null;for(let i=0;i<12;i++){a=J(`(()=>{const C=document.getElementById('tutCard'),D=document.getElementById('tutDim');return{st:state.tut.ch+':'+state.tut.i+':'+state.tut.k,card:C?C.dataset.k:null,dim:D?D.dataset.lvl:null,n:D?+D.dataset.n:0,cardIn:!!C&&tutDimTargets().els.some(e=>C.contains(e)),txt:document.getElementById('coach').innerHTML}})()`);if(a.card)break;ev(`(document.getElementById('tutMore')||document.getElementById('tutBtn')).click()`);await wait(20)}
 T(a.card==='warzenschweine',`Warzenschweine-Häppchen öffnet die Karte groß (${a.st})`);
 T(a.dim==='stark'&&a.cardIn,`Spotlight stark, Karte liegt im hellen Bereich (${a.dim}, ${a.n} Ziele)`);
 T(/class="tba">B<\/b>/.test(a.txt)&&/class="tbs">N<\/b>/.test(a.txt),'(B) und (N) im Jasper-Text farbig');
 T(ev(`tutBN('Bauen Sie 4 BP, dann +2 N und ×1,4 B und N')`)==='Bauen Sie 4 BP, dann <b class="tbs">+2 N</b> und ×1,4 <b class="tba">B</b> und <b class="tbs">N</b>','Einfärben: „Bauen“ und „BP“ bleiben, Zahlen mit B/N farbig');
 // weiter bis zum Bau-Schritt, Karte antippen → Aufgabe im Jasper-Kasten
 for(let i=0;i<6&&ev(`!!document.getElementById('tutMore')`);i++){ev(`document.getElementById('tutMore').click()`);await wait(20)}
 const b=J(`(()=>{const i=state.hand.indexOf('warzenschweine');selectCard(i);render();const c=document.getElementById('coach');return{st:state.tut.ch+':'+state.tut.i,task:c.classList.contains('task'),small:c.classList.contains('small'),h:c.textContent,det:DET,dim:(document.getElementById('tutDim')||{dataset:{}}).dataset.lvl}})()`);
 T(b.task&&!b.small&&/Ihre Aufgabe/.test(b.h)&&/Warzenschweine-Karte an/.test(b.h),`Aufgabe steht im Jasper-Kasten (${b.h.slice(0,90)})`);
 T(b.det===false,'Bau-Schritt: Details sind zu');
 T(b.dim==='leicht','Bau-Schritt: Spotlight nur leicht (alles bedienbar)');
 const c=J(`(()=>{document.querySelector('#coach [data-cmin]').click();const c=document.getElementById('coach');const o={small:c.classList.contains('small')};c.querySelector('[data-cmin]').click();o.task2=document.getElementById('coach').classList.contains('task');return o})()`);
 T(c.small&&c.task2,'„einklappen“ macht die Leiste, Antippen klappt wieder auf');
 // Standard-Hinweis nennt das Antippen der Karte
 T(/Tippen Sie unten die Korallenriff-Karte an/.test(ev(`TUT.z1fr.steps[3].h`)),'Bau-Hinweis nennt das Antippen der Karte');
 T(/von 3 N auf 5 N/.test(ev(`TUT.z1fr.steps[4].pv[0].t`)),'Zebras-Text mit Werten aus dem Spiel');
 dom.window.close();
 // Vorschau-Beschriftungen und Ruhe-Text
 let dom2=neu(6),w2=dom2.window,ev2=x=>w2.eval(x),J2=x=>JSON.parse(ev2(`JSON.stringify(${x})`));await wait(200);
 ev2(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';state.bp=9;`+H);
 const v=J2(`(()=>{put([['zebras',NB[0]]]);state.hand=['bratwurst','popcorn'];selectCard(0);state.preview=previewAt({q:A0[0],r:A0[1]});render();const I=document.getElementById('info').innerHTML;const o={pv:I,hb:!!document.querySelector('#info .bmhb')};
   selectCard(1);state.preview=previewAt({q:A0[0],r:A0[1]});render();o.pv2=document.getElementById('info').innerHTML;
   state.selected=null;state.preview=null;state.hand=['flamingos'];selectCard(0);state.preview=previewAt({q:NB[3][0],r:NB[3][1]});render();o.gh=document.getElementById('info').innerHTML;return o})()`);
 T(/Dieses Gebäude/.test(v.pv)&&/Ganzer Zoo/.test(v.pv)&&!/<i>Karte<\/i>|<i>Zoo<\/i>/.test(v.pv+v.gh),'Vorschau: „Dieses Gebäude“ und „Ganzer Zoo“ statt „Karte“/„Zoo“');
 T(/Dieses Gehege/.test(v.gh),'Vorschau Gehege: „Dieses Gehege“');
 T(v.hb,'Bratwurstbude: Lebensraum-Abzeichen 🌾 im Info-Feld');
 const tt=ev2(`JSON.stringify(TXT.de)`);T(tt.includes('je 🤫 ruhiges Gebäude daneben (bis')&&tt.includes('×1,4 B und N je ruhiges Gebäude daneben.'),'Text scheu: „ruhiges Gebäude daneben“');
 T(/0 0 0 3px var\(--mkc,#ffd166\),0 10px 26px #000a;max-height:40vh/.test(ev2(`[...document.querySelectorAll('style')].map(s=>s.textContent).join('')`)),'Info-Feld am Handy höchstens 40 % hoch');
}catch(e){L('EXC',e.stack)}process.exit(0)})();
