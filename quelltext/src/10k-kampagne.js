//@@ modul: 10k-kampagne
/* ===== 0.9912a: Kampagne (Akt I, Gerüst + Zoo 1 „Flussufer“) =====
   Daten: daten/kampagne.json → KAMP_DATEN (Zoos, Ziele, Startdecks, Sterne, Szenen, Tipps, Belohnungen, Expedition, Texte).
   Speicher: META.kamp (wird gespeichert) = {slot, best:{zoo:[★,★,★]}, tips, tipsOff, erbe, exp, expVon, gDone, rwN};
   META.slots.kamp zeigt auf META.kamp.slot (Array-Eigenschaften speichert JSON nicht).
   Ein Kampagnen-Zoo ist ein Lauf mit run.tut (keine Bestwerte, Highscores, Fleiß, Hinweise) und run.kamp=<Zoo>; gRun() ist dafür null. */
const KAMP_DATEN=/*@@DATEN:kampagne@@*/null;
const KZ=id=>KAMP_DATEN.zoos[id]||null;
const ktx=(k,o)=>{let s=KAMP_DATEN.texte[k];if(s==null)s=k;if(o)for(const p in o)s=s.split('{'+p+'}').join(o[p]);return s};
const kampRun=()=>{try{const sl=activeSlot();return sl&&sl.run&&sl.run.kamp?sl.run:null}catch(e){return null}};
const kampEinfach=r=>{const Z=r&&KZ(r.kamp);return!!(Z&&Z.regeln&&Z.regeln.einfach)};
const kampShopAus=()=>{const r=kampRun(),Z=r&&KZ(r.kamp);return!!(Z&&Z.shop===false)};
const kampHabs=()=>{const r=kampRun();return r&&r.habs?r.habs.slice():null};
const kampThemaF=c=>{const r=kampRun(),Z=r&&KZ(r.kamp);return Z&&Z.thema&&c&&(Z.thema.includes(c.hab)||Z.thema.includes(c.rq))?(KAMP_DATEN.thema_f||1.3):1};
function kampMeta(){if(typeof META==='undefined'||!META)return null;const d={slot:null,best:{},tips:{},tipsOff:0,erbe:{nasen:1,karten:[]},exp:null,expVon:{},gDone:0,rwN:0};if(!META.kamp)META.kamp=d;for(const k in d)if(META.kamp[k]===undefined)META.kamp[k]=d[k];return META.kamp}
function kampLoad(){const KM=kampMeta();if(!KM)return;if(KM.slot&&!(KM.slot.run&&KM.slot.run.kamp&&KZ(KM.slot.run.kamp)))KM.slot=null;if(KM.slot)META.slots.kamp=KM.slot;else delete META.slots.kamp;KM.rwN=kampRwList().length;kampSync()}
const KAMPZOOS=()=>KAMP_DATEN.akte.flatMap(a=>a.zoos);
const kampBest=id=>{const KM=kampMeta();return(KM&&KM.best[id])||[0,0,0]};
const kampSum=()=>KAMPZOOS().reduce((t,id)=>t+kampBest(id).filter(Boolean).length,0);
const kampMax=()=>KAMP_DATEN.sterne_max||KAMPZOOS().length*3;
const kampOpen=id=>{const L=KAMPZOOS(),i=L.indexOf(id);return i===0||(i>0&&!!kampBest(L[i-1])[0])};
/* Stern-Schwellen: erreichte Belohnungen (Kennungen c:Karte, p:Profil, s:Spezialist) */
const kampRwList=()=>{const n=(()=>{try{return kampSum()}catch(e){return 0}})();return(KAMP_DATEN.belohnungen||[]).filter(B=>!B.bald&&B.sterne<=n)};
const kampRw=key=>{try{if(typeof META==='undefined'||!META||!META.kamp)return false;for(const B of kampRwList()){if((B.karten||[]).some(k=>'c:'+k===key))return true;if(B.profil&&'p:'+B.profil===key)return true;if(B.spez&&'s:'+B.spez===key)return true}return false}catch(e){return false}};
function kampSync(){for(const k in CARDS){const c=CARDS[k];if(c&&c.kamp==='exot')c.gone=kampRw('c:'+k)?0:1}}
const kampNext=()=>(KAMP_DATEN.belohnungen||[]).find(B=>B.sterne>kampSum());
const kampStarsTxt=a=>a.map(x=>x?'★':'☆').join('');

/* ---------- Kampagnen-Bildschirm ---------- */
function kampTitleSub(){try{const KM=kampMeta(),r=KM&&KM.slot&&KM.slot.run;return`<small>${r&&r.game&&KZ(r.kamp)?esc(KZ(r.kamp).name)+' · '+kampLaeuft(r.game):ktx('sterne_ges',{n:kampSum(),max:kampMax()})}</small>`}catch(e){return''}}
const kampLaeuft=g=>ktx('laeuft',{saison:(SEASONS[g.season]||SEASONS[0]).name,tag:(g.day||0)+1});
function kampNextHtml(){const B=kampNext();return`<p class="knext">${B?ktx('naechste',{n:B.sterne,icon:B.icon,text:B.text+(B.bald?' ('+ktx('bald')+')':'')}):ktx('alle_bel')}</p>`}
function kampExpTxt(){const KM=kampMeta(),E=KM&&KM.exp;if(!E)return'';const Z=KZ(E.zurueck);return`<p class="kexpl">${KAMP_DATEN.expedition.unterwegs.replace('{hab}',HAB[E.hab].icon+' '+HAB[E.hab].label).replace('{zoo}',esc(Z?Z.name:E.zurueck))}</p>`}
function kampHtml(){const KM=kampMeta(),r=KM.slot&&KM.slot.run,run0=r&&r.game&&KZ(r.kamp)?r:null;
  const akte=KAMP_DATEN.akte.map(A=>`<h3 class="kakt">${A.name} · ${A.titel}</h3>`+A.zoos.map(id=>{const Z=KZ(id),b=kampBest(id),op=kampOpen(id),L=KAMPZOOS(),prev=KZ(L[L.indexOf(id)-1]);
    const act=Z.bald?`<p class="kbald">${ktx('bald')}</p>`:!op?`<p class="kbald">${ktx('gesperrt',{zoo:prev?prev.name:''})}</p>`:`<div class="acts"><button class="btn ${b[0]?'sub':'main'}" data-kstart="${id}">${b.some(Boolean)?ktx('nochmal'):ktx('start')}</button></div>`;
    return`<div class="slot kzoo${Z.bald||!op?' kzl':''}"><h3>${Z.icon} ${esc(Z.name)} <span class="kst">${kampStarsTxt(b)}</span></h3><p>${esc(Z.region)}${run0&&run0.kamp===id?' · <b>'+kampLaeuft(run0.game)+'</b>':''}</p>${act}</div>`}).join('')).join('');
  return`<div class="bar2"><h2>${ktx('titel')}</h2><button class="btn sub" data-go="title">${ktx('zurueck')}</button></div><p class="hint" style="margin:0">${ktx('intro')}</p>
    <div class="ktot"><b>⭐ ${ktx('sterne_ges',{n:kampSum(),max:kampMax()})}</b>${kampNextHtml()}${kampExpTxt()}</div>
    ${run0?`<button class="btn main big" data-kweiter="1">${ktx('weiter')}<small>${KZ(run0.kamp).icon} ${esc(KZ(run0.kamp).name)} · ${kampLaeuft(run0.game)}</small></button>`:''}${akte}`}

/* ---------- Start / Weiterspielen ---------- */
function kampPlan(id){const Z=KZ(id),G=Z.gelaende;return withSeed('kamp|'+id+'|'+G.seed,()=>{GENHABS=Z.habs.slice();let m;try{m=genMap(G.karte,Math.random,0)}finally{GENHABS=null}
  return{zoo:0,cells:m.cells.map(c=>c.slice()),terr:[...m.terr].map(x=>x.slice()),ev:[],rule:Z.auflage?{id:Z.auflage}:null,gold:[],crown:null,opts:null,insp:'frei',prof:NOPROF,ban:null,map:G.karte}})}
function kampEnter(){const lm=META.lastMode,ls=META.lastSlot,KM=kampMeta();if(META.active!=='kamp')KM.prev=META.active;META.slots.kamp=KM.slot;enterCamp('kamp',false,'grund','z2');META.lastMode=lm;META.lastSlot=ls;saveMeta()}
function kampStart(id){const KM=kampMeta(),Z=KZ(id);if(!Z||Z.bald||!kampOpen(id))return;
  const deck=Z.startdeck.slice().concat(Z.erbe||[],KM.erbe.karten||[]),ret=KM.exp&&KM.exp.zurueck===id?KM.exp:null;if(ret){const L=(KAMP_DATEN.expedition.exoten[ret.hab]||[]);ret.tier=ret.tier||L[Math.floor(Math.random()*L.length)];if(ret.tier){deck.push(ret.tier);KM.erbe.karten.push(ret.tier)}KM.exp=null}
  const run={v:2,t0:Date.now(),days:4,lage:0,tut:true,kamp:id,zoo:0,perks:{},cards:[],spec:[],deckId:'grund',deck,habs:Z.habs.slice(),z2:1,stage:1,added:[],stats:newStats(),total:0,game:null,reward:null,zl:true,grow:{},maps:{0:Z.gelaende.karte},kRueck:ret&&ret.tier||undefined};
  run.plan=kampPlan(id);KM.slot={name:'Kampagne',created:Date.now(),last:Date.now(),game:null,perks:{},games:0,ctype:{},run};kampEnter()}
function kampWeiter(){const KM=kampMeta();if(!KM.slot||!KM.slot.run)return;kampEnter()}
function kampZooStart(run){const Z=KZ(run.kamp),KM=kampMeta();state.tT=Z.ziele.slice();state.events=[];
  state.kamp={id:run.kamp,st:[0,0,0],d3:{},tp:0,q:[{a:'start'}],qk:0,g:Z.gefuehrt&&!KM.gDone?0:2,ev:{},tip:null,tipTag:null};
  if(run.kRueck)state.kamp.q.push({a:'rueck',t:run.kRueck});
  if(state.kamp.g===0){const gk=KAMP_DATEN.gefuehrt.karte;if(!state.hand.includes(gk)){const i=state.deck.indexOf(gk);if(i>=0){const t=state.hand[0];state.hand[0]=gk;state.deck[i]=t}else state.kamp.g=2}}
  syncCtx()}

/* ---------- Sterne ---------- */
// Kennungen in kampagne.json zoos.*.sterne[].id; je Stern {ok, p (Fortschritt als Text)}
const STERN_WIRKUNG={
  geschafft:(S,D)=>({ok:S.phase==='win',p:`${Math.min(4,S.season+(S.phase==='win'?1:0))}/4`}),
  treffpunkt:(S,D)=>({ok:(S.kamp.tp||0)>=(D.n||4),p:`${Math.min(D.n||4,S.kamp.tp||0)}/${D.n||4}`}),
  schnellstart:(S,D)=>{const n=Object.keys(S.kamp.d3||{}).length;return{ok:n>=(D.n||2),p:`${Math.min(D.n||2,n)}/${D.n||2}`}}};
// höchste Zahl verschiedener Tierarten neben einem Gastro-Gebäude (für Treffpunkt)
const kampTreff=bs=>{const idx=mkIndex(bs);let m=0;for(const b of bs){if(!isCat(b,'essen'))continue;m=Math.max(m,new Set(nbrs(b,idx).filter(n=>isCat(n,'gehege')).map(n=>spK(n.key))).size)}return m};
const kampStarsNow=()=>{const K0=state.kamp,Z=KZ(K0.id);return Z.sterne.map((D,i)=>{let r={ok:false,p:''};try{r=(STERN_WIRKUNG[D.id]||(()=>r))(state,D)}catch(e){}return Object.assign({D,i,have:!!K0.st[i]},r)})};
function kampStarEarn(i){const K0=state.kamp,KM=kampMeta();if(K0.st[i])return;K0.st[i]=1;const b=(KM.best[K0.id]=KM.best[K0.id]||[0,0,0]);b[i]=1;kampSync();K0.q.push({a:'stern',i});try{Sfx.combo()}catch(e){}saveMeta()}

/* ---------- Tipps (💡 nach dem ersten Mal, höchstens einer pro Tag, je Kampagne einmal) ---------- */
const kampHand=f=>state.hand.some(k=>CARDS[k]&&f(CARDS[k],k));
const TIPP_WIRKUNG={
  tagende:S=>S.phase==='review'||!!S.kamp.ev.tagende,
  kartenwahl:S=>S.phase==='draft',
  nachbar:S=>{if(S.phase!=='play'&&S.phase!=='review')return false;const idx=mkIndex(S.buildings);return S.buildings.some(b=>{const c=CARDS[b.key];if(!c||!c.bonus)return false;try{const o=c.bonus(nbrs(b,idx),S.buildings,b)||{};return(o.a||0)+(o.s||0)>0}catch(e){return false}})},
  gastro:S=>S.phase==='play'&&(kampHand(c=>c.cat==='essen')||S.buildings.some(b=>isCat(b,'essen'))),
  natur:S=>S.phase==='play'&&kampHand(c=>c.cat==='schutz'),
  bratwurst:S=>S.phase==='play'&&kampHand((c,k)=>baseK(k)==='bratwurst'),
  bp_leer:S=>S.phase==='play'&&S.buildings.length>0&&S.bp<=0,
  frueh:S=>!!S.kamp.ev.frueh,
  knapp:S=>S.phase==='seasonWon'&&S.season===0&&!!S.fruehMiss&&S.seasonScore>=.7*seOf(0).target,
  nasenbaer:S=>S.buildings.some(b=>baseK(b.key)==='nasenbaer')};
function kampTipCheck(){const K0=state.kamp,KM=kampMeta();if(KM.tipsOff||K0.tip||K0.q.length||K0.g===0||state.phase==='scoring')return;const tag=state.season*10+state.day;if(K0.tipTag===tag)return;
  for(const T of KAMP_DATEN.tipps){if(KM.tips[T.id])continue;let ok=false;try{ok=!!(TIPP_WIRKUNG[T.id]&&TIPP_WIRKUNG[T.id](state))}catch(e){}if(ok){K0.tip=T.id;K0.tipTag=tag;KM.tips[T.id]=1;saveMeta();return}}}
const kampTipTxt=id=>{const T=KAMP_DATEN.tipps.find(x=>x.id===id);return T?T.t:''};

/* ---------- Prüfung bei jedem Zeichnen (vor dem Fenster) ---------- */
function kampCheck(){const K0=state.kamp;if(!K0)return;const Z=KZ(K0.id);if(!Z)return;
  if(state.buildings.length){K0.tp=Math.max(K0.tp||0,kampTreff(state.buildings))}
  if((state.phase==='seasonWon'||state.phase==='win')&&!state.fruehMiss&&state.day<=2)K0.d3[state.season]=1;
  if((state.phase==='seasonWon'||state.phase==='win')&&!state.fruehMiss&&state.day<DAYS-1)K0.ev.frueh=1;
  if(state.phase==='review')K0.ev.tagende=1;
  if(K0.g===0&&state.buildings.length){K0.g=1;kampMeta().gDone=1}
  if(K0.g===1&&state.buildings.length>=2)K0.g=2;
  kampStarsNow().forEach(s=>{if(s.ok&&!s.have)kampStarEarn(s.i)});
  if((state.phase==='win'||state.phase==='lost')&&!K0.endQ&&!K0.q.length){K0.endQ=1;K0.q.push({a:state.phase==='win'?'ende':'verloren'})}
  kampTipCheck()}

/* ---------- Fenster (Szenen, Sterne, Expedition, Ende) ---------- */
const kampJ=(t,extra='')=>`<div class="ghint kgh"><div class="gh1">${ktx('jasper')}</div><p>${t}</p>${extra}</div>`;
function kampChunks(sc){const Z=KZ(state.kamp.id),S=Z.szenen||{};
  if(sc.a==='start')return S.start||[];if(sc.a==='ende')return S.ende||[];if(sc.a==='verloren')return(S.verloren||[]).map(t=>t.replace('{saison}',seOf(state.season).name));
  if(sc.a==='stern'){const D=Z.sterne[sc.i];return[(KAMP_DATEN.sterne_szenen[sc.i]||'').replace('{stern}',D?D.name:'')]}
  if(sc.a==='rueck'){const c=CARDS[sc.t];return[KAMP_DATEN.expedition.rueckkehr.replace('{tier}',c?`<b>${c.icon} ${c.name}</b>`:'')]}return['']}
function kampStarList(){return`<div class="kstl">${kampStarsNow().map(s=>`<div class="kstr${s.have?' on':''}"><span class="kstar">${s.have?'★':'☆'}</span><div><b>${esc(s.D.name)}</b> <small>${s.have?ktx('stern_ok'):s.p?s.p:ktx('stern_offen')}</small><br><span>${esc(s.D.text)}</span></div></div>`).join('')}</div>`}
function kampModalHtml(){const run=kampRun();if(!run||!state||!state.kamp)return null;kampCheck();const K0=state.kamp,Z=KZ(K0.id);
  if(K0.q.length){const sc=K0.q[0],C=kampChunks(sc),k=Math.min(K0.qk||0,C.length-1),last=k>=C.length-1;
    const ti=sc.a==='start'?`${Z.icon} ${esc(Z.name)}`:sc.a==='stern'?'⭐ '+kampStarsTxt(K0.st):sc.a==='ende'?ktx('geschafft_t',{icon:Z.icon,zoo:esc(Z.name)}):sc.a==='verloren'?ktx('verloren_t'):ktx('exp_titel');
    return`<h2>${ti}</h2>${kampJ(C[k]||'',sc.a==='start'&&last?kampStarList():'')}<div class="tnav">${k>0?`<button class="btn sub" data-kq="-1">${ktx('zurueck_btn')}</button>`:''}<button class="btn main" data-kq="1">${last?(sc.a==='start'?'Los geht\'s':'OK'):ktx('weiter_btn')}</button></div>`}
  if(modal==='kstern')return`<h2>${ktx('stern_titel',{zoo:esc(Z.name)})}</h2>${kampStarList()}<p class="hint" style="margin:0">${ktx('beste',{sterne:kampStarsTxt(kampBest(K0.id))})}</p><button class="btn main" data-kszu="1">OK</button>`;
  if(state.phase==='win'||state.phase==='lost'){const E=KAMP_DATEN.expedition,KM=kampMeta();
    if(state.phase==='win'&&Z.expedition&&!KM.exp&&!KM.expVon[K0.id]&&!K0.expSkip)return`<h2>${ktx('exp_titel')}</h2>${kampJ(E.abschied)}<p class="hint" style="margin:0">${ktx('exp_frei')}</p><div class="kexpg">${E.habs.map(h=>`<button class="btn sub" data-kexp="${h}">${HAB[h].icon} ${HAB[h].label}</button>`).join('')}</div>`;
    const nb=kampRwList().length>KM.rwN?kampRwList().slice(KM.rwN):[];
    return`<h2>${state.phase==='win'?ktx('geschafft_t',{icon:Z.icon,zoo:esc(Z.name)}):ktx('verloren_t')}</h2><div class="bigscore">${fmt(state.totalScore)}</div>${kampStarList()}<p class="hint" style="margin:0">${ktx('beste',{sterne:kampStarsTxt(kampBest(K0.id))})}</p>${nb.map(B=>`<p class="knew">${ktx('neue_bel',{icon:B.icon,text:B.text})}</p>`).join('')}${kampNextHtml()}${KM.exp?kampExpTxt():''}
      ${state.phase==='lost'?`<button class="btn main" data-kretry="1">${ktx('nochmal_zoo')}</button><button class="btn sub" data-kfin="1">${ktx('zur_kampagne')}</button>`:`<button class="btn main" data-kfin="1">${ktx('zur_kampagne')}</button>`}`}
  return null}
// 💡-Tipp in einem Fenster (Kartenwahl, Saison geschafft …) als Jasper-Kasten
function kampGhint(){const K0=state&&state.kamp;if(!K0||!K0.tip||K0.q.length)return'';if(state.phase==='play'||state.phase==='review'||state.phase==='scoring')return'';return kampJ('💡 '+kampTipTxt(K0.tip),`<button class="btn sub" data-ktok="1">${ktx('ok')}</button>`)}
function kampFin(retry){const KM=kampMeta(),id=state&&state.kamp&&state.kamp.id;KM.rwN=kampRwList().length;KM.slot=null;delete META.slots.kamp;state=null;modal=null;META.active=KM.prev!=null&&META.slots[KM.prev]?KM.prev:null;KM.prev=null;
  try{$('coach').classList.remove('gshow');$('coach').innerHTML=''}catch(e){}
  if(retry&&id){kampStart(id);return}
  screen='kamp';screenArg={};const sl=activeSlot()||(META.lastSlot!=null?META.slots[META.lastSlot]:null);if(sl)applySlot(sl);else{applyPerks({});UNLOCK=new Set()}saveMeta();renderAll()}
function kampBind(root){
  root.querySelectorAll('[data-kq]').forEach(b=>b.onclick=()=>{const K0=state.kamp;if(!K0||!K0.q.length)return;const d=+b.dataset.kq,C=kampChunks(K0.q[0]);Sfx.select();if(d<0){K0.qk=Math.max(0,(K0.qk||0)-1)}else if((K0.qk||0)<C.length-1)K0.qk=(K0.qk||0)+1;else{K0.q.shift();K0.qk=0}saveMeta();render()});
  root.querySelectorAll('[data-kszu]').forEach(b=>b.onclick=()=>{modal=null;Sfx.select();render()});
  root.querySelectorAll('[data-kexp]').forEach(b=>b.onclick=()=>{const KM=kampMeta(),h=b.dataset.kexp;if(KM.exp||!HAB[h])return;KM.exp={hab:h,von:state.kamp.id,zurueck:KAMP_DATEN.expedition.zurueck};KM.expVon[state.kamp.id]=1;Sfx.sparkle();saveMeta();render()});
  root.querySelectorAll('[data-kfin]').forEach(b=>b.onclick=()=>{Sfx.select();kampFin(false)});
  root.querySelectorAll('[data-kretry]').forEach(b=>b.onclick=()=>{Sfx.select();kampFin(true)});
  root.querySelectorAll('[data-ktok]').forEach(b=>b.onclick=()=>{if(state&&state.kamp)state.kamp.tip=null;Sfx.select();render()});
  root.querySelectorAll('[data-ktips]').forEach(b=>b.onclick=()=>{const KM=kampMeta();KM.tipsOff=+b.dataset.ktips?1:0;if(KM.tipsOff&&state&&state.kamp)state.kamp.tip=null;saveMeta();Sfx.select();renderModal()})}
function kampMenuHtml(){if(!kampRun())return'';const KM=kampMeta();return`<div class="setrow"><span>💡 Jasper-Tipps:</span>${[[0,'An'],[1,'Aus']].map(([v,l])=>`<button class="chip2 ${(KM.tipsOff?1:0)===v?'on':''}" data-ktips="${v}">${l}</button>`).join('')}</div>`}

/* ---------- Sterne-Leiste oben ---------- */
function kampBadge(){if(!state||!state.kamp||!kampRun())return'';const S=kampStarsNow(),nx=S.find(s=>!s.have);return`<button class="evb wbb wrb kstb${S.every(s=>s.have)?' ok':''}" data-ev="kstern" title="Sterne in diesem Zoo" aria-label="Sterne: Aufgaben anzeigen">⭐ <span class="kstar">${kampStarsTxt(state.kamp.st)}</span>${nx&&nx.i>0&&nx.p?` <small>${esc(nx.D.name)} ${nx.p}</small>`:''}</button>`}

/* ---------- Jasper-Kasten im Spiel (geführter erster Bau, Tipps) ---------- */
function kampAt(){const K0=state.kamp;if(K0.at!==undefined)return K0.at;const key=KAMP_DATEN.gefuehrt.karte;let best=null,bd=1e9;const ctr=centroid(BOARD.map(c=>c.slice()));
  for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(!cs||!fits(state.buildings,cs,key))continue;const[x,y]=centroid(cs),d=(x-ctr[0])**2+(y-ctr[1])**2;if(d<bd-1e-9){bd=d;best=cs.map(c=>hk(...c))}}
  K0.at=best;return best}
const kampPvCells=()=>{const k=selKey();if(!k||!state.preview)return null;try{return placeCells(k,state.rot,state.preview.q,state.preview.r)}catch(e){return null}};
function kampMarks(){try{if(!state||!state.kamp||!kampRun()||state.kamp.g!==0||state.phase!=='play'||selKey()!==KAMP_DATEN.gefuehrt.karte)return'';const at=kampAt();if(!at)return'';const P=at.map(k=>k.split(',').map(Number)),[cx,cy]=centroid(P);
  return P.map(([q,r])=>{const[x,y]=px(q,r);return`<polygon class="tgo" points="${hexPts(x,y,SZ*.86)}" pointer-events="none"/>`}).join('')+`<text class="tgar" x="${cx.toFixed(2)}" y="${(cy-SZ*1.25).toFixed(2)}" pointer-events="none">👇</text>`}catch(e){return''}}
function kampCoach(){const c=$('coach'),K0=state.kamp;document.body.classList.remove('tutmode');document.querySelectorAll('#hand .card.tutgo').forEach(e=>e.classList.remove('tutgo'));['btnRot','btnBuild'].forEach(i=>{const e=$(i);if(e)e.classList.remove('tutgo')});
  let t='',btn='';const G=KAMP_DATEN.gefuehrt,gk=G.karte;
  if(K0&&!K0.q.length&&state.phase==='play'&&K0.g===0){const at=kampAt();if(!at)K0.g=1;else if(selKey()!==gk){t=G.antippen.replace('{karte}',CARDS[gk].icon+' '+CARDS[gk].name);const i=state.hand.indexOf(gk),el=document.querySelectorAll('#hand .card')[i];if(el)el.classList.add('tutgo')}
    else{const pv=kampPvCells(),ok=pv&&pv.map(x=>hk(...x)).sort().join('|')===at.slice().sort().join('|');if(!pv)t=G.feld;else{t=G.drehen;const e=$(ok?'btnBuild':'btnRot');if(e)e.classList.add('tutgo')}}}
  else if(K0&&!K0.q.length&&state.phase==='play'&&K0.g===1){t=G.frei;btn=`<button class="btn sub" data-kgok="1">${ktx('ok')}</button>`}
  else if(K0&&!K0.q.length&&K0.tip&&(state.phase==='play'||state.phase==='review')){t='💡 '+kampTipTxt(K0.tip);btn=`<button class="btn sub" data-ktok="1">${ktx('ok')}</button>`}
  c.classList.remove('small','task');c.classList.toggle('gshow',!!t);c.innerHTML=t?`<div class="ch"><span>${ktx('jasper')}</span></div><p>${t}</p>${btn}`:''}
$('coach').addEventListener('click',e=>{if(!state||!state.kamp||!kampRun())return;if(e.target.closest('[data-kgok]')){state.kamp.g=2;Sfx.select();render();return}if(e.target.closest('[data-ktok]')){state.kamp.tip=null;Sfx.select();render()}});
