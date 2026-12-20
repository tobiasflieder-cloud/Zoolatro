// 0.9911a: Aufgabe beim letzten Häppchen, Spotlight bei Fenstern, {x:ende}, keine Hinweise im Tutorial, Zoo-Übersicht-Knopf, Mappen 2/3, Lage im Verlauf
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
 T(ev('VERSION')==='0.9911a','Version');
 ev(base+`DET=false;META.slots[0]=null;META.active=null;screen='tut';renderAll();startGuide()`);await wait(30);
 ev(`document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(60);
 // bis zum ersten Bau-Schritt (Warzenschweine) und dort bis zum letzten Häppchen, ohne Karte anzutippen
 for(let i=0;i<14&&ev(`tutStep0().only!=='warzenschweine'`);i++){ev(`(document.getElementById('tutMore')||document.getElementById('tutBtn')).click()`);await wait(20)}
 const h0=J(`(()=>{const c=document.getElementById('coach');return{st:state.tut.ch+':'+state.tut.i,more:!!document.getElementById('tutMore'),task:!!c.querySelector('.ctask')}})()`);
 T(h0.more&&!h0.task,`Erstes Häppchen: noch keine Aufgabe (${h0.st})`);
 for(let i=0;i<8&&ev(`!!document.getElementById('tutMore')`);i++){ev(`document.getElementById('tutMore').click()`);await wait(20)}
 const h1=J(`(()=>{const c=document.getElementById('coach');return{sel:state.selected,t:(c.querySelector('.ctask')||{}).textContent||''}})()`);
 T(h1.sel==null&&/Ihre Aufgabe/.test(h1.t)&&/Warzenschweine-Karte an/.test(h1.t),`Letztes Häppchen: Aufgabe schon vor dem Antippen (${h1.t.slice(0,80)})`);
 // {x:ende}
 const e=J(`(()=>{const s0={p:state.phase,d:state.day};const o={};state.phase='play';o.play=tutEnde('Tippen Sie auf {x:ende}.');state.phase='review';state.day=DAYS-1;o.last=tutEnde('Tippen Sie auf {x:ende}.');state.day=0;state.seasonScore=0;o.mid=tutEnde('Tippen Sie auf {x:ende}.');o.rv=tutEnde(TUT_DATEN.texte.tag_ende);state.phase=s0.p;state.day=s0.d;o.json=JSON.stringify(TUT_DATEN).includes('auf 💤');return o})()`);
 T(e.play==='Tippen Sie auf 💤.'&&e.last==='Tippen Sie auf 🏁.'&&e.mid==='Tippen Sie auf ▶.',`{x:ende} = 💤 / 🏁 am letzten Tag / ▶ (${e.play} ${e.last} ${e.mid})`);
 T(/▶ für den nächsten Tag/.test(e.rv)&&!/beenden/.test(e.rv),`Tag-Ende-Text nach dem Beenden: ${e.rv}`);
 T(!e.json,'Kein festes „auf 💤“ mehr in tutorial.json');
 // keine Erstmal-Hinweise im Tutorial
 T(ev(`hintOk({run:{tut:1}},'show')===false&&hintOk({run:{tut:1,zoo:2}},'wish')===false&&hintOk({run:{}},'show')===true`),'Erstmal-Hinweise: im ganzen Tutorial aus, sonst an');
 // Spotlight bei offenem Fenster: nur Jasper im Fenster, kein Loch für den Kasten unten
 const s=J(`(()=>{const R=document.getElementById('modalRoot');R.innerHTML='<div class="overlay"><div class="modal"><div class="ghint" id="gX">Jasper</div><button class="tutglow" id="gY">x</button></div></div>';const T0=tutDimTargets();const o={ov:!!(T0&&T0.ov),ids:T0?T0.els.map(e=>e.id):[],coach:T0?T0.els.includes(document.getElementById('coach')):true};R.innerHTML='';return o})()`);
 T(s.ov&&!s.coach&&s.ids.join()==='gX,gY',`Fenster offen: Löcher nur für Jasper und Leucht-Ziele darin (${s.ids})`);
 dom.window.close();
 // normaler Lauf: Zoo-Übersicht, Mappen, Lage im Verlauf
 let dom2=neu(7),w2=dom2.window,ev2=x=>w2.eval(x),J2=x=>JSON.parse(ev2(`JSON.stringify(${x})`));await wait(200);
 ev2(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);`);await wait(20);
 const z=J2(`(()=>{const o={m:modal,auto:ZOOAUTO};render();o.b1=(document.getElementById('mClose')||{}).textContent;modal=null;render();document.querySelector('#evs [data-ev="zoo"],#evs [data-ev="zl"]').click();o.m2=modal;o.b2=(document.getElementById('mClose')||{}).textContent;modal=null;return o})()`);
 T(z.m==='zoo'&&z.b1==="Los geht's",`Zoo-Start: Übersicht mit „Los geht's“ (${z.m}, ${z.b1})`);
 T(z.m2==='zoo'&&z.b2==='Zurück zum Zoo',`Später geöffnet: „Zurück zum Zoo“ (${z.b2})`);
 const m=J2(`(()=>{const r=runOf();state.phase='shop';state.money=999;state.season=1;state.ruleIntro=0;state.wishIntro=0;const o={};const buyK=k=>{const it=fixedItems().find(i=>i.kind===k);if(!it)return -1;state.shop=state.shop||{items:[]};buy(it);const n=state.mappe?state.mappe.opts.length:-2;state.mappe=null;state.shopSub=null;return n};
   r.ausbau=[];o.m=buyK('mappe');o.p=buyK('profi');r.reward={step:'x'};crewardStep('spec');o.g=r.reward.opts.length;
   r.ausbau=['mappe'];o.m3=buyK('mappe');o.p3=buyK('profi');crewardStep('spec');o.g3=r.reward.opts.length;r.reward=null;r.ausbau=[];
   o.ab=AUSBAU.mappe.text;return o})()`);
 T(m.m===2&&m.g===2&&(m.p===2||m.p===-1),`Mappen ohne Ausbau: 2 Bewerber (Shop ${m.m}, Profi ${m.p}, gratis ${m.g})`);
 T(m.m3===3&&m.g3===3&&(m.p3===3||m.p3===-1),`Mappen mit Personalbüro: 3 Bewerber (Shop ${m.m3}, Profi ${m.p3}, gratis ${m.g3})`);
 T(/3 statt 2/.test(m.ab),'Ausbau-Text „3 statt 2“');
 const l=J2(`(()=>{const r=runOf();state.phase='play';r.log=[];r.zlog=[];const zl=()=>{r.zlog=[];logZoo(true);return r.zlog[0]};
   r.lage=1;state.lage={key:'autobahn'};logSeason(true);r.zlog=[zl()];const o={a:runText(r).split('\\n').find(x=>x.startsWith('== Zoo 1'))};o.log=r.log[0].lg;o.rp=((r.replay||[])[0]||[])[state.season];o.rp=o.rp&&o.rp.lg;
   state.lage=null;r.log=[];logSeason(true);r.zlog=[zl()];o.b=runText(r).split('\\n').find(x=>x.startsWith('== Zoo 1'));
   r.lage=0;r.log=[];logSeason(true);r.zlog=[zl()];o.c=runText(r).split('\\n').find(x=>x.startsWith('== Zoo 1'));o.clg=r.log[0].lg===undefined;o.L=LAGE.autobahn.icon+' '+LAGE.autobahn.name;return o})()`);
 T(l.log==='autobahn'&&l.a.endsWith('· Lage '+l.L),`Verlauf mit Lage: ${l.a}`);
 T(l.rp===l.L,`Rückblick mit Lage: ${l.rp}`);
 T(l.b.endsWith('· Lage –'),`Verlauf ohne Lage: ${l.b}`);
 T(!/Lage/.test(l.c)&&l.clg,`Ohne Schalter keine Angabe: ${l.c}`);
 dom2.window.close();
}catch(e){L('FAIL Ausnahme',e&&e.stack||e)}process.exit(0)})();
