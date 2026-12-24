// 0.9912a: Kampagne – Menü, Bildschirm, Zoo 1 Flussufer (Gelände fest, Startdeck, Shop gesperrt, Regeln aus), Speichern/Laden, geführter Bau, 💡-Tipps, Sterne, Wiederholen, Expedition, keine Hinweise/Highscores
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=(seed,store)=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(store)for(const k in store)w.localStorage.setItem(k,store[k]);w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',String(a[0]).slice(0,300));
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=0;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const clk=s=>`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 0;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`;
(async()=>{try{
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+`state=null;screen='title';renderAll()`);await wait(20);
 T(!!d.querySelector('[data-go="kamp"]'),'Menüpunkt 🗺️ Kampagne im Hauptmenü');
 ev(clk('[data-go="kamp"]'));await wait(20);
 T(ev(`screen`)==='kamp','Kampagnen-Bildschirm öffnet');
 const scr=d.querySelector('#screen,.scr')?d.body.textContent:'';
 T(/Flussufer/.test(scr)&&/Oase/.test(scr)&&/Regenwaldstation/.test(scr)&&/erst Flussufer mit ★ schaffen/.test(scr),'Akt I mit 3 Zoos, Zoo 2/3 gesperrt (seit 0.9913a statt „kommt bald“)');
 T(/0 \/ 36 ★/.test(scr)&&/Nächste Belohnung bei 6 ★/.test(scr),'Sternsumme 0/36 und nächste Belohnung');
 T(ev(`document.querySelectorAll('[data-kstart]').length`)===1,'nur Flussufer startbar');
 // Start 1
 ev(clk('[data-kstart="flussufer"]'));await wait(30);ev(clk('[data-khilfe="1"]'));await wait(20);
 T(ev(`!!state&&!screen&&activeSlot()===META.kamp.slot&&META.active==='kamp'`),'Zoo 1 läuft im Kampagnen-Speicher');
 const terr1=J(`[...TERR].sort().join(';')+'#'+BOARD.length`),deck1=J(`[...state.hand,...state.deck,...state.discard].sort()`);
 T(J(`state.tT`).join()===J(`KAMP_DATEN.zoos.flussufer.ziele`).join()&&J(`state.tT`)[0]===null&&J(`state.tT`)[3]>0,'Saisonziele aus kampagne.json (0.9914a: nur Winter)');
 T(deck1.length===15&&deck1.includes('nasenbaer')&&ev(`[...state.hand,...state.deck,...state.discard].every(k=>CARDS[k].cat==='gehege')`),'Startdeck 14 + Nasenbär, nur Gehege ('+deck1.length+')');
 T(ev(`TUTNOW&&!luckOn()&&!wishOn()&&(state.events||[]).length===0&&state.zl.insp==='frei'&&!state.rule`),'Regeln vereinfacht (TUTNOW), keine Ereignisse/Wünsche/Winter-Bedingung/Auflage');
 T(ev(`!state.zl.crown&&!(state.zl.gold||[]).length`),'Zoo 1 ohne Gold-/Kronenfeld');
 const tset=J(`[...new Set([...TERR.values()])].sort()`);T(tset.every(t=>['savanne','wasser','block'].includes(t)),'Naturfelder nur Savanne/Wasser: '+tset.join(','));
 T(/Jasper/.test(d.getElementById('modalRoot').textContent)&&/nur <b>Gehege<\/b>/.test(ev(`KAMP_DATEN.zoos.flussufer.szenen.start.map(x=>typeof x==='string'?x:x.t).join(' ')`)),'Start-Szene mit Jasper');
 for(let i=0;i<8&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(5)}
 T(ev(`state.kamp.q.length`)===0,'Start-Szene durchgeklickt');
 T(!!d.querySelector('#evs .kstb'),'Sterne-Leiste oben');
 // Gelände gleich bei zweitem Start
 ev(`kampFin(false)`);await wait(10);T(ev(`screen==='kamp'&&!META.kamp.slot`),'zurück zum Kampagnen-Bildschirm');
 ev(clk('[data-kstart="flussufer"]'));await wait(30);ev(clk('[data-khilfe="1"]'));await wait(20);
 T(J(`[...TERR].sort().join(';')+'#'+BOARD.length`)===terr1,'Gelände bei zwei Starts gleich');
 // geführter erster Bau
 for(let i=0;i<8&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(5)}
 T(ev(`state.kamp.g`)===0&&/neuen Mitbewohner/.test(d.getElementById('coach').textContent)&&!!d.querySelector('#hand .card.tutgo'),'Führung: Karte antippen, Nasenbär leuchtet (0.9917a)');
 ev(`state.selected=state.hand.indexOf('nasenbaer');render()`);await wait(5);
 T(/leuchtenden Felder/.test(d.getElementById('coach').textContent)&&d.querySelectorAll('#board polygon.tgo').length===1,'Führung: 1 leuchtendes Feld (Nasenbär)');
 const at=J(`kampAt()`);
 ev(`(()=>{const at=kampAt();for(let rot=0;rot<6;rot++)for(const[q,r]of BOARD){const c=placeCells('nasenbaer',rot,q,r);if(c&&c.map(x=>hk(...x)).sort().join('|')===at.slice().sort().join('|')){state.rot=rot;state.preview={q,r};return}}})();render()`);await wait(5);
 T(/Bauen/.test(d.getElementById('coach').textContent)&&d.getElementById('btnBuild').classList.contains('tutgo'),'Führung: 🔨 Bauen leuchtet');
 ev(clk('#btnBuild'));await wait(10);
 T(ev(`state.buildings.length`)===1&&ev(`state.kamp.bp`)===1&&/Baupunkte/.test(d.getElementById('coach').textContent),'erster Bau fertig: Häppchen zu Baupunkten');ev(clk('#coach [data-kbpok]'));await wait(5);
 T(ev(`state.kamp.g`)===1&&/Bauen Sie, wo Sie mögen/.test(d.getElementById('coach').textContent),'danach: zweiter Bau nur ein Satz');
 // Shop gesperrt + Hinweise aus
 T(ev(`hintOk(activeSlot(),'show')`)===false,'keine Erstmal-Hinweise in der Kampagne');
 ev(`state.pendingSeason=true;advance()`);await wait(5);
 T(ev(`state.phase`)!=='shop'&&ev(`state.season`)===1,'Shop gesperrt: nächste Jahreszeit direkt');
 // Speichern + Laden mitten im Zoo
 ev(`state.kamp.g=2;saveMeta()`);const store={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);store[k]=w.localStorage.getItem(k)}
 let dom2=neu(7,store),w2=dom2.window,d2=w2.document,ev2=x=>w2.eval(x);await wait(200);
 ev2(`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};screen='kamp';renderAll()`);await wait(10);
 T(/Weiterspielen/.test(d2.body.textContent)&&!!d2.querySelector('[data-kweiter]'),'nach Neustart: Weiterspielen auf dem Kampagnen-Bildschirm');
 ev2(`document.querySelector('[data-kweiter]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await wait(30);
 T(ev2(`!!state&&state.season===1&&state.buildings.length===1&&state.kamp&&state.kamp.id==='flussufer'&&TUTNOW`),'Zoo geht an derselben Stelle weiter');
 // 💡-Tipp: nach dem Ereignis und nur einmal
 ev(`state.kamp.tip=null;state.kamp.tipTag=null;state.kamp.tSh={};META.kamp.tips={};for(const id of Object.keys(TIPP_WIRKUNG))if(id!=='nasenbaer')META.kamp.tips[id]=1;state.buildings=state.buildings.filter(b=>baseK(b.key)!=='nasenbaer');state.phase='play';render()`);/* 0.9917a: erster Bau ist der Nasenbär */
 T(ev(`state.kamp.tip`)==null,'Tipp Nasenbär noch nicht (nicht gebaut)');
 ev(`const fc=BOARD.find(([q,r])=>fits(state.buildings,[[q,r]],'nasenbaer'));state.buildings.push({id:900,key:'nasenbaer',cells:[fc],lvl:1});render()`);
 T(ev(`state.kamp.tip`)==='nasenbaer'&&/Nasenbär hat ein Zuhause/.test(d.getElementById('coach').textContent),'💡 Tipp erscheint nach dem ersten Nasenbär-Bau');
 ev(clk('#coach [data-ktok]'));ev(`state.kamp.tipTag=null;render()`);
 T(ev(`state.kamp.tip`)==null,'Tipp kommt nur einmal');
 // Sterne auf konstruierten Brettern
 ev(`(()=>{const ok=k=>BOARD.find(([q,r])=>!TERR.get(hk(q,r))&&DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&!TERR.get(hk(q+a,r+c))));const A=ok();state.buildings=[{id:1,key:'bratwurst',cells:[A],lvl:1},...['warzenschweine','korallenriff','nasenbaer'].map((k,i)=>({id:2+i,key:k,cells:[[A[0]+DIRS[i][0],A[1]+DIRS[i][1]]],lvl:1}))];state.kamp.q=[];render()})()`);
 T(ev(`kampStarsNow()[1].p`)==='3/4 Arten'&&!ev(`kampStarsNow()[1].ok`),'Treffpunkt 3/4 noch nicht');
 ev(`(()=>{const A=state.buildings[0].cells[0];state.buildings.push({id:9,key:'gruen',cells:[[A[0]+DIRS[4][0],A[1]+DIRS[4][1]]],lvl:1},{id:10,key:'flamingos',cells:[[A[0]+DIRS[3][0],A[1]+DIRS[3][1]],[A[0]+2*DIRS[3][0],A[1]+2*DIRS[3][1]]],lvl:1});render()})()`);
 T(ev(`kampStarsNow()[1].ok`)&&!ev(`state.kamp.st[1]`)&&!ev(`(META.kamp.best.flussufer||[])[1]`)&&!ev(`state.kamp.q.length`),'Treffpunkt mit 4 Arten erfüllt, aber mitten im Zoo kein Stern (0.9914a)');
  ev(`state.kamp.q=[];state.season=3;state.day=3;state.phase='win';render()`);
 T(ev(`state.kamp.st[0]`)===1&&ev(`state.kamp.st[1]`)===1&&!ev(`state.kamp.st[2]`)&&ev(`kampSum()`)===2&&ev(`state.kamp.q[0].a`)==='sterne','★ Zoo geschafft + ★★ Treffpunkt am Ende, Sterne-Bildschirm zuerst');
 for(let i=0;i<12&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(3)}
 T(!!d.querySelector('[data-kexp="savanne"]'),'Expedition nach Zoo 1: Lebensraum wählen');
 ev(clk('[data-kexp="savanne"]'));await wait(5);
 T(ev(`META.kamp.exp&&META.kamp.exp.hab==='savanne'&&META.kamp.exp.zurueck==='regenwald'`),'Expedition gespeichert (Savanne, zurück in Zoo 3)');
 T(!!d.querySelector('[data-kfin]'),'Ende-Fenster mit „Zur Kampagne“');
 ev(clk('[data-kfin]'));await wait(10);
 T(ev(`screen`)==='kamp'&&/unterwegs: 🌾 Savanne, zurück in Regenwaldstation/.test(d.body.textContent)&&/2 \/ 36/.test(d.body.textContent),'Kampagnen-Bildschirm: 2/36, Expedition unterwegs');
 T(ev(`!!document.querySelector('[data-kstart="oase"]')`),'Zoo 2 nach ★ Flussufer startbar (seit 0.9913a)');
 // Wiederholen: schlechter → beste Sterne bleiben
 ev(clk('[data-kstart="flussufer"]'));await wait(30);ev(clk('[data-khilfe="0"]'));await wait(20);
 T(ev(`state.kamp.g`)===2,'Führung nur beim ersten Mal');
 ev(`state.kamp.q=[];state.phase='lost';render()`);
 for(let i=0;i<6&&ev(`state.kamp.q.length`);i++){ev(clk('[data-kq="1"]'));await wait(3)}
 T(!!d.querySelector('[data-kretry]')&&!d.querySelector('[data-kexp]'),'verloren: Nochmal-Knopf, keine Expedition');
 ev(clk('[data-kfin]'));await wait(10);
 T(J(`META.kamp.best.flussufer`).join()==='1,1,0','Wiederholen behält die besseren Sterne');
 // keine Highscores / Bestwerte
 T(ev(`(META.cscores||[]).length+(META.scores||[]).length`)===0,'keine Highscores');
 // Kampagnen-Karten nicht im echten Spiel
 T(ev(`isLocked('nasenbaer')&&isLocked('erdferkel')&&!buchKeys().includes('nasenbaer')&&!buchKeys().includes('seekuh')`),'Nasenbär/Exoten nicht in Kartenwahl/Zoo-Buch');
 ev(`META.kamp.best.flussufer=[1,1,1];META.kamp.best.oase=[1,1,1];kampSync()`);T(ev(`!isLocked('erdferkel')&&isLocked('seekuh')&&kampRw('c:karakal')`),'6 ★: Exoten Savanne+Wüste frei');
 ev(`delete META.kamp.best.oase;kampSync()`);
 // Exoten-Wirkungen
 ev(`state=null;META.active=0;META.slots[0]=${slot};enterCamp(0,true,'grund','z2');state.kamp=undefined`);await wait(20);
 T(ev(`typeof KARTEN_WIRKUNG.bonus.saiga==='function'&&CARDS.karakal.hab==='wueste'&&CARDS.nasenbaer.hab==='frei'&&!Object.keys(HAB).includes('frei')`),'Exoten-Daten, Nasenbär ohne Lebensraum');
 L('fertig');
}catch(e){L('FAIL Ausnahme',e&&e.stack||e)}process.exit(0)})();
