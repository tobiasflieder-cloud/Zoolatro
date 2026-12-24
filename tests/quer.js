// Querformat-Test (Playwright, echtes Chromium): Knöpfe in Fenstern im Querformat erreichbar und wirksam.
// Anlass: Im Querformat mit Seitenleiste (body.land3) zeichnete railRender die Zoo-Übersicht samt Knöpfen #mClose/#zlBack
// ein zweites Mal in die Leiste; der Klick-Handler hing am unsichtbaren Doppel, „Los geht's“ reagierte nicht.
//   node tests/quer.js                 -> prüft build/zoodeck.html bei 1280×800, 1600×900 und im Hochformat (Pixel 7)
//   ZF=pfad.html node tests/quer.js    -> anderer Stand;  V=1 -> ausführlich
// Ausgabe: ok / FAIL (Knopf verdeckt, doppelte id, Knopf ohne Wirkung, Ziel nicht erreicht) / HINWEIS (Platzierung, nur zur Info).
// Braucht Playwright mit Chromium (in der Claude-Umgebung vorinstalliert; sonst: npm i -D playwright && npx playwright install chromium).
const {chromium,devices}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(process.env.ZF||path.join(__dirname,'..','build','zoodeck.html'));
const BOT=require('fs').readFileSync(path.join(__dirname,'bot7.js'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),V=!!process.env.V;
const SEED=`{let S=4242;Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`;
async function seite(b,vp){const p=vp.dev?await (await b.newContext({...devices[vp.dev]})).newPage():await b.newPage({viewport:vp});p._errs=[];p.on('pageerror',e=>p._errs.push(e.message));await p.addInitScript(SEED);await p.goto(FILE);await p.waitForTimeout(600);
  await p.evaluate(()=>{for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};SCFAST=1});return p}
const zu=p=>p.evaluate(()=>String(screen)+'/'+String(modal)+'/'+(state?state.phase+':'+state.season+':'+state.day:''));
// alle sichtbaren Knöpfe in Fenster und Tutorial-Kasten: verdeckt? außerhalb? doppelte ids im ganzen Dokument?
async function pruefe(p,wo,seen){await p.evaluate(()=>Promise.race([Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,1500))])); // Öffnungs-Animation (pop) abwarten
  const r=await p.evaluate(()=>{const out={cov:[],aus:[],dup:[],fuss:[]};const c={};document.querySelectorAll('[id]').forEach(e=>c[e.id]=(c[e.id]||0)+1);out.dup=Object.keys(c).filter(k=>c[k]>1);
   const W=innerWidth,H=innerHeight;const ruecksetzen=()=>{for(const m of document.querySelectorAll('.modal,.overlay'))m.scrollTop=0;scrollTo(0,0);(document.scrollingElement||document.documentElement).scrollTop=0};ruecksetzen();
   for(const b of document.querySelectorAll('.modal>.tnav:last-child button,.modal>.shopbar:last-child button,.modal>.btn:last-child')){if(!b.offsetParent||b.disabled)continue;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,e=document.elementFromPoint(x,y);
     if(x<0||y<0||x>W||y>H||!(e&&(e===b||b.contains(e)))){const m=b.closest('.modal'),o=b.closest('.overlay'),R=e=>e?Math.round(e.getBoundingClientRect().top)+'–'+Math.round(e.getBoundingClientRect().bottom):'-';out.fuss.push((b.id?'#'+b.id+' ':'')+b.textContent.trim().slice(0,24)+' @'+Math.round(x)+','+Math.round(y)+' (Fenster '+R(m)+', Hintergrund '+R(o)+', Bildschirm 0–'+H+', scrollH '+(m&&m.scrollHeight)+')')}}for(const b of document.querySelectorAll('#modalRoot button, #coach button')){if(!b.offsetParent||b.disabled)continue;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,nm=(b.id?'#'+b.id+' ':'')+b.textContent.trim().replace(/\s+/g,' ').slice(0,24);
     const frei=()=>{const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>W||y>H)return'aus';const e=document.elementFromPoint(x,y);return e&&(e===b||b.contains(e))?'':(e?e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ')[0]:'?')};
     let f=frei();if(f){b.scrollIntoView({block:'center'});f=frei()} // in langen Fenstern erst hinscrollen, wie ein Spieler
     if(f==='aus')out.aus.push(nm+' @'+Math.round(x)+','+Math.round(y));else if(f)out.cov.push(nm+' von '+f)}
   ruecksetzen();return out});
  const key=wo.replace(/[0-9:]+$/,'');
  for(const d of r.dup){T(false,`${wo}: doppelte id #${d}`)}for(const c of r.cov)T(false,`${wo}: Knopf verdeckt: ${c}`);for(const c of r.fuss)T(false,`${wo}: Knopf der Fußzeile ohne Scrollen nicht sichtbar: ${c}`);
  for(const a of r.aus)if(!seen.has(key+a)){seen.add(key+a);L('HINWEIS',`${wo}: Knopf außerhalb des Bildschirms: ${a}`)}
  if(V)L('   geprüft',wo,await zu(p));return r}
// Klick wie ein Mensch; fängt ein anderes Element den Klick ab, gibt es einen HINWEIS und nach 4 s einen zweiten Versuch
// Besucherwunsch-Fenster am Tagesbeginn (#wishPop, ganzer Bildschirm): wie ein Spieler wegtippen, vorher dessen Knopf prüfen
async function wunschWeg(p){for(let j=0;j<4;j++){await p.waitForTimeout(150);const h=await p.$('#hintBox.on #hOk');if(!h||!await h.isVisible())break;await h.click({timeout:2000,force:true}).catch(()=>{});await p.waitForTimeout(250)}for(let i=0;i<3;i++){const w=await p.$('#wishPop button, #wishPop .btn, .bigpop [data-bpok], .popwin .btn');/* 0.94a: auch Zoo-Momente/„Neu im Zoo“ (.popwin) wegtippen */if(!w||!await w.isVisible())return;
  const frei=await w.evaluate(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!e&&(e===b||b.contains(e))});if(!frei)T(false,'Knopf im Besucherwunsch-Fenster verdeckt');
  await w.click({timeout:2000}).catch(x=>T(false,'Besucherwunsch-Fenster lässt sich nicht wegtippen'));await p.waitForTimeout(300)}}
const HW=new Set();const klick=async(p,sel)=>{if(!/wishPop/.test(sel))await wunschWeg(p);const e=await p.$(sel);if(!e||!await e.isVisible())return false;
  try{await e.click({timeout:1500})}catch(x){const m=/<([a-z]+)( id="[^"]*")?( class="[^"]*")?[^>]*>.*? intercepts pointer events/.exec(x.message);const w=m?m[0].replace(/>.*? intercepts.*/,'>'):'?';
    const k=sel+w;if(!HW.has(k)){HW.add(k);L('HINWEIS',`Klick auf ${sel} wird zuerst abgefangen von ${w}`)}if(/hintBox|hOk/.test(w))await wunschWeg(p);else await p.waitForTimeout(4000);try{await e.click({timeout:1500})}catch(y){T(false,`Klick auf ${sel} bleibt blockiert von ${w}`);return false}}
  await p.waitForTimeout(250);return true};
const klickText=async(p,re)=>{await wunschWeg(p);for(const e of await p.$$('button:not([disabled])')){if(re.test((await e.textContent()).trim())&&await e.isVisible()){try{await e.click({timeout:3000})}catch(x){T(false,`Klick auf „${(await e.textContent()).trim().slice(0,20)}“ blockiert: ${(/<[^>]*> intercepts/.exec(x.message)||['?'])[0]}`);return false}await p.waitForTimeout(250);return true}}return false};
// neuer Lauf über die echten Menüs bis zur Zoo-Übersicht
async function bisUebersicht(p,wo,seen){for(const re of[/^Spielen/,/Neuer Zoo/,/^Anlegen/,/^Lauf starten/,/Zufällig/,/^Weiter zum/,/^Stufe 1$/,/^▶ Mit Stufe 1 starten/])if(!await klickText(p,re)){T(false,`${wo}: Menü-Knopf ${re} fehlt (${await zu(p)})`);return false}
  // 0.79a: keine Einführung mit 3 Freischalt-Zielen mehr
  // 0.95a: jeder Lauf ist eine Weltreise: Ziel auf der Weltkarte antippen und losreisen (Belohnung ohne Zwischenschritt)
  if((await zu(p)).startsWith('creward/')){await p.evaluate(()=>{const r=runOf();(r.wrOpts||[]).forEach(o=>o.rw=null)});if(!await klick(p,'[data-wrsel]')){T(false,`${wo}: Weltkarte: kein Ziel antippbar`);return false}if(!await klick(p,'[data-wrgo]')){T(false,`${wo}: Weltkarte: Losreisen fehlt`);return false}await p.waitForTimeout(300);await wunschWeg(p)}
  if(await zu(p)!=='null/zoo/play:0:0'){T(false,`${wo}: Zoo-Übersicht fehlt (${await zu(p)})`);return false}await pruefe(p,wo+' Zoo-Übersicht',seen);return true}
(async()=>{const b=await chromium.launch();try{
 for(const vp of[{width:1280,height:800},{width:1600,height:900},{dev:'Pixel 7'}]){const wo=vp.dev?'Handy '+vp.dev:vp.width+'×'+vp.height,seen=new Set();
  // 1) Neuer Lauf: Übersicht → „Los geht's“ → erster Spieltag
  let p=await seite(b,vp);L('==',wo,'body:',await p.evaluate(()=>{applyView();return document.body.className}));
  if(await bisUebersicht(p,wo,seen)){await klick(p,'#mClose');T(await zu(p)==='null/null/play:0:0',`${wo}: neuer Lauf über die Zoo-Übersicht bis zum ersten Spieltag (${await zu(p)})`)}
  // 2) Menü ☰ und Zoo-Übersicht im laufenden Spiel öffnen und schließen
  for(const [sel,name,zu1] of[['#btnHelp','Menü ☰','#mClose'],['[data-ev="zoo"]','Zoo-Übersicht im Spiel','#mClose'],['#btnDeck','Deck','#mClose']]){
   if(!await klick(p,sel)){T(false,`${wo}: ${name} lässt sich nicht öffnen`);continue}const m=await p.evaluate(()=>modal);await pruefe(p,`${wo} ${name}`,seen);
   const ok=await klick(p,zu1)||await klickText(p,/Schließen|Zurück|Weiterspielen|^✕$/);T(ok&&await p.evaluate(()=>!modal),`${wo}: ${name} (${m}) schließt`)}
  // 2b) Winter-Wahl mit Winter-Tipp: der einzige Tipp, der bei offenem Fenster erscheint (oben), darf nichts verdecken; andere Tipps warten
  await p.evaluate(()=>{const sl=hintSlot();sl.hints=sl.hints||{};delete sl.hints.winter;META.noHints=0;state.hintNow=null;state.zl.inspOpts=['essen','koenig'];modal='inspPick';renderAll()});await p.waitForTimeout(300);
  T(/on/.test(await p.evaluate(()=>{const e=document.getElementById('hintBox');return e?e.className+' '+e.dataset.h:''}))&&await p.evaluate(()=>document.getElementById('hintBox').dataset.h==='winter'),`${wo}: Winter-Tipp erscheint in der Winter-Wahl`);
  await pruefe(p,wo+' Winter-Wahl mit Tipp',seen);
  await p.evaluate(()=>{const sl=hintSlot();sl.hints.winter=1;state.hintNow=null;state.zl.inspOpts=null;modal=null;renderAll()});
  // 3) Spielablauf bis in den Sommer: Kartenwahl, Tagesbilanz, Jahreszeit-Ende, Shop (Bot baut, Knöpfe werden geklickt)
  await p.evaluate(()=>{window._r=[render,renderModal,saveMeta,renderAll]});
  await p.evaluate(BOT+';BOT.zl=true;BOT.cur={zoos:[],built:0,cd:{},picked:{},specs:[],progs:[]}').catch(e=>L('FAIL bot',e.message));
  await p.evaluate(()=>{[render,renderModal,saveMeta,renderAll]=window._r});
  const geprueft=new Set();let g=0;
  while(g++<80){const z=await zu(p),ph=z.split('/')[2].split(':')[0];if(/^null\/null\/play:1:/.test(z)){T(true,`${wo}: Sommer erreicht (Kartenwahl, Jahreszeit-Ende und Shop per Klick)`);break}
   if(ph==='play'&&z.split('/')[1]==='null'){await p.evaluate(()=>{botDay();render()});await klick(p,'#btnEnd');for(let i=0;i<40&&(await zu(p)).includes('scoring');i++)await p.waitForTimeout(100);continue}
   const ort=wo+' '+(z.split('/')[1]!=='null'?'Fenster '+z.split('/')[1]:'Phase '+ph);if(!geprueft.has(ort)){geprueft.add(ort);await pruefe(p,ort,seen)}
   if(ph==='review'){if(!await klick(p,'#btnEnd')){T(false,`${ort}: Tagesbilanz ▶ fehlt`);break}}
   else if(ph==='draft'){await wunschWeg(p);const vor=await p.evaluate(()=>JSON.stringify([state.offer,state.deck.length,state.phase]));const c=await p.$$('#modalRoot [data-pick]');if(!c.length){T(false,`${ort}: keine Karte zum Wählen`);break}await c[0].click({timeout:3000}).catch(x=>T(false,`${ort}: Karte nicht klickbar`));await p.waitForTimeout(250);if(await p.evaluate(()=>JSON.stringify([state.offer,state.deck.length,state.phase]))===vor){T(false,`${ort}: Kartenwahl reagiert nicht`);break}}
   else if(ph==='seasonWon'){if(!await klickText(p,/Weiter|Shop|Kartenwahl|weiter/)){await p.evaluate(()=>{state.pendingSeason=true;nextDraft();render()})}}
   else if(ph==='shop'){for(const t of['run','umb','more']){if(await klick(p,`[data-shtab="${t}"]`))await pruefe(p,`${wo} Shop-Reiter ${t}`,seen)}
     const ok=await klick(p,'#mLeave');T(ok,`${wo}: Shop „Weiter zum …“ klickbar`);if(!ok)break}
   else if(ph==='lost'||ph==='win'){L('HINWEIS',`${wo}: Lauf endete (${z})`);break}
   else{await p.waitForTimeout(150)}
   if(g===80)T(false,`${wo}: Sommer nicht erreicht (${z})`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler: ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 4) Zurück in der Zoo-Übersicht
  p=await seite(b,vp);if(await bisUebersicht(p,wo+' (Zurück)',new Set())){await klick(p,'#zlBack');T((await zu(p)).startsWith('cdeck/'),`${wo}: „◂ Zurück“ in der Zoo-Übersicht führt zur Stufenwahl (${await zu(p)})`)}await p.close();
  // 5) Tutorial: Häppchen und Bau-Schritte im Querformat
  p=await seite(b,vp);await p.evaluate(()=>{screen='tut';screenArg={};renderAll()});if(!await klick(p,'[data-tutch]')){T(false,`${wo}: Tutorial startet nicht`)}
  else if(await pruefe(p,`${wo} Tutorial-Weltkarte`,seen),!await klick(p,'[data-wrgo]')){T(false,`${wo}: Tutorial-Weltkarte: „Nach Pantanal reisen“ fehlt`)}
  else{let n=0;for(let i=0;i<14;i++){const st=await p.evaluate(()=>state&&state.tut?state.tut.ch+':'+state.tut.i:'-');await pruefe(p,`${wo} Tutorial ${st}`,seen);
     if(await klick(p,'#tutMore')||await klick(p,'#tutBtn')||await klick(p,'[data-gstep]')){n++;continue}
     const S=await p.evaluate(()=>{const s=tutStep();return s&&s.only&&s.only!=='-'&&s.at?{only:s.only,at:s.at}:null});if(!S)break;
     await p.evaluate(S=>{const i=state.hand.indexOf(S.only);selectCard(i);const rot=tutRotFor(S.only,S.at);state.rot=rot;for(const[q,r]of BOARD){const c=placeCells(S.only,rot,q,r);if(c&&tutCellsEq(c,S.at)){state.preview=previewAt({q,r});render();break}}},S);
     await pruefe(p,`${wo} Tutorial-Vorschau ${st}`,seen);for(let k=0;k<6&&await klick(p,'#tutMore');k++);if(!await klick(p,'#btnBuild')){T(false,`${wo}: Tutorial 🔨 nicht klickbar (${st})`);break}n++}
   const jetzt=await p.evaluate(()=>state.tut&&state.tut.ch+':'+state.tut.i);T(jetzt==='z1fr:5',`${wo}: Tutorial-Knöpfe reagieren bis zum ersten Tagesende (${n} Klicks, Schritt ${jetzt})`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler: ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 5b) 0.9903a: Tutorial Zoo 2 (Europa): Häppchen mit großer Karte, Zoo-/Profil-Fenster, Merkmal-Band in der Vorschau (Bild nach build/)
  p=await seite(b,vp);await p.evaluate(()=>{screen='tut';screenArg={};renderAll();startGuide();const r=runOf();r.zoo=1;r.wrOpts=null;r.reward={step:'wr'};screenArg=r.reward;renderScreen()});
  if(!await klick(p,'[data-wrgo]'))T(false,`${wo}: Tutorial Zoo 2: Weltkarte ohne Europa-Knopf`);else{await p.waitForTimeout(500);for(let k=0;k<3;k++){const bp=await p.$('.bigpop button');if(!bp)break;await bp.click();await p.waitForTimeout(150)}let st='',ok=false;
   for(let i=0;i<40;i++){st=await p.evaluate(()=>state.tut?state.tut.ch+':'+state.tut.i+'.'+(state.tut.k||0):'-');if(!await p.evaluate(()=>!!modal))await pruefe(p,`${wo} Tutorial Zoo 2 ${st}`,seen); // offenes Zoo-/Profil-Fenster verdeckt Jasper absichtlich
     const S=await p.evaluate(()=>{const s=tutStep();return s?{only:s.only,at:s.at||null,glow:tutGlowAll(s)}:null});if(!S)break;
     if(await klick(p,'#tutMore')||await klick(p,'#tutBtn'))continue;
     if(S.glow.includes('.zoob')){if(await p.evaluate(()=>modal==='zoo'))await klick(p,'#mClose');else await klick(p,'.zoob');continue}
     if(S.glow.includes('btnProf')){if(await p.evaluate(()=>modal==='prof'))await p.evaluate(()=>{modal=null;render()});else await klick(p,'#btnProf');continue}
     if(S.only&&S.only!=='-'&&S.at){await p.evaluate(S=>{const i=state.hand.indexOf(S.only);selectCard(i);const rot=tutRotFor(S.only,S.at);state.rot=rot;for(const[q,r]of BOARD){const c=placeCells(S.only,rot,q,r);if(c&&tutCellsEq(c,S.at)){state.preview=previewAt({q,r});render();break}}},S);
       if(S.only==='popcorn'){const B=await p.evaluate(()=>{const t=[...document.querySelectorAll('#board .mbtag')].map(g=>{const r=g.getBoundingClientRect();return{k:g.dataset.band,t:g.textContent,w:r.width,h:r.height,x:r.left,y:r.top}});return t});
         const sh=B.filter(x=>x.k==='show');T(sh.length>=1&&/×1,4/.test(sh[0].t),`${wo}: Tutorial Zoo 2: oranges Band Affeninsel–Popcornstand mit ×1,4 (${B.map(x=>x.k+' '+x.t).join(', ')})`);
         if(sh.length&&sh[0].h<7)T(false,`${wo}: Band-Schild zu klein (${sh[0].h.toFixed(1)} px hoch)`);
         for(let a=0;a<B.length;a++)for(let c=a+1;c<B.length;c++){const u=B[a],v=B[c];if(u.x<v.x+v.w&&v.x<u.x+u.w&&u.y<v.y+v.h&&v.y<u.y+u.h)T(false,`${wo}: Band-Schilder überlappen (${u.t} / ${v.t})`)}
         await p.screenshot({path:require('path').join(__dirname,'..','build','quer-baender-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')});ok=true;break}
       for(let k=0;k<6&&await klick(p,'#tutMore');k++);if(!await klick(p,'#btnBuild')){T(false,`${wo}: Tutorial Zoo 2 🔨 nicht klickbar (${st})`);break}continue}
     break}
   T(ok,`${wo}: Tutorial Zoo 2 bis zum Popcornstand mit Band (Schritt ${st})`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (Tutorial Zoo 2): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 6) 0.77a Zoo-Buch: vom Startbildschirm öffnen, alle Reiter antippen, keine Querverschiebung, Zurück
  p=await seite(b,vp);await p.evaluate(()=>{META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;screen='title';screenArg={};modal=null;renderAll()});
  if(!await klick(p,'[data-go="buch"]'))T(false,`${wo}: Zoo-Buch-Knopf fehlt`);else{const tabs=await p.evaluate(()=>[...document.querySelectorAll('.bktabs [data-tab]')].map(b=>b.dataset.tab));let n=0;
   for(const t of tabs){if(await klick(p,`.bktabs [data-tab="${t}"]`)&&await p.evaluate(t=>{const b=document.querySelector(`.bktabs [data-tab="${t}"]`);return!!b&&b.classList.contains('on')},t))n++;
     const qx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(qx>2)T(false,`${wo}: Zoo-Buch Reiter ${t} breiter als der Bildschirm (${qx} px)`)}
   T(n===tabs.length&&n>=5,`${wo}: Zoo-Buch: alle ${tabs.length} Reiter antippbar`);await klick(p,'.bar2 [data-go="title"]');T((await zu(p)).startsWith('title/'),`${wo}: Zoo-Buch „Zurück“ führt zum Startbildschirm`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (Zoo-Buch): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 7) 0.78a Feedback-Kasten nach einem verlorenen Lauf: alles erreichbar, keine Querverschiebung, Überspringen wirkt
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.fbOff=0;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);const sl=activeSlot();state.phase='lost';sl.run.game=null;state=null;modal=null;endRun(false)});await p.waitForTimeout(300);
  if(!await p.$('.fbbox'))T(false,`${wo}: Feedback-Kasten fehlt`);else{let ok=0;for(const sel of['[data-fbs="5"]','[data-fbd="passt"]','#fbTxt','#fbInc','[data-fbsend]','[data-fbskip]','[data-fboff]']){const e=await p.$(sel);if(!e)continue;await e.scrollIntoViewIfNeeded();
     const frei=await e.evaluate(b=>{const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,el=document.elementFromPoint(x,y);return x>=0&&x<=innerWidth&&!!el&&(el===b||b.contains(el))});if(frei)ok++;else T(false,`${wo}: Feedback-Kasten: ${sel} verdeckt`)}
   T(ok===7,`${wo}: Feedback-Kasten: alle 7 Bedienelemente erreichbar`);const qx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(qx>2)T(false,`${wo}: Feedback-Kasten breiter als der Bildschirm (${qx} px)`);
   await klick(p,'[data-fbskip]');T(!await p.$('.fbbox')&&(await zu(p)).startsWith('summary/'),`${wo}: Feedback „Überspringen“ führt zur Zusammenfassung`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (Feedback): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 8) 0.80a: Enthüllung, „Alles zurücksetzen“-Fenster, Felsen antippen mit Sprengmeisterin
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;
    flOf(activeSlot()).wasserGeh=149;flBuilt({key:Object.keys(CARDS).find(k=>CARDS[k].cat==='gehege'&&CARDS[k].hab==='wasser'&&!CARDS[k].ms&&!fsLocked(k)),cells:[]},1);render()});await p.waitForTimeout(300);
  {const ok=await p.$('#fsRevPop [data-bpok]');if(!ok)T(false,`${wo}: Enthüllung fehlt`);else{await ok.scrollIntoViewIfNeeded();const fr=await ok.evaluate(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!e&&(e===b||b.contains(e))});
    T(fr,`${wo}: Enthüllung „Neu entdeckt“: Weiter erreichbar`);await ok.click();await p.waitForTimeout(200);T(!await p.$('#fsRevPop'),`${wo}: Enthüllung lässt sich schließen`)}}
  await p.evaluate(()=>{modal='help';render()});await p.waitForTimeout(250);
  if(!await klick(p,'#mReset'))T(false,`${wo}: „Alles zurücksetzen“ fehlt im Menü`);else{
    for(const[sel,nx]of[['[data-rs="2"]',1],['[data-rs="0"]',0]]){const e=await p.$('#resetPop '+sel);if(!e){T(false,`${wo}: Zurücksetzen-Fenster: ${sel} fehlt`);break}
      const fr=await e.evaluate(b=>{const r=b.getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&!!el&&(el===b||b.contains(el))});if(!fr)T(false,`${wo}: Zurücksetzen-Fenster: ${sel} verdeckt`);
      if(nx){const g=await p.$('#resetPop [data-rs="go"]');T(!g,`${wo}: „LÖSCHEN“ erst in der 2. Abfrage`)}await e.click();await p.waitForTimeout(200);if(nx)T(!!await p.$('#resetPop [data-rs="go"]'),`${wo}: Zurücksetzen: 2. Abfrage mit LÖSCHEN`)}
    T(!await p.$('#resetPop')&&await p.evaluate(()=>!!localStorage.getItem(SAVE_KEY)),`${wo}: Zurücksetzen abbrechen löscht nichts`)}
  await p.evaluate(()=>{modal=null;state.phase='play';state.spec=['spreng'];runOf().spec=['spreng'];syncCtx();const free=BOARD.filter(([q,r])=>!TERR.get(hk(q,r))&&!state.buildings.some(b=>b.cells.some(c=>c[0]===q&&c[1]===r)));
    let rk=BOARD.find(([q,r])=>TERR.get(hk(q,r))==='block');if(!rk){rk=free[5];TERR.set(hk(...rk),'block')}window._rk=rk;const k=Object.keys(CARDS).find(x=>CARDS[x].cat==='gehege'&&!CARDS[x].ms&&SHAPES[CARDS[x].shape].cells.length===1&&!fsLocked(x)&&(CARDS[x].hab==='wasser'||CARDS[x].hab==='savanne'));
    state.hand=[k];state.selected=0;state.preview=null;state.rot=0;render()});await p.waitForTimeout(250);
  {const rk=await p.evaluate(()=>window._rk),el=await p.$(`#board polygon.block`);if(!el)T(false,`${wo}: kein Felsen auf dem Feld`);else{const bb=await p.evaluate(rk=>{const pts=[...document.querySelectorAll('#board polygon.block')];const[x,y]=px(...rk);const svg=document.getElementById('board');const pt=svg.createSVGPoint();pt.x=ROT?-y:x;pt.y=ROT?x:y;const m=svg.getScreenCTM();const s=pt.matrixTransform(m);return{x:s.x,y:s.y}},rk);
    await p.mouse.click(bb.x,bb.y);await p.waitForTimeout(250);const pv=await p.evaluate(()=>state.preview&&[state.preview.q,state.preview.r]);T(!!pv&&pv[0]===rk[0]&&pv[1]===rk[1],`${wo}: Felsen antippen (Sprengmeisterin) setzt die Vorschau (${JSON.stringify(pv)} / ${JSON.stringify(rk)})`)}}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.80a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 9) 0.81a: Aufstellung am Zähler und Detail-Fenster
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.infoProg=null;
    const k=Object.keys(CARDS).find(x=>CARDS[x].cat==='gehege'&&!CARDS[x].ms&&SHAPES[CARDS[x].shape].cells.length===1&&!fsLocked(x)&&CARDS[x].hab==='wasser');const fr=BOARD.filter(([q,r])=>!TERR.get(hk(q,r)));
    state.buildings=[{id:901,key:k,cells:[fr[3]],lvl:1},{id:902,key:k,cells:[fr[4]],lvl:2}];const r=scoreZoo(state.buildings);state.yday={A:r.A,S:r.S,total:r.total,auf:aufOf(r)};state.phase='review';state.info=902;render()});await p.waitForTimeout(300);
  for(const c of['#cA','#cS']){if(!await klick(p,c)){T(false,`${wo}: Zähler ${c} nicht antippbar`);continue}const pop=await p.$('#aufPop');T(!!pop,`${wo}: Aufstellung an ${c} öffnet`);
    if(pop){const bb=await pop.boundingBox(),vw=await p.evaluate(()=>innerWidth);T(bb.x>=0&&bb.x+bb.width<=vw+1,`${wo}: Aufstellung ${c} im Bildschirm`)}await p.mouse.click(5,5);await p.waitForTimeout(150);T(!await p.$('#aufPop'),`${wo}: Aufstellung schließt beim Tippen daneben`)}
  if(!await klick(p,'#info [data-det]'))T(false,`${wo}: Details-Knopf fehlt`);else{const x=await p.$('#detSheet [data-dsx]');T(!!x&&!!await p.$('#detSheet .dtcalc'),`${wo}: Detail-Fenster mit Rechnung`);
    if(x){const fr=await x.evaluate(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!e&&(e===b||b.contains(e))});T(fr,`${wo}: ✕ im Detail-Fenster erreichbar`);
      const qx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(qx>2)T(false,`${wo}: Detail-Fenster breiter als der Bildschirm (${qx} px)`);await x.click();await p.waitForTimeout(150);T(!await p.$('#detSheet'),`${wo}: Detail-Fenster schließt`)}}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.81a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 10) 0.82a: Futter verteilen: Zeilen überlappen nicht, Gruppen-Überschrift lesbar (Hintergrund nicht cremefarben)
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.phase='shop';openShop();state.shopSub='feed';state.feedF='kf';modal='shop';render()});await p.waitForTimeout(400);
  {const r=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#modalRoot .drows .drow')].map(e=>e.getBoundingClientRect()),hs=[...document.querySelectorAll('#modalRoot .drows .drh')];let ov=0;for(let i=1;i<rows.length;i++)if(rows[i].top<rows[i-1].bottom-1)ov++;
      const L=c=>{const m=c.match(/[\d.]+/g).map(Number);return(.2126*m[0]+.7152*m[1]+.0722*m[2])/255},bg=e=>{for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x).backgroundColor;if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c))return c}return'rgb(0,0,0)'};
      const h=hs[0],con=h?Math.abs(L(getComputedStyle(h).color)-L(bg(h))):1;return{n:rows.length,ov,con,h:!!h}});
    T(r.n>0&&r.ov===0,`${wo}: Futter verteilen: ${r.n} Zeilen ohne Überlappung`);if(r.h)T(r.con>.35,`${wo}: Gruppen-Überschrift lesbar (Kontrast ${r.con.toFixed(2)})`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.82a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 11) 0.84a: Flusstal ohne Zoom: auch mit verschobener Ansicht und großem/kleinem Info-Feld bleiben alle Felder sichtbar (nicht an der Bildkante abgeschnitten)
  if(vp.dev){p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);const r=runOf();r.maps={0:'flusstal'};r.plan=null;r.game=null;state=null;startZoo();modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;ZOOM=null;
    const k=Object.keys(CARDS).find(x=>CARDS[x].cat==='gehege'&&!CARDS[x].ms&&SHAPES[CARDS[x].shape].cells.length===1);const fr=BOARD.filter(([q,r])=>!TERR.get(hk(q,r)));state.buildings=[{id:1,key:k,cells:[fr[0]],lvl:1}];render()});
   let bad=0,tot=0;for(const info of[null,1])for(const sh of[0,-25,25]){await p.evaluate(([i,s])=>{state.info=i;render();SHIFT=s;panView()},[info,sh]);await p.waitForTimeout(250);
     const r=await p.evaluate(()=>{const inf=document.getElementById('info').getBoundingClientRect(),act=document.querySelector('.actions').getBoundingClientRect(),area=document.querySelector('.boardarea').getBoundingClientRect();let n=0,h=0;
       for(const c of document.querySelectorAll('#board polygon[data-q]')){const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(y<inf.bottom||y>act.top||y<area.top||y>area.bottom)continue;n++;const e=document.elementFromPoint(x,y);if(!(e&&e.closest('#board')))h++}return{n,h}});tot+=r.n;bad+=r.h}
   T(bad===0&&tot>0,`${wo}: Flusstal (Hochformat, Info klein/groß, verschoben): alle ${tot} Felder sichtbar`);
   if(p._errs.length)T(false,`${wo}: Seitenfehler (0.84a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
  // 12) 0.85a: 🌍 Weltreise – Kontinent-Wahl vor Zoo 1 und Willkommen-Einblendung: nichts überlappt, nichts breiter als der Bildschirm, Knöpfe erreichbar
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=1;META.klassik=(1)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1)});await p.waitForTimeout(400);
  {const r=await p.evaluate(()=>{const svg=document.querySelector('svg.wrworld'),sb=svg&&svg.getBoundingClientRect(),pins=[...document.querySelectorAll('.wpin')];let out=0;for(const e of pins){const q=e.getBoundingClientRect();if(!sb||q.left<sb.left-1||q.right>sb.right+1||q.top<sb.top-1||q.bottom>sb.bottom+1)out++}
      return{n:pins.length,out,svg:!!sb&&sb.width>200,qx:document.documentElement.scrollWidth-innerWidth,scr:screen,step:screenArg&&screenArg.step}});
    T(r.scr==='creward'&&r.step==='wr'&&r.n===3&&r.svg,`${wo}: Weltreise: Weltkarte vor Zoo 1 mit ${r.n} Zielen`);T(r.out===0,`${wo}: Punkte auf der Karte nicht abgeschnitten (${r.out})`);if(r.qx>2)T(false,`${wo}: Weltkarte breiter als der Bildschirm (${r.qx} px)`)}
  if(!await klick(p,'.wpin[data-wrsel="1"]'))T(false,`${wo}: Punkt auf der Karte nicht antippbar`);
  {const r=await p.evaluate(()=>{const c=document.querySelector('.wrc');if(!c)return null;const R=c.getBoundingClientRect();let out=0;for(const e of c.querySelectorAll('.wrmap svg,.wrnm,.wrnat,.wrnt,.wrbox,.wrlv,.wrbt')){const q=e.getBoundingClientRect();if(q.right>R.right+1||q.left<R.left-1)out++}return{out,sel:screenArg.wrSel}});
    T(!!r&&r.sel===1&&r.out===0,`${wo}: gewähltes Ziel mit Vorschau unter/neben der Karte (${r&&r.out})`)}
  {const g=await p.$('[data-wrgo]');T(!!g&&!await g.isDisabled(),`${wo}: Reise-Knopf nach Auswahl aktiv`);if(g){await g.scrollIntoViewIfNeeded();const fr=await g.evaluate(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!e&&(e===b||b.contains(e))});T(fr,`${wo}: Reise-Knopf erreichbar`);await g.click();await p.waitForTimeout(300)}}
  await p.evaluate(()=>{modal=null;render()});await p.waitForTimeout(400);
  {const r=await p.evaluate(()=>{const P=document.getElementById('rulePop');if(!P)return null;const c=P.querySelector('.wpc').getBoundingClientRect(),k=[...P.querySelectorAll('.wpc>*')].map(e=>e.getBoundingClientRect());let ov=0;for(let i=1;i<k.length;i++)if(k[i].top<k[i-1].bottom-1)ov++;
      const b=P.querySelector('[data-bpok]').getBoundingClientRect(),e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return{t:P.textContent.slice(0,40),ov,in:c.left>=0&&c.right<=innerWidth+1&&c.top>=-1&&c.bottom<=innerHeight+1,btn:!!e&&!!e.closest('[data-bpok]')}});
    T(!!r&&/Willkommen/.test(r.t),`${wo}: Willkommen-Einblendung beim Zoo-Start`);if(r){T(r.ov===0&&r.in,`${wo}: Willkommen-Einblendung im Bildschirm, ohne Überlappung`);T(r.btn,`${wo}: „Los geht’s“ erreichbar`)}}
  await wunschWeg(p);T(await p.evaluate(()=>!document.getElementById('rulePop')&&!state.ruleIntro),`${wo}: Willkommen-Einblendung schließt`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.85a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()
  // 13) 0.86a: Zoo-Menü (Dieser Zoo, Chips, Dein Stand) und „📖 Regeln“: nichts breiter als der Bildschirm, Kacheln ohne Überlappung, Knöpfe wirken, keine doppelten ids (auch mit Seitenleiste)
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=1;META.klassik=(1)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);screenArg.wrSel=0;runOf().wrOpts[0].rw=null;wrGo(runOf(),screenArg,0);state.ruleIntro=0;state.wishIntro=0;modal='zoo';ZRULES=0;render()});await p.waitForTimeout(400);
  {const r=await p.evaluate(()=>{const M=document.querySelector('#modalRoot .modal');if(!M)return null;const t=[...M.querySelectorAll('.ztl,.zdt')].map(e=>e.getBoundingClientRect());let ov=0;for(let i=1;i<t.length;i++)if(t[i].top<t[i-1].bottom-1)ov++;
      const mr=M.getBoundingClientRect();let out=0;for(const e of M.querySelectorAll('.ztl,.zdt,.zch,.zst,.zdv')){const q=e.getBoundingClientRect();if(q.right>mr.right+1||q.left<mr.left-1)out++}
      return{n:t.length,ov,out,qx:document.documentElement.scrollWidth-innerWidth,sec:/Dieser Zoo/.test(M.textContent)&&/Dein Stand/.test(M.textContent)}});
    T(!!r&&r.sec&&r.n>=6,`${wo}: Zoo-Menü mit „Dieser Zoo“ und „Dein Stand“ (${r&&r.n} Zeilen)`);if(r){T(r.ov===0&&r.out===0,`${wo}: Zoo-Menü ohne Überlappung (${r.ov}/${r.out})`);if(r.qx>2)T(false,`${wo}: Zoo-Menü breiter als der Bildschirm (${r.qx} px)`)}}
  await pruefe(p,wo+' Zoo-Menü',seen);
  if(!await klick(p,'#modalRoot .zdt summary'))T(false,`${wo}: Stand-Zeile nicht aufklappbar`);else T(await p.evaluate(()=>!!document.querySelector('#modalRoot .zdt[open] .zdx')),`${wo}: Stand-Zeile klappt auf`);
  T(await klick(p,'#mClose')&&await p.evaluate(()=>!modal),`${wo}: Zoo-Menü schließt`);
  // 0.93a: Profil-Knopf in der Kopfleiste (kein Umbruch, antippbar), Profil-Fenster mit 3 Reitern, Regeln-Reiter (statt „📖 Regeln“ im Zoo-Menü)
  {const r=await p.evaluate(()=>{const T0=document.querySelector('.top'),B=document.getElementById('btnProf');if(!T0||!B||B.hidden)return null;const H=document.getElementById('btnHelp').getBoundingClientRect(),tops=[B,document.getElementById('btnHelp')].map(e=>Math.round(document.body.classList.contains('land')?e.getBoundingClientRect().left:e.getBoundingClientRect().top)) /* 0.9916a: im Querformat untereinander in der linken Leiste */,q=B.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
      return{spread:Math.max(...tops)-Math.min(...tops),hit:!!e&&B.contains(e),in:q.left>=0&&q.right<=innerWidth+1}});
    T(!!r&&r.hit&&r.in&&r.spread<=4,`${wo}: Profil-Knopf in der Kopfleiste antippbar, in einer Reihe mit ☰ (${r?r.spread:'-'} px)`)}
  if(!await klick(p,'#btnProf'))T(false,`${wo}: Profil-Knopf nicht antippbar`);else{T(await p.evaluate(()=>modal==='prof'&&document.querySelectorAll('[data-proft]').length===3),`${wo}: Profil-Fenster mit 3 Reitern`);await pruefe(p,wo+' Profil-Fenster',seen);
    for(const t of['deck','regeln']){if(!await klick(p,`[data-proft="${t}"]`))T(false,`${wo}: Profil-Reiter ${t} nicht antippbar`);else{const q=await p.evaluate(()=>({qx:document.documentElement.scrollWidth-innerWidth,sc:(()=>{const M=document.querySelector('#modalRoot .modal');return!!M&&(M.scrollHeight<=M.clientHeight+1||getComputedStyle(M).overflowY!=='visible')})()}));T(q.qx<=2&&q.sc,`${wo}: Profil-Reiter ${t}: passt in die Breite, Fenster scrollt`)}}
    T(await klick(p,'#mClose')&&await p.evaluate(()=>!modal),`${wo}: Profil-Fenster schließt`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.86a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()
  // 14) 0.87a: Arktis-Zone liegt beim Start oben auf dem Bildschirm (auch gedreht) und bleibt beim Drehen des Geräts dieselbe
  for(const mk of['huegel','bucht','zerkluftet']){p=await seite(b,vp);await p.evaluate(mk=>{META.noHints=1;META.klassik=1;META.wr=0;META.klassik=(0)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1}};META.lastSlot=0;META.active=0;screen=null;
      enterCamp(0,true,'grund','z2',['arktis','wasser','savanne'],NOPROF,1);const r=runOf();r.maps={0:mk};r.plan=null;r.game=null;state=null;startZoo();modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;ZOOM=null;render()},mk);await p.waitForTimeout(300);
    const z=await p.evaluate(()=>{const cy=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2};const all=[...document.querySelectorAll('#board polygon[data-q]')].map(cy).sort((a,b)=>a-b),m=(all[(all.length-1)>>1]+all[all.length>>1])/2,zn=[...document.querySelectorAll('#board .znorth')].map(cy);return{rot:ROT,n:zn.length,bad:zn.filter(y=>y>m+2).length,N:JSON.stringify(state.north)}});
    T(z.n>0&&z.bad===0,`${wo}: ${mk}${z.rot?' (gedreht)':''}: Arktis-Zone oben auf dem Bildschirm (${z.n} Felder, ${z.bad} unten)`);
    const vs=p.viewportSize();if(vs){await p.setViewportSize({width:vs.height,height:vs.width});await p.waitForTimeout(500);T(await p.evaluate(()=>JSON.stringify(state.north))===z.N,`${wo}: ${mk}: Zone bleibt nach dem Drehen gleich`);await p.setViewportSize(vs)}
    if(p._errs.length)T(false,`${wo}: Seitenfehler (0.87a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
  // 15) 0.89a: Umbau-Fenster (erst „Einsetzen“ löst aus) und Stufen-Kasten in der Profilwahl
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.klassik=(0)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,z2:{st:{grund:3},ch:{}}};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;const inv=umbInv();inv.length=0;inv.push('bauplan');state.umbOpen=true;render()});await p.waitForTimeout(300);
  if(!await klick(p,'[data-umbuse="0"]'))T(false,`${wo}: Umbau in der Ablage nicht antippbar`);
  {const r=await p.evaluate(()=>{const P=document.getElementById('umbConfPop');if(!P)return null;const c=P.querySelector('.wpc').getBoundingClientRect(),bt=[...P.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return!!e&&b.contains(e)});return{in:c.left>=0&&c.right<=innerWidth+1&&c.top>=-1&&c.bottom<=innerHeight+1,bt,n:umbInv().length}});
    T(!!r&&r.in&&r.bt.length===2&&r.bt.every(Boolean)&&r.n===1,`${wo}: Umbau-Fenster im Bildschirm, beide Knöpfe erreichbar, noch nichts verbraucht`)}
  {let ok=true;try{await p.click('#umbConfPop [data-bpok]',{timeout:3000})}catch(e){ok=false}await p.waitForTimeout(200);T(ok&&await p.evaluate(()=>umbInv().length===0&&!document.getElementById('umbConfPop')),`${wo}: „Einsetzen“ löst den Umbau aus`)} // direkt klicken: klick() tippt Einblendungen sonst selbst weg
  await p.evaluate(()=>{state=null;screen='cdeck';screenArg={slot:0,zl:'z2',habs:['wasser','savanne','wueste'],prof:NOPROF};renderAll()});await p.waitForTimeout(200);
  if(!await klick(p,'[data-stsel="grund:3"]'))T(false,`${wo}: Stufe nicht antippbar`);
  {const r=await p.evaluate(()=>{const B=document.querySelector('.stbox');if(!B)return null;const q=B.getBoundingClientRect();return{scr:screen,in:q.left>=0&&q.right<=innerWidth+1,qx:document.documentElement.scrollWidth-innerWidth}});
    T(!!r&&r.scr==='cdeck'&&r.in&&r.qx<=2,`${wo}: Stufen-Kasten erscheint, startet nichts, passt in die Breite`)}
  T(await klick(p,'.stbox [data-cdeck]')&&await p.evaluate(()=>!!activeSlot().run&&activeSlot().run.stage===3),`${wo}: Start über „▶ Mit Stufe 3 starten“`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.89a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 16) 0.92a: Detail-Fenster mit vielen Faktoren (Listen nicht gestaucht, Fenster scrollt; kleines Handy 360×560), Deck-Zeile ohne Überlauf, Stufe in der Zoo-Übersicht
  p=await seite(b,vp.dev?{width:360,height:560}:vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.klassik=(0)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,z2:{st:{grund:4},ch:{}},vu:{besucherlotse:1,futterkueche:1}};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,3);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.infoProg=null;TERR.clear();
    const A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c)))),NB=DIRS.map(([a,c])=>[A0[0]+a,A0[1]+c]),one=f=>Object.keys(CARDS).filter(k=>!/[~^#]/.test(k)&&!CARDS[k].ms&&SHAPES[CARDS[k].shape].cells.length===1&&f(CARDS[k]));
    const sh=one(c=>c.cat==='gehege'&&c.tags.includes('show'))[0]||one(c=>c.cat==='gehege')[0],ga=one(c=>c.cat==='essen'),at=one(c=>c.cat==='attr');
    state.zl.gold=[hk(...A0)];state.buildings=[{id:900,key:sh,cells:[A0],lvl:3,pr:'star'},{id:901,key:'besucherlotse',cells:[NB[0]],lvl:1},{id:902,key:'futterkueche',cells:[NB[1]],lvl:1},{id:903,key:ga[0],cells:[NB[2]],lvl:1},{id:904,key:ga[1],cells:[NB[3]],lvl:1},{id:905,key:at[0],cells:[NB[4]],lvl:1},{id:906,key:at[1],cells:[NB[5]],lvl:1}];
    syncCtx();const r=scoreZoo(state.buildings);state.yday={A:r.A,S:r.S,total:r.total,auf:aufOf(r)};state.phase='review';state.info=900;render()});await p.waitForTimeout(300);
  if(!await klick(p,'#info [data-det]'))T(false,`${wo}: Details-Knopf fehlt (0.92a)`);else{const r=await p.evaluate(()=>{const S=document.querySelector('#detSheet .dsh');if(!S)return null;const L=[...S.querySelectorAll('.dtrows')],rows=[...S.querySelectorAll('.dtrw')];
      return{n:rows.length,cut:L.filter(e=>e.scrollHeight>e.clientHeight+1).length,zero:rows.filter(e=>e.getBoundingClientRect().height<4).length,scroll:S.scrollHeight>S.clientHeight+1,qx:document.documentElement.scrollWidth-innerWidth}});
    T(!!r&&r.n>=6&&r.cut===0&&r.zero===0,`${wo}: Detail-Fenster: ${r?r.n:0} Zeilen, keine Liste abgeschnitten (${r?r.cut:'-'}), Fenster scrollt: ${r&&r.scroll?'ja':'nein'}`);if(r&&r.qx>2)T(false,`${wo}: Detail-Fenster breiter als der Bildschirm`)}
  await p.evaluate(()=>{const x=document.querySelector('#detSheet [data-dsx]');if(x)x.click();state.phase='play';state.info=null;modal='deck';render()});await p.waitForTimeout(200);
  {const r=await p.evaluate(()=>{const D=document.querySelector('.dmix');if(!D)return null;const q=D.getBoundingClientRect();return{in:q.left>=0&&q.right<=innerWidth+1,qx:document.documentElement.scrollWidth-innerWidth,ch:D.querySelectorAll('span').length}});
    T(!!r&&r.in&&r.qx<=2&&r.ch>=3,`${wo}: Deck-Zeile im Deck-Fenster passt in die Breite (${r?r.ch:0} Chips)`)}
  await p.evaluate(()=>{PROFT='lauf';modal='prof';render()});await p.waitForTimeout(200);
  if(!await klick(p,'.modal .zstg summary'))T(false,`${wo}: Stufe im Profil-Fenster nicht antippbar`);
  {const r=await p.evaluate(()=>{const B=document.querySelector('.modal .zstg[open] .stbox');if(!B)return null;const q=B.getBoundingClientRect();return{t:B.textContent,in:q.left>=0&&q.right<=innerWidth+1,start:!!B.querySelector('[data-cdeck]'),ids:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i).length}});
    T(!!r&&/Stufe 3/.test(r.t)&&r.in&&!r.start&&r.ids===0,`${wo}: Stufen-Kasten im Profil-Fenster: nur ansehen, im Bildschirm, keine doppelten ids`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.92a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 17) 0.94a: Tribünen-Karte in der Kartenwahl ohne Überbreite, Tages-Zeile mit Schildern (Handy 360 px), Frost-Rand im Winter statt „❄️×“-Schild
  p=await seite(b,vp.dev?{width:360,height:740}:vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.klassik=(0)?0:1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.offer=['tribuene','regenkuppel',Object.keys(CARDS).find(k=>CARDS[k].cat==='gehege'&&!CARDS[k].ms)];state.phase='draft';render()});await p.waitForTimeout(300);
  {const r=await p.evaluate(()=>[...document.querySelectorAll('.ocard')].map(e=>e.scrollWidth-e.clientWidth));T(r.length>=2&&r.every(x=>x<=1),`${wo}: Kartenwahl mit Tribüne/Regenkuppel ohne Überbreite (${r.join('/')})`)}
  await p.evaluate(()=>{TERR.clear();const A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))));const g=Object.keys(CARDS).find(k=>CARDS[k].cat==='gehege'&&!CARDS[k].ms&&SHAPES[CARDS[k].shape].cells.length===1);
    state.buildings=[{id:1,key:g,cells:[A0],lvl:1}];state.zl.news=1;state.luckNext=1;state.zl.ban='essen';state.zl.gift=g;state.zl.insp='gross';state.zl.inspOpts=undefined;state.season=3;state.phase='play';state.selected=null;state.info=null;state.infoProg=null;syncCtx();render()});await p.waitForTimeout(300);
  {const r=await p.evaluate(()=>{const T0=document.querySelector('.today');if(!T0)return null;const q=T0.getBoundingClientRect(),ch=[...T0.querySelectorAll('[data-tip]')];return{n:ch.length,in:ch.every(e=>{const c=e.getBoundingClientRect();return c.left>=-1&&c.right<=innerWidth+1}),qx:document.documentElement.scrollWidth-innerWidth,frost:document.querySelectorAll('#board .frostl').length,pill:document.querySelectorAll('#board .trl.wnt.neg').length}});
    T(!!r&&r.n>=5&&r.in&&r.qx<=2,`${wo}: Tages-Zeile mit ${r?r.n:0} Schildern im Bildschirm, kein Überlauf`);T(!!r&&r.frost>=1&&r.pill===0,`${wo}: Winter: Frost-Rand statt „❄️×“-Schild`)}
  if(!await klick(p,'.today .zn'))T(false,`${wo}: Schild Zeitungsartikel nicht antippbar`);else{const r=await p.evaluate(()=>{const B=document.getElementById('tipBub');if(!B)return null;const q=B.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<=innerHeight+1});T(r===true,`${wo}: Sprechblase im Bildschirm`)}
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.94a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 18) 0.99a: Lauf-Rückblick – Brett in der Breite, kein waagrechter Überlauf, Gebäude antippen zeigt die gespeicherte Wertung
  p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;TERR.clear();
    const A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c)))),NB=DIRS.map(([a,c])=>[A0[0]+a,A0[1]+c]),g=Object.keys(CARDS).filter(k=>!/[~^#]/.test(k)&&CARDS[k].cat==='gehege'&&!CARDS[k].ms&&SHAPES[CARDS[k].shape].cells.length===1);
    state.buildings=[{id:1,key:g[0],cells:[A0],lvl:2},{id:2,key:g[1],cells:[NB[0]],lvl:1},{id:3,key:'besucherlotse',cells:[NB[1]],lvl:1}];syncCtx();const r=runOf();r.replay=[];for(let s=0;s<4;s++){state.season=s;logSeason(1)}state.season=0;
    META.replays=[{date:4242,h:{n:'T',st:1,dk:'grund',hb:['wasser','savanne','wueste'],rt:['Pantanal','Alpen'],pts:12345,zoos:1,won:0,wr:1},z:r.replay}];state=null;screen='replay';screenArg={date:4242,z:0,s:0,back:{f:'z2'}};renderAll()});await p.waitForTimeout(250);
  {const r=await p.evaluate(()=>{const S=document.querySelector('.rpsvg');if(!S)return null;const q=S.getBoundingClientRect();return{w:q.width,in:q.left>=-1&&q.right<=innerWidth+1,h:q.height,qx:document.documentElement.scrollWidth-innerWidth}});
    T(!!r&&r.in&&r.h>40&&r.qx<=2,`${wo}: Rückblick: Brett im Bildschirm (${r?Math.round(r.w)+'×'+Math.round(r.h):'-'}), kein waagrechter Überlauf`)}
  await p.evaluate(()=>{const g=document.querySelector('[data-rpb="0"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await p.waitForTimeout(150);
  {const r=await p.evaluate(()=>{const D=document.querySelector('.rpdet');if(!D)return null;const q=D.getBoundingClientRect();return{n:D.querySelectorAll('.rplines li').length,in:q.left>=-1&&q.right<=innerWidth+1,qx:document.documentElement.scrollWidth-innerWidth}});
    T(!!r&&r.n>=1&&r.in&&r.qx<=2,`${wo}: Rückblick: Gebäude antippen zeigt ${r?r.n:0} Wertungszeilen im Bildschirm`)}
  if(!await klick(p,'[data-rps="1"]'))T(false,`${wo}: Rückblick: ▸ nicht antippbar`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.99a): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  // 19) 0.9904a: Kurzübersicht eines gebauten Geheges (Papier, Kärtchen, Futter-Kästchen in der ersten Zeile, kein „Details ▾“), Bild nach build/
  {const p=await seite(b,vp);await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.phase='play';runOf().spec=['futtermeister'];state.spec=['futtermeister'];
    const f=Object.keys(FOOD).find(f=>{try{return fdOf('elefanten#'+f).length===1}catch(e){return false}}),key='elefanten#'+f;let cells=null;for(let rot=0;rot<6&&!cells;rot++)for(const[q,r]of BOARD){const c=placeCells('elefanten',rot,q,r);if(c&&c.every(([a,b])=>ONBOARD.has(hk(a,b))&&TERR.get(hk(a,b))!=='block')){cells=c;break}}
    state.rule=null;state.infoProg=null;state.selected=null;state.preview=null;state.buildings=[{id:900,key,cells,lvl:3}];syncCtx();state.info=900;render()});await p.waitForTimeout(200);
   const r=await p.evaluate(()=>{const I=document.getElementById('info'),h=I.querySelector('.bmh'),fb=I.querySelector('.bmh .fdbox');if(!h)return null;const a=h.getBoundingClientRect(),q=fb&&fb.getBoundingClientRect(),ib=I.getBoundingClientRect();
     return{paper:I.classList.contains('paper'),fb:!!fb,same:!!q&&q.top<a.top+a.height/2,inr:!!q&&q.right<=ib.right+1,detb:!!I.querySelector('.mkdet'),qx:document.documentElement.scrollWidth-innerWidth}});
   T(!!r&&r.paper&&r.fb&&r.same&&r.inr&&!r.detb&&r.qx<=2,`${wo}: Kurzübersicht: Papier, Futter-Kästchen in der ersten Zeile, kein „Details ▾“ (${JSON.stringify(r)})`);
   await p.screenshot({path:require('path').join(__dirname,'..','build','quer-kurz-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')});
   if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9904a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 }
 // 20) 0.9904a: große Tutorial-Karte am Handy ganz über Jaspers Kasten (360×740 und Pixel 7)
 for(const vp of[{width:360,height:740},{dev:'Pixel 7'}]){const wo=vp.dev?'Handy '+vp.dev:vp.width+'×'+vp.height,p=await seite(b,vp);
  await p.evaluate(()=>{screen='tut';screenArg={};renderAll();startGuide();const r=runOf();r.zoo=1;r.wrOpts=null;r.reward={step:'wr'};screenArg=r.reward;renderScreen()});
  await klick(p,'[data-wrgo]');await p.waitForTimeout(500);for(let k=0;k<3;k++){const bp=await p.$('.bigpop button');if(!bp)break;await bp.click();await p.waitForTimeout(150)}
  let n=0,bad=0;for(let i=0;i<40;i++){await p.waitForTimeout(80);const tc=await p.evaluate(()=>{const t=document.querySelector('#tutCard .ocard'),c=document.getElementById('coach');if(!t)return null;const a=t.getBoundingClientRect(),q=c.getBoundingClientRect();return{bot:a.bottom,top:q.top,tp:a.top,k:document.getElementById('tutCard').dataset.k}});
    if(tc){n++;if(tc.bot>tc.top+1||tc.tp<0){bad++;T(false,`${wo}: große Karte ${tc.k} nicht ganz sichtbar (unten ${tc.bot|0}, Jasper ab ${tc.top|0}, oben ${tc.tp|0})`)}if(n===1)await p.screenshot({path:require('path').join(__dirname,'..','build','quer-tutkarte-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')})}
    const S=await p.evaluate(()=>{const s=tutStep();return s?{glow:tutGlowAll(s)}:null});if(!S)break;
    if(await klick(p,'#tutMore')||await klick(p,'#tutBtn'))continue;
    if(S.glow.includes('.zoob')){if(await p.evaluate(()=>modal==='zoo'))await klick(p,'#mClose');else await klick(p,'.zoob');continue}
    if(S.glow.includes('btnProf')){if(await p.evaluate(()=>modal==='prof'))await p.evaluate(()=>{modal=null;render()});else await klick(p,'#btnProf');continue}
    break}
  T(n>=3&&!bad,`${wo}: große Tutorial-Karte ${n}× geprüft, immer ganz über Jaspers Kasten`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (Tutorial-Karte): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 21) 0.9907a: Ausbau-Vorschau im Papier-Look am Handy (mit Lage am Rand), Bild nach build/
 for(const vp of[{width:360,height:740},{dev:'Pixel 7'}]){const wo=vp.dev?'Handy '+vp.dev:vp.width+'×'+vp.height,p=await seite(b,vp);
  await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.lage=1;LAGE_DATEN.chance=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.infoProg=null;state.phase='play';state.bp=9;
    const A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&!TERR.get(hk(q+a,r+c))));state.buildings=[{id:1,key:'zebras',cells:[A0,[A0[0]+DIRS[0][0],A0[1]+DIRS[0][1]]],lvl:1}];syncCtx();
    state.hand=['zebras','popcorn'];selectCard(0);state.preview=previewAt({q:A0[0],r:A0[1]});render()});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const I=document.getElementById('info'),h=I.querySelector('.bmh'),g=I.querySelector('.mkr');if(!h)return null;const a=I.getBoundingClientRect();return{paper:I.classList.contains('paper'),head:h.textContent,gain:g?g.textContent:'',inr:a.right<=innerWidth+1&&a.left>=-1,qx:document.documentElement.scrollWidth-innerWidth,lage:document.querySelectorAll('#board .lagez').length,art:!!document.querySelector('#board .lages')}});
  T(!!r&&r.paper&&/I → II/.test(r.head)&&/Zoo/.test(r.gain)&&r.inr&&r.qx<=2,`${wo}: Ausbau-Vorschau im Papier-Look im Bildschirm (${r?r.head+' · '+r.gain:'-'})`);
  T(!!r&&r.lage>0&&r.art,`${wo}: Lage am Rand: Bereich (${r?r.lage:0} Felder) und Streifen sichtbar`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-ausbau-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9907a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 22) 0.9908a: Platzier-Vorschau (Handkarte aufs Feld) im Papier-Look, Handy und Querformat, Bild nach build/
 for(const vp of[{width:360,height:740},{dev:'Pixel 7'},{width:900,height:420}]){const wo=vp.dev?'Handy '+vp.dev:vp.width+'×'+vp.height,p=await seite(b,vp);
  await p.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.lage=0;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.infoProg=null;state.phase='play';state.bp=9;
    const A0=BOARD.find(([q,r])=>DIRS.every(([a,c])=>ONBOARD.has(hk(q+a,r+c))&&!TERR.get(hk(q+a,r+c))));state.buildings=[{id:1,key:'flamingos',cells:[[A0[0]+DIRS[0][0],A0[1]+DIRS[0][1]]],lvl:1}];syncCtx();
    state.hand=['korallenriff','popcorn'];selectCard(0);state.preview=previewAt({q:A0[0],r:A0[1]});render()});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const I=document.getElementById('info'),h=I.querySelector('.bmh'),g=I.querySelector('.mkr2');if(!h)return null;const a=I.getBoundingClientRect(),gb=g?g.getBoundingClientRect():null;return{paper:I.classList.contains('paper'),head:h.textContent,gain:g?g.textContent:'',sm:!!I.querySelector('.pc-sm[data-det]'),detb:!!I.querySelector('.detb,.mkdet'),inr:a.right<=innerWidth+1&&a.left>=-1,gin:!!gb&&gb.right<=innerWidth+1&&gb.bottom<=innerHeight+1,qx:document.documentElement.scrollWidth-innerWidth}});
  T(!!r&&r.paper&&r.sm&&!r.detb&&/Korallenriff/.test(r.head)&&/Dieses Gehege|Dieses Gebäude/.test(r.gain)&&/Ganzer Zoo/.test(r.gain) /* 0.9910a: neue Beschriftung */&&r.inr&&r.gin&&r.qx<=2,`${wo}: Platzier-Vorschau im Papier-Look, Kärtchen statt „Details“, ganz im Bildschirm (${r?r.head+' · '+r.gain:'-'})`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-platz-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9908a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 23) 0.9910a: Tutorial-Spotlight am Handy (Erklär-Häppchen mit Karte, Bau-Schritt mit Aufgabe, Dreh-Taste) und Info-Feld höchstens 40 % (Elefant mit Details), Bilder nach build/
 {const vp={width:360,height:740},wo='360×740',p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-spot-'+n+'.png');
  await p.evaluate(()=>{META.noHints=1;screen='tut';screenArg={};renderAll()});await klick(p,'[data-tutch]');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true})));await p.waitForTimeout(600);
  for(let i=0;i<10&&!await p.$('#tutCard');i++){if(!await klick(p,'#tutMore')&&!await klick(p,'#tutBtn'))break;await p.waitForTimeout(200)}await p.waitForTimeout(400);
  const a=await p.evaluate(()=>{const D=document.getElementById('tutDim'),C=document.querySelector('#tutCard .ocard');if(!D||!C)return null;const r=C.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,m=D.querySelector('mask rect+g');return{lvl:D.dataset.lvl,hole:!!m&&[...m.children].some(h=>{const b=h.getBBox();return x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height})}});
  T(!!a&&a.lvl==='stark'&&a.hole,`${wo}: Erklär-Häppchen: Karte groß, Rest stark abgedunkelt, Karte im hellen Bereich (${JSON.stringify(a)})`);await p.screenshot({path:img('erklaer')});
  for(let i=0;i<6&&await klick(p,'#tutMore');i++)await p.waitForTimeout(150);
  await p.evaluate(()=>{selectCard(state.hand.indexOf('warzenschweine'));render()});await p.waitForTimeout(500);
  const t=await p.evaluate(()=>{const c=document.getElementById('coach'),I=document.getElementById('info').getBoundingClientRect(),q=c.getBoundingClientRect(),P=[...document.querySelectorAll('#board polygon.tgo')].map(e=>e.getBoundingClientRect());return{task:c.classList.contains('task'),lvl:(document.getElementById('tutDim')||{dataset:{}}).dataset.lvl,n:P.length,free:P.length>0&&P.every(r=>r.top>=I.bottom-2&&r.bottom<=q.top+2)}});
  T(t.task&&t.lvl==='leicht'&&t.free,`${wo}: Bau-Schritt: Aufgabe im Jasper-Kasten, leicht abgedunkelt, Zielfeld frei zwischen Info-Feld und Jasper (${JSON.stringify(t)})`);await p.screenshot({path:img('bau')});
  await p.evaluate(()=>{state.tut.i=9;state.tut.k=1;state.tut.pk=0;const s=tutStep0();if(s.setup)s.setup(state);state.bp=6;state.selected=null;state.preview=null;render()});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const B=document.getElementById('btnRot'),q=B.getBoundingClientRect(),cs=getComputedStyle(B);return{glow:B.classList.contains('tutglow'),op:+cs.opacity,vis:q.bottom<=innerHeight&&q.width>0}});
  T(r.glow&&r.op===1&&r.vis,`${wo}: Dreh-Taste hervorgehoben und voll sichtbar (${JSON.stringify(r)})`);await p.screenshot({path:img('drehen')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9910a Tutorial): ${p._errs.slice(0,3).join(' | ')}`);await p.close();
  const p2=await seite(b,vp);
  await p2.evaluate(()=>{META.noHints=1;META.klassik=1;META.wr=0;META.lage=0;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.infoProg=null;state.phase='play';state.bp=9;DET=true;
    state.hand=['elefanten','popcorn'];selectCard(0);let pv=null;for(const[q,r]of BOARD){const x=previewAt({q,r});if(x&&x.ok!==false){pv=x;break}}state.preview=pv;render()});await p2.waitForTimeout(400);
  const e=await p2.evaluate(()=>{const I=document.getElementById('info').getBoundingClientRect();return{h:Math.round(I.height),max:Math.round(innerHeight*.4)+2,det:DET}});
  T(e.det&&e.h<=e.max,`${wo}: Info-Feld mit Details (Elefant) höchstens 40 % hoch (${e.h} von ${e.max} px)`);await p2.screenshot({path:img('elefant')});
  if(p2._errs.length)T(false,`${wo}: Seitenfehler (0.9910a Elefant): ${p2._errs.slice(0,3).join(' | ')}`);await p2.close()}
 // 24) 0.9911a: Jasper im Hinweis-Look, Aufgabe vor dem Antippen, Spotlight im Shop (kein Loch für den Kasten unter dem Fenster), Querformat; Bilder build/quer-jasper-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-jasper-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;screen='tut';screenArg={};renderAll()});await klick(p,'[data-tutch]');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-wrgo]').dispatchEvent(new MouseEvent('click',{bubbles:true})));await p.waitForTimeout(600);
  for(let i=0;i<14&&await p.evaluate(()=>tutStep0().only!=='warzenschweine');i++){if(!await klick(p,'#tutMore')&&!await klick(p,'#tutBtn'))break;await p.waitForTimeout(150)}
  for(let i=0;i<8&&await klick(p,'#tutMore');i++)await p.waitForTimeout(150);await p.waitForTimeout(400);
  const a=await p.evaluate(()=>{const c=document.getElementById('coach'),t=c.querySelector('.ctask'),cs=getComputedStyle(c),r=c.getBoundingClientRect();return{task:!!t&&/Ihre Aufgabe/.test(t.textContent),bg:cs.backgroundColor,col:cs.color,in:r.top>=0&&r.bottom<=innerHeight,ic:getComputedStyle(c,'::before').content}});
  T(a.task&&/244, 239, 225/.test(a.bg)&&/29, 42, 33/.test(a.col)&&a.in&&/🧑/.test(a.ic),`${wo}: Jasper im Papier-Look mit Aufgabe vor dem Antippen (${JSON.stringify(a)})`);await p.screenshot({path:img('aufgabe')});
  await p.evaluate(()=>{const r=runOf();r.guide.ch.z1fr=1;state.tut=null;state.selected=null;state.preview=null;openShop();renderAll()});await p.waitForTimeout(700);
  const s=await p.evaluate(()=>{const g=document.querySelector('#modalRoot .ghint'),D=document.getElementById('tutDim'),co=document.getElementById('coach').getBoundingClientRect(),T0=tutDimTargets();
    const holes=D?[...D.querySelectorAll('mask g rect')].map(e=>({x:+e.getAttribute('x'),y:+e.getAttribute('y'),w:+e.getAttribute('width'),h:+e.getAttribute('height')})):[],inH=(x,y)=>holes.some(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
    const gr=g&&g.getBoundingClientRect();return{ch:state.tut&&state.tut.ch,g:!!g,dim:!!D,ov:!!(T0&&T0.ov),gHole:!!gr&&inH(gr.left+gr.width/2,gr.top+Math.min(20,gr.height/2)),coHole:!T0||T0.els.includes(document.getElementById('coach'))||holes.length!==T0.els.length,gbg:g?getComputedStyle(g).backgroundColor:''}});
  T(s.g&&s.dim&&s.ov&&s.gHole&&!s.coHole&&/244, 239, 225/.test(s.gbg),`${wo}: Shop im Tutorial: Jasper im Fenster hell, kein Loch für den Kasten (${JSON.stringify(s)})`);await p.screenshot({path:img('shop')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9911a): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 25) 0.9912a: Kampagne – Bildschirm, Start-Szene, Sterne-Leiste und geführter erster Bau hoch/quer; Bilder build/quer-kamp-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-kamp-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;state=null;screen='title';screenArg={};renderAll()});await p.waitForTimeout(200);
  if(!await klick(p,'[data-go="kamp"]'))T(false,`${wo}: Menüpunkt Kampagne fehlt`);await p.waitForTimeout(300);
  const k=await p.evaluate(()=>{const z=[...document.querySelectorAll('.kzoo')];return{scr:screen,n:z.length,ov:document.documentElement.scrollWidth<=innerWidth+1,st:!!document.querySelector('[data-kstart="flussufer"]'),t:/0 \/ 36/.test(document.body.textContent)}});
  T(k.scr==='kamp'&&k.n===3&&k.ov&&k.st&&k.t,`${wo}: Kampagnen-Bildschirm mit 3 Zoos, ohne Querscrollen (${JSON.stringify(k)})`);await p.screenshot({path:img('bildschirm')});
  await klick(p,'[data-kstart="flussufer"]');await p.waitForTimeout(500);
  const s=await p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal'),g=m&&m.querySelector('.ghint'),r=m&&m.getBoundingClientRect();return{m:!!m,g:!!g,in:!!r&&r.top>=-1&&r.bottom<=innerHeight+1,bg:g?getComputedStyle(g).backgroundColor:''}});
  T(s.m&&s.g&&s.in&&/244, 239, 225/.test(s.bg),`${wo}: Start-Szene als Jasper-Kasten im Fenster (${JSON.stringify(s)})`);await p.screenshot({path:img('szene')});
  for(let i=0;i<8&&await p.evaluate(()=>state.kamp.q.length);i++){await klick(p,'[data-kq="1"]');await p.waitForTimeout(120)}
  await p.waitForTimeout(300);
  /* 0.9918a: im Hochformat stecken die Sterne hinter 🎯, im Querformat bleibt die Leiste */const port=await p.evaluate(()=>!document.body.classList.contains('land'));if(port){await klick(p,'#btnTasksP');await p.waitForTimeout(200)}
  const l=await p.evaluate(port=>{const e=port?document.querySelector('#tlinesP [data-ev="kstern"]')&&document.getElementById('btnTasksP'):document.querySelector('#evs .kstb'),r=e&&e.getBoundingClientRect(),c=document.getElementById('coach'),cr=c.getBoundingClientRect(),h=document.querySelector('#hand .card.tutgo');return{bar:!!e&&r.width>0&&r.right<=innerWidth+1&&r.top>=0,txt:port?[...document.querySelectorAll('#tlinesP [data-ev="kstern"]')].map(x=>x.textContent).join(' '):(e?e.textContent:''),coach:c.classList.contains('gshow')&&cr.top>=0&&cr.bottom<=innerHeight+1,hand:!!h}},port);
  T(l.bar&&/☆/.test(l.txt)&&l.coach&&l.hand,`${wo}: Sterne hinter 🎯 oben, Jasper führt den ersten Bau (${JSON.stringify(l)})`);await p.screenshot({path:img('leiste')});
  await klick(p,port?'#tlinesP [data-ev="kstern"]':'#evs .kstb');await p.waitForTimeout(300);
  const a=await p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal'),r=m&&m.getBoundingClientRect();return{n:m?m.querySelectorAll('.kstr').length:0,in:!!r&&r.top>=-1&&r.bottom<=innerHeight+1}});
  T(a.n===3&&a.in,`${wo}: Antippen der Sterne zeigt die 3 Aufgaben (${JSON.stringify(a)})`);await p.screenshot({path:img('sterne')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9912a Kampagne): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 26) 0.9913a: Kampagne Zoo 2/3 – Oase (geführter Wüsten-Bau), Regenwald mit Prunk-Kasten hoch/quer; Bilder build/quer-kamp2-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-kamp2-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;kampMeta();META.kamp.best={flussufer:[1,0,0],oase:[1,0,0]};state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="oase"]');await p.waitForTimeout(500);
  for(let i=0;i<8&&await p.evaluate(()=>state.kamp.q.length);i++){await klick(p,'[data-kq="1"]');await p.waitForTimeout(120)}await p.waitForTimeout(300);
  const o=await p.evaluate(()=>{const c=document.getElementById('coach'),cr=c.getBoundingClientRect();return{coach:c.classList.contains('gshow')&&cr.top>=0&&cr.bottom<=innerHeight+1,txt:c.textContent.slice(0,40),gold:state.zl.gold.length,crown:!!state.zl.crown,hand:!!document.querySelector('#hand .card.tutgo')}});
  T(o.coach&&o.hand&&o.gold===3&&o.crown,`${wo}: Oase – Jasper führt den Wüsten-Bau, Gold/Krone da (${JSON.stringify(o)})`);await p.screenshot({path:img('oase')});
  await p.evaluate(()=>{kampFin(false);META.kamp.best.oase=[1,0,0]});await p.waitForTimeout(200);await klick(p,'[data-kstart="regenwald"]');await p.waitForTimeout(500);
  for(let i=0;i<8&&await p.evaluate(()=>state.kamp.q.length);i++){await klick(p,'[data-kq="1"]');await p.waitForTimeout(120)}
  await p.evaluate(()=>{state.ruleIntro=0;state.kamp.q=[{a:'ende'}];state.kamp.qk=2;state.kamp.endQ=1;state.phase='win';render()});await p.waitForTimeout(300);
  const k=await p.evaluate(()=>{const g=document.querySelector('#modalRoot .kgh.prunk'),r=g&&g.getBoundingClientRect(),cs=g&&getComputedStyle(g);return{g:!!g,in:!!r&&r.top>=-1&&r.bottom<=innerHeight+1,bord:cs?cs.borderTopColor:'',name:g?g.querySelector('.gh1').textContent:'',av:g?getComputedStyle(g,'::before').content:''}});
  T(k.g&&k.in&&/Konstantin von Prunk/.test(k.name)&&!/🎩/.test(k.name)&&/🎩/.test(k.av)&&/212, 160, 23/.test(k.bord),`${wo}: Prunk-Kasten mit 🎩 und goldenem Rand (${JSON.stringify(k)})`);await p.screenshot({path:img('prunk')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9913a Kampagne): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 27) 0.9913a: lebendige Gehege mit vollem Zoo (≈ 28 Gebäude) – Bewegung/Deko da, Bänder und Schilder darüber; Bilder build/quer-live-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-live-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;META.liveOff=0;META.fxOff=0;kampMeta();META.kamp.best={flussufer:[1,0,0],oase:[1,0,0]};state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="regenwald"]');await p.waitForTimeout(400);
  const n=await p.evaluate(()=>{state.kamp.q=[];state.kamp.g=2;state.ruleIntro=0;state.buildings=[];let id=700;const L=['gorillas','papageien','affen','popcorn','faultiere','koalas','cafe','gruen','spielplatz','eiswagen','baumschule','nasenbaer3','zebras','giraffen'];
   for(let i=0;i<120&&state.buildings.length<28;i++){const key=L[i%L.length];let done=false;for(const[q,r]of BOARD){for(let rot=0;rot<6&&!done;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)){state.buildings.push({id:++id,key,cells:cs,lvl:1});done=true}}if(done)break}}
   state.selected=null;state.preview=null;render();return state.buildings.length});await p.waitForTimeout(400);
  const t0=Date.now();for(let i=0;i<10;i++)await p.evaluate(()=>render());const dt=(Date.now()-t0)/10;
  const v=await p.evaluate(()=>{const g=[...document.querySelectorAll('#board > g')],di=g.findIndex(x=>x.classList.contains('dekol')),bi=g.findIndex(x=>x.querySelector('.mband,.trl')),liv=document.querySelector('#board .liv');
   return{liv:document.querySelectorAll('#board .liv').length,deko:document.querySelectorAll('#board .deko').length,anim:liv?getComputedStyle(liv).animationName:'',band:document.querySelectorAll('#board .mband,#board .trl').length,order:di>=0&&(bi<0||di<bi),pe:[...document.querySelectorAll('#board .deko')].every(e=>getComputedStyle(e).pointerEvents==='none')}});
  T(n>=24&&v.liv>=10&&v.deko>0&&/lv(Wack|Hupf|Dreh)/.test(v.anim)&&v.order&&v.pe&&v.band>0,`${wo}: voller Zoo (${n}) – Tiere bewegen sich, Deko unter Bändern/Schildern (${JSON.stringify(v)})`);
  T(dt<400,`${wo}: Neuzeichnen mit vollem Zoo ${dt.toFixed(0)} ms`);await p.screenshot({path:img('zoo')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9913a lebendige Gehege): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 28) 0.9914a: Sterne-Bildschirm am Ende von Zoo 1 (Große Herde, 2 neue Sterne) hoch/quer; Bilder build/quer-sterne-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-sterne-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;kampMeta();META.kamp.best={};state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="flussufer"]');await p.waitForTimeout(400);
  await p.evaluate(()=>{state.kamp.q=[];state.kamp.g=2;state.kamp.bp=0;state.buildings=[];let id=800;const P=(key,ok)=>{for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)&&(!ok||ok(cs))){const x={id:++id,key,cells:cs,lvl:1};state.buildings.push(x);return x}}return null},adj=(cs,x)=>cs.some(([q,r])=>DIRS.some(([a,c])=>x.cells.some(([u,v])=>u===q+a&&v===r+c)));
   let p=P('zebras');for(let i=0;i<4;i++)p=P('warzenschweine',cs=>adj(cs,p));state.season=3;state.day=3;state.phase='win';render()});await p.waitForTimeout(500);
  const a=await p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal'),r=m&&m.getBoundingClientRect(),q=state.kamp.q.map(x=>x.a).join();return{q,n:m?m.querySelectorAll('.kstr').length:0,on:m?m.querySelectorAll('.kstr.on').length:0,neu:m?m.querySelectorAll('.kstr.neu').length:0,in:!!r&&r.top>=-1&&r.bottom<=innerHeight+1,btn:!!document.querySelector('#modalRoot [data-kq="1"]')}});
  T(a.q==='sterne,ende'&&a.n===3&&a.on===2&&a.neu===2&&a.btn,`${wo}: Sterne-Bildschirm mit 3 Sternen, 2 neu leuchten (${JSON.stringify(a)})`);
  {const sc=await p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal');if(!m)return true;const r=m.getBoundingClientRect(),ov=m.parentNode;return m.scrollHeight<=m.clientHeight+2||getComputedStyle(m).overflowY!=='visible'||(r.top>=-1&&r.bottom<=innerHeight+1)||ov.scrollHeight>ov.clientHeight&&/auto|scroll/.test(getComputedStyle(ov).overflowY)});T(sc,`${wo}: Sterne-Bildschirm passt oder scrollt (0.9917a: Sprechblase ganz sichtbar zählt als passt)`)}
  await p.screenshot({path:img('ende')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9914a Sterne): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 29) 0.9914a: Kettenreaktion mit vollem Zoo (Regenwald, viele Faktoren) – Schilder im Bild, nicht übereinander, Dauer und Ruckler; Bilder build/quer-kette-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-kette-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;META.fxOff=0;META.liveOff=0;kampMeta();META.kamp.best={flussufer:[1,0,0],oase:[1,0,0]};state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="regenwald"]');await p.waitForTimeout(400);
  const n=await p.evaluate(()=>{state.kamp.q=[];state.kamp.g=2;state.kamp.tip=null;state.ruleIntro=0;state.buildings=[];let id=900;const L=['gorillas','papageien','affen','popcorn','faultiere','koalas','cafe','gruen','spielplatz','eiswagen','baumschule','nasenbaer3','zebras','giraffen'];
   for(let i=0;i<120&&state.buildings.length<28;i++){const key=L[i%L.length];let done=false;for(const[q,r]of BOARD){for(let rot=0;rot<6&&!done;rot++){const cs=placeCells(key,rot,q,r);if(cs&&fits(state.buildings,cs,key)){state.buildings.push({id:++id,key,cells:cs,lvl:1});done=true}}if(done)break}}
   state.selected=null;state.preview=null;state.phase='play';syncCtx();render();
   const bs=state.buildings,r=scoreZoo(bs),byId=Object.fromEntries(bs.map(b=>[b.id,b]));window._nch=r.steps.filter(st=>chainSteps(byId[st.id],bs,st)).length;window._R={A:r.A,S:r.S};
   window._gap=0;window._ov=0;window._out=0;window._seen=0;let last=performance.now();const tick=()=>{const t=performance.now();window._gap=Math.max(window._gap,t-last);last=t;const V=[...document.querySelectorAll('#fxh .chval,#fxh .chlab')].map(e=>e.getBoundingClientRect());if(V.length)window._seen=1;
    for(const x of V)if(x.left<-2||x.right>innerWidth+2||x.top<-2||x.bottom>innerHeight+2)window._out++;const C=[...document.querySelectorAll('#fxh .chlab')];if(C.length>1)window._ov++;if(window._run)requestAnimationFrame(tick)};
   window._run=1;requestAnimationFrame(tick);window._t0=performance.now();window._done=0;startScoring().then(()=>{window._done=performance.now()-window._t0;window._run=0});return bs.length});
  await p.waitForTimeout(1600);await p.screenshot({path:img('kette')});
  for(let i=0;i<200&&!await p.evaluate(()=>window._done);i++)await p.waitForTimeout(100);
  const k=await p.evaluate(()=>({n:window._nch,dur:Math.round(window._done),gap:Math.round(window._gap),ov:window._ov,out:window._out,seen:window._seen,ok:state.yday&&state.yday.A===window._R.A&&state.yday.S===window._R.S}));
  T(n>=24&&k.n>0&&k.seen&&k.ok,`${wo}: voller Zoo (${n}), ${k.n} Gebäude mit Kette, Ergebnis gleich (${JSON.stringify(k)})`);
  T(k.ov===0&&k.out===0,`${wo}: Ketten-Schilder nicht übereinander und im Bild (${k.ov}/${k.out})`);
  T(k.dur<14000,`${wo}: Auszählung ${k.dur} ms`);if(k.gap>250)L(`HINWEIS ${wo}: längster Bild-Abstand während der Auszählung ${k.gap} ms`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9914a Kette): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 30) 0.9915a: Lage am Rand – Schraffur im Zoo, Streifen außerhalb (hoch/quer/gedreht), Antippen zeigt Wirkung; Bilder build/quer-lage-*.png
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420'],[{dev:'Pixel 7'},'Pixel 7']])for(const[lk,rot]of[['autobahn',0],['see',1]]){const p=await seite(b,vp);
  const r=await p.evaluate(([lk,rot])=>{META.noHints=1;META.klassik=1;META.wr=0;META.lage=1;LAGE_DATEN.chance=1;META.slots[0]={name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1};META.lastSlot=0;META.active=0;screen=null;
    enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.infoProg=null;state.phase='play';
    if(!state.lage)return null;state.lage.key=lk;if(rot){state.vrot=state.vrot?0:1;state.vrotL=viewLand()}computeView();syncCtx();ZOOM=null;SHIFT=0;SHX=0;render();
    const sv=document.getElementById('board').getBoundingClientRect(),P=[...document.querySelectorAll('#board .lgs')].map(e=>e.getBoundingClientRect()),tx=document.querySelector('#board .lages .lagetx');
    const inV=x=>x.left>=-1&&x.right<=innerWidth+1&&x.top>=-1&&x.bottom<=innerHeight+1,inS=x=>x.left>=sv.left-1&&x.right<=sv.right+1&&x.top>=sv.top-1&&x.bottom<=sv.bottom+1;
    const Z=[...document.querySelectorAll('#board .lagez')],dash=Z.some(e=>{const d=getComputedStyle(e).strokeDasharray;return d&&d!=='none'}),ic=document.querySelectorAll('#board .lagei').length;
    const ev=new MouseEvent('click',{bubbles:true,clientX:0,clientY:0});const g=document.querySelector('#board .lages .lgs');g.dispatchEvent(ev);const info=document.getElementById('info').textContent;
    return{n:P.length,inV:P.filter(inV).length,inS:P.filter(inS).length,tx:tx?inV(tx.getBoundingClientRect()):false,area:Z.length,ic,dash,rot:!!state.vrot,info:/Lage am Rand/.test(info),edge:state.lage.rand.length}},[lk,rot]);
  await p.waitForTimeout(250);await p.evaluate(()=>{state.infoProg=null;render()});await p.screenshot({path:require('path').join(__dirname,'..','build','quer-lage-'+lk+'-'+wo.replace(/[^A-Za-z0-9]+/g,'_')+'.png')});
  T(!!r&&r.n>0&&r.inV===r.n&&r.inS===r.n&&r.tx,`${wo} ${lk}${r&&r.rot?' gedreht':''}: Streifen außerhalb (${r?r.n:0} Felder) ganz im Bild, Beschriftung sichtbar`);
  T(!!r&&r.area>0&&r.ic===r.area&&!r.dash,`${wo} ${lk}: Bereich ${r?r.area:0} Felder schraffiert mit Symbol, kein gestrichelter Rand`);
  T(!!r&&r.info,`${wo} ${lk}: Antippen des Streifens zeigt die Wirkung`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9915a Lage): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 31) 0.9915a: Kampagne – Startszene ohne Fensterrahmen, Nasenbär-Bild über dem Kasten; erster Spezialist in der Mappe (Oase) im Querformat ganz sichtbar
 for(const[vp,wo]of[[{width:360,height:740},'360×740'],[{width:900,height:420},'900×420'],[{width:740,height:360},'740×360']]){const p=await seite(b,vp),img=n=>require('path').join(__dirname,'..','build','quer-kamp3-'+n+'-'+vp.width+'.png');
  await p.evaluate(()=>{META.noHints=1;META.fxOff=0;kampMeta();META.kamp.best={};META.kamp.gDone=0;META.kamp.slot=null;state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="flussufer"]');await p.waitForTimeout(400);
  const s0=await p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal');return{kszene:!!m&&m.classList.contains('kszene'),h2:!!document.querySelector('#modalRoot .modal h2')}});
  for(let i=0;i<5;i++){await klick(p,'[data-kq="1"]');await p.waitForTimeout(120)}
  const s1=await p.evaluate(()=>{const c=document.querySelector('#modalRoot .kbild .ocard'),g=document.querySelector('#modalRoot .kgh');if(!c||!g)return null;const a=c.getBoundingClientRect(),b2=g.getBoundingClientRect();return{over:a.bottom<=b2.top+2,inV:a.top>=-1&&a.bottom<=innerHeight+1,nasen:/Nasenbär/.test(c.textContent)}});
  await p.screenshot({path:img('nasen')});
  T(s0.kszene&&!s0.h2,`${wo}: Startszene ohne Fensterrahmen und Titel`);T(!!s1&&s1.over&&s1.nasen,`${wo}: Nasenbär-Bild über dem Jasper-Kasten (${JSON.stringify(s1)})`);
  await klick(p,'[data-kq="1"]');await p.waitForTimeout(120);const st=await p.evaluate(()=>!!document.querySelector('#modalRoot .kgh .kstl'));T(st,`${wo}: Sterne-Leiste im letzten Häppchen`);
  await p.evaluate(()=>{META.kamp.best={flussufer:[1,0,0]};state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(150);await klick(p,'[data-kstart="oase"]');await p.waitForTimeout(400);
  const m=await p.evaluate(()=>{state.kamp.q=[];state.kamp.g=2;state.kamp.tip=null;state.ruleIntro=0;modal=null;state.season=1;state.phase='shop';state.money=99;META.shopT='run';openShop();modal='shop';render();const it=fixedItems().find(i=>i.kind==='mappe');if(!it)return null;buy(it);modal='shop';render();
    const L=[...document.querySelectorAll('#modalRoot [data-mapick]')].map(e=>{const c=e.closest('.pcard,.mapc,.spc')||e,r=c.getBoundingClientRect(),m=document.querySelector('#modalRoot .modal').getBoundingClientRect();return r.top>=m.top-1&&r.left>=m.left-1&&r.right<=m.right+1&&r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1});return{n:L.length,ok:L.filter(x=>x).length,first:L[0]}});
  await p.screenshot({path:img('mappe')});
  T(!!m&&m.n>0&&m.first,`${wo}: Bewerbermappe (Oase): erster Spezialist ganz sichtbar (${JSON.stringify(m)})`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9915a Kampagne): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}

 // 0.9916a: Querformat neu (Entwurf E): drei Bereiche nebeneinander, nichts überlappt oder ist abgeschnitten, Tag beenden sichtbar; Bilder build/quer-e-*.png
 for(const vp of[{width:844,height:390},{width:740,height:360},{width:640,height:360},{width:1280,height:720}]){const wo=vp.width+'×'+vp.height,p=await seite(b,vp),seen=new Set();
  if(!await bisUebersicht(p,wo+' (E)',seen)){await p.close();continue}
  await klick(p,'#mClose');await wunschWeg(p);
  await p.evaluate(()=>{state.infoProg=null;state.info=null;state.selected=0;state.preview=null;for(const[q,r]of BOARD){state.preview={q,r};const h=hypo();if(h&&h.ok)break}render()});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const R=i=>{const e=document.getElementById(i);if(!e||!e.offsetParent)return null;const b=e.getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height}};
    const o={land:document.body.classList.contains('land'),lbar:R('lbar'),ba:R('bwrap'),area:(()=>{const b=document.querySelector('.boardarea').getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom}})(),foot:R('foot'),bx:R('bx'),end:R('btnEnd'),build:R('btnBuild'),hand:R('hand'),info:R('info')};
    const ov=(a,c)=>a&&c&&a.l<c.r-1&&c.l<a.r-1&&a.t<c.b-1&&c.t<a.b-1,W=innerWidth,H=innerHeight;o.ov=[['lbar','area'],['area','bx'],['foot','bx'],['area','foot'],['lbar','foot']].filter(([x,y])=>ov(o[x],o[y])).map(x=>x.join('/'));
    o.out=['lbar','foot','bx','end','build'].filter(k=>!o[k]||o[k].l<-1||o[k].t<-1||o[k].r>W+1||o[k].b>H+1);
    const e=o.end&&document.elementFromPoint(o.end.l+o.end.w/2,o.end.t+o.end.h/2);o.endHit=!!e&&document.getElementById('btnEnd').contains(e);
    o.foot2=['team','money','vA','vS'].filter(i=>{const x=R(i);return!x||!o.foot||x.l<o.foot.l-1||x.r>o.foot.r+1||x.t<o.foot.t-1||x.b>o.foot.b+1});
    o.zh=!!document.querySelector('#info .zheute');o.boardW=o.area&&(o.area.r-o.area.l)/W;return o});
  T(r.land,`${wo}: Querformat aktiv`);
  T(!r.ov.length&&!r.out.length,`${wo}: drei Bereiche ohne Überlappung, nichts abgeschnitten (${r.ov.join(',')}${r.out.length?' außen: '+r.out:''})`);
  T(r.endHit,`${wo}: „Tag beenden“ sichtbar und antippbar`);
  T(!r.foot2.length,`${wo}: Fußleiste vollständig (Team, Geldbeutel, B × N) (${r.foot2})`);
  if(vp.width<1000)T(r.zh,`${wo}: Vorschau mit „Zoo heute … → …“`);/* 0.9917a: am Desktop ersetzt die Spielkarte die Vorschau */
  T(r.boardW>.4,`${wo}: Brett nimmt den größten Teil der Breite ein (${Math.round(r.boardW*100)} %)`);
  await wunschWeg(p);await p.waitForTimeout(200);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-e-'+vp.width+'x'+vp.height+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9916a Querformat E): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 32) 0.9917a: Desktop (desk) – Leiste · Baubereich · Brett, Kopfzeile über dem Brett, Vorschau als Spielkarte; Bilder build/quer-desk-*.png
 for(const vp of[{width:1280,height:720},{width:1440,height:900}]){const wo=vp.width+'×'+vp.height+' (desk)',p=await seite(b,vp),seen=new Set();
  if(!await bisUebersicht(p,wo,seen)){await p.close();continue}
  await klick(p,'#mClose');await wunschWeg(p);await p.mouse.move(2,vp.height-2);
  await p.evaluate(()=>{document.querySelectorAll('#hintBox').forEach(x=>x.hidden=true);META.hintsOff=1;state.hoverTerr=null;state.hover=null;state.infoProg=null;state.info=null;state.selected=0;state.preview=null;for(const[q,r]of BOARD){state.preview={q,r};const h=hypo();if(h&&h.ok)break}render()});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const b=e.getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height}};
    const o={desk:document.body.classList.contains('desk'),lbar:R('#lbar'),bx:R('#bx'),area:R('.boardarea'),foot:R('#foot'),card:R('#info .pcard2'),end:R('#btnEnd'),season:R('#foot .season'),team:R('#team'),money:R('#money')};
    o.order=!!(o.lbar&&o.bx&&o.area&&o.lbar.r<=o.bx.l+1&&o.bx.r<=o.area.l+1);o.head=!!(o.foot&&o.area&&o.foot.b<=o.area.t+1&&o.foot.l>=o.area.l-1);
    o.seasonRow=!!(o.season&&o.team&&o.season.b<=o.team.t+1);o.cardIn=!!(o.card&&o.bx&&o.card.r<=o.bx.r+1&&o.card.l>=o.bx.l-1);
    o.halves=!!document.querySelector('#info .pcard2 .pcl')&&!!document.querySelector('#info .pcard2 .pcr');o.fam=document.querySelectorAll('#info .pcard2 .pct tr').length;
    const e=o.end&&document.elementFromPoint(o.end.l+o.end.w/2,o.end.t+o.end.h/2);o.endHit=!!e&&document.getElementById('btnEnd').contains(e);return o});
  T(r.desk,`${wo}: Desktop-Ansicht aktiv`);T(r.order,`${wo}: von links Leiste · Baubereich · Brett`);T(r.head,`${wo}: Kopfzeile über dem Brett`);
  T(r.seasonRow,`${wo}: Jahreszeit + Tag als eigene Zeile über Spezialisten/Geldbeutel`);
  T(r.halves&&r.cardIn&&r.fam>=2,`${wo}: Vorschau als Spielkarte mit zwei Hälften im Baubereich (${r.fam} Zeilen)`);T(r.endHit,`${wo}: „Tag beenden“ antippbar`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-desk-'+vp.width+'x'+vp.height+'.png')});
  await klick(p,'#info .pcard2');await p.waitForTimeout(200);T(await p.evaluate(()=>!!document.querySelector('#info .pcback')),`${wo}: Antippen dreht die Karte (Rechenweg)`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-desk-rueck-'+vp.width+'x'+vp.height+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9917a Desktop): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 33) 0.9917a: Jasper-Sprechblase (kein Schiebebalken, Jasper unten links außerhalb) + Spotlight licht; Bilder build/quer-blase-*.png
 for(const vp of[{width:360,height:740},{width:844,height:390},{width:1280,height:720}]){const wo=vp.width+'×'+vp.height+' (Blase)',p=await seite(b,vp);
  await p.evaluate(()=>{META.noHints=1;kampMeta();META.kamp.best={};META.kamp.gDone=0;META.kamp.slot=null;state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="flussufer"]');await p.waitForTimeout(400);
  const bl=async()=>p.evaluate(()=>{const m=document.querySelector('#modalRoot .modal.kszene'),g=m&&m.querySelector('.kgh');if(!g)return null;const a=g.getBoundingClientRect(),fs=parseFloat(getComputedStyle(g).fontSize),j=getComputedStyle(g,'::before');
    const sc=e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+2;return{fs,scroll:sc(m)||sc(g)||sc(m.parentNode),in:a.left>=-1&&a.right<=innerWidth+1&&a.top>=-1&&a.bottom<=innerHeight+1,jl:parseFloat(j.left),hell:document.querySelector('#modalRoot .overlay').classList.contains('khell')}});
  const b0=await bl();T(!!b0&&b0.fs>=16&&!b0.scroll&&b0.in&&b0.jl<0,`${wo}: Sprechblase groß, ohne Schiebebalken, Jasper links außerhalb (${JSON.stringify(b0)})`);
  await klick(p,'[data-kq="1"]');await p.waitForTimeout(150);await klick(p,'[data-kq="1"]');await p.waitForTimeout(250);
  const l=await p.evaluate(()=>{const e=document.querySelector('.klgo');if(!e)return null;const b=e.getBoundingClientRect();return{id:e.id,vis:b.width>0&&b.height>0}});const b1=await bl();
  T(!!b1&&b1.hell&&!!l&&l.id==='hand'&&l.vis,`${wo}: ab Häppchen 2 Brett sichtbar, Spotlight auf der Hand`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-blase-'+vp.width+'x'+vp.height+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9917a Blase): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 34) 0.9918a: Jasper verdeckt nicht, was er erklärt – Häppchen licht:"natur" (Kampagne Zoo 1); Bilder build/quer-licht-*.png
 for(const vp of[{width:360,height:740},{width:844,height:390}]){const wo=vp.width+'×'+vp.height+' (Licht Natur)',p=await seite(b,vp);
  await p.evaluate(()=>{META.noHints=1;kampMeta();META.kamp.best={};META.kamp.played={};META.kamp.gDone=0;META.kamp.slot=null;state=null;screen='kamp';screenArg={};renderAll()});await p.waitForTimeout(200);
  await klick(p,'[data-kstart="flussufer"]');await p.waitForTimeout(400);
  for(let i=0;i<6;i++){const n=await p.evaluate(()=>{const N=kampChunkNow();return N&&N.ch&&N.ch.licht});if(n==='natur')break;await klick(p,'[data-kq="1"]');await p.waitForTimeout(250)}
  await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const N=kampChunkNow(),m=document.querySelector('#modalRoot .modal.kszene'),g=m&&m.querySelector('.kgh');if(!g)return null;const a=g.getBoundingClientRect();
    const Z=[...document.querySelectorAll('#board .terr')].filter(e=>!e.classList.contains('block')).map(e=>e.getBoundingClientRect()).filter(z=>z.width>0);
    const hit=Z.filter(z=>Math.min(a.right,z.right)-Math.max(a.left,z.left)>4&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>4).length;
    const sc=e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+2;
    return{licht:N&&N.ch.licht,kp:m.dataset.kp||'',hit,nat:Z.length,fs:parseFloat(getComputedStyle(g).fontSize),scroll:sc(m)||sc(g),in:a.left>=-1&&a.right<=innerWidth+1&&a.top>=-1&&a.bottom<=innerHeight+1}});
  T(!!r&&r.licht==='natur'&&r.nat>0&&r.hit<=Math.max(1,Math.round(r.nat*.15))&&r.fs>=15&&!r.scroll&&r.in,`${wo}: Sprechblase verdeckt kaum Naturfelder, ohne Schiebebalken (${JSON.stringify(r)})`);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-licht-'+vp.width+'x'+vp.height+'.png')});
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9918a Licht): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
 // 35) 0.9918a: Hochformat mit vielen Aufgaben – Jahreszeit und Tag bleiben ganz sichtbar, Aufgaben hinter 🎯
 {const vp={width:360,height:740},wo='360×740 (🎯)',p=await seite(b,vp),seen=new Set();await bisUebersicht(p,'h',seen);await klick(p,'#mClose');await wunschWeg(p);
  await p.evaluate(()=>{const E=Object.keys(EVENTS);state.events=E.slice(0,3).map(id=>({id,k:1}));render()});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),sn=document.getElementById('seasonName'),a=R(sn),t=document.getElementById('btnTasksP'),bt=R(t);
    return{txt:sn.textContent,full:sn.scrollWidth<=sn.clientWidth+1&&a.left>=0&&a.right<=innerWidth,btn:!t.hidden&&bt.width>0,ov:!(bt.left<a.right&&bt.right>a.left&&bt.top<a.bottom&&bt.bottom>a.top),evIn:document.querySelectorAll('#tpMore [data-ev]').length>=1&&[...document.querySelectorAll('#evs>*')].every(e=>e.classList.contains('zoob')||!e.getClientRects().length)}});
  T(r.full&&/Tag/.test(r.txt)&&r.btn&&r.ov&&r.evIn,`${wo}: Jahreszeit/Tag ganz sichtbar, 🎯 daneben, Ereignisse im Klapp-Fenster (${JSON.stringify(r)})`);
  await p.click('#btnTasksP');await p.waitForTimeout(250);const o=await p.evaluate(()=>!document.getElementById('taskPop').hidden);
  await p.screenshot({path:require('path').join(__dirname,'..','build','quer-ziel-360x740.png')});
  await p.mouse.click(180,560);await p.waitForTimeout(200);const z=await p.evaluate(()=>document.getElementById('taskPop').hidden);T(o&&z,`${wo}: 🎯 öffnet das Klapp-Fenster, Tippen daneben schließt es`);
  if(p._errs.length)T(false,`${wo}: Seitenfehler (0.9918a 🎯): ${p._errs.slice(0,3).join(' | ')}`);await p.close()}
}catch(e){L('EXC',e.stack)}await b.close();process.exit(0)})();
