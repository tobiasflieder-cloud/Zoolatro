// 0.9907a: Ausbau-Vorschau, feste Drehung, Frühling, Profile, Freundschaften im Startdeck, Lage am Rand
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
const startC=(ev,deck,habs)=>ev(base+`enterCamp(0,true,'${deck}','z2',${JSON.stringify(habs||['wasser','savanne','wald','wueste'])},NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.surprise=null;state.rule=null;state.phase='play';`+H);
(async()=>{try{
 let dom=neu(5),w=dom.window,d=w.document,ev=x=>w.eval(x),J=x=>JSON.parse(ev(`JSON.stringify(${x})`));await wait(200);
 T(ev('VERSION')==='0.9907a','Version');
 // ===== 1. Ausbau- und Umzugs-Vorschau =====
 startC(ev,'grund');
 const p1=J(`(()=>{state.bp=9;put([['zebras',A0]]);state.buildings[0].cells=[A0,NB[0]];syncCtx();state.hand=['zebras'];selectCard(0);state.preview=previewAt({q:A0[0],r:A0[1]});render();const I=document.getElementById('info');
   const o={paper:I.classList.contains('paper'),head:(I.querySelector('.bmh')||{}).textContent||'',gain:(I.querySelector('.mkr')||{}).textContent||'',detb:!!I.querySelector('.detb,.mkdet'),sm:!!I.querySelector('.pc-sm[data-det]'),foot:/Braucht keinen neuen Platz/.test(I.textContent)};
   state.selected=null;state.preview=null;startMove(state.buildings[0]);render();o.mv=(I.querySelector('.bmh')||{}).textContent||'';o.mvp=I.classList.contains('paper');state.moving=null;return o})()`);
 T(p1.paper&&p1.sm&&!p1.detb&&/I → II/.test(p1.head)&&/Zoo/.test(p1.gain)&&p1.foot,`Ausbau-Vorschau im Papier-Look: „${p1.head}“ · „${p1.gain}“`);
 T(p1.mvp&&/Umzug/.test(p1.mv),`Umzugs-Vorschau im Papier-Look („${p1.mv}“)`);
 // ===== 2. Drehung fest je Zoo =====
 const p2=J(`(()=>{const r0=ROT,v0=state.vrot;computeView();computeView();const r1=ROT;const s0=JSON.parse(JSON.stringify(state));restoreGame(s0);computeView();const r2=ROT;
   delete state.vrot;computeView();const r3=state.vrot!=null;state.vrot=!ROT;computeView();const keep=ROT===state.vrot;state.vrotL=!state.vrotL;computeView();const re=state.vrotL===viewLand();return{r0,v0,r1,r2,r3,keep,re}})()`);
 T(p2.v0===p2.r0&&p2.r1===p2.r0&&p2.r2===p2.r0,`Drehung bleibt bei erneutem computeView und nach Laden (${p2.r0})`);
 T(p2.r3&&p2.keep&&p2.re,'alter Stand ohne vrot bekommt einen; gespeicherte Drehung gewinnt; Wechsel Hoch/Quer entscheidet neu');
 // ===== 3. Frühling: Fehlbetrag ins Sommerziel =====
 startC(ev,'grund');
 const p3=J(`(()=>{put([]);const t0=seOf(0).target,s1=seOf(1).target;state.season=0;state.day=DAYS-1;state.seasonScore=t0-500;state.dayPts=[0,0,0,t0-500];state.money=50;const m0=state.money;endDay();render();
   const o={ph:state.phase,rest:state.fruehRest,t1:seOf(1).target,s1,eb:state.earlyBonus||0,m:state.money-m0,modal:document.getElementById('modalRoot').textContent.slice(0,140),bar:document.getElementById('sTarget').textContent};
   state.season=1;state.day=DAYS-1;state.seasonScore=0;state.dayPts=[0,0,0,0];render();o.bar1=document.getElementById('sTarget').textContent;endDay();o.ph1=state.phase;return o})()`);
 T(p3.ph==='seasonWon'&&p3.rest===500&&p3.t1===p3.s1+500&&p3.eb===0,`Frühling verfehlt: kein Aus, 500 aufs Sommerziel (${p3.s1} → ${p3.t1}), kein Früh-Bonus`);
 T(/Frühlingsziel verfehlt/.test(p3.modal)&&/aus dem Frühling/.test(p3.bar1),`Fenster „🌱 Frühlingsziel verfehlt“ und Sommerziel „${p3.bar1}“`);
 T(p3.ph1==='lost','Sommer verfehlt: Aus wie bisher');
 // ===== 4. Profile =====
 const P=[];
 startC(ev,'freizeit');
 P.push(J(`(()=>{const sh=one(c=>c.cat==='gehege'&&tg('show')(c)&&!tg('scheu')(c))[0],sc=one(c=>c.cat==='gehege'&&tg('scheu')(c)&&!tg('show')(c))[0],at=one(c=>c.cat==='attr'&&!tg('trubel')(c)&&!tg('ruhig')(c))[0]||one(c=>c.cat==='attr')[0];put([[sh,A0],[at,NB[0]],[sc,[NB[0][0]+DIRS[1][0],NB[0][1]+DIRS[1][1]]]]);
   return{a:pfl(state.buildings[0]),s:pfl(state.buildings[2]),sp:specPrice?specPrice(Object.keys(SPEC)[0]):0,max:maxSpec()}})()`));
 T(/Zirkusdirektor: Showtier neben Attraktion/.test(P[0].a)&&/Zirkusdirektor: scheu neben Attraktion/.test(P[0].s),'🎩 Zirkusdirektor: Showtier ×1,2 B und scheu ×0,8 N neben Attraktion ('+JSON.stringify(P[0]).slice(0,300)+')');
 startC(ev,'geniesser');
 P.push(J(`(()=>{const e=one(c=>c.cat==='essen'&&!c.rq)[0],e2=one(c=>c.cat==='essen'&&!c.rq,2)[1],g=one(c=>c.cat==='gehege'&&!c.rq,3);put([[e,A0],[g[0],NB[0]],[g[1],NB[2]],[e2,NB[4]]]);const f=Object.keys(FOOD).find(x=>{try{return fdFits(x,g[2])}catch(_){return false}});state.buildings.push({id:200,key:fdKey(g[2],f),cells:[[A0[0]+3,A0[1]-3]],lvl:1});syncCtx();
   return{e:pfl(state.buildings[0]),g:pfl(state.buildings[4]),inc:dayIncome(100,50,10).total}})()`));
 startC(ev,'grund');const incG=ev(`dayIncome(100,50,10).total`);
 T(/Sterneköchin: 2\+ Tierarten/.test(P[1].e)&&/Konkurrenz/.test(P[1].e)&&/Futter \+1\/\+1/.test(P[1].g),'🧑‍🍳 Sterneköchin: 2 Tierarten ×1,2 B, Konkurrenz ×0,8 B, Futter +1/+1');
 T(P[1].inc===incG,`Sterneköchin: Eintritt/Pflege wie ohne Profil (${P[1].inc} = ${incG})`);
 startC(ev,'forscher');
 P.push(J(`(()=>{const sz=one(c=>c.cat==='schutz'&&!c.rq)[0],bd=one(c=>c.cat==='gehege'&&tg('bedroht')(c))[0];put([[sz,A0],[bd,NB[0]]]);return{s:pfl(state.buildings[0]),pc:costOf('popcorn'),mile:MILE.wasser.n}})()`));
 startC(ev,'grund');const g0=J(`({pc:costOf('popcorn'),mile:MILE.wasser.n})`);
 T(/Biologin: neben bedrohtem Tier/.test(P[2].s)&&P[2].pc===g0.pc+1&&P[2].mile===g0.mile,`🧑‍🔬 Biologin: Naturschutz ×1,2 N, Gastro +1 BP (${P[2].pc}), Meilensteine wie ohne Profil`);
 startC(ev,'kueste');P.push(J(`(()=>{const wg=one(c=>c.cat==='gehege'&&c.hab==='wasser')[0];put([[wg,A0]]);return pfl(state.buildings[0])})()`));
 T(/Kapitänin: Wasser-Gehege ohne Wasser-Nachbar/.test(P[3]),'🧑‍✈️ Kapitänin: einzelnes Wasser-Gehege ×0,8 N');
 startC(ev,'dschungel');P.push(J(`(()=>{put([['affen',A0],['papageien',NB[0]]]);return lines(state.buildings[0])})()`));
 T(/Freundschaft mit .*🧭 ×1,2/.test(P[4]),'🧭 Dschungelforscher: Freundschaft ×1,2 stärker');
 startC(ev,'oase');P.push(J(`(()=>{const wg=one(c=>c.cat==='gehege'&&c.hab==='wueste')[0],sz=one(c=>c.cat==='schutz'&&!c.rq)[0];put([[wg,A0],[sz,NB[3]]]);state.buildings[0].lvl=3;syncCtx();return{w:lines(state.buildings[0]),s:pfl(state.buildings[1]),m:state.money}})()`));
 T(/Dschinn: Wüsten-Gehege/.test(P[5].w)&&/Dschinn: Naturschutz/.test(P[5].s)&&P[5].m===10,`🧞 Dschinn: Wüsten-Gehege ×1,2 B, Naturschutz ×0,8 N, Startgeld 10 (${P[5].m})`);
 // Startdecks
 const dk=J(`(()=>{const o={};for(const id of Object.keys(DECKS)){const D=DECKS[id],H=D.type&&HAB[D.type]?[D.type,...['wasser','savanne','wueste'].filter(h=>h!==D.type)].slice(0,3):['wasser','savanne','wueste'],L=deckCards(id,H),n=c=>L.filter(k=>CARDS[k].cat===c).length;o[id]=[L.length,n('gehege'),n('attr'),n('essen'),n('schutz')].join('/')}return o})()`);
 const okDeck=Object.entries(dk).every(([id,v])=>id==='grund'||(['kueste','steppe','dschungel','oase','polar','alpen'].includes(id)?/^16\/10\//.test(v):/^16\/9\//.test(v)));
 T(okDeck,`Startdecks: Lebensraum-Profile 10 Tiere, Gebäude-Profile 9 Tiere + 7 Gebäude (${Object.entries(dk).map(([k,v])=>k+' '+v).join(' · ')})`);
 // ===== 5. Freundschaften im Startdeck =====
 const HS=[['wasser','savanne','wueste'],['wasser','savanne','wald','wueste'],['wald','arktis','wasser'],['gebirge','wald','wueste'],['arktis','gebirge','savanne']];
 for(const mode of['gesperrt','frei']){const sl=mode==='gesperrt'?`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{},v91:1,fs:{'h:arktis':1,'h:gebirge':1},z2:{st:{grund:1},ch:{}}}`:`{name:'T',created:1,last:1,game:null,perks:{},games:0,ctype:{}}`;
   const r=J(`(()=>{const bad=[];let n=0;for(const H0 of ${JSON.stringify(HS)})for(const id of Object.keys(DECKS)){const D=DECKS[id],H=D.type&&HAB[D.type]&&!H0.includes(D.type)?[D.type,...H0.slice(0,2)]:H0;${base.replace(/META.slots\[0\]=\{[^;]*\};/,'')}state=null;META.slots[0]=${sl};META.lastSlot=0;META.active=0;CTX.habs=['wasser','savanne','wueste'];
     enterCamp(0,true,id,'z2',H,NOPROF,1);n++;const G=runOf().deck.filter(k=>CARDS[k]&&CARDS[k].cat==='gehege'),dup=G.filter((k,i)=>G.indexOf(k)!==i),pr=[];for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const f=friendOf(G[i],G[j]);if(f>=0&&!(FRIENDS[f].includes('zebras')&&FRIENDS[f].includes('giraffen')))pr.push(G[i]+'+'+G[j])}
     if(dup.length||pr.length)bad.push(id+' '+H.join('+')+': '+[...dup.map(x=>'2×'+x),...pr].join(','))}return{n,bad}})()`);
   T(!r.bad.length,`Startdeck ${mode}: ${r.n} Läufe ohne Freundschafts-Paar (außer Zebras + Giraffen) und ohne Doppel${r.bad.length?' – '+r.bad.join(' | '):''}`)}
 T(ev(`FRIENDS.length`)===14&&ev(`friendOf('otter','schwan')`)<0,'Otter + Schwan keine Freunde mehr (14 Freundschaften)');
 // ===== 6. Lage am Rand =====
 const p6=J(`(()=>{${base}META.lage=1;LAGE_DATEN.chance=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);modal=null;state.ruleIntro=0;state.wishIntro=0;state.rule=null;state.phase='play';
   const L=state.lage;if(!L)return{none:1};const S=new Set(BOARD.map(c=>hk(...c))),edge=BOARD.filter(([q,r])=>DIRS.some(([dq,dr])=>!S.has(hk(q+dq,r+dr)))).length;
   const R=new Set(L.rand),st=[L.rand[0]],seen=new Set([L.rand[0]]);while(st.length){const[q,r]=st.pop().split(',').map(Number);for(const[dq,dr]of DIRS){const k=hk(q+dq,r+dr);if(R.has(k)&&!seen.has(k)){seen.add(k);st.push(k)}}}
   const exp=BOARD.filter(c=>L.rand.some(k=>hexDist(c,k.split(',').map(Number))<=LAGE_DATEN.abstand)).length;
   state.lage.key='mall';syncCtx();const ein=L.area[0].split(',').map(Number),aus=BOARD.find(c=>!L.area.includes(hk(...c))&&!TERR.get(hk(...c)));const e=one(c=>c.cat==='essen'&&!c.rq)[0];
   state.buildings=[{id:1,key:e,cells:[ein],lvl:1},{id:2,key:e,cells:[aus],lvl:1}];syncCtx();const li=pfl(state.buildings[0]),lo=pfl(state.buildings[1]);
   render();const ov=document.getElementById('board').querySelectorAll('.lagez').length,art=!!document.getElementById('board').querySelector('.lages');
   const s0=JSON.parse(JSON.stringify(state));restoreGame(s0);const kept=state.lage&&state.lage.key==='mall'&&state.lage.area.length===L.area.length;
   META.pvOff=1;render();const ovOff=document.getElementById('board').querySelectorAll('.lagez').length;META.pvOff=0;
   return{edge,rand:L.rand.length,conn:seen.size===L.rand.length,area:L.area.length,exp,li,lo,ov,art,kept,ovOff,aus:!!aus}})()`);
 T(!p6.none&&Math.abs(p6.rand-p6.edge/4)<=1.5&&p6.conn&&p6.area===p6.exp,`Lage: Randabschnitt ${p6.rand} von ${p6.edge} Randfeldern, zusammenhängend, Bereich ${p6.area} Felder (Abstand ≤ 1, seit 0.9915a)`);
 T(/Shopping-Mall: ×1,2 B 1.2\/1/.test(p6.li)&&!/Shopping-Mall/.test(p6.lo),'Lage wirkt im Bereich (Gastro ×1,2 B), außerhalb nicht');
 T(p6.ov===p6.area&&p6.art&&p6.ovOff===p6.area,'Bereich auf dem Brett markiert (auch bei „Vorschau aus“), Streifen am Rand');
 T(p6.kept,'Lage bleibt nach Speichern und Laden');
 const p6b=J(`(()=>{${base}META.lage=0;LAGE_DATEN.chance=1;enterCamp(0,true,'grund','z2',['wasser','savanne','wueste'],NOPROF,1);return{l:state.lage||null}})()`);
 T(!p6b.l,'Schalter aus: keine Lage');
}catch(e){console.log('EXC',e.stack)}process.exit(0)})();
