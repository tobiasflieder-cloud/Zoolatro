// 0.9915a: Kampagne Akt I – Schliff nach Vivs 2. Runde (Zoo 1 Führung/Tipps/Hand, Zoo 2 Kategorien/bedroht/Teaser/Preise, Kette Top 3)
// und Lage am Rand neu (Schraffur statt gestrichelter Rahmen, Streifen außerhalb, kleiner Bereich)
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=seed=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',...a);
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=0;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const clk=s=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 0;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`;
const help=`window.PID=500;window.adj=(cs,b)=>cs.some(([q,r])=>DIRS.some(([a,c])=>b.cells.some(([x,y])=>x===q+a&&y===r+c)));
 window.P=(key,ok)=>{for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)&&(!ok||ok(cs))){const b={id:++window.PID,key,cells:cs,lvl:1};state.buildings.push(b);return b}}return null};
 window.freeA=cs=>!state.buildings.some(b=>adj(cs,b));`;
(async()=>{try{
 let dom=neu(7),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 // --- Daten ---
 const KT=J(`KAMP_DATEN.tipps.map(t=>t.id)`);
 T(!KT.includes('nachbar')&&!KT.includes('kartenwahl')&&!ev(`'nachbar' in TIPP_WIRKUNG||'kartenwahl' in TIPP_WIRKUNG`),'Tipps „nachbar“ und „kartenwahl“ gestrichen');
 T(['ausbau','vielfalt','praegung'].every(k=>KT.includes(k)),'neue Tipps ausbau/vielfalt/praegung');
 T(!Object.values(J(`KAMP_DATEN.zoos.oase.kategorien`)).some(L=>L.includes("attr")),'Zoo 2 (Oase): keine Attraktionen in den Kategorien');
 // --- Zoo 1 ---
 ev(base+help+`state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
 ev(clk('[data-kstart="flussufer"]'));await wait(30);
 T(ev(`!!document.querySelector('#modalRoot .modal.kszene')`)&&!ev(`!!document.querySelector('#modalRoot .modal h2')`),'Startszene ohne Fensterrahmen/Titel');
 const sz=J(`state.kamp.q[0]`),ch=J(`KAMP_DATEN.zoos.flussufer.szenen.start`);
 T(ch.some(c=>c&&c.karte==='nasenbaer')&&ch.findIndex(c=>c&&c.sterne)===ch.length-1,'Nasenbär-Häppchen mit Bild, Sterne-Leiste erst im letzten Häppchen');
 T(!/Sterne, die Sie zusätzlich/.test(JSON.stringify(ch.slice(0,-1))),'Sterne-Satz nicht vor dem Sterne-Häppchen');
 let kb=false;for(let i=0;i<8&&!kb;i++){ev(clk('[data-kq="1"]'));await wait(4);kb=ev(`!!document.querySelector('#modalRoot .kbild .ocard')`)}
 T(kb,'Nasenbär-Bild über dem Kasten');
 for(let i=0;i<8&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(4)}
 // geführter Bau: nur leuchtende Felder
 const g=J(`(()=>{const at=kampFixAt('zebras');if(!at)return null;const S=new Set(at.map(c=>hk(...c)));const o=BOARD.find(c=>!S.has(hk(...c))&&!TERR.get(hk(...c)));state.hand=['zebras'];state.selected=0;state.moving=null;state.phase='play';state.rot=0;state.preview=previewAt({q:o[0],r:o[1]});const r=hypo()||{};state.selected=null;state.preview=null;return{n:at.length,ok:r.ok,why:r.why||''}})()`);
 T(!!g&&g.ok===false&&/leuchtenden/.test(g.why),'Geführter Zebra-Bau: andere Felder gesperrt ('+JSON.stringify(g)+')');
 // Kasse im Minus in Zoo 1 aus
 ev(`state.kamp.g=2;state.kamp.q=[];modal=null;state.msg=null;META.strikeSeen=1;state.money=-3;debtNote(2)`);
 T(!ev(`state.msg`)&&ev(`modal`)!=='strike','Zoo 1: kein Hinweis „Kasse im Minus“');
 // Tipps sofort beim Zeichnen (ohne Fenster): Herde
 ev(`state.phase='play';state.kamp.tip=null;META.kamp.tips={};for(const id of Object.keys(TIPP_WIRKUNG))if(id!=='herde')META.kamp.tips[id]=1;state.buildings=[];state.season=0;state.day=0;let p=P('warzenschweine');for(let i=0;i<2;i++)p=P('warzenschweine',cs=>adj(cs,p));modal=null;render()`);
 T(ev(`state.kamp.tip`)==='herde'&&/Herde|herde/.test(d.getElementById('coach').textContent),'💡 Herden-Tipp sofort beim Zeichnen (ohne Tagesende)');
 // Ausbau-Tipp
 ev(`state.kamp.tip=null;META.kamp.tips={};for(const id of Object.keys(TIPP_WIRKUNG))if(id!=='ausbau')META.kamp.tips[id]=1;state.hand=['zebras','flamingos'];state.buildings=[];P('zebras');render()`);
 T(ev(`state.kamp.tip`)==='ausbau'&&/ausgebaut/.test(d.getElementById('coach').textContent),'💡 Ausbau-Tipp, wenn das Tier schon im Zoo steht');
 // Besucher-Vielfalt
 T(ev(`(()=>{META.kamp.tips={};state.kamp.tip=null;state.buildings=[];P('bratwurst');P('eiswagen');P('bistro');const f=besVielfalt(state.buildings).f;return f<=1||TIPP_WIRKUNG.vielfalt(state)})()`),'Tipp Besucher-Vielfalt greift bei Vielfalt > 1');
 // Herbst: ≥ 2 Gastro mit Tier-Bezug, Winter: ≥ 2 Naturschutz
 const he=J(`(()=>{state.buildings=[];state.kamp.tip=null;META.kamp.tips={};for(const id of Object.keys(TIPP_WIRKUNG))META.kamp.tips[id]=1;state.kamp.sz={};state.season=2;state.day=0;state.phase='play';state.hand=state.hand.map(()=> 'zebras');syncCtx();kampCheck();state.kamp.q=[];return state.hand.filter(k=>CARDS[k].cat==='essen')})()`);
 T(he.length>=2,'Herbst: mindestens 2 Gastro auf der Hand ('+he+')');
 const pool=J(`(()=>{state.season=2;syncCtx();return Object.keys(CARDS).filter(k=>weightOf(k)>0&&CARDS[k].cat==='essen').map(baseK)})()`);
 T(pool.length>0&&!pool.includes('popcorn')&&!pool.includes('cafe'),'Zoo 1 Herbst: nur Gastro mit Tier-Bezug ('+[...new Set(pool)]+')');
 const wi=J(`(()=>{state.season=3;state.day=0;state.phase='play';state.hand=state.hand.map(()=> 'zebras');syncCtx();kampCheck();const q=state.kamp.q.slice();state.kamp.q=[];return{n:state.hand.filter(k=>CARDS[k].cat==='schutz').length,q:JSON.stringify(q)}})()`);
 T(wi.n>=2,'Winter: mindestens 2 Naturschutz auf der Hand ('+wi.n+')');
 T(/multipliz|×/.test(JSON.stringify(J(`KAMP_DATEN.zoos.flussufer.szenen.winter`))),'Winterszene: Besucher × Natur');
 // ▶ statt 🏁 am Ende von Tag 1
 ev(`state.season=0;state.day=0;state.seasonScore=0;state.phase='review';syncCtx();render()`);
 const be=ev(`document.getElementById('btnEnd').textContent`);T(!/🏁/.test(be),'Tag 1 (Frühling ohne Ziel): Knopf ohne Zielflagge ('+be.trim()+')');
 // bedroht in Akt I ausgeblendet (Kartendetail)
 T(!/Rote Liste/.test(ev(`(()=>{try{return infoCardHtml?infoCardHtml('pandas'):''}catch(e){return''}})()`)),'Rote Liste im Kartendetail aus');
 // Kette nur Top 3
 ev(`state.season=0;state.phase='play';state.buildings=[];let p=P('warzenschweine');for(let i=0;i<5;i++)p=P('warzenschweine',cs=>adj(cs,p))||p;const a=P('flamingos');P('flamingos',cs=>adj(cs,a));syncCtx();META.fxOff=0;window._d=0;startScoring().then(()=>{window._d=1})`);
 for(let i=0;i<300&&!ev('window._d');i++)await wait(30);
 T(ev(`CHLAST.length`)<=3,'Kettenreaktion höchstens für 3 Gehege ('+ev(`CHLAST.length`)+')');
 dom.window.close();
 // --- Zoo 2 (Oase) ---
 dom=neu(9);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+help+`kampMeta();META.kamp.best={flussufer:[1,0,0]};state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
 ev(clk('[data-kstart="oase"]'));await wait(30);ev(`state.kamp.q=[];state.kamp.g=2;modal=null`);
 T(ev(`(()=>{for(let s=0;s<4;s++){state.season=s;syncCtx();if(Object.keys(CARDS).some(k=>weightOf(k)>0&&CARDS[k].cat==='attr'))return false}return true})()`),'Zoo 2: keine Attraktionen in Kartenwahl');
 ev(`state.season=0;syncCtx();state.hand=['pandas'];render()`);
 T(!ev(`!!document.querySelector('#hand .rl,#hand [class*="rote"]')`)&&!/Rote Liste|bedroht/.test(d.getElementById('hand').innerHTML),'Zoo 2: kein bedroht-Symbol auf der Hand');
 ev(`META.strikeSeen=1;state.msg=null;state.money=-3;debtNote(2)`);T(!!ev(`state.msg`),'Zoo 2: Hinweis „Kasse im Minus“ wieder da');
 T(ev(`kampPreisF()`)<1&&ev(`(()=>{const a=mappePrice();return a})()`)>0,'Zoo 2: Preise gesenkt (Faktor '+ev(`kampPreisF()`)+', Mappe '+ev(`mappePrice()`)+')');
 ev(`state.season=1;state.phase='shop';state.money=50;openShop();modal='shop';render()`);
 const sh=J(`(()=>{const b=[...document.querySelectorAll('[data-shtab]')].map(e=>({k:e.dataset.shtab,dis:e.disabled,t:e.textContent}));const h=document.querySelector('#modalRoot .kshl');const items=document.querySelector('#modalRoot [data-buy],#modalRoot .pcard,#modalRoot .shopc');return{b,h:!!h,hAfter:!!(h&&items&&(items.compareDocumentPosition(h)&4))}})()`);
 T(sh.b.some(x=>x.k==='umb'&&x.dis&&/🔒/.test(x.t))&&sh.h,'Shop: Umbau & Futter als gesperrter Teaser mit Jasper-Satz');
 ev(`state.mappe={opts:['kleintier','naturpur'],pick:null};state.shopSub='mappe';render()`);
 T(/Zwei Bewerbungen/.test(d.getElementById('modalRoot').textContent),'Mappe nennt die richtige Anzahl (Zwei)');
 ev(`state.kamp.msz={};state.mappe=null;state.shopSub=null;state.spec=[];state.money=2;state.season=1;state.phase='shop';render()`);
 T(ev(`state.money`)>=ev(`mappePrice()`)&&/Förderverein/.test(ev(`(state.msg||{}).text||''`)),'Nach dem Sommer: Zuschuss bis zum Mappenpreis ('+ev(`state.money`)+' / '+ev(`mappePrice()`)+')');
 // Prägungs-Tipp
 T(ev(`(()=>{state.phase='draft';state.offer=['zebras^gold'];return TIPP_WIRKUNG.praegung(state)})()`),'Prägungs-Tipp greift bei geprägter Karte');
 dom.window.close();
 // --- Lage am Rand ---
 dom=neu(11);w=dom.window;d=w.document;ev=x=>w.eval(x);J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev(`LAGE_DATEN.anteil`)===0.25&&ev(`LAGE_DATEN.abstand`)===1&&ev(`Object.values(LAGE).every(l=>!!l.farbe)`),'lagen.json: Viertel des Randes, Abstand 1, Farbe je Lage');
 ev(base+`META.lage=1;LAGE_DATEN.chance=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.rule=null;state.phase='play';render()`);
 const lg=J(`(()=>{const L=state.lage;if(!L)return null;const S=new Set(BOARD.map(c=>hk(...c))),edge=BOARD.filter(([q,r])=>DIRS.some(([dq,dr])=>!S.has(hk(q+dq,r+dr)))).length;
   const far=L.area.every(k=>L.rand.some(r=>hexDist(k.split(',').map(Number),r.split(',').map(Number))<=1));const B=document.getElementById('board');
   const strip=lageStrip();return{edge,rand:L.rand.length,far,area:L.area.length,lagez:B.querySelectorAll('.lagez').length,pat:B.querySelectorAll('pattern').length>0,ic:B.querySelectorAll('.lagei').length,lgs:B.querySelectorAll('.lgs').length,strip:strip.length,out:strip.every(c=>!S.has(hk(...c))),dash:[...B.querySelectorAll('.lagez')].some(e=>/dasharray/.test(e.getAttribute('style')||'')||e.getAttribute('stroke-dasharray'))}})()`);
 T(!!lg&&lg.rand<=Math.ceil(lg.edge/4)+1&&lg.far,'Lage ≤ ¼ des Randes und nur 2 Reihen tief ('+JSON.stringify(lg&&{edge:lg.edge,rand:lg.rand,area:lg.area})+')');
 T(!!lg&&lg.lagez===lg.area&&lg.pat&&lg.ic===lg.area&&!lg.dash,'Bereich schraffiert mit Symbol je Feld, ohne Strichelung');
 T(!!lg&&lg.strip>0&&lg.lgs===lg.strip&&lg.out,'Streifen eigener Sechsecke außerhalb des Geländes ('+(lg&&lg.strip)+')');
 ev(`state.lage.key='autobahn';META.liveOff=0;META.fxOff=0;render()`);
 T(ev(`!!document.querySelector('#board .lages .lgmid')`),'Autobahn mit Mittelstreifen');
 ev(`document.querySelector('#board .lages .lgs').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
 T(/Autobahn/.test(d.getElementById('info').textContent)&&ev(`state.infoProg`)==='lage','Antippen des Streifens zeigt die Wirkung');
 dom.window.close();
}catch(e){L('EXC',e.stack)}process.exit(0)})();
