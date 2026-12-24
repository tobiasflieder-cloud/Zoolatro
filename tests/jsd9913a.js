// 0.9913a: Kampagne Zoo 2 „Oase“ und Zoo 3 „Regenwaldstation“ (Freischaltung, Startdecks, Regeln je Zoo, Shop nur Team, geführter Wüsten-Bau und geführte Mappe,
// Sterne Oasen-Mosaik/Goldgräber/Publikumsliebling/Nasenbär-Charakter, Persönlichkeit, Expedition + Erbe, doppelter Lebensraum, 6-★- und 9/9-Freischaltung, Prunk-Szene) und lebendige Gehege
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=seed=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=0;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const clk=s=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 0;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`;
// Hilfen im Spiel: P(key,ok) setzt ein Gebäude auf die erste passende Stelle, adj(cs,b) = Felder grenzen an Gebäude b
const help=`window.PID=500;window.adj=(cs,b)=>cs.some(([q,r])=>DIRS.some(([a,c])=>b.cells.some(([x,y])=>x===q+a&&y===r+c)));
 window.P=(key,ok)=>{for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)&&(!ok||ok(cs))){const b={id:++window.PID,key,cells:cs,lvl:1};state.buildings.push(b);return b}}return null};
 window.freeG=cs=>!state.buildings.some(b=>isCat(b,'gehege')&&adj(cs,b));`;
(async()=>{try{
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+help+`state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
 const skip=async()=>{for(let i=0;i<12&&ev(`!!state&&!!state.kamp&&state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(4)}};
 // --- Freischaltung ---
 T(!d.querySelector('[data-kstart="oase"]')&&!d.querySelector('[data-kstart="regenwald"]')&&/erst Flussufer mit ★ schaffen/.test(d.body.textContent),'Oase/Regenwald gesperrt, solange Flussufer fehlt');
 ev(`kampMeta().best.flussufer=[1,0,0];renderAll()`);await wait(5);
 T(!!d.querySelector('[data-kstart="oase"]')&&!d.querySelector('[data-kstart="regenwald"]'),'nach ★ Flussufer: Oase startbar, Regenwald noch gesperrt');
 // --- Zoo 2 Oase ---
 ev(clk('[data-kstart="oase"]'));await wait(30);ev(clk('[data-khilfe="1"]'));await wait(20);
 T(ev(`!!state&&state.kamp.id==='oase'`),'Oase startet');
 const deck2=J(`[...state.hand,...state.deck,...state.discard].sort()`);
 T(deck2.length===16&&deck2.includes('nasenbaer2')&&!deck2.includes('nasenbaer')&&deck2.includes('beduinen')&&deck2.filter(k=>k==='fennek').length===2,'Startdeck Oase 15 + Nasenbär Stufe 2 ('+deck2.length+')');
 T(J(`state.tT`).join()==='2500,30000,90000,180000'||J(`state.tT`).join()===J(`KAMP_DATEN.zoos.oase.ziele`).join(),'Saisonziele Oase aus kampagne.json');
 T(ev(`!TUTNOW&&habRulesOn()&&MERKAUS&&!bandsOn()&&!luckOn()&&!wishOn()&&!ensOn()&&(state.events||[]).length===0&&state.zl.insp==='frei'&&!state.rule`),'Regeln Oase: Lebensraum-Regeln an, Merkmale/Glück/Wünsche/Ensembles/Ereignisse/Winter aus');
 T(ev(`(state.zl.gold||[]).length===3&&!!state.zl.crown`),'Oase: 3 Goldfelder + Kronenfeld');
 T(J(`[...new Set([...TERR.values()])].filter(t=>t!=='block').sort()`).every(t=>['savanne','wueste'].includes(t)),'Naturfelder nur Wüste/Savanne');
 T(/Einzelgänger/.test(d.getElementById('modalRoot').textContent+ev(`KAMP_DATEN.zoos.oase.szenen.start.join(' ')`)),'Start-Szene mit Lebensraum-Regeln');
 await skip();
 // geführter Wüsten-Bau
 T(ev(`state.kamp.g`)===0&&ev(`state.hand.includes('wuestenigel')`)&&/Wüstentier/.test(d.getElementById('coach').textContent),'Führung Oase: Wüstenigel antippen');
 ev(`state.selected=state.hand.indexOf('wuestenigel');render()`);await wait(5);
 T(d.querySelectorAll('#board polygon.tgo').length===1&&/ganz allein/.test(d.getElementById('coach').textContent),'Führung: ein leuchtendes Feld, „ganz allein“');
 ev(`(()=>{const at=kampAt()[0].split(',').map(Number);state.rot=0;state.preview={q:at[0],r:at[1]};render()})()`);await wait(5);
 T(/×2/.test(d.getElementById('coach').textContent)&&d.getElementById('btnBuild').classList.contains('tutgo'),'Führung: ×2 in der Vorschau, 🔨 leuchtet');
 ev(clk('#btnBuild'));await wait(10);
 T(ev(`state.buildings.length`)===1&&ev(`state.kamp.g`)===2&&ev(`!!META.kamp.gDoneZ.oase`),'geführter Bau fertig (kein „Bauen Sie, wo Sie mögen“)');
 T(ev(`(()=>{const b=state.buildings[0],hr=habRule(b,K(b),nbrs(b,mkIndex(state.buildings)),mkIndex(state.buildings));return hr&&hr[1]===2})()`),'Wüstenigel allein: Einzelgänger ×2');
 // Shop nur Team + geführte Mappe
 ev(`state.money=5;state.pendingSeason=true;advance()`);await wait(10);
 T(ev(`state.phase`)==='shop','Oase: Shop öffnet');
 const sh=d.getElementById('modalRoot').innerHTML;
 T(ev(`kampShopOk('run')&&!kampShopOk('umb')&&!kampShopOk('more')`)&&/Akt II/.test(sh)&&/data-shtab="umb"[^>]*disabled|disabled[^>]*data-shtab="umb"/.test(sh.replace(/\n/g,''))||/data-shtab="more" disabled/.test(sh),'Shop: nur Team, Umbau/Extras gesperrt mit Hinweis Akt II');
 T(ev(`state.kamp.gs`)===0&&/Bewerbermappe/.test(d.querySelector('#modalRoot .kgh').textContent)&&ev(`state.money>=mappePrice()`),'Führung Shop: Bewerbermappe öffnen (Geld reicht)');
 T(ev(`JSON.stringify(kampShopLk())`)==='{"tab":"run","kind":"mappe"}'&&!!d.querySelector('#mLeave[disabled]'),'Shop gesperrt bis zur Einstellung (nur Mappe, Weiter aus)');
 ev(`buy(fixedItems().find(i=>i.kind==='mappe'));render()`);await wait(5);
 T(ev(`state.kamp.gs`)===1&&ev(`state.mappe.opts.length`)===2&&/Zwei Bewerbungen/.test(d.getElementById('modalRoot').textContent)&&!d.querySelector('[data-maskip]'),'Mappe offen: 2 Bewerber, einstellen verlangt');
 ev(clk('[data-mapick]'));await wait(5);ev(`render()`);await wait(5);
 T(ev(`state.kamp.gs`)===2&&!!ev(`META.kamp.gsDone`)&&  /* 0.9918a: merkt sich den Zoo statt 1 */ev(`(state.spec||[]).length`)===1&&!ev(`kampShopLk()`),'eingestellt: Shop frei');
 // Sterne Oase
 ev(`state.phase='play';state.kamp.q=[];state.kamp.tip=null;state.buildings=[];const s1=P('warzenschweine');let p=s1;for(let i=0;i<3;i++){p=P('warzenschweine',cs=>adj(cs,p))};for(let i=0;i<2;i++)P('wuestenigel',cs=>freeG(cs));render()`);
 T(!ev(`kampStarsNow()[1].ok`)&&/🏜️ 2\/3 · 🌾 4\/4/.test(ev(`kampStarsNow()[1].p`)),'Oasen-Mosaik: 2/3 Einzelgänger, Herde 4/4 – noch nicht');
 ev(`P('wuestenigel',cs=>freeG(cs));render()`);
 T(ev(`kampStarsNow()[1].ok`),'★★ Oasen-Mosaik: 3 Wüsten-Einzelgänger + Herde aus 4');
 ev(`state.kamp.q=[];state.buildings=[];for(const k of state.zl.gold.concat([state.zl.crown])){const[q,r]=k.split(',').map(Number);state.buildings.push({id:++PID,key:'gruen',cells:[[q,r]],lvl:1})}state.spec=Object.keys(SPEC).slice(0,2);render()`);
 T(!ev(`kampStarsNow()[2].ok`)&&/⭐ 4\/4 · 👥 2\/3/.test(ev(`kampStarsNow()[2].p`)),'Goldgräber: alle Felder, aber 2/3 Spezialisten – noch nicht');
 ev(`state.spec=Object.keys(SPEC).slice(0,3);render()`);
 T(ev(`kampStarsNow()[2].ok`),'★★★ Goldgräber: Krone + alle Goldfelder + 3 Spezialisten');
 // Zoo 2 Ende: keine Expedition (eine ist unterwegs)
 ev(`META.kamp.exp={hab:'wueste',von:'flussufer',zurueck:'regenwald'};state.kamp.q=[];state.phase='win';render()`);await skip();
 T(!d.querySelector('[data-kexp]')&&!!d.querySelector('[data-kfin]'),'nach Oase keine neue Expedition (eine ist unterwegs)');
 ev(clk('[data-kfin]'));await wait(10);
 T(ev(`screen`)==='kamp'&&!!d.querySelector('[data-kstart="regenwald"]'),'Regenwald nach ★ Oase startbar');
 // --- Zoo 3 Regenwald ---
 const tierSoll=ev(`kampExpTier(META.kamp,'wueste')`);
 T(tierSoll===ev(`kampExpTier(META.kamp,'wueste')`)&&['karakal','dornteufel','saiga'].includes(tierSoll),'Expeditions-Exot fest je Kampagne: '+tierSoll);
 ev(clk('[data-kstart="regenwald"]'));await wait(30);ev(clk('[data-khilfe="1"]'));await wait(20);
 const deck3=J(`[...state.hand,...state.deck,...state.discard].sort()`);
 T(deck3.length===20&&deck3.includes('nasenbaer3')&&deck3.includes(tierSoll)&&deck3.includes('spielplatz'),'Startdeck Regenwald 18 (0.9917a: + 3 Wasser-Gehege) + Nasenbär Stufe 3 + Exot ('+deck3.length+')');
 T(ev(`META.kamp.exp`)===null&&J(`META.kamp.erbe.karten`).some(e=>e.k===tierSoll&&e.ab==='regenwald'),'Expedition zurück, Exot im Erbe (ab Regenwald)');
 T(J(`state.kamp.q.map(x=>x.a)`).join()==='start,rueck','Szenen: Start + Rückkehr der Forscher');
 T(ev(`!TUTNOW&&!MERKAUS&&bandsOn()&&habRulesOn()&&!luckOn()&&!wishOn()&&state.rule&&state.rule.id==='show3'`),'Regeln Regenwald: Merkmale an, Auflage Showpflicht, Glück/Wünsche aus');
 T(/Attraktionen/.test(ev(`KAMP_DATEN.zoos.regenwald.szenen.start.join(' ')`)),'Startszene nennt die Attraktionen');
 await skip();
 T(ev(`state.ruleIntro`)===1&&/Höchstens drei Showtiere/.test((d.getElementById('rulePop')||{}).textContent||''),'Auflage-Einblendung mit Jasper-Satz');
 ev(`state.ruleIntro=0;render()`);
 // Persönlichkeit
 ev(`state.buildings=[];const nb=P('nasenbaer3');P('popcorn',cs=>adj(cs,nb));render()`);
 ev(`kampDayEnd();kampDayEnd()`);T(ev(`state.kamp.pers.s`)===2&&!ev(`state.kamp.pers.fix`),'Persönlichkeit: 2 Show-Punkte, noch offen');
 const det0=ev(`kampPersHtml(state.buildings[0])`);T(/Show 2\/3/.test(det0)&&/Scheu 0\/3/.test(det0),'Punkte im Detail-Fenster');
 ev(`kampDayEnd()`);
 T(ev(`state.kamp.pers.fix`)==='show'&&ev(`state.buildings[0].key`)==='nasenbaer3s'&&ev(`traitsOf(K(state.buildings[0])).includes('show')`),'bei 3 Punkten fest: Showtier (Karte wird nasenbaer3s)');
 T(ev(`!!KARTEN_WIRKUNG.km.nasenbaer3s(nbrs(state.buildings[0],mkIndex(state.buildings)))`)&&ev(`TIPP_WIRKUNG.nasen_pers(state)`)&&/Lieblingsprofil/.test(ev(`(state.kamp.pers&&KAMP_DATEN.nasen.show)`)),'Show-Wirkung ×1,4 mit Trubel, Tipp mit Show-Text');
 // Sterne Regenwald
 ev(`state.kamp.q=[];state.buildings=[];for(let i=0;i<2;i++){const pc=P('popcorn',cs=>freeG(cs)&&!state.buildings.some(b=>adj(cs,b)));P('affen',cs=>adj(cs,pc))}render()`);
 T(!ev(`kampStarsNow()[1].ok`)&&ev(`kampStarsNow()[1].p`)==='2/3','Publikumsliebling 2/3');
 ev(`(()=>{const pc=P('popcorn',cs=>!state.buildings.some(b=>adj(cs,b)));P('affen',cs=>adj(cs,pc))})();render()`);
 T(ev(`kampStarsNow()[1].ok`),'★★ Publikumsliebling: 3 Showtiere mit Trubel');
 ev(`state.kamp.q=[];state.kamp.pers={s:3,q:0,fix:'show',fixS:1};state.buildings=[];P('affen');state.phase='win';render()`);
 T(!ev(`kampStarsNow()[2].ok`)&&ev(`kampUnhappy(state.buildings)`)===1,'Nasenbär-Charakter: gelangweiltes Tier am Winterende – kein Stern');
 ev(`state.kamp.pers.fixS=3;state.buildings=[];render()`);T(!ev(`kampStarsNow()[2].ok`),'Persönlichkeit erst im Winter fest – kein Stern');
 ev(`state.kamp.pers.fixS=2;render()`);T(ev(`kampStarsNow()[2].ok`),'★★★ Nasenbär-Charakter: vor dem Winter fest, niemand gelangweilt/gestresst');
 // Ende mit Prunk
 ev(`state.kamp.q=[];state.kamp.endQ=0;render()`);let prunk=false;
 for(let i=0;i<14&&ev(`state.kamp.q.length`);i++){if(d.querySelector('#modalRoot .kgh.prunk')&&/Konstantin von Prunk/.test(d.getElementById('modalRoot').textContent))prunk=true;ev(clk('[data-kq="1"]'));await wait(4)}
 T(prunk,'Ende Regenwald: Prunk spricht im Kasten mit 🎩 und goldenem Rand');
 T(!!d.querySelector('[data-kexp="wald"]'),'nach Regenwald: neue Expedition möglich');
 ev(clk('[data-kexp="savanne"]'));await wait(5);
 T(ev(`META.kamp.exp.zurueck`)==='akt2','Expedition kehrt in Akt II zurück');
 ev(clk('[data-kfin]'));await wait(10);
 T(/Akt II kommt bald/.test(d.body.textContent)&&/zurück in Akt II/.test(d.body.textContent),'Kampagnen-Bildschirm: „Akt II kommt bald“ und Expedition zurück in Akt II');
 // Wiederholen: Exot bleibt im Erbe von Zoo 3, nicht in Zoo 2
 ev(clk('[data-kstart="regenwald"]'));await wait(30);ev(clk('[data-khilfe="1"]'));await wait(20);
 T(J(`[...state.hand,...state.deck,...state.discard]`).includes(tierSoll)&&J(`[...state.hand,...state.deck,...state.discard]`).includes('nasenbaer3')&&!J(`state.kamp.q.map(x=>x.a)`).includes('rueck'),'Regenwald wiederholt: Exot bleibt im Startdeck');
 ev(`kampFin(false)`);await wait(10);ev(clk('[data-kstart="oase"]'));await wait(30);ev(clk('[data-khilfe="0"]'));await wait(20);
 T(!J(`[...state.hand,...state.deck,...state.discard]`).includes(tierSoll)&&J(`[...state.hand,...state.deck,...state.discard]`).includes('nasenbaer2'),'Oase wiederholt: Nasenbär Stufe 2, kein Exot');
 T(ev(`state.kamp.g`)===2,'Wüsten-Führung nur beim ersten Mal');
 // doppelter Lebensraum
 ev(`state.kamp.q=[];state.phase='play';state.buildings=[];const o=P('okapi');const z=P('zebras',cs=>adj(cs,o));const g=P('warzenschweine',cs=>adj(cs,z)&&!adj(cs,o));const f=P('faultiere',cs=>adj(cs,o)&&!adj(cs,z));render()`);
 T(ev(`isHab(state.buildings[0],'savanne')&&isHab(state.buildings[0],'wald')&&!isHab(state.buildings[1],'wald')`),'Okapi zählt als Savanne und Wald');
 T(ev(`grpN(state.buildings[1],mkIndex(state.buildings),'savanne')`)===3&&ev(`grpN(state.buildings[3],mkIndex(state.buildings),'wald')`)===2,'Okapi in Savannen-Herde (3) und Wald-Gruppe (2)');
 T(ev(`KARTEN_WIRKUNG.bonus.gorillas([state.buildings[0]]).s`)===1,'Lebensraum-Wirkung (Gorillas: Wald-Nachbar) zählt das Okapi');
 ev(`state.buildings=[];const o=P('okapi');const f=P('faultiere',cs=>adj(cs,o));P('koalas',cs=>adj(cs,f)&&!adj(cs,o));P('affen',cs=>adj(cs,o)&&!state.buildings.slice(1).some(b=>adj(cs,b)));`);
 T(ev(`zlPurity(state.buildings,mkIndex(state.buildings)).n`)===4&&ev(`zlPurity(state.buildings,mkIndex(state.buildings)).hab`)==='wald','Reinheit: Okapi zählt zur Wald-Gruppe (4 Arten)');
 // lebendige Gehege
 ev(`state.buildings=[];P('zebras');P('giraffen',cs=>freeG(cs));P('popcorn');state.selected=null;state.preview=null;META.liveOff=0;META.fxOff=0;render()`);
 const nl=()=>d.querySelectorAll('#board .liv').length,nd=()=>d.querySelectorAll('#board .deko').length;
 T(nl()===2&&nd()>=2&&nd()<=4&&!d.querySelector('#board .bld.essen .liv'),'Lebendige Gehege: 2 Tiere bewegen sich, Deko auf Nebenfeldern, Gastro ruhig ('+nl()+'/'+nd()+')');
 const ld=[...d.querySelectorAll('#board .liv')].map(e=>e.getAttribute('style'));T(ld.every(s=>/--ld:-\d/.test(s))&&new Set(ld).size===2,'eigener Zeitversatz je Gehege');
 const dk0=[...d.querySelectorAll('#board .deko text')].map(e=>e.getAttribute('x')+','+e.getAttribute('y')).join(';');ev(`render()`);
 T([...d.querySelectorAll('#board .deko text')].map(e=>e.getAttribute('x')+','+e.getAttribute('y')).join(';')===dk0,'Deko fest beim Neuzeichnen');
 T(ev(`(()=>{const g=[...document.querySelectorAll('#board > g')];return g.findIndex(x=>x.classList.contains('dekol'))<g.findIndex(x=>x.querySelector('.bandm,.trl,.ens,.zlm')||x===g[g.length-1])})()`),'Deko liegt unter Schildern/Bändern');
 T(/data-livem="1"/.test(ev(`helpHtml()`))&&/Lebendige Gehege/.test(ev(`helpHtml()`)),'Schalter „🐾 Lebendige Gehege“ im ☰-Menü');
 ev(`META.liveOff=1;render()`);
 T(ev(`META.liveOff`)===1&&nl()===0&&nd()===0,'Schalter aus: keine Bewegung, keine Deko');
 ev(`META.liveOff=0;META.fxOff=1;render()`);T(nl()===0,'aus bei Effekt-Probe aus (fxOff)');
 ev(`META.fxOff=0;state.hand.unshift('zebras');state.selected=0;state.preview={q:BOARD[0][0],r:BOARD[0][1]};render()`);T(nl()===0&&nd()===0,'still bei offener Platzier-Vorschau');
 ev(`state.selected=null;state.preview=null;META.oldBoard=1;render()`);T(nl()===0,'aus mit altem Spielfeld');ev(`META.oldBoard=0`);
 // Belohnungen: 6 ★ und 9/9
 ev(`kampFin(false)`);await wait(10);
 ev(`META.kamp.best={flussufer:[1,1,1],oase:[1,1,0],regenwald:[0,0,0]};kampSync()`);
 T(ev(`kampSum()===5&&isLocked('karakal')&&!!CARDS.nasenbaer3.gone`),'5 ★: Exoten noch gesperrt');
 ev(`META.kamp.best.oase=[1,1,1];kampSync()`);
 T(ev(`kampSum()===6&&!isLocked('karakal')&&!isLocked('erdferkel')&&isLocked('seekuh')&&!!CARDS.nasenbaer3.gone`),'6 ★: Exoten Savanne + Wüste fürs echte Spiel frei');
 ev(`META.kamp.best.regenwald=[1,1,0];kampSync()`);T(ev(`!!CARDS.nasenbaer3.gone`),'8/9 ★ in Akt I: Leittier noch gesperrt');
 ev(`META.kamp.best.regenwald=[1,1,1];kampSync()`);
 T(ev(`!CARDS.nasenbaer3.gone&&kampRwList().some(B=>B.leit)&&isLocked('nasenbaer3s')&&CARDS.nasenbaer3.rar==='selten'&&CARDS.nasenbaer3.hab==='wald'&&CARDS.nasenbaer3.shape==='s2'`),'9/9 ★: Leittier Nasenbär (Waldgehege 2 Felder, selten) im echten Spiel frei');
 T(ev(`buchKeys().includes('nasenbaer3')`),'Leittier im Zoo-Buch');
 L('fertig');
}catch(e){L('FAIL Ausnahme',e&&e.stack||e)}process.exit(0)})();
