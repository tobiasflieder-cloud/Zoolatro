//@@ modul: 10k-kampagne
/* ===== 0.9912a: Kampagne (Akt I, Gerüst + Zoo 1 „Flussufer“); 0.9913a: Zoo 2 „Oase“, Zoo 3 „Regenwaldstation“, Nasenbär-Stufen, Expedition, Leittier =====
   Daten: daten/kampagne.json → KAMP_DATEN (Zoos, Ziele, Startdecks, Sterne, Szenen, Tipps, Belohnungen, Expedition, Texte).
   Speicher: META.kamp (wird gespeichert) = {slot, best:{zoo:[★,★,★]}, tips, tipsOff, erbe, exp, expVon, gDone, rwN};
   META.slots.kamp zeigt auf META.kamp.slot (Array-Eigenschaften speichert JSON nicht).
   Ein Kampagnen-Zoo ist ein Lauf mit run.tut (keine Bestwerte, Highscores, Fleiß, Hinweise) und run.kamp=<Zoo>; gRun() ist dafür null. */
const KAMP_DATEN=/*@@DATEN:kampagne@@*/null;
const KZ=id=>KAMP_DATEN.zoos[id]||null;
const ktx=(k,o)=>{let s=KAMP_DATEN.texte[k];if(s==null)s=k;if(o)for(const p in o)s=s.split('{'+p+'}').join(o[p]);return s};
const kampRun=()=>{try{const sl=activeSlot();return sl&&sl.run&&sl.run.kamp?sl.run:null}catch(e){return null}};
/* 0.9913a: Regel-Schalter je Kampagnen-Zoo (regeln_standard + zoos.*.regeln), in syncCtx → KREG */
const KREGC={};
function kampRegeln(r){const id=r&&r.kamp;if(!id)return{};if(!KREGC[id])KREGC[id]=Object.assign({},KAMP_DATEN.regeln_standard||{},(KZ(id)||{}).regeln||{});return KREGC[id]}
const kampEinfach=r=>!!kampRegeln(r).einfach;
const kampBusy=()=>{try{return!!(state&&state.kamp&&state.kamp.q&&state.kamp.q.length&&kampRun())}catch(e){return false}};
/* Shop je Zoo: false = kein Shop, Liste = offene Reiter */
const kampShopT=()=>{const r=kampRun(),Z=r&&KZ(r.kamp);return Z&&Array.isArray(Z.shop)?Z.shop:null};
const kampShopOk=t=>{const T=kampShopT();return!T||T.includes(t)};
const kampShopHint=()=>kampShopT()?`<div class="kshl">${kampJ(ktx('shop_akt2'))}</div>`:'';  /* 0.9915a: als Jasper-Satz */
const kampShopLk=()=>{try{const K0=state&&state.kamp;if(!K0||state.phase!=='shop'||!kampRun())return null;if(K0.gs===0)return{tab:'run',kind:'mappe'};if(K0.gs===1)return{tab:'run',kind:'-'};return null}catch(e){return null}};

const kampShopAus=()=>{const r=kampRun(),Z=r&&KZ(r.kamp);return!!(Z&&Z.shop===false)};
const kampHabs=()=>{const r=kampRun();return r&&r.habs?r.habs.slice():null};
const KSEAS=['fruehling','sommer','herbst','winter'];
/* 0.9914a: Kartenarten in der Kartenwahl je Jahreszeit (zoos.*.kategorien), sonst alle */
const kampKatOk=c=>{try{const r=kampRun(),Z=r&&KZ(r.kamp),L=Z&&Z.kategorien&&state&&Z.kategorien[KSEAS[state.season]];if(c&&Z&&Z.karten_aus&&Z.karten_aus.includes(baseK(c.key||'')))return false;return!L||!c||L.includes(c.cat)}catch(e){return true}};  /* 0.9915a: karten_aus = in diesem Zoo nie (Kartenwahl, Shop) */
const kampThemaF=c=>{const r=kampRun(),Z=r&&KZ(r.kamp);return Z&&Z.thema&&c&&(Z.thema.includes(c.hab)||(c.hab2&&Z.thema.includes(c.hab2))||Z.thema.includes(c.rq))?(KAMP_DATEN.thema_f||1.3):1};
function kampMeta(){if(typeof META==='undefined'||!META)return null;const d={slot:null,best:{},tips:{},tipsOff:0,erbe:{nasen:1,karten:[]},exp:null,expVon:{},gDone:0,gDoneZ:{},gsDone:0,rwN:0,seed:null,played:{}};if(!META.kamp)META.kamp=d;for(const k in d)if(META.kamp[k]===undefined)META.kamp[k]=d[k];if(!META.kamp.seed)META.kamp.seed=Date.now().toString(36);kampMig18(META.kamp);/* ohne Math.random: der Zufall des normalen Spiels bleibt unberührt */return META.kamp}
/* 0.9918a: Merker speichern den Zoo, in dem sie zuerst kamen (alte Werte 1 → typischer Zoo) */
function kampMig18(KM){if(KM.v18)return;KM.v18=1;const T=KM.tips||{};if(T.vielfalt&&!T.besucher_vielfalt)T.besucher_vielfalt=T.vielfalt;delete T.vielfalt;for(const k in T)if(T[k]===1||T[k]===true)T[k]='flussufer';
  if(KM.bpDone===1)KM.bpDone='flussufer';if(KM.nxDone===1)KM.nxDone='flussufer';if(KM.gsDone===1)KM.gsDone='oase';for(const id in KM.best||{})if((KM.best[id]||[]).some(Boolean))(KM.played=KM.played||{})[id]=1}
/* 0.9918a: gilt ein Merker als „schon gesehen“? Mit Jaspers Hilfen zählen Merker dieses Zoos nicht */
const kampSeen=v=>!!v&&!(state&&state.kamp&&state.kamp.hilfen&&v===state.kamp.id);
const kampAsk=id=>{const KM=kampMeta();return!!(KM&&!KM.tipsOff&&KM.played&&KM.played[id])};
function kampHilfeHtml(id){const Z=KZ(id);return`<div class="overlay" id="kHilfe"><div class="modal kfrage" role="dialog"><h3>${ktx('hilfe_titel')}</h3><p>${ktx('hilfe_text',{zoo:esc(Z?Z.name:'')})}</p><div class="acts"><button class="btn main" data-khilfe="1">${ktx('hilfe_ja')}</button><button class="btn sub" data-khilfe="0">${ktx('hilfe_nein')}</button></div></div></div>`}
function kampLoad(){const KM=kampMeta();if(!KM)return;if(KM.slot&&!(KM.slot.run&&KM.slot.run.kamp&&KZ(KM.slot.run.kamp)))KM.slot=null;if(KM.slot)META.slots.kamp=KM.slot;else delete META.slots.kamp;KM.rwN=kampRwList().length;kampSync()}
const KAMPZOOS=()=>KAMP_DATEN.akte.flatMap(a=>a.zoos);
const kampBest=id=>{const KM=kampMeta();return(KM&&KM.best[id])||[0,0,0]};
const kampSum=()=>KAMPZOOS().reduce((t,id)=>t+kampBest(id).filter(Boolean).length,0);
const kampMax=()=>KAMP_DATEN.sterne_max||KAMPZOOS().length*3;
const kampOpen=id=>{const L=KAMPZOOS(),i=L.indexOf(id);return i===0||(i>0&&!!kampBest(L[i-1])[0])};
/* Stern-Schwellen: erreichte Belohnungen (Kennungen c:Karte, p:Profil, s:Spezialist) */
const kampAktSum=key=>{const A=KAMP_DATEN.akte.find(a=>a.key===key);return A?A.zoos.reduce((t,id)=>t+kampBest(id).filter(Boolean).length,0):0};
const kampLeit=()=>{const L=KAMP_DATEN.leittier,A=L&&KAMP_DATEN.akte.find(a=>a.key===L.akt);if(!L||L.bald||!A)return null;return kampAktSum(L.akt)>=A.zoos.length*3?{icon:L.icon,text:L.text,karten:[L.karte],leit:1}:null};
const kampRwList=()=>{const n=(()=>{try{return kampSum()}catch(e){return 0}})();const L=(KAMP_DATEN.belohnungen||[]).filter(B=>!B.bald&&B.sterne<=n);try{const T=kampLeit();if(T)L.push(T)}catch(e){}return L};
const kampRw=key=>{try{if(typeof META==='undefined'||!META||!META.kamp)return false;for(const B of kampRwList()){if((B.karten||[]).some(k=>'c:'+k===key))return true;if(B.profil&&'p:'+B.profil===key)return true;if(B.spez&&'s:'+B.spez===key)return true}return false}catch(e){return false}};
function kampSync(){for(const k in CARDS){const c=CARDS[k];if(c&&(c.kamp==='exot'||c.kamp==='leit'))c.gone=kampRw('c:'+k)?0:1;else if(c&&c.kamp==='erbe'&&c.hab!=='frei')c.gone=1}}/* 0.9913a: Erbe-Varianten mit Lebensraum (Nasenbär 3s/3q) nie im normalen Spiel */
const kampNext=()=>(KAMP_DATEN.belohnungen||[]).find(B=>B.sterne>kampSum());
const kampStarsTxt=a=>a.map(x=>x?'★':'☆').join('');

/* ---------- Kampagnen-Bildschirm ---------- */
function kampTitleSub(){try{const KM=kampMeta(),r=KM&&KM.slot&&KM.slot.run;return`<small>${r&&r.game&&KZ(r.kamp)?esc(KZ(r.kamp).name)+' · '+kampLaeuft(r.game):ktx('sterne_ges',{n:kampSum(),max:kampMax()})}</small>`}catch(e){return''}}
const kampGDone=id=>{const KM=kampMeta();return id==='flussufer'?!!KM.gDone:!!(KM.gDoneZ||{})[id]};
const kampG=()=>{const Z=state&&state.kamp&&KZ(state.kamp.id),g=Z&&Z.gefuehrt;return Object.assign({frei:true},KAMP_DATEN.gefuehrt,g&&typeof g==='object'?g:{})};
const kampLaeuft=g=>ktx('laeuft',{saison:(SEASONS[g.season]||SEASONS[0]).name,tag:(g.day||0)+1});
function kampNextHtml(){const B=kampNext();return`<p class="knext">${B?ktx('naechste',{n:B.sterne,icon:B.icon,text:B.text+(B.bald?' ('+ktx('bald')+')':'')}):ktx('alle_bel')}</p>`}
function kampExpTxt(){const KM=kampMeta(),E=KM&&KM.exp;if(!E)return'';const Z=KZ(E.zurueck),hb=HAB[E.hab].icon+' '+HAB[E.hab].label;return`<p class="kexpl">${Z?KAMP_DATEN.expedition.unterwegs.replace('{hab}',hb).replace('{zoo}',esc(Z.name)):(KAMP_DATEN.expedition.unterwegs_akt2||'').replace('{hab}',hb)}</p>`}
function kampHtml(){const KM=kampMeta(),r=KM.slot&&KM.slot.run,run0=r&&r.game&&KZ(r.kamp)?r:null;
  const akte=KAMP_DATEN.akte.map(A=>`<h3 class="kakt">${A.name} · ${A.titel}</h3>`+A.zoos.map(id=>{const Z=KZ(id),b=kampBest(id),op=kampOpen(id),L=KAMPZOOS(),prev=KZ(L[L.indexOf(id)-1]);
    const act=Z.bald?`<p class="kbald">${ktx('bald')}</p>`:!op?`<p class="kbald">${ktx('gesperrt',{zoo:prev?prev.name:''})}</p>`:`<div class="acts"><button class="btn ${b[0]?'sub':'main'}" data-kstart="${id}">${b.some(Boolean)?ktx('nochmal'):ktx('start')}</button></div>`;
    return`<div class="slot kzoo${Z.bald||!op?' kzl':''}"><h3>${Z.icon} ${esc(Z.name)} <span class="kst">${kampStarsTxt(b)}</span></h3><p>${esc(Z.region)}${run0&&run0.kamp===id?' · <b>'+kampLaeuft(run0.game)+'</b>':''}</p>${act}</div>`+(Z.akt2_hinweis&&b[0]?`<p class="kakt2">${ktx('akt2_bald')}</p>`:'')}).join('')).join('');
  return`<div class="bar2"><h2>${ktx('titel')}</h2><button class="btn sub" data-go="title">${ktx('hauptmenu')}</button></div><p class="hint" style="margin:0">${ktx('intro')}</p>
    <div class="ktot"><b>⭐ ${ktx('sterne_ges',{n:kampSum(),max:kampMax()})}</b>${kampNextHtml()}${kampExpTxt()}</div>
    ${screenArg&&screenArg.kHilfe?kampHilfeHtml(screenArg.kHilfe):''}${run0?`<button class="btn main big" data-kweiter="1">${ktx('weiter')}<small>${KZ(run0.kamp).icon} ${esc(KZ(run0.kamp).name)} · ${kampLaeuft(run0.game)}</small></button>`:''}${akte}`}

/* ---------- Start / Weiterspielen ---------- */
function kampPlan(id){const Z=KZ(id),G=Z.gelaende,R=Z.regeln||{};return withSeed('kamp|'+id+'|'+G.seed,()=>{GENHABS=Z.habs.slice();let m;try{m=genMap(G.karte,Math.random,0)}finally{GENHABS=null}
  const gk=kampGoldKrone(m,R.gold?(G.gold!=null?G.gold:3):0,!!R.krone);
  return{zoo:0,cells:m.cells.map(c=>c.slice()),terr:[...m.terr].map(x=>x.slice()),ev:[],rule:Z.auflage?{id:Z.auflage}:null,gold:gk.gold,crown:gk.crown,opts:null,insp:'frei',prof:NOPROF,ban:null,map:G.karte}})}
/* 0.9913a: Gold-/Kronenfelder wie initZl (Kronenfeld mit Platz für 4-Felder-Gehege, Goldfelder mit Abstand), aber ohne Stufen/Lauf-Einflüsse */
function kampGoldKrone(m,ng,krone){if(!ng&&!krone)return{gold:[],crown:null};const kb=BOARD.map(c=>c.slice()),kt=TERR;try{setBoard(m.cells);TERR=m.terr;
  const all=BOARD.map(([q,r])=>hk(q,r)).filter(k=>TERR.get(k)!=='block'),plain=shuffle(all.filter(k=>!TERR.get(k))),rest=shuffle(all),no=()=>false,hd=(a,b)=>{const[q1,r1]=a.split(',').map(Number),[q2,r2]=b.split(',').map(Number),dq=q1-q2,dr=r1-r2;return(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2};
  const crown=krone?crownPick(plain,null,no):null,g=[];for(const minD of[2,1])for(const k of rest){if(g.length>=ng)break;if(k===crown||g.includes(k))continue;if([...g,crown].filter(Boolean).every(x=>hd(x,k)>=minD))g.push(k)}return{gold:g,crown}}
  finally{setBoard(kb);TERR=kt}}
function kampEnter(){const lm=META.lastMode,ls=META.lastSlot,KM=kampMeta();if(META.active!=='kamp')KM.prev=META.active;META.slots.kamp=KM.slot;enterCamp('kamp',false,'grund','z2');META.lastMode=lm;META.lastSlot=ls;saveMeta()}
/* Erbe-Exoten: {k, ab} (ab = Rückkehr-Zoo; alte Einträge ohne ab gelten ab der Regenwaldstation) */
const kampIdx=id=>KAMPZOOS().indexOf(id);
const kampErbeK=id=>(kampMeta().erbe.karten||[]).map(e=>typeof e==='string'?{k:e,ab:KAMP_DATEN.expedition.zurueck}:e).filter(e=>CARDS[e.k]&&kampIdx(e.ab)>=0&&kampIdx(e.ab)<=kampIdx(id)).map(e=>e.k);
const kampExpZiel=Z=>Z&&Z.expedition?(Z.expedition.zurueck||KAMP_DATEN.expedition.zurueck):null;
function kampExpTier(KM,hab){const L=KAMP_DATEN.expedition.exoten[hab]||[];return L.length?withSeed('kexp|'+KM.seed+'|'+hab,()=>L[Math.floor(Math.random()*L.length)]):null}
function kampStart(id,hilfe){const KM=kampMeta(),Z=KZ(id);if(!Z||Z.bald||!kampOpen(id))return;
  if(hilfe==null&&kampAsk(id)){screen='kamp';screenArg={kHilfe:id};renderAll();return}  /* 0.9918a: Zoo schon gespielt → Frage „Mit Jaspers Hilfen spielen?“ */
  (KM.played=KM.played||{})[id]=1;
  const ret=KM.exp&&KM.exp.zurueck===id?KM.exp:null;if(ret){ret.tier=ret.tier||kampExpTier(KM,ret.hab);if(ret.tier)KM.erbe.karten.push({k:ret.tier,ab:id});KM.exp=null}
  const deck=Z.startdeck.slice().concat(Z.erbe||[],kampErbeK(id));
  const run={v:2,t0:Date.now(),days:4,lage:0,tut:true,kamp:id,zoo:0,perks:{},cards:[],spec:[],deckId:'grund',deck,habs:Z.habs.slice(),z2:1,stage:1,added:[],stats:newStats(),total:0,game:null,reward:null,zl:true,grow:{},maps:{0:Z.gelaende.karte},kRueck:ret&&ret.tier||undefined,hilfen:hilfe?1:0};
  run.plan=kampPlan(id);KM.slot={name:'Kampagne',created:Date.now(),last:Date.now(),game:null,perks:{},games:0,ctype:{},run};kampEnter()}
function kampWeiter(){const KM=kampMeta();if(!KM.slot||!KM.slot.run)return;kampEnter()}
function kampZooStart(run){const Z=KZ(run.kamp),KM=kampMeta();state.tT=Z.ziele.slice();state.events=[];
  state.kamp={id:run.kamp,hilfen:run.hilfen?1:0,st:[0,0,0],sz:{},b0:(KM.best[run.kamp]||[0,0,0]).slice(),q:[{a:'start'}],qk:0,g:Z.gefuehrt&&(run.hilfen||!kampGDone(run.kamp))?0:2,ev:{},tip:null,tipTag:null,pers:Z.nasen?{s:0,q:0,fix:null,fixS:null}:null};
  if(run.kRueck)state.kamp.q.push({a:'rueck',t:run.kRueck});
  if(state.kamp.g===0){const gk=kampG().karte;if(!state.hand.includes(gk)){const i=state.deck.indexOf(gk);if(i>=0){const t=state.hand[0];state.hand[0]=gk;state.deck[i]=t}else state.kamp.g=2}}
  syncCtx()}

/* ---------- Sterne ---------- */
// Kennungen in kampagne.json zoos.*.sterne[].id; je Stern {ok, p (Fortschritt als Text)}
const STERN_WIRKUNG={
  geschafft:(S,D)=>({ok:S.phase==='win',p:`${Math.min(4,S.season+(S.phase==='win'?1:0))}/4`}),
  treffpunkt:(S,D)=>{const n=kampTreff(S.buildings),m=D.n||4;return{ok:n>=m,p:`${Math.min(m,n)}/${m} Arten`}},
  /* 0.9914a: größte zusammenhängende Savannen-Herde am Ende */
  herde:(S,D)=>{const idx=mkIndex(S.buildings),n=Math.max(0,...S.buildings.filter(b=>isCat(b,'gehege')&&isHab(b,'savanne')).map(b=>grpN(b,idx,'savanne'))),m=D.n||5;return{ok:n>=m,p:`🌾 ${Math.min(m,n)}/${m}`}},
  /* 0.9913a */
  mosaik:(S,D)=>{const bs=S.buildings,idx=mkIndex(bs),W=cnt(bs,b=>isCat(b,'gehege')&&K(b).hab==='wueste'&&!nbrs(b,idx).some(n=>isCat(n,'gehege')&&isHab(n,'wueste'))),H=Math.max(0,...bs.filter(b=>isCat(b,'gehege')&&isHab(b,'savanne')).map(b=>grpN(b,idx,'savanne'))),n=D.n||3,h=D.herde||4;return{ok:W>=n&&H>=h,p:`🏜️ ${Math.min(n,W)}/${n} · 🌾 ${Math.min(h,H)}/${h}`}},
  goldgraeber:(S,D)=>{const Z=S.zl||{},G=(Z.gold||[]).concat(Z.crown?[Z.crown]:[]),occ=new Set(S.buildings.flatMap(b=>b.cells.map(c=>hk(...c)))),o=cnt(G,k=>occ.has(k)),sp=(S.spec||[]).length,n=D.n||3;return{ok:G.length>0&&o>=G.length&&sp>=n,p:`⭐ ${o}/${G.length} · 👥 ${Math.min(n,sp)}/${n}`}},
  publikum:(S,D)=>{const n=kampPublikum(S.buildings),m=D.n||3;return{ok:n>=m,p:`${Math.min(m,n)}/${m}`}},
  charakter:(S,D)=>{const P=S.kamp.pers;if(!P)return{ok:false,p:''};const f=P.fix&&P.fixS!=null&&P.fixS<3;return{ok:f&&S.phase==='win'&&!kampUnhappy(S.buildings),p:P.fix?(f?ktx(P.fix==='show'?'nasen_fest_show':'nasen_fest_scheu'):'✗'):`🎭 ${P.s}/${KAMP_DATEN.nasen.n} · 🙈 ${P.q}/${KAMP_DATEN.nasen.n}`}}};
const kampPublikum=bs=>{const idx=mkIndex(bs);return cnt(bs,b=>isCat(b,'gehege')&&(K(b).tags||[]).includes('show')&&nbrs(b,idx).some(n=>trubelC(n)))};
/* gelangweilte (Showtier ohne Auslöser) oder gestresste Tiere */
function kampUnhappy(bs){const idx=mkIndex(bs);let n=0;for(const b of bs){const c=K(b);if(!c||c.cat!=='gehege')continue;const nb=nbrs(b,idx),vs=new Set(nb.filter(x=>K(x).cat==='verst').map(x=>x.key));try{if((c.tags||[]).includes('show')&&!showN(b,c,nb,idx,vs))n++;else if(strOf(b,c,nb,idx,vs).st>0)n++}catch(e){}}return n}

/* ---------- 0.9913a: Nasenbär-Persönlichkeit (Zoo 3) ---------- */
const NASEN0='nasenbaer3',nasenRe=/^nasenbaer3(?![sq])/;
function kampDayEnd(){const K0=state&&state.kamp,P=K0&&K0.pers;if(!P||P.fix||!kampRun())return;const b=state.buildings.find(x=>baseK(x.key)===NASEN0);if(!b)return;const nb=nbrs(b,mkIndex(state.buildings));
  P.s+=cnt(nb,n=>trubelC(n));P.q+=cnt(nb,n=>ruhigC(n)||isCat(n,'schutz'));const N=KAMP_DATEN.nasen.n||3;if(P.s<N&&P.q<N)return;
  P.fix=P.s>=P.q?'show':'scheu';P.fixS=state.season;const nk=NASEN0+(P.fix==='show'?'s':'q'),sw=k=>typeof k==='string'&&nasenRe.test(k)?k.replace(nasenRe,nk):k;
  for(const x of state.buildings)x.key=sw(x.key);for(const L of[state.hand,state.deck,state.discard])if(L)for(let i=0;i<L.length;i++)L[i]=sw(L[i]);const r=kampRun();if(r&&r.deck)r.deck=r.deck.map(sw);K0.ev.pers=P.fix;try{syncCtx()}catch(e){}}
function kampPersHtml(b){try{const K0=state&&state.kamp,P=K0&&K0.pers;if(!P||!kampRun()||!/^nasenbaer3/.test(baseK(b.key)))return'';const N=KAMP_DATEN.nasen.n||3;
  return`<div class="dtsec">${ktx('nasen_info')}</div><div class="dtrows"><p class="kpers">${P.fix?ktx(P.fix==='show'?'nasen_fest_show':'nasen_fest_scheu'):`🎭 Show ${Math.min(N,P.s)}/${N} · 🙈 Scheu ${Math.min(N,P.q)}/${N}<br><small>Am Tagesende: je 🎉 Trubel daneben +1 Show, je 🤫 Ruhe/🌳 Naturschutz daneben +1 Scheu.</small>`}</p></div>`}catch(e){return''}}
// höchste Zahl verschiedener Tierarten neben einem Gastro-Gebäude (für Treffpunkt)
const kampTreff=bs=>{const idx=mkIndex(bs);let m=0;for(const b of bs){if(!isCat(b,'essen'))continue;m=Math.max(m,new Set(nbrs(b,idx).filter(n=>isCat(n,'gehege')).map(n=>spK(n.key))).size)}return m};
const kampStarsNow=()=>{const K0=state.kamp,Z=KZ(K0.id);return Z.sterne.map((D,i)=>{let r={ok:false,p:''};try{r=(STERN_WIRKUNG[D.id]||(()=>r))(state,D)}catch(e){}return Object.assign({D,i,have:!!K0.st[i]},r)})};
/* 0.9914a: Sterne nur einmal am Ende (geschaffter Zoo, End-Brett); neu = vorher noch nie erreicht */
function kampStarsEnd(){const K0=state.kamp,KM=kampMeta(),b=(KM.best[K0.id]=KM.best[K0.id]||[0,0,0]),neu=[];kampStarsNow().forEach(s=>{if(!s.ok)return;K0.st[s.i]=1;if(!b[s.i])neu.push(s.i);b[s.i]=1});K0.neu=neu;kampSync();if(neu.length)try{Sfx.combo()}catch(e){}saveMeta();return neu}

/* ---------- Tipps (💡 nach dem ersten Mal, höchstens einer pro Tag, je Kampagne einmal) ---------- */
/* 0.9915a: zum Beginn einer Jahreszeit mindestens diese Karten-Art auf der Hand (Liste hand_jz.*); fehlende aus Stapel/Ablage, sonst neu ins Lauf-Deck */
function kampHandFill(L){if(!L||!L.length||!state.hand)return;const cat=(CARDS[L[0]]||{}).cat,has=cnt(state.hand,k=>CARDS[k]&&CARDS[k].cat===cat);let need=L.length-has;
  for(const k of L){if(need<=0)break;if(state.hand.some(h=>baseK(h)===k))continue;let got=null;for(const P of[state.deck,state.discard]){const i=(P||[]).findIndex(x=>baseK(x)===k);if(i>=0){got=P.splice(i,1)[0];break}}
    if(!got){got=k;const r=kampRun();if(r&&r.deck)r.deck.push(k)}let j=-1;for(let i=state.hand.length-1;i>=0;i--){const c=CARDS[state.hand[i]];if(c&&c.cat!==cat){j=i;break}}
    if(j>=0){state.deck.push(state.hand[j]);state.hand[j]=got}else state.hand.push(got);need--}}
const kampHand=f=>state.hand.some(k=>CARDS[k]&&f(CARDS[k],k));
const TIPP_WIRKUNG={
  tagende:S=>S.phase==='review'||!!S.kamp.ev.tagende,
  /* 0.9915a */
  ausbau:S=>S.phase==='play'&&S.buildings.length>0&&kampHand((c,k)=>c.cat==='gehege'&&S.buildings.some(b=>sameArt(b.key,k))),
  besucher_vielfalt:S=>(S.phase==='play'||S.phase==='review')&&S.buildings.length>0&&besVielfalt(S.buildings).f>1,  /* 0.9918a: früher „vielfalt“ */
  natur_vielfalt:S=>S.phase==='play'&&S.buildings.length>0&&vielfalt(S.buildings).f>1,
  praegung:S=>(S.phase==='draft'&&(S.offer||[]).some(k=>String(k).includes('^')))||(S.phase==='play'&&kampHand((c,k)=>String(k).includes('^'))),
  /* 0.9914a: erst beim ersten gebauten Gebäude der Art */
  gastro:S=>(S.phase==='play'||S.phase==='review')&&S.buildings.some(b=>isCat(b,'essen')),
  natur:S=>(S.phase==='play'||S.phase==='review')&&S.buildings.some(b=>isCat(b,'schutz')),
  bratwurst:S=>S.phase==='play'&&kampHand((c,k)=>baseK(k)==='bratwurst'),
  bp_leer:S=>S.phase==='play'&&S.buildings.length>0&&S.bp<=0,
  frueh:S=>!!S.kamp.ev.frueh&&S.phase==='seasonWon',
  knapp:S=>S.phase==='seasonWon'&&S.season===0&&!!S.fruehMiss&&S.seasonScore>=.7*seOf(0).target,
  nasenbaer:S=>S.buildings.some(b=>baseK(b.key)==='nasenbaer'),
  /* 0.9913a */
  fluss:S=>S.phase==='play'&&habRulesOn()&&kampFluss(S.buildings).some(f=>f>1),
  fluss_klump:S=>S.phase==='play'&&habRulesOn()&&kampFluss(S.buildings).some(f=>f<1),
  herde:S=>S.phase==='play'&&habRulesOn()&&(()=>{const idx=mkIndex(S.buildings);return S.buildings.some(b=>isCat(b,'gehege')&&isHab(b,'savanne')&&grpN(b,idx,'savanne')>=3)})(),
  wueste_nb:S=>S.phase==='play'&&habRulesOn()&&(()=>{const idx=mkIndex(S.buildings);return S.buildings.some(b=>isCat(b,'gehege')&&K(b).hab==='wueste'&&nbrs(b,idx).some(n=>isCat(n,'gehege')&&isHab(n,'wueste')))})(),
  goldkrone:S=>{if(S.phase!=='play'||!S.zl)return false;const G=new Set((S.zl.gold||[]).concat(S.zl.crown?[S.zl.crown]:[]));if(!G.size)return false;const pv=kampPvCells()||[];return pv.some(c=>G.has(hk(...c)))||S.buildings.some(b=>b.cells.some(c=>G.has(hk(...c))))},
  reinheit:S=>S.phase==='play'&&habRulesOn()&&S.buildings.length>0&&zlPurity(S.buildings,mkIndex(S.buildings)).n>=PURN,
  lr_geb:S=>S.phase==='play'&&habRulesOn()&&kampHand(c=>c.cat!=='gehege'&&!!c.rq),
  spez:S=>S.phase==='play'&&(S.spec||[]).length>0,
  showhand:S=>S.phase==='play'&&!MERKAUS&&kampHand(c=>c.cat==='gehege'&&(c.tags||[]).includes('show')),
  baender:S=>S.phase==='play'&&bandsOn()&&S.buildings.length>=2&&S.buildings.some(b=>['show','scheu','raubtier','beute','ruhig','trubel'].some(t=>(K(b).tags||[]).includes(t))),
  stress:S=>S.phase==='play'&&!MERKAUS&&S.buildings.length>0&&kampUnhappy(S.buildings)>0,
  nasen_pers:S=>!!(S.kamp.pers&&S.kamp.pers.fix),
  /* 0.9917a */
  lohn:S=>lohnOn()&&(S.spec||[]).length>0&&S.phase!=='scoring',
  tierwunsch:S=>!!S.tw&&S.phase==='play'};
/* Faktoren der Fluss-Regel je Wasser-Gehege */
const kampFluss=bs=>{const idx=mkIndex(bs),o=[];for(const b of bs){const c=K(b);if(!c||c.cat!=='gehege'||c.hab!=='wasser')continue;try{const r=habRule(b,c,nbrs(b,idx),idx);if(r)o.push(r[1])}catch(e){}}return o};
function kampTipCheck(){const K0=state.kamp,KM=kampMeta();if(KM.tipsOff||K0.tip||K0.q.length||K0.g===0||K0.bp||state.phase==='scoring'||(typeof mbBusy==='function'&&mbBusy()))return;  /* 0.9918a: Tipp wartet, bis das letzte Banner weg ist */const tag=state.season*10+state.day;  /* 0.9915a: keine Grenze je Tag mehr, Tipps kommen sofort (einer nach dem anderen) */
  for(const T of KAMP_DATEN.tipps){if(kampSeen(KM.tips[T.id])||(K0.tSh||{})[T.id])continue;let ok=false;try{ok=!!(TIPP_WIRKUNG[T.id]&&TIPP_WIRKUNG[T.id](state))}catch(e){}if(ok){K0.tip=T.id;K0.tipTag=tag;if(!KM.tips[T.id])KM.tips[T.id]=K0.id;(K0.tSh=K0.tSh||{})[T.id]=1;saveMeta();return}}}
const kampTipTxt=id=>{const T=KAMP_DATEN.tipps.find(x=>x.id===id),P=state&&state.kamp&&state.kamp.pers;return T?T.t.replace('{nasen}',P&&P.fix?KAMP_DATEN.nasen[P.fix]:''):''};

/* ---------- Prüfung bei jedem Zeichnen (vor dem Fenster) ---------- */
function kampCheck(){const K0=state.kamp;if(!K0)return;const Z=KZ(K0.id);if(!Z)return;
  if((state.phase==='seasonWon'||state.phase==='win')&&!state.fruehMiss&&state.day<DAYS-1)K0.ev.frueh=1;
  if(state.phase==='review')K0.ev.tagende=1;
  if(K0.g===0&&state.buildings.length){const KM=kampMeta();K0.g=kampG().frei?1:2;if(kampG().bp&&!kampSeen(KM.bpDone)){K0.bp=1;KM.bpDone=KM.bpDone||K0.id}if(K0.id==='flussufer')KM.gDone=1;else(KM.gDoneZ=KM.gDoneZ||{})[K0.id]=1}
  if(K0.g===1&&state.buildings.length>=2)K0.g=2;
  /* 0.9915a: nach der ersten Auszählung (geführter Zoo): Häppchen „Tippen Sie auf ▶ …“ */
  if(state.phase==='review'&&Z.gefuehrt===true&&!kampSeen(kampMeta().nxDone)&&!K0.nx){K0.nx=1;kampMeta().nxDone=kampMeta().nxDone||K0.id}
  /* 0.9913a: erster Shop geführt (Bewerbermappe → einen Bewerber einstellen) */
  if(state.phase==='shop'&&Z.shop_gefuehrt&&!kampSeen(kampMeta().gsDone)&&K0.gs==null){K0.gs=0;K0.gs0=(state.spec||[]).length;K0.kasse0=state.money;try{const pr=mappePrice();if(state.money<pr)state.money=pr}catch(e){}}
  if(K0.gs===0||K0.gs===1){if((state.spec||[]).length>K0.gs0||state.phase!=='shop'){K0.gs=2;K0.gsMsg=state.phase==='shop'?1:0;kampMeta().gsDone=kampMeta().gsDone||K0.id;saveMeta()}else K0.gs=state.shopSub==='mappe'&&state.mappe?1:0}
  if(K0.gsMsg&&state.phase!=='shop')K0.gsMsg=0;
  /* 0.9914a: Szene zu Beginn einer Jahreszeit (szenen.herbst/winter) */
  {const sk=KSEAS[state.season],S0=Z.szenen||{};K0.sz=K0.sz||{};if(state.phase==='play'&&state.day===0&&state.season>0&&!K0.sz[sk]&&(S0[sk]||(Z.hand_jz||{})[sk])){K0.sz[sk]=1;if(S0[sk])K0.q.push({a:'jz',s:sk,i:state.season});kampHandFill((Z.hand_jz||{})[sk])}
   /* 0.9915a: Szene am Ende einer Jahreszeit (szenen.sommer_ende …) */
   const se=sk+'_ende';if(state.phase==='seasonWon'&&S0[se]&&!K0.sz[se]){K0.sz[se]=1;K0.q.push({a:'jz',s:se,i:state.season})}}
  if((state.phase==='win'||state.phase==='lost')&&!K0.endQ&&!K0.q.length){K0.endQ=1;if(state.phase==='win'){kampStarsEnd();K0.q.push({a:'sterne'},{a:'ende'})}else K0.q.push({a:'verloren'})}
  kampTipCheck()}

/* ---------- Fenster (Szenen, Sterne, Expedition, Ende) ---------- */
/* 0.9915a: Häppchen-Objekte {t, wer, karte, sterne}; karte = großes Kartenbild über dem Kasten, sub = Zusatz im Kopf */
const kampJ=(t,extra='',sub='')=>{let w=null,kk=null;if(t&&typeof t==='object'){w=(KAMP_DATEN.sprecher||{})[t.wer]||null;kk=t.karte||null;t=t.t}let kc='';if(kk&&CARDS[kk])try{kc=`<div class="kbild">${offerCard(kk,0).replace(/ data-pick="0"/,' tabindex="-1"')}</div>`}catch(e){}return`${kc}<div class="ghint kgh${w?' '+w.klasse:''}"><div class="gh1">${w?w.name:ktx('jasper')}${sub?' · '+sub:''}</div><p>${bnFarbe(t)}</p>${extra}</div>`};
function kampChunks(sc){const Z=KZ(state.kamp.id),S=Z.szenen||{};
  if(sc.a==='start')return S.start||[];if(sc.a==='ende')return S.ende||[];if(sc.a==='verloren'){const V=(S.verloren||[]).slice(),G=S.verloren_glueck||[];/* 0.9917a: Satz zum Glück, eine von zwei Varianten, vor dem letzten Häppchen */if(G.length){const K0=state.kamp;if(K0.vg==null)K0.vg=Math.floor(Math.random()*G.length);V.splice(Math.max(0,V.length-1),0,G[K0.vg%G.length])}return V.map(t=>t.replace('{saison}',seOf(state.season).name))}
  if(sc.a==='stern'){const D=Z.sterne[sc.i];return[(KAMP_DATEN.sterne_szenen[sc.i]||'').replace('{stern}',D?D.name:'')]}
  if(sc.a==='jz')return S[sc.s]||[''];
  if(sc.a==='sterne'){const K0=state.kamp,n=cnt(K0.st,x=>x),rep=(K0.b0||[]).some(x=>x),neu=K0.neu||[];return[(KAMP_DATEN.sterne_szenen[Math.max(0,n-1)]||'')+(rep&&!neu.length?' '+ktx('sterne_keine'):'')]}
  if(sc.a==='rueck'){const c=CARDS[sc.t];return[KAMP_DATEN.expedition.rueckkehr.replace('{tier}',c?`<b>${c.icon} ${c.name}</b>`:'')]}return['']}
/* Text eines Häppchens (Prunk-Häppchen sind Objekte {wer,t}) */
const kampChT=c=>c&&typeof c==='object'?c.t:c;
const kampAufJ=()=>{try{const r=kampRun(),Z=r&&KZ(r.kamp);return Z&&Z.auflage_jasper?`<div class="ghint kgh" style="margin:8px 0;text-align:left"><div class="gh1">${ktx('jasper')}</div><p>${Z.auflage_jasper}</p></div>`:''}catch(e){return''}};
/* 0.9914a: während des Zoos nur Aufgabe + aktueller Stand; nach dem Ende ★/☆, neue leuchten */
function kampStarList(){const K0=state.kamp,fin=!!(K0&&K0.endQ&&state.phase==='win'),neu=(K0&&K0.neu)||[];return`<div class="kstl">${kampStarsNow().map(s=>{const on=fin&&s.have,nw=on&&neu.includes(s.i);return`<div class="kstr${on?' on':''}${nw?' neu':''}"><span class="kstar">${on?'★':'☆'}</span><div><b>${esc(s.D.name)}</b> <small>${fin?(on?(nw?ktx('stern_neu'):ktx('stern_ok')):'✗'):s.p?s.p:ktx('stern_offen')}</small><br><span>${esc(s.D.text)}</span></div></div>`}).join('')}</div>`}
let KSZ=false;
function kampModalHtml(){KSZ=false;const run=kampRun();if(!run||!state||!state.kamp)return null;kampCheck();const K0=state.kamp,Z=KZ(K0.id);
  if(K0.q.length){const sc=K0.q[0],C=kampChunks(sc),k=Math.min(K0.qk||0,C.length-1),last=k>=C.length-1,ch=C[k]||'';KSZ=true;
    const ti=sc.a==='start'?'':sc.a==='jz'?`${SEAS_ICON[sc.i]||''} ${esc(SEASONS[sc.i].name)}`:sc.a==='sterne'?ktx('sterne_t',{zoo:esc(Z.name)}):sc.a==='stern'?'⭐ '+kampStarsTxt(K0.st):sc.a==='ende'?ktx('geschafft_t',{icon:Z.icon,zoo:esc(Z.name)}):sc.a==='verloren'?ktx('verloren_t'):ktx('exp_titel');
    return`${kampJ(ch,(ch&&typeof ch==='object'&&ch.sterne)||sc.a==='sterne'?kampStarList():'',ti)}<div class="tnav">${sc.a==='sterne'?`<button class="btn sub" data-khome="1">${ktx('hauptmenu')}</button>`:''}${k>0?`<button class="btn sub" data-kq="-1">${ktx('zurueck_btn')}</button>`:''}<button class="btn main" data-kq="1">${last?(sc.a==='start'?'Los geht\'s':'OK'):ktx('weiter_btn')}</button></div>`}
  if(modal==='kstern')return`<h2>${ktx('stern_titel',{zoo:esc(Z.name)})}</h2>${kampStarList()}<p class="hint" style="margin:0">${ktx('beste',{sterne:kampStarsTxt(kampBest(K0.id))})}</p><button class="btn main" data-kszu="1">OK</button>`;
  if(state.phase==='win'||state.phase==='lost'){const E=KAMP_DATEN.expedition,KM=kampMeta();
    if(state.phase==='win'&&kampExpZiel(Z)&&!KM.exp&&!KM.expVon[K0.id]&&!K0.expSkip)return`<h2>${ktx('exp_titel')}</h2>${kampJ(E.abschied)}<p class="hint" style="margin:0">${ktx('exp_frei')}</p><div class="kexpg">${E.habs.map(h=>`<button class="btn sub" data-kexp="${h}">${HAB[h].icon} ${HAB[h].label}</button>`).join('')}</div>`;
    const nb=kampRwList().length>KM.rwN?kampRwList().slice(KM.rwN):[];
    return`<h2>${state.phase==='win'?ktx('geschafft_t',{icon:Z.icon,zoo:esc(Z.name)}):ktx('verloren_t')}</h2><div class="bigscore">${fmt(state.totalScore)}</div>${kampStarList()}<p class="hint" style="margin:0">${ktx('beste',{sterne:kampStarsTxt(kampBest(K0.id))})}</p>${nb.map(B=>`<p class="knew">${ktx('neue_bel',{icon:B.icon,text:B.text})}</p>`).join('')}${kampNextHtml()}${KM.exp?kampExpTxt():''}
      ${state.phase==='lost'?`<button class="btn main" data-kretry="1">${ktx('nochmal_zoo')}</button><button class="btn sub" data-kfin="1">${ktx('zur_kampagne')}</button>`:`<button class="btn main" data-kfin="1">${ktx('zur_kampagne')}</button>`}`}
  return null}
// 💡-Tipp in einem Fenster (Kartenwahl, Saison geschafft …) als Jasper-Kasten
function kampGhint(){const K0=state&&state.kamp;if(!K0||K0.q.length)return'';if(state.phase==='shop'&&!modal){if(K0.gs===0)return kampJ(ktx('shop_mappe'));if(K0.gs===1)return kampJ(ktx('shop_einstellen'));if(K0.gsMsg)return kampJ(ktx('shop_frei'),`<button class="btn sub" data-kgsok="1">${ktx('ok')}</button>`)}if(!K0.tip)return'';if(state.phase==='play'||state.phase==='review'||state.phase==='scoring')return'';return kampJ('💡 '+kampTipTxt(K0.tip),`<button class="btn sub" data-ktok="1">${ktx('ok')}</button>`)}
function kampFin(retry){const KM=kampMeta(),id=state&&state.kamp&&state.kamp.id;KM.rwN=kampRwList().length;KM.slot=null;delete META.slots.kamp;state=null;modal=null;META.active=KM.prev!=null&&META.slots[KM.prev]?KM.prev:null;KM.prev=null;
  try{$('coach').classList.remove('gshow');$('coach').innerHTML=''}catch(e){}
  if(retry&&id&&!kampAsk(id)){kampStart(id);return}
  screen='kamp';screenArg=retry&&id?{kHilfe:id}:{};const sl=activeSlot()||(META.lastSlot!=null?META.slots[META.lastSlot]:null);if(sl)applySlot(sl);else{applyPerks({});UNLOCK=new Set()}saveMeta();renderAll()}
function kampBind(root){
  root.querySelectorAll('[data-kq]').forEach(b=>b.onclick=()=>{const K0=state.kamp;if(!K0||!K0.q.length)return;const d=+b.dataset.kq,C=kampChunks(K0.q[0]);Sfx.select();let fly=null;{const ch=C[K0.qk||0],kb=document.querySelector('.kbild .ocard,.kbild>*');if(d>0&&ch&&typeof ch==='object'&&ch.karte&&kb)fly={k:ch.karte,r:kb.getBoundingClientRect(),html:kb.outerHTML}}if(fly)setTimeout(()=>kampFly(fly.k,fly),30);if(d<0){K0.qk=Math.max(0,(K0.qk||0)-1)}else if((K0.qk||0)<C.length-1)K0.qk=(K0.qk||0)+1;else{K0.q.shift();K0.qk=0}saveMeta();render()});
  root.querySelectorAll('[data-khome]').forEach(b=>b.onclick=()=>{Sfx.select();saveMeta();modal=null;screen='title';renderAll()});
  root.querySelectorAll('[data-kszu]').forEach(b=>b.onclick=()=>{modal=null;Sfx.select();render()});
  root.querySelectorAll('[data-kexp]').forEach(b=>b.onclick=()=>{const KM=kampMeta(),h=b.dataset.kexp;if(KM.exp||!HAB[h])return;KM.exp={hab:h,von:state.kamp.id,zurueck:kampExpZiel(KZ(state.kamp.id))};KM.expVon[state.kamp.id]=1;Sfx.sparkle();saveMeta();render()});
  root.querySelectorAll('[data-kfin]').forEach(b=>b.onclick=()=>{Sfx.select();kampFin(false)});
  root.querySelectorAll('[data-kretry]').forEach(b=>b.onclick=()=>{Sfx.select();kampFin(true)});
  root.querySelectorAll('[data-ktok]').forEach(b=>b.onclick=()=>{if(state&&state.kamp)state.kamp.tip=null;Sfx.select();render()});
  root.querySelectorAll('[data-kgsok]').forEach(b=>b.onclick=()=>{if(state&&state.kamp)state.kamp.gsMsg=0;Sfx.select();render()});
  root.querySelectorAll('[data-ktips]').forEach(b=>b.onclick=()=>{const KM=kampMeta();KM.tipsOff=+b.dataset.ktips?1:0;if(KM.tipsOff&&state&&state.kamp)state.kamp.tip=null;saveMeta();Sfx.select();renderModal()})}
function kampMenuHtml(){if(!kampRun())return'';const KM=kampMeta();return`<div class="setrow"><span>💡 Jasper-Tipps:</span>${[[0,'An'],[1,'Aus']].map(([v,l])=>`<button class="chip2 ${(KM.tipsOff?1:0)===v?'on':''}" data-ktips="${v}">${l}</button>`).join('')}</div>`}

/* ---------- Sterne-Leiste oben ---------- */
function kampBadge(){if(!state||!state.kamp||!kampRun())return'';const S=kampStarsNow(),fin=!!state.kamp.endQ,nx=fin?null:(S.find(s=>s.i>0&&!s.ok)||S[1]);return`<button class="evb wbb wrb kstb${fin&&S.every(s=>s.have)?' ok':''}" data-ev="kstern" title="Sterne in diesem Zoo" aria-label="Sterne: Aufgaben anzeigen">⭐ <span class="kstar">${kampStarsTxt(fin?state.kamp.st:[0,0,0])}</span>${nx&&nx.p?` <small>${esc(nx.D.name)} ${nx.p}</small>`:''}</button>`}

/* ---------- Jasper-Kasten im Spiel (geführter erster Bau, Tipps) ---------- */
function kampAt(){const K0=state.kamp;if(K0.at!==undefined)return K0.at;const G=kampG(),key=G.karte,h=CARDS[key]&&CARDS[key].hab,idx=mkIndex(state.buildings);let best=null,bd=1e9;const ctr=centroid(BOARD.map(c=>c.slice()));
  for(const[q,r]of BOARD)for(let rot=0;rot<6;rot++){const cs=placeCells(key,rot,q,r);if(!cs||!fits(state.buildings,cs,key))continue;if(G.allein&&cs.some(([a,b0])=>DIRS.some(([dq,dr])=>{const n=idx.get(hk(a+dq,b0+dr));return n&&isCat(n,'gehege')&&isHab(n,h)})))continue;const[x,y]=centroid(cs);let d=(x-ctr[0])**2+(y-ctr[1])**2;if(G.allein)d-=1e4*cnt(cs,c=>TERR.get(hk(...c))===h);if(d<bd-1e-9){bd=d;best=cs.map(c=>hk(...c))}}
  K0.at=best;return best}
/* 0.9915a: beim geführten ersten Bau nur die leuchtenden Felder (Liste von hk-Schlüsseln) */
const kampFixAt=key=>{try{const K0=state&&state.kamp;if(!K0||K0.g!==0||state.phase!=='play'||!kampRun()||key!==kampG().karte)return null;return kampAt()}catch(e){return null}};
const kampPvCells=()=>{const k=selKey();if(!k||!state.preview)return null;try{return placeCells(k,state.rot,state.preview.q,state.preview.r)}catch(e){return null}};
function kampMarks(){try{if(!state||!state.kamp||!kampRun()||state.kamp.g!==0||state.phase!=='play'||selKey()!==kampG().karte)return'';const at=kampAt();if(!at)return'';const P=at.map(k=>k.split(',').map(Number)),[cx,cy]=centroid(P);
  return P.map(([q,r])=>{const[x,y]=px(q,r);return`<polygon class="tgo" points="${hexPts(x,y,SZ*.86)}" pointer-events="none"/>`}).join('')+`<text class="tgar" x="${cx.toFixed(2)}" y="${(cy-SZ*1.25).toFixed(2)}" pointer-events="none">👇</text>`}catch(e){return''}}
function kampCoach(){const c=$('coach'),K0=state.kamp;document.body.classList.remove('tutmode');document.querySelectorAll('#hand .card.tutgo,.kdgo').forEach(e=>e.classList.remove('tutgo','kdgo'));['btnRot','btnBuild','bp','btnEnd'].forEach(i=>{const e=$(i);if(e)e.classList.remove('tutgo')});
  let t='',btn='';const G=kampG(),gk=G.karte,go=sel=>document.querySelectorAll(sel).forEach(e=>e.classList.add('tutgo','kdgo'));if(K0)K0.dim=0;
  /* 0.9915a: Häppchen aus dem Spielzug (Baupunkte, „BP aufgebraucht“) nicht noch einmal nach der Auszählung */
  if(K0&&state.phase!=='play'){K0.bp=0;if(K0.tip==='bp_leer')K0.tip=null}
  if(K0&&state.phase!=='review')K0.nx=0;
  if(K0&&!K0.q.length&&state.phase==='play'&&K0.g===0){const at=kampAt();if(!at)K0.g=1;else if(selKey()!==gk){t=G.antippen.replace('{karte}',CARDS[gk].icon+' '+CARDS[gk].name);const i=state.hand.indexOf(gk),el=document.querySelectorAll('#hand .card')[i];if(el)el.classList.add('tutgo')}
    else{const pv=kampPvCells(),ok=pv&&pv.map(x=>hk(...x)).sort().join('|')===at.slice().sort().join('|');if(!pv)t=G.feld;else{t=G.drehen;const e=$(ok?'btnBuild':'btnRot');if(e)e.classList.add('tutgo')}}}
  else if(K0&&!K0.q.length&&state.phase==='play'&&K0.bp){t=G.bp;btn=`<button class="btn sub" data-kbpok="1">${ktx('ok')}</button>`;['bp','btnEnd'].forEach(i=>{const e=$(i);if(e)e.classList.add('tutgo')})}
  else if(K0&&!K0.q.length&&state.phase==='play'&&K0.g===1){t=G.frei;btn=`<button class="btn sub" data-kgok="1">${ktx('ok')}</button>`}
  else if(K0&&!K0.q.length&&K0.tip&&(state.phase==='play'||state.phase==='review')){t='💡 '+kampTipTxt(K0.tip);btn=`<button class="btn sub" data-ktok="1">${ktx('ok')}</button>`;
    /* nach Tag 1: Punkte-Erklärung mit Abdunkeln, Zähler und Balken hell */
    if(K0.tip==='tagende'&&state.phase==='review'&&kampKZ().gefuehrt===true){go('.counters,.goal');K0.dim=1}}
  else if(K0&&!K0.q.length&&state.phase==='review'&&K0.nx&&G.weiter){t=G.weiter.replace('{ende}',$('btnEnd')?$('btnEnd').textContent:'▶');const e=$('btnEnd');if(e)e.classList.add('tutgo');K0.dim=1}
  c.classList.remove('small','task');c.classList.toggle('gshow',!!t);c.innerHTML=t?`<div class="ch"><span>${ktx('jasper')}</span></div><p>${bnFarbe(t)}</p>${btn}`:'';
  try{kampCoachPlatz(c,t&&K0&&K0.tip&&!K0.q.length?K0.tip:null)}catch(e){}}
const kampKZ=()=>(state&&state.kamp&&KZ(state.kamp.id))||{};
/* 0.9915a: Spotlight (#tutDim aus Modul 10) für Kampagnen-Häppchen mit K0.dim */
function kampDimTargets(){const K0=state.kamp;if(!K0||!K0.dim||modal)return null;const els=[...document.querySelectorAll('.tutgo')].filter(e=>!e.closest('#coach'));return els.length?{strong:true,els}:null}
/* 0.9915a: Prüfung bei jedem Zeichnen (Tipps sofort, nicht erst beim nächsten Fenster); nur wenn sich etwas geändert hat */
let KCSIG='';
function kampRenderCheck(){if(!state||!state.kamp||screen||!kampRun())return;const p=state.preview,K0=state.kamp;const sig=[state.phase,state.season,state.day,state.bp,state.buildings.map(b=>b.key+(b.lvl||1)+b.cells.join(';')).join('|'),state.hand.join(','),state.selected,p?p.q+','+p.r:'',state.rot,(state.spec||[]).length,modal||'',K0.q.length,K0.tip||'',K0.g,K0.bp||0].join('#');if(sig===KCSIG)return;KCSIG=sig;kampCheck()}
$('coach').addEventListener('click',e=>{if(!state||!state.kamp||!kampRun())return;if(e.target.closest('[data-kbpok]')){state.kamp.bp=0;Sfx.select();render();return}if(e.target.closest('[data-kgok]')){state.kamp.g=2;Sfx.select();render();return}if(e.target.closest('[data-ktok]')){state.kamp.tip=null;Sfx.select();render()}});

/* ===== 0.9917a: Spezialisten passend zu Zoo und Jahreszeit ===== */
const KSJZ=['fruehling','sommer','herbst','winter'];
/* Jahreszeit, für die gerade eingestellt wird: im Shop die nächste, sonst die laufende */
const kampSpecJz=()=>{if(!state)return 0;return Math.min(3,(state.season||0)+(state.phase==='shop'||state.phase==='seasonWon'?1:0))};
function kampSpecDef(){const r=runOf();if(!r||!r.kamp||!state)return null;const Z=KZ(r.kamp);if(!Z||!Z.spezialisten)return null;return Z.spezialisten[KSJZ[kampSpecJz()]]||null}
const kampSpecHab=(id,habs)=>{const S=SPEC[id];if(!S)return false;const t=(S.name||'')+' '+(S.fx||[]).join(' ');return habs.some(h=>id.includes(h)||(HAB[h]&&t.includes(HAB[h].label)))};
function kampSpecPool(n,have,excl){const D=kampSpecDef();if(!D)return null;const r=runOf(),Z=KZ(r.kamp),ok=id=>SPEC[id]&&!SPEC[id].gone&&!SPEC[id].rb&&id!=='eventmanager'&&!have.includes(id)&&!excl.includes(id);
  const habs=D.habs||Z.habs||[];let P=(D.pool||Object.keys(SPEC).filter(id=>kampSpecHab(id,habs))).filter(ok);
  if(P.length<n){const F=Object.keys(SPEC).filter(id=>ok(id)&&!P.includes(id)&&kampSpecHab(id,habs)&&SPEC[id].tier<=2);for(const id of shuffle(F)){if(P.length>=n)break;P.push(id)}}
  return shuffle(P.slice()).slice(0,n)}
const kampSpecTyp=()=>{const D=kampSpecDef();return D?D.typ:null};
try{for(const t in (KAMP_DATEN.spez_typen||{})){KAMP_DATEN.tipps.push({id:'spt_'+t,t:KAMP_DATEN.spez_typen[t]});TIPP_WIRKUNG['spt_'+t]=S=>(S.shopSub==='mappe'||S.phase==='shop')&&kampSpecTyp()===t}}catch(e){}

/* ===== 0.9917a: Akt-I-Einstieg – Brett sichtbar ab Häppchen 2, Spotlight je Häppchen (licht), Karte fliegt auf die Hand ===== */
function kampChunkNow(){const K0=state&&state.kamp;if(!K0||!K0.q||!K0.q.length)return null;let C=[];try{C=kampChunks(K0.q[0])}catch(e){return null}const ch=C[K0.qk||0];return{sc:K0.q[0],k:K0.qk||0,ch:ch&&typeof ch==='object'?ch:{t:ch}}}
function kampOvCls(){const N=kampChunkNow();if(!N)return'';const Z=KZ(state.kamp.id),ab=Z&&Z.start_brett;let c='';if(N.sc.a==='start'&&ab!=null&&N.k>=ab)c+=' khell';if(N.ch.licht)c+=' klicht';return c}
const KLICHT={hand:['#hand'],natur:['#board'],jahreszeit:['.season','#foot .season'],brett:['.boardarea'],sterne:['.kstb','#btnTasksP']};  /* 0.9918a: im Hochformat steckt die Sterne-Leiste hinter 🎯 */
function kampLicht(on){document.querySelectorAll('.klgo').forEach(e=>e.classList.remove('klgo'));document.body.classList.remove('klnat');if(!on)return;const N=kampChunkNow();if(!N||!N.ch.licht)return;
  const L=KLICHT[N.ch.licht]||[];let el=null,el0=null;for(const s of L){const A=[...document.querySelectorAll(s)];el0=el0||A[0];const x=A.find(e=>e.offsetParent!==null||e.getClientRects().length);if(x){el=x;break}}el=el||el0;if(el)el.classList.add('klgo');if(N.ch.licht==='natur')document.body.classList.add('klnat');
  try{const ov=document.querySelector('#modalRoot .overlay.klicht')||document.querySelector('.overlay.klicht'),bx=ov&&ov.querySelector('.modal.kszene');if(bx)kampPlatz(ov,bx,kampZiele(N.ch.licht,el),N.ch.licht)}catch(e){}}
/* Karte fliegt nach dem Häppchen auf die Hand */
function kampFly(key,from){try{if(!from||!key)return;const to=[...document.querySelectorAll('#hand .card')].find(c=>c.dataset.key===key)||[...document.querySelectorAll('#hand .card')][state.hand.indexOf(key)];if(!to)return;const b=to.getBoundingClientRect();
  const f=document.createElement('div');f.className='kfly';f.innerHTML=from.html;Object.assign(f.style,{left:from.r.left+'px',top:from.r.top+'px',width:from.r.width+'px',height:from.r.height+'px'});document.body.appendChild(f);to.classList.add('kflyto');
  requestAnimationFrame(()=>{f.style.transform=`translate(${b.left-from.r.left}px,${b.top-from.r.top}px) scale(${b.width/Math.max(1,from.r.width)})`;f.style.opacity='.3'});setTimeout(()=>{f.remove();to.classList.remove('kflyto')},800)}catch(e){}}

/* 0.9918a: Jasper verdeckt nicht, was er erklärt. Lage der hellen Ziele messen und die Sprechblase in den freien Bereich setzen
   (hoch: oben/unten, quer: links/rechts). Passt nichts, wird sie schmaler/kleiner (Klasse kp-s: Jasper kleiner, Text 15 px) – nie mit Rollbalken. */
const rcOf=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom}};
const rcHit=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
function kampZiele(licht,el){if(licht==='natur'){const A=[...document.querySelectorAll('#board .terr')].filter(e=>!e.classList.contains('block')).map(rcOf).filter(r=>r.r>r.l);if(A.length)return A}return el?[rcOf(el)]:[]}
function kampTipZiele(id){const S=state;if(!S||!S.buildings)return[];let f=null;const idx=mkIndex(S.buildings);
  if(id==='herde')f=b=>isCat(b,'gehege')&&isHab(b,'savanne');else if(id==='fluss'||id==='fluss_klump')f=b=>isCat(b,'gehege')&&isHab(b,'wasser');
  else if(id==='reinheit'){const pu=zlPurity(S.buildings,idx);f=b=>isCat(b,'gehege')&&pu&&isHab(b,pu.hab)}
  else if(id==='goldkrone'&&S.zl){const G=new Set((S.zl.gold||[]).concat(S.zl.crown?[S.zl.crown]:[]));f=b=>b.cells.some(c=>G.has(hk(...c)))}
  if(!f)return[];const R=[];for(const b of S.buildings)if(f(b)){const g=document.querySelector(`#board [data-bid="${b.id}"]`);if(g)R.push(rcOf(g))}
  if(id==='goldkrone'){const pv=document.querySelector('#board .pv,#board .prev');if(pv)R.push(rcOf(pv))}return R}
const KPOS={hoch:['kp-bot','kp-top'],quer:['kp-rgt','kp-lft']};
function kampPlatz(ov,bx,Z,licht){const C=['kp-top','kp-bot','kp-lft','kp-rgt','kp-s'];ov.classList.remove(...C);if(!Z||!Z.length)return'';
  const quer=document.body.classList.contains('land'),cand=licht==='hand'?['kp-top']:licht==='jahreszeit'?['kp-bot']:(quer?KPOS.quer:KPOS.hoch).slice();
  let best=null;for(const sm of[0,1])for(const c of cand){ov.classList.remove(...C);ov.classList.add(c);if(sm)ov.classList.add('kp-s');const r=rcOf(bx),hit=Z.reduce((s,z)=>s+rcHit(r,z),0);
    if(!best||hit<best.hit-1)best={c,sm,hit};if(hit<1)break}
  ov.classList.remove(...C);ov.classList.add(best.c);if(best.sm)ov.classList.add('kp-s');bx.dataset.kp=best.c+(best.sm?' kp-s':'');return bx.dataset.kp}
/* gleiche Idee für Jasper-Tipps im #coach, die sich auf Gebäude beziehen */
function kampCoachPlatz(c,id){const C=['kc-top','kc-lft','kc-rgt'];c.classList.remove(...C);delete c.dataset.kp;if(!id||!c.classList.contains('gshow'))return;const Z=kampTipZiele(id);if(!Z.length)return;
  const quer=document.body.classList.contains('land'),cand=quer?['','kc-lft','kc-rgt']:['','kc-top'];let best=null;
  for(const k of cand){c.classList.remove(...C);if(k)c.classList.add(k);const r=rcOf(c),hit=Z.reduce((s,z)=>s+rcHit(r,z),0);if(!best||hit<best.hit-1)best={k,hit};if(hit<1)break}
  c.classList.remove(...C);if(best.k)c.classList.add(best.k);c.dataset.kp=best.k||'unten'}
