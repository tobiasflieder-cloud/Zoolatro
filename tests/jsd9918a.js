// 0.9918a: bnFarbe (Besucher/Natur in Farbe), 🎯 im Hochformat, „Mit Jaspers Hilfen spielen?“, Tipps Reinheit/Vielfalt, Banner-Reihe, Jasper-Lage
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
 let dom=neu(11),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);ev(base+help);
 // --- 2 bnFarbe ---
 const F=t=>ev(`bnFarbe(${JSON.stringify(t)})`);
 T(F('Mehr Besucher und Natur')==='Mehr <b class="bnA">Besucher</b> und <b class="bnN">Natur</b>','bnFarbe: Wörter Besucher/Natur farbig');
 T(F('Naturschutz, natürlich, Bambus, Nacht, Besuchern, Naturfläche')==='Naturschutz, natürlich, Bambus, Nacht, Besuchern, Naturfläche','bnFarbe: Naturschutz/natürlich/Bambus/Nacht/Besuchern bleiben');
 T(F('Besucher-Vielfalt')==='<b class="bnA">Besucher</b>-Vielfalt','bnFarbe: vor Bindestrich');
 T(F('+3 N und ×1,2 B')==='<b class="bnN">+3 N</b> und <b class="bnA">×1,2 B</b>'&&F('B × N').includes('bnA">B</b> × <b class="bnN">N</b>')&&F('(×B)')==='(×<b class="bnA">B</b>)','bnFarbe: Kürzel neben Zahlen, „B × N“, „(×B)“');
 T(F('2 Bauen, 3 Nächte')==='2 Bauen, 3 Nächte','bnFarbe: keine Wortanfänge mit B/N');
 T(F('<span title="5 B Natur">x</span>')==='<span title="5 B Natur">x</span>','bnFarbe: nie in Attributen');
 T(F('<b class="tba">5 B</b> Natur')==='<b class="tba">5 B</b> <b class="bnN">Natur</b>'&&F(F('Natur 3 N'))===F('Natur 3 N'),'bnFarbe: schon Gefärbtes bleibt, doppelt angewendet gleich');
 T(F('{B} {N} {b} {n}')==='<b class="bnA">Besucher</b> <b class="bnN">Natur</b> <b class="bnA">B</b> <b class="bnN">N</b>','bnFarbe: Platzhalter {B}/{N}/{b}/{n}');
 T(ev(`kampJ('Natur zählt')`).includes('bnN">Natur')&&ev(`tutBN('+2 B für Besucher')`).includes('bnA">Besucher')&&ev(`tutBN('+2 B')`).includes('tba'),'bnFarbe in Jasper-Texten (Kampagne, Tutorial)');
 ev(`screen='buch';screenArg={tab:'zl'};renderAll()`);await wait(20);T(/class="bnN"/.test(d.body.innerHTML),'bnFarbe im Glossar');ev(`screen=null`);
 // --- 5 Tipps ---
 const KT=J(`(KAMP_DATEN.tipps||[]).map(t=>t.id)`),TX=id=>ev(`((KAMP_DATEN.tipps||[]).find(t=>t.id==='${id}')||{}).t||''`);
 T(KT.includes('besucher_vielfalt')&&KT.includes('natur_vielfalt')&&!KT.includes('vielfalt')&&ev(`!!TIPP_WIRKUNG.besucher_vielfalt&&!!TIPP_WIRKUNG.natur_vielfalt&&!TIPP_WIRKUNG.vielfalt`),'Tipps: besucher_vielfalt + natur_vielfalt, vielfalt weg');
 T(/beide Wege/.test(TX('reinheit'))&&/Vielfalt/.test(TX('reinheit'))&&/Reinheit/.test(TX('natur_vielfalt'))&&/stärkere/.test(TX('natur_vielfalt'))&&/Besucher-Vielfalt/.test(TX('besucher_vielfalt'))&&/Lebensräume/.test(TX('besucher_vielfalt')),'Tipp-Texte: Reinheit/Vielfalt erklären das Gegenstück, Besucher-Vielfalt abgegrenzt');
 const mg=J(`(()=>{const KM={tips:{vielfalt:1,reinheit:1},bpDone:1,nxDone:1,best:{flussufer:[1,0,0]}};kampMig18(KM);return KM})()`);
 T(mg.tips.besucher_vielfalt==='flussufer'&&!('vielfalt' in mg.tips)&&mg.tips.reinheit==='flussufer'&&mg.bpDone==='flussufer'&&mg.played.flussufer===1,'alte Merker: vielfalt → besucher_vielfalt, Zoo flussufer, gespielt');
 // --- 4 Hilfen-Frage ---
 ev(`kampMeta();META.kamp.best={};META.kamp.played={};META.kamp.tips={};META.kamp.tipsOff=0;state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);
 ev(clk('[data-kstart="flussufer"]'));await wait(30);
 T(!!ev(`state&&state.kamp&&state.kamp.id==='flussufer'`)&&!d.getElementById('kHilfe')&&ev(`META.kamp.played.flussufer`)===1,'erster Start: keine Frage, Zoo als gespielt gemerkt');
 ev(`META.kamp.tips.tagende='flussufer';state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);ev(clk('[data-kstart="flussufer"]'));await wait(30);
 T(!!d.getElementById('kHilfe')&&/Mit Jaspers Hilfen spielen/.test(d.getElementById('kHilfe').textContent)&&ev(`screenArg.kHilfe`)==='flussufer','erneuter Start: Frage „Mit Jaspers Hilfen spielen?“');
 ev(clk('[data-khilfe="1"]'));await wait(30);T(ev(`state.kamp.hilfen`)===1&&ev(`kampSeen(META.kamp.tips.tagende)`)===false,'Ja → Tipps dieses Zoos kommen wieder');
 ev(`state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);ev(clk('[data-kstart="flussufer"]'));await wait(30);ev(clk('[data-khilfe="0"]'));await wait(30);
 T(ev(`state.kamp.hilfen`)===0&&ev(`kampSeen(META.kamp.tips.tagende)`)===true&&ev(`kampSeen('oase')`)===true,'Nein → bekannte Tipps bleiben aus');
 ev(`state.kamp.hilfen=1`);T(ev(`kampSeen('oase')`)===true,'Ja gilt nur für Merker dieses Zoos');
 ev(`META.kamp.tipsOff=1;state=null;screen='kamp';screenArg={};renderAll()`);await wait(20);ev(clk('[data-kstart="flussufer"]'));await wait(30);
 T(!d.getElementById('kHilfe')&&!!ev(`state&&state.kamp`),'Jasper-Tipps aus: keine Frage');ev(`META.kamp.tipsOff=0`);
 // --- 3 🎯 im Hochformat ---
 ev(`state.kamp.q=[];state.kamp.g=2;modal=null;state.events=[];state.progs=[];render()`);await wait(10);
 T(!d.getElementById('btnTasksP').hidden&&d.body.classList.contains('tpon')&&d.getElementById('evs').closest('#taskPop')==null,'🎯 im Hochformat sichtbar, Leisten bleiben an ihrem Platz (Zoo-Abzeichen sichtbar)');
 ev(`state.events=[{id:Object.keys(EVENTS)[0],k:1}];render()`);await wait(10);
 T(!d.getElementById('btnTasksP').disabled&&d.querySelectorAll('#tpMore [data-ev]').length>=1,'🎯 aktiv, Ereignis als Kopie im Klapp-Fenster');
 ev(`state.tpOpen=true;render()`);const e0=ev(`document.querySelector('#tpMore [data-ev]').dataset.ev`);ev(clk('#tpMore [data-ev]'));await wait(10);T(ev(`!state.tpOpen`)&&(ev(`!!modal`)||ev(`!!state.infoProg`)||ev(`state.info!=null`)),'Klick im Klapp-Fenster wirkt wie das Original ('+e0+')');ev(`modal=null;state.infoProg=null;state.info=null;render()`);
 ev(clk('#btnTasksP'));await wait(10);const op=ev(`state.tpOpen===true&&!document.getElementById('taskPop').hidden`);
 d.getElementById('board').dispatchEvent(new w.Event('pointerdown',{bubbles:true}));await wait(10);
 T(op&&ev(`!state.tpOpen&&document.getElementById('taskPop').hidden`),'🎯 öffnet, Tippen daneben schließt');
 ev(`document.body.classList.add('land');portTasks()`);T(d.getElementById('btnTasksP').hidden,'Querformat: kein zweiter 🎯 (Leiste bleibt)');ev(`document.body.classList.remove('land');render()`);
 // --- 6 Banner-Reihe + Tipp wartet ---
 ev(`MBQ=[];MBT=0;document.querySelectorAll('.mbanner').forEach(e=>e.remove());mbanner('<b>Eins</b>');mbanner('<b>Zwei</b>')`);
 T(d.querySelectorAll('.mbanner').length===1&&ev(`MBQ.length`)===1&&ev(`mbBusy()`),'Banner nacheinander: eins sichtbar, eins wartet');
 T(!/appendChild\(bn\)/.test(ev(`build.toString()`))&&/mb2/.test(ev(`build.toString()`)),'Meilenstein/Vielfalt/Reinheit über die Reihe, Vielfalt+Reinheit eine Meldung');
 ev(`state.kamp.tip=null;state.kamp.tSh={};META.kamp.tips={};state.phase='play';state.buildings=[];P('zebras');P('zebras');P('zebras');kampRenderCheck&&0`);
 ev(`kampTipCheck()`);const t0=ev(`state.kamp.tip`);
 await wait(5700);T(!ev(`mbBusy()`)&&d.querySelectorAll('.mbanner').length===0,'Banner-Reihe leert sich');
 ev(`kampTipCheck()`);const t1=ev(`state.kamp.tip`);T(!t0&&!!t1,`Tipp wartet auf das letzte Banner (vorher ${t0}, danach ${t1})`);
 // Text in Bannern farbig
 ev(`mbanner('<b>X</b><span>×1,2 Natur</span>')`);T(d.querySelector('.mbanner .bnN')!=null,'Banner: Natur farbig');
 // --- 1 Jasper-Lage ---
 T(ev(`typeof kampPlatz==='function'&&typeof kampCoachPlatz==='function'&&typeof kampTipZiele==='function'`),'Lage-Helfer vorhanden (Messung im Browser: quer.js Schritt 34)');
 T(ev(`VERSION`)==='0.9918a','Version 0.9918a');
}catch(e){L('EXC',e.stack)}process.exit(0)})();
