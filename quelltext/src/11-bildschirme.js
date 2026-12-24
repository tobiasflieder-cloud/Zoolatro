// 0.71a: Zurück nach der Stufenwahl – der eben gestartete Lauf wird verworfen, der alte Stand des Speicherplatzes kommt zurück
let ZSTART=null;
const zlBackOk=()=>{try{if(!(ZSTART&&state&&state.zl&&!TUTNOW&&META.active===ZSTART.slot&&(state.zoo||0)===0&&state.season===0&&state.day===0&&!state.buildings.length))return false;if(modal==='zoo')return true;if(!modal)ZSTART=null;return false}catch(e){return false}};
function zlBack(){const Z=ZSTART;if(!Z)return;ZSTART=null;const sl=META.slots[Z.slot];if(sl){const r=JSON.parse(Z.run),a=JSON.parse(Z.alt);if(r)sl.run=r;else delete sl.run;if(a)sl.runAlt=a;else delete sl.runAlt}
  META.active=Z.active;META.lastSlot=Z.last;META.lastMode=Z.mode;state=null;modal=null;Sfx.select();saveMeta();screen='cdeck';screenArg=Z.arg;renderAll()}
//@@ modul: 11-bildschirme
function crewardHtml(){const a=screenArg,sl=activeSlot(),run=sl.run;if((run.vNow||[]).length&&!a.vAck)return verstWinHtml(run.vNow,'<button class="btn main big" data-vack="1">Weiter</button>');if((run.newNow||[]).length&&!a.deckAck)return deckWinHtml(run.newNow,'<button class="btn main big" data-cdack="1">Weiter</button>');
  const cardRow=(k,btn)=>{const c=CARDS[k],nd=cnt(run.deck,x=>x===k),rg=rgOf(c.rar);return`<div class="pcard kcard${nd?' hasdk':''}${rg?' '+rg:''}">${glzHtml(rg,glzI(k))}${nd?`<span class="indeck">schon ${nd}× im Deck</span>`:'<span class="indeck nw">neu</span>'}<span class="ic">${icB(c)}</span><div class="info2"><span class="nm">${c.name}</span>
      <span class="meta3">${metaTxt(c)}${rg?' · '+rgName(rg):''} · ${costOf(k)} BP${perkN(k)?` · 🏅 ${perkN(k)}`:''} · ${cnt(run.deck,x=>x===k)?'im Deck: '+cnt(run.deck,x=>x===k)+'×':'neu für dich'}</span>
      <span class="bigvals"><span class="a">${c.a} B</span><span class="s">${c.s} N</span>${miniShape(k)}</span>${fxHtml(c)}</div><div class="pb">${btn}</div></div>`};
  if(a.step==='won'){const st=run.stats||newStats(),prev=Math.max(0,...(META.cscores||[]).map(x=>x.pts||0)),rec=(run.total||0)>prev,zp=run.zooPts||[],NG=runGoal(run),off=NG-zp.length,
      top=Object.entries(st.cards||{}).filter(([k])=>CARDS[k]).sort((x,y)=>(y[1].a+y[1].s)-(x[1].a+x[1].s))[0],built=Object.values(st.tally||{}).reduce((x,y)=>x+y,0),D=DECKS[run.deckId]||DECKS.grund,
      box=(k,v,d='')=>`<div class="sumbox"><span class="k">${k}</span><span class="v">${v}</span>${d?`<span class="d">${d}</span>`:''}</div>`,cols=['#ffd166','#ff7a59','#35c9b5','#7fb2ff','#f78fb3','#b8e986'];
    let conf='';if(!reduced)for(let i=0;i<46;i++){const d=(2.6+Math.random()*2.6).toFixed(2);conf+=`<i style="left:${(Math.random()*100).toFixed(1)}%;background:${cols[i%cols.length]};animation-duration:${d}s;animation-delay:${(Math.random()*3).toFixed(2)}s;--dx:${Math.round(Math.random()*120-60)}px"></i>`}
    if(!a.shown){a.shown=1;setTimeout(wonAnim,40)}
    return`<div class="won"><div class="wconf" aria-hidden="true">${conf}</div><div class="wtrophy">🏆</div><h2>${run.wr?'Weltreise geschafft!':'Zoolatro geschafft!'}</h2><p class="wsub">Alle ${NG} Zoos gemeistert. Super, du hast es geschafft!</p>
      ${rec?'<span class="wrec">⭐ Neuer Rekord</span>':''}
      <div class="wzoos">${Array.from({length:NG},(_,i)=>{const c=CAMP[i]||CAMP[CAMP.length-1],mk=(run.maps&&run.maps[i])||c.map,wt=run.wr&&(run.wrRoute||[]).find(x=>x.z===i);return`<div style="animation-delay:${(.3+i*.25).toFixed(2)}s"><span>${wt?wrK(wt.k).icon:MAPS[mk].icon}</span><b>Zoo ${i+1}</b><small>${wt?esc(wt.ort||wrK(wt.k).name):MAPS[mk].name}</small><em>${zp[i-off]!=null?fmt(zp[i-off]):'–'}</em></div>`}).join('')}</div>
      <div class="wtot"><small>Gesamtpunkte</small><div class="bigscore" id="wonTot" data-v="${run.total||0}">${fmt(run.total||0)}</div></div>
      ${(run.newDecks||[]).map(id=>`<p style="margin:0;color:var(--gold);font-weight:700">🎴 Neues Profil freigeschaltet: ${DECKS[id].icon} ${DECKS[id].name}</p>`).join('')}
      <h3 class="sh">Dein Team</h3><div class="slotrow"><span>${D.icon} ${D.name} 🏆</span>${(run.spec||[]).filter(id=>SPEC[id]).map(id=>`<span>${SPEC[id].icon} ${SPEC[id].name}</span>`).join('')}</div>
      ${fsRunHtml(run,sl,'🔓 Freischalt-Ziele dieses Laufs')}
      <h3 class="sh">Bestwerte des Laufs</h3><div class="sumgrid">${box('Bester Tag',st.best?fmt(st.best.pts):'–',st.best?`Zoo ${(st.best.zoo||0)+1} · ${SEASONS[st.best.season].name}, Tag ${st.best.day+1}`:'')}${box('Wertvollste Karte',top?CARDS[top[0]].icon+' '+CARDS[top[0]].name:'–',top?`${fmt(top[1].a)} B · ${fmt(top[1].s)} N`:'')}${box('Meilensteine',run.miles||0,'erreicht')}${box('Gehege/Gebäude gebaut',built)}</div>
      <button class="btn sub" data-runcopy="1" style="align-self:center">📋 Lauf kopieren</button><button class="btn main big" data-cend="1">Lauf abschließen und eintragen</button><button class="btn sub big" data-cendless="1">Endlos weiterspielen</button></div>`}
  const stp=['prev','perk','card','trim','spec','next'],si=stp.indexOf(a.step),pk=a.step!=='prev'&&run.plan?`<button class="btn sub peekb" data-cpeek="1">🗺️ Nächster Zoo ansehen</button>`:'',sg=run.wr?({card:0,trim:0,spec:1,next:1}[a.step]??2):[0,1,2,2,3,3][si],steps=`<div class="steps">${(run.wr?['Karten & Deck','Team','🌍 Reiseziel']:['Nächster Zoo','Verbessern','Karten & Deck','Team & Start']).map((l,i)=>`<span class="${i===sg?'on':i<sg?'ok':''}">${i<sg?'✓ ':''}${l}</span>`).join('')}</div>`;
  let head=`<h2>Zoo ${run.zoo} geschafft!</h2>${run.z2?z2NewsHtml(run):''}${ulWait(sl).length?`<p style="margin:0;color:var(--muted);font-size:13px">📦 Wartet noch auf den nächsten geschafften Zoo: ${ulWait(sl).join(', ')}</p>`:''}${(run.newNow||[]).map(id=>`<p style="margin:0;color:var(--gold);font-weight:700">🎴 Neues Profil freigeschaltet: ${DECKS[id].icon} ${DECKS[id].name}</p>`).join('')}${steps}${guideHtml()}${a.peek||a.step==='prev'?'':pk}${a.peek||a.step==='prev'?'':runOverviewHtml(run,a.step==='next')}`;
  if(run.wr&&a.first)head=''; // 0.85a: Wahl vor Zoo 1
  /* 0.9911a: im Tutorial nach Zoo 1 führt Jasper kurz durch „Karten & Deck“ und „Team“ */
  const jz=(run.tut&&run.zoo===1)?({card:'zwischen_karten',trim:'zwischen_karten',spec:'zwischen_team',next:'zwischen_team'})[a.step]:null;if(jz&&TUT_DATEN.texte[jz])head+=`<div class="ghint"><div class="gh1">Jasper</div><p>${TUT_DATEN.texte[jz]}</p></div>`;
  if(run.wr&&a.step==='wr')return wrPickHtml(run,a,head);
  if(run.wr&&a.step==='wrgift')return`${head}<h3 class="sh">🎁 Mitbringsel: eine Karte zur Wahl</h3><p style="margin:0">Aus ${esc((run.wrDest||{}).ort||wrK((run.wrDest||{}).k).name)} bringst du eine besondere Karte mit. Sie kommt gratis in dein Lauf-Deck.</p>
    <div style="display:flex;flex-direction:column;gap:8px">${(a.wrCards||[]).map(k=>cardRow(k,`<button class="btn main" data-wrgk="${k}">Nehmen<br><b>gratis</b></button>`)).join('')}</div><button class="btn sub" data-wrgk="-">Keine nehmen, Zoo starten</button>`;
  if(run.plan&&(a.step==='prev'||a.peek))return head+planHtml(run,a);
  if(a.step==='perk'){const opts=a.pro||(a.pro=rollPraeg());
    if(a.ppick&&PRAEG[a.ppick]){const P=PRAEG[a.ppick],cnt0={};for(const k of run.deck)cnt0[k]=(cnt0[k]||0)+1;const ks=Object.keys(cnt0).filter(k=>CARDS[k]&&(!P.geh||CARDS[k].cat==='gehege')).sort((x,y)=>CARDS[x].name.localeCompare(CARDS[y].name));
      return`${head}<div class="bar2"><h3 class="sh" style="margin:0">${P.icon} ${P.name}: auf welche Karte?</h3><button class="btn sub" data-cpback="1">Andere Verbesserung</button></div><p style="margin:0;color:var(--muted)">${P.text}. Sie gilt für <b>ein Exemplar</b> dieser Karte in deinem Deck, für den ganzen Lauf. Hat die Karte schon eine Verbesserung, wird sie ersetzt.</p>
      <div style="display:flex;flex-direction:column;gap:8px">${ks.map(k=>cardRow(k,`<button class="btn main" data-cprk="${k}">${CARDS[k].pr?'Ersetzen':'Wählen'}</button>`+(cnt0[k]>1?`<small style="display:block;color:#5d6b60">${cnt0[k]}× im Deck</small>`:''))).join('')}</div>`}
    return`${head}${a.lastPr?`<p style="margin:0;color:var(--gold)">${CARDS[a.lastPr].name} ist verbessert.</p>`:''}<h3 class="sh">${a.wrPerk?'✨ Belohnung: Prägung nach Wahl':'Verbesserung wählen'}</h3><p style="margin:0">Wähle eine von drei Verbesserungen und lege sie danach auf eine Karte deines Decks. Sie gilt den ganzen Lauf, eine pro Karte.</p>
      <div class="perkgrid">${opts.map(id=>{const P=PRAEG[id];return`<button class="perkcat" data-cpr="${id}"><span class="ex">${P.icon}</span><span class="nm">${P.name}</span><span class="tx">${P.text}</span></button>`}).join('')}</div>
      <button class="btn sub" data-cskip="perk">Überspringen</button>`}
  const trimSec=()=>{const T=a.trimmed||[],left=Math.max(0,Math.min(3-T.length,run.deck.length-MINDECK)),can=left>0;return`<h3 class="sh">Dein Deck aufräumen</h3><p style="margin:0">Wenn du möchtest, sortiere bis zu <b>3 Karten</b> aus. Sie verschwinden für den Rest des Laufs. Endgültig wird es erst mit „Fertig“.</p>
    <p style="margin:0;color:var(--gold);font-weight:700">Deck: ${run.deck.length} Karten · mindestens ${MINDECK} · noch ${left} aussortierbar</p>
    ${deckMixHtml(run.deck)}
    ${deckRows(run.deck,k=>`<button class="btn sub" data-ctrim="${k}" ${can?'':'disabled'}>Aussortieren</button>`)}
    ${T.length?`<h3 class="sh">Aussortiert (${T.length}/3)</h3><div class="drows">${T.map((t,i)=>`<div class="drow out"><span class="ic">${ic(CARDS[t.k])}</span><span class="inf"><b>${CARDS[t.k].name}</b></span><button class="btn sub" data-cuntrim="${i}">Zurückholen</button></div>`).join('')}</div>`:''}`};
  if(a.step==='card'){const K=run.kasse||0,got=a.got||0,pr=zkCard(got),rp=zkRoll(a);return`${head}<h3 class="sh">Neue Karten für dein Lauf-Deck</h3><p style="margin:0">Die erste Karte ist gratis. Weitere kaufst du mit der <b>Zoo-Kasse</b>, das sind deine übrigen Taler aus dem letzten Zoo. Was übrig bleibt, verfällt beim Start des nächsten Zoos.</p>
    <p style="margin:0;font-weight:700;color:var(--gold)">🪙 Zoo-Kasse: ${fmt(K)} · ${got} von 3 Karten genommen</p>
    <div class="dmixw"><small>Dein Lauf-Deck (${run.deck.length}):</small>${deckMixHtml(run.deck)}</div>
    ${got<3?`<div style="display:flex;flex-direction:column;gap:8px">${a.cards.map(k=>cardRow(k,pr>K?`<button class="btn sub" disabled>Kaufen<br><b>🪙 ${pr}</b></button>`:`<button class="btn main" data-ccard="${k}">${got?`Kaufen<br><b>🪙 ${pr}</b>`:'Nehmen<br><b>gratis</b>'}</button>`)).join('')}</div><button class="btn sub" data-creroll="1" ${rp>K?'disabled':''}>🎲 Andere Karten · 🪙 ${rp}</button>`:'<p style="margin:0;color:var(--gold);font-weight:700">✓ Drei Karten genommen.</p>'}
    ${trimSec()}<button class="btn main big" data-cskip="card">Fertig, weiter zum Team</button>`};
  if(a.step==='trim')return`${head}<p style="margin:0;color:var(--gold);font-weight:700">✓ Drei Karten gewählt.</p>${trimSec()}<button class="btn main big" data-cskip="trim">Fertig, weiter zum Team</button>`;
  if(a.step==='spec'||a.step==='next'){const full=(run.spec||[]).length>=maxSpec(),hired=a.hired&&SPEC[a.hired];return`${head}<h3 class="sh">📁 Bewerbermappe (gratis)</h3>${hired?`<p style="margin:0;color:var(--gold);font-weight:700">${SPEC[a.hired].icon} ${SPEC[a.hired].name} ist jetzt im Team.</p>`:`<p style="margin:0">Wähle 1 von ${a.opts&&a.opts.length||mappeN()}, kostenlos. Spezialisten haben eine Sonderregel und bleiben für den ganzen Lauf. Du hast ${maxSpec()} Plätze.</p>${full?'<p style="margin:0;color:#ffb3b5">Alle Plätze sind belegt. Entlasse unten jemanden, um Platz zu schaffen.</p>':''}
    ${specDeckMix(run.deck)}<div style="display:flex;flex-direction:column;gap:8px">${(a.opts||[]).map(id=>specCard(id,`<button class="btn main" data-cspec="${id}" ${full?'disabled':''}>Einstellen</button>`)).join('')}</div>`}
    ${teamHtml(full&&!hired?'cfire':null)}
    ${fsRunHtml(run,sl,'🔓 Deine Freischalt-Ziele in diesem Lauf')}
    <p style="margin:0;color:var(--muted);font-size:13px">Zoo und Taler beginnen wieder bei null. Bisher ${fmt(run.total)} Punkte in diesem Lauf.</p>
    ${run.tut&&!run.wr?`<button class="btn main big" data-gend="1">🎓 Tutorial abschließen</button>`:run.wr?`<button class="btn main big" data-cwr="1">Weiter: Reiseziel wählen 🌍</button><button class="btn sub" data-go="title">Später weiterspielen</button>`:`<button class="btn main big" data-cstart="1">Zoo ${run.zoo+1} starten${hired||full?'':' (ohne neuen Spezialisten)'}</button><button class="btn sub" data-go="title">Später weiterspielen</button>`}`}
  const cf=cfOf(run),lv=['','mild','mittel','hart'][cf.k];
  return`${head}<h3 class="sh">Zoo ${run.zoo+1}: ${MAPS[cf.map].icon} ${MAPS[cf.map].name}</h3><p style="margin:0">${MAPS[cf.map].text}</p>
    <div class="sumgrid"><div class="sumbox"><span class="k">Saisonziele</span><span class="v">×${String(cf.mult).replace('.',',')}</span><span class="d">Winter: ${fmt(Math.round(SEASONS[3].target*cf.mult/100)*100)}</span></div>
      <div class="sumbox"><span class="k">Ereignisse</span><span class="v">${cf.n} je Saison</span><span class="d">Stärke ${lv}${cf.hard?', auch Baustelle und Ausbruch':''}</span></div>
      <div class="sumbox"><span class="k">Zusätzliche Felsen</span><span class="v">+${cf.rocks}</span></div><div class="sumbox"><span class="k">Dein Deck</span><span class="v">${run.deck.length} Karten</span><span class="d">${(run.spec||[]).length}/${maxSpec()} Spezialisten</span></div></div>
    ${evLine(a.ev,'im Frühling')}
    <p style="margin:0;color:var(--muted);font-size:13px">Zoo und Taler beginnen wieder bei null. Bisher ${fmt(run.total)} Punkte in diesem Lauf.</p>
    <button class="btn main big" data-cstart="1">Zoo ${run.zoo+1} starten</button><button class="btn sub" data-go="title">Später weiterspielen</button>`}
const zkCard=n=>[0,12,18][n]||0,zkRoll=a=>5+3*(a.rr||0); // Zoo-Kasse: Preise für weitere Karten und Neuwurf
function zkPools(run){const H=run.habs||habsNow(),okHab=k=>{const h=CARDS[k].hab||CARDS[k].rq;return!h||H.includes(h)},base=Object.keys(CARDS).filter(k=>okHab(k)&&!CARDS[k].gone&&kampKatOk(CARDS[k])&&!fsLocked(k)&&!(CARDS[k].cat==='verst'&&!verstOn(k))&&!(CARDS[k].tags.includes('einmalig')&&cnt(run.deck,x=>baseK(x)===k)>=((run.spec||[]).includes('sammel')?2:1))), // 0.97a: Sammlerstück (Team aus dem Lauf)

      rare=base.filter(k=>(CARDS[k].bonus_&&!run.cards.includes(k))||(!CARDS[k].bonus_&&['selten','sehr selten'].includes(CARDS[k].rar))),comm=base.filter(k=>!CARDS[k].bonus_&&CARDS[k].rar==='gewöhnlich'&&CARDS[k].cat!=='verst');return{rare,comm}} // Kartenwahl-Lose (0.85a ausgelagert, auch für 🎁 Mitbringsel)
// 0.97a: Selten-Los nach Gewicht ziehen (Gewichte aus RARW: selten/Bonus wie selten, legendär, Promis eigenes Gewicht; Forscher ×2,5 aus dem Lauf-Team), ohne Doppel
const zkW=(run,k)=>{const c=CARDS[k];return(c.cat==='verst'?RARW.promi:c.bonus_?RARW.selten:(RARW[c.rar]||0))*((run.spec||[]).includes('talent')?2.5:1)};
function zkOrder(run,L){const P=L.slice(),out=[];while(P.length){const W=P.map(k=>zkW(run,k)),T=W.reduce((x,y)=>x+y,0);let i=0;if(T>0){let r=Math.random()*T;while(i<P.length-1&&(r-=W[i])>=0)i++}else i=Math.floor(Math.random()*P.length);out.push(P.splice(i,1)[0])}return out}
function zkDeal(run,a){a.round=a.round||1;const{rare,comm}=zkPools(run);
    // 0.84a: Platz 1 immer selten/legendär (Bonus-Karten zählen wie seltene), Platz 2 zu 50 %, Platz 3 gewöhnlich; Forscher: 2 Plätze
    {const n=3,R=zkOrder(run,rare),C=shuffle(comm),out=[],take=(L,alt)=>{const k=L.find(x=>!out.includes(x))||alt.find(x=>!out.includes(x));if(k)out.push(k)};
      take(R,C);if(n>=2){if(Math.random()<.5)take(R,C);else take(C,R)}if(n>=3)take(C,R);a.cards=out}if(run.zl)a.cards=a.cards.map(k=>{if(CARDS[k].cat==='verst')return k;const r=Math.random(),e=r<.02?'r':r<.04?'s':r<.12?'g':'';return e?k+'~'+e:k})}
function crewardStep(step){const run=activeSlot().run,a=run.reward;a.step=step;
  if(step==='card')zkDeal(run,a);
  if(step==='trim')a.trim=a.trim||0;
  if(step==='wr'&&!run.wrOpts)wrRollOpts(run);
  if(step==='spec'){a.opts=rollSpecs(mappeN());z2Rb(run,a.opts)}
  a.peek=false;if(step==='next')a.ev=run.plan?run.plan.ev:(c=>c.spring&&!run.zl?rollEvents({...c,s:0}):[])(campCfg(run.zoo));
  saveMeta();renderScreen()}
function modeHtml(){const a=screenArg,i=a.slot,sl=META.slots[i]; // 0.73a: nur noch Zoolatro (Freies Spiel, Kampagne, Zoolatro 1 entfernt)
  const z2run=runFor(sl,'z2'),z2=a.z2fresh?`<div class="slot zlm z2m"><h3>Neuer Lauf?</h3><div class="meta2">Der laufende Lauf (${campStatus(z2run)}) geht verloren und kommt nicht in die Bestenliste.</div><div class="acts"><button class="btn main" data-cnew="${i}" data-zl="2">Ja, neuer Lauf</button><button class="btn sub" data-cancel="1">Abbrechen</button></div></div>`
    :`<div class="slot zlm z2m ${META.lastMode==='camp'&&sl.run&&sl.run.z2?'last':''}"><h3>🃏 Zoolatro</h3><p>Baue 5 Zoos nacheinander, jeder schwerer als der letzte. Ein <b>Profil</b> mit eigener Regel für den ganzen Lauf, goldene <b>Sonderfelder</b>, eine Bau-Auflage und im Winter eine <b>Winter-Bedingung</b>. Dazu <b>Stufen 1–8</b> für jedes Profil, <b>Regelbrecher</b>, <b>Zucht</b> und <b>Herausforderungen</b> im 📖 Zoo-Buch (🔓 Freischalten).</p><div class="meta2"><span><b>${campStatus(z2run)}${z2run?' · Stufe '+(z2run.stage||1):''}</b></span></div>
      <div class="acts">${z2run?`<button class="btn main" data-ccont="${i}" data-zl="2">▶ Lauf fortsetzen</button><button class="btn sub" data-cfresh="${i}" data-zl="2">Neuer Lauf</button>`:`<button class="btn main" data-cnew="${i}" data-zl="2">Lauf starten</button>`}</div></div>`;
  return`<div class="bar2"><h2>🦁 ${esc(sl.name)}</h2><button class="btn sub" data-go="slots">Zurück</button></div>${z2}<button class="btn sub" data-go="tut" style="align-self:flex-start">🎓 Neu hier? Tutorial spielen</button>`}
function renderAll(){if(state&&!screen)render();else renderModal();renderScreen()}

const SEAS_ICON=['🌱','☀️','🍂','❄️'];
const fdate=t=>{try{return new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit'})}catch(e){return''}};
const fago=t=>{const d=Math.round((Date.now()-t)/60000);return d<1?'gerade eben':d<60?`vor ${d} Min.`:d<1440?`vor ${Math.round(d/60)} Std.`:fdate(t)};
const campStatus=run=>!run?'Kein laufender Lauf':run.wr?'🌍 '+campStatus0(run):campStatus0(run),campStatus0=run=>run.reward&&run.reward.step==='wr'?`Reiseziel für Zoo ${run.zoo+1} wählen`:run.reward?`Zoo ${run.zoo} geschafft · Belohnung wählen`:run.game?`Zoo ${run.zoo+1} · ${SEASONS[run.game.season].name}, Tag ${Math.min(run.game.day+1,DAYS)}`:`Zoo ${run.zoo+1} startet`;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let titleBgSvg=null;
function titleBg(){if(titleBgSvg)return titleBgSvg;return withRot(false,()=>{let g='';const ic=['🐘','🦒','🐧','🐼','🦁','🍿','🌳','🐒','🦩','🐢'];let n=0;
  for(let r=-9;r<=9;r++)for(let q=-14;q<=14;q++){const[x,y]=px(q,r),h=Math.abs(Math.sin(q*12.9898+r*78.233)*43758.5)%1;
    const cls=h<.05?'w':h<.09?'s':h<.12?'f':h<.15?'d':((q-r)%2?'a':'');g+=`<polygon class="tb ${cls} ${h>.97?'blink':''}" points="${hexPts(x,y,SZ*.9)}"/>`;
    if(h>.15&&h<.185)g+=`<text x="${x}" y="${y}">${ic[n++%ic.length]}</text>`}
  return titleBgSvg=`<svg viewBox="-220 -140 440 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`})}
function slotHtml(i){const sl=META.slots[i],a=screenArg;
  if(a.edit===i)return`<div class="slot"><h3>${sl?'Umbenennen':'Neuer Zoo'}</h3><input id="slotName" maxlength="16" placeholder="Name deines Zoos" value="${esc(sl?sl.name:'')}"><div class="acts"><button class="btn main" data-sv="${i}">${sl?'Speichern':'Anlegen'}</button><button class="btn sub" data-cancel="1">Abbrechen</button></div></div>`;
  if(!sl)return`<div class="slot empty"><h3>Speicherplatz ${i+1}</h3><div class="meta2">Noch leer</div><button class="btn main" data-new="${i}">＋ Neuer Zoo</button></div>`;
  if(a.del===i)return`<div class="slot"><h3>${esc(sl.name)} löschen?</h3><div class="meta2">Laufendes Spiel, Zoolatro-Lauf und ${perkCount(sl)} Verbesserungen gehen verloren. Highscores bleiben erhalten.</div><div class="acts"><button class="btn main" data-delyes="${i}" style="background:var(--bad);color:#fff">Ja, löschen</button><button class="btn sub" data-cancel="1">Abbrechen</button></div></div>`;
  return`<div class="slot ${META.lastSlot===i?'last':''}"><h3>🦁 ${esc(sl.name)}</h3>
    <div class="meta2"><span>🃏 <b>${campStatus(runFor(sl,'z2'))}</b></span><span>Zuletzt: ${fago(sl.last)}</span><span>🏅 ${perkCount(sl)} Verbesserungen</span></div>
    <div class="acts"><button class="btn main" data-mode="${i}">▶ Spielen</button>
    <button class="btn sub" data-ren="${i}" aria-label="Umbenennen">✎</button><button class="btn sub" data-del="${i}" aria-label="Löschen">🗑</button></div></div>`}
function scoresHtml(){const hlE=META.scores.find(x=>x.date===screenArg.hl),f=screenArg.f||(hlE?(hlE.rule?'rule':'all'):'z2'),list=f==='camp'||f==='zl'||f==='z2'?(META.cscores||[]).filter(x=>f==='z2'?!!x.z2:!x.z2&&!!x.zl===(f==='zl')).slice(0,10):META.scores.filter(x=>f==='rule'?x.rule:!x.rule&&(f==='all'||x.map===f)).slice(0,10);
  const chips=`<div class="chips">${[['z2','🃏 Zoolatro'],['zl','alter Zoolatro-Modus'],['all','alter Modus: freies Spiel']].map(([k,l])=>`<button class="chip2 ${f===k?'on':''}" data-f="${k}">${l}</button>`).join('')}</div>`;
  const rows=f==='camp'||f==='zl'||f==='z2'?'':list.map((x,i)=>`<tr class="${x.date===screenArg.hl?'hl':''}"><td class="rk">${i+1}.</td><td><b>${esc(x.name)}</b><span class="sub2">${fdate(x.date)}</span></td><td>${MAPS[x.map]?MAPS[x.map].icon+' '+MAPS[x.map].name:''}${x.rule&&RULES[x.rule]?' · '+RULES[x.rule].icon+' '+RULES[x.rule].name:''}<span class="sub2">${x.won?'🏆 ganzes Jahr geschafft':SEAS_ICON[x.season]+' im '+SEASONS[x.season].name+' gescheitert'}</span></td><td class="pts">${fmt(x.pts)}</td></tr>`).join('');
  if(f==='camp'||f==='zl'||f==='z2')return`<div class="bar2"><h2>🏆 Highscores</h2><button class="btn sub" data-go="title">Zurück</button></div>${chips}
    <div class="tablewrap">${list.length?`<table class="hs"><thead><tr><th></th><th>Zoo</th><th>Geschafft</th><th class="pts">Punkte</th></tr></thead><tbody>${list.map((x,i)=>`<tr class="${x.date===screenArg.hl?'hl':''}${x.sum?' hsum':''}"${x.sum?` data-hsum="${x.date}" tabindex="0" title="Endbild ansehen"`:''}><td class="rk">${i+1}.</td><td><b>${x.test?'🧪 ':''}${esc(x.name)}</b><span class="sub2">${fdate(x.date)}${x.test?' · Testlauf':''}${x.deck&&DECKS[x.deck]?' · '+DECKS[x.deck].icon+' '+DECKS[x.deck].name:''}${x.sum?' · 🔍':''}</span>${rpHas(x.date)?`<button class="btn sub rpbtn" data-rpopen="${x.date}">💾 Rückblick</button>`:''}</td><td>${x.wr?'🌍 '+x.zoos+'/'+(x.goal||x.zoos)+' Zoos':x.zoos+' Zoo'+(x.zoos===1?'':'s')}${x.stage?' · Stufe '+x.stage:''}<span class="sub2">${x.won?'🏆 Geschafft':'in Zoo '+(x.zoos+1)+' gescheitert'}</span></td><td class="pts">${fmt(x.pts)}</td></tr>`).join('')}</tbody></table>`:`<div class="empty-note">Noch keine Zoolatro-Läufe. Starte einen Lauf über „Spielen“.</div>`}</div>`;
  return`<div class="bar2"><h2>🏆 Highscores</h2><button class="btn sub" data-go="${screenArg.back||'title'}">Zurück</button></div>${chips}
    <div class="tablewrap">${list.length?`<table class="hs"><thead><tr><th></th><th>Zoo</th><th>Gelände</th><th class="pts">Punkte</th></tr></thead><tbody>${rows}</tbody></table>`:`<div class="empty-note">Noch keine Einträge${f!=='all'?' für dieses Gelände':''}. Beende ein Spiel, um in die Liste zu kommen.</div>`}</div>`}
// ===== 0.99a: 🔍 Lauf-Rückblick =====
const rpList=()=>META.replays=META.replays||[],rpHas=d=>rpList().some(x=>x.date===+d);
function rpSaveHtml(){if(!RPTMP)return'';if(RPTMP.saved)return`<div class="rpsave"><p class="resgood" style="margin:0">💾 Lauf gespeichert.</p><button class="btn sub" data-rpopen="${RPTMP.date}">🔍 Rückblick ansehen</button></div>`;
  const L=rpList();if(screenArg.rpFull&&L.length>=RPMAX)return`<div class="rpsave"><p style="margin:0"><b>Speicher voll (${RPMAX} Läufe).</b> Welcher gespeicherte Lauf soll gelöscht werden?</p>${L.map(x=>`<button class="btn sub" data-rpdel="${x.date}" data-rpthen="save">🗑️ ${fdate(x.date)} · ${esc(x.h.n||'')} · ${fmt(x.h.pts||0)} P.</button>`).join('')}<button class="btn sub" data-rpfull="0">Abbrechen</button></div>`;
  return`<div class="rpsave"><button class="btn sub big" data-rpsave="1">💾 Lauf speichern<small>Zoo für Zoo im Rückblick ansehen (${L.length}/${RPMAX} belegt)</small></button></div>`}
function rpSave(){if(!RPTMP||RPTMP.saved)return false;const L=rpList();if(L.length>=RPMAX)return false;L.unshift({date:RPTMP.date,h:RPTMP.h,z:RPTMP.z});RPTMP.saved=1;saveMeta();return true}
function rpDel(d){META.replays=rpList().filter(x=>x.date!==+d);saveMeta()}
const RPSE=['🌱 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'];
function rpBoard(S,sel){const pp=(q,r)=>{const x=SZ*SQ3*(q+r/2),y=SZ*1.5*r;return S.g.rot?[-y,x]:[x,y]},hp=(cx,cy,s)=>{let p=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i+(S.g.rot?0:-30));p.push((cx+s*Math.cos(a)).toFixed(2)+','+(cy+s*Math.sin(a)).toFixed(2))}return p.join(' ')};
  const B=S.g.B?S.g.B.split(' ').map(k=>k.split(',').map(Number)):[],T=new Map((S.g.T||'').split(' ').filter(Boolean).map(x=>x.split('='))),occ=new Set();for(const b of S.b)for(const c of b[1].split(' '))occ.add(c);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,o='';for(const[q,r]of B){const[x,y]=pp(q,r);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);const t=T.get(q+','+r);
    o+=t==='block'?`<polygon class="rpblk" points="${hp(x,y,SZ*.95)}"/><text class="rpic" x="${x}" y="${y}">🪨</text>`:`<polygon class="rpc ${t&&t!=='block'?'rpt-'+t:''}" points="${hp(x,y,SZ*.95)}"/>`}
  const mk=(L,cls,lab)=>{for(const k of(L||'').split(' ').filter(Boolean)){const[q,r]=k.split(',').map(Number),[x,y]=pp(q,r);o+=`<polygon class="${cls}" points="${hp(x,y,SZ*.8)}"/>${occ.has(k)?'':`<text class="rpic sm" x="${x}" y="${y}">${lab}</text>`}`}};
  mk(S.g.go,'zgold','×2');mk(S.g.g4,'zgold g4','×4');mk(S.g.cr,'zcrown','👑');
  S.b.forEach((b,i)=>{const c=CARDS[b[0]];if(!c)return;const cells=b[1].split(' ').map(k=>k.split(',').map(Number));let cx=0,cy=0;
    const sh=new Set(cells.map(([q,r])=>q+','+r));for(const[q,r]of cells){const[x,y]=pp(q,r);cx+=x;cy+=y;o+=`<polygon class="rpbp ${clsOf(c)}${sel===i?' sel':''}" points="${hp(x,y,SZ*1.0)}"/>`}cx/=cells.length;cy/=cells.length;
    o+=`<g class="rpbg" data-rpb="${i}"><circle cx="${cx}" cy="${cy}" r="${cells.length>1?7:5.5}" class="rpdot${sel===i?' sel':''}"/><text class="rpic${cells.length>1?' big':''}" x="${cx}" y="${cy}">${c.icon}</text>${b[2]>1?`<text class="rplv" x="${cx+5}" y="${cy-5}">${ROMAN[b[2]]}</text>`:''}</g>`});
  const m=SZ*1.2;return`<svg class="rpsvg" viewBox="${(x0-m).toFixed(1)} ${(y0-m).toFixed(1)} ${(x1-x0+2*m).toFixed(1)} ${(y1-y0+2*m).toFixed(1)}" role="img" aria-label="Spielfeld im Rückblick">${o}</svg>`}
function rpHtml(){const a=screenArg,E=rpList().find(x=>x.date===+a.date)||(RPTMP&&RPTMP.date===+a.date?RPTMP:null);if(!E)return`<div class="bar2"><h2>🔍 Rückblick</h2><button class="btn sub" data-rpback="1">Zurück</button></div><p>Dieser Lauf ist nicht (mehr) gespeichert.</p>`;
  const H=E.h,Z=E.z,zi=Math.min(a.z||0,Z.length-1),SS=Z[zi]||[],ok=SS.map((x,i)=>x?i:-1).filter(i=>i>=0),si=ok.includes(a.s)?a.s:ok[ok.length-1],S=SS[si];
  const D=DECKS[H.dk]||DECKS.grund,hdr=`<p class="rphead">${D.icon} ${D.name}${H.st?' · Stufe '+H.st:''} · ${(H.hb||[]).map(h=>HAB[h]?HAB[h].icon:'').join('')} · ${fmt(H.pts)} Punkte · ${H.won?'🏆 geschafft':'in Zoo '+((H.zoos||0)+1)+' gescheitert'}${(H.rt||[]).length?'<br>🌍 '+H.rt.map(esc).join(' → '):''}</p>`;
  const tabs=`<div class="chips">${Z.map((x,i)=>x?`<button class="chip2 ${i===zi?'on':''}" data-rpz="${i}">Zoo ${i+1}</button>`:'').join('')}</div>`;
  if(!S)return`<div class="bar2"><h2>🔍 Rückblick</h2><button class="btn sub" data-rpback="1">Zurück</button></div>${hdr}${tabs}`;
  const nav=`<div class="rpnav"><button class="btn sub" data-rps="-1" ${ok.indexOf(si)<=0?'disabled':''}>◂</button><b>${RPSE[si]||''}</b><button class="btn sub" data-rps="1" ${ok.indexOf(si)>=ok.length-1?'disabled':''}>▸</button></div>`,
    ch=(l,v)=>v?`<span><i>${l}</i> ${v}</span>`:'',info=`<div class="rpinfo">${S.rg&&S.rg[0]?ch('🌍',esc(S.rg[0])+(S.rg[1]?' · '+esc(S.rg[1]):'')):''}${ch('Auflage',esc(S.au))}${S.wg?ch('Ziel-Auflage',esc(S.wg[0])+' '+S.wg[1]+'/'+S.wg[2]+(S.wg[3]?' ✓':' ✗')):''}${ch('Winter',esc(S.ws))}${S.lg?ch('Lage',esc(S.lg)):''}${S.wi?ch('Wunsch',esc(S.wi[0])+(S.wi[1]?' ✓':' ✗')):''}${S.ev.length?ch('Ereignisse',S.ev.map(esc).join(', ')):''}${S.sp.length?ch('Team',S.sp.map(esc).join(', ')):''}${S.pg.length?ch('Förderung',S.pg.map(esc).join(', ')):''}</div>
      <p class="rpsum"><b>${fmt(S.p)}</b> / ${fmt(S.t)} Punkte (${S.t?Math.round(100*S.p/S.t):0} %) ${S.o?'✓':'✗'} · Tag ${S.d} · 🪙 ${fmt(S.m)}${S.dp.length>1&&S.t?' · Verlauf '+(()=>{let c=0;return S.dp.map(v=>{c+=v||0;return Math.round(100*c/S.t)+' %'}).join(' → ')})():''}</p>`;
  const bi=a.b!=null&&S.b[a.b]?a.b:null,B=bi!=null?S.b[bi]:null,det=B?`<div class="rpdet"><h3>${CARDS[B[0]]?CARDS[B[0]].icon+' '+CARDS[B[0]].name:B[0]}${B[2]>1?' · Stufe '+ROMAN[B[2]]:''}</h3><p class="rpval"><span class="a">${fmt(B[5])} B</span> <span class="s">${fmt(B[6])} N</span></p><ul class="rplines">${B[7].map(([l,x,y])=>`<li>${esc(l)}${x||y?` <b>${x?(x>0?'+':'')+fmt(x)+' B':''}${x&&y?' ':''}${y?(y>0?'+':'')+fmt(y)+' N':''}</b>`:''}</li>`).join('')}</ul></div>`:'<p class="hint" style="margin:0">Tippe ein Gehege oder Gebäude an, um seine Wertung zu sehen.</p>';
  const zf=`<details class="rpzf"><summary>Zoo-Faktoren: ${fmt(S.A)} B × ${fmt(S.S)} N = ${fmt(S.A*S.S)}</summary><ul class="rplines">${S.x.map(([i,l,ma,ms])=>`<li>${i} ${esc(l)} <b>${ma?'×'+mxs(ma)+' B':''}${ma&&ms?' ':''}${ms?'×'+mxs(ms)+' N':''}</b></li>`).join('')||'<li>keine</li>'}</ul></details>`;
  return`<div class="bar2"><h2>🔍 Rückblick</h2><button class="btn sub" data-rpback="1">Zurück</button></div>${hdr}${tabs}${nav}${info}<div class="rplay">${rpBoard(S,bi)}<div class="rpside">${det}${zf}</div></div>${rpHas(a.date)?`<button class="btn sub" data-rpdel="${a.date}" data-rpthen="back" style="align-self:center">🗑️ Rückblick löschen</button>`:''}`}
// ===== 0.77a: 📖 Zoo-Buch (ersetzt Glossar, Tierlexikon und Fortschritt) =====
// Reiter (screenArg.tab): cards · friends · spec · progs · free · zl (Regeln). Karten mit drei Zuständen: entdeckt (sl.lex bzw. gebaut), noch nie gebaut, gesperrt (echter Grund).
const BUCHTABS=[['cards','🃏 Karten'],['friends','🤝 Freundschaften &amp; Ensembles'],['spec','👥 Team'],['progs','📣 Förderung'],['free','🔓 Freischalten'],['zl','📜 Regeln']];
const BUCHST=[['all','Alle'],['ok','✓ Entdeckt'],['neu','Noch nie gebaut'],['lock','🔒 Gesperrt']];
const buchKeys=()=>Object.keys(CARDS).filter(k=>!CARDS[k].gone);
const msOfCard=k=>Object.values(MILE).find(m=>m.card===k)||null;
// Sperrgrund einer Karte für einen Spielstand (unabhängig davon, welche Lebensräume der laufende Lauf hat): null = frei, sonst {t:Text, u:Freischalt-Kennung für den Balken}
function buchLock(k,sl){const c=CARDS[k],b=baseK(k),pg=u=>{const g=fsGoal(u);return g&&sl?'🔒 '+fsProg(g,sl).txt:'🔒 '+fsHowTxt(u)};
  if(c.sig){const D=DECKS[c.sig];if(D){if(sl&&deckOpen(sl,c.sig))return null;return{t:`Signatur-Karte des Profils ${D.icon} ${D.name}: kommt nur in Läufe mit diesem Profil.${D.type&&!D.free?' Profil freischalten: '+fsHowTxt('d:'+c.sig):''}`,s:`🔒 Profil ${D.icon} ${D.name}`,u:'d:'+c.sig}}
    const S=SPEC[c.sig];return S?null:{t:'Signatur-Karte',s:'🔒 Signatur-Karte'}}
  if(c.cat==='verst'&&!(sl&&(sl.vu||{})[b]===1))return{t:`Verstärker · Freischalten: ${fsGoal('v:'+b)?fsHowTxt('v:'+b):VCOND[b]||'über ein Ziel'}`,s:fsGoal('v:'+b)?pg('v:'+b):'🔒 '+(VCOND[b]||'Verstärker'),u:'v:'+b};
  const h=c.hab||c.rq;if(h&&NEWHABS.includes(h)&&sl&&!unOpen(sl,'h:'+h))return{t:`Lebensraum ${HAB[h].icon} ${HAB[h].label} ist noch gesperrt. Freischalten: ${fsHowTxt('h:'+h)}`,s:`🔒 Lebensraum ${HAB[h].icon} ${HAB[h].label} noch gesperrt`,u:'h:'+h};
  if(sl&&fsLocked(k,sl))return{t:`Freischalten: ${fsHowTxt('c:'+b)}`,s:pg('c:'+b),u:'c:'+b};
  if(c.bonus_&&!(sl&&sl.run&&(sl.run.cards||[]).includes(b)))return{t:'Bonus-Karte: gibt es als Belohnung nach einem geschafften Zoo, für den laufenden Lauf.',s:'🔒 Bonus-Karte'};
  return null}
function buchInfo(k,sl){const L=(sl&&sl.lex)||{},B=(sl&&statOf(sl).built)||{},e=L[k],n=B[k]||0,lk=buchLock(k,sl);return{k,e,n,lk,st:lk?'lock':(e||n)?'ok':'neu'}}
const buchMed=e=>e?1+!!e.l3+!!e.jt+!!e.ed:0;
const BUCHGRP=()=>[...Object.keys(HAB).map(h=>['h:'+h,`${HAB[h].icon} ${HAB[h].label}`,k=>CARDS[k].cat==='gehege'&&CARDS[k].hab===h]),['attr','🎡 Attraktionen',k=>CARDS[k].cat==='attr'],['essen','🍔 Gastro & Shops',k=>CARDS[k].cat==='essen'],['schutz','🌿 Naturschutz',k=>CARDS[k].cat==='schutz'],['verst','🔆 Verstärker',k=>CARDS[k].cat==='verst']];
function buchFull(I,sl){const k=I.k,c=CARDS[k],pk=PERKS[k]||{},run=sl&&sl.run&&!sl.run.tut?sl.run:null,h=c.hab||c.rq;
  if(I.st==='lock'){const bar=I.lk.u&&sl?fsBar(I.lk.u,sl):'';return`<div class="bkbody"><div class="cond">${I.lk.t}${bar}</div></div>`}
  const ms=c.ms?msOfCard(k):null,sig=c.sig&&DECKS[c.sig]?DECKS[c.sig]:null,off=run&&h&&run.habs&&!run.habs.includes(h);
  const lex=I.st==='ok'?(I.e?`<div class="lexrow"><span>${I.e.n}× gebaut · bis Zoo ${I.e.z}</span><span class="lb"><span class="on" title="gebaut">🏗️</span><span class="${I.e.l3?'on':''}" title="Stufe III">⭐</span><span class="${I.e.jt?'on':''}" title="Jungtier">🍼</span><span class="${I.e.ed?'on':''}" title="veredelt">✨</span></span></div>${LEXFACT[k]?`<div class="fact">${LEXFACT[k]}</div>`:''}`:`<div class="lexrow"><span>${I.n}× gebaut</span></div>`):'';
  return`<div class="bkbody"><div class="gm"><span>${c.hab?habBadge(c.hab)+' '+HAB[c.hab].label+'-Gehege':CAT[c.cat].label}</span>${traitsOf(c).map(t=>`<span>${TRAITIC[t]} ${TRAITNAME[t]}</span>`).join('')}<span class="a">${c.a} B${pk.a?` (+${pk.a})`:''}</span><span class="s">${c.s} N${pk.s?` (+${pk.s})`:''}</span><span>${costOf(k)} BP</span><span>${rarLabel(c)}</span>${c.tags.includes('bedroht')?'<span class="rlt">● Rote Liste</span>':''}${c.tags.includes('einmalig')?'<span>Einmalig</span>':''}${perkN(k)?`<span class="md">🏅 ${perkN(k)}/${MAXPERK}</span>`:''}${off?'<span class="nirl">nicht in diesem Lauf</span>':''}</div>
    <div class="tx">${fxHtml(c,1)}</div>${ms?`<div class="tx2b">🏅 Meilenstein-Karte: kommt im Lauf, sobald ${ms.n} verschiedene ${ms.label} im Zoo stehen.</div>`:''}${sig?`<div class="tx2b">Signatur-Karte des Profils ${sig.icon} ${sig.name}.</div>`:''}${lex}</div>`}
// 0.79a: kompakte Zeile je Karte, Antippen klappt die volle Ansicht auf (screenArg.bkOpen)
function buchCard(I,sl){const k=I.k,c=CARDS[k],op=screenArg.bkOpen===k,lk=I.st==='lock',e=I.e;
  const dots=I.st==='ok'?`<span class="bkdots" title="Abzeichen">${[1,e&&e.l3,e&&e.jt,e&&e.ed].map(x=>`<i class="${x?'on':''}"></i>`).join('')}</span>`:'';
  const sub=lk?`<span class="bksub">${I.lk.s||I.lk.t}</span>`:`<span class="bksub"><span class="a">${c.a} B</span> · <span class="s">${c.s} N</span>${dots}</span>`;
  const bar=lk&&I.lk.u&&sl&&fsGoal(I.lk.u)?(()=>{const p=fsProg(fsGoal(I.lk.u),sl);return p.n>1?`<span class="bkbar"><i style="width:${Math.round(p.v/p.n*100)}%"></i></span>`:''})():'';
  return`<div class="gcard bk bkc${lk?' locked':''}${op?' open':''}" data-bk="${k}"><span class="gb" style="background:${colOf(c)}"></span><button class="bkh" data-bko="${k}" aria-expanded="${op}"><span class="ic">${lk?'❔':icB(c)}</span><span class="bkn"><b class="nm">${lk?'???':c.name}</b>${sub}${bar}</span><span class="stt ${I.st}">${lk?'🔒':I.st==='ok'?'✓':'neu'}</span><span class="bkar">${op?'▴':'▾'}</span></button>${op?buchFull(I,sl):''}</div>`}
function buchCards(sl){const q=(screenArg.q||'').toLowerCase(),f=screenArg.gf||'all',bs=screenArg.bs||'all',all=buchKeys().map(k=>buchInfo(k,sl));
  const match=I=>{const c=CARDS[I.k];if(f!=='all'&&(f.startsWith('h:')?c.hab!==f.slice(2):f.startsWith('t:')?!c.tags.includes(f.slice(2)):c.cat!==f))return false;if(bs!=='all'&&I.st!==bs)return false;return!q||(c.name+' '+(c.text||'')).toLowerCase().includes(q)};
  const sorted=L=>L.sort((a,b)=>({ok:0,neu:1,lock:2}[a.st]-{ok:0,neu:1,lock:2}[b.st])||CARDS[a.k].name.localeCompare(CARDS[b.k].name,'de'));
  const out=BUCHGRP().map(([g,t,fn])=>{const G=all.filter(I=>fn(I.k)),L=sorted(G.filter(match));if(!L.length)return'';const ok=G.filter(I=>I.st==='ok').length,geh=g.startsWith('h:'),m=G.reduce((s,I)=>s+buchMed(I.e),0);
    return`<h3 class="sh bkh">${t}<small>${ok}/${G.length} entdeckt${geh?` · 🏅 ${m}/${G.length*4}`:''}</small></h3><div class="glist bkgrid">${L.map(I=>buchCard(I,sl)).join('')}</div>`}).join('');
  return out||'<div class="empty-note">Keine Karte gefunden.</div>'}
function buchSum(sl){const all=buchKeys().map(k=>buchInfo(k,sl)),ok=all.filter(I=>I.st==='ok').length,fr=all.filter(I=>I.st!=='lock').length,geh=all.filter(I=>CARDS[I.k].cat==='gehege'),m=geh.reduce((s,I)=>s+buchMed(I.e),0);
  return`<div class="bksum"><div><b>${ok}/${all.length}</b><span>entdeckt</span></div><div><b>${fr}/${all.length}</b><span>freigeschaltet</span></div><div><b>${m}/${geh.length*4}</b><span>🏅 Abzeichen</span></div><div class="dprog"><i style="width:${Math.round(ok/Math.max(1,all.length)*100)}%"></i></div></div>`}
function buchFoerdList(){const q=(screenArg.q||'').toLowerCase(),all=[...Object.values(PROGS).map(p=>({...p,typ:'Förderprogramm · dauerhaft bis Zoo-Ende'})),...Object.values(ADS).map(p=>({...p,typ:'Werbung · ⏳ eine Jahreszeit'}))].filter(p=>!q||(p.name+p.text).toLowerCase().includes(q));
  return all.map(p=>`<div class="gcard"><span class="gb" style="background:var(--gold)"></span><div class="gh"><span class="ic">${p.icon}</span><span class="nm">${p.name}</span></div><div class="gm"><span>${p.typ}</span><span>ab 🪙 ${p.price}</span></div><div class="tx">${fxHtml(p)}</div></div>`).join('')||'<div class="empty-note">Nichts gefunden.</div>'}
function buchFoerd(){return`<p style="margin:0;color:var(--muted);font-size:13.5px">Im Shop unter 📣 Förderung. Förderprogramme wirken dauerhaft bis zum Ende des Zoos (höchstens ${MAXPROGS}), Werbung nur in der nächsten Jahreszeit.</p><input type="search" id="gq" placeholder="Suchen" value="${esc(screenArg.q||'')}"><div class="glist" id="glist">${buchFoerdList()}</div>`}
function buchHtml(){const tab=BUCHTABS.some(([k])=>k===screenArg.tab)?screenArg.tab:'cards',f=screenArg.gf||'all',bs=screenArg.bs||'all',{sl,sel}=slotPick();
  const fl=[['all','Alle'],['h:wasser','Wasser'],['h:savanne','Savanne'],['h:wald','Dschungel'],['h:wueste','Wüste'],['h:arktis','Arktis'],['h:gebirge','Gebirge'],['attr','Attraktionen'],['essen','Gastro & Shops'],['schutz','Naturschutz'],['verst','🔆 Verstärker'],['t:raubtier','Raubtiere'],['t:beute','Beute'],['t:scheu','Scheu'],['t:show','Showtiere']];
  const head=`<div class="bar2"><h2>📖 Zoo-Buch</h2><button class="btn sub" data-go="${screenArg.back||'title'}">Zurück</button></div><div class="bktabs">${BUCHTABS.map(([k,t])=>`<button class="${tab===k?'on':''}" data-tab="${k}">${t}</button>`).join('')}</div>`+(['cards','friends','spec','free'].includes(tab)?sel:'');
  const noSl='<p class="empty-note">Lege zuerst einen Spielstand an und spiele einen Lauf.</p>';
  if(tab==='cards')return head+(sl?buchSum(sl):'')+`<div class="chips bkst">${BUCHST.map(([k,l])=>`<button class="chip2 st ${bs===k?'on':''}" data-bs="${k}">${l}</button>`).join('')}</div><div class="chips">${fl.map(([k,l])=>`<button class="chip2 ${f===k?'on':''}" data-gf="${k}">${l}</button>`).join('')}</div><input type="search" id="gq" placeholder="Suchen, z.B. Panda oder Gastro-Gebäude" value="${esc(screenArg.q||'')}"><p class="hint" style="margin:0">Karten wirken auf direkte Nachbarn, außer sie tragen 🌐: dann wirken sie im ganzen Zoo. Abzeichen je Art: 🏗️ gebaut · ⭐ Stufe III · 🍼 Jungtier · ✨ veredelt (eingetragen am Ende jedes Zoos).</p><div id="glist">${buchCards(sl)}</div>`;
  if(tab==='friends')return head+(sl?friendsHtml(sl)+ensBuchHtml(sl):noSl);
  if(tab==='spec')return head+glossSpec(sl);
  if(tab==='progs')return head+buchFoerd();
  if(tab==='free')return head+progHtml(1);
  return head+bnFarbe(glossZl())}  /* 0.9918a */
// 0.79a: Team-Reiter mit gewähltem Spielstand; gesperrte grau, unten in eigener Gruppe, Wirkung erst beim Antippen
function glossSpec(gsl){if(gsl===undefined)gsl=META.slots[META.lastSlot]||null;const lkL=id=>LEGEND91.includes(id)&&!!gsl&&isNew91(gsl)&&!fsOf(gsl)['s:'+id],lkR=id=>!!SPEC[id].rb&&!rbOpen(gsl,id),lk=id=>lkL(id)||lkR(id);
  const how=id=>{if(lkL(id)){const g=fsGoal('s:'+id);return g&&gsl?fsProg(g,gsl).txt:fsHowTxt('s:'+id)}return lkR(id)?rbHow(id):''},bar=id=>{const g=lkL(id)&&gsl?fsGoal('s:'+id):null;if(!g)return'';const p=fsProg(g,gsl);return p.n>1?`<span class="bkbar"><i style="width:${Math.round(p.v/p.n*100)}%"></i></span>`:''};
  const row=id=>{const S=SPEC[id],l=lk(id);if(l)return`<div class="pcard locked" data-sp0="${id}"><span class="ic">❔</span><div class="info2"><span class="nm">??? 🔒</span><span class="tierl lkh">🔓 ${how(id)}</span>${bar(id)}</div></div>`; // 0.80a: Gesperrtes bleibt geheim
    return`<div class="pcard"><span class="ic">${S.icon}</span><div class="info2"><span class="nm">${S.name}</span><span class="tierl tier${S.tier}">${SPECTIER[S.tier]} · ab 🪙 ${SPECPRICE[S.tier]}${S.rb?' · ⚡ Regelbrecher':''}${S.mult?' · Multiplikator':''}</span>${fxHtml(S)}</div></div>`};
  const ids=Object.keys(SPEC).filter(id=>id!=='eventmanager').sort((a,b)=>SPEC[a].tier-SPEC[b].tier||SPEC[a].name.localeCompare(SPEC[b].name,'de')),fr=ids.filter(id=>!lk(id)),gs=ids.filter(lk);
  return`<p style="margin:0;color:var(--muted);font-size:13.5px">Spezialisten bekommst du über die 📁 Bewerbermappe im Shop (drei zur Auswahl, einen stellst du ein) und nach jedem Zoo. Sie bleiben den ganzen Lauf, das Team hat ${maxSpec()} Plätze. ${fr.length} von ${ids.length} sind frei, 🔒 legendäre schaltest du über Ziele frei (📖 Zoo-Buch → 🔓 Freischalten), ⚡ Regelbrecher über Herausforderungen.</p><div style="display:flex;flex-direction:column;gap:8px">${fr.map(row).join('')}</div>${gs.length?`<h3 class="sh">🔒 Noch freizuschalten · ${gs.length}</h3><div style="display:flex;flex-direction:column;gap:8px">${gs.map(row).join('')}</div>`:''}`}
function glossZl(){const sec=(t,rows)=>`<h3 class="sh">${t}</h3><div style="display:flex;flex-direction:column;gap:6px">${rows.join('')}</div>`,r=(ic,n,tx)=>`<div class="gzr"><span>${ic}</span><div><b>${n}</b><small>${tx}</small></div></div>`,fake={inspHab:'wasser'};
  return sec(tx('glossar.sec.winter_bedingungen_eine_pro_zo'),Object.keys(INSP).map(id=>r(INSP[id].icon||'❄️',INSP[id].name+inspStufeTag(id),typeof INSP[id].text==='function'?'Im Winter zählen die Gehege eines ausgelosten Lebensraums nur zur Hälfte.':INSP[id].text)))
    +(()=>{const rt=id=>id==='rand'?'Gehege eines ausgelosten Lebensraums brauchen mindestens ein Feld am Rand des Geländes.':id==='halb'?'Im Frühling ist nur eine ausgeloste Hälfte des Geländes bebaubar. Ab dem Sommer ist alles frei.':id==='spflicht'?'Bis Ende Winter muss mindestens die Hälfte deiner Gehege aus dem Schwerpunkt-Lebensraum des Ziels stammen. Sonst ist der Zoo gescheitert.':RULES[id].text({}),ids=Object.keys(RULES).filter(id=>!RULES[id].gone),row=id=>r(RULES[id].icon,RULES[id].name+(RULES[id].wr?' (🌍 nur Weltreise)':''),rt(id));
      // 0.90a: Auflagen nach Kategorien (keine Kategorie zweimal pro Lauf)
      return`<h3 class="sh">Auflagen (eine pro Zoo)</h3><p style="margin:0;color:var(--muted);font-size:12.5px">Jede Auflage gehört zu einer Kategorie. In einem Lauf kommt keine Kategorie zweimal, solange noch eine andere möglich ist. In der 🌍 Weltreise passt jede Auflage nur zu bestimmten Kontinenten.</p>`+Object.keys(AUFK).map(k=>{const L=ids.filter(id=>aufK(id)===k);return L.length?sec(`${AUFK[k].icon} ${AUFK[k].name}${AUFK[k].nur_weltreise?' (🌍 nur Weltreise)':''}`,L.map(row)):''}).join('')+(()=>{const L=ids.filter(id=>!aufK(id));return L.length?sec(tx('glossar.sec.weitere'),L.map(row)):''})()})()
    +sec(tx('glossar.sec.stufen_regelbrecher_zucht'),[r('🏔️','Stufen',`Jedes Profil hat ${STMAXN} Stufen. Schaffst du Zoo 3, ist die nächste frei. Stufe 1 ist die Grundstufe. Jede Stufe enthält die Verschärfungen davor: ${STAGES.slice(2).map((t,i)=>`${i+2}. ${t}`).join(' · ')}.`),r('⚡',tx('glossar.rows.regelbrecher.t'),tx('glossar.rows.regelbrecher.x')),r('🍼',tx('glossar.rows.zucht.t'),tx('glossar.rows.zucht.x')),r('❄️',tx('glossar.rows.winter_wahl.t'),tx('glossar.rows.winter_wahl.x')),r('🎯','Herausforderungen',`${Object.keys(CHAL).length} Aufgaben im 📖 Zoo-Buch (🔓 Freischalten). Sie schalten Regelbrecher oder Titel frei.`)])
    +sec(tx('glossar.sec.besucherwuensche_fruehling_bis'),[r('🌟',tx('glossar.rows.so_geht_es.t'),tx('glossar.rows.so_geht_es.x')),...Object.keys(WISH).filter(id=>!WISH[id].gone).map(id=>{const D=WISH[id],W={id,h:'savanne'};return r(D.ic(W),D.hab?'Baue 2 Gehege eines Lebensraums':D.t(W),'Belohnung: '+wRwTxt(D.rw)+(D.se?` · nur im ${D.se.map(i=>SEASONS[i].name).join(' und ')}`:''))})])
    +sec(tx('glossar.sec.verbesserungen_nach_jedem_zoo_'),Object.keys(PRAEG).map(id=>r(PRAEG[id].icon,PRAEG[id].name,PRAEG[id].text+'.')))
    +sec(tx('glossar.sec.veredelungen'),Object.keys(EDS).map(e=>r(EDS[e].icon,EDS[e].name,EDS[e].text+'. Bis zu drei pro Gehege, sie bleiben beim Ausbauen erhalten.')))
    +sec(tx('glossar.sec.weitere_regeln'),[r('🧪','Lage am Rand (Test)',`Nur wenn beim Laufstart eingeschaltet: Je Zoo liegt zufällig an einem Randabschnitt eine Lage, die alle Gebäude in bis zu 3 Feldern Abstand beeinflusst: ${Object.values(LAGE).map(L=>L.icon+' '+L.name+': '+L.text).join(' · ')}`),r('🌱',tx('glossar.rows.saisonziele.t'),tx('glossar.rows.saisonziele.x')),r('🎴','Profil-Regeln',`Jedes Profil hat eine eigene Regel für den ganzen Lauf: ${Object.keys(DECKS).map(id=>`${DECKS[id].icon} ${DECKS[id].name}: ${DECKRULE[id]}`).join(' · ')}`),r('★',tx('glossar.rows.goldene_felder.t'),tx('glossar.rows.goldene_felder.x')),r('👑','Kronenfeld',`×${String(CROWNF).replace('.',',')} Besucher für den ganzen Zoo, wenn ein Gehege mit 4 Feldern darauf steht.`),r('🧬','Reinheit',`Ab ${PURN} verschiedenen zusammenhängenden Gehege-Arten eines Lebensraums ×${String(purF(PURN)).replace('.',',')} Natur für den ganzen Zoo, je weiterer Art +0,1 (höchstens ×1,5). Gleiche Arten zählen nicht mit.`),r('🎨',tx('glossar.rows.vielfalt.t'),tx('glossar.rows.vielfalt.x')),r('🍔','Gastro- und Attraktions-Vielfalt',ZTXT.bviel()),r('🦓',tx('glossar.rows.herde_savanne.t'),tx('glossar.rows.herde_savanne.x')),r('🦷','Raubtier und Beute',`Ein Beutetier mit einem Raubtier im Umkreis von 2 Feldern ist gestresst: ×${mxs(1-STRZ)} Natur für den ganzen Zoo. Wie viele Raubtiere es sind, ist egal.`),r('🙈','Trubel',`Ein scheues Tier mit einem Gastro-Gebäude oder einer Attraktion im Umkreis von 2 Feldern ist gestresst: ×${mxs(1-STRZ)} Natur für den ganzen Zoo (🤫 ruhige Gebäude stören nicht). Jedes Tier zählt höchstens einmal, alle zusammen höchstens ×${mxs(1-STRMAX)}, sichtbar als 😣 in der Abrechnung.`),r('🗺️','Stress je Lebensraum',Object.keys(HAB).map(h=>`${HAB[h].icon} ${HAB[h].label}: ${HABCHAR[h]}`).join(' · ')),r('🎭','Showtiere',`Showtiere bekommen je benachbartes Gastro-Gebäude oder Attraktion ×${mxs(showF(1))}, zwei bringen ×${mxs(showF(2))}. Ein 🎉 Trubel-Gebäude daneben zählt doppelt (dann bis ×${mxs(showF(4))}), ohne jeden Auslöser langweilt sich ein Showtier (😴 ×${mxs(SHOWBORED)} B), ein 🤫 ruhiges gar nicht. Die 🏟️ Tribüne wirkt wie ein Trubel-Nachbar schon bis 2 Felder weit. Mit 🎤 Bühne verdoppelt.`),r('🧺','Futter',`Im Shop (Reiter 🧰 Umbau &amp; Futter) gibt es den 🧺 Futtersack (20 Taler, jeder weitere im selben Zoo +10): 2 zufällige Futter, eines nimmst du. <b>Einzelfutter</b> gibst du einer passenden Karte deines Decks, es bleibt dauerhaft (höchstens 2 je Karte): ${Object.keys(FOOD).map(f=>FOOD[f].icon+' '+FOOD[f].name+' ('+FOOD[f].for+'): '+FOOD[f].text).join(' · ')}. <b>Lebensraum-Futter</b> hebt einen Lebensraum um eine Stufe, für den ganzen Lauf: alle seine Gehege bekommen +1 B +1 N, jede Stufe verdoppelt (Stufe 2: +2, Stufe 3: +4 …): ${Object.keys(HFOOD).map(h=>HFOOD[h].icon+' '+HFOOD[h].name+' ('+HAB[h].label+')').join(', ')}.`),r('🤫','Ruhig',`Ruhige Attraktionen und Gastro-Gebäude stören scheue Tiere nicht, geben Showtieren aber keinen Bonus: ${TRAITS.ruhig.filter(k=>CARDS[k]).map(k=>CARDS[k].name).join(', ')}.`),r('🎉','Trubel',`Trubel-Gebäude geben Showtieren daneben den doppelten Show-Bonus und stören scheue Tiere wie andere Gebäude: ${TRAITS.trubel.filter(k=>CARDS[k]).map(k=>CARDS[k].name).join(', ')}.`),r('🩺',tx('glossar.rows.tierarztpraxis.t'),tx('glossar.rows.tierarztpraxis.x')),r('🔆',tx('glossar.rows.verstaerker.t'),tx('glossar.rows.verstaerker.x')),r('1️⃣',tx('glossar.rows.einmalig.t'),tx('glossar.rows.einmalig.x')),r('🔄',tx('glossar.rows.neue_hand.t'),tx('glossar.rows.neue_hand.x')),r('🪙','Eintritt',`1 Taler je ${ENTRY} Besucher. Im Zoolatro-Modus gestuft: die ersten 30 Taler am Tag voll, die nächsten 60 halb, darüber ein Viertel. Pflege kostet 1 Taler je 8 Natur.`),r('🛒',tx('glossar.rows.shop.t'),tx('glossar.rows.shop.x'))])
    +glossHints()}
function glossHints(){const sl=META.lastSlot!=null?META.slots[META.lastSlot]:null,seen=(sl&&sl.hints)||{},L=HINTS.filter(h=>seen[h.id]);return`<h3 class="sh">💡 Hinweise</h3><p style="margin:0;color:var(--muted);font-size:13px">Hinweise erscheinen einmal, wenn etwas zum ersten Mal passiert. ${L.length} von ${HINTS.length} gesehen.</p><button class="chip2" data-hinton="1" style="align-self:flex-start">${META.noHints?'💡 Hinweise wieder einschalten':'🔕 Hinweise ausschalten'}</button><div style="display:flex;flex-direction:column;gap:6px">${L.map(h=>`<div class="gzr"><span>${h.ic}</span><div><b>${h.t}</b><small>${h.x}</small></div></div>`).join('')}</div>`}
const PERKCATS=[['gehege','Gehege','Tiere und ihre Lebensräume'],['attr','Attraktionen','Shows, Türme und Spielplätze'],['essen','Gastro & Shops','Stände, Restaurants und Läden'],['schutz','Naturschutz','Grünflächen, Forschung, Zucht']];
const perkable=(cat,max=MAXPERK)=>Object.keys(CARDS).filter(k=>CARDS[k].cat===cat&&perkN(k)<max&&!['winter','saison','meilenstein'].includes(CARDS[k].rar)&&!isLocked(k)&&!(screen==='perk'&&screenArg.camp&&CARDS[k].bonus_));
function perkHtml(){const a=screenArg,sl=activeSlot(),zoo=esc(sl?sl.name:'diesen Zoo');
  if(a.camp){const head=`<div class="steps"><span class="on">🗺️ Kampagnen-Deck · Verbesserung ${Math.min(a.total,a.total-a.left+1)} von ${a.total}</span></div>`,fin=`<button class="btn main big" data-cscores="1">Zur Kampagnen-Bestenliste</button>`;
    if(a.step==='done')return`<h2>🏅 Kampagnen-Deck verbessert</h2><p style="margin:0">Deine ${a.total} Verbesserung${a.total>1?'en':''} gelten ab jetzt in jedem neuen Lauf von ${zoo}. Insgesamt hat dein Kampagnen-Deck 🏅 ${cperkCount(sl)}.</p>${fin}`;
    if(a.step==='pick')return`${head}<div class="bar2"><h2>Wähle eine Karte</h2><button class="btn sub" data-back2="1">Andere Kategorie</button></div><p style="margin:0;color:var(--muted)">Erhöhe den Grundwert einer Karte dauerhaft um 1, für alle künftigen Läufe. Bis zu ${MAXPERK}-mal pro Karte.</p>
      <div style="display:flex;flex-direction:column;gap:8px">${a.cards.map(k=>{const c=CARDS[k];return`<div class="pcard"><span class="ic">${icB(c)}</span><div class="info2"><span class="nm">${c.name}</span><span class="meta3">${c.hab?habBadge(c.hab)+' '+HAB[c.hab].label:CAT[c.cat].label} · ${costOf(k)} BP · 🏅 ${perkN(k)} von ${MAXPERK}</span><span class="bigvals"><span class="a">${c.a} B</span><span class="s">${c.s} N</span></span>${fxHtml(c)}</div>
      <div class="pb"><button class="btn pa" data-perk="${k}|a">Besucher<br><b>${c.a} → ${c.a+1}</b></button><button class="btn ps" data-perk="${k}|s">Natur<br><b>${c.s} → ${c.s+1}</b></button></div></div>`}).join('')}</div>`;
    return`<h2>🏅 Belohnung für deinen Lauf</h2>${head}${a.last?`<p style="margin:0;color:var(--gold)">${CARDS[a.last].icon} <b>${CARDS[a.last].name}</b> hat jetzt dauerhaft ${CARDS[a.last].a} B · ${CARDS[a.last].s} N.</p>`:''}<p style="margin:0">Du bekommst <b>1 Verbesserung plus 1 je geschafftem Zoo</b>, diesmal ${a.total}. Sie gelten dauerhaft für dein Kampagnen-Deck. Wähle eine Kategorie, dann zeige ich dir 5 Karten daraus.</p>
      <div class="perkgrid">${PERKCATS.map(([k,l,t])=>{const n=perkable(k).length,ex=Object.keys(CARDS).filter(x=>CARDS[x].cat===k&&!CARDS[x].bonus_).slice(0,4).map(x=>CARDS[x].icon).join(' ');return`<button class="perkcat" data-pcat="${k}" ${n?'':'disabled'}><span class="ex">${ex}</span><span class="nm">${l}</span><span class="tx">${t}</span><span class="tx">${n} Karten verbesserbar</span></button>`}).join('')}</div>
      <button class="btn sub" data-cscores="1">Rest überspringen</button>`}
  if(a.step==='done'){const c=CARDS[a.key],w=a.w;return`<h2>🏅 Verbessert!</h2><div class="pcard done"><span class="ic big">${c.icon}</span><div class="info2"><span class="nm">${c.name}</span>
      <span class="bigvals"><span class="${w==='a'?'up':''} a">${c.a} B</span><span class="${w==='s'?'up':''} s">${c.s} N</span></span><span class="tx">🏅 ${perkN(a.key)} von ${MAXPERK} Verbesserungen</span></div></div>
    <p style="margin:0">Ab dem nächsten Spiel hat ${c.name} in ${zoo} immer <b>${c.a} B · ${c.s} N</b> als Grundwert.</p><button class="btn main big" data-go="scores">Zu den Highscores</button>`}
  if(a.step==='pick'){const list=a.cards.map(k=>{const c=CARDS[k];return`<div class="pcard"><span class="ic">${icB(c)}</span><div class="info2"><span class="nm">${c.name}</span>
      <span class="meta3">${c.hab?habBadge(c.hab)+' '+HAB[c.hab].label:CAT[c.cat].label} · ${costOf(k)} BP · 🏅 ${perkN(k)} von ${MAXPERK}</span>
      <span class="bigvals"><span class="a">${c.a} B</span><span class="s">${c.s} N</span></span>${fxHtml(c)}</div>
      <div class="pb"><button class="btn pa" data-perk="${k}|a">Besucher<br><b>${c.a} → ${c.a+1}</b></button><button class="btn ps" data-perk="${k}|s">Natur<br><b>${c.s} → ${c.s+1}</b></button></div></div>`}).join('');
    return`<div class="bar2"><h2>Wähle eine Karte</h2><button class="btn sub" data-back2="1">Andere Kategorie</button></div><p style="margin:0;color:var(--muted)">Erhöhe den <b style="color:var(--text)">Grundwert</b> einer Karte um 1. Das gilt für alle künftigen Spiele von ${zoo}, bis zu ${MAXPERK}-mal pro Karte.</p><div style="display:flex;flex-direction:column;gap:8px">${list}</div>`}
  return`${a.got?`<p style="margin:0;color:var(--gold)">${CARDS[a.got].icon} <b>${CARDS[a.got].name}</b> ist freigeschaltet!</p>`:''}<h2>🏅 Zoo-Verbesserung</h2><p style="margin:0">Spiel beendet! Zur Belohnung erhöhst du dauerhaft den <b>Grundwert</b> einer Karte: <b style="color:var(--attr)">+1 Besucher</b> oder <b style="color:var(--schutz)">+1 Natur</b>. Wähle zuerst eine Kategorie, dann zeige ich dir 5 Karten daraus.</p>
    <div class="perkgrid">${PERKCATS.map(([k,l,t])=>{const ks=perkable(k),n=ks.length,ex=Object.keys(CARDS).filter(x=>CARDS[x].cat===k).slice(0,4).map(x=>CARDS[x].icon).join(' ');return`<button class="perkcat" data-pcat="${k}" ${n?'':'disabled'}><span class="ex">${ex}</span><span class="nm">${l}</span><span class="tx">${t}</span><span class="tx">${n} Karten verbesserbar</span></button>`}).join('')}</div>
    <button class="btn sub" data-skipperk="1">Überspringen</button>`}
const BUCHALT={gloss:'cards',lex:'friends',prog:'free'}; // 0.77a: alte Bildschirme öffnen das Zoo-Buch
function renderScreen(){try{return renderScreen0()}catch(e){logErr('Bildschirm '+(screen||'-'),e);showErr('⚠️ Anzeigefehler: '+String(e&&e.message||e).slice(0,120)+' – bitte „📋 Lauf kopieren“ an Claude schicken.')}}
function renderScreen0(){if(screen)hintHide();if(BUCHALT[screen]){screenArg={...screenArg,tab:screenArg.tab&&screen==='gloss'?screenArg.tab:BUCHALT[screen]};screen='buch'}const root=$('screenRoot');root.classList.toggle('on',!!screen);if(!screen){root.innerHTML='';return}
  let h='';const last=META.lastSlot!=null?META.slots[META.lastSlot]:null;
  if(screen==='title')h=`<div class="scr"><div class="titlebg">${titleBg()}</div><div class="titlebox"><h1 class="logo">Zoolatro<span>Baue deinen Zoo, Karte für Karte</span><button class="ver verb" data-vertap="1">Version ${VERSION}${META.dev?' · 🛠️':''}</button></h1>
    ${last&&META.lastMode==='camp'&&last.run?`<button class="btn main big" data-ccont="${META.lastSlot}">▶ Weiterspielen<small>${esc(last.name)} · Zoolatro${last.run.z2?'':' (alter Modus)'} · ${campStatus(last.run)}</small></button>`:last&&last.game?`<button class="btn main big" data-cont="${META.lastSlot}">▶ Weiterspielen<small>${esc(last.name)} · ${gameStatus(last.game)}</small></button>`:''}
    <button class="btn ${last&&(last.game||last.run)?'sub':'main'} big" data-go="slots">Spielen</button>
    <button class="btn sub big kampbtn" data-go="kamp">${KAMP_DATEN.texte.titel}${kampTitleSub()}</button>
    <div class="trow"><button class="btn sub" data-go="buch">📖 Zoo-Buch</button><button class="btn sub" data-go="scores">🏆 Highscores</button><button class="btn sub" data-go="stat">📊 Statistik</button><button class="btn sub" data-go="tut">🎓 Tutorial</button></div>
    ${(()=>{try{const sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone||window.Capacitor;return sa?'':'<p class="hint" style="margin:0;text-align:center;font-size:12.5px">📲 Tipp: Als App installieren (Browser-Menü → „App installieren“ bzw. „Zum Home-Bildschirm“), dann hast du mehr Platz.</p>'}catch(e){return''}})()}
    <button class="btn sub" id="sMute" style="align-self:center;padding:6px 14px">${Sfx.muted?'🔇 Ton aus':'🔊 Ton an'}</button>${META.dev?`<div class="devbox"><small>🛠️ Entwickler-Bereich (5× auf die Version tippen schließt ihn)</small><button class="btn sub" data-fxt="1" style="align-self:center;padding:6px 14px">✨ Effekt-Probe ${META.fxOff?'aus':'an'}</button></div>`:''}</div></div>`;
  else if(screen==='slots')h=`<div class="scr"><div class="inner"><div class="bar2"><h2>Speicherplätze</h2><button class="btn sub" data-go="title">Zurück</button></div>${[0,1,2].map(slotHtml).join('')}</div></div>`;
  else if(screen==='scores')h=`<div class="scr"><div class="inner">${scoresHtml()}</div></div>`;
  else if(screen==='replay')h=`<div class="scr"><div class="inner">${rpHtml()}</div></div>`;
  else if(screen==='buch')h=`<div class="scr"><div class="inner">${buchHtml()}</div></div>`;
  else if(screen==='tut')h=`<div class="scr"><div class="inner">${tutMenuHtml()}</div></div>`;
  else if(screen==='kamp')h=`<div class="scr"><div class="inner">${kampHtml()}</div></div>`;
  else if(screen==='stat')h=`<div class="scr"><div class="inner">${statHtml()}</div></div>`;
  else if(screen==='cdeck')h=`<div class="scr"><div class="inner">${deckSelHtml()}</div></div>`;
  else if(screen==='zlsetup')h=`<div class="scr"><div class="inner">${zlSetupHtml()}</div></div>`;
  else if(screen==='mode')h=`<div class="scr"><div class="inner">${modeHtml()}</div></div>`;
  else if(screen==='summary')h=`<div class="scr"><div class="inner">${summaryHtml()}</div></div>`;
  else if(screen==='creward')h=`<div class="scr"><div class="inner">${crewardHtml()}</div></div>`;
  else if(screen==='perk')h=`<div class="scr"><div class="inner">${perkHtml()}</div></div>`;
  root.innerHTML=h;
  const ni=$('slotName');if(ni){ni.focus();ni.onkeydown=e=>{if(e.key==='Enter')root.querySelector('[data-sv]').click()}}
  {const ft=$('fbTxt');if(ft)ft.oninput=()=>{screenArg.fbC=ft.value};const fi=$('fbInc');if(fi)fi.onchange=()=>{screenArg.fbInc=fi.checked}}
  const gq=$('gq');if(gq)gq.oninput=()=>{screenArg.q=gq.value;$('glist').innerHTML=screenArg.tab==='progs'?buchFoerdList():buchCards(slotPick().sl)}}
$('screenRoot').addEventListener('click',e=>{const t=e.target.closest('button,[data-hsum],[data-wrsel],[data-rpb]');if(!t)return;const d=t.dataset;Sfx.init();
  const sc=(n,arg={})=>{screen=n;screenArg=arg;Sfx.select();renderAll()};
  if(d.runcopy){try{const r=runOf();copyTxt(d.runcopy==='3'?(META.runHist||[]).join('\n\n==========\n\n'):d.runcopy==='2'||!r?META.lastRunTxt||'':runText(r),t)}catch(e){}return}
  if(d.vertap){const n=Date.now();VERTAP=(n-(VERTAP.t||0)<1500?VERTAP.n+1:1);VERTAP={n:VERTAP,t:n};if(VERTAP.n>=5){META.dev=META.dev?0:1;VERTAP={n:0,t:0};Sfx.select();saveMeta();renderAll()}return}
  if(d.vtest){META.testVerst=!META.testVerst;Sfx.select();saveMeta();renderAll();return}
  if(d.fxt){META.fxOff=META.fxOff?0:1;Sfx.select();saveMeta();renderAll();return}
  if(d.hinton){META.noHints=META.noHints?0:1;Sfx.select();saveMeta();renderScreen();return}
  if(d.pslot!=null){screenArg.ps=+d.pslot;Sfx.select();renderScreen();return}
  if(d.vack){screenArg.vAck=1;Sfx.select();saveMeta();renderScreen();return}
  if(d.khilfe!=null&&screenArg.kHilfe){const id=screenArg.kHilfe;Sfx.select();screenArg={};kampStart(id,+d.khilfe);return} /* 0.9918a */
  if(d.kstart){Sfx.select();kampStart(d.kstart);return}if(d.kweiter){Sfx.select();kampWeiter();return} /* 0.9912a: Kampagne */
  if(d.go){if((d.go==='buch'||d.go==='gloss')&&META.lastSlot!=null&&META.slots[META.lastSlot])applySlot(META.slots[META.lastSlot]);sc(d.go,{back:d.go==='scores'&&screen==='perk'?'title':'title',hl:screenArg.hl});return}
  if(d.mode!=null){sc('mode',{slot:+d.mode});return}
  if(d.ccont!=null){Sfx.select();enterCamp(+d.ccont,false,null,'z2');return}
  if(d.cnew!=null){sc('zlsetup',{slot:+d.cnew,step:'habs',prof:NOPROF,opts:[],habs:[],z2:true});return}
  if(d.zsseed||d.zsseedr||d.zsseedx){const a=screenArg,inp=$('zsSeed');a.seed=d.zsseedx?'':d.zsseedr?seedNew():seedClean(inp&&inp.value);Sfx.select();renderScreen();return}
  if(d.zsback){sc('mode',{slot:screenArg.slot});return}
  if(d.zshab){const a=screenArg,h=d.zshab;if(!habOpen(META.slots[a.slot],h)){Sfx.deny();return}if(a.habs.includes(h))a.habs=a.habs.filter(x=>x!==h);else if(a.habs.length<3)a.habs.push(h);else{Sfx.deny();return}Sfx.select();renderScreen();return}
  if(d.zsd4){META.d5=META.d5?0:1;saveMeta();Sfx.select();renderScreen();return}
  if(d.zslage){META.lage=META.lage?0:1;saveMeta();Sfx.select();renderScreen();return} /* 0.9909a */
  if(d.zswr){META.wr=META.wr?0:1;saveMeta();Sfx.select();renderScreen();return}
  if(d.zsstall){META.stAll=META.stAll?0:1;saveMeta();Sfx.select();renderScreen();return}
  if(d.hdlock){screenArg.stHint=null;Sfx.deny();const e=document.querySelector('.hdhint');if(e){e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');e.scrollIntoView({block:'nearest'})}return}
  if(d.zsfood){META.foodOff=META.foodOff?0:1;saveMeta();Sfx.select();renderScreen();return}
  if(d.zsrand){const a=screenArg;a.habs=shuffle(Object.keys(HAB).filter(h=>habOpen(META.slots[a.slot],h))).slice(0,3);Sfx.select();renderScreen();return}
  if(d.zsnext){const a=screenArg;if(a.habs.length!==3)return;sc('cdeck',{slot:a.slot,zl:a.z2?'z2':true,prof:a.prof,habs:Object.keys(HAB).filter(h=>a.habs.includes(h)),seed:a.seed||'',back:a});return}
  if(d.zsback2){const b=screenArg.back;if(b){screen='zlsetup';screenArg=b;Sfx.select();renderAll()}return}
  if(d.stsel){const[id,n]=d.stsel.split(':');screenArg.stSel={id,n:+n};screenArg.stHint=null;Sfx.select();renderScreen();return} // 0.89a: Stufe nur wählen
  if(d.stlock){const[id,n]=d.stlock.split(':');screenArg.stHint={id,n:+n};Sfx.deny();renderScreen();return} // 0.71a: gesperrte Stufe
  if(d.cdeck){const i=screenArg.slot;if(!deckOpen(META.slots[i],d.cdeck)){Sfx.deny();return}Sfx.select();ZSTART={slot:i,arg:screenArg,run:JSON.stringify((META.slots[i]&&META.slots[i].run)||null),alt:JSON.stringify((META.slots[i]&&META.slots[i].runAlt)||null),active:META.active,last:META.lastSlot,mode:META.lastMode};PENDSEED=screenArg.seed||null;enterCamp(i,true,d.cdeck,screenArg.zl||false,screenArg.habs||null,screenArg.prof||null,+d.stage||1);return}
  if(d.cfresh!=null){sc('mode',{slot:+d.cfresh,z2fresh:1});return}
  if(d.sdack){screenArg.deckAck=1;Sfx.select();renderScreen();return}
  if(d.fbs){screenArg.fbS=+d.fbs;Sfx.select();renderScreen();return}
  if(d.fbd){screenArg.fbD=screenArg.fbD===d.fbd?null:d.fbd;Sfx.select();renderScreen();return}
  if(d.fbsend){fbSend();return}
  if(d.fbskip){screenArg.fbDone=1;Sfx.select();renderScreen();return}
  if(d.fboff){META.fbOff=1;saveMeta();screenArg.fbDone=1;screenArg.fbMsg='Alles klar, wir fragen nicht mehr. Im Menü kannst du das Feedback wieder einschalten.';Sfx.select();renderScreen();return}
  if(d.sumnext){const n=screenArg.next;sc(n.screen,n.arg);return}
  if(d.rpsave){if(!rpSave()){screenArg.rpFull=1}Sfx.select();renderAll();return}
  if(d.rpfull!=null){screenArg.rpFull=0;renderAll();return}
  if(d.rpdel){rpDel(d.rpdel);if(d.rpthen==='save'){screenArg.rpFull=0;rpSave();renderAll();return}if(d.rpthen==='back'){sc('scores',screenArg.back||{f:'z2'});return}renderAll();return}
  if(d.rpopen){const back=screen==='scores'?{f:screenArg.f||'z2',hl:+d.rpopen}:null;sc('replay',{date:+d.rpopen,z:0,s:0,back,ret:back?null:{screen,arg:screenArg}});return}
  if(screen==='replay'){if(d.rpz!=null){screenArg.z=+d.rpz;screenArg.s=0;screenArg.b=null;renderAll();return}
    if(d.rps){const E=rpList().find(x=>x.date===+screenArg.date)||RPTMP,SS=(E&&E.z[screenArg.z||0])||[],ok=SS.map((x,i)=>x?i:-1).filter(i=>i>=0);let k=ok.indexOf(ok.includes(screenArg.s)?screenArg.s:ok[ok.length-1])+(+d.rps);k=Math.max(0,Math.min(ok.length-1,k));screenArg.s=ok[k];screenArg.b=null;renderAll();return}
    if(d.rpb!=null){screenArg.b=screenArg.b===+d.rpb?null:+d.rpb;renderAll();return}
    if(d.rpback){const R=screenArg.ret;if(R){screen=R.screen;screenArg=R.arg;Sfx.select();renderAll()}else sc('scores',screenArg.back||{f:'z2'});return}}
  if(d.hsum){const x=(META.cscores||[]).find(e=>String(e.date)===d.hsum);if(x&&x.sum)sc('summary',{sum:x.sum,view:1,back:{f:screenArg.f||'z2',hl:x.date}});return} // 0.88a: Endbild aus den Highscores
  if(d.sumback){const B=screenArg.back||{};sc('scores',{f:B.f||'z2',hl:B.hl,back:'title'});return}
  if(screen==='creward'){const sl=activeSlot(),run=sl&&sl.run,a=screenArg;if(!run)return;
    if(d.cend){endRun(true);return}
    // 0.85a: Weltreise – Kontinent-Wahl, Mitbringsel, Zurück vor Zoo 1
    if(d.cwr){Sfx.select();crewardStep('wr');window.scrollTo(0,0);return}
    if(d.wrsel!=null){if((run.wrOpts||[])[+d.wrsel]&&run.wrOpts[+d.wrsel].off){Sfx.deny();return}a.wrSel=+d.wrsel;Sfx.select();saveMeta();renderScreen();return}
    if(d.wrgo){if(a.wrSel==null){Sfx.deny();return}Sfx.select();wrGo(run,a,a.wrSel);return}
    if(d.wrback){if(ZSTART)zlBack();return}
    if(d.wrgk){if(d.wrgk!=='-'&&(a.wrCards||[]).includes(d.wrgk)){run.deck.push(d.wrgk);(run.added=run.added||[]).push(d.wrgk);try{flRare(d.wrgk)}catch(e){}if(CARDS[d.wrgk].bonus_&&!run.cards.includes(baseK(d.wrgk)))run.cards.push(baseK(d.wrgk));applyRun(run);Sfx.win()}a.wrCards=null;wrStart();return}
    if(d.cdack){a.deckAck=1;Sfx.select();saveMeta();renderScreen();return}
    if(d.cprev){Sfx.select();crewardStep('perk');return}
    if(d.cpeek!=null){a.peek=d.cpeek==='1';Sfx.select();saveMeta();renderScreen();window.scrollTo(0,0);return}
    if(d.cendless){run.reward=screenArg=newReward(run);Sfx.select();saveMeta();renderScreen();return}
    if(d.cpr){a.ppick=d.cpr;Sfx.select();saveMeta();renderScreen();return}
    if(d.cprk){const P=a.ppick,i=run.deck.indexOf(d.cprk);if(!PRAEG[P]||i<0)return;const nk=prKey(d.cprk,P);run.deck[i]=nk;a.lastPr=nk;a.ppick=null;Sfx.win();Sfx.sparkle();if(a.wrPerk){a.wrPerk=0;wrStart();return}crewardStep('card');return}
    if(d.cpcat){a.pstep='pick';a.pc=a.pc||{};a.cards=a.pc[d.cpcat]||(a.pc[d.cpcat]=shuffle(perkable(d.cpcat,RUNPERK)).slice(0,5));Sfx.draw();saveMeta();renderScreen();return}
    if(d.cpback){a.ppick=null;a.pstep='cat';Sfx.select();renderScreen();return}
    if(d.cperk){const[k,w]=d.cperk.split('|');if(perkN(k)>=RUNPERK)return;const q=run.perks[k]=run.perks[k]||{};q[w]=(q[w]||0)+1;applyRun(run);Sfx.win();Sfx.sparkle();a.left--;a.last=k;a.pstep='cat';a.cards=null;a.pc={};
      if(a.left>0){saveMeta();renderScreen()}else crewardStep('card');return}
    if(d.cskip==='perk'){if(a.wrPerk){a.wrPerk=0;wrStart();return}crewardStep('card');return}
    if(d.creroll){const p=zkRoll(a);if((run.kasse||0)<p){Sfx.deny();return}run.kasse-=p;a.rr=(a.rr||0)+1;Sfx.till();Sfx.draw();crewardStep('card');return}
    if(d.ccard){const got=a.got||0,p=zkCard(got);if(got>=3||(run.kasse||0)<p){Sfx.deny();return}run.kasse=(run.kasse||0)-p;run.deck.push(d.ccard);try{flRare(d.ccard)}catch(e){}(run.added=run.added||[]).push(d.ccard);if(CARDS[d.ccard].bonus_&&!run.cards.includes(baseK(d.ccard)))run.cards.push(baseK(d.ccard));applyRun(run);a.lastCard=d.ccard;a.got=got+1;if(p)Sfx.till();Sfx.win();crewardStep('card');return}
    if(d.cskip==='card'){Sfx.select();crewardStep('spec');return}
    if(d.ctrim){const T=a.trimmed=a.trimmed||[];if(run.deck.length<=MINDECK||T.length>=3)return;const i=run.deck.lastIndexOf(d.ctrim);if(i<0)return;run.deck.splice(i,1);const j=(run.added||[]).lastIndexOf(d.ctrim);if(j>=0)run.added.splice(j,1);else(run.removed=run.removed||[]).push(d.ctrim);T.push({k:d.ctrim,ad:j>=0});a.trim=T.length;Sfx.rotate();saveMeta();renderScreen();return}
    if(d.cuntrim!=null){const T=a.trimmed||[],t=T[+d.cuntrim];if(!t)return;T.splice(+d.cuntrim,1);run.deck.push(t.k);if(t.ad)(run.added=run.added||[]).push(t.k);else{const r=(run.removed||[]).lastIndexOf(t.k);if(r>=0)run.removed.splice(r,1)}a.trim=T.length;Sfx.select();saveMeta();renderScreen();return}
    if(d.cskip==='trim'){Sfx.select();crewardStep('spec');return}
    if(d.cspec){if(a.hired||!hireSpec(d.cspec)){Sfx.deny();return}a.hired=d.cspec;Sfx.win();Sfx.sparkle();saveMeta();renderScreen();return}
    if(d.cfire){fireSpec(d.cfire,false);Sfx.rotate();saveMeta();renderScreen();return}
    if(d.cskip==='spec'){Sfx.select();crewardStep('next');return}
    if(d.cstart){Sfx.select();try{startZoo()}catch(e){logErr('Zoo starten',e);showErr('⚠️ Zoo konnte nicht gestartet werden: '+String(e&&e.message||e).slice(0,120)+' – bitte „📋 Lauf kopieren“ an Claude schicken.')}return}}
  if(d.new!=null){sc('slots',{edit:+d.new});return}
  if(d.ren!=null){sc('slots',{edit:+d.ren});return}
  if(d.del!=null){sc('slots',{del:+d.del});return}
  if(d.delyes!=null){const i=+d.delyes;META.slots[i]=null;if(META.lastSlot===i)META.lastSlot=null;if(META.active===i){META.active=null;state=null}saveMeta();sc('slots');return}
  if(d.cancel){sc(screen,screen==='mode'?{slot:screenArg.slot}:{});return}
  if(d.sv!=null){const i=+d.sv,v=($('slotName').value||'').trim().slice(0,16)||`Zoo ${i+1}`;const sl=META.slots[i];
    if(sl){sl.name=v;saveMeta();sc('slots');return}
    META.slots[i]={name:v,created:Date.now(),last:Date.now(),game:null,perks:{},games:0,v91:1,fs:{},fsb:{},fsMig91:1};META.lastSlot=i;saveMeta();sc('mode',{slot:i});return}
  if(d.f){screenArg.f=d.f;Sfx.select();renderScreen();return}
  if(d.tab){screenArg.tab=d.tab;screenArg.gf='all';screenArg.q='';Sfx.select();renderScreen();return}
  if(d.gm){const sl=META.slots[META.lastSlot];screenArg.gm=d.gm;if(sl){if(d.gm==='camp'){applyPerks(sl.cperks||{});UNLOCK=new Set()}else applySlot(sl)}Sfx.select();renderScreen();return}
  if(d.bko){screenArg.bkOpen=screenArg.bkOpen===d.bko?null:d.bko;Sfx.select();const gl=$('glist');if(gl&&screenArg.tab!=='progs')gl.innerHTML=buchCards(slotPick().sl);else renderScreen();return}
  if(d.spo){screenArg.spOpen=screenArg.spOpen===d.spo?null:d.spo;Sfx.select();renderScreen();return}
  if(d.bs){screenArg.bs=d.bs;Sfx.select();renderScreen();return}
  if(d.gf){screenArg.gf=d.gf;Sfx.select();renderScreen();return}
  if(d.pcat){const P=screenArg.pc=screenArg.pc||{},pool=P[d.pcat]||(P[d.pcat]=shuffle(perkable(d.pcat)).slice(0,5));screenArg.step='pick';screenArg.cards=pool;Sfx.draw();renderScreen();return}
  if(d.back2){screenArg.step='cat';Sfx.select();renderScreen();return}
  if(d.skipperk){sc('scores',{hl:screenArg.hl});return}
  if(d.cscores){sc('scores',{f:screenArg.zl?'zl':'camp',hl:screenArg.hl,back:'title'});return}
  if(d.perk){const[k,w]=d.perk.split('|'),sl=activeSlot();if(!sl)return;const camp=screenArg.camp,T=camp?(sl.cperks=sl.cperks||{}):(sl.perks=sl.perks||{});const q=T[k]=T[k]||{};if(perkN(k)>=MAXPERK)return;q[w]=(q[w]||0)+1;screenArg.pc={};applyPerks(T);saveMeta();Sfx.win();Sfx.sparkle();
    if(camp&&--screenArg.left>0){screenArg.step='cat';screenArg.last=k;screenArg.cards=null}else{screenArg.step='done';screenArg.key=k;screenArg.w=w}renderScreen();return}
  if(t.id==='sTut'){tutIdx=0;modal='tut';Sfx.select();renderModal();return}
  if(d.tutch){Sfx.select();startGuide();return}
  if(t.id==='sMute'){Sfx.muted=!Sfx.muted;try{localStorage.setItem('zoodeck-muted',Sfx.muted?'1':'0')}catch(e){}renderScreen();return}});
function appBack(){try{if(modal&&modal!=='inspPick'){modal=null;renderAll();return}if(state&&!screen){modal='help';render();return}if(screen&&screen!=='title'){screen='title';screenArg={};renderAll();return}const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(A&&A.exitApp)A.exitApp()}catch(e){}}
try{const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(A&&A.addListener)A.addListener('backButton',appBack)}catch(e){}
function start(data){loadMeta();try{if(META.seenVer!==VERSION){if(META.seenVer||(META.slots||[]).some(Boolean))NEWSPEND=1;META.seenVer=VERSION;saveMeta()}if(NEWSPEND){NEWSPEND=0;setTimeout(()=>{try{showNews()}catch(e){}},400)}}catch(e){}if(META.active==='tut'||META.active==='kamp')META.active=null;if(data&&data.meta&&Array.isArray(data.meta.slots))META=data.meta;
  if(data&&data.state&&!META.slots.some(Boolean)){META.slots[0]={name:'Mein Zoo',created:Date.now(),last:Date.now(),game:data.state,perks:{},games:0};META.lastSlot=0}
  if(data&&data.resume!=null&&META.slots[data.resume]&&data.resumeMode==='camp'&&META.slots[data.resume].run){enterCamp(data.resume);return}
  screen='title';renderAll()}
window.claude?.hot?.snapshot?.(()=>{try{saveMeta()}catch(e){}return{meta:JSON.parse(JSON.stringify(META)),resume:screen||(state&&state.mode==='tut')?null:META.active,resumeMode:state?state.mode:null}});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
