// 0.9917a: Geldsystem neu (Grundeinkommen, kein Minus, Natur-Bau 1 Taler, Gastro-Deckel, Löhne/Streik/Nachzahlen, Tierwünsche),
// Vorschau als Spielkarte (Desktop), Ansicht desk, Aufgaben-❗, Kampagne-Schliff (Spezialisten-Pools, Regenwald + Wasser, Nasenbär, Hauptmenü)
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=seed=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',...a);
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=1;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
(async()=>{try{
 const dom=neu(7),w=dom.window,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;META.fxOff=1;state.wish=null;render()`);await wait(20);
 const endDay=async()=>{ev(`state.phase='play';modal=null`);await ev(`startScoring()`);await wait(30);ev(`modal=null`)};
 // --- A1 Grundeinkommen ---
 T(ev(`GELD.grund`)===6&&ev(`dayIncome(500,300,0).grund`)===6&&ev(`dayIncome(0,0,0).grund`)===6,'Grundeinkommen 6 je Tag, unabhängig von B und N');
 T(ev(`typeof entryOf`)==='undefined'&&ev(`typeof careOf`)==='undefined','Eintritt/Pflege entfallen');
 ev(`state.buildings=[];state.money=10`);await endDay();T(ev(`state.money`)===16,`leerer Zoo: 10 + 6 = ${ev('state.money')}`);
 // --- A2 kein Minus ---
 T(ev(`(state.money=3,!canPay(5))`)&&ev(`canPay(3)`),'kein Minus: Kauf nur mit genug Geld');
 T(ev(`typeof debtNote`)==='undefined'&&!/Kasse im Minus/.test(ev(`document.querySelector('.app').textContent+document.getElementById('modalRoot').textContent`)),'debtNote/„Kasse im Minus“ entfallen');
 // --- A3 Natur-Bau kostet 1 Taler + Undo ---
 const nat=J(`(()=>{state.phase='play';state.infoProg=null;state.info=null;state.buildings=[];state.undo=[];const KS=Object.keys(CARDS).filter(k=>CARDS[k].cat==='schutz'&&!CARDS[k].gone&&!CARDS[k].ms&&!CARDS[k].sig&&!CARDS[k].kamp&&costOf(k)<=3&&!k.includes('~')&&!k.includes('#')&&!k.includes('^')&&!CARDS[k].rq);
   for(const k of KS){state.bp=9;state.hand=[k,k,'zebras','zebras','zebras'];state.selected=0;state.rot=0;for(const[q,r]of BOARD){state.preview={q,r};const h=hypo();if(h&&h.ok){state.money=0;const h0=hypo();const lock=document.getElementById('btnBuild');render();const dis=lock.disabled;state.money=5;render();const m0=state.money;build();const m1=state.money;undo();const m2=state.money;return{k,tl:h.tl,no:h0.noTal,dis,m0,m1,m2,txt:geldWarn(h0)}}}}return{k:KS.join()}})()`);
 T(nat.tl===1&&nat.no&&nat.dis&&/Kein Taler/.test(nat.txt||''),`Natur ohne Taler gesperrt (${nat.k}, ${nat.txt})`);
 T(nat.m0-nat.m1===1&&nat.m2===nat.m0,`Natur-Bau kostet 1 Taler, Undo erstattet (${nat.m0}→${nat.m1}→${nat.m2})`);
 // --- A4 Gastro-Deckel ---
 const gas=J(`(()=>{const ks=Object.keys(CARDS).filter(k=>CARDS[k].cat==='essen'&&!CARDS[k].gone&&!k.includes('~')&&!k.includes('#')&&!k.includes('^'));const bs=[];let i=0;for(const[q,r]of BOARD){if(bs.length>=5)break;if(i++%3)continue;bs.push({id:900+bs.length,key:ks[bs.length%ks.length],cells:[[q,r]],lvl:1})}state.buildings=bs.slice(0,1);const one=dayIncome(0,0,0).gas;state.buildings=bs;const g=gastroOf(bs),inc=dayIncome(0,0,0);return{one,raw:g.raw,v:inc.gas}})()`);
 T(gas.one>=1&&gas.raw>=5&&gas.v===3,`Gastro: +1 je Gebäude (+tal), Deckel 3 (eins ${gas.one}, roh ${gas.raw}, gezahlt ${gas.v})`);
 // --- A5/A6 Löhne, Reihenfolge, Streik der zuletzt Eingestellten, Nachzahlen ---
 ev(`state.buildings=[];runOf().spec=[];state.spec=[];state.lohnOff={};['kassenwart','gastro','pfleger_wasser','spekulant'].forEach(id=>hireSpec(id));syncCtx()`);
 T(ev(`lohnOf('kassenwart')`)===0&&ev(`lohnOf('gastro')`)===1&&ev(`lohnOf('spekulant')`)===2,'Lohn: Kassenwart 0, normal 1, legendär 2');
 ev(`state.money=0`);const inc0=J(`dayIncome(0,0,0)`);await endDay();
 const lw=J(`({m:state.money,off:state.lohnOff,act:teamAct(),li:state.lastIncome})`);
 T(inc0.total===5&&lw.li.lohn===4&&lw.m===1&&!Object.keys(lw.off).length,`Einnahmen 6+1−2 = 5, Löhne 4 bezahlt, Kasse ${lw.m}`);
 ev(`state.money=0;hireSpec('artenpatin')||hireSpec('rudel');syncCtx()`);const last=ev(`state.spec[state.spec.length-1]`);
 await endDay();const st=J(`({m:state.money,off:state.lohnOff,act:teamAct(),spec:state.spec})`);
 T(Object.keys(st.off).length===1&&st.off[last]&&!st.act.includes(last),`zuletzt Eingestellter (${last}) unbezahlt → streikt, wirkt nicht (${JSON.stringify(st.off)})`);
 T(ev(`state.spec.slice(0,4).every(id=>!onStrike(id))`),'die zuerst Eingestellten wurden bezahlt (Reihenfolge Wertung → Einnahmen → Löhne)');
 ev(`render()`);T(ev(`!!document.querySelector('#team .tm.strk .strkb')&&!!document.querySelector('#team [data-paybk]')`),'✊ am Team-Platz + Nachzahlen-Knopf');
 ev(`state.money=10;render()`);ev(`document.querySelector('#team [data-paybk]').click()`);
 T(!ev(`onStrike('${last}')`)&&ev(`teamAct().includes('${last}')`)&&ev(`CTX.spec.includes('${last}')||'${last}'==='doppel'`)&&ev(`state.money`)===10-st.off[last],'Nachzahlen: arbeitet sofort wieder (auch in der Wertung)');
 T(ev(`(state.money=0,!payBack('x'))`),'Nachzahlen ohne offenen Lohn tut nichts');
 // Lohn-Anzeigen
 ev(`state.phase='play';render()`);T(/Heute Abend/.test(ev(`document.getElementById('tonight').textContent`))&&/−/.test(ev(`document.getElementById('tonight').textContent`)),`Geldbeutel „Heute Abend: +x · −y“ (${ev("document.getElementById('tonight').textContent")})`);
 T(/Lohn 1 🪙\/Tag/.test(ev(`specCard('gastro','')`))&&/ohne Lohn/.test(ev(`specCard('kassenwart','')`)),'Lohn in Mappe/Stellenmarkt-Karten');
 T(ev(`mappePrice()`)===25&&ev(`(state.mappeN=3,mappePrice())`)===25&&ev(`profiPrice()`)===45,'Mappe 25 / Profi-Mappe 45 fest');
 ev(`state.phase='shop';state.shop=state.shop||{items:[],rerolls:0};modal='shop';META.shopT='run';render()`);T(/Ihr Team kostet täglich \d+ 🪙/.test(ev(`document.getElementById('modalRoot').textContent`)),'Shop-Zeile „Ihr Team kostet täglich n 🪙“');ev(`modal=null;state.phase='play'`);
 // --- A8 früh geschafft 4 je Tag ---
 T(ev(`EARLY_BONUS`)===4,'früh geschafft: 4 Taler je übrigem Tag');
 // --- A9 Tierwünsche ---
 const tw=J(`(()=>{runOf().spec=[];state.spec=[];state.lohnOff={};syncCtx();state.buildings=[];let id=1;const put=(k,q,r)=>state.buildings.push({id:id++,key:k,cells:[[q,r]],lvl:1});const C=BOARD.slice();const mid=C[Math.floor(C.length/2)];put('flamingos',mid[0],mid[1]);
   state.hand=['zebras','zebras','zebras','zebras','zebras'];state.deck=['nilpferde','zebras'];state.discard=[];state.season=1;let n=0,got=0;for(let i=0;i<200;i++){state.day=0;state.twS=-1;twRoll();if(state.tw){got++;}n++}
   state.day=1;const s0=state.tw&&JSON.stringify(state.tw);twRoll();const same=JSON.stringify(state.tw)===s0;
   state.season=0;state.day=0;state.twS=-1;let spring=0;for(let i=0;i<50;i++){state.twS=-1;twRoll();if(state.tw)spring++}
   return{n,got,same,spring}})()`);
 T(tw.got>60&&tw.got<140,`Tierwunsch mit Chance ≈ 50 % je Jahreszeit (${tw.got}/${tw.n})`);
 T(tw.same,'höchstens 1 Tierwunsch je Jahreszeit (am 2. Tag kein neuer)');
 T(tw.spring===0,'kein Tierwunsch im Frühling');
 const tp=J(`(()=>{state.season=1;state.phase='play';const b=state.buildings[0];state.tw={id:b.id,art:'hab',p:'savanne',n:0,k:0,rw:5,s:1,done:0};const m0=state.money;render();const before=state.money;
   const nb=DIRS.map(([a,c])=>[b.cells[0][0]+a,b.cells[0][1]+c]).find(([q,r])=>BOARD.some(x=>x[0]===q&&x[1]===r));state.buildings.push({id:77,key:'zebras',cells:[nb],lvl:1});render();const after=state.money;render();return{m0,before,after,done:state.tw.done,again:state.money,line:taskList().some(t=>t.id.startsWith('tw:')),bub:/twb/.test(zlMarks())}})()`);
 T(tp.before===tp.m0&&tp.after===tp.m0+5&&tp.done&&tp.again===tp.after,`Tierwunsch erfüllt → +5 Taler sofort, nur einmal (${tp.m0}→${tp.after})`);
 T(tp.line,'Tierwunsch als Zeile in der Aufgaben-Liste');
 ev(`state.tw.done=0`);T(/twb/.test(ev(`zlMarks()`)),'Sprechblase über dem Gehege');
 T(ev(`(()=>{const r=runOf(),t=r.tut;r.tut=1;r.zoo=0;const o=twOn();r.tut=t;return!o})()`),'Tutorial (Zoo 1): keine Tierwünsche');

 // ===== B/C: Desktop desk + Spielkarte =====
 {const dom=neu(7),w=dom.window,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
  ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;META.fxOff=1;state.wish=null;render()`);await wait(20);
  w.matchMedia=q=>({matches:/min-width/.test(q),addEventListener(){},addListener(){}});ev(`state.infoProg=null;applyView()`);T(ev(`deskOn()`)&&ev(`document.body.classList.contains('land')`),'desk-Klasse erkannt (ab 1000 × 620 px)');
  T(/1000px.*620px/.test(ev(`deskNow.toString()`)),'desk ab 1000 × 620 px');
  const r=J(`(()=>{state.phase='play';state.bp=9;state.buildings=[];state.hand=['zebras','zebras','giraffen'];state.selected=0;
   let h=null;for(const[q,r]of BOARD){state.preview={q,r};h=hypo();if(h&&h.ok)break}build();
   state.selected=0;for(const[q,r]of BOARD){state.preview={q,r};h=hypo();if(h&&h.ok&&state.buildings.some(b=>b.cells.some(([a,c])=>DIRS.some(([x,y])=>h.cells.some(([p,s])=>p===a+x&&s===c+y)))))break}
   const cur=scoreZoo(state.buildings),html=infoHtml(h,cur),fr=famRows(h.brk),sumA=fr.a0+fr.L.reduce((t,o)=>t+o.ra,0),sumS=fr.s0+fr.L.reduce((t,o)=>t+o.rs,0);
   const Z=pcZoo(h,cur);
   return{card:/pcard2/.test(html),two:/class="pcl"/.test(html)&&/class="pcr"/.test(html),ea:fr.ea,es:fr.es,sumA,sumS,ba:Math.round(h.brk.a),bs:Math.round(h.brk.s),fams:fr.L.map(o=>o.f),
    head:/Was die Zebras bewirken/.test(html),boxes:/Besucher im Zoo/.test(html)&&/Natur im Zoo/.test(html),dA:Z.dA,parts:Z.a.own+Z.a.oth+Z.a.zoo,dS:Z.dS,partsS:Z.s.own+Z.s.oth+Z.s.zoo,
    shape:/pcshp[^>]*>\\s*<svg/.test(html),end:/Besucher<\\/i><span>/.test(html),noDet:!/detb|data-det/.test(html),glow:/leuchten auf dem Brett/.test(html),nohier:/wirkt hier nicht/.test(html)}})()`);
  T(r.card&&r.two,'Desktop: Vorschau als Spielkarte mit zwei Hälften');
  T(r.sumA===r.ea&&r.sumS===r.es&&r.ea===r.ba&&r.es===r.bs,`Grundwert + Familien = Endwert (B ${r.sumA}=${r.ea}, N ${r.sumS}=${r.es})`);
  T(r.fams.length&&r.fams.every(f=>['hab','nb','gel','team','verh'].includes(f)),'Familien der Vorschau ('+r.fams.join(',')+')');
  T(r.head&&r.boxes,'rechte Hälfte: „Was die Zebras bewirken“ + Besucher/Natur im Zoo');
  T(r.parts===r.dA&&r.partsS===r.dS,`Balken-Teile ergeben den Zoo-Unterschied (B ${r.parts}=${r.dA}, N ${r.partsS}=${r.dS})`);
  T(r.shape&&r.end,'Form-Silhouette und Endwerte „a → b“');T(r.noDet,'kein Details-Knopf auf der Karte');T(r.nohier,'nicht wirkende Familien grau');
  T(r.glow,'Hinweis: betroffene Gebäude leuchten');
  const fm=J(`['★ Goldenes Feld: zählt doppelt','🌾 Herde: allein ×0,5','Savanne-Nachbarn','🎭 Showtier: ×1,4','Wasser-Naturfläche','🥕 Möhrchen','💧 Fluss: Kette aus 3 ×1,2','🤝 Freundschaft mit Affeninsel ×1,1','😣 Gestresst (Raubtier daneben): Zoo ×0,95 Natur','🧊 Nordlage ×1,2','Kartenbonus','2. Zebras: zählt ×0,75 des eigenen Werts'].map(famOf)`);
  T(fm.join(',')==='gel,hab,nb,verh,gel,team,hab,nb,verh,hab,nb,verh','Familien-Zuordnung ('+fm.join(',')+')');
  // Rückseite
  ev(`PCBACK=1`);const bk=ev(`(()=>{const h=hypo();return infoHtml(h,scoreZoo(state.buildings))})()`);T(/pcback/.test(bk)&&/Ergebnis hier/.test(bk),'Antippen dreht die Karte: Rechenweg');ev(`PCBACK=0`);
  // Hover = Klick (auch ohne desk)
  w.matchMedia=q=>({matches:false,addEventListener(){},addListener(){}});ev(`applyView()`);const hv=ev(`(()=>{state.selected=null;state.preview=null;state.hover=1;const x=infoHtml(null,scoreZoo(state.buildings));state.hover=null;return x})()`);
  T(/paper/.test(hv)&&/pc-row/.test(hv)&&!/<h3>/.test(hv),'Hover über Handkarte = Papier-Kasten wie nach dem Antippen');
  w.matchMedia=q=>({matches:/min-width/.test(q),addEventListener(){},addListener(){}});ev(`applyView()`);const hv2=ev(`(()=>{state.selected=null;state.hover=1;const x=infoHtml(null,scoreZoo(state.buildings));state.hover=null;return x})()`);
  T(/pcard2/.test(hv2),'Desktop: Hover zeigt die Spielkarte (Grundwerte)');
  dom.window.close()}

 // ===== D: Kampagne =====
 {const dom=neu(9),w=dom.window,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`)),clk=s=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 0;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`;await wait(200);
  const SP=J(`Object.keys(SPEC)`),KD=J(`KAMP_DATEN`);
  const ids=[].concat(...Object.values(KD.zoos).map(z=>Object.values(z.spezialisten||{}).map(x=>x.pool||[])).flat());
  T(ids.length>=15&&ids.every(i=>SP.includes(i)),'Spezialisten-Pools: alle Kennungen gibt es ('+ids.length+')');
  T(Object.values(KD.zoos).every(z=>!z.spezialisten||Object.values(z.spezialisten).every(x=>KD.spez_typen[x.typ])),'jeder Typ hat einen Jasper-Text');
  T(KD.zoos.regenwald.habs.join()==='wald,wasser'&&['seekuh','schildkroeten','krokodile'].every(k=>KD.zoos.regenwald.startdeck.includes(k)),'Regenwald: Wasser als zweiter Lebensraum + 3 Wasser-Gehege');
  T(/Amazonas/.test(JSON.stringify(KD.zoos.regenwald.szenen.start)),'Regenwald-Start: Satz zum Amazonas');
  T(Object.values(KD.zoos).every(z=>(z.szenen.verloren_glueck||[]).length===2),'Scheitern: je Zoo 2 Glück-Varianten');
  T(KD.gefuehrt.karte==='nasenbaer'&&/neuen Mitbewohner/.test(KD.gefuehrt.antippen),'erster Bau mit dem Nasenbären');
  const st=KD.zoos.flussufer.szenen.start,li=st.map(c=>c&&c.licht).filter(Boolean);
  T(['hand','natur','jahreszeit','sterne'].every(x=>li.includes(x)),'Start-Häppchen mit licht ('+li.join(',')+')');
  T(/Frühling<\/b> – die Zeit, in der alles wächst/.test(JSON.stringify(st)),'netter Jahreszeiten-Text');
  ev(base+`kampMeta();state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
  T(/◂ Hauptmenü/.test(ev(`document.querySelector('.app,.scr,body').textContent`)),'Kampagnen-Übersicht: ◂ Hauptmenü');
  ev(clk('[data-kstart="flussufer"]'));await wait(30);
  T(!ev(`document.querySelector('#modalRoot .overlay').classList.contains('khell')`),'erstes Häppchen: Brett noch verdeckt');
  ev(clk('[data-kq="1"]'));await wait(5);T(ev(`document.querySelector('#modalRoot .overlay').classList.contains('khell')`),'ab Häppchen 2: Brett sichtbar (leicht abgedunkelt)');
  ev(clk('[data-kq="1"]'));await wait(5);T(ev(`document.querySelector('#modalRoot .overlay').classList.contains('klicht')`)&&ev(`!!document.querySelector('#hand.klgo')`),'licht hand: Hand hell, Rest dunkel');
  ev(clk('[data-kq="1"]'));await wait(5);T(ev(`document.body.classList.contains('klnat')`),'licht natur: Naturfelder leuchten');
  for(let i=0;i<10&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(5)}
  T(ev(`!document.querySelector('.klgo')&&!document.body.classList.contains('klnat')`),'nach der Szene kein Spotlight mehr');
  T(ev(`state.hand.includes('nasenbaer')&&state.kamp.g===0`),'Nasenbär liegt auf der Hand, geführter Bau aktiv');
  const co=ev(`(document.getElementById('coach')||{}).textContent||''`);T(/neuen Mitbewohner/.test(co),'Aufruf direkt nach der letzten Szene: „Fangen wir mit Ihrem neuen Mitbewohner an“');
  ev(`state.selected=state.hand.indexOf('nasenbaer');render()`);await wait(5);T(ev(`!!kampAt()&&kampAt().length===1`)&&ev(`kampMarks()`).length>20,'leuchtende Felder passend zur Nasenbär-Form (1 Feld)');
  // Menü
  ev(`modal='help';render()`);await wait(5);
  T(ev(`!!document.getElementById('mHomeK')&&!!document.getElementById('mKampU')`),'☰ in der Kampagne: Hauptmenü + Kampagnen-Übersicht oben');
  ev(clk('#mKampU'));await wait(10);T(ev(`screen==='kamp'&&!!META.slots.kamp`),'Zur Kampagnen-Übersicht: Stand bleibt gespeichert');
  T(ev(`!!document.querySelector('[data-kweiter]')`),'Übersicht zeigt „Weiterspielen“');
  ev(clk('[data-kweiter]'));await wait(20);
  // Löhne in Zoo 1 aus, Pools
  T(ev(`!lohnOn()`),'Zoo 1: keine Löhne');
  ev(`kampZooRunSet=null;(()=>{const r=runOf();r.kamp='oase';state.kamp.id='oase';KREG=kampRegeln(r);syncCtx()})()`);
  T(ev(`lohnOn()`),'ab Zoo 2: Löhne');
  const pl=J(`(()=>{state.season=0;state.phase='shop';const a=rollSpecs(2);state.season=1;const b=rollSpecs(3);state.season=2;const c=rollSpecs(3);return[a,b,c,kampSpecTyp()]})()`);
  T(pl[0].every(i=>['pfleger_wueste','pfleger_savanne'].includes(i))&&pl[1].every(i=>['gastro','gaertner','kassenwart'].includes(i))&&pl[2].every(i=>['wuestenkenner','z_wueste','safari'].includes(i))&&pl[3]==='kenner',`Oase: Bewerber je Jahreszeit aus dem Pool (${pl.map(String).join(' | ')})`);
  T(ev(`!!TIPP_WIRKUNG.spt_pfleger&&KAMP_DATEN.tipps.some(t=>t.id==='spt_pfleger')`)&&ev(`!!TIPP_WIRKUNG.lohn&&!!TIPP_WIRKUNG.tierwunsch`),'Tipps: Typ-Erklärung, Lohn, Tierwunsch');
  T(ev(`(()=>{state.season=1;state.phase='play';return!twOn()})()`)&&ev(`(()=>{state.season=2;return twOn()})()`),'Oase: Tierwünsche erst ab Herbst');
  // Scheitern
  ev(`state.kamp.vg=1`);const vl=J(`kampChunks({a:'verloren'})`);T(vl.length>=3&&vl.some(t=>/Glück/.test(typeof t==='string'?t:t.t)),'Scheitern-Text mit Glück-Satz');
  dom.window.close()}
