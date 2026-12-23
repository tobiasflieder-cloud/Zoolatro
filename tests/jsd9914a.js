// 0.9914a: Kampagne Zoo 1 neu (nur Gehege bis Sommer, Gastro ab Herbst, Naturschutz ab Winter, Ziel nur im Winter, Herde/Fluss an, Große Herde),
// Jasper-Schliff (Name ohne Emoji, Tipps erst beim Bau, Baupunkte-Häppchen, ↻), Sterne erst am Zoo-Ende mit Sterne-Bildschirm, Auszählung als Kettenreaktion
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=seed=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=0;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const clk=s=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 0;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`;
const help=`window.PID=500;window.adj=(cs,b)=>cs.some(([q,r])=>DIRS.some(([a,c])=>b.cells.some(([x,y])=>x===q+a&&y===r+c)));
 window.P=(key,ok)=>{for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)&&(!ok||ok(cs))){const b={id:++window.PID,key,cells:cs,lvl:1};state.buildings.push(b);return b}}return null};
 window.freeA=cs=>!state.buildings.some(b=>adj(cs,b));`;
(async()=>{try{
 // --- A: Texte ---
 T(!/🧑‍💼 Jasper/.test(html),'Jasper-Name nirgends mit 🧑‍💼 (Kampagne, Tutorial)');
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev(`ktx('jasper')`)==='Jasper'&&ev(`KAMP_DATEN.sprecher.prunk.name`)==='Konstantin von Prunk','Jasper/Prunk-Name ohne Emoji');
 T(/↻/.test(ev(`KAMP_DATEN.gefuehrt.drehen`))&&!/🔄/.test(ev(`JSON.stringify(KAMP_DATEN.gefuehrt)`)),'Drehen mit ↻ (nicht 🔄)');
 T(/lila/.test(ev(`KAMP_DATEN.tipps.find(t=>t.id==='natur').t`))&&/gelben/.test(ev(`KAMP_DATEN.tipps.find(t=>t.id==='gastro').t`)),'Tipp-Texte mit Farbe');
 // --- Zoo 1 starten ---
 ev(base+help+`state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
 ev(clk('[data-kstart="flussufer"]'));await wait(30);
 const deck=J(`[...state.hand,...state.deck,...state.discard]`);
 T(ev(`[...state.hand,...state.deck,...state.discard].every(k=>CARDS[k].cat==='gehege')`)&&deck.length===15,'Startdeck nur Gehege ('+deck.length+')');
 T(ev(`[...state.hand,...state.deck,...state.discard].filter(k=>CARDS[k].hab==='savanne').length`)>=7,'mindestens 7 Savannen-Gehege (Große Herde)');
 T(/Gastro und Naturschutz lernen Sie später kennen/.test(ev(`KAMP_DATEN.zoos.flussufer.szenen.start.map(x=>typeof x==='string'?x:x.t).join(' ')`))&&!/Bis zum Winter soll/.test(ev(`KAMP_DATEN.zoos.flussufer.szenen.start.map(x=>typeof x==='string'?x:x.t).join(' ')`)),'Startszene: nur Gehege');
 for(let i=0;i<8&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(4)}
 // Kartenwahl je Jahreszeit
 const cats=s=>J(`(()=>{state.season=${s};syncCtx();return[...new Set(Object.keys(CARDS).filter(k=>weightOf(k)>0).map(k=>CARDS[k].cat))].sort()})()`);
 const c0=cats(0),c1=cats(1),c2=cats(2),c3=cats(3);
 T(c0.join()==='gehege'&&c1.join()==='gehege','Frühling/Sommer: nur Gehege in der Kartenwahl ('+c0+'|'+c1+')');
 T(c2.includes('essen')&&!c2.includes('schutz')&&c3.includes('schutz')&&c3.includes('essen'),'Herbst + Gastro, Winter + Naturschutz ('+c2+'|'+c3+')');
 T(J(`(()=>{state.season=0;syncCtx();return makeOffer(3)})()`).every(k=>ev(`CARDS['${'${k}'}']`)!==undefined||true),'makeOffer läuft');
 T(ev(`(()=>{state.season=0;syncCtx();let ok=true;for(let i=0;i<20;i++)if(makeOffer(3).some(k=>CARDS[k].cat!=='gehege'))ok=false;return ok})()`),'makeOffer im Frühling nur Gehege');
 // Regeln
 ev(`state.season=0;syncCtx()`);
 T(ev(`TUTNOW&&habRulesOn()&&MERKAUS`),'Zoo 1: einfach + Lebensraum-Regeln an, Merkmale aus');
 // --- Ziele ---
 T(ev(`!!seOf(0).frei&&!!seOf(1).frei&&!!seOf(2).frei&&!seOf(3).frei&&seOf(3).target>0`),'Ziel nur im Winter');
 ev(`state.phase='play';state.kamp.q=[];state.kamp.g=2;state.kamp.bp=0;state.season=0;state.day=0;state.seasonScore=0;render()`);
 T(ev(`d=document.querySelector('.gbar');d.classList.contains('nogoal')`)||ev(`document.querySelector('.gbar').classList.contains('nogoal')`),'Balken ohne „/ Ziel“');
 ev(`state.day=1;state.builtToday=0;endDay()`);T(ev(`state.phase`)!=='seasonWon'&&ev(`state.phase`)!=='lost','ohne Ziel: Jahreszeit endet nicht vorzeitig');
 ev(`state.phase='play';state.day=DAYS-1;state.seasonScore=0;state.builtToday=0;endDay()`);
 T(ev(`state.phase`)==='seasonWon'&&!ev(`state.fruehMiss`)&&!ev(`state.fruehRest`),'ohne Ziel: nach dem letzten Tag geschafft, kein Verfehlen/Fehlbetrag');
 T(/Frühling vorbei/.test(d.getElementById('modalRoot').textContent)&&/noch kein Saisonziel/.test(d.getElementById('modalRoot').textContent),'Fenster: „Frühling vorbei“, nächste Jahreszeit ohne Ziel');
 // --- Tipps ---
 ev(`state.phase='play';state.kamp.q=[];state.kamp.tip=null;state.kamp.tipTag=null;META.kamp.tips={};for(const id of Object.keys(TIPP_WIRKUNG))if(!['gastro','natur','fluss','fluss_klump','herde'].includes(id))META.kamp.tips[id]=1;state.buildings=[];state.hand=['bratwurst','gruen','zebras'];render()`);
 T(ev(`state.kamp.tip`)==null,'Gastro/Naturschutz auf der Hand: noch kein Tipp');
 ev(`P('bratwurst');render()`);T(ev(`state.kamp.tip`)==='gastro'&&/gelben/.test(d.getElementById('coach').textContent),'💡 Gastro-Tipp nach dem ersten Bau (gelb)');
 ev(`state.kamp.tip=null;state.kamp.tipTag=null;P('gruen',freeA);render()`);T(ev(`state.kamp.tip`)==='natur'&&/lila/.test(d.getElementById('coach').textContent),'💡 Naturschutz-Tipp nach dem ersten Bau (lila)');
 // Fluss-Kette und verklumpter Fluss
 ev(`state.kamp.tip=null;state.kamp.tipTag=null;state.buildings=[];const a=P('flamingos');P('flamingos',cs=>adj(cs,a));render()`);
 T(J(`kampFluss(state.buildings)`).some(f=>f>1)&&ev(`state.kamp.tip`)==='fluss','💡 Fluss-Kette ×1,5 ('+J(`kampFluss(state.buildings)`)+')');
 ev(`state.kamp.tip=null;state.kamp.tipTag=null;state.buildings=[];(()=>{const C=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&!TERR.get(hk(q+a,r+c))&&TERR.get(hk(q,r))!=='block'));state.buildings.push({id:++PID,key:'korallenriff',cells:[C],lvl:1});for(let i=0;i<4;i++)state.buildings.push({id:++PID,key:'schildkroeten',cells:[[C[0]+DIRS[i][0],C[1]+DIRS[i][1]]],lvl:1})})();render()`);
 T(J(`kampFluss(state.buildings)`).some(f=>f<1)&&ev(`state.kamp.tip`)==='fluss_klump','💡 Fluss verklumpt ×0,5');
 ev(`state.kamp.tip=null;state.kamp.tipTag=null;state.buildings=[];let p=P('warzenschweine');for(let i=0;i<2;i++)p=P('warzenschweine',cs=>adj(cs,p));render()`);
 T(ev(`state.kamp.tip`)==='herde','💡 Herde ab 3');
 // --- Sterne ---
 ev(`state.kamp.tip=null;state.buildings=[];let p=P('zebras');for(let i=0;i<3;i++)p=P('warzenschweine',cs=>adj(cs,p));state.season=3;state.day=1;state.phase='play';render()`);
 T(/🌾 4\/5/.test(ev(`kampStarsNow()[2].p`))&&!ev(`kampStarsNow()[2].ok`),'Große Herde 4/5');
 ev(`(()=>{const L=state.buildings[state.buildings.length-1];P('giraffen',cs=>adj(cs,L))})();render()`);
 T(ev(`kampStarsNow()[2].ok`)&&!ev(`state.kamp.st[2]`)&&!ev(`(META.kamp.best.flussufer||[])[2]`),'Große Herde 5/5 erfüllt, mitten im Zoo kein Stern');
 T(/☆☆☆/.test(d.querySelector('#evs .kstb').textContent),'Sterne-Leiste mitten im Zoo ohne ★');
 // verloren = keine Sterne
 ev(`state.kamp.q=[];state.phase='lost';render()`);
 T(J(`state.kamp.st`).join()==='0,0,0'&&ev(`state.kamp.q[0].a`)==='verloren'&&!ev(`(META.kamp.best.flussufer||[0,0,0]).some(x=>x)`),'verloren: keine Sterne');
 // geschafft = Sterne am End-Brett, Sterne-Bildschirm einmal vor der Ende-Szene
 ev(`state.kamp.q=[];state.kamp.endQ=0;state.phase='win';render()`);
 T(J(`state.kamp.st`).join()==='1,0,1'&&J(`META.kamp.best.flussufer`).join()==='1,0,1'&&J(`state.kamp.neu`).join()==='0,2','geschafft: ★ + Große Herde am Ende (Treffpunkt fehlt)');
 T(J(`state.kamp.q.map(x=>x.a)`).join()==='sterne,ende','Sterne-Bildschirm vor der Ende-Szene');
 const mr=d.getElementById('modalRoot');
 T(/Sterne im Flussufer/.test(mr.textContent)&&mr.querySelectorAll('.kstr').length===3&&mr.querySelectorAll('.kstr.on').length===2&&mr.querySelectorAll('.kstr.neu').length===2&&/Zwei Sterne/.test(mr.textContent),'Sterne-Bildschirm: Jasper-Satz, 3 Sterne, 2 neu');
 let sn=0;for(let i=0;i<12&&ev(`state.kamp.q.length`);i++){if(ev(`state.kamp.q[0].a`)==='sterne')sn++;ev(clk('[data-kq="1"]'));await wait(3)}
 T(sn===1,'Sterne-Bildschirm genau einmal');
 // Wiederholung: kein neuer Stern
 ev(`state.kamp.b0=[1,0,1];state.kamp.q=[];state.kamp.endQ=0;state.kamp.st=[0,0,0];render()`);
 T(J(`state.kamp.neu`).length===0&&/Ihr bester Stand bleibt/.test(d.getElementById('modalRoot').textContent),'Wiederholung ohne neuen Stern: Hinweis');
 // --- Szenen Herbst/Winter ---
 ev(`state.kamp.q=[];state.kamp.endQ=1;state.kamp.sz={};state.phase='play';state.season=2;state.day=0;render()`);
 T(ev(`state.kamp.q.length&&state.kamp.q[0].a`)==='jz'&&/Gastro-Karten/.test(d.getElementById('modalRoot').textContent),'Szene zum Herbstbeginn');
 ev(`state.kamp.q=[];state.season=3;render()`);T(ev(`state.kamp.q[0].s`)==='winter'&&/Saisonziel/.test(ev(`KAMP_DATEN.zoos.flussufer.szenen.winter.join(' ')`))&&/Naturschutz/.test(ev(`KAMP_DATEN.zoos.flussufer.szenen.winter.join(' ')`)),'Szene zum Winterbeginn: Saisonziel + Naturschutz');
 // --- Kettenreaktion ---
 let dom2=neu(9),w2=dom2.window,d2=w2.document,e2=x=>w2.eval(x),J2=x=>JSON.parse(e2(`JSON.stringify(${x})`));await wait(200);
 e2(base+help+`enterCamp(0,true,'grund','z2',['wasser','savanne','wald','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';
  state.buildings=[];let p=P('zebras');for(let i=0;i<3;i++)p=P('warzenschweine',cs=>adj(cs,p));const f=P('flamingos',freeA);P('flamingos',cs=>adj(cs,f));P('bratwurst',cs=>adj(cs,p));P('gruen',cs=>adj(cs,f));P('nasenbaer',freeA);syncCtx();render()`);
 const chk=J2(`(()=>{const bs=state.buildings,r=scoreZoo(bs),byId=Object.fromEntries(bs.map(b=>[b.id,b]));return r.steps.map(st=>{const ch=chainSteps(byId[st.id],bs,st);return{k:byId[st.id].key,ch:!!ch,n:ch?ch.length:0,ok:!ch||(ch.reduce((n,x)=>n+x.a,0)===st.a&&ch.reduce((n,x)=>n+x.s,0)===st.s),f:ch?ch.filter(x=>x.k==='f').length:0}})})()`);
 T(chk.some(x=>x.ch)&&chk.every(x=>x.ok),'Kettenreaktion: Summe der Schritte = Endwert je Gebäude ('+chk.filter(x=>x.ch).map(x=>x.k+':'+x.n).join(',')+')');
 T(chk.some(x=>!x.ch),'ohne ×-Faktor: alter Weg ('+chk.filter(x=>!x.ch).map(x=>x.k).join(',')+')');
 T(chk.every(x=>x.n<=6)&&chk.filter(x=>x.ch).every(x=>x.f>=1),'höchstens 6 Schritte, mindestens ein Faktor-Schritt');
 // konstruiert: viele Faktoren → zusammengefasst
 T(e2(`(()=>{const b=state.buildings[0],bs=state.buildings,ST={a:evalB(b,bs,mkIndex(bs)).a,s:0};const o=breakdown;window.breakdown=()=>({a0:1,s0:1,a:0,s:0,parts:Array.from({length:9},(_,i)=>({label:'F'+i+' ×2',a:1,s:1,fa:2,fs:2}))});const x=chainSteps(b,bs,{a:10,s:10});window.breakdown=o;return x.length===6&&x.reduce((n,y)=>n+y.a,0)===10&&/weitere/.test(x[5].l)})()`),'mehr als 6 Schritte: Rest als ein Schild, Summe stimmt');
 const R=J2(`(()=>{const r=scoreZoo(state.buildings);return{A:r.A,S:r.S}})()`);
 e2(`state.phase='play';window._t0=Date.now();window._ch=0;window._mo=new MutationObserver(()=>{if(document.querySelector('#fxh .chval'))window._ch=1});window._mo.observe(document.getElementById('fxh'),{childList:true});window._done=0;startScoring().then(()=>{window._done=Date.now()-window._t0})`);
 for(let i=0;i<300&&!e2(`window._done`);i++)await wait(50);
 T(e2(`window._ch`)===1,'Ketten-Zahl erscheint am Gebäude');
 const dur=e2(`window._done`);T(dur>0&&dur<9000,'Auszählung mit Ketten in '+dur+' ms');
 T(e2(`state.phase`)!=='scoring'&&e2(`state.yday.A`)===R.A&&e2(`state.yday.S`)===R.S,'Ergebnis wie vorher (A/S gleich)');
 // fast: Antippen überspringt
 e2(`state.phase='play';state.day=Math.max(0,state.day-1);window._done=0;window._t0=Date.now();startScoring().then(()=>{window._done=Date.now()-window._t0});setTimeout(()=>document.body.dispatchEvent(new MouseEvent('click',{bubbles:true})),30)`);
 for(let i=0;i<300&&!e2(`window._done`);i++)await wait(20);
 T(e2(`window._done`)>0&&e2(`window._done`)<dur*0.6,'Antippen überspringt ('+e2(`window._done`)+' ms)');
 // fxOff: keine Ketten
 e2(`META.fxOff=1;state.phase='play';window._ch=0;window._done=0;startScoring().then(()=>{window._done=1})`);
 for(let i=0;i<300&&!e2(`window._done`);i++)await wait(50);
 T(e2(`window._ch`)===0,'Effekte aus: keine Kette');
 L('fertig');
}catch(e){L('FAIL Ausnahme',e.stack.split('\n').slice(0,4).join(' | '))}process.exit(0)})();
