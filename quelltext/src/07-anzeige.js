//@@ modul: 07-anzeige
function render(){try{return render0()}catch(e){logErr('Anzeige',e);showErr('⚠️ Anzeigefehler: '+String(e&&e.message||e).slice(0,120)+` ${tx('anzeige.bitte_lauf_kopieren_an_claude')}`)}}

// 0.64a Ansicht: META.view = auto | hoch | quer. 0.9916a: quer = Entwurf E (Leiste | Brett + Fußleiste | Baubereich), auto ab 600 px Breite und Seitenverhältnis ≥ 1:1
/* 0.9916a: Querformat neu (Entwurf E): ab Seitenverhältnis 1:1 und 600 px Breite (auch Handy quer); keine dritte Spalte (#rail) mehr */
function viewNowK(){const v=META.view||'auto';let wide=false;try{wide=matchMedia('(min-width:600px) and (min-aspect-ratio:1/1)').matches}catch(e){}return v==='hoch'?'':v==='quer'?'l':wide?'l':''}
/* Elemente wandern im Querformat in die Leiste, die Fußleiste und den Baubereich; ids bleiben. Rückweg über Platzhalter-Kommentare. */
const LANDMV=[['btnHelp','lbar','btnZooI'],['btnProf','lbar','btnZooI'],['btnMute','lbar',null],['.top .season','foot',null],['.side .goal','gcol',null],['.side .counters','gcol',null],['team','foot',null],['money','foot',null],['tonight','foot',null],
  ['evs','tasks',null],['progs','tasks',null],['mkBar','tasks',null],['.side .infowrap','bx','bact'],['btnRot','bact','btnMv'],['btnBuild','bact','btnMv'],['btnDem','bact',null],['.app > .handbar','bx','bend'],['btnUndo','.handbar',null],['hand','bx','bend'],['btnUmb','bend',null],['umbWrap','bend',null],['btnEnd','bend',null]];
let LANDNOW=null;const LMEL={};
const lmEl=k=>LMEL[k]||(LMEL[k]=k[0]==='.'?document.querySelector(k):document.getElementById(k));
const lmPar=k=>k[0]==='.'?document.querySelector('.app '+k)||document.querySelector(k):document.getElementById(k);
function landMove(on){if(LANDNOW===on)return;LANDNOW=on;try{
  if(on){for(const[k,par,bef]of LANDMV){const el=lmEl(k),P=lmPar(par);if(!el||!P)continue;if(!el._home){el._home=document.createComment('home');el.parentNode.insertBefore(el._home,el)}const B=bef?document.getElementById(bef):null;if(B&&B.parentNode===P)P.insertBefore(el,B);else P.appendChild(el)}
    /* ↶ direkt hinter die Baupunkte */const hb=document.querySelector('.app .handbar'),u=$('btnUndo'),bp=$('bp');if(hb&&u&&bp&&bp.parentNode===hb)hb.insertBefore(u,bp.nextSibling)}
  else for(const[k]of LANDMV.slice().reverse()){const el=lmEl(k);if(el&&el._home&&el._home.parentNode){el._home.parentNode.insertBefore(el,el._home)}}
}catch(e){console.warn(e)}}
/* 0.9917a: Desktop-Querformat desk ab 1000 × 620 px (zusätzlich zu land) */
const deskNow=()=>{try{return matchMedia('(min-width:1000px) and (min-height:620px)').matches}catch(e){return false}};
function applyView(){const k=viewNowK(),B=document.body;if(!B)return;B.classList.toggle('land',!!k);B.classList.toggle('desk',!!k&&deskNow());B.classList.toggle('land3',false);landMove(!!k)}
/* 0.9916a: Querformat E – Baubereich-Knöpfe, Umbau-Plätze, Aufgaben-Zeilen auf dem Brett, ❗ an 🎯 */
function taskList(){const L=[];if(!state||state.mode!=='camp')return L;
  /* 0.9917a: alle Aufgaben mit fester Kennung (❗ nur bei neuer Kennung oder erfüllter Aufgabe) */
  try{const W=state.wish;if(W&&WISH[W.id]&&typeof wishOn==='function'&&wishOn()){const D=WISH[W.id],n=Math.min(D.need,D.n(W));L.push({id:'wish:'+W.id,ev:'wish',done:!!W.ok,h:`🌟 ${D.t(W)} · ${W.ok?'✓':D.end?'…':n+'/'+D.need}`})}}catch(e){}
  try{const T=state.tw;if(T&&T.s===state.season&&twB())L.push({id:'tw:'+T.s+':'+T.id+':'+T.art,ev:'tw',done:!!T.done,h:`💬 ${CARDS[baseK(twB().key)].name}: ${twText(T,1)} · ${T.done?'✓':'🪙 '+T.rw}`})}catch(e){}
  const R=state.rule&&RULES[state.rule.id];if(R)L.push({id:'rule:'+state.rule.id,ev:'rule',h:tx('anzeige.auflage',{icon:R.icon,name:R.name})});
  if(state.zl&&!TUTNOW){try{const ks=mileKeys().filter(t=>!(state.miles||{})[t]);let best=null;for(const t of ks){const M=MILE[t],n=mileCount(state.buildings,t);if(!best||n/M.n>best.n/best.M.n)best={t,M,n}}if(best&&best.n>0)L.push({id:'mile:'+best.t,ev:'mile',h:`🏅 Meilenstein ${best.M.icon} ${Math.min(best.n,best.M.n)}/${best.M.n}`})}catch(e){}}
  try{const G=state.zl&&wrOn()&&wrGoal();if(G)L.push({id:'wr:'+state.rule.id,ev:'zoo',done:!!G.ok,h:`${G.Z.icon} ${esc(G.Z.name)} · ${G.ok?'✓':G.n+'/'+G.need}`})}catch(e){}
  try{if(state.kamp&&kampRun())for(const s of kampStarsNow())if(s.i>0)L.push({id:'st:'+state.kamp.id+':'+s.i,ev:'kstern',done:!!s.ok,h:`${s.ok?'★':'☆'} ${esc(s.D.name)}${s.p?' · '+s.p:''}`})}catch(e){}
  return L}
/* Signatur: Kennungen (+ erfüllt) – ohne Ereignisse/Wetter */
function tasksSig(){return taskList().map(t=>t.id+(t.done?'+':'')).join('|')}
const tasksNew=()=>{const sg=tasksSig();if(state.taskSeen==null){state.taskSeen=sg;return false}const old=new Set(String(state.taskSeen).split('|'));return sg.split('|').some(x=>x&&!old.has(x))};
/* 0.9916a: Geldbeutel 👛 im Querformat: Einkommen fliegt hinein (+) bzw. heraus (−), Beutel wackelt; bei weniger Bewegung nur die Zahl */
let PURSEN=0;
/* 0.9917a: Geldbeutel „Heute Abend: +Einnahmen · −Löhne“ */
function tonightRender(){const el=$('tonight');if(!el)return;if(!state||state.mode!=='camp'||state.phase!=='play'){el.innerHTML='';return}const inc=dayIncome(0,0,state.money),lw=inc.lohn||0;
  const h=`<span class="tnl">${tx('geld.heute_abend')}:</span> +${inc.total}${lw?` · <span class="${state.money+inc.total<lw?'neg':''}">−${lw}</span>`:''}`;if(el.innerHTML!==h)el.innerHTML=h}
function purseFly(v){PURSEN++;if(!v||!document.body.classList.contains('land'))return;const mo=$('money'),r=mo.getBoundingClientRect();if(!r.width)return;
  const red=(()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}})(),f=document.createElement('div');
  f.className='mfly'+(v<0?' out':'');f.textContent=`${v<0?'−':'+'}${Math.abs(v)} 🪙`;f.style.left=Math.round(r.left+r.width/2-24)+'px';f.style.top=Math.round(r.top+4)+'px';document.body.appendChild(f);
  if(!red){mo.classList.remove('wob');void mo.offsetWidth;mo.classList.add('wob')}setTimeout(()=>{f.remove();mo.classList.remove('wob')},red?1400:1100)}
function landRender(rv){const B=document.body;if(!B.classList.contains('land')||!state)return;
  const bx=$('bx');bx.classList.toggle('review',!!rv);const mvb=state.phase==='play'&&state.moving==null&&state.selected==null&&state.info!=null&&state.buildings.some(b=>b.id===state.info);bx.classList.toggle('mvb',mvb);
  const mv=$('btnMv');mv.disabled=!(mvb&&state.bp>=moveCost());
  /* Umbauten als feste Plätze (immer sichtbar, solange Umbauten möglich sind) */
  {const uw=$('umbWrap'),on=umbOn()&&state.phase==='play'&&!modal;uw.style.display=on?'block':'none';if(on){const h=umbTrayHtml(false);if(uw.innerHTML!==h)uw.innerHTML=h}}
  /* Aufgaben-Zeilen: Auflage, Meilenstein (Wunsch, Weltreise-Ziel, Kampagnen-Sterne, Ereignisse stehen in #evs daneben) */
  {const tl=$('tlines'),L=taskList(),h=L.map(t=>`<button class="tline${t.done?' ok':''}" data-ev="${t.ev}">${t.h}</button>`).join('');if(tl.innerHTML!==h)tl.innerHTML=h;const bt=$('btnTasks');bt.disabled=!L.length;bt.classList.toggle('off',!L.length);if(!L.length)state.tasksAll=false}
  {$('tasksNew').hidden=!(tasksNew()&&state.phase!=='scoring');$('tasks').classList.toggle('all',!!state.tasksAll)}}
/* 0.9918a: Hochformat – 🎯 neben Jahreszeit/Tag; Ereignis-Abzeichen (#evs) und Programme (#progs) wandern ins Klapp-Fenster */
function portTasks(){const B=document.body,bt=$('btnTasksP'),pop=$('taskPop');if(!bt||!pop)return;const port=!B.classList.contains('land')&&!!state&&!screen&&state.mode==='camp';bt.hidden=!port;B.classList.toggle('tpon',port);
  if(!port){pop.hidden=true;return}
  /* #evs/#progs bleiben an ihrem Platz (Tutorial lässt .zoob leuchten); im Klapp-Fenster stehen Kopien, Klicks gehen an die Originale */
  const ev=$('evs'),pg=$('progs'),evH=ev?[...ev.children].filter(e=>!e.classList.contains('zoob')).map(e=>e.outerHTML.replace(/ id="[^"]*"/g,'')).join(''):'',pgOn=!!(pg&&pg.children.length&&!pg.classList.contains('none')),pgH=pgOn?pg.innerHTML.replace(/ id="[^"]*"/g,''):'';
  const mh=(evH?`<div class="evs tpev">${evH}</div>`:'')+(pgH?`<div class="progs tppg">${pgH}</div>`:''),more=$('tpMore');if(more.innerHTML!==mh)more.innerHTML=mh;
  const L=taskList(),tl=$('tlinesP'),h=L.map(t=>`<button class="tline${t.done?' ok':''}" data-ev="${t.ev}">${t.h}</button>`).join('');if(tl.innerHTML!==h)tl.innerHTML=h;
  const any=L.length>0||!!evH||!!pgH;
  bt.disabled=!any;bt.classList.toggle('off',!any);if(!any)state.tpOpen=false;$('tasksNewP').hidden=!(any&&tasksNew()&&state.phase!=='scoring');pop.hidden=!state.tpOpen}
$('tpMore').addEventListener('click',e=>{const b=e.target.closest('[data-ev],[data-prog],[data-ad]');if(!b||!state)return;const k=b.dataset.ev!=null?'ev':b.dataset.prog!=null?'prog':'ad',v=b.dataset[k],par=k==='ev'?$('evs'):$('progs');
  const o=par&&[...par.querySelectorAll(`[data-${k}]`)].find(x=>x.dataset[k]===v);state.tpOpen=false;if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));else render()});
$('btnTasksP').addEventListener('click',e=>{e.stopPropagation();if(!state||screen)return;state.taskSeen=tasksSig();state.tpOpen=!state.tpOpen;Sfx.select();render()});
document.addEventListener('pointerdown',e=>{if(!state||!state.tpOpen)return;if(e.target.closest&&(e.target.closest('#taskPop')||e.target.closest('#btnTasksP')))return;state.tpOpen=false;try{portTasks()}catch(x){}},true);
$('btnMv').addEventListener('click',()=>{if(!state||state.phase!=='play')return;const b=state.buildings.find(x=>x.id===state.info);if(!b||state.bp<moveCost()){Sfx.deny();return}startMove(b);Sfx.select();render()});
$('btnZooI').addEventListener('click',()=>{if(!state||screen)return;modal='zoo';ZRULES=0;ZOOAUTO=0;Sfx.select();render()});
$('btnTasks').addEventListener('click',()=>{if(!state||screen||!taskList().length)return;state.taskSeen=tasksSig();state.tasksAll=!state.tasksAll;Sfx.select();render()});
const tlClick=e=>{const b=e.target.closest('[data-ev]');if(!b||!state)return;state.taskSeen=tasksSig();if(e.currentTarget&&e.currentTarget.id==='tlinesP')state.tpOpen=false;const id=b.dataset.ev;if(id==='zoo'){modal='zoo';ZRULES=0;ZOOAUTO=0;Sfx.select();render();return}if(id==='kstern'){modal='kstern';Sfx.select();render();return}if(id==='tw'){const T=state.tw;if(T){state.info=T.id;state.selected=null;state.preview=null;Sfx.select();render()}return}state.infoProg=state.infoProg===id?null:id;state.selected=null;state.preview=null;state.info=null;Sfx.select();render()};$('tlines').addEventListener('click',tlClick);$('tlinesP').addEventListener('click',tlClick);
function railRender(){const rail=document.getElementById('rail');if(!rail||!document.body.classList.contains('land3'))return;if(!state||screen){return}let h='';try{h=zooBoxHtml(1).replace(/<h2>[\s\S]*?<\/h2>/,'')}catch(e){h=''}const tm=document.getElementById('team');const nh=`<h3>🗺️ Zoo ${(state.zoo||0)+1}</h3><div class="zboxes">${h.replace(/^<div class="zboxes">/,'')}`;if(rail.dataset.h!==nh){const open=[...rail.querySelectorAll('.zbox.tile.open')].map(e=>e.className);rail.dataset.h=nh;[...rail.childNodes].forEach(n=>{if(n!==tm)n.remove()});const d=document.createElement('div');d.className='railz';d.innerHTML=nh;d.querySelectorAll('.tnav,#mClose,#zlBack,#mZooRules,#mPeek').forEach(e=>e.remove());/* Knöpfe gehören nur ins Fenster: doppelte ids fingen sonst den Klick-Handler ab (Los geht's reagierte im Querformat nicht) */rail.insertBefore(d,rail.firstChild);d.querySelectorAll('.zbox.tile').forEach(t=>{if(open.includes(t.className+' open'))t.classList.add('open');t.onclick=()=>t.classList.toggle('open')})}if(tm&&tm.parentNode===rail&&rail.lastChild!==tm)rail.appendChild(tm)}
window.addEventListener('resize',()=>{try{applyView();railRender()}catch(e){}});
function render0(){try{applyView()}catch(e){}try{twCheck()}catch(e){}try{const pb=$('btnProf'),on=profOn()&&!screen;pb.hidden=!on;if(on){const h=profBtnHtml();if(pb.innerHTML!==h)pb.innerHTML=h}}catch(e){} /* 0.93a: Profil-Knopf */setTimeout(()=>{try{railRender()}catch(e){}},0);document.body.classList.toggle('fxp',fxOn());if(!FXWARM&&state&&state.phase==='play')fxWarm();document.body.classList.toggle('nb',!META.oldBoard);zoomAuto();
  const se=seOf(state.season);
  $('seasonName').textContent=`${se.winter?'❄️ ':''}${se.name} · Tag ${Math.min(state.day+1,DAYS)}/${DAYS}`;
  $('dots').innerHTML=Array.from({length:DAYS},(_,i)=>`<span class="dot ${i<state.day?'done':i===state.day?'now':''}"></span>`).join('');
  $('sScore').textContent=fmt(state.seasonScore);$('bar').parentElement.classList.toggle('nogoal',!!se.frei);$('sTarget').innerHTML=fmt(se.target)+(se.rest?tx('anzeige.aus_dem_fruehling',{fmt:fmt(se.rest)}):'');
  const p=se.frei?0:Math.min(100,state.seasonScore/se.target*100);$('bar').firstElementChild.style.width=p+'%';$('bar').classList.toggle('full',p>=100);
  $('btnMute').textContent=Sfx.muted?'🔇':'🔊';
  {const nb=(state.spec||[]).length,mkOn=false;
   $('evs').innerHTML=(state.mode==='camp'?`<button class="evb zoob" data-ev="zoo" aria-label="${tx('anzeige.dein_zoo_alle_regeln_anzeigen')}"><span class="zt">${tx('anzeige.zoo',{w:state.zl?'🃏':'🗺️',w2:state.zoo+1})}</span>${(state.events||[]).filter(e=>EVENTS[e.id]).map(e=>`<span class="zev" data-ev="ev:${e.id}" title="${evName(e)}">${evIcon(e)}</span>`).join('')}</button>${wishBadge()}${wrBadge()}${kampBadge()}`:(state.rule&&RULES[state.rule.id]?`<button class="evb rl" data-ev="rule" title="Sonderregel" aria-label="Sonderregel: ${RULES[state.rule.id].name}">${RULES[state.rule.id].icon}</button>`:'')+(state.events||[]).filter(e=>EVENTS[e.id]).map(e=>`<button class="evb" data-ev="ev:${e.id}" title="${evName(e)}" aria-label="Ereignis: ${evName(e)}">${evIcon(e)}</button>`).join(''));renderTeam()}
  $('mkBar').classList.remove('on');
  placeZoomBtn();try{renderPts()}catch(e){}
  const mo=$('money');mo.textContent=`🪙 ${monTxt(state.money)}`;mo.classList.toggle('neg',state.money<0);try{tonightRender()}catch(e){}
  {const ub=$('btnUmb'),uw=$('umbWrap'),on=umbOn(),n=on?umbInv().length:0;ub.style.display=on?'':'none';ub.innerHTML=`🧰 <span class="un">${tx('anzeige.umbau')}</span>${n?`<b>${n}</b>`:''}`;ub.classList.toggle('on',!!state.umbOpen);const sh=on&&state.umbOpen&&state.phase==='play'&&!modal;uw.style.display=sh?'block':'none';uw.innerHTML=sh?umbTrayHtml(false):''}

  const cur=scoreZoo(state.buildings),h=state.phase==='play'?hypo():null;LASTH=h;void 0;
  if(state.phase!=='scoring'){const y=state.yday;setCounters(y.A,y.S,y.total);$('tLabel').textContent=state.phase==='review'?tx('anzeige.tag',{w:state.day+1}):state.day||state.season?tx('anzeige.gestern'):tx('anzeige.tagesertrag');
    const pv=state.phase==='review'?state.prevY:null,dl=(id,v)=>{const e=$(id);e.textContent=pv?tx('anzeige.zu_gestern',{sgn:sgn(v)}):'';e.classList.toggle('neg',!!pv&&v<0)};
    dl('dA',pv?y.A-pv.A:0);dl('dS',pv?y.S-pv.S:0);dl('dT',pv?y.total-pv.total:0);if(!pv)$('dT').textContent=state.builtToday&&state.phase==='play'?'heute: ?':''}

  const hl={};let links='',badges='';if(h&&h.cut)for(const id of h.cut)hl[id]='hlcut';
  const addLink=(from,to,neg)=>{links+=`<line class="link ${neg?'neg':''}" x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}"/><circle class="ldot ${neg?'neg':''}" cx="${to[0]}" cy="${to[1]}" r="1.6"/>`};
  const badgeAt=(pt,da,ds)=>{const[x,y]=pct(pt);badges+=`<span class="badge ${da+ds<0?'neg':''}" style="left:${x}%;top:${y}%">${bTxt(da,ds)}</span>`};
  const bigBadge=(pt,c,a,s)=>{const[x,y]=pct(pt),da=a-c.a,ds=s-c.s;
    badges+=`<span class="badge big ${da+ds<0?'neg':''}" style="left:${x}%;top:${y}%"><span class="base">${c.a} B · ${c.s} N</span>${da||ds?`<span>${bTxt(da,ds)}</span>`:''}</span>`};
  const byId=Object.fromEntries(state.buildings.map(b=>[b.id,b]));
  if(h&&h.ok){if(!pvHide()){/* 0.89a: Schalter „📊 Vorschau“: aus = keine Schilder/Linien beim Platzieren */const gc=centroid(h.cells),ownId=h.up?h.up.id:h.move?h.move.id:-1;
    for(const st of h.r.steps){if(st.id===ownId)continue;const old=cur.steps.find(s=>s.id===st.id),da=st.a-old.a,ds=st.s-old.s;if(!da&&!ds)continue;
      const c=centroid(byId[st.id].cells),neg=da+ds<0;hl[st.id]=neg?'hlneg':'hl';addLink(gc,c,neg);badgeAt(c,da,ds)}
    for(const s of h.src){if(hl[s.id]||s.id===ownId)continue;const c=centroid(byId[s.id].cells),neg=s.da+s.ds<0;hl[s.id]=neg?'hlneg':'hl';addLink(c,gc,neg)}
    if(h.up){const old=cur.steps.find(s=>s.id===h.up.id),[x,y]=pct(gc);
      badges+=`<span class="badge big up" style="left:${x}%;top:${y}%"><span class="base">${tx('anzeige.ausbau_stufe',{w:ROMAN[h.b.lvl]})}</span><span>${bTxt(h.own.a-old.a,h.own.s-old.s)}</span></span>`}
    else bigBadge(gc,CARDS[h.b.key],h.own.a,h.own.s)}}
  else if(state.info!=null&&byId[state.info]&&state.phase==='play'){const b=byId[state.info],bc=centroid(b.cells),st=cur.steps.find(s=>s.id===b.id);
    for(const s of sourcesOf(b,state.buildings)){const c=centroid(byId[s.id].cells),neg=s.da+s.ds<0;hl[s.id]=neg?'hlneg':'hl';addLink(c,bc,neg);badgeAt(c,s.da,s.ds)}
    for(const x of vstTargets(b)){if(hl[x.n.id])continue;const c=centroid(x.n.cells);hl[x.n.id]='hl';addLink(bc,c,false);if(x.da||x.ds)badgeAt(c,x.da,x.ds)} // 0.96a: Verstärker zeigt, wen er stärkt
    bigBadge(bc,CARDS[b.key],st.a,st.s)}

  let cellsSvg='',base='',marks='';const idx=mkIndex(state.buildings);
  const selC=selKey()&&state.phase==='play'?CARDS[selKey()]:null,habSel=selC&&selC.cat==='gehege'&&!selC.ms?selC.hab:null; // 0.88a: Meilensteine dürfen überall hin, keine rot markierten Naturflächen
  const CK=META.oldBoard?.86:.955;
  let bshd='';for(const[q,r]of BOARD){const[x,y]=px(q,r),k=hk(q,r),t=TERR.get(k);if(t!=='block'){base+=`<polygon class="base" points="${hexPts(x,y,SZ+.6)}"/>`;bshd+=`<polygon class="bshd" points="${hexPts(x,y+2.2,SZ+1.4)}"/>`}
    if(idx.has(k)){if(t&&t!=='block')marks+=`<circle class="natdot" cx="${x+5.5}" cy="${y-4}" r="1.2"/>`;continue}
    if(t==='block'){const pts=hexPts(x,y,SZ*.8);cellsSvg+=`<polygon class="block" data-terr="block" points="${pts}"/><polygon class="hatch" points="${pts}" pointer-events="none"/><text class="tic blk" x="${x}" y="${y}">🪨</text>`}
    else if(t){const ng=habSel&&habSel!==t&&!hasSpec('rb_wild'),go=habSel&&habSel===t;cellsSvg+=`<polygon class="cell t0" data-q="${q}" data-r="${r}" points="${hexPts(x,y,SZ*CK)}"/><polygon class="terr ${t} ${ng?'nogo':''} ${go?'go':''}" data-terr="${t}" data-q="${q}" data-r="${r}" points="${hexPts(x,y,SZ*CK)}"/><polygon class="tpat ${ng?'nogo':''}" fill="url(#pt-${t})" points="${hexPts(x,y,SZ*CK)}"/>${ng?`<text class="tic nogo" x="${x}" y="${y}">🚫</text>`:''}`}
    else cellsSvg+=`<polygon class="cell t${((q-r)%3+3)%3}" data-q="${q}" data-r="${r}" points="${hexPts(x,y,SZ*CK)}"/>`}
  cellsSvg+=ruleOverlay()+umbSelOverlay()+lageOverlay();marks+=strzMarks(selC,idx)+revierMarks(idx)+vstMarks(idx)+zlMarks()+z2Marks()+twinMarks()+tutMarks()+kampMarks();
  const trm={};if(selC&&!pvHide()){const sc=selC,isFood=c=>c.cat==='essen'||c.cat==='attr',stressFood=c=>(c.cat==='essen'||c.cat==='attr')&&!ruhigC(c),stressedNow=b=>{try{return(evalB(b,state.buildings,idx).st||0)>=1}catch(e){return false}},has_=(c,t)=>(c.tags||[]).includes(t);
    // Wechselwirkungen: grün = gut, rot = schlecht, gelb = beides
    // dazu allgemein: was ein Gebäude als Nachbar der neuen Karte bringt (Symbol der neuen Karte) und was die neue Karte ihm bringt
    const fake={id:-1,key:selKey(),cells:[],lvl:1},bon=(C,nb,self)=>{try{return(C.bonus&&C.bonus(nb,state.buildings,self))||{}}catch(e){return{}}},b0=bon(sc,[],fake);
    const bIds=(()=>{try{const P=bandsOn()&&bandPreview();return new Set(P?P.L.flatMap(x=>[x.a.id,x.p.id]):[])}catch(e){return new Set()}})(); // 0.9903a: Partner mit Band: Merkmal-Schild nicht doppelt
    const labs=(c,b)=>{const o=[];
      const bOn=(()=>{try{return bandsOn()&&!hasSpec('rb_jagd')&&!hasSpec('rb_party')}catch(e){return false}})(); // 0.9904a: Stress/Revier zeigen jetzt Ring, rote Felder und Bänder
      if(!(MERKAUS)&&!bIds.has(b.id)){if(!bOn){const jg=hasSpec('rb_jagd');if(has_(sc,'beute')&&has_(c,'raubtier'))o.push(jg?['🦁 ×1,25',1]:['🦁 Zoo ×0,95 N',-1]);if(has_(sc,'raubtier')&&has_(c,'beute'))o.push(jg?[tx('anzeige.beute_1_25'),1]:stressedNow(b)?[tx('anzeige.schon_gestresst'),0]:[tx('anzeige.beute_zoo_0_95_n'),-1])}
      if(!bOn){const py=hasSpec('rb_party');if(stressFood(sc)&&has_(c,'scheu'))o.push(py?[tx('anzeige.scheu_1_25'),1]:stressedNow(b)?[tx('anzeige.schon_gestresst'),0]:[tx('anzeige.scheu_zoo_0_95_n'),-1]);if(has_(sc,'scheu')&&stressFood(c))o.push(py?['🙈 ×'+mxs(pctF(STRESS)),1]:['🙈 Zoo ×0,95 N',-1])}
      if(has_(sc,'show')&&isFood(c)&&trubelC(c))o.push(['🎭 ×'+mxs(showF(1)),1]);if(isFood(sc)&&trubelC(sc)&&has_(c,'show'))o.push([tx('anzeige.show')+mxs(showF(1)),1]); // 0.99a: nur Trubel
      if(has_(sc,'scheu')&&isFood(c)&&ruhigC(c))o.push(['🤫 ×'+mxs(merkF(1,MERK.ruhe)),1]);if(isFood(sc)&&ruhigC(sc)&&has_(c,'scheu'))o.push([tx('anzeige.ruhe')+mxs(merkF(1,MERK.ruhe)),1]);if(has_(sc,'beute')&&c.cat==='schutz')o.push(['🌿 ×'+mxs(merkF(1,MERK.versteck)),1]);if(sc.cat==='schutz'&&has_(c,'beute'))o.push([tx('anzeige.versteck')+mxs(merkF(1,MERK.versteck)),1]);}
      if(sc.key==='tierarzt'&&c.cat==='gehege'&&(has_(c,'beute')||has_(c,'scheu')))o.push([tx('anzeige.kein_stress'),1]);if((has_(sc,'beute')||has_(sc,'scheu'))&&c.key==='tierarzt')o.push([tx('anzeige.kein_stress_2'),1]);
      if(sc.cat==='verst'){const t=verstHit(sc.key,c);if(t)o.push([t,1])}if(c.cat==='verst'){const t=verstHit(b.key,sc);if(t)o.push([sc.icon+' '+t,1])}
      {const r=bon(sc,[b],fake),da=(r.a||0)-(b0.a||0),ds=(r.s||0)-(b0.s||0);if(da||ds)o.push([sc.icon+' '+vTxt(da,ds),da+ds>0?1:-1])}
      {const nb=nbrs(b,idx),x0=bon(c,nb,b),x1=bon(c,[...nb,fake],b),da=(x1.a||0)-(x0.a||0),ds=(x1.s||0)-(x0.s||0);if(da||ds)o.push([vTxt(da,ds),da+ds>0?1:-1])}
      return o};
    // ein Mini-Schild je Gebäude: Zahlen zusammengefasst, Sonderregeln als Symbol
    const mini=L=>{let a=0,n=0;const sym=[];for(const[l]of L){if(/schon gestresst/.test(l)){sym.push(tx('anzeige.schon_gestresst'));continue}const m=l.match(/^(?:\S+ )?([+−-]\d+ B)?\s*([+−-]\d+ N)?$/);if(m&&(m[1]||m[2])){if(m[1])a+=+m[1].replace('−','-').replace(' B','');if(m[2])n+=+m[2].replace('−','-').replace(' N','');continue}
        const p=(l.match(/[+−-]\d+ ?% ?[BN]?/)||[''])[0].replace(/ /g,''),ic=/kein Trubel|ohne|stärkstes|% [BN]/.test(l)?'🔆':/Show|🎭/.test(l)?'🎭':/Scheu|🙈/.test(l)?'🙈':/Beute|🦁/.test(l)?'🦷':/Stress/.test(l)?'🩺':'';const xm=(l.match(/×\d+(?:,\d+)?/)||[''])[0];sym.push((ic?`<tspan class="ts">${ic}</tspan>`:'')+(ic==='🩺'?'':p||xm||(/ohne/.test(l)?'❄️':/kein Trubel/.test(l)?'🙈':'')))}
      const num=(a?(a>0?'+':'−')+Math.abs(a)+'B':'')+(n?(n>0?'+':'−')+Math.abs(n)+'N':'');return[num,...[...new Set(sym)]].filter(Boolean).join(' ')};
    for(const b of state.buildings){if(b.id===state.moving)continue;const L=labs(CARDS[b.key],b);if(!L.length)continue;const pos=L.some(x=>x[1]>0),neg=L.some(x=>x[1]<0),cls=pos&&neg?'mix':pos?'pos':neg?'neg':'nul';trm[b.id]=cls;const[cx,cy]=centroid(b.cells);
      const l=mini(L),pl=l.replace(/<[^>]+>/g,''),em=(pl.match(/\p{Extended_Pictographic}/gu)||[]).length,w=(pl.length-em)*2.5+em*4.2+3,y=cy+(b.cells.length>1?5:4.2);marks+=`<g class="trl ${cls}"><rect x="${(cx-w/2).toFixed(2)}" y="${(y-3.1).toFixed(2)}" width="${w.toFixed(2)}" height="6.2" rx="3.1"/><text x="${cx.toFixed(2)}" y="${y.toFixed(2)}">${l}</text></g>`}}
  let blds='',deko='';const LIVE=liveOn();for(const b of state.buildings){const c=K(b),[cx,cy]=centroid(b.cells),[fx,fy]=px(...b.cells[0]),d=dupOf(b,state.buildings),lv=LIVE&&c.cat==='gehege'&&b.id!==state.moving;if(lv)deko+=livDeko(b,c);const lh=lv?livH(b.id+'/'+baseK(b.key)):0;
    blds+=`<g class="bld ${clsOf(c)} ${state.info===b.id?'sel':''} ${hl[b.id]||''} ${trm[b.id]?'trm '+trm[b.id]:''} ${state.moving===b.id?'moving':''}" data-bid="${b.id}" role="button" aria-label="${c.name}">${shapeSvg(b.cells)}${!META.oldBoard&&c.cat==='gehege'&&c.hab&&c.hab!=='arktis'?`<circle class="icbg" cx="${cx}" cy="${cy}" r="${b.cells.length>1?7.2:5.4}"/>`:''}${lv?`<g class="liv lv${1+lh%3}" style="${livD(7,lh)}">`:''}${icSvg(c,cx,cy,b.cells.length>1)}${lv?'</g>':''}</g>`;
    if(c.tags.includes('bedroht')&&!TUTNOW&&!kampAus('rote_liste'))marks+=`<circle class="rlmark" cx="${fx-5.5}" cy="${fy-4}" r="1.9"/>`;
    if(d)marks+=`<text class="dupm" x="${cx}" y="${cy+(b.cells.length>1?8.5:6.8)}">${d+1}×</text>`;
    if((b.lvl||1)>1)marks+=`<text class="lvlm" x="${cx}" y="${cy-(b.cells.length>1?8.8:6.6)}">${'★'.repeat(b.lvl-1)}</text>`;if(b.ate)marks+=`<text class="lvlm" x="${cx+6}" y="${cy+6}">🍖${b.ate>1?'×'+b.ate:''}</text>`}
  let ghost='';if(selKey()&&state.preview&&state.phase==='play'){const c=CARDS[selKey()],cells=ghostCells().filter(([q,r])=>ONBOARD.has(hk(q,r)));
    if(cells.length){const[cx,cy]=centroid(cells);ghost=`<g class="ghost ${clsOf(c)} ${h&&h.up?'up':''} ${h&&h.ok?'':'bad'}" data-ghost="1">${shapeSvg(cells)}${icSvg(c,cx,cy,cells.length>1)}</g>`}}
  const svg=$b();svg.setAttribute('viewBox',viewNow().join(' '));renderMini();
  svg.innerHTML=`<defs><pattern id="hatch" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3.2"/></pattern></defs>${bshd}<g class="bgrp">${base}</g><g>${cellsSvg}</g><g>${state.buildings.filter(b=>b.id!==state.moving).map(b=>b.cells.map(([q,r])=>{const[x,y]=px(q,r);return`<polygon class="bsh" points="${hexPts(x,y+1.1,SZ*.93)}"/>`}).join('')).join('')}</g><g>${blds}</g><g class="dekol">${deko}</g><g>${marks}</g><g>${ghost}</g><g>${state.zl?bandMarks(idx)+ensMarks(idx):''}</g><g id="fxl">${links}</g>`;
  $('fxh').innerHTML=badges;

  {const edSeen={};$('hand').innerHTML=state.hand.map((k,i)=>{const ed=CARDS[k].ed||'';const zd=state.zl&&!pvHide()&&!(INSP[state.zl.insp]||{}).pos&&zlDead({key:baseK(k),cells:SHAPES[CARDS[k].shape].cells},state.buildings,false);const c=CARDS[k],poor=!affordable(k),d=cnt(state.buildings,b=>sameArt(b.key,k));const rg=rgOf(c.rar);return`<button class="card ${state.selected===i?'sel':''} ${poor?'poor':''} ${c.ms?'ms':''} ${c.cat==='verst'?'vst':''} ${rg} ${drag&&drag.active&&drag.i===i?'dragging':''}" data-i="${i}" ${ed?`data-edl="${EDS[ed].icon}" data-ed="${ed}"`:''} ${zd?`data-dead="${zd==='prof'?'🚫':zd==='good'?'🥇':'❄️'}"`:''} ${state.phase!=='play'?'disabled':''} aria-label="${c.name}, kostet ${costOf(k)} Baupunkte" style="--mkc:color-mix(in srgb,${colOf(c)} 45%,#fff)${ed?';'+holoD(i):''}">${glzHtml(rg,i)}
    <span class="band" style="background:${colOf(c)}"></span><span class="cost">${costDots(k)}</span>${c.tags.includes('bedroht')&&!TUTNOW&&!kampAus('rote_liste')?`<span class="rl" title="${tx('anzeige.bedrohte_art_rote_liste')}"></span>`:''}${d?`<span class="dupc" title="Schon ${d}× gebaut">${d}×</span>`:''}${costOf(k)>state.bpMax?`<span class="lockc" title="${tx('anzeige.kostet_mehr_baupunkte_als_du')}">🔒</span>`:''}${perkN(k)?`<span class="medal" title="${tx('anzeige.dauerhaft_verbessert')}">🏅${perkN(k)}</span>`:''}
    ${miniShape(k,state.selected===i?state.rot:0)}<span class="mk-ic">${icB(c)}${traitsOf(c).slice(0,2).map((t,j)=>`<span class="mk-tr t${j}" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}${scopeOf(c,true)?`<span class="mk-zo" title="${tx('anzeige.wirkt_im_ganzen_zoo')}">🌐</span>`:''}${habIcs(c)?`<span class="mk-hb" title="Bonus mit Lebensraum ${bldHabs(c).map(h=>HAB[h].label).join(' / ')}">${habIcs(c)}</span>`:''}${catDotHtml(c,'mk-cd'+(habIcs(c)?' lo':''))}${fdOf(k).length?`<span class="mk-fd" title="Futter: ${fdOf(k).map(f=>FOOD[f].name).join(', ')}">${fdOf(k).map(f=>FOOD[f].icon).join('')}</span>`:''}</span>
    <span class="nm">${c.name}</span>${c.cat==='verst'?`<span class="mk-v vv"><b>${vstVal(c)}</b></span>`:`<span class="mk-v"><b class="a ${c.a?'':'z'}">${c.a}</b><b class="s ${c.s?'':'z'}">${c.s}</b></span>`}<span class="tx">${fxHtml(c)}</span></button>`}).join('')+(TUTNOW&&state.hand.length?'<span class="hph" aria-hidden="true"></span>'.repeat(Math.max(0,HAND-state.hand.length)):'')
    ||`<span style="color:var(--muted);font-size:13px;padding:10px">${tx('anzeige.keine_karten_mehr_auf_der')}</span>`;}
  $('bp').innerHTML=`<span>BP</span> ${Array.from({length:Math.max(state.bpMax,state.bp)},(_,i)=>`<i class="${i<state.bp?'on':''} ${i>=state.bpMax?'x':''}"></i>`).join('')}`;
  $('btnDeck').innerHTML=`🂠 ${state.deck.length} · <span class="wd">${tx('anzeige.ablage')}</span><span class="nw">${tx('anzeige.abl')}</span> ${state.discard.length}`;
  {const rb=$('btnRedraw'),fr=rdFree();rb.textContent=fr?'🔄 gratis':'🔄 −1';rb.classList.toggle('free',fr);rb.disabled=!(state.phase==='play'&&(state.bp>=1||fr)&&state.hand.length+state.deck.length+state.discard.length>0);rb.classList.toggle('arm',state.infoProg==='redraw')}
  {const fr=MAXPROGS-state.progs.length;$('progs').innerHTML=(state.progs.length||state.ads.length||state.bpSeason?`<span class="prog lbl" title="${tx('anzeige.foerderung_foerderprogramme')}">📣</span>`:'')+state.progs.map(id=>`<button class="prog" data-prog="${id}" title="${PROGS[id].name}: ${PROGS[id].text} (dauerhaft)">${PROGS[id].icon} ${progShort(PROGS[id])}</button>`).join('')
    +state.ads.map(id=>`<button class="prog ad" data-ad="${id}" title="${ADS[id].name}: ${ADS[id].text} (diese Jahreszeit)">${ADS[id].icon} ${progShort(ADS[id])} ⏳</button>`).join('')
    +(state.bpSeason?`<button class="prog ad" data-ad="bautrupp" title="${tx('anzeige.saison_bautrupp_1_baupunkt')}">🧱 +1 BP ⏳</button>`:'')
    +(state.progs.length&&fr>0?`<span class="prog empty" title="${tx('anzeige.freie_plaetze_fuer')}">＋ ${fr} frei</span>`:'');$('progs').classList.toggle('none',!state.progs.length&&!state.ads.length&&!state.bpSeason)}

  setInfo(infoHtml(h,cur));
  const canBuildMore=state.hand.some(affordable);
  {const mvb=state.phase==='play'&&state.moving==null&&state.selected==null&&state.info!=null&&!!byId[state.info],bb=$('btnBuild');
   bb.disabled=mvb?state.bp<moveCost():!(state.phase==='play'&&h&&h.ok)||!!(h&&h.noTal)||(typeof tutPvLock==='function'&&tutPvLock());{const t=mvb?tx('anzeige.umziehen'):state.moving!=null?tx('anzeige.setzen'):h&&h.up?tx('anzeige.ausbauen'):tx('anzeige.bauen');bb.textContent=mvb?'🚚':state.moving!=null?'✔':h&&h.up?'⬆':'🔨';bb.title=t;bb.setAttribute('aria-label',t)}
   document.querySelector('.actions').classList.toggle('mvb',mvb);{const dbn=$('btnDem'),b0=mvb&&byId[state.info],ok=!!b0&&!CARDS[b0.key].ms&&!TUTNOW&&state.mode==='camp';dbn.style.display=ok?'grid':'none';if(ok){dbn.disabled=state.bp<1;const arm=state.demArm===b0.id;dbn.textContent=arm?'💥?':'💥';dbn.classList.toggle('arm',arm);dbn.title=arm?tx('anzeige.nochmal_tippen_wirklich'):tx('anzeige.abreissen_1_bp_karte_weg_fuer')}}}
  const rv=state.phase==='review',seEnd=rv&&((!seOf(state.season).frei&&state.seasonScore>=seOf(state.season).target)||state.day===DAYS-1);  /* 0.9915a: Jahreszeit ohne Ziel → 🏁 nur am letzten Tag */
  $('btnEnd').disabled=!(state.phase==='play'||rv);
  document.querySelector('.actions').classList.toggle('review',rv);
  {const t=rv?(seEnd?tx('anzeige.saison_ergebnis_ansehen'):tx('anzeige.naechsten_tag_starten')):tx('anzeige.tag_beenden');$('btnEnd').textContent=rv?(seEnd?'🏁':'▶'):'💤';$('btnEnd').title=t;$('btnEnd').setAttribute('aria-label',t);$('btnEnd').classList.toggle('go',rv)}
  $('btnEnd').className='btn '+(rv?'main':(state.phase==='play'&&!canBuildMore?'go':'sub'));
  $('btnRot').disabled=!(state.phase==='play'&&selKey()&&costOf(selKey())>1&&!upTarget());
  $('btnUndo').disabled=!(state.phase==='play'&&(state.moving!=null||(state.undo&&state.undo.length)));
  try{landRender(rv)}catch(e){console.warn(e)}  /* 0.9916a: Querformat E */
  try{portTasks()}catch(e){console.warn(e)}  /* 0.9918a: Hochformat 🎯 */
  $('skiphint').textContent='';
  renderLog();try{kampRenderCheck()}catch(e){}renderModal();saveSoon();fitUnderInfo();renderCoach();tutCardRender();try{tutDimRender()}catch(e){}tutCheck();hintCheck(cur);
  // 0.75a: Auflage zu Beginn des Zoos groß einblenden (vor dem Besucherwunsch, nicht im Tutorial: dort gibt es keine Auflage)
  if(state.wrDest&&wrOn()){bigPop('rulePop',state.ruleIntro&&state.phase==='play'&&!modal&&!screen?wrWelcomeHtml().replace(/(<button[^>]*data-bpok[^>]*>)/,lageIntroHtml()+'$1'):'',()=>{state.ruleIntro=0;render()})} // 0.85a: Willkommen statt Auflage
  else{const R=state.rule&&RULES[state.rule.id];bigPop('rulePop',state.ruleIntro&&R&&state.phase==='play'&&!modal&&!screen&&!kampBusy()?`<div class="wpi">${R.icon}</div><h3>${tx('anzeige.auflage_2',{name:R.name})}</h3><p style="margin:0">${aufKatHtml(state.rule.id)}</p><p class="wpr">${R.text(state.rule)}</p>${lageIntroHtml()}${kampAufJ()}<p class="wph">${tx('anzeige.sie_gilt_fuer_den_ganzen_zoo')}</p><button class="btn main" data-bpok>${tx('anzeige.los_geht_s')}</button>`:'',()=>{state.ruleIntro=0;render()})}
  {const h=state.umbConf?umbConfHtml():'';bigPop('umbConfPop',h,umbConfOk);const el=document.getElementById('umbConfPop');if(el&&!el._cx){el._cx=1;el.querySelector('[data-umbcx]').onclick=()=>{Sfx.select();state.umbConf=null;el.remove();render()}}} // 0.89a
  {const A=state.wrAusPop;bigPop('wrAusPop',A&&CARDS[A.key]&&state.phase==='play'&&!modal&&!screen&&!state.ruleIntro?wrAusHtml(A):'',()=>{state.wrAusPop=null;render()})} // 0.85a: Auswilderung
  // 0.75a: Überraschungsfutter groß einblenden (Karte schon mit der neuen Prägung)
  {const e=(state.ensNew||[])[0];bigPop('ensPop',e&&ENS[e]&&!screen&&!modal&&state.phase==='play'?ensPopHtml(e):'',()=>{state.ensNew.shift();render()})} // 0.90a
  {const u=(state.fsRev||[])[0];bigPop('fsRevPop',u&&!screen&&!state.surprise&&!document.getElementById('surPop')?fsRevHtml(u):'',()=>{state.fsRev.shift();render()})}
  {const U=state.surprise;bigPop('surPop',U&&CARDS[U.key]&&PRAEG[U.pg]&&!screen?`<div class="wpi">🎁</div><h3>${tx('anzeige.ueberraschung')}</h3><div class="bpcard">${offerCard(U.key,0).replace(/ data-pick="0"/,' tabindex="-1"')}</div><p class="wpw">${PRAEG[U.pg].icon} ${PRAEG[U.pg].name}</p><p class="wpr">${PRAEG[U.pg].text}</p><button class="btn main" data-bpok>${tx('anzeige.weiter')}</button>`:'',()=>{state.surprise=null;render()})}
  // 0.89: Besucherwunsch zu Beginn der Jahreszeit einmal groß einblenden
  {let wp=$('wishPop');const W=state.wish,show=state.wishIntro&&!state.ruleIntro&&W&&WISH[W.id]&&state.phase==='play'&&!modal&&!screen;
   if(!show){if(wp)wp.remove()}else if(!wp){const D=WISH[W.id];wp=document.createElement('div');wp.id='wishPop';wp.className='wishpop';
    wp.innerHTML=`<div class="wpc"><div class="wpi">🌟</div><h3>${tx('anzeige.besucherwunsch_im',{name:seOf(state.season).name})}</h3><p class="wpw">${D.ic(W)} ${D.t(W)}</p><p class="wpr">${tx('anzeige.belohnung',{wRwTxt:wRwTxt(wRw(W))})}</p><p class="wph">${tx('anzeige.oben_am_zoo_knopf_siehst_du',{w:D.end?tx('anzeige.wird_am_ende_der_jahreszeit'):tx('anzeige.wird_am_ende_jedes_tages')})}</p><button class="btn main" id="wpOk">${tx('anzeige.los_geht_s')}</button></div>`;
    document.body.appendChild(wp);$('wpOk').onclick=()=>{state.wishIntro=0;W.seen=1;Sfx.select();wp.remove();render();setTimeout(popNext,350);const z=document.querySelector('.evb.zoob');if(z){z.classList.remove('pulse');void z.offsetWidth;z.classList.add('pulse')}}}}
  if(state.wishFx&&state.phase==='play'&&!modal){state.wishFx=0;const W=state.wish;if(W&&WISH[W.id]){mbanner(`${tx('anzeige.wunsch_erfuellt')}<span>${WISH[W.id].ic(W)} ${WISH[W.id].t(W)} · ${W.got||''}</span>`,'wban');}}
}
// Aufzählung der Karteneffekte
// Kurztext für die Sponsoren-Zeile: "×1,2 B", "+20 % Savanne", "+40 % Gastro"
const PSHORT=[[/Savannen-Gehege/,tx('anzeige.savanne')],[/Wasser-Gehege/,tx('anzeige.wasser')],[/Dschungel-Gehege/,tx('anzeige.dschungel')],[/Wüsten-Gehege/,tx('anzeige.wueste')],[/Arktis-Gehege/,tx('anzeige.arktis')],[/Gebirgs-Gehege/,tx('anzeige.gebirge')],[/bedrohte/,'bedrohte'],[/Gastro-Gebäude/,tx('anzeige.gastro')],[/Attraktion/,tx('anzeige.attraktionen')],[/Naturschutz-Gebäude/,tx('anzeige.naturschutz')],[/große/,tx('anzeige.grosse_gehege')],[/1-Feld/,tx('anzeige.1_feld_gehege')],[/Naturfläche/,tx('anzeige.naturflaeche')]];
function progShort(P){try{const l=(P.fx||[])[0]||'',v=l.split('|')[0],t=l.split('|')[1]||'';if(/^×/.test(v))return v.replace(` ${tx('anzeige.fuer_den_ganzen_zoo')}`,'');const m=PSHORT.find(([r])=>r.test(t));return(v.match(/^[+−-]\d+ %/)||[v])[0]+(m?' '+m[1]:'')}catch(e){return P.name}}
function fxLine(l){const i=l.indexOf('|');if(i<0)return`<li>${l}</li>`; /* 0.94a: Zeile ohne „|“ einfach zeigen (Tribüne, Regenkuppel …) */const v=l.slice(0,i),t=l.slice(i+1),neg=/^[−-]/.test(v),word=/^[A-Za-zÄÖÜäöü]/.test(v);
  const cls=word?'w':neg?'neg':(v.includes('B')&&v.includes('N'))?'bn':v.includes('N')?'n':'b';return`<li><b class="${cls}">${v}</b> ${t}</li>`}
// Zahlen in Eigenschafts-Texten an das Profil anpassen (Ruhezoo: Stress doppelt, Manege: Show doppelt)
function fxDyn(t){return t}
function fxHtml(c,full){const L=(c.fx||[]).filter(l=>!(MERKAUS&&(TAGL().has(l)||/Beutetier|Raubtier|Showtier|^🦷|^🐇|^🙈|^🎭|^🤫|^🎉/.test(l)))).map(fxDyn);
  if(full&&c.hab){L.push(tx('anzeige.1_b_je_nachbar_gehege_mit',{label:HAB[c.hab].label}),tx('anzeige.1_n_je_feld_auf_naturflaeche',{label:HAB[c.hab].label}));if(CTX.winter&&cold(c.hab))L.push(tx('anzeige.1_b_im_winter_kaelte'));if(CTX.season===1&&hot(c.hab))L.push(tx('anzeige.1_b_im_sommer_hitze'))}
  const sty=c.story?`<p class="story">${c.story}</p>`:''; // 0.90a: Promi-Story kursiv unter der Wirkung
  if(!L.length)return`<ul class="fx"><li class="dim">${tx('anzeige.keine_spezialwirkung')}</li></ul>`+sty;return`<ul class="fx">${L.map(fxLine).join('')}</ul>`+sty}
const vstVal=c=>{const l=(c.fx||[])[0]||'';return l.slice(0,l.indexOf('|'))}; // 0.90a: großer Wert auf Verstärker-Karten
function bTxt(da,ds){const p=[];if(da)p.push(`<span class="${da>0?'a':'n'}">${da>0?'+':'−'}${Math.abs(da)} B</span>`);if(ds)p.push(`<span class="${ds>0?'s':'n'}">${ds>0?'+':'−'}${Math.abs(ds)} N</span>`);return p.join(' ')}
// Wirkungsart: auf Nachbarn oder auf den ganzen Zoo
function scopeOf(c,short){const t=(c.fx||[]).join(' '),z=/ganzen Zoo|im Zoo\b|im Zoo |je Gehege im ganzen|im ganzen Zoo/.test(t)||!!c.mult;return z?`<span class="scope zo" title="${tx('anzeige.wirkt_im_ganzen_zoo')}">${short?'🌐':tx('anzeige.wirkt_im_ganzen_zoo_2')}</span>`:''}
function tagHtml(c){const t=c.hab?`${habBadge(c.hab)} ${HAB[c.hab].label}-Gehege`:CAT[c.cat].label;return`<span class="tag" style="background:${colOf(c)}">${t} · ${SHAPES[c.shape].label}</span>${traitsOf(c).map(t=>`<span class="tag" style="background:#e9e2cf">${TRAITIC[t]} ${TRAITNAME[t]}</span>`).join('')}${c.tags.includes('bedroht')&&!TUTNOW&&!kampAus('rote_liste')?`<span class="tag" style="background:var(--bad);color:#fff">${tx('anzeige.rote_liste')}</span>`:''}${c.tags.includes('einmalig')?`<span class="tag" style="background:var(--gold)">${tx('anzeige.einmalig')}</span>`:''}`}
const vTxt=(a,s)=>[a?`${a>0?'+':'−'}${Math.abs(a)} B`:'',s?`${s>0?'+':'−'}${Math.abs(s)} N`:''].filter(Boolean).join(' ');
const LOWH=()=>{try{return window.innerHeight<760}catch(e){return false}};let DET=false;try{DET=localStorage.getItem('zoodeck-det')==='1'}catch(e){}
const TAGL=()=>new Set(Object.values((TXT.de||{}).tagfx||{})),fxOwn=c=>{const T=TAGL();return derive(c,{fx:(c.fx||[]).filter(l=>!T.has(l))})},fxTags=c=>{const T=TAGL();return{fx:(c.fx||[]).filter(l=>T.has(l))}};
const detX=inner=>innerWidth>=900?inner:detH(inner);
function setInfo(x){const el=$('info');el.innerHTML=x;const p=x.startsWith('<!--paper-->');el.classList.toggle('paper',p);if(p){const bi=state.selected==null?(movingB()||(state.info!=null?state.buildings.find(b=>b.id===state.info):null)):null,c=state.selected!=null&&state.hand[state.selected]?CARDS[state.hand[state.selected]]:bi?K(bi):null;if(c)el.style.setProperty('--mkc',`color-mix(in srgb,${colOf(c)} 55%,#fff)`)}}
const detH=inner=>`<button class="detb" data-det="1">${tx('anzeige.details',{w:DET?'▴':'▾'})}</button>${DET?inner:''}`;
// 0.87: in der kompakten Vorschau-Leiste klappt das Tiersymbol die Rechnung auf (kein Knopf)
const detP=inner=>DET?`<div class="detin">${inner}</div>`:'';
// vollständige Rechnung der Bauvorschau: Karte, Nachbarn, Multiplikatoren, Zoo
// Multiplikatoren vorher/nachher vergleichen (Schlüssel: Quelle + Symbol + Name ohne Zähler)
function multDiff(r0,r1){const k=m=>(m.id!=null?m.id:'')+'|'+(m.icon||'')+'|'+String(m.label).split(':')[0],x=v=>'×'+mxs(v),fv=m=>`${m.ma?x(m.ma)+' B':''}${m.ma&&m.ms?' ':''}${m.ms?x(m.ms)+' N':''}`,M0=new Map(r0.mults.map(m=>[k(m),m])),M1=new Map(r1.mults.map(m=>[k(m),m])),L=[],lost=[],added=[];
  for(const[q,m]of M1){const o=M0.get(q);if(!o){L.push(tx('anzeige.kommt_dazu',{label:m.label,fv:fv(m)}));added.push(m)}else L.push(fv(o)!==fv(m)?`${m.label} ${fv(o)} → ${fv(m)}`:`${m.label} ${fv(m)}`)}
  for(const[q,m]of M0)if(!M1.has(q)){L.push(tx('anzeige.faellt_weg',{label:m.label,fv:fv(m)}));lost.push(m)}return{L,lost,added,fv}}
function multWarn(h,cur){if(!h||!h.r||!h.ok||!cur.steps.length)return'';const d=multDiff(cur,h.r);return d.lost.length?`<p class="resbad">${tx('anzeige.faellt_weg_2',{join:d.lost.map(m=>`${m.icon||''} ${m.label} ${d.fv(m)}`).join(', ')})}</p>`:''}
// Warum ändert sich ein anderes Gehege/Gebäude? Vergleicht die Einzelposten vorher/nachher und nennt den größten Unterschied
const whyLab=l=>String(l).replace(/ \+\d+ %$/,'').replace(/ \(\d+ andere Arte?n?( daneben)?\)$/,'').replace(/:.*$/,'').trim();
function chgWhy(b0,bs0,b1,bs1){const P=(b,bs)=>{const p=[];evalB(b,bs,mkIndex(bs),p);const m=new Map();for(const x of p){const k=whyLab(x.label),o=m.get(k)||{a:0,s:0};o.a+=x.a;o.s+=x.s;m.set(k,o)}return m};
  const m0=P(b0,bs0),m1=P(b1,bs1),d=[];for(const k of new Set([...m0.keys(),...m1.keys()])){const o=m0.get(k)||{a:0,s:0},n=m1.get(k)||{a:0,s:0},da=n.a-o.a,ds=n.s-o.s;if(da||ds)d.push([k,Math.abs(da)+Math.abs(ds)])}
  d.sort((x,y)=>y[1]-x[1]);return d.slice(0,2).map(x=>x[0]).join(', ')}
function calcData(h,cur){if(!h||!h.r||!h.ok)return null;const id=h.up?h.up.id:h.move?h.move.id:-1,z={a:0,s:0},o0=cur.steps.find(x=>x.id===id)||z,o1=h.r.steps.find(x=>x.id===id)||z,adjD={a:(o1.adjA||0)-(o0.adjA||0),s:(o1.adjS||0)-(o0.adjS||0)},own={a:o1.a-o0.a-adjD.a,s:o1.s-o0.s-adjD.s};let upL='';if(h.up){own.a+=adjD.a;own.s+=adjD.s;upL=o1.adjL||'';adjD.a=0;adjD.s=0}
  const byId=Object.fromEntries(state.buildings.map(b=>[b.id,b])),nbs=[],all1=h.up||h.move?state.buildings.map(x=>x.id===(h.up||h.move).id?h.b:x):[...state.buildings,h.b],why1=b0=>{try{const b1=all1.find(x=>x.id===b0.id)||b0;return chgWhy(b0,state.buildings,b1,all1)}catch(e){return''}};let na=0,ns=0,adj=0,far=0;const near=new Set();for(const[q,r]of h.cells||[])for(const[dq,dr]of DIRS)near.add(hk(q+dq,r+dr));
  for(const st of h.r.steps){if(st.id===id)continue;const q=cur.steps.find(x=>x.id===st.id);if(!q||!byId[st.id])continue;const da=st.a-q.a,ds=st.s-q.s;if(da||ds){na+=da;ns+=ds;{const w=why1(byId[st.id])||((st.adjA||0)!==(q.adjA||0)||(st.adjS||0)!==(q.adjS||0)?((byId[st.id].lvl||1)>1?tx('anzeige.ausbau_anteil'):tx('anzeige.mehrfach_anteil')):'');nbs.push(`${CARDS[byId[st.id].key].name} ${vTxt(da,ds)}${w?` <i class="cwhy">(${w})</i>`:''}`)}if(byId[st.id].cells.some(([q,r])=>near.has(hk(q,r))))adj++;else far++}}
  let why='';if(h.b&&!h.up&&!h.move&&CARDS[h.b.key].cat==='gehege'&&(CTX.spec||[]).includes('sammler')){const hs=bs=>new Set(bs.filter(n=>isCat(n,'gehege')).map(n=>K(n).hab)).size;if(hs(state.buildings)<4&&hs([...state.buildings,h.b])>=4)why=`${tx('anzeige.sammlerin_jetzt_hat_dein_zoo')} `}
  const raw=r=>({a:r.steps.reduce((t,x)=>t+x.a,0),s:r.steps.reduce((t,x)=>t+x.s,0)}),r0=raw(cur),r1=raw(h.r),f=r=>({a:r.mults.reduce((t,m)=>t*(m.ma||1),1),s:r.mults.reduce((t,m)=>t*(m.ms||1),1)}),f0=f(cur),f1=f(h.r),x=v=>'×'+mxs(v),v=(a,b)=>vTxt(a,b)||'±0';
  const ml=multDiff(cur,h.r).L,chg=cur.steps.length>0&&(Math.abs(f0.a-f1.a)>.005||Math.abs(f0.s-f1.s)>.005),hasM=Math.abs(f1.a-1)>.005||Math.abs(f1.s-1)>.005||chg;
  return{own,upL,nbs,why,na,ns,far,adj,adjD,o1,f0,f1,ml,chg,hasM,x,v}}
function calcHtml(h,cur){const D=calcData(h,cur);if(!D)return'';const{own,upL,nbs,why,na,ns,far,adj,adjD,o1,f0,f1,ml,chg,hasM,x,v}=D;
  const row=(l,val,sub,cls)=>`<tr class="${cls||''}"><td>${l}${sub?`<small>${sub}</small>`:''}</td><td>${val}</td></tr>`;
  let t=row(h.up?tx('anzeige.ausbau'):h.move?tx('anzeige.umzug'):(h.b?ownLbl(CARDS[h.b.key]):tx('anzeige.diese_karte')),v(own.a,own.s),upL);
  if(nbs.length)t+=row(far?(adj?tx('anzeige.nachbarn_und_andere'):tx('anzeige.andere_gehege_gebaeude')):tx('anzeige.nachbarn'),v(na,ns),why+nbs.join(' · '));
  if(adjD.a||adjD.s)t+=row(h.up?tx('anzeige.ausbau_anteil'):tx('anzeige.mehrfach_gebaut'),v(adjD.a,adjD.s),o1.adjL||'');
  if(nbs.length||adjD.a||adjD.s)t+=row(tx('anzeige.zwischensumme'),v(own.a+na+adjD.a,own.s+ns+adjD.s),'','sub');
  if(hasM)t+=row(tx('anzeige.multiplikatoren'),chg?`${x(f0.a)} → ${x(f1.a)} B · ${x(f0.s)} → ${x(f1.s)} N`:`${x(f1.a)} B · ${x(f1.s)} N`,ml.join(' · ')+(chg?` ${tx('anzeige.der_bau_aendert_einen',{w:f1.a*f1.s>=f0.a*f0.s?tx('anzeige.waechst'):'schrumpft'})}`:''));
  t+=row(tx('anzeige.zoo_2'),v(h.r.A-cur.A,h.r.S-cur.S),'','sum');
  return`<table class="calc">${t}</table>`}
// 0.87a: Detail-Fenster „🏞️ Wirkung auf den Zoo“ (Entwurf docs/stil/details-zoo-entwurf.html): gleiche Aufteilung wie im Info-Feld, Zeilen addieren sich genau zum Zoo-Wert
function zooFxHtml(h,cur){const D=calcData(h,cur);if(!D)return'';const{own,upL,nbs,why,na,ns,adjD,o1,f0,f1,ml,chg,x,far,adj}=D,dA=h.r.A-cur.A,dS=h.r.S-cur.S,sg=n=>n?(n>0?'+':'−')+Math.abs(n):'±0';
  const R=[],add=(ic,l,sub,a,s,cls,va,vs)=>R.push(`<tr class="${cls||''}"><td>${ic?ic+' ':''}${l}${sub?`<small>${sub}</small>`:''}</td><td>${va!=null?va:sg(a)}</td><td>${vs!=null?vs:sg(s)}</td></tr>`);
  add('',h.up?tx('anzeige.ausbau'):h.move?tx('anzeige.umzug'):(h.b?ownLbl(CARDS[h.b.key]):tx('anzeige.diese_karte')),upL||tx('anzeige.siehe_rechnung_oben'),own.a,own.s);
  if(nbs.length)add('🏘️',far?(adj?tx('anzeige.nachbarn_und_andere'):tx('anzeige.andere_gehege_gebaeude')):tx('anzeige.nachbarn'),why+nbs.join(' · '),na,ns);
  if(adjD.a||adjD.s)add('🔁',h.up?tx('anzeige.ausbau_anteil'):tx('anzeige.mehrfach_gebaut'),o1.adjL||'',adjD.a,adjD.s);
  const zA=own.a+na+adjD.a,zS=own.s+ns+adjD.s;
  if(nbs.length||adjD.a||adjD.s)add('','Zwischensumme','',zA,zS,'sub');
  const mA=Math.round(zA*f1.a),mS=Math.round(zS*f1.s),hasF=Math.abs(f1.a-1)>.005||Math.abs(f1.s-1)>.005;
  if(hasF)add('✖️','Zoo-Faktoren',ml.join(' · ')+` ${tx('anzeige.aus_b_n_werden',{sg:sg(zA),sg2:sg(zS),sg3:sg(mA),sg4:sg(mS)})}`,0,0,'fx',x(f1.a),x(f1.s));
  const rA=dA-(hasF?mA:zA),rS=dS-(hasF?mS:zS);
  if(rA||rS)add('➕','Sonstiges',chg?tx('anzeige.der_bau_aendert_einen_zoo',{x:x(f0.a),x2:x(f1.a),x3:x(f0.s),x4:x(f1.s)}):tx('anzeige.rundung'),rA,rS);
  add('','= Zoo','',dA,dS,'sum');
  return`<div class="dtsec">${tx('anzeige.wirkung_auf_den_zoo')}</div><table class="dtzt"><tr><th></th><th>B</th><th>N</th></tr>${R.join('')}</table>`}
function brkHtml(c,brk){return`<div class="brk"><span>${tx('anzeige.grundwert_b_n',{a:c.a,s:c.s})}</span>${brk.parts.map(p=>`<span class="${p.a+p.s<0?'m':'p'}">${p.label} ${vTxt(p.a,p.s)}</span>`).join('')}<span>= <b>${brk.a} B · ${brk.s} N</b></span></div>`}
const habLine=c=>c.hab?` ${tx('anzeige.lebensraum_1_b_je_nachbar_1_n',{label:HAB[c.hab].label,label2:HAB[c.hab].label,w:cold(c.hab)?` ${tx('anzeige.im_winter_1_b_kaelte')}`:'',w2:hot(c.hab)?` ${tx('anzeige.im_sommer_1_b_hitze')}`:''})}`:'';
// was eine Wirkung im jetzigen Zoo bringt
// 0.82a: ehrlicher Ertrag: Tagesertrag (B und N nach Zoo-Faktoren) mit und ohne diese Wirkung; gezählt werden alle Gebäude, auf die sie wirkt
function yieldCmp(fn,withF,withoutF){const bs=state.buildings,keep={spec:CTX.spec,progs:CTX.progs,ads:CTX.ads};let r1,r0;try{withF();r1=scoreZoo(bs);Object.assign(CTX,keep);withoutF();r0=scoreZoo(bs)}finally{Object.assign(CTX,keep)}
  const idx=mkIndex(bs);let n=0;for(const b of bs){try{if(fn(b,CARDS[b.key],nbrs(b,idx),bs))n++}catch(e){}}return{a:r1.A-r0.A,s:r1.S-r0.S,n}}
function yieldOf(fn,id,kind){const L=kind||'spec';if(!id)return{a:0,s:0,n:0};return yieldCmp(fn,()=>{CTX[L]=[...(CTX[L]||[]).filter(x=>x!==id),id]},()=>{CTX[L]=(CTX[L]||[]).filter(x=>x!==id)})}
const yieldTxt=y=>`<b>${vTxt(y.a,y.s)||'nichts'}</b>${y.n?` ${tx('anzeige.gehege_gebaeude',{n:y.n})}`:''}`;
function yieldHtml(P){if(P.per){const id=Object.keys(PROGS).find(k=>PROGS[k]===P),ad=!id&&Object.keys(ADS).find(k=>ADS[k]===P);return`<p class="hint">${tx('anzeige.aktuell_pro_tag',{yieldTxt:yieldTxt(yieldOf(P.per,id||ad,id?'progs':'ads'))})}</p>`}
  if(P.mult){const m=P.mult(state.buildings);return`<p class="hint">${tx('anzeige.aktuell',{w:m?'aktiv':tx('anzeige.noch_nicht_aktiv')})}</p>`}return''}
const billHtml=inc=>inc&&inc.entry!=null?`<div class="bill"><span>🎟️ Grundeinkommen ${sgn(inc.entry)}</span>${inc.spec?`<span class="${inc.spec<0?'neg':''}">👥 Spezialisten ${sgn(inc.spec)}</span>`:''}${inc.gas?`<span>🍿 Gastro ${sgn(inc.gas)}</span>`:''}${inc.ens?`<span>🍔 Ensembles ${sgn(inc.ens)}</span>`:''}${inc.lohn?`<span class="neg">${tx('anzeige.loehne',{sgn:sgn(-inc.lohn)})}</span>`:''}<span class="sum ${inc.total-(inc.lohn||0)<0?'neg':''}">${tx('anzeige.kasse',{sgn:sgn(inc.total-(inc.lohn||0))})}</span></div>`:`<div class="bill"><span class="sum">${tx('anzeige.kasse',{sgn:sgn((inc||{}).total||0)})}</span></div>`;
// großes Ergebnis beim Platzieren: eigener Wert, Wirkung auf den ganzen Zoo und auf die Kasse
// 0.53a: kompakter Kasten – Chips ✅ ❌ ⚠️ (ohne Buchstabe = B und N)
const chipEsc=t=>String(t).replace(/</g,'&lt;');
function chipIc(L){const m=String(L).match(/^(?:\p{Extended_Pictographic}|★)[\uFE0F\u200D\p{Extended_Pictographic}]*/u);return m?m[0]:''}
function chipV(p){const L=String(p.label),ex=L.match(/(?:^|[\s:])(B|N)\s?×|×\s?[\d.,]+\s?(B|N)\b|%\s?(B|N)\b|%\s(Besucher|Natur)/),u=ex?' '+String(ex[1]||ex[2]||ex[3]||ex[4])[0]:'',fm=L.match(/×\s?(\d+(?:[.,]\d+)?)/),pm=L.match(/([+−-]\s?\d+)\s?%/);return fm?'×'+fm[1].replace('.',',')+u:pm?pm[1].replace(/\s/g,'').replace('-','−')+' %'+u:vTxt(p.a,p.s)}
/* 0.9910a: Naturflächen-Zeile bekommt das Lebensraum-Symbol, damit sie als Schild erscheint */
const natIc=L=>{const m=String(L).match(/^(.+)-Naturfläche/);if(!m)return'';const h=Object.values(HAB).find(x=>x.label===m[1]);return h?h.icon:''};
function chipsOf(parts){const g=[],b=[],n=[];for(const p of parts||[]){const L=String(p.label),ic=chipIc(L)||natIc(L);if(/😣/.test(L)){b.push({h:`😣 ×${mxs(1-STRZ)} N`,w:1e9,t:L});continue}const w=Math.abs(p.a||0)+Math.abs(p.s||0);if(!w)continue;const o={h:(ic?ic+' ':'')+chipV(p),w,t:L};if((p.a||0)+(p.s||0)<0)b.push(o);else if(ic)g.push(o);else n.push(o)}const so=x=>x.sort((p,q)=>q.w-p.w);return{g:so(g),b:so(b),n}}
const mkDetB=()=>`<button class="detb mkdet" data-det="1">${tx('anzeige.details',{w:DET?'▴':'▾'})}</button>`;
/* 0.9916a: Art eines Bonus-Kärtchens (Farbe im Querformat) */
function chipKind(t){t=String(t||'');if(/Krone|Gold|★/.test(t))return'k-gold';if(/Naturfläche|Naturfeld/.test(t))return'k-nat';if(/Herde|Fluss|Lebensraum|Reinheit|Vielfalt|Gruppe|Rudel|Revier|Schwarm/.test(t))return'k-hab';try{for(const id in SPEC)if(SPEC[id]&&SPEC[id].name&&t.includes(SPEC[id].name))return'k-spec'}catch(e){}return'k-nb'}
function chipRow(cs,warn,noDet){let h='';if(cs.g.length)h+='<span class="mklab">✅</span>'+cs.g.map(o=>`<span class="mkc g ${chipKind(o.t)}" title="${chipEsc(o.t||'')}">${o.h}</span>`).join('');if(cs.b.length)h+='<span class="mklab">❌</span>'+cs.b.map(o=>`<span class="mkc b" title="${chipEsc(o.t||'')}">${o.h}</span>`).join('');if(warn&&warn.length)h+='<span class="mklab">⚠️</span>'+warn.map(x=>`<span class="mkc w">${x}</span>`).join('');return`<div class="mkchips">${h}${noDet?'':mkDetB()}</div>`}
function detChips(c,bk){return`<div class="mkchips"><span class="mkc n">${tx('anzeige.grund_b_n',{a:c.a,s:c.s})}</span>${(bk.parts||[]).filter(p=>p.a||p.s||/😣/.test(p.label)).map(p=>{const L=String(p.label),neg=(p.a||0)+(p.s||0)<0||/😣/.test(L);return`<span class="mkc ${neg?'b':chipIc(L)?'g':'n'}">${chipEsc(L)}${p.a||p.s?' '+vTxt(p.a,p.s):''}</span>`}).join('')}<span class="mksum">= ${bk.a} B · ${bk.s} N</span></div>`}
const mkHead=(c,right,lvl)=>`<div class="mkh">${ic(c)} <span class="mkn">${c.name}</span>${lvl&&lvl>1?` <span class="tag" style="background:var(--gold)">${ROMAN[lvl]}</span>`:''}<span class="mktr">${traitsOf(c).map(t=>`<span title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}</span><small>${right}</small></div>`;
// 0.9904a: Name eines gebauten Gebäudes ohne Futter-Emoji (Futter zeigt das Kästchen); Futter-Kästchen: Icons + freie Plätze ◯
const bldName=(b,c)=>{let n=c.name;try{for(const f of fdOf(b.key)){const F=FOOD[f];if(F&&F.icon)n=n.split(' '+F.icon).join('').split(F.icon).join('')}}catch(e){}return n.trim()};
const fdBoxHtml=k=>{try{const c=CARDS[k];if(!c||c.cat!=='gehege'||c.ms||!foodOn())return'';const L=fdOf(k),m=fdMaxK(k);if(!m)return'';const fr=Math.max(0,m-L.length),nm=L.map(f=>FOOD[f]?FOOD[f].name:f);return`<span class="fdbox${fr?'':' full'}" title="Futter: ${nm.length?nm.join(', '):tx('anzeige.noch_keins')}${fr?` · ${fr} frei`:''}">${L.map(f=>FOOD[f]?FOOD[f].icon:'').join('')}${'<i>◯</i>'.repeat(fr)}</span>`}catch(e){return''}};
const mkWhere=c=>(c.hab?HAB[c.hab].icon+' '+HAB[c.hab].label:CAT[c.cat].label)+' · '+(SHAPES[c.shape]?SHAPES[c.shape].label:'');
/* 0.9916a: „Zoo heute vorher → nachher (+x)“ (Tagesertrag ohne/mit dem Bau; nur im Querformat sichtbar) */
const zHeute=(cur,r)=>{try{const a=Math.round(cur.total||0),b=Math.round(r.total||0);return`<p class="zheute">${tx('anzeige.zoo_heute',{fmt:fmt(a),fmt2:fmt(b),w:b-a>=0?'+':'−',fmt3:fmt(Math.abs(b-a))})}</p>`}catch(e){return''}};
/* 0.9917a: Geld-Warnung für eine Vorschau: Natur-Bau ohne Taler bzw. danach reichen die Löhne nicht */
function geldWarn(h){if(!h||!h.tl)return'';if(h.noTal)return'🪙 '+tx('geld.kein_taler');try{if(lohnOn()){const inc=dayIncome(0,0,state.money);if(state.money+inc.total>=inc.lohn&&state.money-h.tl+inc.total<inc.lohn)return'⚠️ '+tx('geld.loehne_reichen_nicht')}}catch(e){}return''}
function prevHtml(h,cur,c,k){if(deskOn())return cardDeskHtml(h,cur,c,k);const dA=h.r.A-cur.A,dS=h.r.S-cur.S,dK=dayIncome(h.r.A,h.r.S,state.money).base-dayIncome(cur.A,cur.S,state.money).base;
  const cs=chipsOf(h.brk.parts),warn=[],kk=m=>(m.id!=null?m.id:'')+'|'+(m.icon||'')+'|'+String(m.label).split(':')[0],icM=m=>{if(m.icon)return m.icon;const b=m.id!=null&&[...state.buildings,h.b].find(x=>x.id===m.id);return b?CARDS[b.key].icon:''},fvU=m=>m.ma&&m.ms?'':m.ma?' B':' N';
  if(cur.steps.length){const M0=new Map(cur.mults.map(m=>[kk(m),m])),M1=new Map(h.r.mults.map(m=>[kk(m),m]));
    for(const[q,m]of M1){const o=M0.get(q),v1=m.ma||m.ms||1;if(!o){(v1<1?cs.b:cs.g).unshift({h:`${icM(m)} ×${mxs(v1)}${fvU(m)}`,w:1e8,t:m.label});continue}const v0=o.ma||o.ms||1;if(v1<v0)warn.push(`${icM(m)} ×${mxs(v0)}→${mxs(v1)}${fvU(m)}`);else if(v1>v0)cs.g.unshift({h:`${icM(m)} ×${mxs(v0)}→${mxs(v1)}${fvU(m)}`,w:1e8,t:m.label})}
    for(const[q,m]of M0)if(!M1.has(q))warn.push(`<s>${icM(m)} ×${mxs(m.ma||m.ms||1)}${fvU(m)}</s>`)}
  {const dn=cnt(state.buildings,b=>sameArt(b.key,k));if(dn)warn.push(`🔁 ${dn}× · ×${mxs(dupW(dn))}`)}
  {const gw=geldWarn(h);if(gw)warn.unshift(`<b style="color:#e05252">${gw}</b>`)}
  let nbH='';{const B0=new Map(cur.steps.map(x=>[x.id,x])),L=[];let ta=0,ts=0;for(const st of h.r.steps){if(st.id===h.b.id)continue;const o=B0.get(st.id),da=Math.round(st.a-(o?o.a:0)),ds=Math.round(st.s-(o?o.s:0));if(!da&&!ds)continue;ta+=da;ts+=ds;const bb=state.buildings.find(x=>x.id===st.id);if(bb)L.push({ic:CARDS[bb.key].icon,da,ds,w:Math.abs(da)+Math.abs(ds)})}
    if(L.length){L.sort((p,q)=>q.w-p.w);nbH=`<div class="mkchips"><span class="mknb ${ta+ts<0?'neg':''}" style="margin-left:0">${tx('anzeige.nachbarn_2',{vTxt:vTxt(ta,ts)})}</span>${L.slice(0,3).map(x=>`<span class="mkc ${x.da+x.ds<0?'b':'g'}">${x.ic} ${vTxt(x.da,x.ds)}</span>`).join('')}</div>`}}
  const zn=zlNote(h,c)||'',bad=(zn.match(/<p class="resbad"[\s\S]*?<\/p>/g)||[]).filter(x=>!/😣/.test(x)).join(''),rest=zn.replace(/<p class="resbad"[\s\S]*?<\/p>/g,''),tail=resHtml(h,cur).replace(/^<div class="resbig">[\s\S]*?<\/div>/,'');
  // 0.9908a: Papier-Look wie Kurzübersicht/Ausbau-Vorschau: Kärtchen mit ▾/▴ statt „Details“-Knopf
  return`<!--paper--><div class="pc-row bmk" style="--mkc:color-mix(in srgb,${colOf(c)} 55%,#fff)"><button class="pc-sm" data-det="1" title="${tx('anzeige.details_ein_aus')}">${ic(c)}<i>${DET?'▴':'▾'}</i></button><div class="pc-col"><div class="pc-strip bmh"><b class="mkn">${c.name}</b>${hbBadge(c)}${traitsOf(c).map(t=>`<span class="pc-tr" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}${fdBoxHtml(k)}<small class="bmw">${mkWhere(c)} · ${costTxt(k)}</small></div><div class="mkr mkr2"><span class="mkv"><i>${ownLbl(c)}</i><span class="mkbig"><span class="a">${sgn(h.own.a)} B</span> <span class="s">${sgn(h.own.s)} N</span></span></span><span class="mkv">${tx('anzeige.ganzer_zoo')}<span class="mkbig ${dA+dS<0?'neg':''}">${dA||!dS?`<span class="a">${sgn(dA)} B</span>`:''}${dS?` <span class="s">${sgn(dS)} N</span>`:''}</span></span>${dK?`<span class="mknb ${dK<0?'neg':''}">${sgn(dK)} 🪙</span>`:''}</div></div></div><div class="mk paper">${zHeute(cur,h.r)}${lockTxt(k)}${chipRow(cs,warn,1)}${nbH}${bad}${tail}${DET?detChips(c,h.brk)+(()=>{const ow=fxOwn(c);return ow.fx.length?`<div class="mkfx">${fxHtml(ow)}</div>`:''})()+rest+calcHtml(h,cur):''}</div>`}
function resHtml(h,cur,own){const dA=h.r.A-cur.A,dS=h.r.S-cur.S,dK=dayIncome(h.r.A,h.r.S,state.money).base-dayIncome(cur.A,cur.S,state.money).base,c=CARDS[h.b.key];let mh='';
  if(!h.up&&!h.move&&!c.ms)for(const t in MILE){const M=MILE[t];if(!M.f(c)||(state.miles||{})[t]||state.buildings.some(x=>sameArt(x.key,h.b.key)))continue;const n=mileCount(state.buildings,t)+1;if(n===M.n)mh=`<p class="milehint">${tx('anzeige.meilenstein_erreicht_morgen')}</p>`;else if(n===M.n-1)mh=`<p class="milehint">${tx('anzeige.danach_fehlt_noch_1_weitere',{icon:M.icon})}</p>`}
  return`<div class="resbig"><span class="a">${own?sgn(own.a):h.own.a} B</span><span class="s">${own?sgn(own.s):h.own.s} N</span><span class="zz ${dA+dS<0?'neg':''}">${tx('anzeige.ganzer_zoo_2',{w:dA||!dS?`<b class="a">${sgn(dA)} B</b>`:'',w2:dS?` <b class="s">${sgn(dS)} N</b>`:''})}</span>${dK?`<span class="kz ${dK<0?'neg':''}" title="Kasse pro Tag">${sgn(dK)} 🪙</span>`:''}</div>${mh}${(()=>{try{if(h.up||!h.b)return'';const allH=h.move?state.buildings.map(x=>x.id===h.move.id?h.b:x):[...state.buildings,h.b];return habBreakTxt(allH,h.b)}catch(e){return''}})()}`}
function mileInfoHtml(){const v=state.zl?vielfalt(state.buildings):null;return`<h3>🏅 Meilensteine</h3><p class="hint">${tx('anzeige.ab_verschiedenen_gehege_arten',{n:MILE.wasser.n,n2:MILE.attr.n,n3:MILE.essen.n,n4:MILE.schutz.n,n5:MILE.bunt.n})}</p><div class="mile">${mileKeys().map(t=>{const M=MILE[t],n=Math.min(M.n,mileCount(state.buildings,t)),ok=(state.miles||{})[t];return`<span class="${ok?'ok':''}">${M.icon} ${ok?'✓ '+CARDS[M.card].name:n+'/'+M.n}</span>`}).join('')}</div>${v?`<p class="hint" style="margin-top:6px">${tx('anzeige.vielfalt_arten_je_lebensraum',{vfTxt:vfTxt(v),w:v.f>1?` · ×${String(+v.f.toFixed(2)).replace('.',',')} Natur`:` ${tx('anzeige.ab_je_2_arten_in_allen')}`})}</p>`:''}`}
function moneyInfoHtml(cur){const inc=dayIncome(cur.A,cur.S,state.money),row=(l,v)=>`<tr><td>${l}</td><td class="${v<0?'neg':''}">${sgn(v)}</td></tr>`,lw=inc.lohn||0;
  /* 0.9917a: Grundeinkommen, Gastro (mit Deckel), Sonstiges, danach Löhne */
  return`<h3>${tx('anzeige.kasse_taler',{fmt:fmt(state.money)})}</h3><p class="hint">${tx('anzeige.heute_abend_wenn_sie_den_tag')}</p><table class="billt">${row(`🎟️ Grundeinkommen${inc.grund>grundOf()?' (🏇 doppelt)':''}`,inc.grund)}${inc.gas||inc.gasRaw?row(`🍔 Gastro${inc.gasRaw>inc.gas?` ${tx('anzeige.hoechstens',{gasRaw:inc.gasRaw,w:GELD.gastro_deckel})}`:''}`,inc.gas):''}${inc.don?row('💰 Spendenbox / Lotterie',inc.don):''}${inc.spec?row('👥 Spezialisten',inc.spec):''}${inc.snk?row('🥜 Besuchersnack',inc.snk):''}${inc.ens?row(tx('anzeige.food_corner_ensemble'),inc.ens):''}<tr class="sum"><td>${tx('anzeige.einnahmen')}</td><td>${sgn(inc.total)} 🪙</td></tr>${lohnOn()&&(state.spec||[]).length?row(tx('anzeige.loehne_spezialisten',{length:(state.spec||[]).filter(id=>!onStrike(id)&&lohnOf(id)).length}),-lw):''}</table>
    ${state.money+inc.total<lw?`<p class="hint" style="color:#ffb3b5">${tx('anzeige.das_geld_reicht_heute_abend')}</p>`:''}<p class="hint">${tx('anzeige.naturschutz_gebaeude_kosten',{natur_bau:GELD.natur_bau,EARLY_BONUS:EARLY_BONUS})}</p>`}
// 0.89: Team-Reihe oben (bis 5 Spezialisten), antippen = Details, ziehen = umsortieren
const TIERC=['','#7bc96f','#8a7cff','#ffd166'];
function specVal(id){const S=SPEC[id];if(!S)return['','g'];if(S.grw)return[`×${mxs(grwF(S.grw))}`,S.grw==='nat'?'n':'b'];if(S.luck)return[chTxt(S.luck),'g'];if(id==='glueckspilz')return['×2 🎲','g'];if(id==='lotto'&&state&&state.lottoH)return[HAB[state.lottoH].icon+' ×2','b'];if(id==='lotto')return['–','g'];if(SPGRP[id]&&state){const G=SPGRP[id];return['×'+mxs(spGrpF(id,state.buildings)),G.b&&G.s?'g':G.b?'b':'n']}if(id==='doppel'){const L=state.spec||[],n=L[L.indexOf(id)+1];return[n&&SPEC[n]?'= '+SPEC[n].icon:'–','g']}if(S.mult){let m=null;try{m=S.mult(state.buildings)}catch(e){}const f=m?(m.ma||m.ms||1):1;return['×'+mxs(f),m&&m.ms&&!m.ma?'n':'b']}
  const v=((S.fx||[])[0]||'').split('|')[0].replace(' und ','/').replace(/(\d) %/,'$1%').trim();return[v.length>9?v.slice(0,9):v,/N\b/.test(v)&&!/B/.test(v)?'n':/B/.test(v)?'b':'g']}
let TDRAG=null;
function renderTeam(){const el=$('team');if(!el)return;const on=state&&state.mode==='camp'&&!(state.zl==null&&!(state.spec||[]).length);el.classList.toggle('none',!on);if(!on){el.innerHTML='';return}
  const L=(state.spec||[]).filter(id=>SPEC[id]);
  el.innerHTML=L.map(id=>{const S=SPEC[id],[v,c]=specVal(id),tag=S.rb?'RB':S.zl&&(S.hg||S.grw||id==='z_rekord'||id==='z_bank')?tx('anzeige.waechst'):'';const off=!teamAct().includes(id),sk=onStrike(id);return`<button class="tm ${off?'off':''} ${sk?'strk':''} ${S.tier>=3&&!S.rb?'t3':''} ${rgSpec(S)} ${state.infoProg==='sp:'+id?'on':''}" data-sp="${id}" style="--rc:${S.rb?'#ff6b9d':TIERC[S.tier]||'#8a7cff'}" title="${S.name}${sk?` ${tx('anzeige.streikt_lohn_offen')}`:''}" aria-label="${S.name}${sk?' streikt':''}">${glzHtml(rgSpec(S),glzI(id))}${sk?'<span class="strkb">✊</span>':''}${tag?`<span class="tc">${tag}</span>`:''}<span class="ti">${S.icon}</span><span class="tv ${c}">${v}</span></button>`}).join('')
   +Array.from({length:Math.max(0,maxSpec()-L.length)},()=>`<span class="tm empty" title="${tx('anzeige.freier_platz_im_team')}">＋</span>`).join('')
   +L.filter(onStrike).map(id=>`<button class="btn sub paybk" data-paybk="${id}" ${state.money<strikes()[id]?'disabled':''} title="${SPEC[id].name}: offenen Lohn zahlen">✊ ${tx('geld.nachzahlen')} ${strikes()[id]} 🪙</button>`).join('')}
$('team').addEventListener('click',e=>{{const p=e.target.closest('[data-paybk]');if(p&&state){if(payBack(p.dataset.paybk)){Sfx.till();render()}else Sfx.deny();return}}const b=e.target.closest('[data-sp]');if(!b||!state||TDRAG&&TDRAG.moved)return;const id='sp:'+b.dataset.sp;state.infoProg=state.infoProg===id?null:id;state.selected=null;state.preview=null;state.info=null;Sfx.select();render()});
$('team').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-sp]');if(!b||!state)return;TDRAG={id:b.dataset.sp,x:e.clientX,moved:false}});
window.addEventListener('pointermove',e=>{if(TDRAG&&Math.abs(e.clientX-TDRAG.x)>12){TDRAG.moved=true;const b=document.querySelector(`#team [data-sp="${TDRAG.id}"]`);if(b)b.classList.add('drag')}});
window.addEventListener('pointerup',e=>{const d=TDRAG;if(!d)return;setTimeout(()=>{TDRAG=null},0);if(!d.moved||!state)return;const t=document.elementFromPoint(e.clientX,e.clientY),tb=t&&t.closest&&t.closest('#team [data-sp]');if(!tb||tb.dataset.sp===d.id){render();return}
  const mv=a=>{if(!a)return a;const L=a.filter(x=>x!==d.id),i=L.indexOf(tb.dataset.sp);if(i<0)return a;L.splice(e.clientX>tb.getBoundingClientRect().left+tb.offsetWidth/2?i+1:i,0,d.id);return L};
  state.spec=mv(state.spec);const run=runOf();if(run&&run.spec)run.spec=mv(run.spec);Sfx.select();render()});
function specYield(id){const S=SPEC[id];if(!state)return'';if(S.per)return`<p class="hint">${tx('anzeige.aktuell_pro_tag',{yieldTxt:yieldTxt(yieldOf((b,c,nb)=>S.per(b,c,nb,state.buildings),id,'spec'))})}</p>`;if(S.mult){return`<p class="hint">${tx('anzeige.aktuell',{w:S.mult(state.buildings)?'aktiv':tx('anzeige.noch_nicht_aktiv')})}</p>`}return''}
// 0.90a: Schalter „📊 Vorschau aus“ (META.pvOff): keine vorgerechneten Wirkungen (Auswahl-Hinweise, Vorschau-Zahlen, Winter-Wirkungen); im Tutorial immer an
const pvHide=()=>!!META.pvOff&&!TUTNOW;
// 0.9907a: Ausbau- und Umzugs-Vorschau im Look der Kurzübersicht (Papier, Kärtchen mit ▾/▴, Kopfzeile mit Stufe/Merkmalen/Futter, Zuwachs, Chips)
function bmkHead(b,c,tag){return`<!--paper--><div class="pc-row bmk" style="--mkc:color-mix(in srgb,${colOf(c)} 55%,#fff)"><button class="pc-sm" data-det="1" title="${tx('anzeige.details_ein_aus')}">${ic(c)}<i>${DET?'▴':'▾'}</i></button><div class="pc-col"><div class="pc-strip bmh"><b class="mkn">${bldName(b,c)}</b>${hbBadge(c)}${tag}${traitsOf(c).map(t=>`<span class="pc-tr" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}${fdBoxHtml(b.key)}</div>`}
/* 0.9910a: Beschriftung „Dieses Gehege/Gebäude“ und „Ganzer Zoo“ wie in der Platzier-Vorschau */
const ownLbl=c=>c&&c.cat==='gehege'?tx('anzeige.dieses_gehege'):tx('anzeige.dieses_gebaeude');
/* 0.9910a: Lebensraum-Abzeichen der Handkarte (🌾 …) auch im Info-Feld neben dem Namen */
const hbBadge=c=>habIcs(c)?`<span class="mk-hb bmhb" title="Bonus mit Lebensraum ${bldHabs(c).map(h=>HAB[h].label).join(' / ')}">${habIcs(c)}</span>`:'';
function bmkGain(da,ds,dA,dS,dK,lbl){return`<div class="mkr mkr2"><span class="mkv"><i>${lbl||tx('anzeige.dieses_gebaeude')}</i><span class="mkbig"><span class="a">${sgn(da)} B</span> <span class="s">${sgn(ds)} N</span></span></span><span class="mkv zgain">${tx('anzeige.ganzer_zoo')}<span class="mkbig ${dA+dS<0?'neg':''}">${dA||!dS?`<span class="a">${sgn(dA)} B</span>`:''}${dS?` <span class="s">${sgn(dS)} N</span>`:''}</span></span>${dK?`<span class="mknb ${dK<0?'neg':''}">${sgn(dK)} 🪙</span>`:''}</div>`}
function upPrevHtml(h,cur,c,k){const ob=h.up,l0=ob.lvl||1,l1=h.ok?h.b.lvl:Math.min(MAXLVL,l0+1),tag=`<span class="tag lv">${ROMAN[l0]||'I'} → ${ROMAN[l1]}</span>`,foot=`<p class="hint">${tx('anzeige.bp_braucht_keinen_neuen_platz',{costOf:costOf(k)})}</p>`;
  if(!h.ok)return bmkHead(ob,c,tag)+`</div></div><div class="mk paper"><p class="resbad">${h.why||''}</p>${foot}</div>`;
  const old=cur.steps.find(x=>x.id===ob.id)||{a:0,s:0},dA=h.r.A-cur.A,dS=h.r.S-cur.S,dK=dayIncome(h.r.A,h.r.S,state.money).base-dayIncome(cur.A,cur.S,state.money).base;
  const king=state.zl&&state.zl.insp==='koenig'&&!inspHid()?(()=>{const bs1=state.buildings.map(x=>x.id===ob.id?h.b:x),k0=kingCmp(ob,state.buildings),k1=kingCmp(h.b,bs1);if(!k1)return'';return`<p class="${k1.king?'resgood':'hint'}">${tx('anzeige.schneekoenig',{w:k1.king?(k0&&k0.king?tx('anzeige.bleibt_koenig'):tx('anzeige.wird_damit_koenig'))+` ${tx('anzeige.der_sorte')} `+k1.label:`${tx('anzeige.bleibt_hinter')} `+CARDS[k1.best.key].name+`${tx('anzeige.es_fehlen_noch')} `+fmt(k1.gap)})}</p>`})():'';
  return bmkHead(h.b,c,tag)+bmkGain(Math.round(h.own.a-old.a),Math.round(h.own.s-old.s),dA,dS,dK,ownLbl(c))+`</div></div><div class="mk paper">${zlNote(h,c)||''}${chipRow(chipsOf(h.brk.parts),[],1)}${DET?detChips(c,h.brk)+calcHtml(h,cur):''}${king}${foot}</div>`}
function mvPrevHtml(h,cur,mb){const c=CARDS[mb.key],tag=`<span class="tag lv">🚚 Umzug</span>${(mb.lvl||1)>1?`<span class="tag lv">${ROMAN[mb.lvl]}</span>`:''}`,foot=`<p class="hint">${tx('anzeige.tippe_auf_den_neuen_platz')}</p>`;
  if(!h||!h.ok)return bmkHead(mb,c,tag)+`</div></div><div class="mk paper">${h&&h.why?`<p class="resbad">${h.why}</p>`:''}${foot}</div>`;
  const old=cur.steps.find(x=>x.id===mb.id)||{a:0,s:0},dA=h.r.A-cur.A,dS=h.r.S-cur.S,dK=dayIncome(h.r.A,h.r.S,state.money).base-dayIncome(cur.A,cur.S,state.money).base;
  return bmkHead(h.b,c,tag)+bmkGain(Math.round(h.own.a-old.a),Math.round(h.own.s-old.s),dA,dS,dK,ownLbl(c))+`</div></div><div class="mk paper">${chipRow(chipsOf(h.brk.parts),[],1)}${DET?detChips(c,h.brk)+calcHtml(h,cur):''}${foot}</div>`}
function infoHtml(h,cur){
  if(state.umbT)return umbHintHtml();
  if(state.msg)return`<h3>${state.msg.title}</h3><p class="hint">${state.msg.text}</p>`;
  if(state.phase==='review'&&state.info==null){const se=seOf(state.season),prev=state.dayPts[state.day-1],d=prev!=null?state.lastDay-prev:null,inc=state.lastIncome||{total:0},rest=se.target-state.seasonScore;
    return`<h3>${tx('anzeige.tag_punkte',{w:state.day+1,fmt:fmt(state.lastDay)})}</h3>${billHtml(inc)}${se.frei?'':`<div class="vals"><span class="chip ${rest<=0?'s':'n'}">${rest<=0?tx('anzeige.saisonziel_erreicht'):tx('anzeige.noch_bis_zum_saisonziel',{fmt:fmt(rest)})}</span></div>`}<p class="hint">${tx('anzeige.tippe_auf_gehege_gebaeude_um')}</p>`}
  if(state.phase==='scoring')return`<h3>${tx('anzeige.der_zoo_zahlt_aus')}</h3><p class="hint">${tx('anzeige.linien_zeigen_welche_nachbarn')}</p>`;
  if(state.hoverTerr){const t=state.hoverTerr;return t==='block'?`<h3>🪨 Felsen</h3><p class="hint">${tx('anzeige.nicht_bebaubar_im_shop_kannst')}</p>`
    :`<h3>${tx('anzeige.naturflaeche_2',{icon:HAB[t].icon,label:HAB[t].label})}</h3><p class="hint"> ${tx('anzeige.gehege_nur_mit_lebensraum_die',{label:HAB[t].label})}</p>`}
  {const mb=movingB();if(mb&&state.phase==='play')return mvPrevHtml(h,cur,mb)}
  if(state.infoProg==='lage'&&lageOn()){const D=LAGE[state.lage.key];return`<h3>${tx('anzeige.lage_am_rand',{icon:D.icon,name:D.name})}</h3><p class="hint">${tx('anzeige.gilt_fuer_die_schraffierten',{text:D.text,icon:D.icon})}</p>`}
  if(state.infoProg==='zf:gold')return`<h3><span style="color:var(--gold)">${tx('anzeige.goldenes_feld_2')}</span></h3><p class="hint">${tx('anzeige.das_gehege_gebaeude_das_auf')}</p>`;
  if(state.infoProg==='zf:crown')return`<h3><span style="color:#d9b3ff">👑 Kronenfeld · ×${mxs(CROWNF)}</span></h3><p class="hint">${tx('anzeige.besucher_fuer_den_ganzen_zoo',{mxs:mxs(CROWNF)})}</p>`;
  if(state.infoProg==='rule'&&state.rule)return ruleInfoHtml();
  if(state.infoProg==='mile'){const m=mileInfoHtml();if(!((state.spec||[]).length||state.mode==='camp'))return m;state.infoProg='boni';const b=infoHtml(h,cur);state.infoProg='mile';return m+'<hr class="infhr">'+b}
  if(state.infoProg==='money')return moneyInfoHtml(cur);
  if(state.infoProg&&state.infoProg.startsWith('sp:')){const id=state.infoProg.slice(3),S=SPEC[id];if(S)return`<h3>${S.icon} ${S.name}</h3><p class="hint">${tx('anzeige.platz_von',{w:SPECTIER[S.tier]||'',w2:S.rb?' · Regelbrecher':'',w3:(state.spec||[]).indexOf(id)+1,maxSpec:maxSpec()})}</p>${fxHtml(S)}${specYield(id)}<p class="hint">${tx('anzeige.zum_umsortieren_nach_links')}</p>`}
  if(state.infoProg==='wish'){if(state.wish)state.wish.seen=1;return wishInfoHtml()}
  if(state.infoProg==='redraw')return`<h3>${tx('anzeige.hand_neu_ziehen')}</h3><p class="hint">${tx('anzeige.alle_handkarten_gehen_auf_die',{w:rdFree()?tx('anzeige.gratis_einmal_pro_jahreszeit'):tx('anzeige.kostet_1_baupunkt_der_gratis')})}</p>`;
  if(state.infoProg==='boni'){const L=(state.spec||[]).filter(id=>SPEC[id]),ks=Object.keys(PERKS).filter(k=>CARDS[k]&&perkN(k));
    return`<h3>${tx('anzeige.deine_spezialisten',{length:L.length,maxSpec:maxSpec()})}</h3>${L.length?L.map(id=>{const S=SPEC[id];return`<div><p class="hint" style="margin:0"><b style="color:var(--text)">${S.icon} ${S.name}</b></p>${fxHtml(S)}${specYield(id)}</div>`}).join(''):`<p class="hint">${tx('anzeige.noch_niemand_eingestellt')}</p>`}${ks.length?`<p class="hint">${tx('anzeige.verbesserte_karten',{join:ks.map(k=>CARDS[k].icon+' +'+perkN(k)).join(' · ')})}</p>`:''}`}
  if(state.infoProg&&state.infoProg.startsWith('ev:')){const e=(state.events||[]).find(x=>'ev:'+x.id===state.infoProg);if(e)return`<h3>${evIcon(e)} ${evName(e)}</h3><p class="hint">${tx('anzeige.ereignis_gilt_die_ganze')}</p>${fxHtml({fx:evFx(e)})}${EVENTS[e.id].per?yieldHtml({per:(b,c)=>EVENTS[e.id].per(b,c,e.k||1)}):''}`}
  if(state.infoProg==='bautrupp')return`<h3>${tx('anzeige.saison_bautrupp')}</h3><p class="hint">${tx('anzeige.diese_jahreszeit_1_baupunkt')}</p>`;
  if(state.infoProg){const P=PROGS[state.infoProg]||ADS[state.infoProg];if(P)return`<h3>${P.icon} ${P.name}</h3><p class="hint">${ADS[state.infoProg]?tx('anzeige.werbung_nur_diese_jahreszeit'):tx('anzeige.foerderprogramm_bis_zoo_ende')}</p>${fxHtml(P)}${yieldHtml(P)}`}
  if(state.selected!=null){const k=state.hand[state.selected],c=CARDS[k];if(h&&h.ok&&pvHide())h=null; // 0.90a: Vorschau aus → nur Karteninfo, keine Zahlen
    const placeH=`<p class="hint">${tx('anzeige.ziehe_die_karte_aufs_gelaende')}</p>`;let place='';
    const tg=fxTags(c),tgH=tg.fx.length?fxHtml(tg):'',ow=fxOwn(c),ownH=ow.fx.length?fxHtml(ow):'',habH=c.hab?fxHtml({fx:[],hab:c.hab},1):'';
    const twin=!c.ms&&state.buildings.find(b=>sameArt(b.key,k)&&(b.lvl||1)<MAXLVL),dn=cnt(state.buildings,b=>sameArt(b.key,k)),dupL=dn?`<p class="hint" style="color:#7fd8ff">${tx('anzeige.steht_schon_im_zoo_leuchtet',{dn:dn,mxs:mxs(dupW(dn)),w:twin?` ${tx('anzeige.auf_ein_vorhandenes_gezogen')}`:''})}</p>`:'';
    if(h&&h.ok)place=zlNote(h,c)+(h.up?'':ownH)+(h.up?detH:detP)(brkHtml(c,h.brk)+calcHtml(h,cur)+(h.up?'':habH+tgH+dupL));
    if(h&&h.up)return upPrevHtml(h,cur,c,k);
    const dupC=dn?`<span class="dupchip">${tx('anzeige.schon_im_zoo_bringt',{dn:dn,mxs:mxs(dupW(dn))})}</span>`:'',trH=traitsOf(c).map(t=>`<span class="tag tr">${TRAITIC[t]} ${TRAITNAME[t]}</span>`).join('');
    if(!h&&deskOn())return cardDeskHtml(null,cur,c,k);
    if(!h)return`<!--paper--><div class="pc-row" style="--mkc:color-mix(in srgb,${colOf(c)} 55%,#fff)"><button class="pc-sm" data-det="1" title="${tx('anzeige.mehr_ein_aus')}">${ic(c)}<i>${DET?'▴':'▾'}</i></button><div class="pc-col"><div class="pc-strip"><b>${c.name}</b>${traitsOf(c).map(t=>`<span class="pc-tr" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}<small><span style="color:#c46a00">${c.a} B</span> · <span style="color:#00857a">${c.s} N</span> · ${costTxt(k)}</small>${dupC}${fdSlotsHtml(k)}</div>${lockTxt(k)}${LOWH()?'':ownH}</div></div>${DET?`<div class="detin">${LOWH()?ownH:''}${tagHtml(c)}${habH}${tgH}</div>`:''}`;
    if(h&&h.ok&&!h.up)return prevHtml(h,cur,c,k);
    return`<!--paper--><div class="pc-row" style="--mkc:color-mix(in srgb,${colOf(c)} 55%,#fff)"><button class="pc-sm" data-det="1" title="${tx('anzeige.details_ein_aus')}">${ic(c)}<i>${DET?'▴':'▾'}</i></button><div class="pc-col"><div class="pc-strip"><b>${c.name}</b>${traitsOf(c).map(t=>`<span class="pc-tr" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}<small>${c.a} B · ${c.s} N · ${costTxt(k)}</small>${dupC}${fdSlotsHtml(k)}</div>${lockTxt(k)}${h?(h.ok?resHtml(h,cur)+multWarn(h,cur)+place:`<p class="resbad">${h.why}</p>`+(tutFix()?'':(LOWH()&&!DET?'':ownH)+((habH+tgH+dupL)?detX(habH+tgH+dupL):''))):ownH+detX(habH+tgH+dupL+placeH)}</div></div>`}
  if(state.hover!=null&&state.hand[state.hover]){/* 0.9917a: Hover = Klick – derselbe Papier-Kasten wie für die gewählte Karte (ohne Platz) */const s0=state.selected;state.selected=state.hover;try{return infoHtml(null,cur)}finally{state.selected=s0}}
  if(state.info!=null){const b=state.buildings.find(b=>b.id===state.info);if(b){const c=edCard(b),m=cur.mults.find(m=>m.id===b.id),n=moveCost(),can=state.phase==='play'&&state.bp>=n;
    return`${(()=>{const bs=state.buildings,bk=breakdown(b,bs),bs2=bs.filter(x=>x!==b),i1=mkIndex(bs),i2=mkIndex(bs2);let ga=0,gs=0;for(const n of bs2){const v1=evalB(n,bs,i1),v2=evalB(n,bs2,i2);ga+=v1.a-v2.a;gs+=v1.s-v2.s}ga=Math.round(ga);gs=Math.round(gs);
      const dd0=zlDead(b,bs,false),dd=pvHide()&&dd0!=='prof'?null:dd0,kc=state.zl&&state.zl.insp==='koenig'&&!inspHid()&&!pvHide()?kingCmp(b,bs):null,kl=kc?(kc.king?`<p class="resgood">${tx('anzeige.koenig_der_sorte_zaehlt_im',{label:kc.label})}</p>`:`<p class="resdead">${tx('anzeige.schneekoenig_zaehlt_im_winter',{label:kc.label,name:CARDS[kc.best.key].name,vTxt:vTxt(kc.bv.a,kc.bv.s),vTxt2:vTxt(kc.me.a,kc.me.s),fmt:fmt(kc.gap),w:Math.round(ga)||Math.round(gs)?` ${tx('anzeige.den_nachbarn_gibt_es_weiter',{vTxt:vTxt(Math.round(ga),Math.round(gs))})}`:''})}</p>`):'',ddl=kc?kl:dd==='good'?`<p class="resgood">${tx('anzeige.zaehlt_im_winter_mehrfach',{name:INSP[state.zl.insp].name})}</p>`:dd&&dd!=='half'?`<p class="resdead">${tx('anzeige.zaehlt_selbst_nicht_fuer',{w:dd==='prof'?'🚫':'❄️',deadWhy:deadWhy(dd),w2:ga||gs?tx('anzeige.gibt_den_nachbarn_aber',{vTxt:vTxt(ga,gs)}):''})}</p>`:dd==='half'?`<p class="reswin">❄️ ${INSP[state.zl.insp].name}: ${state.zl.insp==='laerm'?tx('anzeige.bringt_im_winter_nur_die'):state.zl.insp==='hab'?tx('anzeige.zaehlt_im_winter_nur')+(HARD(state.zl)?'0,5':'0,75'):tx('anzeige.zaehlt_im_winter_nur_zur')}.</p>`:'';
      // 0.9904a: Kurzübersicht auf Papier: Kärtchen mit Pfeil (Details), Name ohne Futter-Emoji + Stufe + Merkmale, Futter-Kästchen rechts, Zoo-Faktoren mit Icon
      const ML=cur.mults.filter(x=>x.id===b.id&&(x.ma||x.ms)),zc=ML.map(x=>`<span class="mknb zoo">${tx('anzeige.ganzer_zoo_3',{w:x.icon||c.icon||'',w2:x.ma?'×'+mxs(x.ma)+' B':'×'+mxs(x.ms)+' N'})}</span>`).join('');
      return`<!--paper--><div class="pc-row bmk" style="--mkc:color-mix(in srgb,${colOf(c)} 55%,#fff)"><button class="pc-sm" data-det="1" title="${tx('anzeige.details_ein_aus')}">${ic(c)}<i>${DET?'▴':'▾'}</i></button><div class="pc-col"><div class="pc-strip bmh"><b class="mkn">${bldName(b,c)}</b>${hbBadge(c)}${(b.lvl||1)>1?`<span class="tag lv">${ROMAN[b.lvl]}</span>`:''}${traitsOf(c).map(t=>`<span class="pc-tr" title="${TRAITNAME[t]}">${TRAITIC[t]}</span>`).join('')}${fdBoxHtml(b.key)}</div><div class="mkr"><span class="mkv"><i>${ownLbl(c)}</i><span class="mkbig"><span class="a">${bk.a} B</span> <span class="s">${bk.s} N</span></span></span>${ga||gs?`<span class="mknb ${ga+gs<0?'neg':''}">${tx('anzeige.nachbarn_2',{vTxt:vTxt(ga,gs)})}</span>`:''}${zc}</div></div></div>${ddl}<div class="mk paper">${vstInfoHtml(b)}${chipRow(chipsOf(bk.parts),[],1)}${DET?detChips(c,bk)+(()=>{const ow=fxOwn(c);return ow.fx.length?`<div class="mkfx">${fxHtml(ow)}</div>`:''})():''}</div>`})()}
      ${hasSpec('ausw')&&state.phase==='play'&&isCat(b,'gehege')&&!CARDS[b.key].ms?(state.auswS===(state.zoo||0)+'/'+state.season?`<p class="hint">${tx('anzeige.in_dieser_jahreszeit_hast_du')}</p>`:`<button class="btn sub" data-ausw="${b.id}">${tx('anzeige.auswildern_weg_aus_zoo_und')}</button>`):''}`}}
  if(state.day===0&&!state.builtToday&&state.phase==='play'&&(state.events||[]).length)return`<h3>${tx('anzeige.ereignis_im',{name:seOf(state.season).name,join:state.events.map(e=>evIcon(e)+' '+evName(e)).join(' · ')})}</h3>${fxHtml({fx:state.events.flatMap(evFx)})}`;
  if(!state.buildings.length&&state.day===0&&state.season===0&&TUTNOW)return''; // 0.70a: im Tutorial kein Willkommen-Feld (verdeckt das Gelände)
  if(!state.buildings.length&&state.day===0&&state.season===0)return`<h3>${tx('anzeige.willkommen_gelaende',{icon:MAPS[state.map].icon,name:MAPS[state.map].name})}</h3><p class="hint">${tx('anzeige.4_baupunkte_pro_tag_jedes')}</p>`;
  if(!state.hand.some(affordable))return`<h3>${tx('anzeige.fertig_fuer_heute')}</h3><p class="hint">${tx('anzeige.keine_karte_passt_mehr_in')}</p>`;
  return`<h3 class="tday">${tx('anzeige.tag',{w:state.day+1})}</h3>${todayHtml()}`;
}
function renderLog(){const se=seOf(state.season),vals=Array.from({length:DAYS},(_,i)=>state.dayPts[i]);
  const mx=Math.max(1,...vals.filter(v=>v!=null)),W=300,H=70,top=14,bot=14,bw=W/DAYS;
  let g=`<line class="grid" x1="0" y1="${H-bot}" x2="${W}" y2="${H-bot}"/>`;
  vals.forEach((v,i)=>{const x=i*bw+bw*.2,w=bw*.6;
    if(v==null){g+=`<rect class="lb empty" x="${x}" y="${H-bot-4}" width="${w}" height="4" rx="2"/>`}
    else{const hgt=Math.max(3,(H-top-bot)*v/mx),y=H-bot-hgt;
      g+=`<path class="lb" d="M${x},${H-bot}V${y+4}Q${x},${y} ${x+4},${y}H${x+w-4}Q${x+w},${y} ${x+w},${y+4}V${H-bot}Z"><title>${tx('anzeige.tag_punkte',{w:i+1,fmt:fmt(v)})}</title></path><text class="v" x="${x+w/2}" y="${y-4}">${fmt(v)}</text>`}
    g+=`<text x="${x+w/2}" y="${H-3}">${tx('anzeige.tag',{w:i+1})}</text>`});
  const past=state.past.map(p=>`<span>${p.name} <b>${fmt(p.pts)}</b> ✓</span>`).join('');
  const inc=state.lastIncome?`<span>${tx('anzeige.letzte_bilanz_einnahmen',{sgn:sgn(state.lastIncome.total),sgn2:sgn(-(state.lastIncome.lohn||0))})}</span>`:'';
  $('log').innerHTML=`<h4><span>${MAPS[state.map].icon} ${MAPS[state.map].name} · ${se.name}</span><span>${se.frei?tx('anzeige.punkte',{fmt:fmt(state.seasonScore)}):tx('anzeige.noch_bis_zum_ziel',{fmt:fmt(Math.max(0,se.target-state.seasonScore))})}</span></h4><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Punkte pro Tag">${g}</svg><div class="past">${inc}${past}</div>`}
// ===== 0.81a: Detail-Fenster für Gehege und Gebäude (von unten, im Querformat rechts) =====
// Alle Zeilen und die Rechnung kommen aus derselben Wertung (breakdown → evalB mit Faktor-Angabe fa/fs je Schritt), gerundet wird wie dort: nach jedem Faktor-Schritt.
const fF=f=>String(+(+f).toFixed(2)).replace('.',',');
const detIc=l=>{const m=String(l).match(/^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)\s*/u);return m?[m[1],String(l).slice(m[0].length)]:['',String(l)]};
function detCalc(a0,parts,k,fin){const F=k==='a'?'fa':'fs';let v=a0,grp=[String(a0)],out='';const flush=()=>{if(grp.length>1)out+=(out?' ':'')+'('+grp.join(' ')+')';else out+=(out?' ':'')+grp[0];grp=null};
  for(const p of parts){const d=p[k]||0;if(p[F]!=null&&p[F]!==1&&(p.fa!=null||p.fs!=null)){if(grp)flush();v+=d;out+=` × ${fF(p[F])} → ${v}`}else if(p.fa==null&&p.fs==null&&d){v+=d;if(grp)grp.push((d<0?'− ':'+ ')+Math.abs(d));else out+=` ${d<0?'−':'+'} ${Math.abs(d)} → ${v}`}else if((p.fa!=null||p.fs!=null)&&d){v+=d;out+=` ${d<0?'−':'+'} ${Math.abs(d)} → ${v}`}}
  if(grp)flush();return{t:out.replace(/ → (-?\d+)$/,'')+` = ${fin}`,ok:v===fin,v}}
// 0.93a: Show-Spektrum im Detail-Fenster: Leiter je Auslöser (Werte aus showF), jetzt hervorgehoben, dazu die Regeln (keine Feld-Empfehlung)
function showSpecHtml(b,bs,c,idx){if(!(c.tags||[]).includes('show')||(MERKAUS))return'';const nb=nbrs(b,idx),vs=new Set(nb.filter(n=>K(n).cat==='verst').map(n=>n.key)),bu=vs.has('buehne'),kd=fdHas(b,'le')?'le':c.key==='belugas'?'belugas':'',n=showN(b,c,nb,idx,vs),now=n?showF(n,kd,bu):SHOWBORED;
  const st=[[0,'😴 ×'+mxs(SHOWBORED)+' B']];let last=0;for(let k=1;k<=4;k++){const f=showF(k,kd,bu);if(f===last)continue;last=f;st.push([k,'×'+mxs(f)])}
  const cur=st.reduce((x,s2)=>s2[0]<=n?s2:x,st[0]);
  return`<div class="dtsec">${tx('anzeige.show_spektrum')}</div><div class="dtspec"><div class="dtsnow">${tx('anzeige.jetzt_hoechstens',{w:n?'×'+mxs(now):'×'+mxs(SHOWBORED)+' B',mxs:mxs(SHOWMAX),w2:bu?` ${tx('anzeige.nova_verdoppelt')}`:'',w3:kd==='le'?' · 🍎 Leckerli':kd==='belugas'?' · Belugas':''})}</div><div class="dtlad">${st.map(([k,t])=>`<span class="${k===cur[0]?'on':''}"><small>${k===0?'kein':k+(k===4?'+':'')}</small>${t}</span>`).join('')}</div>${tx('anzeige.zaehlt_gastro_gebaeude_und',{mxs:mxs(SHOWBORED)})}</div>`}
function detSheetHtml(b,bs,pre){const c=edCard(b),bk=breakdown(b,bs),P=bk.parts||[],a0=bk.a0!=null?bk.a0:c.a,s0=bk.s0!=null?bk.s0:c.s,idx=mkIndex(bs),cur=scoreZoo(bs);
  const plus=P.filter(p=>p.fa==null&&p.fs==null&&(p.a||p.s)),fac=P.filter(p=>p.fa!=null||p.fs!=null),zoo=P.filter(p=>!p.a&&!p.s&&/😣/.test(p.label));
  const vB=(a,s)=>[a?`${a>0?'+':'−'}${Math.abs(a)} B`:'',s?`${s>0?'+':'−'}${Math.abs(s)} N`:''].filter(Boolean).join(' · ');
  const cls=(a,s)=>a&&s?'bn':a?'b':'n';
  const row=(ic,t,sm,v,vc,neg,off)=>`<div class="dtrw${neg?' neg':''}${off?' off':''}"><span class="dtri">${ic}</span><span class="dtrt"><b>${t}</b>${sm?`<small>${sm}</small>`:''}</span><span class="dtv ${neg?'neg':vc}">${v}</span></div>`;
  const rP=plus.map(p=>{const[i,t]=detIc(p.label),fm=t.match(/^(\S+)-Futter /);return row(i||'➕',t,fm?tx('anzeige.gilt_fuer_alle_gehege_im_lauf',{w:fm[1]}):'',vB(p.a,p.s),cls(p.a,p.s),(p.a||0)+(p.s||0)<0)});
  const rF=fac.map(p=>{const[i,t]=detIc(p.label);const fa=p.fa==null?1:p.fa,fs=p.fs==null?1:p.fs,v=fa===fs?'×'+fF(fa):[fa!==1?'B ×'+fF(fa):'',fs!==1?'N ×'+fF(fs):''].filter(Boolean).join(' · ');return row(i||'✖️',t.replace(/:?\s*×\d+(,\d+)?\s*$/,''),'',v,fa!==1&&fs!==1?'bn':fa!==1?'b':'n',Math.min(fa,fs)<1)});
  const off=[];{const k=b.key;if(c.cat==='gehege'&&!c.ms&&foodOn()){const fr=fdMaxK(k)-fdOf(k).length;if(fr>0)off.push(row('🍽️',tx('anzeige.futterplatz_frei',{w:fr>1?' ('+fr+')':''}),tx('anzeige.futter_wuerde_hier_dauerhaft'),'–','',false,true))}
    const has=t=>(c.tags||[]).includes(t);if((has('beute')||has('scheu'))&&!zoo.length&&!(MERKAUS))off.push(row('😣',tx('anzeige.stress'),has('beute')?tx('anzeige.beute_gerade_kein_raubtier_in'):tx('anzeige.scheu_gerade_kein_trubel_in'),'–','',false,true));
    if(state.season===2){const h=winterHit(b,bs,idx);if(h)off.push(row('❄️',tx('anzeige.im_winter',{name:INSP[state.zl.insp].name}),tx('anzeige.gilt_ab_dem_winter'),h.t,'',false,true))}}
  const zl=[...zoo.map(p=>tx('anzeige.dieses_tier_ist_gestresst',{mxs:mxs(1-STRZ)})),...cur.mults.filter(m=>m.id===b.id).map(m=>tx('anzeige.fuer_den_ganzen_zoo_siehe',{w:m.icon||c.icon,label:m.label,w2:m.ma?'×'+fF(m.ma)+' B':'',w3:m.ma&&m.ms?' · ':'',w4:m.ms?'×'+fF(m.ms)+' N':'',w5:m.ma?'B':'N'}))];
  const cA=detCalc(a0,P,'a',bk.a),cS=detCalc(s0,P,'s',bk.s),sh=SHAPES[c.shape]?SHAPES[c.shape].cells.length:b.cells.length,fdn=c.cat==='gehege'&&!c.ms&&foodOn()?` · 🍽️ ${fdOf(b.key).length}/${fdMaxK(b.key)}`:'';
  const sub=[c.hab?`${HAB[c.hab].icon} ${HAB[c.hab].label}`:CAT[c.cat].label,`${b.cells.length} ${b.cells.length===1?tx('anzeige.feld'):tx('anzeige.felder')}`,`${costOf(b.key)} BP`,...traitsOf(c).map(t=>`${TRAITIC[t]} ${TRAITNAME[t]}`)].join(' · ')+fdn;
  return`<div class="dsh" role="dialog" aria-label="Details ${esc(c.name)}"><div class="dtgrip"></div><button class="dtx" data-dsx="1" aria-label="${tx('anzeige.schliessen')}">✕</button>
    <div class="dthead"><div class="dtic" style="background:color-mix(in srgb,${colOf(c)} 35%,#fff)">${ic(c)}</div><div><div class="dtnm">${c.name}${(b.lvl||1)>1?' '+ROMAN[b.lvl]:''}${pre?' <small>(Vorschau)</small>':''}</div><div class="dtsub">${sub}</div></div></div>
    <div class="dtres"><div class="dtrb"><b>${bk.a}</b><span>👥 Besucher</span></div><div class="dtrn"><b>${bk.s}</b><span>🌿 Natur</span></div></div>
    <div class="dtsec">${tx('anzeige.grundwert_und_dazu')}</div><div class="dtrows">${row(ic(c),tx('anzeige.grundwert'),tx('anzeige.von_der_karte'),`${a0} B · ${s0} N`,'bn',false)}${rP.join('')}</div>
    ${rF.length?`<div class="dtsec">✖️ Faktoren</div><div class="dtrows">${rF.join('')}</div>`:''}
    ${showSpecHtml(b,bs,c,idx)}${kampPersHtml(b)}
    ${off.length?`<div class="dtsec">${tx('anzeige.moeglich_wirkt_gerade_nicht')}</div><div class="dtrows">${off.join('')}</div>`:''}
    <div class="dtcalc"><span class="dtk kb">👥 B</span><span>${cA.t.replace(/= (-?\d+)$/,'= <span class="dteq">$1</span>')}</span><span class="dtk kn">🌿 N</span><span>${cS.t.replace(/= (-?\d+)$/,'= <span class="dteq">$1</span>')}</span></div>
    ${zl.map(z=>`<div class="dtzoo">${z}</div>`).join('')}</div>`}
function detTarget(){if(!state)return null;if(state.info!=null){const b=state.buildings.find(x=>x.id===state.info);if(b)return{b,bs:state.buildings,pre:false}}
  if(state.selected!=null&&state.preview){const h=hypo();if(h&&h.ok&&h.b){const skip=new Set([h.up&&h.up.id,h.move&&h.move.id].filter(x=>x!=null)),bs=[...state.buildings.filter(x=>!skip.has(x.id)),h.b];return{b:h.b,bs,pre:true,h}}}return null}
function detOpen(){const T=detTarget();if(!T)return false;detClose();const el=document.createElement('div');el.id='detSheet';el.className='detov';el.innerHTML=T.pre?noRocks(T.b.cells,()=>detSheetHtml(T.b,T.bs,T.pre).replace(/<\/div>$/,(()=>{try{return zooFxHtml(T.h,scoreZoo(state.buildings))}catch(e){return''}})()+'</div>')):detSheetHtml(T.b,T.bs,T.pre);document.body.appendChild(el);
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-dsx]')){try{Sfx.select()}catch(x){}detClose()}});return true}
function detClose(){const el=document.getElementById('detSheet');if(el)el.remove()}
// 0.81a: Aufstellung am Zähler: Gebäude zusammen, dann die Zoo-Faktoren in der Reihenfolge der Wertung (scoreZoo0: mults), gerundet wird erst am Ende
function aufOf(r){const by=Object.fromEntries((state.buildings||[]).map(b=>[b.id,b]));let ra=0,rs=0;for(const st of r.steps||[]){ra+=st.a;rs+=st.s}
  return{ra,rs,A:r.A,S:r.S,m:(r.mults||[]).map(m=>({ic:m.icon||(m.id!=null&&by[m.id]?CARDS[by[m.id].key].icon:'✖️'),l:m.label,ma:m.ma||0,ms:m.ms||0}))}}
function aufBlock(au,k,title){const B=k==='a',L=au.m.filter(m=>B?m.ma:m.ms),u=B?'B':'N',raw=B?au.ra:au.rs,fin=B?au.A:au.S;
  return`<div class="aufb">${title?`<div class="auft">${title}</div>`:''}<div class="aufr"><span>${tx('anzeige.gebaeude_zusammen')}</span><b>${fmt(raw)} ${u}</b></div>${L.map(m=>`<div class="aufr ${(B?m.ma:m.ms)<1?'neg':''}"><span>${m.ic} ${m.l}</span><b>×${mxs(B?m.ma:m.ms)}</b></div>`).join('')}<div class="aufr sum"><span>=</span><b>${fmt(fin)} ${u}</b></div></div>`}
function aufHtml(k){const y=state.yday||{},cur=aufOf(scoreZoo(state.buildings)),B=k==='a',now=B?cur.A:cur.S,was=B?y.A:y.S,t=state.phase==='review'?tx('anzeige.tag',{w:state.day+1}):state.day||state.season?tx('anzeige.gestern'):'';
  const head=`<div class="aufh">${B?'👥 Besucher':'🌿 Natur'}</div>`;
  if(!y.auf||(state.phase==='play'&&state.builtToday&&now!==was))return head+(y.auf?aufBlock(y.auf,k,t)+aufBlock(cur,k,tx('anzeige.stand_jetzt_wenn_du_den_tag')):aufBlock(cur,k,tx('anzeige.stand_jetzt')));
  return head+aufBlock(y.auf,k,t)}
function aufToggle(k){let el=document.getElementById('aufPop');const was=el&&el.dataset.k;if(el)el.remove();if(!k||was===k||!state||state.phase==='scoring')return;
  const c=$(k==='a'?'cA':'cS');el=document.createElement('div');el.id='aufPop';el.dataset.k=k;el.className='aufpop';el.innerHTML=aufHtml(k);document.body.appendChild(el);
  const r=c.getBoundingClientRect(),w=Math.min(300,window.innerWidth-16);el.style.width=w+'px';el.style.left=Math.max(8,Math.min(window.innerWidth-w-8,r.left+r.width/2-w/2))+'px';el.style.top=(r.bottom+6+window.scrollY)+'px'}
$('cA').addEventListener('click',e=>{e.stopPropagation();try{Sfx.select()}catch(x){}aufToggle('a')});$('cS').addEventListener('click',e=>{e.stopPropagation();try{Sfx.select()}catch(x){}aufToggle('s')});
document.addEventListener('click',e=>{const p=document.getElementById('aufPop');if(p&&!p.contains(e.target))p.remove()});
const monTxt=v=>v<0?'−'+fmt(-v):fmt(v),monHtml=v=>`<span class="mon${v<0?' mneg':''}">🪙 ${monTxt(v)}</span>`; // 0.82a: Kasse im Minus rot
function setCounters(a,s,t){$('vA').textContent=fmt(a);$('vS').textContent=fmt(s);if(t!=null)$('vT').textContent=fmt(t)}
function bump(id){const e=$(id);if(e&&e.animate&&!reduced){e.animate([{transform:'scale(1)'},{transform:'scale(1.14)',offset:.5},{transform:'scale(1)'}],{duration:300,easing:'ease'});return}e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');
  if(Sfx.heat>=2&&!reduced)for(let i=0;i<Sfx.heat+1;i++){const sp=document.createElement('span');sp.className='csp';sp.style.left=(8+Math.random()*84)+'%';sp.style.animationDelay=(Math.random()*.25).toFixed(2)+'s';sp.style.setProperty('--dx',Math.round(Math.random()*20-10)+'px');e.appendChild(sp);setTimeout(()=>sp.remove(),1400)}}
function sparks(pt,n=8){const[x,y]=pct(pt);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.4,sp=document.createElement('span');sp.className='spark';sp.textContent='✦';
  sp.style.left=x+'%';sp.style.top=y+'%';const d=28+Math.random()*(n>8?42:14);sp.style.setProperty('--dx',Math.cos(a)*d+'px');sp.style.setProperty('--dy',Math.sin(a)*d+'px');$('fxh').appendChild(sp);setTimeout(()=>sp.remove(),850)}}
function floatAt(pt,txt,cls){let[x,y]=pct(pt);x=Math.max(9,Math.min(91,x));y=Math.max(6,Math.min(94,y));const f=document.createElement('span');f.className='float '+cls;f.style.left=x+'%';f.style.top=y+'%';f.textContent=txt;$('fxh').appendChild(f);setTimeout(()=>f.remove(),1000)}

/* ---------- input: tap ---------- */
let lastPtr='mouse';$('board').addEventListener('pointerdown',e=>{lastPtr=e.pointerType||'mouse'},{capture:true});
let suppressClick=false;
$('board').addEventListener('click',e=>{if(!state)return;if(state.umbT&&state.phase==='play'){if(!state.umbPick){const hx=hexAt(e.clientX,e.clientY);if(hx)umbClick(hx.q,hx.r)}return}if(state.phase==='review'&&!suppressBoard){const bl=e.target.closest('.bld');state.info=bl&&state.info!==+bl.dataset.bid?+bl.dataset.bid:null;Sfx.select();render();return}
  if(state.phase!=='play'||suppressBoard)return;state.infoProg=null;
  if(state.moving!=null){if(e.target.closest('[data-ghost]')&&lastPtr!=='touch'){build();return}const hx=hexAt(e.clientX,e.clientY);if(hx){state.preview={q:hx.q,r:hx.r};Sfx.hover();render()}return}
  if(e.target.closest('[data-ghost]')){
    if(lastPtr!=='touch'){build();return}
    const hx=hexAt(e.clientX,e.clientY);if(hx&&state.selected!=null){state.preview=previewAt(hx);Sfx.hover();render()}return}
  if(state.selected!=null){const bl=e.target.closest('.bld');if(bl){const b=state.buildings.find(x=>x.id===+bl.dataset.bid);
    if(b&&sameArt(b.key,state.hand[state.selected])&&!CARDS[b.key].ms){state.preview={q:b.cells[0][0],r:b.cells[0][1],up:b.id};Sfx.hover();render();return}}}
  if(e.target.closest('[data-lage]')&&state.selected==null&&state.moving==null){state.hoverTerr=null;state.info=null;state.infoProg='lage';Sfx.select();render();return}  /* 0.9915a: Lage antippen */
  if(state.zl&&state.selected==null&&!e.target.closest('.bld')){const hx=hexAt(e.clientX,e.clientY),k=hx&&hk(hx.q,hx.r),f=k&&(state.zl.gold.includes(k)?'zf:gold':(state.zl.crown===k||(state.zl.crown2||[]).includes(k))?'zf:crown':(lageOn()&&state.lage.area.includes(k))?'lage':null);if(f&&!mkIndex(state.buildings).has(k)){state.hoverTerr=null;state.info=null;state.infoProg=f;Sfx.select();render();return}}
  const tr=e.target.closest('[data-terr]');
  if(tr&&state.selected==null){state.hoverTerr=state.hoverTerr===tr.dataset.terr?null:tr.dataset.terr;state.info=null;Sfx.select();render();return}
  state.hoverTerr=null;
  const cell=e.target.closest('[data-q]'),bld=e.target.closest('.bld');
  if(cell&&state.selected!=null){state.preview=previewAt({q:+cell.dataset.q,r:+cell.dataset.r});Sfx.hover();render();return}
  // 0.80a: Felsen und andere Gelände-Bilder haben kein data-q → Feld über die Position bestimmen (z. B. Sprengmeisterin auf Felsen)
  if(!cell&&!bld&&state.selected!=null){const hx=hexAt(e.clientX,e.clientY);if(hx&&ONBOARD.has(hk(hx.q,hx.r))){state.preview=previewAt(hx);Sfx.hover();render();return}}
  if(bld){const id=+bld.dataset.bid;state.info=state.info===id?null:id;state.selected=null;state.preview=null;Sfx.select();render()}
  else if(cell){state.info=null;render()}});
function selectCard(i){{const ts=tutStep();if(ts&&ts.only&&state.hand[i]!==ts.only){Sfx.deny();tutNudge();return false}}state.msg=null;state.moving=null;state.hover=null;state.hoverTerr=null;state.infoProg=null;if(!affordable(state.hand[i])){Sfx.deny();
    const k=state.hand[i];state.msg=builtUnique(state.buildings,k)?{title:`${CARDS[k].icon} ${CARDS[k].name}`,text:tx('anzeige.gibt_es_nur_einmal_im_zoo_und')}:{title:`${CARDS[k].icon} ${CARDS[k].name}`,text:tx('anzeige.kostet_baupunkte_du_hast_noch',{costOf:costOf(k),bp:state.bp})};
    setTimeout(()=>{state.msg=null;if(state.phase==='play')render()},2600);return false}state.selected=i;state.rot=0;state.info=null;return true}
$('hand').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!fxOn())return;const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;c.style.setProperty('--ry',((fx-.5)*16).toFixed(1)+'deg');c.style.setProperty('--rx',((.5-fy)*14).toFixed(1)+'deg');c.style.setProperty('--gx',(fx*100).toFixed(0)+'%');c.style.setProperty('--gy',(fy*100).toFixed(0)+'%');c.classList.add('tilt')});
$('hand').addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))c.classList.remove('tilt')});
$('hand').addEventListener('click',e=>{if(suppressClick)return;const c=e.target.closest('.card');if(!c||state.phase!=='play')return;const i=+c.dataset.i;if(state.umbT){umbHand(i);return}
  state.moving=null;if(state.selected===i){state.selected=null;state.preview=null}else if(selectCard(i)){Sfx.select();if(state.preview&&state.preview.up!=null)state.preview=null}else{state.selected=null;state.preview=null;state.info=null}render()});
$('hand').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||state.selected!=null||state.phase!=='play')return;const c=e.target.closest('.card');const i=c?+c.dataset.i:null;
  if(i===state.hover)return;state.hover=i;setInfo(infoHtml(null,scoreZoo(state.buildings)))});
$('hand').addEventListener('pointerleave',()=>{if(!state||state.hover==null)return;state.hover=null;if(state.phase==='play')setInfo(infoHtml(hypo(),scoreZoo(state.buildings)))});
$('board').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||state.phase!=='play'||state.selected!=null)return;const t=e.target.closest('[data-terr]');const v=t?t.dataset.terr:null;
  if(v===state.hoverTerr)return;state.hoverTerr=v;setInfo(infoHtml(null,scoreZoo(state.buildings)))});
$('board').addEventListener('pointerleave',()=>{if(!state||!state.hoverTerr)return;state.hoverTerr=null;if(state.phase==='play')setInfo(infoHtml(hypo(),scoreZoo(state.buildings)))});
const rdFree0=()=>!!state&&(state.rdFree!==state.season+'/'+(state.zoo||0)||(runDeck()==='grund'&&state.rdFree2!==state.season+'/'+(state.zoo||0))),rdFree=()=>rdFree0()||mixFree()||(!!state&&(state.rdBonus||0)>0);
function redraw(){if(state.phase!=='play'||winIs('glatteis')||umbBm()||(state.bp<1&&!rdFree())){Sfx.deny();return}{const ts=tutStep();if(ts&&!ts.redraw){Sfx.deny();tutNudge();return}}
  if(state.infoProg!=='redraw'){state.infoProg='redraw';state.moving=null;state.selected=null;state.preview=null;state.info=null;Sfx.select();render();return}
  state.infoProg=null;state.moving=null;if(state.tut)state.tut.redrawn=true;state.discard.push(...state.hand);state.hand=[];if(rdFree0()){const key=state.season+'/'+(state.zoo||0);if(state.rdFree!==key)state.rdFree=key;else state.rdFree2=key}else if(mixFree())state.rdMix=(state.zoo||0)+'/'+state.season+'/'+state.day;else if((state.rdBonus||0)>0)state.rdBonus--;else state.bp-=1;state.undo=[];state.selected=null;state.preview=null;state.hover=null;drawHand(state);Sfx.draw();Sfx.rotate();render()}
$('btnRedraw').addEventListener('click',redraw);
$('money').addEventListener('click',()=>{if(!state||state.phase==='scoring')return;state.infoProg=state.infoProg==='money'?null:'money';state.selected=null;state.preview=null;state.info=null;state.moving=null;Sfx.select();render()});
$('mkBar').addEventListener('click',()=>{if(!state||state.phase!=='play')return;ensureMarket();state.market.seen=true;modal='market';Sfx.shop();render()});
$('info').addEventListener('click',e=>{if(e.target.closest('[data-rexp]')&&state){REXP=!REXP;Sfx.select();render();return}if(e.target.closest('[data-pcflip]')&&state){PCBACK=PCBACK?0:1;try{Sfx.select()}catch(x){}render();return}if(!e.target.closest('[data-det]')||!state)return;if(document.getElementById('detSheet')){detClose();try{Sfx.select()}catch(x){}render();return} /* 0.9908a: ▴ klappt wieder zu */if(detOpen()){try{Sfx.select()}catch(x){}return}DET=!DET;try{localStorage.setItem('zoodeck-det',DET?'1':'0')}catch(x){}Sfx.select();render()});
$('evs').addEventListener('click',e=>{const b=e.target.closest('[data-ev]');if(!b||!state)return;const id=b.dataset.ev;try{state.taskSeen=tasksSig()}catch(x){}
  if(id==='zl'||id==='zoo'){modal='zoo';ZRULES=0;ZOOAUTO=0;Sfx.select();render();return}
  if(id==='kstern'){modal='kstern';Sfx.select();render();return} /* 0.9912a: Kampagnen-Sterne */
  if(id==='peek'){zlPeek();return}
  if(id==='market'){if(state.phase!=='play')return;ensureMarket();state.market.seen=true;modal='market';Sfx.shop();render();return}
  state.infoProg=state.infoProg===id?null:id;state.selected=null;state.preview=null;state.info=null;Sfx.select();render()});
$('progs').addEventListener('click',e=>{const b=e.target.closest('[data-prog],[data-ad]');if(!b)return;const id=b.dataset.prog||b.dataset.ad;
  state.infoProg=state.infoProg===id?null:id;state.selected=null;state.preview=null;state.info=null;Sfx.select();render()});

$('info').addEventListener('click',e=>{{const aw=e.target.closest('[data-ausw]');if(aw){auswilder(+aw.dataset.ausw);return}}{const dm=e.target.closest('[data-dem]');if(dm){const id=+dm.dataset.dem;if(state.demArm!==id){state.demArm=id;Sfx.select();render()}else demolish(id);return}}if(e.target.closest('#btnMoveCancel')){state.moving=null;state.preview=null;Sfx.select();render();return}
  if(!e.target.closest('#btnMove'))return;const b=state.buildings.find(b=>b.id===state.info);if(!b||state.phase!=='play'||state.bp<moveCost()){Sfx.deny();return}
  startMove(b);Sfx.select();render()});
function undo(){if(state.phase==='play'&&state.moving!=null){state.moving=null;state.preview=null;Sfx.select();render();return}
  if(state.phase!=='play'||!state.undo.length){Sfx.deny();return}const u=state.undo.pop(),put=(k,i)=>state.hand.splice(Math.min(i,state.hand.length),0,k);
  if(u.kd)state.kuUsed=0;if(u.t==='build'){zlBuilt(u.key,-1);try{const ub=state.buildings.find(b=>b.id===u.id);if(ub)flBuilt(ub,-1)}catch(e){}state.buildings=state.buildings.filter(b=>b.id!==u.id);if(u.tl){state.money+=u.tl;state.stats.spent-=u.tl}put(u.key,u.hi);state.bp+=u.cost!=null?u.cost:costOf(u.key);if(u.cost===0)state.free1=Math.max(0,(state.free1||0)-1);state.builtToday--}
  else if(u.t==='up'){const b=state.buildings.find(b=>b.id===u.id);if(b){b.lvl=Math.max(1,(b.lvl||1)-1);if(u.ne){b.ed=(b.ed||'').slice(0,-1);if(!b.ed)delete b.ed}if(u.np)delete b.pr;if(u.ok0)b.key=u.ok0}put(u.key,u.hi);state.bp+=u.cost!=null?u.cost:costOf(u.key);if(u.cost===0)state.free1=Math.max(0,(state.free1||0)-1);state.builtToday--}
  else if(u.t==='mv'){const b=state.buildings.find(b=>b.id===u.id);if(b)b.cells=u.cells;state.bp+=u.mc==null?1:u.mc;if(u.fm)state.freeMv=null}
  else if(u.t==='move'){state.buildings.splice(Math.min(u.i,state.buildings.length),0,u.b);for(let i=0;i<u.n;i++){const j=state.discard.lastIndexOf(u.b.key);if(j>=0)state.discard.splice(j,1)}state.bp+=1}
  state.moving=null;state.selected=null;state.preview=null;state.info=null;Sfx.rotate();Sfx.deal(state.hand.length);render()}
/* ---------- zoom ---------- */
function renderMini(){const bw=$('bwrap');bw.classList.toggle('zoomed',!!ZOOM);if(!ZOOM)return;const v=viewNow();
  let g='';for(const[q,r]of BOARD){const[x,y]=px(q,r);g+=`<circle class="mc ${TERR.get(hk(q,r))==='block'?'block':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${SZ*.85}"/>`}
  const m=$('mini');m.setAttribute('viewBox',VB.join(' '));m.innerHTML=g+`<rect class="mv" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="6"/>`}
// Lupe sitzt in einer freien unteren Ecke; ist keine frei, wandert sie in die obere Leiste
function zoomSpot(){return'ab';const br=$('bwrap').getBoundingClientRect(),u=VB[2]/(br.width||1)*42,m=SZ*.9;
  const hit=left=>BOARD.some(([q,r])=>{const[x,y]=px(q,r);return y>VB[1]+VB[3]-u-m&&(left?x<VB[0]+u+m:x>VB[0]+VB[2]-u-m)});
  return!hit(true)?'bl':!hit(false)?'br':'bar'}
let zoomSp='ab';
function placeZoomBtn(){if(!ZOOM)zoomSp=zoomSpot();const b=$('btnZoom'),sp=zoomSp,top=document.querySelector('.top'),bw=$('bwrap');
  if(document.body.classList.contains('land')){const ba=document.querySelector('.boardarea');if(b.parentNode!==ba)ba.appendChild(b);b.className='btn sub zoomab landz'+(ZOOM?' on':'');bw.classList.remove('mini-left');return}  /* 0.9916a: Lupe oben rechts am Brett */
  if(sp==='ab'){const ac=document.querySelector('.boardarea .actions');if(ac&&b.parentNode!==ac)ac.appendChild(b);b.className='btn sub zoomab'+(ZOOM?' on':'')}
  else if(sp==='bar'){if(b.parentNode!==top)top.insertBefore(b,$('btnMute'));b.className='icbtn zoomtop'+(ZOOM?' on':'')}
  else{if(b.parentNode!==bw)bw.insertBefore(b,$('mini'));b.className='zoombtn '+sp}
  bw.classList.toggle('mini-left',sp==='br')}
function toggleZoom(){META.zoomOut=ZOOM?1:0;try{saveMeta()}catch(e){}if(ZOOM){ZOOM=null}else{let f=boardCenter();
    const h=state.phase==='play'?hypo():null;if(h&&h.cells)f=centroid(h.cells);else if(state.info!=null){const b=state.buildings.find(b=>b.id===state.info);if(b)f=centroid(b.cells)}
    ZOOM={cx:f[0],cy:f[1]}}Sfx.rotate();render()}
$('btnZoom').addEventListener('click',e=>{e.stopPropagation();if(PTLONG){PTLONG=false;return}if(state.phase==='scoring')return;toggleZoom()});
// 0.89: Punkte auf der Karte – nach dem Tag 🏆 die 3 stärksten und rot die 3 schwächsten; Lupe gedrückt halten = alle Zahlen
let PTALL=false,PTLONG=false,PTT=null;
$('btnZoom').addEventListener('pointerdown',()=>{clearTimeout(PTT);PTT=setTimeout(()=>{PTALL=true;PTLONG=true;renderPts()},380)});
['pointerup','pointercancel','pointerleave'].forEach(t=>$('btnZoom').addEventListener(t,()=>{clearTimeout(PTT);if(PTALL){PTALL=false;renderPts()}}));
function renderPts(){const bw=$('bwrap');if(!bw||!state)return;let el=$('ptl');if(!el){el=document.createElement('div');el.id='ptl';el.className='ptl';bw.appendChild(el)}
  const on=PTALL||(state.phase==='review'&&state.mode!=='tut');if(!on||!state.buildings.length){el.innerHTML='';return}
  const bs=state.buildings,L=bs.map(b=>{let k={a:0,s:0};try{k=breakdown(b,bs)}catch(e){}const c=b.cells.map(([q,r])=>px(q,r)),x=c.reduce((t,p)=>t+p[0],0)/c.length,y=c.reduce((t,p)=>t+p[1],0)/c.length;return{b,a:k.a,s:k.s,v:k.a+k.s,x,y}}).sort((p,q)=>q.v-p.v);
  el.innerHTML=L.map((o,i)=>{const top=i<3,low=L.length>=8&&i>=L.length-3;if(!PTALL&&!top&&!low)return'';const[x,y]=pct([o.x,o.y]);if(x<-5||x>105||y<-5||y>105)return'';if(!PTALL)return`<span class="pt sym ${top?'top':'lo'}" style="left:${x}%;top:${y}%" title="${fmt(o.a)} B · ${fmt(o.s)} N">${top?'🏆':'▼'}</span>`;return`<span class="pt ${top?'top':low?'lo':''}" style="left:${x}%;top:${y}%">${top?'🏆 ':''}${fmt(o.a)} B · ${fmt(o.s)} N</span>`}).join('');
  // 0.93: Schilder im sichtbaren Bereich halten
  const W=bw.clientWidth,H=bw.clientHeight;for(const sp of el.children){const w=sp.offsetWidth,h=sp.offsetHeight,x=parseFloat(sp.style.left)/100*W,y=parseFloat(sp.style.top)/100*H;const nx=Math.max(w/2+4,Math.min(W-w/2-4,x)),ny=Math.max(h/2+4,Math.min(H-h/2-4,y));if(W&&nx!==x)sp.style.left=nx+'px';if(H&&ny!==y)sp.style.top=ny+'px'}}
// ziehen auf freier Fläche verschiebt den Ausschnitt
let pan=null,panRaf=0;
let PANSPEED=1.5,glide=0,gliding=false;try{PANSPEED=+localStorage.getItem('zoodeck-pan')||1.5}catch(e){}
// beim Schieben wird nur der Ausschnitt versetzt, das Gelände wird erst am Ende neu gezeichnet
function panView(){$b().setAttribute('viewBox',viewNow().join(' '));renderMini();$('fxh').style.visibility='hidden'}
function panDone(){gliding=false;$('fxh').style.visibility='';render()}
$('board').addEventListener('pointerdown',e=>{if(state.phase==='scoring'||e.target.closest('[data-ghost]'))return;if(gliding){cancelAnimationFrame(glide);panDone()}
  pan={x0:e.clientX,y0:e.clientY,cx:ZOOM?ZOOM.cx:0,cy:ZOOM?ZOOM.cy:0,s0:SHIFT,sx0:SHX,moved:false,lx:e.clientX,ly:e.clientY,lt:performance.now(),vx:0,vy:0}});
document.addEventListener('pointermove',e=>{if(!pan)return;const dx=e.clientX-pan.x0,dy=e.clientY-pan.y0;
  if(!pan.moved&&Math.hypot(dx,dy)<7)return;pan.moved=true;e.preventDefault();const sc=viewNow()[2]/($b().getBoundingClientRect().width||1)*PANSPEED;
  const now=performance.now(),dtm=Math.max(1,now-pan.lt);pan.vx=(e.clientX-pan.lx)/dtm;pan.vy=(e.clientY-pan.ly)/dtm;pan.lx=e.clientX;pan.ly=e.clientY;pan.lt=now;
  if(ZOOM){ZOOM.cx=pan.cx-dx*sc;ZOOM.cy=pan.cy-dy*sc}else{SHIFT=pan.s0+dy*sc;SHX=pan.sx0+dx*sc}
  if(!panRaf)panRaf=requestAnimationFrame(()=>{panRaf=0;if(pan)panView()})},{passive:false});
function endPan(){if(!pan)return;const p=pan;pan=null;if(!p.moved)return;suppressBoard=true;setTimeout(()=>suppressBoard=false,0);
  // Schwung: gleitet nach dem Loslassen kurz weiter
  if(!ZOOM||reduced||performance.now()-p.lt>80){panDone();return}let vx=p.vx,vy=p.vy,last=performance.now();gliding=true;
  const step=now=>{if(!ZOOM||pan){panDone();return}const dtm=now-last;last=now;const sc=viewNow()[2]/($b().getBoundingClientRect().width||1)*PANSPEED;
    ZOOM.cx-=vx*dtm*sc;ZOOM.cy-=vy*dtm*sc;vx*=.92;vy*=.92;panView();if(Math.hypot(vx,vy)>.03)glide=requestAnimationFrame(step);else panDone()};glide=requestAnimationFrame(step)}
$('board').addEventListener('dblclick',e=>{if(ZOOM||!state||state.selected!=null||state.moving!=null||(!SHIFT&&!SHX))return;SHIFT=0;SHX=0;Sfx.select();render()});
document.addEventListener('pointerup',endPan);document.addEventListener('pointercancel',endPan);
// beim Ziehen einer Karte oder der Vorschau an den Rand scrollt der Ausschnitt mit
function edgeScroll(x,y){if(!ZOOM)return false;const r=$b().getBoundingClientRect(),m=38,step=viewNow()[2]*.11;let dx=0,dy=0;
  if(x<r.left+m&&x>r.left-m)dx=-step;else if(x>r.right-m&&x<r.right+m)dx=step;if(y<r.top+m&&y>r.top-m)dy=-step;else if(y>r.bottom-m&&y<r.bottom+m)dy=step;
  if(!dx&&!dy)return false;ZOOM.cx+=dx;ZOOM.cy+=dy;return true}

/* ---------- input: move the preview with a finger or the mouse ---------- */
let gdrag=null,suppressBoard=false;
$('board').addEventListener('pointerdown',e=>{if(state.phase!=='play'||!selKey()||!state.preview||!e.target.closest('[data-ghost]'))return;
  const lift=e.pointerType==='touch'?44:0,hx=hexAt(e.clientX,e.clientY);if(!hx)return;const tb=upTarget();
  gdrag={dq:tb?0:state.preview.q-hx.q,dr:tb?0:state.preview.r-hx.r,x0:e.clientX,y0:e.clientY,active:false,lift,last:null}});
document.addEventListener('pointermove',e=>{if(!gdrag)return;
  if(!gdrag.active){if(Math.hypot(e.clientX-gdrag.x0,e.clientY-gdrag.y0)<7)return;gdrag.active=true}
  e.preventDefault();if(edgeScroll(e.clientX,e.clientY-gdrag.lift)){gdrag.last=null;render()}const hx=hexAt(e.clientX,e.clientY-gdrag.lift);if(!hx)return;const key=hk(hx.q,hx.r);
  if(key!==gdrag.last){gdrag.last=key;const p=previewAt(hx,gdrag.dq,gdrag.dr);if(p&&p.up==null&&upTarget()){p.q=hx.q;p.r=hx.r}state.preview=p;Sfx.hover();render()}},{passive:false});
function endGdrag(){if(!gdrag)return;if(gdrag.active){suppressBoard=true;setTimeout(()=>suppressBoard=false,0)}gdrag=null}
document.addEventListener('pointerup',endGdrag);document.addEventListener('pointercancel',endGdrag);
// 0.63a: Zoom mit zwei Fingern (stufenlos ×1 bis ×2,5, auf die Fingermitte) und Mausrad; die Lupe springt weiter zwischen ×1 und ×1,5
const ZMAX=2.5,PTRS=new Map();let pinch=null;
const svgPt=(x,y)=>{const sv=$b();if(!sv.getScreenCTM)return null;const m=sv.getScreenCTM();if(!m)return null;const p=sv.createSVGPoint();p.x=x;p.y=y;return p.matrixTransform(m.inverse())};
function zoomAt(f,x,y){if(!state)return;const W=svgPt(x,y);f=Math.max(1,Math.min(ZMAX,f));
  if(f<1.03){if(ZOOM){ZOOM=null;SHIFT=0;SHX=0}}else{if(!ZOOM){const vb=viewNow();ZOOM={cx:vb[0]+vb[2]/2,cy:vb[1]+vb[3]/2}}ZOOM.f=+f.toFixed(3)}
  VNC=null;$b().setAttribute('viewBox',viewNow().join(' '));if(ZOOM&&W){const W2=svgPt(x,y);if(W2){ZOOM.cx+=W.x-W2.x;ZOOM.cy+=W.y-W2.y}}panView()}
function zoomSave(){META.zoomOut=ZOOM?0:1;try{saveMeta()}catch(e){}}
$('board').addEventListener('pointerdown',e=>{PTRS.set(e.pointerId,[e.clientX,e.clientY]);if(PTRS.size===2&&state&&state.phase!=='scoring'){const[a,b]=[...PTRS.values()];pan=null;gdrag=null;if(gliding){cancelAnimationFrame(glide);gliding=false}
  pinch={d0:Math.hypot(a[0]-b[0],a[1]-b[1])||1,f0:ZOOM?(ZOOM.f||ZF):1};suppressBoard=true}},true);
document.addEventListener('pointermove',e=>{if(!PTRS.has(e.pointerId))return;PTRS.set(e.pointerId,[e.clientX,e.clientY]);if(!pinch||PTRS.size<2)return;e.preventDefault();const[a,b]=[...PTRS.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  zoomAt(pinch.f0*d/pinch.d0,(a[0]+b[0])/2,(a[1]+b[1])/2)},{passive:false});
const ptrUp=e=>{PTRS.delete(e.pointerId);if(pinch&&PTRS.size<2){pinch=null;pan=null;zoomSave();render();setTimeout(()=>suppressBoard=false,60)}};
document.addEventListener('pointerup',ptrUp);document.addEventListener('pointercancel',ptrUp);
$('board').addEventListener('wheel',e=>{if(!state||state.phase==='scoring')return;e.preventDefault();const f0=ZOOM?(ZOOM.f||ZF):1;zoomAt(f0*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY);clearTimeout(zoomAt.t);zoomAt.t=setTimeout(()=>{zoomSave();render()},250)},{passive:false});
/* ---------- input: drag & drop ---------- */
let drag=null,dragEl=null;
$('hand').addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||state.phase!=='play'||e.button>0)return;
  if(!affordable(state.hand[+c.dataset.i]))return;
  drag={i:+c.dataset.i,x0:e.clientX,y0:e.clientY,active:false,touch:e.pointerType!=='mouse',last:null}});
document.addEventListener('pointermove',e=>{if(!drag)return;
  if(!drag.active){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;drag.active=true;
    if(state.selected!==drag.i)selectCard(drag.i);state.preview=null;
    const k=state.hand[drag.i];dragEl=document.createElement('div');dragEl.className='dragimg';dragEl.innerHTML=`${CARDS[k].icon}${miniShape(k,state.rot)}`;document.body.appendChild(dragEl);
    Sfx.select();render()}
  e.preventDefault();
  const y=e.clientY-(drag.touch?56:0);dragEl.style.left=e.clientX+'px';dragEl.style.top=y+'px';
  if(edgeScroll(e.clientX,y)){drag.last=null;render()}const hx=hexAt(e.clientX,y),key=hx?hk(hx.q,hx.r):null;dragEl.style.opacity=hx?'0':'1';
  if(key!==drag.last){drag.last=key;state.preview=previewAt(hx);if(hx)Sfx.hover();render()}},{passive:false});
function endDrag(){if(!drag)return;const d=drag;drag=null;if(dragEl){dragEl.remove();dragEl=null}
  if(d.active){suppressClick=true;setTimeout(()=>suppressClick=false,0);render()}}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);

function rotate(){if(state.phase!=='play'||!selKey()||costOf(selKey())<2||upTarget())return;state.rot=(state.rot+1)%6;Sfx.rotate();render()}
$('btnRot').addEventListener('click',rotate);
$('btnDem').addEventListener('click',()=>{const id=state&&state.info;if(id==null)return;if(state.demArm!==id){state.demArm=id;Sfx.select();render()}else demolish(id)});
const undoOk=()=>{const ts=tutStep();if(ts&&tutGuided()&&state.moving==null&&!ts.undo){Sfx.deny();tutNudge();return false}return true};
$('btnUndo').addEventListener('click',()=>{if(undoOk())undo()});
document.addEventListener('keydown',e=>{if(!state||screen)return;if(e.key==='r'||e.key==='R')rotate();if((e.key==='z'||e.key==='Z')&&state.phase==='play'&&undoOk())undo();if(e.key==='Enter'&&state.phase==='play')build();if(e.key==='Enter'&&state.phase==='review'){state.info=null;endDay()}if(e.key==='Escape'){if(modal!=='inspPick')modal=null;state.moving=null;render()}});
$('btnBuild').addEventListener('click',()=>{if(state.phase==='play'&&state.moving==null&&state.selected==null&&state.info!=null){const b=state.buildings.find(x=>x.id===state.info);if(b&&state.bp>=1){startMove(b);Sfx.select();render()}else Sfx.deny();return}build()});
$('btnEnd').addEventListener('click',()=>{if(state.phase==='review'){state.info=null;endDay();return}if(state.phase!=='play')return;if(tutStep()&&!tutStep().end){Sfx.deny();tutNudge();return}if(!state.mwOk&&!gRun()&&(state.spec||[]).length){try{const r=scoreZoo(state.buildings),inc=dayIncome(r.A,r.S,state.money);if(lohnOn()&&inc.lohn>0&&state.money+inc.total<inc.lohn){state.mwInc=inc.total;state.mwLohn=inc.lohn;modal='mwarn';Sfx.deny&&Sfx.deny();render();return}}catch(e){}}state.mwOk=false;ZPREV=ZOOM;ZSH=[SHIFT,SHX];ZOOM=null;SHIFT=0;SHX=0;state.moving=null;
  state.discard.push(...state.hand);state.hand=[];state.hover=null;state.selected=null;state.preview=null;state.info=null;state.infoProg=null;startScoring()});
$('btnMute').addEventListener('click',()=>{Sfx.muted=!Sfx.muted;try{localStorage.setItem('zoodeck-muted',Sfx.muted?'1':'0')}catch(e){}if(!Sfx.muted){Sfx.init();Sfx.select()}render()});
$('btnHelp').addEventListener('click',()=>{helpOpen=false;modal='help';render()});
// 0.94a: Sprechblase für Schilder mit data-tip (Tages-Zeile); Tipp daneben schließt
document.addEventListener('click',e=>{const old=document.getElementById('tipBub'),t=e.target&&e.target.closest&&e.target.closest('[data-tip]');if(old)old.remove();if(!t||(old&&old._t===t))return;const d=document.createElement('div');d.id='tipBub';d._t=t;d.textContent=t.dataset.tip;document.body.appendChild(d);const q=t.getBoundingClientRect(),w=d.offsetWidth;d.style.left=Math.max(8,Math.min(innerWidth-w-8,q.left+q.width/2-w/2))+'px';d.style.top=(q.bottom+6+d.offsetHeight>innerHeight?q.top-d.offsetHeight-6:q.bottom+6)+'px'},true);
$('btnProf').addEventListener('click',()=>{if(!profOn())return;PROFT='lauf';modal='prof';try{Sfx.select()}catch(e){}render()}); // 0.93a
$('btnDeck').addEventListener('click',()=>{modal='deck';render()});
document.addEventListener('click',()=>{if(state&&state.phase==='scoring')fast=true},true);
let rsT=null;addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(()=>{const o=ROT;computeView();if(o!==ROT&&state&&!screen&&state.phase!=='scoring')render()},150)});

// 0.93: Umziehen einmal am Tag gratis (außer im Tutorial); Abreißen 1 BP, Karte zurück ins Deck
const winIs=id=>!!(state&&state.zl&&state.zl.insp===id&&seOf(state.season)&&seOf(state.season).winter);
const dayKeyNow=()=>(state.zoo||0)+'/'+state.season+'/'+state.day;
const moveCost=()=>winIs('glatteis')?99:umbUz()?0:hasSpec('umzug')||state.freeMv!==dayKeyNow()?0:1;
function demolish(id){const b=state.buildings.find(x=>x.id===id);if(!b||state.phase!=='play'||CARDS[b.key].ms||state.bp<1){Sfx.deny();return}
  state.buildings=state.buildings.filter(x=>x!==b);state.bp-=1;
  state.undo=[];state.info=null;state.demArm=null;state.terr=[...TERR];Sfx.till&&Sfx.till();render()}
function build(){const h=hypo();if(!h||!h.ok||state.phase!=='play')return;if(h.noTal){Sfx.deny();return}if(typeof tutPvLock==='function'&&tutPvLock()){Sfx.deny();return}const bon0=state.zl?{v:vielfalt(state.buildings).f,p:zlPurity(state.buildings,mkIndex(state.buildings)).n}:null;
  if(h.move){const mc=moveCost(),fm=mc===0&&!hasSpec('umzug');if(state.bp<mc){Sfx.deny();return}if(fm)state.freeMv=dayKeyNow();state.undo.push({t:'mv',id:h.move.id,cells:h.move.cells,mc,fm});h.move.cells=h.cells;state.bp-=mc;state.moving=null;state.preview=null;state.info=null;Sfx.build();render();return}const key=state.hand[state.selected],hi=state.selected,cst=costOf(key),kd=kuDisc(key)?1:0;
  let fxId=null;if(h.up){fxId=h.up.id;h.up.lvl=(h.up.lvl||1)+1;const ne=CARDS[key].ed||null;if(ne)h.up.ed=(h.up.ed||'')+ne;const np=CARDS[key].pr&&!h.up.pr?CARDS[key].pr:null;if(np)h.up.pr=np;const ok0=h.up.key;h.up.key=upFdKey(ok0,key);state.undo.push({t:'up',id:h.up.id,key,hi,ne,np,ok0,cost:cst,kd})}
  else{const id=state.nextId++;fxId=id;const ed=CARDS[key].ed,pr=CARDS[key].pr,nb0={id,key:bldK(key),cells:h.cells,lvl:1};if(ed)nb0.ed=ed;if(pr)nb0.pr=pr;if(CARDS[key].cat==='gehege'&&CARDS[key].hab==='gebirge'&&h.cells.some(([q,r])=>TERR.get(hk(q,r))==='block'||DIRS.some(([a,c])=>TERR.get(hk(q+a,r+c))==='block')))nb0.fels=1;state.buildings.push(nb0);if(h.tl){state.money-=h.tl;state.stats.spent+=h.tl}zlBuilt(key,1);try{flBuilt(nb0,1)}catch(e){}try{grwBuilt(baseK(key))}catch(e){}state.undo.push({t:'build',id,key,hi,cost:cst,kd,tl:h.tl||0})}
  state.bp-=cst;if(kd)state.kuUsed=1;if(!cst)state.free1=(state.free1||0)+1;state.hand.splice(hi,1);state.builtToday++;{let rk=0;for(const[q,r]of h.cells)if(TERR.get(hk(q,r))==='block'){TERR.delete(hk(q,r));rk++}if(rk){state.terr=[...TERR];state.undo=[];if(Math.random()<chance(.25)){state.money+=GELD.fossil;state.stats.earned+=GELD.fossil;state.bannerQ=(state.bannerQ||[]).concat([[tx('anzeige.fossil_gefunden'),tx('anzeige.unter_dem_felsen_lag_ein',{fossil:GELD.fossil})]])}}}try{discover92()}catch(e){} // gebaute Karten sind verbraucht
  state.mileSeen=state.mileSeen||{};for(const t in MILE){const M=MILE[t];if((state.miles||{})[t]||state.mileSeen[t]||mileCount(state.buildings,t)<M.n)continue;state.mileSeen[t]=1;
    mbanner(`<b>🏅 Meilenstein!</b><span>${tx('anzeige.verschiedene_morgen_frueh',{n:M.n,label:M.label})}</span>`);Sfx.combo();setTimeout(()=>sparks(boardCenter(),14),60)}
  if(bon0)try{const v=vielfalt(state.buildings),pu=zlPurity(state.buildings,mkIndex(state.buildings)),fx=f=>'×'+String(+f.toFixed(2)).replace('.',','),L=[];  /* 0.9918a: Vielfalt und Reinheit im selben Bau = eine Meldung */
    if(v.f>bon0.v)L.push([`🎨 Vielfalt${bon0.v>1?' steigt':''}!`,`${tx('anzeige.alle_lebensraeume_je_arten',{lvl:v.lvl,fx:fx(v.f),w:pu.n>=PURN&&purF(pu.n)>=v.f?` ${tx('anzeige.deine_reinheit_ist_gerade')}`:''})}`]);
    if(pu.n>bon0.p&&pu.n>=PURN)L.push([`🧬 Reinheit${bon0.p>=PURN?' steigt':''}!`,`${tx('anzeige.verschiedene_arten_zusammen',{n:pu.n,label:HAB[pu.hab].label,fx:fx(purF(pu.n)),w:v.f>purF(pu.n)?` ${tx('anzeige.deine_vielfalt_ist_gerade')}`:''})}`]);
    if(L.length){mbanner(`<b>${L.map(x=>x[0]).join(' ')}</b>${L.map(x=>`<span>${x[1]}</span>`).join('')}`,L.length>1?'mb2':'');Sfx.combo();setTimeout(()=>{try{sparks(boardCenter(),14)}catch(e){}},60)}}catch(e){}
  state.selected=null;state.preview=null;state.info=null;Sfx.build();render();fxDrop(fxId);flushBanners()}

/* ---------- scoring ---------- */
async function startScoring(){if(!state)return;state._scM=0;try{await startScoring0()}catch(e){logErr('Auszählen',e);if(!state)return;
  if(!state._scM&&state.phase==='scoring'){try{await startScoring0(1);showErr(tx('anzeige.beim_auszaehlen_ist_ein'));return}catch(e2){logErr('Auszählen (2. Versuch)',e2)}}
  if(state&&state.phase==='scoring'){state.phase='review';try{render()}catch(e3){logErr('Anzeige nach Auszählen',e3)}}showErr(tx('anzeige.fehler_beim_auszaehlen_bitte'))}}
/* ---------- 0.9914a: Auszählung als Kettenreaktion ----------
   Für Gebäude mit mindestens einem ×-Faktor: Grundwert, Nachbar-Plus, dann je Faktor ein Schritt (Daten aus breakdown wie im Detail-Fenster detCalc).
   Höchstens CHMAX Schritte, der Rest als ein Schild; die Summe der Schritte ist genau der Endwert des Gebäudes (st.a/st.s). Ohne Faktor: null (alter Weg). */
const CHMAX=6,CHTOP=3;let CHLAST=[];
function chainSteps(b,bs,st){let bd;try{bd=breakdown(b,bs)}catch(e){return null}
  const isF=p=>(p.fa!=null&&p.fa!==1)||(p.fs!=null&&p.fs!==1);if(!bd||!bd.parts.some(isF))return null;
  const out=[{k:'g',t:'',l:'',a:bd.a0||0,s:bd.s0||0}];let plus=null;
  for(const p of bd.parts){const da=p.a||0,ds=p.s||0;
    if(!isF(p)){if(!da&&!ds)continue;if(!plus){plus={k:'p',t:'',l:'',a:0,s:0};out.push(plus)}plus.a+=da;plus.s+=ds;continue}
    plus=null;const fa=p.fa!=null&&p.fa!==1?p.fa:null,fs=p.fs!=null&&p.fs!==1?p.fs:null;
    out.push({k:'f',t:fa!=null&&fs!=null&&fa===fs?'×'+fF(fa):[fa!=null?'×'+fF(fa)+' B':'',fs!=null?'×'+fF(fs)+' N':''].filter(Boolean).join(' '),l:String(p.label||'').replace(/\s*×\d+(?:,\d+)?(?:\s*[BN])?\s*$/,''),a:da,s:ds})}
  if(out.length>CHMAX){const rest=out.splice(CHMAX-1);out.push({k:'f',t:rest.map(x=>x.t).filter(Boolean).join(' '),l:rest.length+' weitere',a:rest.reduce((n,x)=>n+x.a,0),s:rest.reduce((n,x)=>n+x.s,0)})}
  const sa=out.reduce((n,x)=>n+x.a,0),ss=out.reduce((n,x)=>n+x.s,0);if(st&&(sa!==st.a||ss!==st.s)){const L=out[out.length-1];L.a+=st.a-sa;L.s+=st.s-ss}
  return out}
async function chainAnim(b,c,ch,A0,S0,bs,byId,dt,quick){const fh=$('fxh');fh.querySelectorAll('.chval,.chlab').forEach(e=>e.remove());const [lx,ly]=pct(c),val=document.createElement('span');val.className='chval';val.style.left=lx+'%';val.style.top=ly+'%';fh.appendChild(val);fxClamp(val,lx,ly);
  let ca=0,cs=0,lab=null;const show=()=>{val.innerHTML=[ca?`<b class="a">${ca} B</b>`:'',cs?`<b class="s">${cs} N</b>`:''].filter(Boolean).join(' ')||'0'};
  for(const[k,x]of ch.entries()){ca+=x.a;cs+=x.s;if(quick())continue;show();val.classList.remove('chb');void val.offsetWidth;val.classList.add('chb');
    if(x.k!=='g'){fh.querySelectorAll('.chlab').forEach(e=>e.remove());lab=document.createElement('span');lab.className='chlab '+x.k;lab.innerHTML=x.k==='p'?bTxt(x.a,x.s):`<b>${x.t}</b>${x.l?`<i>${esc(x.l)}</i>`:''}`;lab.style.left=lx+'%';lab.style.top=Math.max(4,ly-7)+'%';fh.appendChild(lab);fxClamp(lab,lx,Math.max(4,ly-7));const L0=lab;setTimeout(()=>L0.remove(),Math.max(600,dt*1.6))}
    if(x.k==='p'){try{const fx=$('fxl');for(const src of sourcesOf(b,bs)){if(src.da+src.ds<=0||!byId[src.id])continue;const n=centroid(byId[src.id].cells);fx.insertAdjacentHTML('beforeend',`<line class="link flash" x1="${n[0]}" y1="${n[1]}" x2="${c[0]}" y2="${c[1]}"/>`)}setTimeout(()=>fx.querySelectorAll('.flash').forEach(l=>l.remove()),Math.max(600,dt*1.5))}catch(e){}}
    try{if(x.k==='f')Sfx.mult(Math.min(k,5));else Sfx.bonus(k,ch.length,k)}catch(e){}
    setCounters(Math.max(0,A0+ca),Math.max(0,S0+cs));if(x.a)bump('cA');if(x.s)bump('cS');await wait(dt)}
  setTimeout(()=>{val.remove();if(lab)lab.remove()},quick()?0:Math.min(650,dt*3))}
async function startScoring0(retry){state.phase='scoring';fast=!!retry;if(!retry)try{rollLuck()}catch(e){console.warn(e)}render();{const L=LK();if(L&&L.spec.wb&&!reduced)setTimeout(()=>hopTeam('wettbuero','🪙×2'),200)}
  const bs=state.buildings,r=scoreZoo(bs),byId=Object.fromEntries(bs.map(b=>[b.id,b]));let a=0,s=0,i=0;
  setCounters(0,0,0);$('tLabel').textContent=tx('anzeige.tag',{w:state.day+1});
  const quick=()=>fast||reduced;
  // Gesamtdauer gedeckelt: große Zoos zählen schneller, zum Ende hin zieht das Tempo an
  const N=Math.max(1,r.steps.length),budget=SCFAST?1400:2800,base=Math.max(SCFAST?28:45,Math.min(SCFAST?220:340,budget/N));
  const dt=()=>quick()?0:base*(1.3-.6*i/N);
  const posOf=st=>{const sr=sourcesOf(byId[st.id],bs),p=cnt(sr,x=>x.da+x.ds>0),n=cnt(sr,x=>x.da+x.ds<0);return n>p?0:p};
  const maxPos=Math.max(0,...r.steps.map(posOf));let paused=false;
  /* 0.9914a: Ketten vorab (nur mit Effekten), Zusatz-Budget etwa 2,2 s über alle Ketten-Schritte verteilt */
  const CH=new Map();if(!quick()&&fxStrong())for(const st of r.steps){const b=byId[st.id];if(!b||(state.zl&&!st.a&&!st.s&&zlDead(b,bs)))continue;if(!isCat(b,'gehege'))continue;const x=chainSteps(b,bs,st);if(x)CH.set(st.id,x)}
  /* 0.9915a: Kette nur für die 3 besten Gehege des Tages (nach B + N), alle anderen zählen wie vorher */
  if(CH.size>CHTOP){const ids=[...CH.keys()].map(id=>{const st=r.steps.find(x=>x.id===id);return[id,(st.a||0)+(st.s||0)]}).sort((x,y)=>y[1]-x[1]).slice(CHTOP).map(x=>x[0]);for(const id of ids)CH.delete(id)}CHLAST=[...CH.keys()];
  const CS=[...CH.values()].reduce((n,x)=>n+x.length,0),chB=Math.max(SCFAST?700:1400,(SCFAST?2500:5000)-base*(N-CH.size)),chDt=CS?Math.max(SCFAST?25:45,Math.min(SCFAST?170:340,chB/CS)):0; /* 0.9914a: Gebäude-Teil etwa 5 s; Ketten bekommen, was die schnellen Gebäude übrig lassen */
  // Zähler heizen sich auf, je näher das Tagesergebnis ans Saisonziel kommt
  const tgt=seOf(state.season).target,ctr=document.querySelector('.counters');let heat=0;
  const setHeat=v=>{const hNow=quick()?0:v>=tgt?4:v>=tgt*.4?3:v>=tgt*.2?2:v>=tgt*.1?1:0;if(hNow===heat)return;const up=hNow>heat;heat=hNow;Sfx.heat=heat;ctr.classList.remove('h1','h2','h3','h4');if(heat)ctr.classList.add('h'+heat);
    if(up&&heat===3)fxShake(1);if(up&&heat===4)fxShake(3);
    if(heat===4){const z=document.createElement('div');z.className='blazefx';document.body.appendChild(z);setTimeout(()=>z.remove(),950);Sfx.sparkle()}};
  await wait(quick()?0:350);
  if(state.vline&&hasSpec('vermesser')&&!quick()){try{const fx=$('fxl'),L=state.vline.filter(k=>ONBOARD.has(k));L.forEach((k,i)=>{const[q,r]=k.split(',').map(Number),[x,y]=px(q,r);fx.insertAdjacentHTML('beforeend',`<polygon class="vsweep" style="animation-delay:${(i*.05).toFixed(2)}s" points="${hexPts(x,y,SZ*.95)}" pointer-events="none"/>`)});try{Sfx.sparkle()}catch(e){}await wait(Math.min(900,L.length*50+250));setTimeout(()=>fx.querySelectorAll('.vsweep').forEach(e=>e.remove()),1300)}catch(e){}}
  for(const st of r.steps){if(state.zl&&!st.a&&!st.s&&zlDead(byId[st.id],bs)){i++;continue}const b=byId[st.id],c=centroid(b.cells),el=$b().querySelector(`[data-bid="${st.id}"]`);
    if(el&&quick()){el.classList.remove('pulse');el.getBoundingClientRect();el.classList.add('pulse')}
    if(state.tfeld&&hasSpec('tagesfeld')&&!quick()&&b.cells.some(([q,r])=>hk(q,r)===state.tfeld)){const[lx,ly]=pct(c),lab=document.createElement('span');lab.className='combo luck';lab.style.left=lx+'%';lab.style.top=ly+'%';lab.textContent='⭐ ×3!';$('fxh').appendChild(lab);fxClamp(lab,lx,ly);setTimeout(()=>lab.remove(),1500);try{Sfx.combo();sparks(c,22)}catch(e){}await wait(320)}
    if(st.luck&&!quick()){const[lx,ly]=pct(c),lab=document.createElement('span');lab.className='combo luck';lab.style.left=lx+'%';lab.style.top=ly+'%';lab.textContent=st.luck;$('fxh').appendChild(lab);fxClamp(lab,lx,ly);setTimeout(()=>lab.remove(),1500);try{Sfx.combo();sparks(c,16)}catch(e){}await wait(280)}
    if(!quick()){try{const ix=mkIndex(bs),act=vsActive(b,bs,ix),vv=act?nbrs(b,ix).filter(n=>n.key===act).slice(0,1):[];if(vv.length){const t=vv.map(n=>{const h=verstHit(n.key,K(b));return n.key==='scheinwerfer'?'×2,5':(h.match(/×\d+(?:,\d+)?(?: [BN])?/)||[''])[0]}).filter(Boolean).join(' ');if(t){const[lx,ly]=pct(c),lab=document.createElement('span');lab.className='combo vst';lab.style.left=lx+'%';lab.style.top=ly+'%';lab.textContent='⚡ '+t;$('fxh').appendChild(lab);fxClamp(lab,lx,ly);setTimeout(()=>lab.remove(),1100);await wait(160)}}}catch(e){}} // 0.90a: Promi-Verstärker blitzt auf
    {const srcs=sourcesOf(b,bs),pos=cnt(srcs,x=>x.da+x.ds>0),neg=cnt(srcs,x=>x.da+x.ds<0),bad=neg>pos,tier=bad?0:Math.min(4,pos);if(!bad)state.stats.combo=Math.max(state.stats.combo||0,pos);{const S=state.sc=state.sc||{},e=S[b.id]=S[b.id]||{a:0,s:0,p:0,k:b.key};e.a+=Math.max(0,st.a);e.s+=Math.max(0,st.s);if(!bad&&pos>e.p){e.p=pos;e.src=srcs.filter(x=>x.da+x.ds>0&&byId[x.id]).map(x=>byId[x.id].key)}}
      if(el&&!quick()&&fxStrong()&&tier===4){await wait(70)}
      if(el&&!quick()){el.parentNode.appendChild(el);el.style.setProperty('--s',[1.08,1.16,1.3,1.45,1.7][tier]);if(fxStrong()&&tier>=3){if(tier===4)fxPunch(c,1.08);fxBurst(c,tier===4?40:16);if(tier===4)Sfx.boom&&Sfx.boom()}el.classList.remove('pulse','pop','popbig');el.classList.add(tier===4?'popbig':'pop');
        if(bad||tier>0){const f=document.createElementNS('http://www.w3.org/2000/svg','g');f.setAttribute('class','fxfill '+(bad?'neg':'t'+tier));f.innerHTML=shapeSvg(b.cells).replace(/<path[^>]*\/>/,'');el.appendChild(f)}
        const[rx,ry]=c,big=b.cells.length>1,ring=d=>`<polygon class="ring ${tier>=3?'hot':''}" style="animation-delay:${d}s" points="${hexPts(rx,ry,SZ*(big?1.6:1.1))}"/>`;
        if(tier===2)$('fxl').insertAdjacentHTML('beforeend',ring(0));
        if(tier>=3)$('fxl').insertAdjacentHTML('beforeend',ring(0)+ring(.18));
        if(tier===3){sparks(c,8);Sfx.sparkle()}
        if(tier===4){let rays='';for(let i=0;i<12;i++){const an=i/12*Math.PI*2;rays+=`<line x1="${(rx+Math.cos(an)*SZ*.9).toFixed(1)}" y1="${(ry+Math.sin(an)*SZ*.9).toFixed(1)}" x2="${(rx+Math.cos(an)*SZ*3.4).toFixed(1)}" y2="${(ry+Math.sin(an)*SZ*3.4).toFixed(1)}"/>`}
          $('fxl').insertAdjacentHTML('beforeend',`<g class="rays">${rays}</g>`+ring(.36));fxShake(2);sparks(c,14);setTimeout(()=>sparks(c,10),260);Sfx.combo()}
        if(tier>=2){const[lx,ly]=pct(c),lab=document.createElement('span');lab.className='combo '+(tier===4?'max':'');lab.style.left=lx+'%';lab.style.top=ly+'%';lab.textContent=tier===4?`KOMBO ×${pos}!`:`×${pos}`;$('fxh').appendChild(lab);fxClamp(lab,lx,ly);setTimeout(()=>lab.remove(),tier===4?1500:900)}
        }}
    a+=st.a;s+=st.s;{const e=state.stats.cards[b.key]=state.stats.cards[b.key]||{a:0,s:0};e.a+=st.a;e.s+=st.s}
    if(!quick()){{const mx=N>24?1:N>14?2:4;if(st.a>0)fxFly(c,'cA','a',Math.min(mx,1+Math.floor(Math.log10(st.a+1))));if(st.s>0)fxFly(c,'cS','s',Math.min(mx,1+Math.floor(Math.log10(st.s+1))))}}
    const ch=CH.get(st.id);if(ch&&!quick())await chainAnim(b,c,ch,a,s,bs,byId,chDt,quick);
    if(!ch){const bg=fxStrong()&&!quick()&&posOf(st)>=2?' big':'';if(st.a)floatAt(c,(st.a>0?'+':'−')+Math.abs(st.a)+' B',(st.a>0?'a':'a neg')+bg);
    if(st.s)floatAt(c,(st.s>0?'+':'−')+Math.abs(st.s)+' N',(st.s>0?'s':'s neg')+bg)}
    if(!quick()&&N<=30){try{const ix=mkIndex(bs),nb=nbrs(b,ix);for(const id of teamAct()){const S=SPEC[id];if(S&&S.per&&S.per(b,CARDS[b.key],nb,bs))twitchTeam(id)}}catch(e){}}
    if(!quick()&&!ch){Sfx.chip(i,r.steps.length,st.a!==0,st.s!==0);const fx=$('fxl');let k=0;
      for(const src of sourcesOf(b,bs)){const n=centroid(byId[src.id].cells),neg=src.da+src.ds<0;
        fx.insertAdjacentHTML('beforeend',`<line class="link flash ${neg?'neg':''}" x1="${n[0]}" y1="${n[1]}" x2="${c[0]}" y2="${c[1]}"/>`);
        const[x,y]=pct(n),bd=document.createElement('span');bd.className='badge flash'+(neg?' neg':'');bd.style.left=x+'%';bd.style.top=y+'%';bd.innerHTML=bTxt(src.da,src.ds);$('fxh').appendChild(bd);
        setTimeout(()=>bd.remove(),1000);if(neg)Sfx.neg();else Sfx.bonus(i,r.steps.length,k++)}
      setTimeout(()=>fx.querySelectorAll('.flash').forEach(l=>l.remove()),950)}
    setCounters(Math.max(0,a),Math.max(0,s));setHeat(Math.max(0,a)*Math.max(0,s));if(st.a)bump('cA');if(st.s)bump('cS');i++;await wait(ch?0:dt())}
  const MS=r.mults.reduce((n,m)=>n+(m.ma?1:0)+(m.ms?1:0),0);let mk=0;const mfac=()=>{let tot=0;for(let j=0;j<MS;j++)tot+=Math.max(.25,Math.pow(.8,j));return Math.max(.25,Math.pow(.8,mk))*Math.min(1,(SCFAST?2000:3500)/((SCFAST?600:1050)*tot))};
  let mi=0;for(const m of r.mults){if(m.spec&&!quick())hopTeam(m.spec,m.ma?'×'+mxs(m.ma):m.ms?'×'+mxs(m.ms):'');const src=m.id!=null?byId[m.id]:null,c=src?centroid(src.cells):boardCenter(),ic=m.icon||(src?CARDS[src.key].icon:'');
    for(const[key,cid,unit]of[['ma','cA','B'],['ms','cS','N']]){if(!m[key])continue;const tx='×'+String(m[key]).replace('.',',');
      if(key==='ma')a*=m.ma;else s*=m.ms;
      if(!quick()){const pop=document.createElement('span');pop.className='multpop';pop.innerHTML=`<b>${tx}</b><i>${m.icon||(src?icOf(CARDS[src.key]):'')} ${m.label}</i>`;$(cid).appendChild(pop);setTimeout(()=>pop.remove(),1050);
        floatAt(c,`${ic} ${tx} ${unit}`,'m');const el=src&&$b().querySelector(`[data-bid="${src.id}"]`);
        if(el){el.parentNode.appendChild(el);el.style.setProperty('--s',1.3);el.classList.remove('pop','popbig','pulse');el.classList.add('pop');const f=document.createElementNS('http://www.w3.org/2000/svg','g');f.setAttribute('class','fxfill t2');f.innerHTML=shapeSvg(src.cells).replace(/<path[^>]*\/>/,'');el.appendChild(f)}
        Sfx.mult(mi++);if(fxStrong()){fxSlam(cid,key==='ma'?['#ffb35c','#ffd166','#fff']:['#3fd6c4','#9ff0e6','#fff']);fxShake(1)}await wait((SCFAST?380:620)*mfac())}
      setCounters(Math.max(0,Math.round(a)),Math.max(0,Math.round(s)));setHeat(Math.max(0,a)*Math.max(0,s));bump(cid);await wait(quick()?0:(SCFAST?220:430)*mfac());mk++}}
  if(MS>1&&!quick())await wait(260);
  setCounters(r.A,r.S);
  const dur=quick()?0:Math.min(1.3,.5+Math.log10(Math.max(10,r.total))*.3)*(SCFAST?.5:1);
  if(r.total>0&&dur>0){Sfx.coins(dur);const t0=performance.now();
    await new Promise(res=>{const tick=now=>{const f=Math.min(1,(now-t0)/(dur*1000));$('vT').textContent=fmt(r.total*(1-(1-f)**2));if(f<1&&!fast)requestAnimationFrame(tick);else res()};requestAnimationFrame(tick)})}
  $('vT').textContent=fmt(r.total);bump('cT');if(!quick()&&r.total>0){const big=r.total>((state.yday&&state.yday.total)||0),tg=seOf(state.season).target,reach=state.seasonScore<tg&&state.seasonScore+r.total>=tg;fxSlam('cT');if(reach){fxFlash();fxPunch(boardCenter(),1.05)}if(big||reach)fxShake(reach&&fxStrong()?2:1)}if(r.total>0)Sfx.total(r.total>((state.yday&&state.yday.total)||0));await wait(quick()?0:300);
  // money
  try{flDay(r)}catch(e){}try{ensLog()}catch(e){}try{twEvening();if(state.tw)state.tw.neu=0}catch(e){}const inc=dayIncome(r.A,r.S,state.money);state.money+=inc.total;const wg=payWages();inc.lohn=wg.paid;inc.unpaid=wg.unpaid;state.money=Math.max(0,state.money);state._scM=1;state.lastIncome=inc;try{syncCtx()}catch(e){}
  {const L=state.ledger=state.ledger||{entry:0,care:0,interest:0,early:0};L.entry+=inc.entry;L.care+=inc.care;L.interest+=inc.interest;L.lohn=(L.lohn||0)+(inc.lohn||0);L.gas=(L.gas||0)+(inc.gas||0);L.spec=(L.spec||0)+(inc.spec||0)}
  {const t=state.stats;t.days++;if(inc.total>0)t.earned+=inc.total;if(!t.best||r.total>t.best.pts)t.best={pts:r.total,season:state.season,day:state.day,zoo:state.zoo}}
  const mo=$('money');mo.textContent=`🪙 ${monTxt(state.money)}`;mo.classList.toggle('neg',state.money<0);mo.classList.remove('pop');void mo.offsetWidth;mo.classList.add('pop');
  floatAt([VB[0]+VB[2]/2,VB[1]+VB[3]*.12],`🪙 ${sgn(inc.total)}`+(inc.lohn?` · 👔 −${inc.lohn}`:''),inc.total>=0?'m':'m neg');try{purseFly(inc.total-(inc.lohn||0))}catch(e){}if(inc.unpaid&&inc.unpaid.length){state.msg={title:'✊ '+tx('geld.streik_t'),text:tx('geld.streik_x',{name:inc.unpaid.map(id=>SPEC[id].name).join(', ')})};const m=state.msg;setTimeout(()=>{if(state&&state.msg===m){state.msg=null;render()}},5000)}if(!quick()&&inc.total)Sfx.till();
  state.prevY=state.day||state.season?state.yday:null;state.yday={A:r.A,S:r.S,total:r.total,auf:aufOf(r)};state.seasonScore+=r.total;state.totalScore+=r.total;state.lastDay=r.total;state.dayPts[state.day]=r.total;
  const se=seOf(state.season);$('sScore').textContent=fmt(state.seasonScore);
  $('bar').firstElementChild.style.width=(se.frei?0:Math.min(100,state.seasonScore/se.target*100))+'%';renderLog();
  await wait(quick()?0:400);
  Sfx.heat=0;ctr.classList.remove('h1','h2','h3','h4');state.phase='review';state.info=null;Sfx.select();render()}
function endDay(){try{kampDayEnd()}catch(e){console.warn(e)}try{eveMoment()}catch(e){console.warn(e)}const se=seOf(state.season);try{z2Breed()}catch(e){console.warn(e)} // 0.96a: Zucht am Ende jedes Tages
  try{wishEval(false)}catch(e){}try{fsCheck('day')}catch(e){}state.picks=state.pickTotal=state.builtToday;state.earlyBonus=0;state.draftRolls=0;
  const scr=tutGuided();
  const reach=se.frei?state.day===DAYS-1:scr?state.day===DAYS-1&&state.seasonScore>=se.target:state.seasonScore>=se.target,wg=reach&&state.season===SEASONS.length-1&&wrOn()?wrGoal():null; // 0.85a: Ziel-Auflage der Weltreise, Frist Ende Winter
  if(wg&&!wg.ok){if(state.day<DAYS-1){state.wrWait=1;state.bannerQ=(state.bannerQ||[]).concat([[tx('anzeige.saisonziel_geschafft_auflage',{icon:wg.Z.icon}),tx('anzeige.von_erfuelle_sie_bis_zum',{name:wg.Z.name,n:wg.n,need:wg.need,unit:wg.unit})]]);bornBanner();nextDraft();try{flushBanners()}catch(e){}return}
    state.wrFail=1;try{fsCheck('season')}catch(e){}logSeason(0);state.phase='lost';Sfx.lose();render();return}
  if(reach){const left=DAYS-1-state.day;try{wishEval(true,left)}catch(e){}try{fsCheck('won',{left})}catch(e){console.warn(e)}if(state.zl&&left>=2&&(state.spec||[]).includes('z_rekord'))state.zl.grow.z_rekord=(state.zl.grow.z_rekord||0)+1;state.earlyR=null;state.earlyBonus=TUTNOW||kampAus('frueh_bonus')?0:left*EARLY_BONUS;state.money+=state.earlyBonus;state.earlyInfo=TUTNOW||kampAus('frueh_bonus')?'':earlyReward(left);state.stats.earned+=state.earlyBonus;(state.ledger=state.ledger||{entry:0,care:0,interest:0,early:0}).early+=state.earlyBonus;
    if(state.season<SEASONS.length-1){state.eventsNext=rollSeason(state.season+1);state.evRolled=true}
    logSeason(1);state.phase=state.season===SEASONS.length-1?'win':'seasonWon';Sfx.win();render()}
  else if(state.day===DAYS-1&&state.season===0){/* 0.9907a: Frühling verfehlt → kein Aus, Fehlbetrag aufs Sommerziel, keine Frühlings-Belohnungen */const rest=Math.max(1,Math.round(se.target-state.seasonScore));state.fruehRest=rest;state.fruehMiss=1;logSeason(0,rest);state.eventsNext=rollSeason(1);state.evRolled=true;state.phase='seasonWon';Sfx.lose();render()}
  else if(state.day===DAYS-1){try{fsCheck('season')}catch(e){}logSeason(0);state.phase='lost';Sfx.lose();render()}
  else{bornBanner();nextDraft()}}
// 0.96a: Nachwuchs mitten in der Jahreszeit als Banner (am Saisonende zeigt das Nachwuchs-Fenster)
function bornBanner(){const B=state.z2born||[];if(!B.length)return;state.z2bornSeen=true;state.bannerQ=(state.bannerQ||[]).concat([['🍼 Nachwuchs!',tx('anzeige.am_naechsten_tag_zusaetzlich',{join:B.map(k=>CARDS[k].icon+' '+CARDS[k].name).join(', '),w:B.length>1?'liegen':'liegt'})]]);try{flushBanners()}catch(e){}}
function nextDraft(){if(state.picks>0){state.phase='draft';newOffer();render()}else advance()}
const draftPrice=()=>5+2*(state.draftRolls||0);
function draftRoll(){if(tutDraft()){Sfx.deny();return}const p=draftPrice();if(state.phase!=='draft'||!canPay(p)){Sfx.deny();return}state.money-=p;state.stats.spent+=p;state.draftRolls=(state.draftRolls||0)+1;newOffer();Sfx.till();Sfx.draw();render()}
const deckTotal=()=>state.hand.length+state.deck.length+state.discard.length,skipOk=()=>deckTotal()>MINSKIP;
const tutDraft=()=>!!(tutGuided()&&state.phase==='draft');
const vNew=k=>{const sl=activeSlot();return CARDS[k].cat==='verst'&&!((sl&&sl.vseen)||{})[baseK(k)]};
function pick(i){if(i==null)return;if(tutDraft()&&i!==0){Sfx.deny();return}{const k=state.offer[i],sl=activeSlot();if(k&&sl&&CARDS[k]&&CARDS[k].cat==='verst'){sl.vseen=sl.vseen||{};sl.vseen[baseK(k)]=1}}try{flRare(state.offer[i])}catch(e){}state.discard.push(state.offer[i]);state.offer=[];state.picks--;Sfx.cardpick();
  if(state.picks>0){newOffer();render()}else advance()}
function advance(){
  if(state.pendingSeason){if(kampShopAus()){beginNextSeason();render();return}openShop();return} /* 0.9912a: Kampagne Zoo 1 ohne Shop */
  state.day++;startDay()}
function beginNextSeason(){{const turn=(()=>{try{return seasonTurn()}catch(e){console.warn(e);return[]}})();state.newsNext=turn.map(([i,t,x])=>`${i} ${t}`);state.bannerQ=(state.bannerQ||[]).concat(turn.map(([i,t,x])=>[i+' '+t,x]));if(state.luckNext){state.luckNext=0;state.luckBoost='0/'+(state.season+1)}if(runAus('rd'))state.rdBonus=(state.rdBonus||0)+1}if(state.zl){state.zl.tv=!!state.zl.tvNext;state.zl.tvNext=false}state.pendingSeason=false;state.shop=null;state.shopSub=null;
  state.past.push({name:seOf(state.season).name,pts:state.seasonScore});state.sc={};state.season++;state.day=0;state.seasonScore=0;state.dayPts=[];
  state.ads=state.adsNext;state.adsNext=[];state.bpSeason=state.bpNext||0;state.bpNext=0;state.bpMax=bpBase()+state.bpSeason;state.market=null;state.events=state.eventsNext||[];state.eventsNext=[];state.evRolled=false;state.ledger={entry:0,care:0,interest:0,early:0};if(state.zl&&state.zl.insp==='hab'&&seOf(state.season).winter)state.zl.inspHabs=habTop(state.buildings);syncCtx();startDay();if(state.zl&&CTX.winter&&!kampAus('winter')){modal=state.zl.inspOpts&&!state.zl.inspPicked?'inspPick':'insp';render()}
  else if(state.zl&&state.season===2&&state.mode==='camp'&&(state.zl.insp||state.zl.inspOpts)&&!TUTNOW&&!kampAus('winter')){modal='wetter';render()}}

/* ---------- shop ---------- */
function openShop(){state.phase='shop';state.shopSub=null;state.mappe=null;try{const r=runOf(),G=(r&&r.gifts||[]).filter(g=>g!=='gsack'||sackOn());if(G.length)setTimeout(()=>{try{if(state&&state.shop&&!state.shop.note){state.shop.note=(wrOn()?'🎁 Geschenk: ':`${tx('anzeige.geschenk_fuers_fruehe')} `)+G.map(g=>EARLYG[g][0]+' '+EARLYG[g][1]).join(', ')+` ${tx('anzeige.gratis_im_shop')}`;render()}}catch(e){}},0)}catch(e){}if(!state.evRolled){state.eventsNext=rollSeason(state.season+1);state.evRolled=true}state.shop={rerolls:0,items:genEinmal()};{const ab=ausbauItem();if(ab)state.shop.items.push(ab)}state.shopTab='shop';state.market=null;Sfx.shop();render()}
/* 0.9911a: alle Mappen 2 Bewerber, mit Ausbau „Personalbüro“ 3 */
const mappeN=()=>runAus('mappe')?3:2;
// 0.91 Bewerbermappe: 2 zufällige Spezialisten (0.9911a, vorher 3), einen einstellen; 25 Taler, jede weitere im selben Zoo +10
const EINMAL={futter:{icon:'🥕',name:tx('anzeige.futterlieferung'),price:15,text:tx('anzeige.ein_zufaelliges_gehege_deines')},
  zeitung:{icon:'📰',name:tx('anzeige.zeitungsartikel'),price:20,text:tx('anzeige.alle_showtiere_zaehlen_bis')},
  radio:{icon:'🎙️',name:tx('anzeige.radiobeitrag_die_stillen_im'),price:20,text:tx('anzeige.alle_scheuen_tiere_zaehlen')},
  doku:{icon:'📺',name:tx('anzeige.naturdoku'),price:20,text:tx('anzeige.alle_beutetiere_zaehlen_bis')},
  foto:{icon:'📸',name:tx('anzeige.fotoreportage_jaeger_der'),price:20,text:tx('anzeige.alle_raubtiere_zaehlen_bis')},
  glueckslos:{icon:'🎟️',name:tx('anzeige.glueckslos'),price:12,text:tx('anzeige.am_ersten_tag_der_naechsten')}};
const AUSBAU={hand:{icon:'🖐️',name:tx('anzeige.groessere_hand'),text:tx('anzeige.1_handkarte_fuer_den_ganzen')},team:{icon:'🪑',name:tx('anzeige.mehr_bueros'),text:tx('anzeige.1_platz_im_team_fuer_den')},rd:{icon:'🔄',name:tx('anzeige.kartenautomat'),text:tx('anzeige.1_gratis_neuziehen_in_jeder')},mappe:{icon:'📂',name:tx('anzeige.personalbuero'),text:tx('anzeige.bewerbermappen_haben_3_statt')}};
// 0.9902a: Einmal-Angebote je Merkmal (×1,5 B und N bis Zoo-Ende): Schlüssel → [Merker in state.zl, Merkmal]
const EINM_TAG={zeitung:['news','show'],radio:['radio','scheu'],doku:['doku','beute'],foto:['foto','raubtier']},EINM_PL={show:tx('anzeige.showtiere'),scheu:tx('anzeige.scheue_tiere'),beute:tx('anzeige.beutetiere'),raubtier:tx('anzeige.raubtiere')};
function genEinmal(){const n=state.mode==='camp'?3+(runAus('shop')?1:0):0;return shuffle(Object.keys(EINMAL).filter(k=>!(k==='futter'&&foodOn())&&!(EINM_TAG[k]&&state.zl&&state.zl[EINM_TAG[k][0]])&&!(k==='glueckslos'&&state.luckNext))/* 0.92a: nicht doppelt */).slice(0,n).map(k=>({kind:'einmal',key:k,price:priced(EINMAL[k].price)}))}
function ausbauItem(){if(state.mode!=='camp'||!state.zl)return null;const run=runOf();if(!run)return null;if(state.ausbauDone)return null;if(state.ausbauKey&&!AUSBAU[state.ausbauKey])state.ausbauKey=null;if(!state.ausbauKey){const av=Object.keys(AUSBAU).filter(k=>!(run.ausbau||[]).includes(k));if(!av.length)return null;state.ausbauKey=av[Math.floor(Math.random()*av.length)]}return{kind:'ausbau',key:state.ausbauKey,price:priced(40)}}
const mappePrice=()=>GELD.mappe; /* 0.9917a: fest (vorher +10 je weiterer Mappe, Stufe/Eröffnung) */
// 0.64a Profi-Mappe: 2 Bewerbungen (0.9911a, mit Personalbüro 3), mind. 1 selten/legendär, Selten/Legendär 3× so oft; ab Sommer, nicht im Tutorial
const PROFIW=SPEZ_DATEN.profi_gewicht.slice(),profiPrice=()=>GELD.profi,profiOn=()=>!!(state&&state.mode==='camp'&&runOf()&&!runOf().tut);
function runOf(){const sl=activeSlot();return sl&&sl.run}
const specPrice=id=>Math.round(priced(SPECPRICE[SPEC[id].tier],1)*(1+.25*((state.spec||[]).length)));
function rollMarket(n,excl=[]){if(wrBon('forscher'))n++; // 0.85a: Gastforscher
  if((()=>{try{const r=runOf();return r&&r.seed}catch(e){return 0}})())return rollSpecs(n,excl);const out=rollSpecs(n,excl),isM=id=>!!SPEC[id].mult;let g=0;while(out.filter(isM).length>1&&g++<20){const i=out.findIndex((id,j)=>isM(id)&&out.slice(0,j).some(isM)),alt=rollSpecs(8,[...excl,...out]).find(id=>!isM(id));if(!alt)break;out[i]=alt}return out}
const SPECHAB={...SPEZ_DATEN.lebensraum};
const specOff=id=>{const h=SPECHAB[id]||(/^(pfleger|z)_(.+)$/.exec(id)||[])[2];return!!h&&!!HAB[h]&&!habsNow().includes(h)};
function rollSpecs(n,excl=[],WT,guar){WT=WT||[0,8,2,1];const run=runOf(),have=run?run.spec||[]:[];{const KP=kampSpecPool(n,have,excl);if(KP)return KP}const pool=Object.keys(SPEC).filter(id=>id!=='eventmanager'&&!(id==='wunsch'&&stAb('keine_wuensche'))&&!SPEC[id].gone&&!SPEC[id].rb&&!specOff(id)&&!specLocked(id)&&!have.includes(id)&&!excl.includes(id)&&(!SPEC[id].zl||(run&&run.zl))&&(!SPEC[id].food||foodOnRun(run))),out=[];
  if(run&&run.seed&&n<8)return pool.sort((a,b)=>SPEC[b].tier-SPEC[a].tier||SPEC[a].name.localeCompare(SPEC[b].name));
  while(out.length<n&&pool.length){const w=pool.map(id=>WT[SPEC[id].tier]),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot,i=0;for(;i<pool.length-1;i++){r-=w[i];if(r<=0)break}out.push(pool.splice(i,1)[0])}
  // 0.64a Profi-Mappe: mindestens eine seltene oder legendäre Bewerbung
  if(guar&&out.length&&!out.some(id=>SPEC[id].tier>=2)){const hi=pool.filter(id=>SPEC[id].tier>=2);if(hi.length){const w=hi.map(id=>WT[SPEC[id].tier]),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot,i=0;for(;i<hi.length-1;i++){r-=w[i];if(r<=0)break}out[out.length-1]=hi[i]}}
  return out}
function hireSpec(id){const run=runOf();if(!run||!SPEC[id])return false;run.spec=run.spec||[];if(run.spec.length>=maxSpec()||run.spec.includes(id))return false;run.spec.push(id);try{flAdd('specs')}catch(e){}if(id==='floss'&&!run.flossGot){run.flossGot=1;for(let i=0;i<6;i++)run.deck.push('flossteil');try{if(state&&state.mode==='camp'&&Array.isArray(state.deck)){for(let i=0;i<6;i++)state.deck.push('flossteil');state.deck=shuffle(state.deck)}}catch(e){}}
  if(state&&state.mode==='camp'){state.spec=run.spec.slice();if(id==='polier'){state.bpMax++;state.bp++}syncCtx()}return true}
function fireSpec(id,refund){const run=runOf();if(!run||!(run.spec||[]).includes(id))return;run.spec=run.spec.filter(x=>x!==id);
  if(state&&state.mode==='camp'){state.spec=run.spec.slice();if(id==='polier'){state.bpMax--;state.bp=Math.max(0,state.bp-1)}if(refund)state.money+=Math.floor(SPECPRICE[SPEC[id].tier]/2);syncCtx()}}
function ensureMarket(){if(!state.market||state.market.season!==state.season||state.market.end)state.market={season:state.season,items:rollMarket(2),bought:false,rolls:0,seen:false}}
const marketRoll=()=>5+2*(state.market?state.market.rolls:0);
// 0.75a: große Einblendung in der Mitte (Stil wie der Besucherwunsch): inner = Inhalt mit Knopf [data-bpok], ok = beim Schließen; leer = weg
function bigPop(id,inner,ok){let el=document.getElementById(id);if(!inner){if(el)el.remove();return}if(el)return;el=document.createElement('div');el.id=id;el.className='wishpop bigpop';el.innerHTML=`<div class="wpc">${inner}</div>`;document.body.appendChild(el);
  const b=el.querySelector('[data-bpok]');if(b)b.onclick=()=>{Sfx.select();el.remove();ok()}}
// 0.75a: Seltenheits-Glanz (rg1 selten, rg2 legendär) für Handkarten und Spezialisten. Gemeinsame Uhr: negative Verzögerung,
// damit der Glanz beim Neuzeichnen dort weiterläuft, wo er war; i verschiebt die Phase, damit nicht alle gleichzeitig glänzen.
const rgOf=r=>r==='selten'?'rg1':r==='sehr selten'?'rg2':'',rgName=rg=>rg==='rg1'?tx('anzeige.selten'):rg==='rg2'?tx('anzeige.legendaer'):'',rgSpec=S=>S.tier===2?'rg1':S.tier>=3&&!S.rb?'rg2':'';
/* 0.9913a: lebendige Gehege – Tiere bewegen sich dezent, Deko auf Nebenfeldern; nur CSS, Versatz aus der Uhrzeit (kein Neustart beim Neuzeichnen) */
const liveOn=()=>{try{if(!state||META.liveOff||!fxOn()||META.oldBoard||state.phase==='scoring'||(selKey()&&state.preview))return false;try{if(typeof tutDimTargets==='function'&&tutDimTargets())return false}catch(e){}return true}catch(e){return false}};
const livH=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const livD=(per,h)=>tx('anzeige.ld_s',{toFixed:(((performance.now()/1000)+(h%997)*.53)%per).toFixed(2)});
const DEKO={savanne:['🌳','dkw'],wasser:['💧','dkr'],wueste:['🌵','dkf'],wald:['🌴','dkw'],gebirge:['🪨',''],arktis:['❄️','dks']};
function livDeko(b,c){if(b.cells.length<2||!DEKO[c.hab])return'';const D=DEKO[c.hab],[cx,cy]=centroid(b.cells),ds=b.cells.map(([q,r])=>{const[x,y]=px(q,r);return{q,r,x,y,d:(x-cx)**2+(y-cy)**2}}).sort((a,z)=>a.d-z.d),h0=livH(b.id+'|'+baseK(b.key));
  return ds.slice(1).sort((a,z)=>livH(h0+'|'+a.q+','+a.r)-livH(h0+'|'+z.q+','+z.r)).slice(0,2).map((p,i)=>{const h=livH(h0+'|'+i),ox=((h%7)-3)*.7,oy=(((h>>3)%5)-2)*.6+1.2,x=(p.x+ox).toFixed(2),y=(p.y+oy).toFixed(2);
    return`<g class="deko ${D[1]}" style="${livD(D[1]==='dks'?4:D[1]==='dkr'?3.2:5,h)}">${D[1]==='dkr'?`<circle class="dkring" cx="${x}" cy="${y}" r="2.4"/>`:''}<text x="${x}" y="${y}">${D[0]}</text></g>`}).join('')}
const glzD=(sek,i)=>`--d:-${(((performance.now()/1000)+i*0.6)%sek).toFixed(2)}s`,holoD=i=>tx('anzeige.hd_s',{toFixed:(((performance.now()/1000)+i*0.6)%3.2).toFixed(2)});
const glzI=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%97;return h%7};
const glzHtml=(rg,i)=>rg?`<span class="glz" style="${glzD(rg==='rg2'?2.7:4,i)}" aria-hidden="true"></span>`:'';
const lohnTxt=id=>{const l=lohnOf(id);return l?tx('geld.lohn',{n:l}):tx('geld.lohnfrei')};
function specCard(id,btn){const S=SPEC[id],rg=rgSpec(S);return`<div class="pcard${S.tier>=3&&!S.rb?' t3':''}${rg?' '+rg:''}">${glzHtml(rg,glzI(id))}<span class="ic">${S.icon}</span><div class="info2"><span class="nm">${S.name}</span><span class="tierl tier${S.tier}">${S.rb?'⚡ Regelbrecher':SPECTIER[S.tier]}${lohnOn()?` · <span class="lohnz">👔 ${lohnTxt(id)}</span>`:''}</span>${fxHtml(S)}</div><div class="pb">${btn}</div></div>`}
const SELLP={...SPEZ_DATEN.verkauf};
const teamMini=()=>{const L=(state&&state.spec||[]).filter(id=>SPEC[id]);return`<div class="tmini"><h4>${tx('anzeige.dein_team',{length:L.length,maxSpec:maxSpec()})}</h4><div>${L.map(id=>{let v='';try{v=specVal(id)[0]}catch(e){}return`<span style="--rc:${TIERC[SPEC[id].tier]||'#8a7cff'}">${SPEC[id].icon} <b>${v}</b> ${SPEC[id].name}</span>`}).join('')||`<span>${tx('anzeige.noch_niemand')}</span>`}</div></div>`};
function teamHtml(mode){const run=runOf(),L=(run&&run.spec||[]).filter(id=>SPEC[id]);
  return`<h3>${tx('anzeige.deine_spezialisten_2',{length:L.length,maxSpec:maxSpec()})}</h3>${L.length?`<div style="display:flex;flex-direction:column;gap:6px">${L.map(id=>specCard(id,mode==='msell'?`<button class="btn ${state&&state.sellArm===id?'main':'sub'}" data-msell="${id}">${state&&state.sellArm===id?tx('anzeige.wirklich'):tx('anzeige.verkaufen')}<br><b>+🪙 ${SELLP[SPEC[id].tier]||10}</b></button>`:mode?`<button class="btn sub" data-${mode}="${id}">${tx('anzeige.entlassen',{w:mode==='mfire'?`<br><b>+🪙 ${Math.floor(SPECPRICE[SPEC[id].tier]/2)}</b>`:''})}</button>`:'')).join('')}</div>`:`<p style="margin:0;color:var(--muted);font-size:13px">${tx('anzeige.noch_niemand_eingestellt_2')}</p>`}`}
function marketHtml(){const m=state.market,full=(state.spec||[]).length>=maxSpec();
  return`<div class="mkt"><p style="margin:0;font-size:13.5px">${tx('anzeige.du_kannst_hoechstens_einen',{w:(()=>{try{return runOf()&&runOf().seed}catch(e){return 0}})()?`${tx('anzeige.seed_lauf_alle_spezialisten')} `:`${tx('anzeige.nach_jeder_jahreszeit')} `,w2:full?` ${tx('anzeige.dein_team_ist_voll')}`:''})}</p>
    ${(state.spec||[]).length?`<p class="zhint">${tx('anzeige.jeder_spezialist_im_team')}</p>`:''}${specDeckMix()}<div style="display:flex;flex-direction:column;gap:8px">${m.items.map(id=>{const pr=specPrice(id);return specCard(id,`<button class="btn main" data-mhire="${id}" ${m.bought||full||!canPay(pr)?'disabled':''}>${tx('anzeige.einstellen',{pr:pr})}</button>`)}).join('')||`<p style="margin:0;color:var(--muted)">${tx('anzeige.keine_bewerber_mehr')}</p>`}</div>
    ${m.bought?`<p style="margin:0;color:var(--gold)">${tx('anzeige.du_hast_diesmal_schon')}</p>`:''}
    ${teamHtml('mfire')}</div>`}
function genShopItems(){const pick=a=>a.length?a.splice(Math.floor(Math.random()*a.length),1)[0]:null;
  const pbase=id=>PROGS[id].plus||id,owned=id=>state.progs.some(x=>pbase(x)===pbase(id)),progOk=id=>!owned(id)&&!(pbase(id).startsWith('pate_')&&!habsNow().includes(pbase(id).slice(5))),progs=Object.keys(PROGS).filter(id=>!PROGS[id].plus&&progOk(id)),plusP=Object.keys(PROGS).filter(id=>PROGS[id].plus&&progOk(id)),ads=Object.keys(ADS).filter(id=>!state.adsNext.includes(id));
  const nextWinter=!!(seOf(state.season+1)||{}).winter;
  const cards=Object.keys(CARDS).filter(k=>(['selten',tx('anzeige.sehr_selten')].includes(CARDS[k].rar)||(CARDS[k].rar==='winter'&&nextWinter)||(CARDS[k].rar==='saison'&&CARDS[k].only===state.season+1))&&!builtUnique(state.buildings,k)&&!ownsUnique(k)&&!isLocked(k));
  const out=[];let hasM=false;for(const[kind,arr]of[['prog',progs],['prog',progs],...(state.zl&&(state.zoo||0)>=2?[['prog',plusP]]:[]),['ad',ads],['card',cards]]){let k=pick(arr);if(k&&isMultItem(kind,k)){if(hasM){const j=arr.findIndex(x=>!isMultItem(kind,x));k=j>=0?arr.splice(j,1)[0]:null}else hasM=true}if(k)out.push(mkItem(kind,k))}
  return out}
const inflation=()=>1+GELD.inflation*state.season; /* 0.9917a: Preise steigen je Jahreszeit (geld.json inflation, vorher 50 %) */
// 0.98a: Eröffnungsangebot – erster Shop jedes Zoos (nach dem Frühling, nicht im Tutorial): alles ×0,75
const EROEFF=.75,eroeffOn=()=>{try{const r=runOf();return!!state&&state.mode==='camp'&&state.season===0&&state.phase!=='play'&&!TUTNOW&&!(r&&r.tut)}catch(e){return false}},eroeffF=()=>(eroeffOn()?EROEFF:1);  /* 0.9915a: Kampagnen-Preisfaktor je Zoo (preis_f) */
const priced=(p,f)=>{const x=p*(f==null?GELD.preis_f:f)*inflation()*stW('teurer',1)*eroeffF();const y=isD4(runOf())?Math.ceil(Math.round(x)*.8):Math.round(x);return p>0?Math.max(1,y):y}; // 0.80a: Testlauf „4 Tage“: Preise ×0,8 (aufgerundet)
const isMultItem=(kind,key)=>kind==='prog'?!!PROGS[key].mult:kind==='ad'?!!ADS[key].mult:false;
function mkItem(kind,key){if(kind==='prog'||kind==='ad'){const D=kind==='prog'?PROGS[key]:ADS[key],n=D.mult?(state.multBought||0):0;return{kind,key,price:Math.round(priced(D.price)*(1+.5*n)),sur:n*50}}
  const c=CARDS[key];return{kind,key,price:priced(c.rar==='sehr selten'?20:c.rar==='winter'||c.rar==='saison'?16:15)}}
const hasBlocks=()=>[...TERR.values()].includes('block');
function fixedItems(){const f=[];{const r=runOf();if(r&&state.mode==='camp')(r.gifts||[]).forEach((g,i)=>{if(g!=='gsack'||sackOn())f.push({kind:g,price:0,gi:i})})}if(state.mode==='camp')f.push({kind:'mappe',price:mappePrice()});if(profiOn())f.push({kind:'profi',price:profiPrice()});if(sackOn())f.push({kind:'sack',price:sackPrice()});if(umbOn())f.push({kind:'umbau',price:UMBPRICE});f.push({kind:'remove',price:priced(10)});if(hasBlocks())f.push({kind:'dozer',price:priced(12)});return f}
const rerollPrice=()=>3+state.shop.rerolls;
function canPay(p){if(p<=0)return true;return state.money>=0&&state.money>=p} // 0.92a: Geschenke (Preis 0) auch mit Schulden
function buy(it){if(it.sold||!canPay(it.price)){Sfx.deny();return}
  if(etatKind(it)&&!etatLeft()){Sfx.deny();state.shop.note=tx('anzeige.kleiner_etat_in_diesem_shop',{n:AUFN.etat.n});render();return} // 0.90a
  if(it.kind==='prog'&&state.progs.length>=MAXPROGS){Sfx.deny();state.shop.note=tx('anzeige.alle_4_plaetze_fuer');render();return}
  if(it.kind==='remove'){state.shopSub='remove';render();return}
  if(it.kind==='einmal'&&it.key==='futter'){if(!canPay(it.price)){Sfx.deny();return}const L=[];for(const pile of['deck','discard','hand'])state[pile].forEach((k,i)=>{const c=CARDS[k];if(c&&c.cat==='gehege'&&!c.pr&&!c.jt&&!c.sig)L.push([pile,i,k])});if(!L.length){state.shop.note=tx('anzeige.kein_gehege_ohne_praegung_im');Sfx.deny();render();return}
    const[pile,ix,k]=L[Math.floor(Math.random()*L.length)],P=Object.keys(PRAEG),pg=P[Math.floor(Math.random()*P.length)],nk=prKey(k,pg);state[pile][ix]=nk;{const run=runOf();if(run){const j=run.deck.indexOf(k);if(j>=0)run.deck[j]=nk}}etatAdd(it);state.money-=it.price;state.stats.spent+=it.price;it.sold=true;state.shop.note=tx('anzeige.futterlieferung_bekommt',{name:CARDS[k].name,icon:PRAEG[pg].icon,name2:PRAEG[pg].name,text:PRAEG[pg].text});Sfx.till();Sfx.win();render();return}
  if(it.kind==='einmal'&&it.key==='tierarzt'){state.shopSub='remove';state.pendItem=it;render();return}
  if(it.kind==='einmal'){state.money-=it.price;state.stats.spent+=it.price;it.sold=true;Sfx.till();if(EINM_TAG[it.key]){const[fl,tg]=EINM_TAG[it.key],E=EINMAL[it.key];state.zl[fl]=1;state.shop.note=tx('anzeige.erscheint_zaehlen_bis_zoo',{icon:E.icon,name:E.name,w:EINM_PL[tg]||tg});try{syncCtx()}catch(e){}}else if(it.key==='glueckslos'){state.luckNext=1;state.shop.note=tx('anzeige.glueckslos_gekauft_am_ersten')}else if(it.key==='bauplan'){state.bpWish=(state.bpWish||0)+1;state.bpWhy=(state.bpWhy||[]).concat('📐 Bauplan');state.shop.note=tx('anzeige.bauplan_1_baupunkt_am_ersten')}syncCtx();render();return}
  if(it.kind==='ausbau'){state.money-=it.price;state.stats.spent+=it.price;it.sold=true;state.ausbauDone=1;const run=runOf();run.ausbau=(run.ausbau||[]).concat([it.key]);Sfx.till();Sfx.win();state.shop.note=tx('anzeige.zoo_ausbau_gilt_jetzt_fuer',{icon:AUSBAU[it.key].icon,name:AUSBAU[it.key].name});syncCtx();render();return}
  if(it.kind==='umbau'){etatAdd(it);state.money-=it.price;state.stats.spent+=it.price;state.umbOpts=TUTNOW?['x2','krone','x4']:rollUmb(3);state.umbRep=null;state.shopSub='umbau';state.shop.note=null;Sfx.till();Sfx.shop();render();return}
  if(EARLYG[it.kind]){const r=runOf();if(!r)return;r.gifts=(r.gifts||[]).filter((g,i)=>i!==it.gi);Sfx.till();Sfx.shop();state.shop.note=null;
    if(it.kind==='gsack'){state.sack={opts:rollFood(2)};state.shopSub='sack'}else if(it.kind==='gumb'){state.umbOpts=rollUmb(3);state.umbRep=null;state.shopSub='umbau'}else if(it.kind==='gmappe'){state.mappe={opts:rollSpecs(mappeN()),pick:null};state.shopSub='mappe'}else{state.mappe={opts:rollSpecs(mappeN(),[],PROFIW,1),pick:null,pro:1};state.shopSub='mappe'}render();return}
  if(it.kind==='sack'){etatAdd(it);state.money-=it.price;state.stats.spent+=it.price;state.sackN=(state.sackN||0)+1;try{flAdd('futter')}catch(e){}state.sack={opts:rollFood(2)};{const ts=gRun()&&tutStep0();if(ts&&ts.food){const o=rollFood(4).filter(x=>x!==ts.food&&!String(x).startsWith('h:'));state.sack.opts=[ts.food,...o].slice(0,2)}}state.shopSub='sack';state.shop.note=null;Sfx.till();Sfx.shop();render();return}
  if(it.kind==='profi'){state.money-=it.price;state.stats.spent+=it.price;state.profiN=(state.profiN||0)+1;state.mappe={opts:rollSpecs(mappeN(),[],PROFIW,1),pick:null,pro:1};state.shopSub='mappe';state.shop.note=null;Sfx.till();Sfx.shop();render();return}
  if(it.kind==='mappe'){state.money-=it.price;state.stats.spent+=it.price;state.mappeN=(state.mappeN||0)+1;state.mappe={opts:rollSpecs(mappeN()),pick:null};{const ts=gRun()&&tutStep0();if(ts&&ts.spec){state.mappe.opts=[ts.spec,...rollSpecs(4,[ts.spec]).filter(x=>x!==ts.spec)].slice(0,mappeN())}}state.shopSub='mappe';state.shop.note=null;Sfx.till();Sfx.shop();render();return}
  if(it.kind==='spec'&&(state.spec||[]).length>=maxSpec()){Sfx.deny();state.shop.note=tx('anzeige.alle_plaetze_fuer',{maxSpec:maxSpec()});render();return}
  state.money-=it.price;state.stats.spent+=it.price;if(it.kind==='prog')state.stats.progs++;Sfx.till();state.shop.note=null;
  if(isMultItem(it.kind,it.key))state.multBought=(state.multBought||0)+1;
  if(it.kind==='prog'){state.progs.push(it.key);it.sold=true}
  else if(it.kind==='ad'){state.adsNext.push(it.key);it.sold=true}
  else if(it.kind==='card'){etatAdd(it);state.discard.push(it.key);it.sold=true;try{flRare(it.key)}catch(e){}}
  else if(it.kind==='spec'){hireSpec(it.key);it.sold=true;Sfx.win()}
  else if(it.kind==='tv'){state.zl.tvNext=true;state.shop.note=tx('anzeige.fernsehteam_gebucht_baue_am')}
  else if(it.kind==='bp'){state.bpNext=1;state.shop.note=tx('anzeige.saison_bautrupp_gebucht')}
  else if(it.kind==='dozer'){const blocks=[...TERR.entries()].filter(([k,v])=>v==='block');const[k]=blocks[Math.floor(Math.random()*blocks.length)];TERR.delete(k);state.terr=[...TERR];state.shop.note=tx('anzeige.ein_felsen_wurde_weggebaggert')}
  syncCtx();render()}
const TYPEORD=['wasser','wald','wueste','savanne','arktis','gebirge','attr','essen','schutz','verst'];
const TRAITL={beute:tx('anzeige.beute'),raubtier:tx('anzeige.raubtier'),scheu:'scheu',show:tx('anzeige.showtier'),bedroht:'bedroht',gross:tx('anzeige.gross'),einmalig:'einmalig'};
// deckRows: extra(k) = optionale Zusatzzeile in der Infospalte (0.76a: Futterplätze beim Futter verteilen)
// 0.92a: kompakte Übersicht eines Decks (nur Anzahlen, Kopien einzeln): Gehege je Lebensraum · Merkmale · Gebäude
// 0.96a: Daten getrennt ({hab,mk,gb}, je [Icon, Titel, Anzahl], leere weg) – auch für die Weltkarte
function deckMixData(keys){const C=(keys||[]).map(k=>CARDS[k]).filter(Boolean),n=f=>C.filter(f).length,G=c=>c.cat==='gehege',tg=t=>c=>G(c)&&(c.tags||[]).includes(t),ok=x=>x[2]>0;
  return{hab:Object.keys(HAB).map(h=>[HAB[h].icon,HAB[h].label+'-Gehege',n(c=>G(c)&&c.hab===h)]).filter(ok),
    mk:[['🎭',tx('anzeige.showtiere'),'show'],['🙈',tx('anzeige.scheue_tiere_2'),'scheu'],['🐇',tx('anzeige.beutetiere'),'beute'],['🦁',tx('anzeige.raubtiere'),'raubtier'],['🔴',tx('anzeige.bedrohte_tiere'),'bedroht']].filter(x=>x[2]!=='bedroht'||!kampAus('rote_liste')).map(([i,t,k])=>[i,t,n(tg(k))]).filter(ok),
    gb:[['🍔',tx('anzeige.gastro'),'essen'],['🎡',tx('anzeige.attraktionen'),'attr'],['🌳',tx('anzeige.naturschutz'),'schutz'],['⚡',tx('anzeige.verstaerker'),'verst']].map(([i,t,k])=>[i,t,n(c=>c.cat===k)]).filter(ok),
    gr:[1,2,3,4].map(f=>['⬢'+f,f===1?'1 Feld':f+` ${tx('anzeige.felder')}`,n(c=>G(c)&&SHAPES[c.shape]&&SHAPES[c.shape].cells.length===f)]).filter(ok)}} // 0.97a: Größe der Gehege
function deckMixHtml(keys){const D=deckMixData(keys),ch=([ic,t,v])=>`<span title="${t}">${ic} ${v}</span>`;
  const grp=[D.hab,D.mk,D.gb,D.gr].filter(x=>x.length).map(x=>x.map(ch).join(''));return grp.length?`<div class="dmix" aria-label="${tx('anzeige.deck_uebersicht')}">${grp.join('<i aria-hidden="true">·</i>')}</div>`:''}
// 0.96a: bei der Spezialisten-Wahl aufklappbar über den Bewerbern (Lauf-Deck, sonst Deck+Ablage+Hand)
function specDeckMix(keys){if(!keys){const r=runOf();keys=r&&r.deck&&r.deck.length?r.deck:state?[...(state.deck||[]),...(state.discard||[]),...(state.hand||[])]:[]}const m=deckMixHtml(keys);
  return m?`<details class="spdmix"><summary>${tx('anzeige.dein_deck_karten_ansehen',{length:keys.length})}</summary>${m}</details>`:''}
function deckRows(keys,btn,extra){const u=[...new Set(keys)].sort((a,b)=>TYPEORD.indexOf(typeOfCard(CARDS[a]))-TYPEORD.indexOf(typeOfCard(CARDS[b]))||CARDS[a].name.localeCompare(CARDS[b].name));let out='',last=null;
  for(const k of u){const c=CARDS[k],t=typeOfCard(c),n=cnt(keys,x=>x===k),col=colOf(c);
    if(t!==last){last=t;const tn=cnt(keys,x=>typeOfCard(CARDS[x])===t);const MT=MILE[t]||{icon:'🔆',label:CAT[t]?CAT[t].label:t};out+=`<div class="drh"><i style="background:${col}"></i>${MT.icon} ${MT.label} · ${tn} Karte${tn===1?'':'n'}</div>`}
    out+=`<div class="drow" style="border-left:9px solid ${col}"><span class="ic">${icB(c)}</span><span class="inf"><b>${c.name}${n>1?' ×'+n:''}</b><small><span class="dtag" style="background:${col}">${c.hab?HAB[c.hab].label:CAT[c.cat].label}</span>${c.tags.filter(x=>TRAITL[x]&&!(x==='bedroht'&&(TUTNOW||kampAus('rote_liste')))).map(x=>`<span class="dtr">${TRAITL[x]}</span>`).join('')}</small><small class="dval">${c.a} B · ${c.s} N · ${costTxt(k)}</small>${extra&&extra(k)?`<small class="dex">${extra(k)}</small>`:''}</span>${miniShape(k)}${btn(k)}</div>`}
  return`<div class="drows">${out}</div>`}
function removeCard(pile,key){const pi=state.pendItem&&state.pendItem.key==='tierarzt'?state.pendItem:null,price=pi?pi.price:priced(10);if(pi){pi.sold=true;state.pendItem=null}if(!canPay(price)){Sfx.deny();return}const arr=state[pile],i=arr.indexOf(key);if(i<0)return;arr.splice(i,1);state.money-=price;state.stats.spent+=price;Sfx.till();state.shopSub=null;state.rmArm=null;state.shop.note=tx('anzeige.wurde_aus_dem_deck_entfernt',{name:CARDS[key].name});render()}
const tShopSt=()=>{try{return state&&state.phase==='shop'&&gRun()&&tutStep()||null}catch(e){return null}},tShopLk=()=>{const st=tShopSt();if(!st)return null;if(st.lock)return st.lock;/* 0.9905a: erklärende Schritte (Weiter-Knopf, Häppchen) sperren den Kauf, bis Jasper fertig ist */if((st.btn||st._read)&&!st.leave)return{tab:META.shopT||'run',kind:'-'};return null};
// 0.9905a: verlangt der Schritt ein bestimmtes Futter/einen Bewerber, liegt es sicher als erste Wahl im offenen Sack bzw. in der Mappe
function tutShopFix(){try{const st=tShopSt();if(!st)return;if(st.food&&state.sack&&Array.isArray(state.sack.opts)&&!state.sack.opts.includes(st.food))state.sack.opts[0]=st.food;if(st.spec&&state.mappe&&Array.isArray(state.mappe.opts)&&!state.mappe.opts.includes(st.spec))state.mappe.opts[0]=st.spec}catch(e){}}
function itemHtml(it,idx,fixed){let kind,name,text,icon;
  const nxn=(seOf(state.season+1)||{name:tx('anzeige.naechste_jahreszeit')}).name;let band='';
  if(it.kind==='prog'){const P=PROGS[it.key];kind=tx('anzeige.foerderprogramm_dauerhaft_bis');band='perm';name=P.name;text=fxHtml(P)+`<span class="tx2">${tx('anzeige.wirkt_auch_auf_bereits')}</span>`;icon=P.icon}
  else if(it.kind==='ad'){const P=ADS[it.key];kind=`${tx('anzeige.werbung_nur_im')} `+nxn;band='temp';name=P.name;text=fxHtml(P);icon=P.icon}
  else if(it.kind==='card'){const c=CARDS[it.key];kind=tx('anzeige.karte_fuers_deck',{rarLabel:rarLabel(c)});band='card';name=c.name+(habIcs(c)?' '+habIcs(c):'')+catDotHtml(c)+' '+miniShape(it.key);text=`${c.a} B · ${c.s} N · ${costOf(it.key)} BP`+fxHtml(c)+`<span class="tx2">${haveTxt(inDeckN(it.key),cnt(state.buildings,b=>b.key===it.key))}</span>`;icon=c.icon}
  else if(it.kind==='spec'){const S=SPEC[it.key];kind=tx('anzeige.spezialist_ganzer_lauf');band='run';name=S.name;text=fxHtml(S);icon=S.icon}
  else if(it.kind==='einmal'){const E=EINMAL[it.key];kind=tx('anzeige.einmal_karte');band='once';name=E.name;text=E.text;icon=E.icon}
  else if(it.kind==='ausbau'){const U=AUSBAU[it.key];kind=tx('anzeige.zoo_ausbau_ganzer_lauf_einer');band='run';name=U.name;text=U.text;icon=U.icon}
  else if(it.kind==='umbau'){kind=tx('anzeige.umbau_einmaliger_effekt');band='run';name=tx('anzeige.umbau_kiste');text=`${tx('anzeige.3_zufaellige_umbauten_einen')}<span class="tx2"> · Ablage ${umbInv().length}/${UMBMAX}</span>`;icon='🧰'}
  else if(it.kind==='mappe'){kind=tx('anzeige.spezialist_ganzer_lauf');band='run';name=tx('anzeige.bewerbermappe');text=`${tx('anzeige.zufaellige_bewerbungen_eine',{mappeN:mappeN()})}<span class="tx2"> · Team ${(state.spec||[]).length}/${maxSpec()}${(state.spec||[]).length>=maxSpec()?` ${tx('anzeige.der_neue_ersetzt_jemanden')}`:''}</span>`;icon='📁'}
  else if(EARLYG[it.kind]){const G=EARLYG[it.kind],w=wrOn();kind=w?'🎁 Geschenk':tx('anzeige.geschenk_frueh_geschafft');band='run';name=`${tx('anzeige.gratis')} `+G[1];text=w?tx('anzeige.ein_geschenk_aus_der'):tx('anzeige.fuers_fruehe_schaffen_einer');icon=G[0]}
  else if(it.kind==='sack'){const L=(runOf()||{}).fdl||{},hs=Object.keys(L).filter(h=>L[h]>0);kind=tx('anzeige.futter_ganzer_lauf');band='run';name=tx('anzeige.futtersack');text=`${tx('anzeige.2_zufaellige_futter_eines',{w:hs.length?`<span class="tx2"> · ${hs.map(h=>HFOOD[h].icon+' '+HAB[h].label+` ${tx('anzeige.stufe')} `+L[h]).join(' · ')}</span>`:''})}`;icon='🧺'}
  else if(it.kind==='profi'){kind=tx('anzeige.spezialist_ganzer_lauf');band='run';name=tx('anzeige.profi_mappe');text=`${tx('anzeige.bewerbungen_mindestens_eine',{mappeN:mappeN()})}<span class="tx2"> · Team ${(state.spec||[]).length}/${maxSpec()}${(state.spec||[]).length>=maxSpec()?` ${tx('anzeige.der_neue_ersetzt_jemanden')}`:''}</span>`;icon='💼'}
  else if(it.kind==='remove'){kind=tx('anzeige.einmalig_deck_pflege');band='once';name=tx('anzeige.karte_entfernen');text=tx('anzeige.nimm_eine_karte_dauerhaft_aus');icon='✂️'}
  else if(it.kind==='bp'){kind=`${tx('anzeige.nur_im')} `+nxn;band='temp';name=tx('anzeige.saison_bautrupp_2');text=fxHtml({fx:[tx('anzeige.1_bp_pro_tag_nur_die_naechste',{w:BP+1,BP:BP})]});icon='🧱'}
  else if(it.kind==='tv'){kind=`${tx('anzeige.erster_tag_im')} `+nxn+' · Wagnis';band='temp';name=tx('anzeige.fernsehteam');text=fxHtml({fx:[tx('anzeige.3_b_am_ersten_tag_der'),'×0,5 B|sonst']});icon='📺'}
  else{kind=tx('anzeige.einmalig');band='once';name=tx('anzeige.felsen_wegbaggern');text=tx('anzeige.entfernt_einen_zufaelligen');icon='🚜'}
  const lk=tShopLk()||kampShopLk(),off=!!lk&&it.kind!==lk.kind,dis=it.sold||!canPay(it.price)||off;
  const cs=it.kind==='card'&&CARDS[it.key]?` style="border-left:7px solid ${colOf(CARDS[it.key])}"`:'';
  return`<button class="item b-${band} ${it.sold?'sold':''}${lk?(off?' tutno':' tutgo'):''}${EARLYG[it.kind]&&!it.sold&&!lk?' giftgo':''}"${cs} data-item="${fixed?'f':'o'}${idx}" ${dis?'disabled':''}><span class="kind">${kind}</span><span class="nm">${icon} ${name}</span><span class="tx">${text}</span><span class="price">${it.sold?tx('anzeige.gekauft'):'🪙 '+it.price}${!it.sold&&it.sur?tx('anzeige.preis_multiplikator',{mxs:mxs(1+it.sur/100),w:it.sur/50+1}):''}</span></button>`}
/* ===== 0.9917a: Vorschau als Spielkarte (nur Desktop desk): links das Gebäude, rechts die Wirkung auf den Zoo, Rückseite = Rechenweg ===== */
const deskOn=()=>!!(document.body&&document.body.classList.contains('desk'));
let PCBACK=0,PCSIG='';
const FAMS=[['hab','🌾',tx('anzeige.lebensraum')],['nb','↔',tx('anzeige.nachbarn')],['gel','🗺️',tx('anzeige.gelaende')],['team','👥',tx('anzeige.team')],['verh','🐾',tx('anzeige.verhalten')]];
/* Zuordnung jeder Bonus-Art (Teil aus breakdown) zu genau einer Familie, nach der Beschriftung (Tabelle in docs/regeln.md 46) */
function famOf(l){l=String(l||'');
  if(/Gold|★|Krone|Naturfläche|Naturfeld|Lage am Rand|Sommerhitze|Winterkälte|Inventur|Winter|Frost/.test(l))return'gel';
  try{for(const id in SPEC){const n=SPEC[id]&&SPEC[id].name;if(n&&n.length>3&&l.includes(n.replace(/^(Der|Die|Das) /,'')))return'team'}}catch(e){}
  try{for(const f in FOOD){const n=FOOD[f]&&FOOD[f].name;if(typeof n==='string'&&n.length>2&&l.includes(n))return'team'}}catch(e){}
  if(/Pfleger|Artenschütz|Kenner|Futter|Möhrchen|Beeren|Kraftfutter|Mehlwürmer|Großpackung|Lieblingstier|Honig|Förder|Werbung|Programm/.test(l))return'team';
  if(/Showtier|gelangweilt|Ruhe|Versteck|Revier|Gestresst|Stress|eigenen Werts|Wiederholung|Ausbau|Star:|Persönlichkeit|Leittier|Charakter/.test(l))return'verh';
  if(/Herde|Fluss|Einzelgänger|Gebirge|Rand\/Felsen|Nordlage|Schutzgebiet|Reinheit|Lebensraum|Schwarm|Gruppe|Rudel/.test(l))return'hab';
  return'nb'}
/* Punkte je Familie in Rechenreihenfolge; Rundungsrest auf die größte Familie, damit Grundwert + Familien = Endwert */
function famRows(brk){const F={},ord=[];for(const p of brk.parts||[]){const f=famOf(p.label);if(!F[f]){F[f]={f,a:0,s:0,fa:1,fs:1,why:[]};ord.push(f)}const o=F[f];o.a+=p.a||0;o.s+=p.s||0;if(p.fa&&p.fa!==1)o.fa*=p.fa;if(p.fs&&p.fs!==1)o.fs*=p.fs;o.why.push([Math.abs(p.a||0)+Math.abs(p.s||0),p.label])}
  const a0=Math.round(brk.a0||0),s0=Math.round(brk.s0||0),ea=Math.round(brk.a),es=Math.round(brk.s),L=FAMS.map(x=>F[x[0]]).filter(Boolean);
  for(const o of L){o.ra=Math.round(o.a);o.rs=Math.round(o.s)}
  for(const[k,r,e,b]of[['a','ra',ea,a0],['s','rs',es,s0]]){let rest=e-b-L.reduce((t,o)=>t+o[r],0);if(rest&&L.length){const big=L.slice().sort((p,q)=>Math.abs(q[k])-Math.abs(p[k]))[0];big[r]+=rest}}
  for(const o of L){o.why.sort((p,q)=>q[0]-p[0]);o.top=String(o.why[0][1]).replace(/\s*×[0-9,]+\s*(B|N)?$/,'').replace(/:\s*$/,'')}
  return{a0,s0,ea,es,L:L.filter(o=>o.ra||o.rs||o.fa!==1||o.fs!==1)}}
const pcNum=(v,f,cls)=>`<td class="${v>0?'pos':v<0?'neg':'nul'} ${cls}">${v?sgn(v):'·'}${f&&Math.abs(f-1)>.004?`<small>×${mxs(+f.toFixed(2))}</small>`:''}</td>`;
/* Tier-Mehrzahl aus der Kennung (zebras → Zebras), sonst „dieses Gehege/Gebäude“ */
const pcTier=c=>{const k=baseK(c.key||'');return c.cat==='gehege'&&/^[a-z]+$/.test(k)&&/(s|en|e|n)$/.test(k)&&c.name.toLowerCase().startsWith(k.slice(0,4))?k[0].toUpperCase()+k.slice(1).replace(/ae/g,'ä').replace(/oe/g,'ö').replace(/ue/g,'ü'):null};
const pcPl=c=>!!pcTier(c);
function pcSatz(c,p){const T=(TXT.de.karte||{}),ich=pcPl(c)?tx('anzeige.ziehen_die_hier_ein',{pcTier:pcTier(c)}):c.cat==='gehege'?tx('anzeige.entsteht_das_gehege_hier'):tx('anzeige.entsteht_das_gebaeude_hier'),tot=p.own+p.oth+p.zoo;let r;
  if(tot<0)r=T.satz_minus||tx('anzeige.kostet_das_ihren_zoo_unterm');else if(p.zoo>Math.max(p.own,p.oth)&&p.zoo>0)r=T.satz_zoo||tx('anzeige.waechst_ein_zoo_faktor_und');else if(p.oth>p.own&&p.oth>0)r=T.satz_nb||tx('anzeige.freuen_sich_vor_allem_die');else if(p.oth<0||p.zoo<0)r=T.satz_teils||tx('anzeige.bringt_das_selbst_punkte');else r=T.satz_selbst||tx('anzeige.bringt_das_vor_allem_selbst');
  return`${ich}, ${r}`}
function pcBar(p){const P=[['own',p.own,tx('anzeige.dieses_gebaeude_2')],['oth',p.oth,tx('anzeige.andere_gebaeude')],['zoo',p.zoo,tx('anzeige.zoo_faktoren')]],sum=P.reduce((t,x)=>t+Math.abs(x[1]),0)||1;
  return`<div class="pcbar">${P.filter(x=>x[1]).map(x=>`<i class="${x[0]} ${x[1]<0?'neg':''}" style="flex:${Math.abs(x[1])/sum}" title="${x[2]}: ${sgn(x[1])}"></i>`).join('')}</div><div class="pcbl">${P.map(x=>`<span class="${x[1]<0?'neg':''}"><b class="${x[0]}"></b>${x[2]} ${x[1]?sgn(x[1]):'·'}</span>`).join('')}</div>`}
function pcZoo(h,cur){const B0=new Map(cur.steps.map(x=>[x.id,x])),st=h.r.steps.find(x=>x.id===h.b.id)||{a:0,s:0},R={a:{own:Math.round(st.a)},s:{own:Math.round(st.s)}},aff=[];let oa=0,os=0;
  for(const x of h.r.steps){if(x.id===h.b.id)continue;const o=B0.get(x.id),da=x.a-(o?o.a:0),ds=x.s-(o?o.s:0);oa+=da;os+=ds;if(Math.round(da)||Math.round(ds)){const bb=state.buildings.find(y=>y.id===x.id);if(bb)aff.push({ic:CARDS[bb.key].icon,nm:CARDS[bb.key].name,da:Math.round(da),ds:Math.round(ds)})}}
  const dA=Math.round(h.r.A-cur.A),dS=Math.round(h.r.S-cur.S);R.a.oth=Math.round(oa);R.s.oth=Math.round(os);R.a.zoo=dA-R.a.own-R.a.oth;R.s.zoo=dS-R.s.own-R.s.oth;R.dA=dA;R.dS=dS;R.aff=aff;
  const kk=m=>(m.id!=null?m.id:'')+'|'+String(m.label).split(':')[0],M0=new Map(cur.mults.map(m=>[kk(m),m])),M1=new Map(h.r.mults.map(m=>[kk(m),m])),ch=[],u=m=>m.ma&&!m.ms?'B':m.ms&&!m.ma?'N':'BN',v=m=>m.ma||m.ms||1;
  for(const[q,m]of M1){const o=M0.get(q),l=String(m.label).split(':')[0];if(!o)ch.push({t:`${m.icon||''} ${l} ×${mxs(v(m))}`,u:u(m),neg:v(m)<1});else if(Math.abs(v(m)-v(o))>.004)ch.push({t:`${m.icon||''} ${l} ×${mxs(v(o))} → ×${mxs(v(m))}`,u:u(m),neg:v(m)<v(o)})}
  for(const[q,m]of M0)if(!M1.has(q))ch.push({t:tx('anzeige.faellt_weg_3',{w:m.icon||'',w2:String(m.label).split(':')[0],mxs:mxs(v(m))}),u:u(m),neg:v(m)>1});
  aff.sort((p,q)=>Math.abs(q.da)+Math.abs(q.ds)-Math.abs(p.da)-Math.abs(p.ds));for(const x of aff.slice(0,3))ch.push({t:`${x.ic} ${x.nm} ${vTxt(x.da,x.ds)}`,u:x.da&&x.ds?'BN':x.da?'B':'N',neg:x.da+x.ds<0});
  R.ch=ch;return R}
function pcBack(c,brk){const rows=(brk.parts||[]).map(p=>{const F=FAMS.find(x=>x[0]===famOf(p.label));return`<tr><td>${F[1]}</td><td>${p.label}</td>${pcNum(Math.round(p.a||0),p.fa,'a')}${pcNum(Math.round(p.s||0),p.fs,'s')}</tr>`}).join('');
  return`<div class="pcback" data-pcflip="1"><div class="pchd">${tx('anzeige.rechenweg_antippen_dreht',{name:c.name})}</div><table class="pct"><tr><td></td><td>${tx('anzeige.grundwert')}</td>${pcNum(Math.round(brk.a0||0),0,'a')}${pcNum(Math.round(brk.s0||0),0,'s')}</tr>${rows}<tr class="sum"><td></td><td>${tx('anzeige.ergebnis_hier')}</td><td class="a">${Math.round(brk.a)} B</td><td class="s">${Math.round(brk.s)} N</td></tr></table></div>`}
function cardDeskHtml(h,cur,c,k){{const sg=k+'|'+(state.preview?state.preview.q+','+state.preview.r:'')+'|'+(state.rot||0);if(sg!==PCSIG){PCSIG=sg;PCBACK=0}}const ok=h&&h.ok&&!h.up,brk=ok?h.brk:{a:c.a,s:c.s,a0:c.a,s0:c.s,parts:[]},fr=famRows(brk),on=new Set(fr.L.map(o=>o.f)),warn=[];
  if(ok){const gw=geldWarn(h);if(gw)warn.push(gw);if(h.noTal)warn.push(tx('geld.kein_taler',{n:GELD.natur_bau}))}
  if(!affordable(k))warn.push(tx('anzeige.zu_teuer'));{const dn=cnt(state.buildings,b=>sameArt(b.key,k));if(dn)warn.push(tx('anzeige.im_zoo',{dn:dn,mxs:mxs(dupW(dn))}))}
  let mile='';if(ok&&!c.ms)for(const t in MILE){const M=MILE[t];if(!M.f(c)||(state.miles||{})[t]||state.buildings.some(x=>sameArt(x.key,k)))continue;if(mileCount(state.buildings,t)+1===M.n)mile=`<span class="pcmile" title="${tx('anzeige.meilenstein_morgen_gibt_es')}">🏅</span>`}
  const rot=ok&&h.b&&h.b.rot!=null?h.b.rot:(state.rot||0),line=((c.fx||[]).filter(l=>!/^[🦷🐇🙈🎭🤫🎉]/.test(l))[0]||'').split('|').map(fxDyn).join(' ');
  const rows=`<table class="pct"><tr class="hd"><td></td><td></td><td class="a">👥</td><td class="s">🌿</td></tr><tr><td>⬢</td><td>${tx('anzeige.grundwert')}</td>${pcNum(fr.a0,0,'a').replace(/\+/,'')}${pcNum(fr.s0,0,'s').replace(/\+/,'')}</tr>${fr.L.map(o=>{const F=FAMS.find(x=>x[0]===o.f);return`<tr><td>${F[1]}</td><td>${F[2]}<small>${o.top}</small></td>${pcNum(o.ra,o.fa,'a')}${pcNum(o.rs,o.fs,'s')}</tr>`}).join('')}</table>${FAMS.some(x=>!on.has(x[0]))?`<p class="pcno">${tx('anzeige.wirkt_hier_nicht',{join:FAMS.filter(x=>!on.has(x[0])).map(x=>`<span title="${x[2]}">${x[1]}</span>`).join(' ')})}</p>`:''}`;
  const left=`<div class="pcl"><div class="pchd"><span class="pcbp">${costOf(k)}</span><b>${c.name}</b>${hbBadge(c).replace('mk-hb bmhb','mk-hb bmhb')||(c.cat==='gehege'&&HAB[c.hab]?`<span class="mk-hb">${HAB[c.hab].icon}</span>`:`<span class="mk-hb">${CAT[c.cat].icon||''}</span>`)}</div>
    <div class="pcimg" style="--mkc:color-mix(in srgb,${colOf(c)} 45%,#fff)"><span class="pcic">${ic(c)}</span><span class="pctr">${traitsOf(c).map(t=>`<i title="${TRAITNAME[t]}">${TRAITIC[t]}</i>`).join('')}</span>${warn.length?`<span class="pcwarn">${warn.join('<br>')}</span>`:''}<span class="pcshp" title="${tx('anzeige.form_in_der_jetzigen_drehung')}">${miniShape(k,rot)}</span><span class="pcfd">${fdBoxHtml(k)}</span>${mile}</div>
    ${line?`<p class="pctx">${line}</p>`:''}
    <div class="pcend mkr2"><span class="a"><i>👥 Besucher</i><span>${fr.a0} → <b>${fr.ea}</b></span></span><span class="s"><i>🌿 Natur</i><span>${fr.s0} → <b>${fr.es}</b></span></span></div><p class="pcsub">${ok?tx('anzeige.inklusive_aller_boni_und'):tx('anzeige.grundwert_legen_sie_die_karte')}</p>${ok?rows:''}</div>`;
  if(ok&&PCBACK)return`<!--paper--><div class="pcard2 back" style="--pcc:${colOf(c)}">${pcBack(c,brk)}</div>`;
  let right='';if(ok){const Z=pcZoo(h,cur),T=TXT.de.karte||{},bx=(u,lab)=>{const P=Z[u],d=u==='a'?Z.dA:Z.dS;return`<div class="pczb ${u}"><div class="pczh"><i>${lab}</i><b class="${d<0?'neg':''}">${sgn(d)}</b></div>${pcBar(P)}</div>`};
    right=`<div class="pcr"><div class="pchd"><b>${pcPl(c)?tx('anzeige.was_die_bewirken',{pcTier:pcTier(c)}):c.cat==='gehege'?tx('anzeige.was_dieses_gehege_bewirkt'):tx('anzeige.was_dieses_gebaeude_bewirkt')}</b></div><p class="pcsatz">${pcSatz(c,{own:Z.a.own+Z.s.own,oth:Z.a.oth+Z.s.oth,zoo:Z.a.zoo+Z.s.zoo})}</p>${bx('a',tx('anzeige.besucher_im_zoo'))}${bx('s',tx('anzeige.natur_im_zoo'))}
      <div class="pcch"><i>${T.veraendert||tx('anzeige.was_sich_veraendert')}</i>${Z.ch.length?Z.ch.map(x=>`<span class="${x.neg?'neg':''}">${x.t}${x.u.split('').map(q=>`<em class="${q==='B'?'a':'s'}">${q}</em>`).join('')}</span>`).join(''):`<span class="nul">${T.nichts||tx('anzeige.sonst_aendert_sich_nichts_im')}</span>`}</div>
      ${Z.aff.length?`<p class="pcft">✨ ${T.leuchten||tx('anzeige.betroffene_gebaeude_leuchten')}</p>`:''}<p class="pcft">${T.umdrehen||tx('anzeige.antippen_rechenweg_auf_der')}</p></div>`}
  else right=`<div class="pcr wait"><p class="pcsatz">${(TXT.de.karte||{}).legen||tx('anzeige.legen_sie_die_karte_aufs')}</p></div>`;
  return`<!--paper--><div class="pcard2" ${ok?'data-pcflip="1"':''} style="--pcc:${colOf(c)}">${left}${right}</div>`}

/* 0.9918a: Banner-Reihe – Meilenstein, Vielfalt/Reinheit, Wunsch … erscheinen nacheinander (je 2,8 s); danach wird neu gezeichnet (Kampagnen-Tipp wartet) */
let MBQ=[],MBT=0;
function mbanner(html,cls){MBQ.push([html,cls||'']);mbNext()}
function mbNext(){if(MBT>Date.now()||!MBQ.length)return;const ba=document.querySelector('.boardarea');if(!ba){MBQ=[];return}const[h,c]=MBQ.shift(),bn=document.createElement('div');bn.className='mbanner'+(c?' '+c:'');bn.innerHTML=typeof bnFarbe==='function'?bnFarbe(h):h;ba.appendChild(bn);MBT=Date.now()+2800;
  setTimeout(()=>{bn.remove();MBT=0;if(MBQ.length)mbNext();else{try{if(state&&state.kamp)render()}catch(e){}}},2800)}
const mbBusy=()=>MBT>Date.now()||MBQ.length>0;
