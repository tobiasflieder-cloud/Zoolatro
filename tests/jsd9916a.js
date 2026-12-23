// 0.9916a: Querformat neu (Entwurf E): Leiste | Brett + Fußleiste | Baubereich; ↶ im Hand-Kopf, Vorschau mit Boni-Kärtchen und „Zoo heute … → …“,
// Aufgaben-Zeilen + ❗ an 🎯, Geldbeutel-Animation am Tagesende; Hochformat unverändert (DOM-Reihenfolge/Klassen)
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.ZF||require('path').join(__dirname,'..','build','zoodeck.html'),'utf8');
const L=(...a)=>console.log(...a),T=(c,m)=>L(c?'ok':'FAIL',m),wait=ms=>new Promise(r=>setTimeout(r,ms));
const neu=seed=>new JSDOM('<!doctype html><html><body>'+html+'</body></html>',{url:'https://x.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.console.error=(...a)=>console.log('ERR',...a);
  let S=seed||90;w.Math.random=()=>{S|=0;S=S+0x6D2B79F5|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}});
const slot=`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:4},ch:{}}}`;
const base=`for(const k in Sfx)if(typeof Sfx[k]==='function')Sfx[k]=function(){};META.noHints=1;META.klassik=1;META.fbOff=1;META.d4=0;META.d5=0;META.stAll=0;META.pvOff=0;META.slots[0]=${slot};META.lastSlot=0;META.active=0;screen=null;`;
const sig=`(()=>{const ids=['bwrap','team','info','hand','btnUndo','btnEnd','btnHelp','btnProf','btnMute','money','evs','progs','mkBar','btnRot','btnBuild','btnDem','btnUmb','umbWrap','bp'];return ids.map(i=>{const e=document.getElementById(i);return i+'<'+(e&&e.parentNode?(e.parentNode.id||e.parentNode.className):'-')+'>'+(e?[...e.parentNode.children].indexOf(e):-1)}).join(' ')+' | '+[...document.getElementById('app').children].map(e=>e.id||e.className).join(',')})()`;
(async()=>{try{
 const dom=neu(7),w=dom.window,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 ev(base+`enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;render()`);await wait(20);
 const hoch0=ev(sig);
 T(!ev(`document.body.classList.contains('land')`),'Hochformat: keine Querformat-Klasse');
 // --- Querformat einschalten ---
 ev(`META.view='quer';render()`);await wait(10);
 T(ev(`document.body.classList.contains('land')&&!document.body.classList.contains('land3')`),'Querformat: body.land, keine dritte Spalte (land3) mehr');
 const pos=J(`(()=>{const p=i=>{const e=document.getElementById(i);return e&&e.parentNode?e.parentNode.id||e.parentNode.className:'-'};return{undo:p('btnUndo'),help:p('btnHelp'),prof:p('btnProf'),mute:p('btnMute'),team:p('team'),money:p('money'),info:document.getElementById('info').closest('#bx')?'bx':'-',hand:p('hand'),end:p('btnEnd'),umb:p('umbWrap'),build:p('btnBuild'),evs:p('evs'),zoom:p('btnZoom')}})()`);
 T(/handbar/.test(pos.undo),`↶ im Hand-Kopf (${pos.undo})`);
 T(pos.help==='lbar'&&pos.prof==='lbar'&&pos.mute==='lbar'&&ev(`!!document.querySelector('#lbar #btnZooI')&&!!document.querySelector('#lbar #btnTasks')`),'Linke Leiste: ☰, Profil, Zoo-Infos, 🎯, Ton');
 T(pos.team==='foot'&&pos.money==='foot'&&ev(`!!document.querySelector('#foot .season')&&!!document.querySelector('#foot .goal')&&!!document.querySelector('#foot #vA')&&!!document.querySelector('#foot #vS')`),'Fußleiste: Jahreszeit/Tag, Saisonbalken, B × N, Team, Geldbeutel');
 T(pos.info==='bx'&&pos.hand==='bx'&&pos.build==='bact'&&pos.end==='bend'&&pos.umb==='bend',`Baubereich: Info, Aktionen, Hand, Umbauten + Tag beenden (${JSON.stringify(pos)})`);
 T(pos.evs==='tasks',`Ereignisse/Abzeichen als Chips oben links auf dem Brett (${pos.evs})`);
 T(/boardarea/.test(pos.zoom),`Lupe am Brett (${pos.zoom})`);
 T(ev(`document.getElementById('umbWrap').style.display`)==='block'||!ev(`umbOn()`),'Umbau-Plätze im Querformat immer sichtbar');
 T(ev(`document.querySelectorAll('#umbWrap .ub').length`)===3||!ev(`umbOn()`),'drei Umbau-Plätze (leer gestrichelt)');
 // ids eindeutig
 T(ev(`(()=>{const c={};document.querySelectorAll('[id]').forEach(e=>c[e.id]=(c[e.id]||0)+1);return Object.keys(c).filter(k=>c[k]>1).length})()`)===0,'keine doppelten ids');
 // --- Vorschau mit Boni-Kärtchen und „Zoo heute … → …“ ---
 const pv=J(`(()=>{state.phase='play';state.infoProg=null;state.info=null;state.bp=9;state.buildings=[];state.selected=0;state.hand=['warzenschweine','zebras','flamingos','giraffen','zebras'];let best=null;
   for(const[q,r]of BOARD){state.preview={q,r};const h=hypo();if(h&&h.ok){best={q,r};break}}state.preview=best;render();const I=document.getElementById('info');
   const b={q:0,r:0};const W=state.buildings;return{zh:(I.querySelector('.zheute')||{}).textContent||'',chips:I.querySelectorAll('.mkc').length}})()`);
 T(/Zoo heute .*→.*\(/.test(pv.zh),`„Zoo heute vorher → nachher (+x)“ (${pv.zh||ev(`document.getElementById('info').textContent.slice(0,80)+'/'+JSON.stringify(state.preview)+'/'+modal`)})`);
 // zweites Gehege neben das erste: Herde-Kärtchen farbig
 const pv2=J(`(()=>{state.selected=0;const h0=hypo();if(h0&&h0.ok){build()}state.bp=9;state.selected=0;let o=null;for(const[q,r]of BOARD){state.preview={q,r};const h=hypo();if(h&&h.ok&&h.r.total>0){const html=prevHtml(h,scoreZoo(state.buildings),CARDS[selKey()],selKey());if(/mkc g k-/.test(html)){o=html;break}}}render();return{ok:!!o,kinds:o?[...new Set((o.match(/mkc g (k-[a-z]+)/g)||[]))]:[]}})()`);
 T(pv2.ok,`Boni-Kärtchen mit Art-Farbe (${pv2.kinds.join(',')})`);
 T(ev(`chipKind('🐾 Herde ×1,15')`)==='k-hab'&&ev(`chipKind('Savanne-Naturfläche')`)==='k-nat'&&ev(`chipKind('👑 Kronenfeld')`)==='k-gold'&&ev(`chipKind('🦓 Nachbar')`)==='k-nb','Kärtchen-Arten: Herde gelb, Naturfeld grün, Krone gold, Nachbar orange');
 // --- Aufgaben + ❗ ---
 ev(`state.taskSeen=null;render()`);/* 0.9917a: ❗ nur bei neuer Kennung (z. B. Meilenstein) – Stand vor dem Wunsch als gesehen */
 T(ev(`document.getElementById('tasksNew').hidden`),'kein ❗ am Zoo-Start');
 ev(`state.wish={id:Object.keys(WISH)[0],s:state.season,z:state.zoo,seen:0};render()`);
 T(!ev(`document.getElementById('tasksNew').hidden`),'❗ an 🎯 bei neuem Sommerwunsch');
 ev(`document.getElementById('btnTasks').click()`);
 T(ev(`document.getElementById('tasksNew').hidden`),'❗ weg nach Antippen von 🎯');
 T(ev(`document.getElementById('tasks').classList.contains('all')`),'🎯 zeigt alle Aufgaben');
 ev(`state.wish=null;state.rule=state.rule||{id:Object.keys(RULES)[0]};render()`);
 const tl=J(`[...document.querySelectorAll('#tlines .tline')].map(e=>e.dataset.ev)`);
 T(tl.includes('rule'),`Aufgaben-Zeile „Auflage“ (${tl})`);
 ev(`state.infoProg=null;render();document.querySelector('#tlines [data-ev="rule"]').click()`);
 T(ev(`state.infoProg`)==='rule'&&/Auflage|Sonderregel|Regel/.test(ev(`document.getElementById('info').textContent`)),`Aufgaben-Zeile antippen öffnet die Auflage im Info-Feld (${ev(`state.infoProg+'/'+document.getElementById('info').textContent.slice(0,60)`)})`);
 // --- Geldbeutel am Tagesende ---
 ev(`state.infoProg=null;state.phase='play';META.fxOff=1;window._n0=PURSEN;window._d=0;startScoring().then(()=>{window._d=1})`);
 for(let i=0;i<200&&!ev(`window._d`);i++)await wait(25);
 T(ev(`PURSEN>window._n0`),'Geld-Animation am Tagesende ausgelöst');
 T(ev(`typeof purseFly==='function'`)&&/mFlyIn/.test(ev(`[...document.styleSheets].map(s=>{try{return[...s.cssRules].map(r=>r.cssText).join(' ')}catch(e){return''}}).join(' ')`)),'Animation „hinein/heraus“ vorhanden');
 // --- zurück ins Hochformat: Reihenfolge wie vorher ---
 ev(`META.view='hoch';state.phase='play';state.infoProg=null;render()`);await wait(10);
 const hoch1=ev(sig);
 T(hoch1===hoch0,'Hochformat: DOM-Reihenfolge/Klassen nach dem Zurückdrehen unverändert'+(hoch1===hoch0?'':`\n  vorher ${hoch0.split(' ').filter(x=>!hoch1.split(' ').includes(x))}\n  nachher ${hoch1.split(' ').filter(x=>!hoch0.split(' ').includes(x))}`));
 T(!ev(`document.body.classList.contains('land')`),'Hochformat ohne land');
 dom.window.close();
}catch(e){L('EXC',e&&e.stack||e)}process.exit(0)})();
