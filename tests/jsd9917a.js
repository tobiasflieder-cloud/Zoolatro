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
