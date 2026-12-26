//@@ modul: 09-speichern-lauf
function restoreGame(s){const ok=s&&Array.isArray(s.deck)&&Array.isArray(s.terr)&&s.buildings.every(b=>Array.isArray(b.cells)&&CARDS[b.key])&&[...s.hand,...s.deck,...s.discard].every(k=>CARDS[k]);
  if(!ok)return false;try{state=Object.assign(DEFAULTS(),s);setBoard(Array.isArray(s.board)&&s.board.length?s.board:hexDisc(5));state.board=BOARD;if(!MAPS[state.map])state.map='wiese';
    if(!Array.isArray(state.undo))state.undo=[];VIEWMAP=state.map||null;state.msg=null;state.moving=null;state.miles=state.miles||{};TERR=new Map(s.terr);ZOOM=null;computeView();
    state.progs=state.progs.filter(id=>PROGS[id]);state.ads=state.ads.filter(id=>ADS[id]);state.adsNext=state.adsNext.filter(id=>ADS[id]);
    if(state.phase==='scoring'||(state.phase==='draft'&&!state.picks)||(state.phase==='shop'&&!state.shop)||state.phase==='market')state.phase='play';
    syncCtx();return true}catch(e){console.warn('Spielstand verworfen',e);return false}}
const RUNPERK=5; // dauerhafte + Lauf-Verbesserungen zusammen
function mergePerks(a,b){const o={};for(const p of[a||{},b||{}])for(const k in p){const q=o[k]=o[k]||{};q.a=(q.a||0)+(p[k].a||0);q.s=(q.s||0)+(p[k].s||0)}return o}
function applyRun(run){const sl=activeSlot();applyPerks(mergePerks({},run.perks));UNLOCK=new Set(run.cards||[])}
const BONI2SPEC={artenschutz:'artenschuetzer',raubtierhaus:'dompteur',gastro:'gastro',freizeit:'animateur',baumeister:'bauleiterin'};
function migrateRun(run){if(run.v===2)return;const sp=[];for(const id in run.boni||{}){const t=BONI2SPEC[id]||('pfleger_'+id.split('_')[0]);if(SPEC[t]&&!sp.includes(t)&&sp.length<maxSpec())sp.push(t)}
  run.spec=sp;delete run.boni;run.deckId=run.deckId||'grund';run.added=run.added||[];run.deck=deckCards(run.deckId).concat(run.added);run.v=2;
  if(run.game){run.game.spec=sp.slice();run.game.boni={}}if(run.reward&&run.reward.step==='bonus'){run.reward.step='spec';run.reward.opts=null}}
const runKind=r=>r.z2?'z2':r.zl?'zl':'camp',normK=zl=>zl==='z2'?'z2':zl?'zl':'camp';
const runFor=(sl,zl)=>[sl.run,sl.runAlt].find(r=>r&&runKind(r)===normK(zl))||null;
function useRun(sl,zl){if(zl==null)return;const k=normK(zl);if(sl.run&&runKind(sl.run)!==k){const t=sl.run;sl.run=sl.runAlt||null;sl.runAlt=t}if(!sl.run&&sl.runAlt&&runKind(sl.runAlt)===k){sl.run=sl.runAlt;sl.runAlt=null}}
function enterCamp(i,fresh,deckId,zl,habs,prof,stage){META.active=i;META.lastSlot=i;META.lastMode='camp';const sl=META.slots[i];sl.last=Date.now();useRun(sl,zl);
  if(fresh||!sl.run)sl.run={v:2,t0:Date.now(),/* 0.95a: kein „Test: Verstärker“ mehr (alte Läufe mit test/tv bleiben gültig) */days:i==='tut'?4:(META.d5?5:4),lage:i!=='tut'&&META.lage?1:0,/* 0.9909a: Lage am Rand beim Laufstart festgelegt *//* 0.94a: 4 Tage Standard, 🐢 5 Tage als Schalter */tut:i==='tut'||undefined,/* 0.95a: Futter immer an */wr:zl==='z2'&&(i==='tut'||!META.klassik)?1:undefined,/* 0.95a: Weltreise ist Standard; META.klassik nur für Tests (kein Schalter) */zoo:0,perks:{},cards:[],spec:[],deckId:deckId||'grund',deck:deckCards(deckId||'grund',habs||null),habs:habs||undefined,prof:prof||undefined,z2:zl==='z2'?1:undefined,stage:zl==='z2'?Math.max(1,Math.min(STMAXN,stage||1)):undefined,added:[],stats:newStats(),total:0,game:null,reward:null};
  if(zl&&!sl.run.zl){sl.run.zl=true;sl.run.grow={}}
  if(fresh&&PENDSEED&&i!=='tut'){sl.run.seed=PENDSEED;sl.run.test=1}PENDSEED=null;if(fresh&&sl.run.wr){sl.run.wrN=i==='tut'?TUT_DATEN.ziele.length:wrGoalN(sl);sl.run.boni=[]}if(fresh&&sl.run.z2&&i!=='tut'&&(sl.run.stage||1)>stMax(sl,sl.run.deckId||'grund')){sl.run.stTest=1;sl.run.test=1} /* 0.88a: Stufe über dem Fortschritt (Alle Stufen) */ // 0.85a: Weltreise
  const run=sl.run;migrateRun(run);applyRun(run);if(fresh&&run.seed&&run.zl&&!run.plan)run.plan=rollPlan(run);if(fresh&&run.zl)try{fsPickRun(sl,run,true)}catch(e){console.warn(e)}
  if(run.reward){if(run.reward.step==='spec'&&!run.reward.opts)run.reward.opts=rollSpecs(mappeN());state=null;if(run.reward.step!=='won'&&!run.wr&&!(run.plan&&run.plan.zoo===run.zoo))run.plan=rollPlan(run);if(run.wr&&run.reward.step==='wr'&&!run.wrOpts)wrRollOpts(run);modal=null;screen='creward';screenArg=run.reward;saveMeta();renderAll();return}
  if(run.game&&restoreGame(run.game)){run.game=state;screen=null;modal=null;saveMeta();renderAll();return}
  if(run.wr&&!(run.plan&&run.plan.zoo===run.zoo)){run.reward={step:'wr',first:run.zoo===0?1:undefined};wrRollOpts(run);state=null;modal=null;screen='creward';screenArg=run.reward;saveMeta();renderAll();return} // 0.85a: Kontinent-Wahl vor Zoo 1
  startZoo()}
function startZoo(){const sl=activeSlot(),run=sl.run;if(run&&run.tut&&!run.kamp)try{tutHabs(run)}catch(e){console.warn(e)}if(run&&(run.spec||[]).includes('floss')&&!run.flossGot){run.flossGot=1;for(let i=0;i<6;i++)run.deck.push('flossteil')}mapRoll(run);const cf=cfOf(run),pl=run.plan&&run.plan.zoo===run.zoo&&Array.isArray(run.plan.cells)?run.plan:null,ev0=pl?pl.ev:(run.reward&&run.reward.ev);run.reward=null;run.plan=null;applyRun(run);modal=null;
  const zl0={prof:null,opts:null,fix:false,gold:[],crown:null,insp:null,ban:null,tv:false,tvNext:false,edq:{},grow:Object.fromEntries(Object.entries(run.grow||{}).filter(([k])=>!/^z_(wald|wasser|wueste|savanne|arktis|gebirge)$/.test(k)))};
  if(pl&&run.zl)Object.assign(zl0,{prof:pl.prof||run.prof||null,opts:pl.opts,gold:pl.gold,crown:pl.crown,insp:pl.insp||(pl.inspOpts&&pl.inspOpts[0]),inspOpts:undefined,ban:null});
  if(run.zl)zl0.prof=run.prof||NOPROF;
  GENHABS=run.habs||null;const gm=pl?{cells:pl.cells,terr:new Map(pl.terr)}:genMap(cf.map,Math.random,cf.rocks);GENHABS=null;newGame(cf.map,gm,{deck:run.deck,events:ev0,plan:!!pl,state:Object.assign({north:pl&&pl.north||undefined,mode:'camp',money:10,habs:run.habs||null,zoo:run.zoo,tmult:run.zl?ZLMULT(run.zoo):cf.mult,spec:(run.spec||[]).slice(),stats:run.stats||newStats()},run.zl?Object.assign({zl:zl0},pl?(pl.rule?{rule:pl.rule,infoProg:'rule',ruleIntro:1}:{}):!run.tut?{rule:{id:(SEEN=seenOf(run,run.zoo),ruleRoll(cf.map))},ruleIntro:1}:{}):{})});SEEN={r:new Set(),i:new Set()};if(run.zl&&!run.tut)noteOffered(run);if(run.kamp)kampZooStart(run);else if(run.tut)tutZooStart(run);lageRoll(run);if(run.wr&&!(run.tut&&!run.zoo))try{wrArrive(run)}catch(e){console.warn(e)}if((!run.zl||state.zl.prof)&&!(run.tut&&run.zoo<2)){modal='zoo';ZRULES=0;ZOOAUTO=1}saveMeta();renderAll()}
const UNLOCK_DECK=JSON.parse(JSON.stringify(PROFIL_DATEN.freischalten)); // Godot-Vorbereitung 2b: daten/profile.json
function cuOf(sl){if(!sl.cu){sl.ulv=ULV;const c=sl.ctype||{};sl.cu={wB:0,eB:0,aB:Math.round(c.attr||0),sN:Math.round(c.schutz||0),wald:0,day:0,sav:0,open:Object.keys(DECKS).filter(id=>DECKS[id].type&&(c[DECKS[id].type]||0)>=DECKGOAL)}}return sl.cu}
// ab 0.66: Decks sind erst offen, wenn sie freigeschaltet wurden (höchstens eine Freischaltung je geschafftem Zoo); alte Spielstände behalten, was schon offen war
const ULV=2,OLDGOAL={dschungel:7,oase:70000,steppe:20};
function ulMig(sl){const cu=sl.cu;if(!cu||sl.ulv===ULV)return;for(const id in UNLOCK_DECK){const U=UNLOCK_DECK[id];if(!cu.open.includes(id)&&(cu[U.k]||0)>=(OLDGOAL[id]||U.goal))cu.open.push(id)}sl.ulv=ULV}
const deckOpen=(sl,id)=>{if(!DECKS[id].type||DECKS[id].free)return true;const cu=cuOf(sl);ulMig(sl);return cu.open.includes(id)||!!(sl.fs&&sl.fs['d:'+id])||kampRw('p:'+id)}; /* 0.9912a: auch über Kampagnen-Sterne */

// am Ende jedes Kampagnen-Zoos: Fortschritt der Freischalt-Aufgaben und Lauf-Statistik fortschreiben (nur neu gesetzte Gebäude, Ausbau zählt nicht)
function tallyUnlock(sl,run){const cu=cuOf(sl),before=Object.keys(DECKS).filter(id=>deckOpen(sl,id)),bs=state.buildings,n=f=>cnt(bs,b=>f(CARDS[b.key]));
  cu.wB+=n(c=>c.cat==='gehege'&&c.hab==='wasser');cu.arB=(cu.arB||0)+n(c=>c.cat==='gehege'&&c.hab==='arktis');if(cu.arB>=100&&!run.tut){sl.vu=sl.vu||{};sl.vu.winterquartier=sl.vu.winterquartier||'pending'}cu.eB+=n(c=>c.cat==='essen');
  const cs=state.stats.cards||{},sum=(cat,f)=>Object.keys(cs).reduce((t,k)=>t+(CARDS[k]&&CARDS[k].cat===cat?Math.max(0,cs[k][f]||0):0),0),A=sum('attr','a'),S=sum('schutz','s');
  cu.aB+=Math.max(0,Math.round(A-(run.snapA||0)));cu.sN+=Math.max(0,Math.round(S-(run.snapS||0)));run.snapA=A;run.snapS=S;
  cu.wald=Math.max(cu.wald,new Set(bs.filter(b=>{const c=CARDS[b.key];return c.cat==='gehege'&&c.hab==='wald'&&!c.ms}).map(b=>b.key)).size);
  if(state.stats.best)cu.day=Math.max(cu.day,state.stats.best.pts);
  run.sav=(run.sav||0)+n(c=>c.cat==='gehege'&&c.hab==='savanne');cu.sav=Math.max(cu.sav,run.sav);
  run.newNow=[];
  run.zooPts=(run.zooPts||[]).concat([state.totalScore]);run.miles=(run.miles||0)+Object.keys(state.miles||{}).length}
// Zoolatro-Start (0.91): 1. vier von sechs Lebensräumen (mit Seed), 2. Profil; Profile gibt es nicht mehr
function zlSetupHtml(){const a=screenArg,i=a.slot,sl=META.slots[i];
  return`<div class="bar2"><h2>${tx('lauf.neuer_lauf_1_von_2')}</h2><button class="btn sub" data-zsback="1">${tx('lauf.zurueck')}</button></div><p style="margin:0;color:var(--muted)">${tx('lauf.waehle_3_lebensraeume_jeder')}</p>
    <div class="seedbox">${tx('lauf.seed_testlauf_gleiche_zoos')}<div class="seedrow"><input id="zsSeed" maxlength="16" placeholder="leer = normaler Lauf" value="${a.seed||''}" autocomplete="off"><button class="btn sub" data-zsseed="1">${tx('lauf.uebernehmen')}</button><button class="btn sub" data-zsseedr="1">🎲</button>${a.seed?'<button class="btn sub" data-zsseedx="1">✕</button>':''}</div>${a.seed?tx('lauf.seed_aktiv',{seed:a.seed}):''}</div>
    <div class="habpick">${Object.keys(HAB).map(h=>{const on=a.habs.includes(h),op=habOpen(sl,h);return`<button class="hp ${on?'on':''} ${op?'':'lk'}" data-zshab="${h}"><span class="hpi">${op?HAB[h].icon:'🔒'}</span><span>${HAB[h].label}</span><small class="hpc">${op?'📜 '+HABRN[h]:fsHowTxt('h:'+h)}</small>${op?`<small class="hpt">${trLine(trCount(habPool(h).filter(k=>!fsLocked(k,sl))))}</small>`:''}${on?'<small>✓</small>':''}</button>`}).join('')}</div>
    <div class="habrules">${a.habs.length?a.habs.map(h=>`<p>${HABRULE[h]}</p>`).join(''):`<p>${tx('lauf.waehle_drei_lebensraeume_dann')}</p>`}</div><p style="margin:0;text-align:center;font-size:12px;color:var(--muted)">${tx('lauf.raubtiere_beute_showtiere')}</p><p style="margin:0;text-align:center;font-weight:700">${tx('lauf.von_3_gewaehlt',{length:a.habs.length})}</p>
    <div class="shopbar"><button class="btn sub" data-zsd4="1" title="${tx('lauf.laengere_jahreszeiten_5_tage')}">🐢 5 Tage: ${META.d5?'an':'aus'}</button><button class="btn sub" data-zslage="1" title="${tx('lauf.test_je_zoo_liegt_zufaellig')}">${tx('lauf.lage_am_rand',{w:META.lage?'an':'aus'})}</button><button class="btn sub" data-zsstall="1" title="${tx('lauf.nur_fuer_tests_alle_stufen')}">${tx('lauf.alle_stufen',{w:META.stAll?'an':'aus'})}</button><button class="btn sub" data-zsrand="1">${tx('lauf.zufaellig')}</button><button class="btn main" data-zsnext="1" ${a.habs.length===3?'':'disabled'}>${tx('lauf.weiter_zum_profil')}</button></div>`}
// Verteilung der Eigenschaften: je Lebensraum (Pool ohne Meilensteine) und je Deck
const HABCHAR={wasser:tx('lauf.ruhig_wenig_stress'),savanne:tx('lauf.viel_jagd'),wald:tx('lauf.viele_scheue'),wueste:tx('lauf.jagd_und_herden'),arktis:tx('lauf.jagd_im_eis'),gebirge:tx('lauf.jagd_und_viele_scheue')};
const trCount=ks=>{const o={raubtier:0,beute:0,show:0,scheu:0};for(const k of ks){const c=CARDS[k];if(!c||c.cat!=='gehege')continue;for(const t in o)if(c.tags.includes(t))o[t]++}return o};
const trLine=o=>`🦷${o.raubtier} 🐇${o.beute} 🎭${o.show} 🙈${o.scheu}`;
const habPool=h=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return c.cat==='gehege'&&c.hab===h&&!c.ms&&!c.gone&&!c.sig&&!k.includes('~')&&!k.includes('^')});
function deckStatHtml(cs){const g=cs.filter(k=>CARDS[k]&&CARDS[k].cat==='gehege'),hb={};for(const k of g)hb[CARDS[k].hab]=(hb[CARDS[k].hab]||0)+1;const o=trCount(g),tips=[];
  if(o.raubtier&&o.beute)tips.push(tx('lauf.raubtiere_und_beute_auf'));if(o.scheu>=3)tips.push(tx('lauf.viele_scheue_ruhige_ecken'));if(o.show>=3)tips.push(tx('lauf.viele_showtiere_gastro_und'));
  return`<p class="dstat"><span>${tx('lauf.lebensraeume',{join:Object.keys(HAB).filter(h=>hb[h]).map(h=>HAB[h].icon+' '+hb[h]).join(' · ')})}</span><span>${tx('lauf.eigenschaften',{trLine:trLine(o)})}</span><span>${tx('lauf.spielt_sich',{w:tips.slice(0,2).join(', ')||'unkompliziert'})}</span></p>`}
const deckFit=(prof,D)=>{const t=D.type;if(!t||!prof)return'';const good={aqua:['wasser'],safari:['savanne'],dschungel:['wald'],wuestenzoo:['wueste'],polar:['arktis'],alpen:['gebirge'],natur:['schutz'],freizeit:['attr','essen'],erlebnis:['attr','essen'],artenschutz:['schutz'],raub:[],gross:[],klein:[]},bad={aqua:[],natur:['attr'],freizeit:[],artenschutz:['attr']};return(good[prof]||[]).includes(t)?`<span class="tx ph g">${tx('lauf.passt_zu_deinem_profil')}</span>`:(bad[prof]||[]).includes(t)?`<span class="tx ph w">${tx('lauf.beisst_sich_mit_deinem_profil')}</span>`:''};
const LEXFACT={"flamingos": tx('lauf.flamingos_sind_rosa_weil_sie'), "schildkroeten": tx('lauf.manche_schildkroeten_werden'), "seeloewen": tx('lauf.seeloewen_koennen_mit_ihren'), "otter": tx('lauf.otter_koennen_beim_tauchen'), "nilpferde": tx('lauf.flusspferde_sind_mit_den'), "krokodile": tx('lauf.krokodile_koennen_nicht'), "schwan": tx('lauf.schwaene_bleiben_oft_ein'), "korallenriff": tx('lauf.korallen_sind_tiere_keine'), "kraken": tx('lauf.ein_krake_hat_drei_herzen_und'), "giraffen": tx('lauf.giraffen_haben_genauso_viele'), "zebras": tx('lauf.jedes_zebra_hat_sein_eigenes'), "warzenschweine": tx('lauf.warzenschweine_knien_sich_zum'), "geparden": tx('lauf.geparden_sind_die_schnellsten'), "elefanten": tx('lauf.elefanten_erkennen_sich'), "loewen": tx('lauf.loewen_sind_die_einzigen'), "nashoerner": tx('lauf.das_horn_eines_nashorns'), "bueffel": tx('lauf.bueffel_verteidigen_sich'), "antilopen": tx('lauf.manche_antilopen_springen_vor'), "affen": tx('lauf.viele_affen_putzen_sich'), "pandas": tx('lauf.grosse_pandas_fressen_bis_zu'), "tiger": tx('lauf.tiger_schwimmen_gern_und_gut'), "faultiere": tx('lauf.faultiere_sind_so_langsam'), "woelfe": tx('lauf.woelfe_heulen_um_ihr_rudel_zu'), "gorillas": tx('lauf.gorillas_bauen_sich_jeden'), "koalas": tx('lauf.koalas_schlafen_bis_zu_20'), "eulen": tx('lauf.eulen_koennen_ihren_kopf_um'), "papageien": tx('lauf.manche_papageien_koennen'), "reptilien": tx('lauf.reptilien_waermen_sich_in_der'), "addax": tx('lauf.mendesantilopen_kommen'), "erdmaennchen": tx('lauf.lamas_spucken_wenn_sie_sich'), "kamele": tx('lauf.im_hoecker_speichert_ein'), "fennek": tx('lauf.fenneks_haben_riesige_ohren'), "skorpione": tx('lauf.skorpione_leuchten_unter_uv'), "kaengurus": tx('lauf.ein_neugeborenes_kaenguru_ist'), "schlangen": tx('lauf.schlangen_riechen_mit_ihrer'), "wuestenigel": tx('lauf.igel_rollen_sich_bei_gefahr'), "dingos": tx('lauf.dingos_heulen_wie_woelfe'), "pinguine": tx('lauf.kaiserpinguine_koennen_ueber'), "eisbaeren": tx('lauf.unter_dem_weissen_fell_ist'), "polarfuchs": tx('lauf.polarfuechse_wechseln_die'), "schneehasen": tx('lauf.schneehasen_haben_breite'), "moschusochsen": tx('lauf.bei_gefahr_bilden'), "rentiere": tx('lauf.bei_rentieren_tragen_auch_die'), "belugas": tx('lauf.belugas_heissen_auch'), "schneegaense": tx('lauf.schneegaense_fliegen_jedes'), "lemminge": tx('lauf.dass_lemminge_von_klippen'), "schneeleoparden": tx('lauf.schneeleoparden_wickeln_sich'), "steinboecke": tx('lauf.steinboecke_klettern_sogar_an'), "murmeltiere": tx('lauf.murmeltiere_pfeifen_laut_um'), "mufflons": tx('lauf.mufflons_sind_wildschafe_und'), "yaks": tx('lauf.yaks_haben_so_dichtes_fell'), "braunbaeren": tx('lauf.braunbaeren_fressen_sich_vor'), "luchse": tx('lauf.luchse_haben_lange_haarpinsel'), "rotepandas": tx('lauf.der_rote_panda_trug_den_namen'), "pfeifhasen": tx('lauf.pfeifhasen_sammeln_im_sommer')};
// Statistik und Tierlexikon je Spielstand (zählt ab 0.66); am Ende jedes Zoos (statZoo) und jedes Laufs (statRun)
const statOf=sl=>sl.stat=sl.stat||{runs:0,zoos:0,bestRun:0,streak:0,cur:0,bestZoo:0,win:{},built:{},spec:{},prof:{},geh:0,jt:0,rb:{}};
const lexKeys=h=>Object.keys(CARDS).filter(k=>CARDS[k].cat==='gehege'&&CARDS[k].hab===h&&!CARDS[k].ms&&!CARDS[k].gone&&!CARDS[k].sig);
function lexBase(k){let b=String(k).split('^')[0];const c=CARDS[b];if(!c)return null;if(c.par)return{k:c.par,jt:1};return{k:c.base||b,jt:0}}
// 0.94a: 4 und 5 Tage zählen voll (Statistik, Bestwerte, Pokal); nicht Seed, „Test verstärkt“, Stufen-Test
const statOff=run=>!run||run.tut||run.seed||run.tv||run.stTest||(run.test&&!run.d4);
function statZoo(sl,run,won){if(!sl||statOff(run))return;const S=statOf(sl),L=sl.lex=sl.lex||{},z=(state.zoo||0)+1;
  for(const b of state.buildings){const c=CARDS[b.key],B=lexBase(b.key);if(!c||!B)continue;S.built[B.k]=(S.built[B.k]||0)+1;const P=CARDS[B.k];
    if(P&&P.cat==='gehege'&&P.hab&&!P.ms){S.geh++;if(B.jt)S.jt++;const e=L[B.k]=L[B.k]||{n:0,z:0};e.n++;e.z=Math.max(e.z,z);if((b.lvl||1)>=3)e.l3=1;if(B.jt)e.jt=1;if(b.ed||c.ed)e.ed=1}}
  if(state.season===3&&state.zl&&state.zl.insp){const w=S.win[state.zl.insp]=S.win[state.zl.insp]||[0,0];w[1]++;if(won)w[0]++}
  if(won){S.zoos++;S.bestZoo=Math.max(S.bestZoo,state.totalScore||0)}}
function statRun(sl,run){if(!sl||statOff(run))return;const S=statOf(sl);S.runs++;S.bestRun=Math.max(S.bestRun,run.zoo||0);if((run.zoo||0)>=1){S.cur++;S.streak=Math.max(S.streak,S.cur)}else S.cur=0;
  for(const id of run.spec||[]){if(!SPEC[id])continue;S.spec[id]=(S.spec[id]||0)+1;if(SPEC[id].rb)S.rb[id]=1}}
const slotPick=()=>{const ids=META.slots.map((x,i)=>x?i:null).filter(i=>i!=null),pick=screenArg.ps!=null&&META.slots[screenArg.ps]?screenArg.ps:META.lastSlot,id=pick!=null&&pick!=='tut'&&META.slots[pick]?pick:ids.length?ids[0]:null;
  return{id,sl:id!=null?META.slots[id]:null,sel:ids.length>1?`<div class="chips pslots">${ids.map(i=>`<button class="chip2 ${i===id?'on':''}" data-pslot="${i}">${esc(META.slots[i].name)}</button>`).join('')}</div>`:''}};
function statHtml(){const{sl,sel}=slotPick(),back=`<div class="bar2"><h2>📊 Statistik</h2><button class="btn sub" data-go="title">${tx('lauf.zurueck')}</button></div>`+sel;
  if(!sl)return back+`<p class="empty-note">${tx('lauf.lege_zuerst_einen_spielstand')}</p>`;const S=statOf(sl),cu=cuOf(sl),top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
  const box=(k,v,d='')=>`<div class="sumbox"><span class="k">${k}</span><span class="v">${v}</span>${d?`<span class="d">${d}</span>`:''}</div>`,tb=top(S.built,5).filter(([k])=>CARDS[k]),fs=top(S.spec,1)[0];
  const rh=(META.runHist||[]).length?`<button class="btn sub" data-runcopy="3" style="align-self:center">${tx('lauf.letzte_laeufe_kopieren',{length:(META.runHist||[]).length})}</button>`:'';
  return back+rh+`<p style="margin:0;color:var(--muted)">${tx('lauf.spielstand_gezaehlt_ab',{esc:esc(sl.name)})}</p>
    <div class="sumgrid">${box(tx('lauf.laeufe'),S.runs)}${box(tx('lauf.zoos_geschafft'),S.zoos)}${box(tx('lauf.bester_lauf'),S.bestRun+` ${tx('lauf.zoo')}`+(S.bestRun===1?'':'s'))}${box(tx('lauf.laengste_serie'),S.streak,tx('lauf.laeufe_mit_mindestens_1_zoo'))}${box(tx('lauf.bester_tag'),fmt(cu.day||0),tx('lauf.punkte'))}${box(tx('lauf.bester_zoo'),fmt(S.bestZoo),tx('lauf.punkte'))}${box(tx('lauf.gehege_gebaut'),fmt(S.geh))}${box(tx('lauf.jungtiere'),S.jt)}</div>
    <h3 class="sh">${tx('lauf.winter_je_bedingung')}</h3>${Object.keys(S.win).length?`<div style="display:flex;flex-direction:column;gap:5px">${Object.entries(S.win).filter(([id])=>INSP[id]).sort((a,b)=>b[1][1]-a[1][1]).map(([id,w])=>`<div class="prow ok"><span class="pic">${INSP[id].icon||'❄️'}</span><div class="pin">${tx('lauf.von_geschafft',{name:INSP[id].name,w:w[0],w2:w[1]})}<div class="dprog"><i style="width:${Math.round(w[0]/Math.max(1,w[1])*100)}%"></i></div></div></div>`).join('')}</div>`:`<p style="margin:0;color:var(--muted)">${tx('lauf.noch_keinen_winter_erlebt')}</p>`}
    <h3 class="sh">🏗️ Meistgebaut</h3>${tb.length?`<div class="toplist">${tb.map(([k,n],i)=>`<div><span class="rk">${i+1}.</span><span class="nm">${CARDS[k].icon} ${CARDS[k].name}</span><b>${n}×</b></div>`).join('')}</div>`:`<p style="margin:0;color:var(--muted)">${tx('lauf.noch_nichts_gebaut')}</p>`}
    <h3 class="sh">❤️ Lieblinge</h3><div class="slotrow"><span>${tx('lauf.spezialist',{w:fs&&SPEC[fs[0]]?SPEC[fs[0]].icon+' '+SPEC[fs[0]].name+' ('+fs[1]+'×)':'–'})}</span><span>${tx('lauf.regelbrecher_gesehen',{w:Object.keys(S.rb).filter(id=>SPEC[id]).map(id=>SPEC[id].icon).join(' ')||'–'})}</span></div>`}
function friendsHtml(sl){const F=sl.friends||{},n=FRIENDS.filter(p=>F[p.join('+')]).length; // 0.79a: Kacheln
  return`<h3 class="sh lexh">${tx('lauf.geheime_freundschaften_von',{n:n,length:FRIENDS.length})}</h3><div class="dprog frbar"><i style="width:${Math.round(n/FRIENDS.length*100)}%"></i></div><p style="margin:0;color:var(--muted);font-size:12.5px">${tx('lauf.manche_tiere_vertragen_sich')}</p>
    <div class="frgrid">${FRIENDS.map(p=>F[p.join('+')]?`<div class="frt on"><div class="fri"><span>${CARDS[p[0]].icon}</span><b>💚</b><span>${CARDS[p[1]].icon}</span></div><div class="frn">${CARDS[p[0]].name}<br>${CARDS[p[1]].name}</div><small>beide ×1,25</small></div>`:`<div class="frt"><div class="fri"><span>❔</span><b>💚</b><span>❔</span></div><div class="frn">${tx('lauf.noch_nicht_entdeckt')}</div></div>`).join('')}</div>`}
// Fortschritt: alles Freischaltbare des Spielstands an einem Ort (0.77a: Reiter 🔓 Freischalten im Zoo-Buch, progHtml(1) ohne Kopf)
function progHtml(emb){const ids=META.slots.map((x,i)=>x?i:null).filter(i=>i!=null),pick=screenArg.ps!=null&&META.slots[screenArg.ps]?screenArg.ps:META.lastSlot,id=pick!=null&&pick!=='tut'&&META.slots[pick]?pick:ids.length?ids[0]:null,sl=id!=null?META.slots[id]:null;
  const tst=false?`<div class="rulebox ptest">${tx('lauf.test_modus_ist_an_alle')}<button class="chip2" data-vtest="1" style="align-self:flex-start">${tx('lauf.test_modus_ausschalten')}</button></div>`:'';
  const sel=ids.length>1?`<div class="chips pslots">${ids.map(i=>`<button class="chip2 ${i===id?'on':''}" data-pslot="${i}">${esc(META.slots[i].name)}</button>`).join('')}</div>`:'';
  const back=emb?tst:`<div class="bar2"><h2>🔓 Fortschritt</h2><button class="btn sub" data-go="title">${tx('lauf.zurueck')}</button></div>`+sel+tst;
  if(!sl)return back+`<p class="empty-note">${tx('lauf.lege_zuerst_einen_spielstand_2')}</p>`;
  fsMig(sl);const cu=cuOf(sl),bar=(v,g)=>`<div class="dprog"><i style="width:${Math.min(100,v/g*100)}%"></i></div>`,mine=(META.cscores||[]).filter(x=>x.slot===id&&!x.test),bestZ=Math.max(0,...mine.map(x=>x.zoos||0),sl.run&&!sl.run.tut?sl.run.zoo||0:0),bestP=Math.max(0,...mine.map(x=>x.pts||0));
  const row=(ok,ic,nm,txt,extra='')=>`<div class="prow ${ok?'ok':'lk'}"><span class="pic">${ok?ic:'🔒'}</span><div class="pin"><b>${nm}</b><small>${txt}</small>${extra}</div><span class="pst">${ok?'✅':''}</span></div>`;
  const ur=u=>{const ok=unOpen(sl,u),[t,k]=u.split(':'),ic=t==='d'?DECKS[k].icon:t==='h'?HAB[k].icon:t==='s'?SPEC[k].icon:CARDS[k].icon,nm=ok||t==='h'?unName(u).replace(/^\S+\s/,''):'???',g=fsGoal(u);return{ok,html:row(ok,ic,nm,(ok?(g&&isNew91(sl)||t==='d'||t==='v'?'✓ '+fsHowTxt(u):tx('lauf.von_anfang_an')):`${tx('lauf.freischalten')} `+fsHowTxt(u))+(t==='c'&&ok&&komboTxt(k)?' · '+komboTxt(k):''),ok?'':fsBar(u,sl))}};
  const grp=(t,L)=>{const R=L.map(ur);return{t,R,got:R.filter(x=>x.ok).length}};
  const G=[grp('🎴 Profile',Object.keys(DECKS).filter(d=>DECKS[d].type).map(d=>'d:'+d)),grp(tx('lauf.lebensraeume_2'),NEWHABS.map(h=>'h:'+h)),grp(tx('lauf.verstaerker'),Object.keys(VCOND).map(k=>'v:'+k)),grp(tx('lauf.legendaere_spezialisten'),LEGEND91.filter(k=>SPEC[k]).map(k=>'s:'+k)),grp('🃏 Karten',LOCK91.map(k=>'c:'+k))];
  const all=G.reduce((t,g)=>t+g.R.length,0),got=G.reduce((t,g)=>t+g.got,0);
  const near=FSG.filter(g=>!fsOf(sl)['g!'+g.id]&&!g.un.every(u=>unOpen(sl,u))&&(sl.fsb[g.id]||0)>0&&g.n>1).map(g=>({g,r:Math.min(.99,(sl.fsb[g.id]||0)/g.n)})).sort((a,b)=>b.r-a.r).slice(0,3);
  return back+`<p style="margin:0;color:var(--muted)">${tx('lauf.spielstand_von_freigeschaltet',{esc:esc(sl.name),got:got,all:all})}</p>${bar(got,all)}
    <p style="margin:0;color:var(--muted);font-size:13px">${tx('lauf.alle_ziele_zaehlen_in_jedem',{w:isNew91(sl)?'':` ${tx('lauf.dieser_spielstand_ist_von_vor')}`})}</p>
    ${fsNextHtml(sl,tx('lauf.als_naechstes'))}
    ${G.map(g=>`<h3 class="psec">${g.t} · ${g.got} von ${g.R.length}</h3>${g.R.map(x=>x.html).join('')}`).join('')}
    <h3 class="psec">🏆 Bestwerte</h3><div class="prow ok"><span class="pic">🏆</span><div class="pin">${tx('lauf.bester_lauf_zoo_punkte_bester',{bestZ:bestZ,w:bestZ===1?'':'s',fmt:fmt(bestP),fmt2:fmt(cu.day||0),w2:sl.runs||0})}</div></div>${z2ProgHtml(sl,row,bar)}`}
// Fortschritt in Zoolatro 2.0: Stufen je Deck, Regelbrecher, Herausforderungen
function z2ProgHtml(sl,row,bar){const Z2=z2Of(sl),ds=Object.keys(DECKS).filter(d=>!DECKS[d].type||DECKS[d].free||deckOpen(sl,d)),chs=Object.keys(CHAL),done=chs.filter(c=>Z2.ch[c]),titles=done.filter(c=>CHAL[c].title).map(c=>CHAL[c].title);
  return`<h3 class="psec">🏔️ Stufen</h3><p style="margin:0;color:var(--muted);font-size:13px">${tx('lauf.schaffst_du_zoo_3_ist_mit')}</p>${ds.map(d=>{const m=stMax(sl,d);return`<div class="prow ok"><span class="pic">${DECKS[d].icon}</span><div class="pin">${tx('lauf.stufe_von',{name:DECKS[d].name,m:m,STMAXN:STMAXN,w:m<STMAXN?tx('lauf.naechste',{w:STAGES[m+1]}):tx('lauf.alle_stufen_frei'),bar:bar(m,8)})}</div><span class="pst">${m>=8?'🏔️':''}</span></div>`}).join('')}
    <h3 class="psec">⚡ Regelbrecher</h3>${Object.keys(SPEC).filter(id=>SPEC[id].rb).map(id=>{const S=SPEC[id],ok=rbOpen(sl,id);return row(ok,S.icon,S.name,S.fx.map(l=>l.replace('|',' ')).join(' · ')+(ok?'':` · Freischalten: ${rbHow(id)}`))}).join('')}
    <h3 class="psec">🎯 Herausforderungen · ${done.length} von ${chs.length}</h3>${titles.length?`<p style="margin:0;color:var(--gold);font-size:13.5px">${tx('lauf.deine_titel',{join:titles.join(' · ')})}</p>`:''}${chs.map(c=>{const C=CHAL[c],ok=!!Z2.ch[c];return row(ok,C.icon,C.name,C.txt+` · Belohnung: ${C.rb?'⚡ '+SPEC[C.rb].name:tx('lauf.titel')+C.title+'“'}`)}).join('')}`}
// 0.89a: Stufenwahl – Kasten „🏔️ Stufe n – das gilt“ mit allen Wirkungen bis n (Saisonziele zusammengefasst, die neue markiert), Start erst über den Knopf
function stageBox(id,n,mx,sel,hid,view){const L=[];let zf=1,zNeu=false;for(let k=2;k<=n;k++){const S=STUFEN_DATEN.stufen[k-1];for(const w of S.wirkungen||[])if(w.kennung==='ziel'){zf*=w.wert;if(k===n)zNeu=true}
    for(const t of STAGES[k].split(' · '))if(!/^Saisonziele/.test(t))L.push(`<li>${t}${k===n?' <b class="stneu">neu</b>':` <small>(Stufe ${k})</small>`}</li>`)}
  if(zf>1)L.unshift(`<li>${tx('lauf.saisonziele_ab_sommer',{mxs:mxs(+zf.toFixed(3)),w:zNeu?' <b class="stneu">neu</b>':''})}</li>`);
  const D=DECKS[id],ein=n===1&&D.einstieg?`<li>🌱 Einstieg: ${new Set(D.einstieg).size===1?tx('lauf.alle_ziele',{mxs:mxs(D.einstieg[0])}):tx('lauf.ziele_im_fruehling_danach',{mxs:mxs(D.einstieg[0]),mxs2:mxs(D.einstieg[1])})}</li>`:'';
  const foot=view?`<button class="btn sub" type="button" onclick="this.closest('details').open=false">${tx('lauf.schliessen')}</button>`:hid?`<p class="sthint">${tx('lauf.erst_den_lebensraum_waehlen',{icon:HAB[D.type].icon,label:HAB[D.type].label})}</p>`:n<=sel?`<button class="btn main" data-cdeck="${id}" data-stage="${n}">${tx('lauf.mit_stufe_starten',{n:n,w:n>mx?' 🧪':''})}</button>`:`<p class="sthint">🔒 Stufe ${n}: ${n===mx+1?tx('lauf.zoo_3_mit_stufe_schaffen',{mx:mx}):tx('lauf.erst_stufe_freischalten',{w:n-1})}.</p>`;
  return`<div class="stbox">${tx('lauf.stufe_das_gilt',{n:n})}<ul>${n===1?`<li>${tx('lauf.grundstufe_ohne_verschaerfung')}</li>`:''}${ein}${L.join('')}</ul>${foot}</div>`}
function deckSelHtml(){const i=screenArg.slot,sl=META.slots[i],hb=screenArg.habs||null,pf=screenArg.prof||null;
  return`<div class="bar2"><h2>${tx('lauf.profil_waehlen',{w:hb?`${tx('lauf.neuer_lauf_2_von_2')} `:''})}</h2><button class="btn sub" ${hb?'data-zsback2="1"':`data-mode="${i}"`}>${tx('lauf.zurueck')}</button></div><p style="margin:0;color:var(--muted)">${tx('lauf.jedes_profil_bringt_ein',{w:screenArg.zl==='z2'?` ${tx('lauf.stufen_waehle_die_stufe')}`:''})}</p>
    ${(()=>{const HD=id=>{const t=DECKS[id].type;return!!(t&&HAB[t]&&!(hb||DEFHABS).includes(t))};return Object.keys(DECKS).sort((a,b)=>HD(a)-HD(b)).map(id=>[id,HD(id)])})().map(([id,hid])=>{const D=DECKS[id],ok=deckOpen(sl,id)&&!hid,U=UNLOCK_DECK[id],pts=U?Math.min(U.goal,Math.round(cuOf(sl)[U.k]||0)):0,cs=hid?[]:deckCards(id,hb),m={};cs.forEach(k=>m[k]=(m[k]||0)+1);
      return`<div class="slot ${ok?'':'locked'}"><h3><span class="dkic">${D.icon}</span> ${D.name}${ok||hid?'':' 🔒'}${(sl.trophy||{})[id]?' 🏆':''}</h3>${D.person&&(ok||hid)?`<p class="dkperson">${D.person}</p>`:''}${hid&&deckOpen(sl,id)&&screenArg.zl==='z2'?`<p class="sthint hdhint">${tx('lauf.fuer_dieses_profil_brauchst',{icon:HAB[D.type].icon,label:HAB[D.type].label})}</p>`:''}<p>${D.type?tx('lauf.schwerpunkt_signatur_karte',{label:MILE[D.type].label,w:(c=>c?c.icon+' '+c.name:'')(CARDS[D.inn.find(k=>CARDS[k].sig)])}):D.text}${DECKTF[id]?` ${tx('lauf.ziele',{mxs:mxs(DECKTF[id])})}`:''}</p><p class="dkrule">${tx('lauf.profil_regel',{w:DECKRULE[id]||DECKRULE.grund})}</p>
        <div class="deckchips" style="background:none;padding:0">${Object.keys(m).map(k=>`<span class="${(D.inn||[]).includes(k)?'hl':''}">${CARDS[k].icon} ${CARDS[k].name}</span>`).join('')}</div>${hid?'':deckStatHtml(cs)}
        ${hid&&!(deckOpen(sl,id)&&screenArg.zl==='z2')?`<div class="meta2"><span>${tx('lauf.nur_mit_lebensraum_gehe',{icon:HAB[D.type].icon,label:HAB[D.type].label})}</span></div>`:ok||hid?(screenArg.zl==='z2'?(()=>{const mx=stMax(sl,id),sel=hid?0:META.stAll?8:mx; /* 0.88a: Alle Stufen (Test) / Profil ohne Lebensraum: Stufen sichtbar, aber gesperrt */return`<div class="meta2"><span>${tx('lauf.stufe_von_8_freigeschaltet',{mx:mx,w:mx>1?' · Stufe '+mx+': '+STAGES[mx]:''})}</span></div>${DECKS[id].einstieg?`<p class="hint" style="margin:0">${tx('lauf.stufe_1_einstieg',{w:new Set(DECKS[id].einstieg).size===1?tx('lauf.alle_ziele',{mxs:mxs(DECKS[id].einstieg[0])}):tx('lauf.ziele_im_fruehling_danach',{mxs:mxs(DECKS[id].einstieg[0]),mxs2:mxs(DECKS[id].einstieg[1])})})}</p>`:''}<div class="stgrid">${(()=>{const S=screenArg.stSel&&screenArg.stSel.id===id?screenArg.stSel.n:null,ch=S||(hid?0:mx);return Array.from({length:STMAXN},(_,k)=>k+1).map(n=>`<button class="btn ${n===ch?'main':'sub'}${hid||n>sel?' stlk':''}" data-stsel="${id}:${n}" aria-pressed="${n===S}">${hid||n<=sel?`${tx('lauf.stufe')} `+n+(n>mx&&!hid?' 🧪':''):'🔒 '+n}</button>`).join('')})()}</div>${screenArg.stSel&&screenArg.stSel.id===id?stageBox(id,screenArg.stSel.n,mx,sel,hid):''}`})():`<div class="acts"><button class="btn main" data-cdeck="${id}">${tx('lauf.mit_diesem_profil_starten')}</button></div>`):`<div class="meta2"><span>🔒 <b>Freischalten:</b> ${fsHowTxt('d:'+id)}</span></div>${fsBar('d:'+id,sl)}`}</div>`}).join('')}`}
function tallyZoo(){const t=state.stats;for(const b of state.buildings){t.tally[b.key]=(t.tally[b.key]||0)+1;t.lvl=Math.max(t.lvl||1,b.lvl||1)}}
function summaryOf(st,info){const habs={},cats={attr:0,essen:0,schutz:0};for(const h in HAB)habs[h]=0;
  for(const k in st.tally){const c=CARDS[k];if(!c)continue;if(c.hab)habs[c.hab]+=st.tally[k];else cats[c.cat]+=st.tally[k]}
  const top=Object.entries(st.cards).filter(([k])=>CARDS[k]).map(([k,v])=>({k,a:v.a,s:v.s})).sort((x,y)=>(y.a+y.s)-(x.a+x.s)).slice(0,5);
  return Object.assign({habs,cats,top,best:st.best,combo:st.combo||0,lvl:st.lvl||1,earned:st.earned||0,spent:st.spent||0,progs:st.progs||0,days:st.days||0},info)}
// nach dem Lauf: woran es lag und was als Nächstes fast geschafft ist
function runLook(sl,run){const o={fail:'',near:[]};
  if(state&&state.phase==='lost'&&state.mode==='camp'){const se=seOf(state.season),pc=Math.round(state.seasonScore/se.target*100);
    o.fail=tx('lauf.zoo_von_punkten',{w:state.zoo+1,name:se.name,fmt:fmt(state.seasonScore),fmt2:fmt(se.target),pc:pc})+(se.winter&&state.zl&&state.zl.insp?` ${tx('lauf.winter_bedingung',{inspIcon:inspIcon(state.zl),name:INSP[state.zl.insp].name})}`:'')+(state.day<DAYS-1&&state.seasonScore<se.target?` ${tx('lauf.lauf_an_tag_beendet',{w:state.day+1})}`:'')}
  const cu=cuOf(sl),vu=sl.vu||{},z=run.zoo||0,L=[];
  fsMig(sl);for(const g of FSG){if(fsOf(sl)['g!'+g.id]||g.un.every(u=>unOpen(sl,u)))continue;const v=sl.fsb[g.id]||0;if(v>0&&g.n>1&&v<g.n)L.push({r:v/g.n,t:`🔓 ${g.un.map(unName).join(' + ')}: ${g.how} (bisher ${fmt(Math.floor(v))})`})}
  if(run.z2){const d=run.deckId||'grund',st=run.stage||1;if(stMax(sl,d)<=st&&st<STMAXN)L.push({r:Math.min(.95,z/3),t:tx('lauf.stufe_mit_dem_zoo_3_schaffen',{w:st+1,name:DECKS[d].name,z:z})});
    const open=Object.keys(CHAL).filter(c=>!z2Of(sl).ch[c]);if(open.length){const C=CHAL[open[0]];L.push({r:.25,t:tx('lauf.herausforderungen_offen_z_b',{length:open.length,icon:C.icon,name:C.name,txt:C.txt})})}}
  o.near=L.sort((a,b)=>b.r-a.r).slice(0,4);return o}
const lookHtml=L=>(L.fail?`<div class="sumbox" style="text-align:left"><span class="k">${tx('lauf.woran_es_lag')}</span><span style="font-size:14px">${L.fail}</span></div>`:'')+(L.near.length?`<h3 class="sh">${tx('lauf.fast_geschafft')}</h3><div style="display:flex;flex-direction:column;gap:6px">${L.near.map(x=>`<div class="prow"><div class="pin"><small style="color:var(--text);font-size:13px">${x.t}</small><div class="dprog"><i style="width:${Math.max(4,Math.round(x.r*100))}%"></i></div></div></div>`).join('')}</div>`:'');
function wonAnim(){const e=$('wonTot');if(!e||reduced)return;const v=+e.dataset.v,t0=performance.now()+1700,dur=1500;e.textContent='0';
  const step=t=>{if(!e.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/dur));e.textContent=fmt(Math.round(v*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(step);else{e.textContent=fmt(v);e.classList.add('wpop')}};requestAnimationFrame(step)}
// 0.85a: Highscores – Vergleich bis zum letzten gemeinsamen Zoo (Weltreise hat 4–6 Zoos): erst wie weit (bis dahin), dann Punkte bis dahin, dann insgesamt
const csGoal=x=>x.goal||CAMP_GOAL,csUpTo=(x,n)=>Array.isArray(x.zp)&&x.zp.length?x.zp.slice(0,n).reduce((t,v)=>t+v,0):x.pts||0;
function csCmp(a,b){const n=Math.min(csGoal(a),csGoal(b)),za=Math.min(a.zoos,n),zb=Math.min(b.zoos,n);if(za!==zb)return zb-za;const pa=csUpTo(a,n),pb=csUpTo(b,n);if(pa!==pb)return pb-pa;return b.zoos-a.zoos||(b.pts||0)-(a.pts||0)}
// 0.88a: Endbild im Highscore-Eintrag (schlanke Kopie, nur bei den 20 jüngsten Einträgen)
const sumSlim=m=>{const o={};for(const k of['total','camp','zoos','goal','won','habs','cats','top','best','combo','lvl','earned','spent','map','season','deck','stage','wr','d5','stTest'])if(m[k]!=null)o[k]=m[k];if(m.look&&m.look.fail)o.look={fail:m.look.fail,near:[]};return JSON.parse(JSON.stringify(o))};
function csPrune(){const L=(META.cscores||[]).filter(x=>x.sum).sort((a,b)=>(b.date||0)-(a.date||0));for(const x of L.slice(20))delete x.sum}
const sumTags=m=>[m.deck&&DECKS[m.deck]?`${DECKS[m.deck].icon} ${DECKS[m.deck].name}`:'',m.stage?`${tx('lauf.stufe')} `+m.stage:'',m.wr?'🌍 Weltreise':'',m.d5?'🐢 5 Tage':'',m.lage?tx('lauf.lage_am_rand_2'):'',m.stTest?tx('lauf.stufen_test'):''].filter(Boolean).join(' · ');
// 0.99a: Rückblick des gerade beendeten Laufs, bis „💾 Lauf speichern“ (sonst verworfen); gespeichert in META.replays (höchstens RPMAX)
let RPTMP=null;const RPMAX=20;
function endRun(won){const sl=activeSlot(),run=sl.run,date=Date.now();if(run.tut){guideEnd(run.zoo>=runGoal(run));return}try{RPTMP=run.replay&&run.replay.length?{date,saved:0,h:{n:sl.name,st:run.z2?run.stage||1:null,dk:run.deckId||'grund',hb:(run.habs||[]).slice(),rt:(run.wrRoute||[]).map(x=>x&&(x.ort||x.name||x.k)||'').filter(Boolean),pts:run.total||0,zoos:run.zoo,won:won?1:0,wr:run.wr?1:0},z:run.replay}:null}catch(e){RPTMP=null}delete run.replay;try{META.lastRunTxt=runText(run);(META.runHist=META.runHist||[]).unshift(META.lastRunTxt);META.runHist=META.runHist.slice(0,10)}catch(e){}META.cscores=META.cscores||[];
  const CE={name:sl.name,slot:META.active,deck:run.deckId||undefined,zoos:run.zoo,pts:run.total||0,won:run.zoo>=runGoal(run),goal:run.wr?runGoal(run):undefined,wr:run.wr?1:undefined,zp:(run.zooPts||[]).map(Math.round),date,zl:run.zl?1:undefined,z2:run.z2?1:undefined,stage:run.z2?run.stage||1:undefined,test:run.test||(META.testVerst?1:undefined)};META.cscores.push(CE);META.cscores.sort(csCmp);META.cscores=META.cscores.slice(0,100);
  const newDecks=run.newDecks||[];
  const sum=summaryOf(run.stats||newStats(),{total:run.total||0,camp:true,zoos:run.zoo,goal:runGoal(run),won:run.zoo>=runGoal(run),newDecks,newNow:run.reward&&run.reward.deckAck?[]:(run.newNow||[]),z2news:run.z2?z2NewsHtml(run,1):'',look:runLook(sl,run),deck:run.deckId||'grund',stage:run.z2?run.stage||1:null,wr:run.wr?1:0,d5:run&&runDays(run)===5?1:0,lage:run&&run.lage?1:0,stTest:run.stTest?1:0});try{CE.sum=sumSlim(sum);csPrune()}catch(e){console.warn(e)} /* 0.88a: Endbild für die Highscores */const n=1+run.zoo;statRun(sl,run);sl.runs=(sl.runs||0)+1;try{flAdd('runs',1,1)}catch(e){}try{if(!run.seed)fsCheck('run')}catch(e){console.warn(e)}sum.fsNow=(run.fsAll||[]).slice();if(fbAsk(run)){run.fbAsked=1;sum.fb={d5:run&&runDays(run)===5?1:0,lage:run&&run.lage?1:0,wr:run.wr?1:0,goal:runGoal(run),v:VERSION,stage:run.z2?run.stage||1:null,deck:(DECKS[run.deckId]||{}).name||run.deckId,zoos:run.zoo||0,won:run.zoo>=runGoal(run),txt:META.lastRunTxt||''}}try{const fs=fsOf(sl),L=FSG.filter(g=>!fs['g!'+g.id]&&g.n>1&&(((run.fsPick||[]).includes(g.id))||g.un.some(u=>u.startsWith('d:')))).map(g=>({g,v:Math.min(g.n,(run.fsr||{})[g.id]||0)})).filter(x=>x.v>0).sort((a,b)=>b.v/b.g.n-a.v/a.g.n).slice(0,3);sum.fsNear=L.map(x=>`${unName(x.g.un[0])} ${fmt(x.v)}/${fmt(x.g.n)}`)}catch(e){sum.fsNear=[]}sl.run=null;sl.cperks=sl.cperks||{};applyPerks(sl.cperks);UNLOCK=new Set();state=null;modal=null;
  screen='summary';screenArg={sum,next:{screen:'scores',arg:{f:run.z2?'z2':'zl',hl:date,back:'title'}}};saveMeta();if(sum.won)Sfx.win();else Sfx.lose();renderAll()}
// Verstärker freischalten: Bedingungen am Ende eines geschafften Zoos; neu freigeschaltete kommen sofort einmal ins Deck
function verstUnlock(sl,run){run.vNow=[];run.newNow=[];fsMig(sl);return;sl.vu=sl.vu||{};if(run&&run.seed)return;const bs=state.buildings,n=t=>cnt(bs,b=>CARDS[b.key].cat==='gehege'&&CARDS[b.key].tags.includes(t)),z=state.zoo||0,pu=state.zl?zlPurity(bs,mkIndex(bs)).n:0;
  const idx=mkIndex(bs),G=b=>CARDS[b.key].cat==='gehege',fullShow=cnt(bs,b=>G(b)&&CARDS[b.key].tags.includes('show')&&cnt(nbrs(b,idx),n=>(isCat(n,'essen')||isCat(n,'attr'))&&trubelC(n))>=2),calm=cnt(bs,b=>G(b)&&CARDS[b.key].tags.includes('scheu')&&!(evalB(b,bs,idx).st));
  const ok={futterkueche:z>=1,besucherlotse:z>=3,winterquartier:(cuOf(sl).arB||0)>=100,scheinwerfer:pu>=7,buehne:fullShow>=5,ruhezone:calm>=6,tarnzelt:false,faehrte:false,artengala:false}; // 0.9901a: neue Promis nur über Fleiß (freischaltungen.json)
  // höchstens eine Freischaltung je geschafftem Zoo: alles weitere wartet in sl.ulq (wer am längsten wartet, kommt zuerst)
  const q=sl.ulq=sl.ulq||[];for(const k of Object.keys(ok))if((ok[k]||sl.vu[k]==='pending')&&sl.vu[k]!==1&&!q.includes('v:'+k)){q.push('v:'+k);sl.vu[k]='pending'}

  run.vNow=[];run.newNow=[];const g=q.shift();if(g){const[t,k]=g.split(':');if(t==='v'){sl.vu[k]=1;run.deck.push(k);run.vNow=[k]}else{cuOf(sl).open.push(k);run.newNow=[k];run.newDecks=(run.newDecks||[]).concat([k])}}}

// ===== 0.91: Freischalten über Ziele =====
// Neue Spielstände (sl.v91) starten klein: 33 Karten, Arktis und Gebirge, die legendären Spezialisten und die Themen-Decks werden über Ziele freigeschaltet.
// Alte Spielstände behalten alles, was schon offen war (Karten, Lebensräume, Spezialisten); Decks und Verstärker schalten auch dort über die neuen Ziele frei.
// Jedes Ziel wird am Ende jeder Jahreszeit, jedes Zoos und jedes Laufs geprüft und schaltet sofort frei (keine Grenze je Zoo).
const LOCK91=['kraken','krokodile','nilpferde','antilopen','bueffel','nashoerner','gorillas','koalas','tiger','dingos','kaengurus','addax','belugas','eisbaeren','rentiere','braunbaeren','rotepandas','schneeleoparden','aquarium','nachtfuehrung','seilbahn','biergarten','kuerbisfest','pizzeria','bistro','weihnachtsmarkt','vielfalt','bergwacht','polarstation','schmetterling','tropenhaus','stiftung','zucht'];
const LEGEND91=['zwilling','polier','spekulant','direktor','z_rekord','glueckspilz','doppel','regie']; // 0.90a: Ensemble-Regisseur nach dem 1. Ensemble
const isNew91=sl=>!!(sl&&sl.v91);
const fsOf=sl=>{sl.fs=sl.fs||{};sl.fsb=sl.fsb||{};return sl.fs};
const fsSl=()=>{try{const sl=activeSlot();if(!sl||(sl.run&&(sl.run.seed||sl.run.tut)))return null;return sl}catch(e){return null}};
const fsLocked=(k,sl)=>{if(sl===undefined)sl=fsSl();if(!isNew91(sl))return false;const b=baseK(String(k).split('^')[0]);return LOCK91.includes(b)&&!fsOf(sl)['c:'+b]};
const habOpen=(sl,h)=>!NEWHABS.includes(h)||!isNew91(sl)||!!fsOf(sl)['h:'+h];
const specLocked=id=>{const sl=fsSl();return isNew91(sl)&&LEGEND91.includes(id)&&!fsOf(sl)['s:'+id]&&!kampRw('s:'+id)};
// Zähl-Helfer für den aktuellen Zoo
const fsG=f=>cnt(state.buildings,b=>{const c=CARDS[b.key];return c.cat==='gehege'&&!c.ms&&f(c)}),fsK=f=>new Set(state.buildings.filter(b=>{const c=CARDS[b.key];return!c.ms&&f(c)}).map(b=>spK(baseK(b.key)))).size,fsB=f=>cnt(state.buildings,b=>{const c=CARDS[b.key];return!c.ms&&f(c)});
const fsMile=t=>!!(state.miles||{})[t];
const fsCalm=f=>{const bs=state.buildings,idx=mkIndex(bs);return cnt(bs,b=>{const c=CARDS[b.key];return c.cat==='gehege'&&c.tags.includes('scheu')&&(!f||f(b,idx))&&!(evalB(b,bs,idx).st)})};
const fsShowFull=()=>{const bs=state.buildings,idx=mkIndex(bs);return cnt(bs,b=>{const c=CARDS[b.key];return c.cat==='gehege'&&c.tags.includes('show')&&cnt(nbrs(b,idx),n=>(isCat(n,'essen')||isCat(n,'attr'))&&trubelC(n))>=2})};
const fsAdjSav=()=>{const bs=state.buildings,idx=mkIndex(bs);return state.buildings.some(b=>CARDS[b.key].cat==='essen'&&nbrs(b,idx).some(n=>isCat(n,'gehege')&&isHab(n,'savanne')))};
const fsSavGroup=()=>{const g=state.buildings.filter(b=>CARDS[b.key].cat==='gehege'&&CARDS[b.key].hab==='savanne'),idx=mkIndex(g),seen=new Set();let best=0;for(const b of g){if(seen.has(b))continue;let n=0;const st=[b];seen.add(b);while(st.length){const x=st.pop();n++;for(const y of nbrs(x,idx))if(!seen.has(y)){seen.add(y);st.push(y)}}best=Math.max(best,n)}return best};
const fsPair=()=>{const bs=state.buildings,idx=mkIndex(bs);return bs.some(b=>CARDS[b.key].cat==='gehege'&&!CARDS[b.key].ms&&nbrs(b,idx).some(n=>sameArt(n.key,b.key)&&!CARDS[b.key].jt&&Math.max(b.lvl||1,n.lvl||1)>=2))};
const fsSame=()=>{const n={};for(const b of state.buildings){const c=CARDS[b.key];if(c.cat==='gehege'&&!c.ms){const k=baseK(b.key);n[k]=(n[k]||0)+1}}return Math.max(0,...Object.values(n))};
const fsAttrWater=()=>{const bs=state.buildings,idx=mkIndex(bs);return cnt(bs,b=>CARDS[b.key].cat==='attr'&&nbrs(b,idx).some(n=>isCat(n,'gehege')&&isHab(n,'wasser')))};
const fsNat=()=>cnt(state.buildings,b=>{const c=CARDS[b.key];return c.cat==='gehege'&&c.hab&&natCells(b.cells,c.hab)>0});
// Ziele: ev = wann geprüft wird (season = Ende jeder Jahreszeit, zoo = Zoo geschafft, run = Lauf beendet, day = Tagesende); n/v = Zahl für den Fortschrittsbalken
const FSG=[
 {id:'d:steppe',ev:'run',v:x=>x.sl.runs||0},
 {id:'s:direktor',ev:'run',v:x=>x.sl.runs||0},
 {id:'v:futterkueche',ev:'run',v:x=>x.sl.runs||0},
 {id:'d:kueste',grp:'wasser',v:()=>fsG(c=>c.hab==='wasser')},
 {id:'d:dschungel',v:()=>fsK(c=>c.cat==='gehege'&&c.hab==='wald')},
 {id:'d:oase',grp:'geld',v:()=>Math.max(0,state.money)},
 {id:'d:freizeit',v:()=>+fsMile('attr')},
 {id:'d:geniesser',v:()=>Math.max(0,state.money)},
 {id:'d:forscher',v:x=>(x.run.miles||0)+Object.keys(state.miles||{}).length},
 {id:'g:polar',grp:'zoo',un:['h:arktis','d:polar'],ev:'zoo',v:x=>x.z+1},
 {id:'g:alpen',grp:'zoo',un:['h:gebirge','d:alpen'],ev:'zoo',v:x=>x.z+1},
 {id:'v:besucherlotse',grp:'tag',v:()=>(state.stats.best&&state.stats.best.pts)||0},
 {id:'v:winterquartier',ev:'winter',v:x=>+((x.left||0)>=DAYS-3)},
 {id:'v:scheinwerfer',grp:'rein',v:()=>state.zl?zlPurity(state.buildings,mkIndex(state.buildings)).n:0},
 {id:'v:buehne',grp:'show',v:fsShowFull},
 {id:'v:ruhezone',grp:'calm',v:()=>fsCalm()},
 {id:'v:tarnzelt',v:()=>fsG(c=>c.tags.includes('beute'))},{id:'v:faehrte',v:()=>fsG(c=>c.tags.includes('raubtier'))},{id:'v:artengala',v:()=>fsG(c=>c.tags.includes('bedroht'))}, // 0.9901a: Fleiß-Ziele über freischaltungen.json
 {id:'s:zwilling',v:fsSame},
 {id:'s:polier',ev:'day',v:()=>state.builtToday||0},
 {id:'s:spekulant',grp:'geld',ev:'zoo',v:()=>Math.max(0,state.money)},
 {id:'s:glueckspilz',v:x=>x.run.luckHits||0},
 {id:'s:doppel',v:()=>(state.spec||[]).length},
 {id:'s:z_rekord',ev:'won',v:x=>x.left||0},
 {id:'c:kraken',grp:'wasser',v:()=>fsG(c=>c.hab==='wasser')},
 {id:'c:krokodile',grp:'raub',ev:'zoo',v:()=>fsG(c=>c.tags.includes('raubtier'))},
 {id:'c:nilpferde',v:()=>+fsMile('wasser')},
 {id:'c:antilopen',v:()=>fsG(c=>c.hab==='savanne')},
 {id:'c:bueffel',v:fsSavGroup},
 {id:'c:nashoerner',grp:'rein',v:()=>state.zl?zlPurity(state.buildings,mkIndex(state.buildings)).n:0},
 {id:'c:gorillas',v:()=>+fsMile('wald')},
 {id:'c:koalas',grp:'calm',v:()=>fsCalm()},
 {id:'c:tiger',grp:'raub',ev:'zoo',v:()=>fsG(c=>c.tags.includes('raubtier'))},
 {id:'c:dingos',v:()=>fsG(c=>c.hab==='wueste')},
 {id:'c:kaengurus',v:()=>+fsMile('wueste')},
 {id:'c:addax',v:()=>fsG(c=>c.tags.includes('bedroht'))},
 {id:'c:belugas',ev:'zoo',v:x=>(x.run.stage||1)>=2?1:0},
 {id:'c:eisbaeren',v:()=>+fsMile('arktis')},
 {id:'c:rentiere',grp:'arktis',v:()=>fsG(c=>c.hab==='arktis')},
 {id:'c:braunbaeren',v:()=>+fsMile('gebirge')},
 {id:'c:rotepandas',ev:'run',v:x=>x.sl.runs||0},
 {id:'c:schneeleoparden',v:()=>+fsMile('gebirge')},
 {id:'c:aquarium',v:fsAttrWater},
 {id:'c:nachtfuehrung',grp:'tag',v:()=>(state.stats.best&&state.stats.best.pts)||0},
 {id:'c:seilbahn',grp:'gebirge',v:()=>fsG(c=>c.hab==='gebirge')},
 {id:'c:biergarten',v:()=>+fsMile('essen')},
 {id:'c:kuerbisfest',ev:'herbst',v:()=>fsB(c=>c.cat==='essen')},
 {id:'c:pizzeria',grp:'gastroK',v:()=>fsK(c=>c.cat==='essen')},
 {id:'c:bistro',v:()=>fsAdjSav()?fsG(c=>c.hab==='savanne'):Math.min(3,fsG(c=>c.hab==='savanne'))},
 {id:'c:weihnachtsmarkt',ev:'winter',v:()=>+!!(state.zl&&state.zl.insp==='markt')},
 {id:'c:vielfalt',v:()=>fsK(c=>c.cat==='gehege')},
 {id:'c:bergwacht',grp:'gebirge',v:()=>fsG(c=>c.hab==='gebirge')},
 {id:'c:polarstation',grp:'arktis',v:()=>fsG(c=>c.hab==='arktis')},
 {id:'c:schmetterling',v:fsNat},
 {id:'c:tropenhaus',grp:'zoo',ev:'zoo',v:x=>x.z+1},
 {id:'c:stiftung',grp:'geld',ev:'zoo',v:()=>Math.max(0,state.money)},
 {id:'c:zucht',v:()=>+fsPair()},
 {id:'s:regie',ev:'any',v:x=>Object.keys(x.sl.ens||{}).length}];
FSG.forEach(g=>{g.un=g.un||[g.id]});
// 0.79a: Texte/Zahlen aus daten/freischaltungen.json; Fleiß-Ziele (über alle Läufe) ersetzen das Kunststück und werden bei jeder Zähler-Änderung geprüft (ev 'any')
const FREI_DATEN=/*@@DATEN:freischaltungen@@*/null,FLZ=FREI_DATEN.zaehler,FLG=Object.fromEntries(FREI_DATEN.fleiss.map(e=>[e.id,e]));
FSG.forEach(g=>{const F=FLG[g.id],K=FREI_DATEN.kunststueck[g.id];if(F){g.fl=F.z;g.n=F.n;g.ev='any';g.how=tx('lauf.ueber_alle_laeufe',{fmt:fmt(F.n),name:FLZ[F.z].name});g.v=x=>flOf(x.sl)[F.z]||0;delete g.grp}else if(K){g.how=K.how;g.n=K.n}});
// 0.93: je Lauf 3 Freischalt-Ziele (vor dem Lauf gezeigt); gleiche Bedingung in mehreren Stufen: erst die leichteste
const fsDone=(sl,g)=>{const fs=fsOf(sl);return!!fs['g!'+g.id]||g.un.every(u=>unOpen(sl,u))};
const FSHAB={'d:kueste':['wasser'],'d:dschungel':['wald'],'c:kraken':['wasser'],'c:nilpferde':['wasser'],'c:antilopen':['savanne'],'c:bueffel':['savanne'],'c:gorillas':['wald'],'c:dingos':['wueste'],'c:kaengurus':['wueste'],'c:eisbaeren':['arktis'],'c:rentiere':['arktis'],'c:polarstation':['arktis'],'c:braunbaeren':['wald','gebirge'],'c:schneeleoparden':['gebirge'],'c:seilbahn':['gebirge'],'c:bergwacht':['gebirge'],'c:aquarium':['wasser'],'c:bistro':['savanne']};
const fsEligible=(sl,habs)=>FSG.filter(g=>g.ev!=='run'&&(!habs||!FSHAB[g.id]||FSHAB[g.id].every(h=>habs.includes(h)))&&!fsDone(sl,g)&&(!g.grp||FSG.filter(h=>h.grp===g.grp&&h.n<g.n).every(h=>fsDone(sl,h))));
function fsPickRun(sl,run,intro){return; // 0.79a: keine 3 Ziele je Lauf mehr, alles zählt
  if(!sl||!run||run.fsPick||run.tut||!isNew91(sl))return;const L=shuffle(fsEligible(sl,run.habs||(typeof state!=='undefined'&&state&&state.habs)||null));run.fsPick=L.slice(0,3).map(g=>g.id);run.fsIntro=intro&&run.fsPick.length?1:0}
function fsRunHtml(run,sl,title){return fsNextHtml(sl,title?tx('lauf.als_naechstes'):'')} // 0.79a: statt 3 gezogener Ziele die 3 nächsten Fleiß-Ziele
function fsRunHtml0(run,sl,title){if(!run||!run.fsPick||!run.fsPick.length)return'';const fs=fsOf(sl);return`<div class="fsrun">${title?`<h3 class="sh">${title}</h3>`:''}${run.fsPick.map(id=>{const g=FSG.find(x=>x.id===id);if(!g)return'';const done=!!fs['g!'+g.id],v=Math.min(g.n,(run.fsr||{})[g.id]||0);
  return`<div class="fsr ${done?'ok':''}"><div class="fsu">${g.un.map(u=>`<b>${unName(u)}</b> <small>${unKind(u)}</small>`).join('<br>')}</div><div class="fsh">${done?'✓ Freigeschaltet!':g.how}</div>${done?'':g.n>1?`<div class="dprog"><i style="width:${Math.round(v/g.n*100)}%"></i></div>${tx('lauf.von_in_diesem_lauf',{fmt:fmt(Math.floor(v)),fmt2:fmt(g.n)})}`:''}</div>`}).join('')}</div>`}
const fsGoal=u=>FSG.find(g=>g.un.includes(u));
const fsHowTxt=u=>{const g=fsGoal(u);return g?g.how:tx('lauf.von_anfang_an')};
const unName=u=>{const[t,k]=u.split(':');return t==='d'?DECKS[k].icon+' '+DECKS[k].name:t==='h'?HAB[k].icon+' '+HAB[k].label:t==='s'?SPEC[k].icon+' '+SPEC[k].name:CARDS[k]?CARDS[k].icon+' '+CARDS[k].name:k};
const komboTxt=k=>{const c=CARDS[k],l=(c&&c.fx||[]).find(x=>String(x).startsWith('🔗'));return l?String(l).replace('|',' '):''};
// 0.80a: Gesperrtes bleibt geheim (außer Lebensräume)
const unNameL=(u,sl)=>!sl||unOpen(sl,u)||u[0]==='h'?unName(u):'❔ ???';
const unKind=u=>({d:tx('lauf.profil'),h:tx('lauf.lebensraum'),s:tx('lauf.spezialist_legendaer'),v:tx('lauf.verstaerker_2'),c:tx('lauf.karte')})[u[0]];
function unOpen(sl,u){const[t,k]=u.split(':');if(t==='d')return deckOpen(sl,k);if(t==='v')return(sl.vu||{})[k]===1;if(!isNew91(sl))return true;return!!fsOf(sl)[u]}
function fsMig(sl){if(!sl||sl.fsMig91)return;sl.fsMig91=1;sl.vu=sl.vu||{};for(const k in sl.vu)if(sl.vu[k]==='pending')sl.vu[k]=1;for(const g of sl.ulq||[]){const[t,k]=g.split(':');if(t==='v')sl.vu[k]=1;else if(t==='d'&&DECKS[k])cuOf(sl).open.push(k)}sl.ulq=[];fsOf(sl)}
// Fortschrittsbalken (bester Stand) für ein freischaltbares Ding
function fsBar(u,sl){const g=fsGoal(u);if(!g||!sl)return'';const p=fsProg(g,sl);return g.fl||g.n>1?`<div class="dprog"><i style="width:${Math.round(p.v/p.n*100)}%"></i></div><small class="fsbn">${g.fl?fmt(Math.floor(p.v))+' von '+fmt(p.n):`${tx('lauf.bestwert')} `+fmt(Math.floor(p.v))+' von '+fmt(p.n)}</small>`:''}
// ===== 0.79a: Fleiß-Zähler je Spielstand (sl.fl), über alle Läufe; nicht im Tutorial, Testlauf „4 Tage“ oder Seed-Lauf =====
// Startwerte einmalig aus der Statistik (statOf(sl).built je Karte, Läufe, Zoos, Spezialisten) und cuOf(sl) (wB, eB, arB, sN)
function flOf(sl){if(!sl)return{};if(!sl.fl){const fl=sl.fl={},S=statOf(sl),cu=sl.cu||{},B=S.built||{},sum=f=>Object.keys(B).reduce((t,k)=>t+(CARDS[k]&&f(CARDS[k])?B[k]:0),0),G=c=>c.cat==='gehege'&&!c.ms;
  const H={wasserGeh:'wasser',savGeh:'savanne',waldGeh:'wald',wuesteGeh:'wueste',gebirgeGeh:'gebirge',arktisGeh:'arktis'};for(const z in H)fl[z]=sum(c=>G(c)&&c.hab===H[z]);
  fl.wasserGeh=Math.max(fl.wasserGeh,cu.wB||0);fl.arktisGeh=Math.max(fl.arktisGeh,cu.arB||0);
  fl.raubtier=sum(c=>G(c)&&c.tags.includes('raubtier'));fl.showGeh=sum(c=>G(c)&&c.tags.includes('show'));fl.scheuGeh=sum(c=>G(c)&&c.tags.includes('scheu'));fl.beuteGeh=sum(c=>G(c)&&c.tags.includes('beute'));fl.bedrohtGeh=sum(c=>G(c)&&c.tags.includes('bedroht'));
  fl.attrB=sum(c=>c.cat==='attr');fl.essenB=Math.max(sum(c=>c.cat==='essen'),cu.eB||0);fl.schutzN=Math.round(cu.sN||0);
  fl.runs=Math.max(S.runs||0,sl.runs||0);fl.zoos=S.zoos||0;fl.specs=Object.values(S.spec||{}).reduce((t,n)=>t+(+n||0),0)}return sl.fl}
const flSl=()=>{try{const sl=activeSlot(),r=sl&&sl.run;return sl&&r&&!r.tut&&!r.seed?sl:null}catch(e){return null}}; // 0.81a: Testlauf „4 Tage“ zählt mit
function flAdd(z,n=1,noCheck){const sl=flSl();if(!sl||!n||!FLZ[z])return;const fl=flOf(sl);fl[z]=Math.max(0,(fl[z]||0)+n);if(!noCheck&&n>0)try{fsCheck('fl')}catch(e){}}
// gebautes Gebäude zählen (+1) bzw. beim Rückgängig wieder abziehen (−1)
function flBuilt(b,d){const c=CARDS[b.key];if(!c||!flSl())return;const G=c.cat==='gehege'&&!c.ms&&!c.jt,H={wasser:'wasserGeh',savanne:'savGeh',wald:'waldGeh',wueste:'wuesteGeh',gebirge:'gebirgeGeh',arktis:'arktisGeh'};
  if(G&&H[c.hab])flAdd(H[c.hab],d,1);if(G&&c.tags.includes('raubtier'))flAdd('raubtier',d,1);if(G&&c.tags.includes('show'))flAdd('showGeh',d,1);if(G&&c.tags.includes('scheu'))flAdd('scheuGeh',d,1);if(G&&c.tags.includes('beute'))flAdd('beuteGeh',d,1);if(G&&c.tags.includes('bedroht'))flAdd('bedrohtGeh',d,1);
  if(c.cat==='attr')flAdd('attrB',d,1);if(c.cat==='essen')flAdd('essenB',d,1);if(b.fels)flAdd('felsGeb',d,1);if(d>0)try{fsCheck('fl')}catch(e){}}
// Tagesauswertung: B/N/Taler, die Gebäude selbst liefern (r.steps)
function flDay(r){if(!flSl()||!r)return;const byId=Object.fromEntries(state.buildings.map(b=>[b.id,b]));let dB=0,sN=0,gB=0,gT=0;
  for(const st of r.steps||[]){const b=byId[st.id];if(!b)continue;const c=CARDS[b.key];if(c.cat==='gehege'&&c.hab==='wald')dB+=Math.max(0,st.a);if(c.cat==='schutz')sN+=Math.max(0,st.s);if(c.cat==='essen')gB+=Math.max(0,st.a)}
  try{const ix=mkIndex(state.buildings);for(const b of state.buildings){const c=K(b);if(c&&c.cat==='essen'&&c.tal)gT+=Math.max(0,c.tal(nbrs(b,ix),state.buildings,b)||0)}}catch(e){}
  flAdd('dschB',Math.round(dB),1);flAdd('schutzN',Math.round(sN),1);flAdd('gastroB',Math.round(gB),1);flAdd('gastroT',Math.round(gT),1);try{fsCheck('fl')}catch(e){}}
const flRare=k=>{const c=CARDS[k];if(c&&['selten',tx('lauf.sehr_selten')].includes(c.rar))flAdd('rare')};
// Anzeige: Fortschritt eines Fleiß- oder Kunststück-Ziels
function fsProg(g,sl){if(!g||!sl)return{v:0,n:1,txt:''};fsOf(sl);if(g.fl){const v=Math.min(g.n,flOf(sl)[g.fl]||0);return{v,n:g.n,txt:tx('lauf.ueber_alle_laeufe_2',{fmt:fmt(Math.floor(v)),fmt2:fmt(g.n),name:FLZ[g.fl].name})}}
  const b=Math.min(g.n,sl.fsb[g.id]||0);return{v:b,n:g.n,txt:`${g.how}${g.n>1?' · Bestwert '+fmt(Math.floor(b)):''}`}}
// die 3 Fleiß-Ziele, die am nächsten dran sind
const fsNext=(sl,k=3)=>!sl?[]:FSG.filter(g=>g.fl&&!fsDone(sl,g)).map(g=>({g,r:(flOf(sl)[g.fl]||0)/g.n})).sort((a,b)=>b.r-a.r).slice(0,k).map(x=>x.g);
function fsNextHtml(sl,title){const L=fsNext(sl);if(!L.length)return'';return`<div class="fsrun">${title?`<h3 class="sh">${title}</h3>`:''}${L.map(g=>{const p=fsProg(g,sl);return`<div class="fsr"><div class="fsu">${g.un.map(u=>`<b>${unNameL(u,sl)}</b> <small>${unKind(u)}</small>`).join('<br>')}</div><div class="fsh">${p.txt}</div><div class="dprog"><i style="width:${Math.round(p.v/p.n*100)}%"></i></div></div>`}).join('')}</div>`}
// Prüfen: ev = 'season' | 'won' | 'winter' | 'herbst' | 'zoo' | 'run' | 'day'
function fsCheck(ev,o={}){const sl=fsSl();if(!sl||(ev!=='run'&&(!state||state.mode!=='camp')))return[];const run=sl.run;if(!run)return[];fsMig(sl);const fs=fsOf(sl),x={sl,run,z:state?state.zoo||0:run.zoo||0,left:o.left||0},got=[];
  const when=g=>{const e=g.ev||'season';if(e==='any')return true;if(ev==='fl')return false;if(e==='run')return ev==='run';if(e==='day')return ev==='day'||ev==='season';if(e==='zoo')return ev==='zoo';if(e==='won')return ev==='won';if(e==='winter')return ev==='won'&&state.season===3;if(e==='herbst')return(ev==='won'||ev==='season')&&state.season===2;return ev==='season'||ev==='won'};
  fsPickRun(sl,run,false);for(const g of FSG){if(fs['g!'+g.id]||g.un.every(u=>unOpen(sl,u)))continue;if(!when(g))continue;let v=0;try{v=g.v(x)||0}catch(e){v=0}sl.fsb[g.id]=Math.max(sl.fsb[g.id]||0,v);run.fsr=run.fsr||{};run.fsr[g.id]=Math.max(run.fsr[g.id]||0,v);if(v<g.n)continue;fs['g!'+g.id]=1;
    for(const u of g.un){if(unOpen(sl,u))continue;const[t,k]=u.split(':');fs[u]=1;if(t==='d'){const cu=cuOf(sl);if(!cu.open.includes(k))cu.open.push(k)}else if(t==='v'){sl.vu=sl.vu||{};sl.vu[k]=1;if(ev!=='run'){state.discard.push(k);run.deck.push(k)}}else if(t==='c'&&ev!=='run'&&habOkRun(run,k)){state.discard.push(k);run.deck.push(k)}got.push(u)}}
  if(got.length){if(state){if(ev==='fl')state.fsRev=(state.fsRev||[]).concat(got);else state.fsNew=(state.fsNew||[]).concat(got)}run.fsAll=(run.fsAll||[]).concat(got);try{Sfx.sparkle()}catch(e){}}return got}
const habOkRun=(run,k)=>{const c=CARDS[k],h=c.hab||c.rq;return!h||(run.habs||DEFHABS).includes(h)};
const fsCardHtml=u=>{const[t,k]=u.split(':');try{if((t==='c'||t==='v')&&CARDS[k])return`<div class="bpcard">${offerCard(k,0).replace(/ data-pick="0"/,' tabindex="-1"')}</div>`;if(t==='s'&&SPEC[k])return specCard(k,'')}catch(e){}return''};
const fsNewHtml=L=>`<div class="deckwin"><div class="dwi">✨</div><h2>${tx('lauf.neu_entdeckt')}</h2><div class="fslist">${L.map(u=>`<div class="fsrow">${tx('lauf.neu_entdeckt_2',{unName:unName(u),fsCardHtml:fsCardHtml(u),unKind:unKind(u),fsHowTxt:fsHowTxt(u),w:u[0]==='c'||u[0]==='v'?` ${tx('lauf.kommt_gleich_einmal_in_dein')}`:'',w2:u[0]==='c'&&komboTxt(u.slice(2))?`<small style="color:var(--gold)">${komboTxt(u.slice(2))}</small>`:''})}</div>`).join('')}</div>`;
// 0.80a: Enthüllung sofort im Spiel (Fleiß-Freischaltung beim Bauen/Tagesende)
const fsRevHtml=u=>`<div class="wpi">✨</div><h3>${tx('lauf.neu_entdeckt_3',{unName:unName(u)})}</h3>${fsCardHtml(u)}<p class="wpr">${unKind(u)} · ✓ ${fsHowTxt(u)}${u[0]==='c'||u[0]==='v'?` ${tx('lauf.kommt_gleich_einmal_in_dein')}`:''}</p><button class="btn main" data-bpok>${tx('lauf.weiter')}</button>`;


// ===== 0.92: Zufall und Glück, Tagesereignisse, Zoo-Momente, Formen, Freundschaften, Landschaft =====
// Glückswürfe passieren am Tagesende (rollLuck in startScoring/botScore) und gelten für diesen Tag (state.luckNow, gelöscht in startDay).
// Tagesereignisse (Besucherliebling, Lotto, Tagesfeld, Vermesser-Linie, Morgen-Momente) werden in startDay gewürfelt und sind schon in der Vorschau sichtbar.
const luckOn=()=>{try{const r=runOf();return!!(state&&state.zl&&state.mode==='camp'&&!tut0Aus(r,'glueck'))}catch(e){return false}};
const LK=()=>typeof state!=='undefined'&&state&&state.luckNow||null;
const chance=p=>Math.min(1,p*(hasSpec('glueckspilz')?2:1)*(state&&state.luckBoost===state.day+'/'+state.season?2:1));
const chTxt=p=>{const c=chance(p);return c>=1?'immer':c>=.5&&Math.abs(1/c-Math.round(1/c))>.05?Math.round(c*100)+' %':'1/'+Math.round(1/c)};
function rollLuck(){if(!luckOn()){state.luckNow=null;return null}const L={lucky:[],encore:[],spec:{},lotto:0,zirkus:0,d:state.day,s:state.season};
  for(const b of state.buildings){if(b.pr==='glueck'&&Math.random()<chance(.25))L.lucky.push(b.id);if(b.pr==='zugabe'&&Math.random()<chance(1/3))L.encore.push(b.id);
    if(b.key==='lotterie')L.lotto+=1+Math.floor(Math.random()*GELD.lotto_max);if(b.key==='zirkus'&&!L.zirkus&&Math.random()<chance(.2))L.zirkus=1}
  if(hasSpec('gluecksspielerin')&&Math.random()<chance(1/3))L.spec.gl=1;if(hasSpec('wettbuero')&&Math.random()<chance(.5))L.spec.wb=1;
  state.luckNow=L;const n=L.lucky.length+L.encore.length+(L.spec.gl?1:0)+(L.spec.wb?1:0)+L.zirkus;if(n){const r=runOf();if(r)r.luckHits=(r.luckHits||0)+n}return L}
const luckLab=b=>{const L=LK();if(state&&state.foto===b.id)return'📸 FOTO! ×3';if(state&&state.fav===b.id)return'❤️ LIEBLING ×2';if(state&&state.vline&&hasSpec('vermesser')&&b.cells.some(([q,r])=>state.vline.includes(hk(q,r))))return'📏 ×2!';if(!L)return'';return L.lucky.includes(b.id)?tx('lauf.glueck_3'):L.encore.includes(b.id)?'🔂 ZUGABE!':L.zirkus&&has(b,'show')&&isCat(b,'gehege')?'🎪 ZIRKUS!':''};
// Geheime Freundschaften: Paare, die nebeneinander beide ×1,25 zählen
const FRIENDS=[['zebras','giraffen'],['flamingos','nilpferde'],['affen','papageien'],['kamele','fennek'],['pinguine','schneegaense'],['steinboecke','murmeltiere'],['elefanten','warzenschweine'],['pandas','rotepandas'],['eulen','faultiere'],['schildkroeten','korallenriff'],['moschusochsen','schneehasen'],['yaks','mufflons'],['reptilien','skorpione'],['seeloewen','pinguine']];
const friendOf=(k1,k2)=>{k1=String(k1).split(/[#^]/)[0];k2=String(k2).split(/[#^]/)[0];return FRIENDS.findIndex(([x,y])=>(x===k1&&y===k2)||(x===k2&&y===k1))};
// alle Zusatz-Wirkungen von 0.92 für ein Gebäude: [Label, Faktor B, Faktor N] oder {a,s}
// 0.94: starke Lebensraum-Regeln (gelten immer im Zoolatro-Lauf, nicht im Tutorial)
// 0.94 neue Spezialisten (floss, jaeger, wgast, wnat): Daten in daten/spezialisten.json, Wirkungen in SPEZ_WIRKUNG (Modul 01)
const grwN=k=>{try{const r=runOf();return(r&&r.grw&&r.grw[k])||0}catch(e){return 0}},GRWMAX=2,grwF=k=>+Math.min(GRWMAX,1+.02*grwN(k)).toFixed(2),grwV=k=>grwF(k);
function grwBuilt(key){const r=runOf(),c=CARDS[key];if(!r||!c)return;r.grw=r.grw||{};if(hasSpec('wgast')&&(c.cat==='essen'||c.cat==='attr')&&key!=='flossteil')r.grw.ga=(r.grw.ga||0)+1;if(hasSpec('wnat')&&c.cat==='schutz')r.grw.nat=(r.grw.nat||0)+1}
function jaegerDay(){if(!hasSpec('jaeger')||!state.zl)return;const idx=mkIndex(state.buildings);for(const b of shuffle(state.buildings.filter(x=>isCat(x,'gehege')&&has(x,'raubtier')))){const prey=nbrs(b,idx).filter(n=>isCat(n,'gehege')&&has(n,'beute')&&!CARDS[n.key].ms);if(!prey.length||Math.random()>=.25)continue;const p=pickRnd(prey),c=CARDS[p.key];
  state.buildings=state.buildings.filter(x=>x!==p);b.ate=(b.ate||0)+1;b.ea=(b.ea||0)+2*c.a;b.es=(b.es||0)+2*c.s;state.bannerQ=(state.bannerQ||[]).concat([[tx('lauf.der_jaeger_hat_zugeschlagen'),tx('lauf.hat_gefressen_dauerhaft_b_und',{icon:CARDS[b.key].icon,name:CARDS[b.key].name,icon2:c.icon,name2:c.name,w:2*c.a,w2:2*c.s}),'jaeger',tx('lauf.spezialist_jaeger_jeden_tag')]]);break}}
const HERD3=1.15,HERDMAX=1.75;
const HABRULE={wasser:tx('lauf.fluss_wasser_gehege_in_einer'),
  savanne:tx('lauf.herde_ab_3_zusammenhaengenden'),
  wald:tx('lauf.schutzgebiet_dschungel_gehege'),
  wueste:tx('lauf.einzelgaenger_wuesten_gehege'),
  arktis:tx('lauf.nordlage_arktis_gehege_in_der'),
  gebirge:tx('lauf.rand_und_felsen_gebirgs')};
const HABRN={wasser:tx('lauf.fluss'),savanne:tx('lauf.herde'),wald:tx('lauf.schutzgebiet'),wueste:tx('lauf.einzelgaenger'),arktis:tx('lauf.nordlage'),gebirge:tx('lauf.rand_und_felsen')};
const QUIET=k=>ruhigC({key:k});
function flossLen(bs){const F=bs.filter(b=>b.key==='flossteil');if(!F.length)return 0;const idx=mkIndex(F),seen=new Set();let best=0;for(const b of F){if(seen.has(b))continue;let n=0;const st=[b];seen.add(b);while(st.length){const x=st.pop();n++;for(const y of nbrs(x,idx))if(!seen.has(y)){seen.add(y);st.push(y)}}best=Math.max(best,n)}return best}
let NMID=null;const northMid=()=>{if(!NMID||NMID.b!==BOARD){const v=BOARD.map(([q,r])=>r).sort((a,b)=>a-b);NMID={b:BOARD,m:v.length?(v[(v.length-1)>>1]+v[v.length>>1])/2:0}}return NMID.m};
const isNorth=cells=>{const N=typeof state!=='undefined'&&state&&state.north;if(N&&N.m!=null)return cells.reduce((t,c)=>t+scrY(c,N.rot),0)/cells.length<N.m;const r=cells.reduce((t,c)=>t+c[1],0)/cells.length;return r<northMid()}; // 0.87a: Zone aus state.north (beim Zoo-Start festgelegt), alte Spielstände wie bisher
const habRulesOn=()=>!!(typeof state!=='undefined'&&state&&state.zl&&state.mode==='camp'&&(!TUTNOW||state.tutHerd||!!(KREG&&KREG.lebensraum))&&!kampAus('lebensraum')); /* 0.9914a: Kampagne Zoo 1 einfach + Lebensraum-Regeln */
function grpN(b,idx,h){const seen=new Set([b]),st=[b];while(st.length){const x=st.pop();for(const[q,r]of x.cells)for(const[dq,dr]of DIRS){const n=idx.get(hk(q+dq,r+dr));if(n&&!seen.has(n)&&isCat(n,'gehege')&&isHab(n,h)){seen.add(n);st.push(n)}}}return seen.size}
function grpList(b,idx,h){const seen=new Set([b]),st=[b];while(st.length){const x=st.pop();for(const[q,r]of x.cells)for(const[dq,dr]of DIRS){const n=idx.get(hk(q+dq,r+dr));if(n&&!seen.has(n)&&isCat(n,'gehege')&&isHab(n,h)){seen.add(n);st.push(n)}}}return[...seen]}
const wSides=(b,idx)=>{let sd=0;for(const[q,r]of b.cells)for(const[dq,dr]of DIRS){const n=idx.get(hk(q+dq,r+dr));if(n&&n!==b&&isCat(n,'gehege')&&isHab(n,'wasser'))sd++}return sd};
const gebN=b=>{const ks=new Set();let e=0;for(const[q,r]of b.cells){if(isEdge(q,r))e++;for(const[dq,dr]of DIRS){const k=hk(q+dq,r+dr);if(TERR.get(k)==='block')ks.add(k)}}return e+ks.size};
// 0.95: Verstoß eines einzelnen Geheges (bricht die ganze Gruppe)
function habViol(b,idx){const c=K(b);if(!c||c.cat!=='gehege')return false;const h=c.hab;if(TUTNOW&&h!=='savanne'&&!(KREG&&KREG.lebensraum))return false;
  if(h==='wasser')return wSides(b,idx)>3;if(h==='gebirge')return gebN(b)===0;if(h==='arktis')return!isNorth(b.cells);return false}
const HABBRK={wasser:tx('lauf.fluss_verklumpt'),gebirge:tx('lauf.gebirge_eins_ganz_innen'),arktis:tx('lauf.nordlage_gebrochen')};
function habRule(b,c,nb,idx){if(c.cat!=='gehege'||!c.hab)return null;if(TUTNOW&&c.hab!=='savanne'&&!(KREG&&KREG.lebensraum))return null;const h=c.hab,f2=x=>+Math.min(2,x).toFixed(2),fx=x=>String(x).replace('.',',');
  if(HABBRK[h]){const G=grpList(b,idx,h);if(G.some(x=>habViol(x,idx)))return[`${HABBRK[h]}: ${G.length>1?tx('lauf.ganze_gruppe')+G.length+') ':''}×0,5`,.5,.5];
    if(h==='wasser'){if(!wSides(b,idx))return null;const f=f2(1.5+.25*Math.floor(G.length/3));return[tx('lauf.fluss_kette_aus',{length:G.length,fx:fx(f)}),f,f]}
    if(h==='arktis')return['🧊 Nordlage ×2',2,2];
    if(h==='gebirge'){const n=gebN(b)*(baseK(b.key)==='andenkondor'?2:1)/* 0.9912a: Andenkondor zählt Rand/Felsen doppelt */,f=f2(1.5+.25*(n-1));return[tx('lauf.rand_felsen',{n:n,fx:fx(f)}),f,f]}}
  if(h==='wald')return nb.some(n=>isCat(n,'schutz'))?[tx('lauf.schutzgebiet_naturschutz'),2,2]:[tx('lauf.schutzgebiet_kein_naturschutz'),.5,.5];
  if(h==='savanne'){const g=grpN(b,idx,'savanne');if(g<2)return[tx('lauf.herde_allein_0_5'),.5,.5];if(g===2)return[tx('lauf.herde_aus_2_1'),1,1];const f=+Math.min(HERDMAX,HERD3+(CTX.dk==='steppe'?.15:.1)*(g-3)).toFixed(2);return[tx('lauf.herde_aus',{g:g,fx:fx(f)}),f,f]} // 0.86a: Herde erst ab 3 (×1,15), je weiteres +0,1 (Steppe +0,15), höchstens ×1,75
  if(h==='wueste')return nb.some(n=>isCat(n,'gehege')&&isHab(n,'wueste'))?[tx('lauf.einzelgaenger_wuesten_nachbar'),.5,.5]:(baseK(b.key)==='karakal'?[tx('lauf.einzelgaenger_karakal_allein'),2.5,2.5]:[tx('lauf.einzelgaenger_allein_2'),2,2]);
  return null}
// Vorschau: bricht ein neues Gehege/Gebäude eine Gruppe?
function habBreakTxt(all,nb0){if(!habRulesOn())return'';const ix=mkIndex(all),ix0=mkIndex(all.filter(x=>x!==nb0)),out=[];const cand=new Set();for(const x of all)if(x!==nb0&&isCat(x,'gehege')&&HABBRK[K(x).hab])cand.add(x);
  const done=new Set();for(const x of cand){if(done.has(x))continue;const h=K(x).hab,G=grpList(x,ix,h);G.forEach(y=>done.add(y));const now=G.some(y=>habViol(y,ix));if(!now||G.length<2)continue;const before=grpList(x,ix0,h).some(y=>y!==nb0&&habViol(y,ix0));if(!before){const bad=G.find(y=>habViol(y,ix)),bc=bad&&CARDS[bad.key],who=!bc?'':h==='wasser'?`${tx('lauf.hat_seiten_an_wasser_erlaubt',{icon:bc.icon,name:bc.name,wSides:wSides(bad,ix)})} `:h==='gebirge'?`${tx('lauf.steht_ganz_innen',{icon:bc.icon,name:bc.name})} `:h==='arktis'?`${tx('lauf.liegt_ausserhalb_der',{icon:bc.icon,name:bc.name})} `:'';out.push(tx('lauf.gehege_zaehlen_nur_0_5',{w:HABBRK[h],who:who,length:G.length,label:HAB[h].label}))}}
  return out.map(t=>`<p class="resbad">${t}</p>`).join('')}
function extra92(b,c,nb,bs,idx){const o=[];if(!state||!state.zl)return o;if(habRulesOn()){const hr=habRule(b,c,nb,idx);if(hr)o.push(hr)}
  if(b.ea||b.es)o.push({l:tx('lauf.jaeger_beute_gefressen_zaehlt',{w:b.ate||1,w2:b.ate||1,w3:(b.ate||1)>1?'en':''}),a:b.ea||0,s:b.es||0});const geh=c.cat==='gehege',L=LK(),cells=b.cells.map(([q,r])=>hk(q,r));
  if(geh&&!kampAus('freundschaften')){const f=new Set();for(const n of nb){if(!isCat(n,'gehege')||sameArt(n.key,b.key))continue;const i=friendOf(b.key,n.key);if(i>=0&&!f.has(i)){f.add(i);{const ff=CTX.dk==='dschungel'?1.5:1.25;o.push([tx('lauf.freundschaft_mit',{name:CARDS[n.key].name,w:ff>1.25?' (🧭 ×1,2)':''}),ff,ff])}}}
    const ns=(state.nests||[]).filter(k=>b.cells.some(([q,r])=>DIRS.some(([dq,dr])=>hk(q+dq,r+dr)===k))).length;if(ns)o.push({l:tx('lauf.storchennest_daneben'),a:0,s:2*ns})}
  if(state.fav===b.id)o.push([tx('lauf.besucherliebling_des_tages'),2,2]);else if(state.fav!=null&&nb.some(n=>n.id===state.fav))o.push([tx('lauf.neben_dem_besucherliebling'),1.25,1.25]);
  if(geh&&state.lottoH&&hasSpec('lotto')&&c.hab===state.lottoH)o.push([tx('lauf.lebensraum_lotto'),2,2]);
  if(state.tfeld&&hasSpec('tagesfeld')&&cells.includes(state.tfeld))o.push(['⭐ Tagesfeld',3,3]);
  if(state.vline&&hasSpec('vermesser')&&cells.some(k=>state.vline.includes(k)))o.push([tx('lauf.vermesser_linie'),2,2]);
  if(hasSpec('rand')){const P=panoSet(),e=cnt(b.cells,([q,r])=>P.has(hk(q,r)));if(e){const f=+(1+e/b.cells.length).toFixed(2);o.push([tx('lauf.panorama_lage_von_feldern',{e:e,length:b.cells.length}),f,f])}}
  if(state.foto===b.id)o.push(['📸 Fotograf',3,3]);
  if(geh)for(const k in EINM_TAG){const[fl,tg]=EINM_TAG[k];if(state.zl[fl]&&c.tags.includes(tg))o.push([EINMAL[k].icon+' '+EINMAL[k].name.split(' „')[0],1.5,1.5])} // 0.9902a: Zeitung, Radio, Doku, Fotoreportage
  if(b.pr==='wackel')o.push(['🫙 Wackelig',2,2]);
  if(L){if(L.lucky.includes(b.id))o.push([tx('lauf.glueck'),3,3]);if(L.encore.includes(b.id))o.push(['🔂 Zugabe',2,2]);if(L.zirkus&&geh&&c.tags.includes('show'))o.push([tx('lauf.zirkus_zelt'),2,2])}
  return o}
// Tagesereignisse am Morgen
function cellRuleOk(k){const R=state&&state.rule;if(!R)return true;const[q,r]=k.split(',').map(Number);if(R.id==='eingang'&&R.entry&&hk(...R.entry)===k)return false;if(R.id==='halb'&&state.season===0&&!halfOk(R,q,r))return false;if(R.id==='achse'&&(R.ax?R.ax.includes(k):r===R.row))return false;return true}
const freeCells=()=>{const idx=mkIndex(state.buildings),ns=new Set(state.nests||[]);return BOARD.map(([q,r])=>hk(q,r)).filter(k=>!idx.has(k)&&TERR.get(k)!=='block'&&!ns.has(k))};
const MOMENTS={
  foto:{ic:'📸',t:tx('lauf.ein_fotograf_kommt'),when:'m',ok:()=>state.buildings.some(b=>isCat(b,'gehege')&&has(b,'show')),go:()=>{const L=state.buildings.filter(b=>isCat(b,'gehege')&&has(b,'show')),b=L[Math.floor(Math.random()*L.length)];state.foto=b.id;return tx('lauf.zaehlt_heute_3',{icon:CARDS[b.key].icon,name:CARDS[b.key].name})}},
  geburtstag:{ic:'🎂',t:tx('lauf.kindergeburtstag_im_zoo'),when:'m',ok:()=>true,go:()=>{state.money+=wTal(15);state.stats.earned+=wTal(15);return`+${wTal(15)} Taler`}},
  storch:{ic:'🪺',t:tx('lauf.ein_storch_nistet'),when:'a',ok:()=>nestCells().length>0,go:()=>{const L=nestCells(),k=L[Math.floor(Math.random()*L.length)];state.nests=(state.nests||[]).concat([k]);return tx('lauf.gehege_neben_dem_nest')}},
  herde:{ic:'🦓',t:tx('lauf.die_herde_zieht_weiter'),when:'a',ok:()=>herdCells().length>0,go:()=>{const L=herdCells(),k=L[Math.floor(Math.random()*L.length)],[q,r]=k.split(',').map(Number);state.buildings.push({id:state.nextId++,key:'warzenschweine',cells:[[q,r]],lvl:1});return tx('lauf.ein_warzenschwein_gehege_ist')}}};
const MOMW={foto:.5,storch:0,geburtstag:1,herde:1}; // 0.80a: Storch wird nicht mehr ausgelost (Nester in alten Spielständen wirken weiter)
const nestCells=()=>{const idx=mkIndex(state.buildings);return freeCells().filter(k=>{const[q,r]=k.split(',').map(Number);return DIRS.some(([dq,dr])=>{const n=idx.get(hk(q+dq,r+dr));return n&&isCat(n,'gehege')&&isHab(n,'wasser')})})};
const herdCells=()=>{if(!habsNow().includes('savanne'))return[];const idx=mkIndex(state.buildings);return freeCells().filter(k=>{const t=TERR.get(k);if(t&&t!=='savanne')return false;const[q,r]=k.split(',').map(Number);return DIRS.some(([dq,dr])=>{const n=idx.get(hk(q+dq,r+dr));return n&&isCat(n,'gehege')&&isHab(n,'savanne')&&n.cells.length>=2})})};
function dayRoll(){try{jaegerDay()}catch(e){console.warn(e)}state.chaosB=null;if(winIs('chaos')){const L=state.buildings.filter(b=>!CARDS[b.key].ms);if(L.length){const b=L[Math.floor(Math.random()*L.length)];state.chaosB=b.id;state.bannerQ=(state.bannerQ||[]).concat([['🌨️ Schneechaos',tx('lauf.ist_heute_eingeschneit_und',{icon:CARDS[b.key].icon,name:CARDS[b.key].name}),'chaos',tx('lauf.winter_bedingung_schneechaos')]])}}state.fav=null;state.foto=null;state.lottoH=null;state.tfeld=null;state.vline=null;state.news=state.news||[];state.momEve=null;if(!luckOn())return;
  const G=state.buildings.filter(b=>isCat(b,'gehege'));if(G.length&&state.season>=1&&Math.random()<chance(.25)){state.fav=G[Math.floor(Math.random()*G.length)].id;const fb=G.find(b=>b.id===state.fav);state.bannerQ=(state.bannerQ||[]).concat([['❤️ Besucherliebling',tx('lauf.zaehlt_heute_2',{icon:CARDS[fb.key].icon,name:CARDS[fb.key].name}),'fav',tx('lauf.an_manchen_tagen_ab_dem')]])}
  if(hasSpec('lotto')){const H=habsNow();state.lottoH=Math.random()<chance(.25)?H[Math.floor(Math.random()*H.length)]:null} // 0.81a: nur an manchen Tagen (1 zu 4, Glückspilz 1 zu 2)
  const all=BOARD.map(([q,r])=>hk(q,r)).filter(k=>TERR.get(k)!=='block');if(hasSpec('tagesfeld'))state.tfeld=all[Math.floor(Math.random()*all.length)];
  if(hasSpec('vermesser')){const k0=all[Math.floor(Math.random()*all.length)],[q0,r0]=k0.split(',').map(Number),[dq,dr]=[[1,0],[0,1],[1,-1]][Math.floor(Math.random()*3)],seq=[];{let q=q0,r=r0;while(ONBOARD.has(hk(q-dq,r-dr))){q-=dq;r-=dr}while(ONBOARD.has(hk(q,r))){seq.push(hk(q,r));q+=dq;r+=dr}}const nL=Math.min(VLEN,seq.length),i0=Math.floor(Math.random()*(seq.length-nL+1));state.vline=seq.slice(i0,i0+nL)}
  // Zoo-Momente (0.93): 10 % je Tag, höchstens 1 je Jahreszeit; Fotograf und Storch halb so oft, höchstens 1× je Zoo; Fotograf erst ab Sommer
  const mk=state.zoo+'/'+state.season;state.momS=state.momS&&state.momS.k===mk?state.momS:{k:mk,ids:[]};if(!state.momZ||state.momZ.z!==state.zoo)state.momZ={z:state.zoo,ids:[]};
  if(state.momS.ids.length<1&&!(typeof gRun==='function'&&gRun()&&(state.zoo||0)<2&&(state.season===0||state.tut))&&!kampAus('ereignisse')&&Math.random()<chance(.1)){/* 0.9903a: keine Zoo-Momente in geführten Tutorial-Tagen (verdecken Jasper) */const av=Object.keys(MOMENTS).filter(id=>MOMW[id]!==0&&!state.momS.ids.includes(id)&&MOMENTS[id].ok()&&!(MOMW[id]<1&&state.momZ.ids.includes(id))&&!(id==='foto'&&(state.season<1||state.fav!=null)));/* 0.92a: kein Fotograf am Tag des Besucherlieblings */if(av.length){let tot=0;for(const id of av)tot+=MOMW[id]||1;let x=Math.random()*tot,id=av[av.length-1];for(const j of av){x-=MOMW[j]||1;if(x<0){id=j;break}}const M=MOMENTS[id];state.momS.ids.push(id);state.momZ.ids.push(id);if(M.when==='m'){const t=M.go();state.news.push(`${M.ic} ${M.t}`);state.bannerQ=(state.bannerQ||[]).concat([[M.ic+' '+M.t,t]])}else state.momEve=id}}}
// Abends (nach der Abrechnung, in endDay)
function eveMoment(){const id=state.momEve;state.momEve=null;if(!id||!MOMENTS[id]||!MOMENTS[id].ok())return;const M=MOMENTS[id],t=M.go();(state.news=state.news||[]).push(`${M.ic} ${M.t}`);state.bannerQ=(state.bannerQ||[]).concat([[M.ic+' '+M.t,t]]);state.terr=[...TERR]}
// Landschaft wächst (Ende jeder Jahreszeit): Dschungel +1 Feld, Wüste im Sommer +2, Quelle zwischen Wasser-Gehegen (35 %); Wackelige Gebäude zerbrechen mit 1 zu 6
function seasonTurn(){const out=[];if(!luckOn())return out;const idx=mkIndex(state.buildings),H=habsNow(),grow=(h,n)=>{let g=0;for(let i=0;i<n;i++){const C=freeCells().filter(k=>!TERR.get(k)&&!idx.has(k)&&(()=>{const[q,r]=k.split(',').map(Number);return DIRS.some(([dq,dr])=>TERR.get(hk(q+dq,r+dr))===h)})());if(!C.length)break;TERR.set(C[Math.floor(Math.random()*C.length)],h);g++}return g};
  const canGrow=h=>freeCells().some(k=>!TERR.get(k)&&!idx.has(k)&&(()=>{const[q,r]=k.split(',').map(Number);return DIRS.some(([dq,dr])=>TERR.get(hk(q+dq,r+dr))===h)})());
  const qC=()=>freeCells().filter(k=>!TERR.get(k)&&(()=>{const[q,r]=k.split(',').map(Number);return cnt(DIRS,([dq,dr])=>{const n=idx.get(hk(q+dq,r+dr));return!!n&&isCat(n,'gehege')&&isHab(n,'wasser')})>=2})());
  const cand=[];if(H.includes('wald')&&canGrow('wald'))cand.push('wald');if(H.includes('wueste')&&canGrow('wueste'))cand.push('wueste');if(H.includes('wasser')&&qC().length)cand.push('quelle');
  const pickL=cand.length&&Math.random()<chance(.4)?cand[Math.floor(Math.random()*cand.length)]:null;
  if(pickL==='wald'&&grow('wald',1))out.push(['🌳',tx('lauf.der_dschungel_waechst'),tx('lauf.ein_freies_feld_ist_jetzt')]);
  if(pickL==='wueste'&&grow('wueste',2))out.push(['🏜️',tx('lauf.die_wueste_breitet_sich_aus'),tx('lauf.zwei_freie_felder_sind_jetzt')]);
  if(pickL==='quelle'){const C=freeCells().filter(k=>!TERR.get(k)&&(()=>{const[q,r]=k.split(',').map(Number);return cnt(DIRS,([dq,dr])=>{const n=idx.get(hk(q+dq,r+dr));return!!n&&isCat(n,'gehege')&&isHab(n,'wasser')})>=2})());if(C.length){TERR.set(C[Math.floor(Math.random()*C.length)],'wasser');out.push(['💧',tx('lauf.eine_quelle_entspringt'),tx('lauf.zwischen_deinen_wasser')])}}
  const run=runOf();for(const b of state.buildings.slice()){if(b.pr!=='wackel'||Math.random()>=1/6)continue;state.buildings=state.buildings.filter(x=>x!==b);if(run){const i=run.deck.indexOf(prKey(b.key,'wackel'));if(i>=0)run.deck.splice(i,1)}out.push(['🫙',tx('lauf.ist_zerbrochen',{name:CARDS[b.key].name}),tx('lauf.wackelig_weg_aus_zoo_und_deck')])}
  state.terr=[...TERR];return out}
const runAus=id=>{try{const r=runOf();return!!(r&&(r.ausbau||[]).includes(id))}catch(e){return false}};
const mixFree=()=>!!state&&hasSpec('mischer')&&state.rdMix!==(state.zoo||0)+'/'+state.season+'/'+state.day;
function twitchTeam(id){const tb=document.querySelector(`#team [data-sp="${id}"]`);if(!tb||tb.classList.contains('hop'))return;tb.classList.remove('twitch');void tb.offsetWidth;tb.classList.add('twitch')}
function hopTeam(id,txt){const tb=document.querySelector(`#team [data-sp="${id}"]`);if(!tb)return;tb.classList.remove('hop');void tb.offsetWidth;tb.classList.add('hop');try{Sfx.sparkle()}catch(e){}if(txt){const f=document.createElement('span');f.className='tmf';f.textContent=txt;tb.appendChild(f);setTimeout(()=>f.remove(),1600)}}
function auswilder(id){const b=state.buildings.find(x=>x.id===id);if(!b||!isCat(b,'gehege')||!hasSpec('ausw')||state.phase!=='play')return;const key=(state.zoo||0)+'/'+state.season;if(state.auswS===key){Sfx.deny();return}
  state.buildings=state.buildings.filter(x=>x!==b);const run=runOf();if(run){let i=run.deck.indexOf(b.key);if(i<0)i=run.deck.findIndex(k=>sameArt(k,b.key));if(i>=0)run.deck.splice(i,1)}
  state.auswS=key;state.auswDay=state.day+'/'+state.season;state.undo=[];state.info=null;state.bannerQ=(state.bannerQ||[]).concat([['🌿 Ausgewildert!',tx('lauf.ist_in_die_freiheit_zurueck',{name:CARDS[b.key].name})]]);Sfx.win();render();flushBanners()}
function banner92(t,x){mbanner(`<b>${t}</b><span>${x}</span>`)}  /* 0.9918a: über die Banner-Reihe */
// 0.93: eine Warteschlange für alles, was aufploppt – immer nur eins, beim ersten Mal je Spielstand als Fenster mit Erklärung
let POPQ=[],POPBUSY=false;
function popEx(key){const K=String(key);
  if(K.includes('Fotograf'))return tx('lauf.zoo_moment_passiert_zufaellig');
  if(K.includes('Kindergeburtstag'))return tx('lauf.zoo_moment_passiert_zufaellig_2');
  if(K.includes('Storch'))return tx('lauf.zoo_moment_ein_storch_baut');
  if(K.includes('Herde'))return tx('lauf.zoo_moment_neben_einem');
  if(K.includes('Freundschaft'))return tx('lauf.manche_tierarten_moegen_sich');
  if(K.includes('Dschungel wächst')||K.includes('Wüste')||K.includes('Quelle'))return tx('lauf.die_landschaft_veraendert');
  if(K.includes('zerbrochen'))return tx('lauf.wackelige_gebaeude_zaehlen');
  if(K.includes('Ausgewildert'))return tx('lauf.die_auswilderung_nimmt_ein');
  return''}
function flushBanners(){const q=state&&state.bannerQ;if(q&&q.length){state.bannerQ=[];POPQ.push(...q)}setTimeout(popNext,400)}
function popBlocked(){return !state||state.phase!=='play'||!!(document.getElementById('wishPop')||document.querySelector('.bigpop')||state.ruleIntro||modal||screen||document.querySelector('.popwin'))}
function popNext(){if(POPBUSY||!POPQ.length)return;if(popBlocked()){if(!popNext.t)popNext.t=setTimeout(()=>{popNext.t=0;popNext()},600);return}
  const items=POPQ.splice(0,POPQ.length);let sl=null;try{sl=activeSlot()}catch(e){}POPBUSY=true;const seen=sl?(sl.popSeen=sl.popSeen||{}):{};
  const rows=items.map(([t,x,k,ex0])=>{const key=k||String(t).replace(/!.*$/,'').replace(' entdeckt','').trim(),first=!seen[key];seen[key]=1;const ex=first?(ex0||popEx(key)):'';return{t,x:bnFarbe(x),ex:bnFarbe(ex)}});try{saveSoon()}catch(e){}
  const w=document.createElement('div');w.className='wishpop popwin';
  w.innerHTML=`<div class="wpc">${rows.length>1?`<h3>${tx('lauf.neu_im_zoo',{length:rows.length})}</h3><div class="pqlist">${rows.map(r=>`<div class="pqrow"><b>${r.t}</b><span>${r.x}</span>${r.ex?`<small>${r.ex}</small>`:''}</div>`).join('')}</div>`:`<h3>${rows[0].t}</h3><p class="wpw" style="font-weight:600;font-size:15px">${rows[0].x}</p>${rows[0].ex?`<p class="wph" style="font-size:13.5px;color:#4a3a1a">${rows[0].ex}</p>`:''}`}<button class="btn main">${tx('lauf.weiter_2')}</button></div>`;
  document.body.appendChild(w);try{Sfx.combo()}catch(e){}w.querySelector('button').onclick=()=>{try{Sfx.select()}catch(e){}w.remove();POPBUSY=false;setTimeout(popNext,250)}}
// Entdeckungen beim Bauen: Freundschaft (fürs Zoo-Buch)
function discover92(){if(!luckOn())return;const sl=activeSlot(),bs=state.buildings,idx=mkIndex(bs);sl.friends=sl.friends||{};
  try{ensDiscover(sl,bs,idx)}catch(e){console.warn(e)}
  for(const b of bs){if(!isCat(b,'gehege'))continue;for(const n of nbrs(b,idx)){const i=friendOf(b.key,n.key);if(i<0)continue;const id=FRIENDS[i].join('+');if(!state.friendSeen)state.friendSeen={};if(state.friendSeen[id])continue;state.friendSeen[id]=1;const neu=!sl.friends[id];sl.friends[id]=1;state.bannerQ=(state.bannerQ||[]).concat([['🤝 Freundschaft'+(neu?' entdeckt!':'!'),`${tx('lauf.und_vertragen_sich_beide_1_25',{icon:CARDS[FRIENDS[i][0]].icon,name:CARDS[FRIENDS[i][0]].name,icon2:CARDS[FRIENDS[i][1]].icon,name2:CARDS[FRIENDS[i][1]].name,w:neu?` ${tx('lauf.steht_jetzt_im_zoo_buch')}`:''})}`]])}}
  }
// 0.90a: Ensembles entdecken: erstes Mal im Spielstand (sl.ens) = große Einblendung, sonst Banner (einmal je Zoo, state.ensSeen)
function ensDiscover(sl,bs,idx){if(!ensOn())return;sl.ens=sl.ens||{};state.ensSeen=state.ensSeen||{};let neu=0;
  for(const g of ensFind(bs,idx).groups){if(state.ensSeen[g.key])continue;state.ensSeen[g.key]=1;const E=ENS[g.key];
    if(!sl.ens[g.key]){sl.ens[g.key]=1;neu=1;state.ensNew=(state.ensNew||[]).concat([g.key])}
    else state.bannerQ=(state.bannerQ||[]).concat([[tx('lauf.ensemble',{icon:E.icon,name:E.name}),`${ensFxTxt(E,1).join(' · ')}`]])}
  if(neu){try{fsCheck('fl')}catch(e){}try{saveSoon()}catch(e){}}}
function ensPopHtml(k){const E=ENS[k];if(!E)return'';return`<div class="enspop"><p class="wph" style="margin:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase">${tx('lauf.neu_entdeckt_ensemble')}</p><div class="big">${E.icon}</div><h3>${E.name}</h3><p class="wpr">${E.text}</p><p class="wpw">${ensFxTxt(E,1).join(' · ')}</p><p class="wph" style="font-size:12.5px">${tx('lauf.steht_jetzt_im_zoo_buch_2')}</p><button class="btn main" data-bpok>${tx('lauf.super')}</button></div>`}
function ensBuchHtml(sl){const F=(sl&&sl.ens)||{},n=ENSORD.filter(k=>F[k]).length;
  return`<h3 class="sh lexh">✨ Ensembles · ${n} von ${ENSORD.length}</h3><div class="dprog frbar"><i style="width:${Math.round(n/ENSORD.length*100)}%"></i></div><p style="margin:0;color:var(--muted);font-size:12.5px">${tx('lauf.drei_passende_karten_die')}</p>
    <div class="ensgrid">${ENSORD.map(k=>{const E=ENS[k];return F[k]?`<div class="ensb"><div class="hd"><span class="eic">${E.icon}</span><div><b>${E.name}</b><div class="how">${E.how}</div></div></div><div class="efx">${ensFxTxt(E).map(t=>`<span class="chip${/🪙/.test(t)?' g':/ N$/.test(t)?' n':''}">${t}</span>`).join('')}</div></div>`:`<div class="ensb lock"><div class="hd"><span class="eic">❔</span><div><b>???</b><div class="how">${tx('lauf.noch_nicht_entdeckt_2')}</div></div></div></div>`}).join('')}</div>`}
// Heute-Zeile im Infokasten
function todayHtml(){if(!state||!state.zl)return'';const L=[],B=id=>{const b=state.buildings.find(x=>x.id===id);return b?CARDS[b.key].icon+' '+CARDS[b.key].name:''};
  if(state.fav!=null&&B(state.fav))L.push(`❤️ <b>${B(state.fav)}</b> ×2`);
  if(state.lottoH&&hasSpec('lotto'))L.push(`🎰 ${HAB[state.lottoH].icon} ${HAB[state.lottoH].label} ×2`);
  if(state.tfeld&&hasSpec('tagesfeld')){const tb=state.buildings.find(b=>b.cells.some(([q,r])=>hk(q,r)===state.tfeld));L.push(tb?`⭐ <b>${CARDS[tb.key].icon} ${CARDS[tb.key].name}</b> ×3`:'⭐ Feld ×3')}if(state.vline&&hasSpec('vermesser'))L.push('📏 Linie ×2');
  for(const n of state.news||[])L.push(n);
  // 0.94a: Zoo-Boni als kurze helle Schilder (antippen = Sprechblase) und die Winter-Zahl (statt Schilder auf dem Brett)
  const Zb=[],Z=state.zl,tut=(()=>{try{const r=runOf();return!!(r&&r.tut)}catch(e){return false}})(),tip=(cls,t,txt)=>`<span class="zb ${cls}" data-tip="${esc(txt)}" role="button" tabindex="0">${t}</span>`;
  if(!tut){for(const k in EINM_TAG){const[fl,tg]=EINM_TAG[k];if(Z[fl])Zb.push(tip(k==='zeitung'?'zn':'z'+k,EINMAL[k].icon+(TRAITIC[tg]||'')+'×1,5',EINMAL[k].icon+' '+EINMAL[k].name+': '+(EINM_PL[tg]||tg)+` ${tx('lauf.1_5_bis_zoo_ende')}`))}
    if(state.luckBoost===state.day+'/'+state.season)Zb.push(tip('zl now','🎟️×2',tx('lauf.glueckslos_heute_sind_alle')));else if(state.luckNext)Zb.push(tip('zl','🎟️⏭️',tx('lauf.glueckslos_am_ersten_tag_der')));
    if(Z.ban){const ic=HAB[Z.ban]?HAB[Z.ban].icon:({attr:'🎡',essen:'🍔',schutz:'🌳',gehege:'🐾',verst:'⚡'})[Z.ban]||'🃏';Zb.push(tip('zc',`💸${ic}+1`,tx('lauf.teuerung_kosten_1_baupunkt',{zlTypeName:zlTypeName(Z.ban)})))}
    if(Z.gift&&CARDS[Z.gift])Zb.push(tip('zg',`🎁${CARDS[Z.gift].icon}`,`🎁 Geschenk: ${CARDS[Z.gift].name}`))
    const W=winterDayChip();if(W)Zb.push(W)}
  if(!L.length&&!Zb.length)return'';return`<div class="today">${L.map(x=>`<span>${x}</span>`).join('')}${L.length&&Zb.length?'<i class="tsep" aria-hidden="true"></i>':''}${Zb.join('')}</div>`}
// 0.94a: Winter-Zahl in der Tages-Zeile: „❄️ 9 Gebäude ×0,75“ (Herbst: „❄️ im Winter: …“), Text der Winter-Bedingung als Sprechblase
function winterDayChip(){try{if(!state.zl||pvHide()||!winterSee()||inspHid())return'';const bs=state.buildings,idx=mkIndex(bs),H=bs.map(b=>winterHit(b,bs,idx)).filter(h=>h&&h.neg);if(!H.length)return'';const T=[...new Set(H.map(h=>h.t))],pre=(state.season||0)<3,I=INSP[state.zl.insp];
  return`<span class="zb zw${pre?' pre':''}" data-tip="${esc('❄️ '+I.name+': '+String(inspText(state.zl)).replace(/<[^>]+>/g,''))}" role="button" tabindex="0">❄️ ${pre?`${tx('lauf.im_winter')} `:''}${H.length} ${H.length===1?tx('lauf.gebaeude'):tx('lauf.gebaeude')}${T.length===1?' '+T[0]:''}</span>`}catch(e){return''}}

function dayMarks(idx){let o='';const mark=(k,cls,t)=>{const[q,r]=k.split(',').map(Number),[x,y]=px(q,r);o+=`<polygon class="${cls}" points="${hexPts(x,y,SZ*.86)}" pointer-events="none"/>`+(t?`<text class="tic zst ${idx.has(k)?'sm':''}" x="${idx.has(k)?x+4.6:x}" y="${idx.has(k)?y-4.6:y}">${t}</text>`:'')};
  if(habRulesOn()&&habsNow().includes('arktis')){for(const[q,r]of BOARD){if(!isNorth([[q,r]])||TERR.get(hk(q,r))==='block')continue;const[x,y]=px(q,r);o+=`<polygon class="znorth" points="${hexPts(x,y,SZ*.95)}" pointer-events="none"/>`}}
  if(state.vline&&hasSpec('vermesser'))for(const k of state.vline)mark(k,'zline','');
  if(hasSpec('rand'))for(const k of panoSet())mark(k,'zpano','');
  if(state.tfeld&&hasSpec('tagesfeld')){if(idx.has(state.tfeld)){const[q,r]=state.tfeld.split(',').map(Number),[x,y]=px(q,r);o+=`<polygon class="ztf on" points="${hexPts(x,y,SZ*.9)}" pointer-events="none"/><text class="tfb" x="${x}" y="${(y-5.6).toFixed(2)}">⭐×3</text>`}else mark(state.tfeld,'ztf','⭐')};
  for(const k of state.nests||[])mark(k,'znest','🪺');
  if(habRulesOn()){for(const x of state.buildings){if(!isCat(x,'gehege')||!HABBRK[K(x).hab]||!habViol(x,idx))continue;if(grpList(x,idx,K(x).hab).length<2&&K(x).hab!=='arktis'&&K(x).hab!=='gebirge'&&K(x).hab!=='wasser'&&K(x).hab!=='wald')continue;const[cx,cy]=centroid(x.cells);o+=`<text class="tic zbrk" x="${(cx+5.5).toFixed(2)}" y="${(cy+5.8).toFixed(2)}" pointer-events="none">⚠️</text>`}}
  if(state.chaosB!=null){const b=state.buildings.find(x=>x.id===state.chaosB);if(b)for(const[q,r]of b.cells)mark(hk(q,r),'zchaos','❄️')}
  if(state.fav!=null){const b=state.buildings.find(x=>x.id===state.fav);if(b){const[cx,cy]=centroid(b.cells);o+=`<text class="tic zfav" x="${(cx+5.5).toFixed(2)}" y="${(cy-5.5).toFixed(2)}" pointer-events="none">❤️</text>`}}
  // Freundschaften als 🤝 an der gemeinsamen Kante (0.77a: Formen gestrichen)
  if(state.zl&&luckOn()){const bs=state.buildings;try{const G=b=>!!b&&CARDS[b.key].cat==='gehege';
    const done=new Set();for(const b of bs){if(!isCat(b,'gehege'))continue;for(const n of nbrs(b,idx)){if(!isCat(n,'gehege')||friendOf(b.key,n.key)<0)continue;const pk=Math.min(b.id,n.id)+'-'+Math.max(b.id,n.id);if(done.has(pk))continue;done.add(pk);
      let best=null;for(const[q,r]of b.cells)for(const[dq,dr]of DIRS){const m=idx.get(hk(q+dq,r+dr));if(m===n){const[x1,y1]=px(q,r),[x2,y2]=px(q+dq,r+dr);best=[(x1+x2)/2,(y1+y2)/2];break}}if(best)o+=`<text class="tic zfriend" x="${best[0].toFixed(2)}" y="${best[1].toFixed(2)}" pointer-events="none">🤝</text>`}}}catch(e){}}
  return o}

const ulWait=sl=>(sl.ulq||[]).map(g=>{const[t,k]=g.split(':');return t==='v'?CARDS[k].icon+' '+CARDS[k].name:DECKS[k].icon+' '+DECKS[k].name});
function verstWinHtml(ks,btn){return`<div class="deckwin"><div class="dwi">🔆</div><h2>${ks.length>1?tx('lauf.neue_verstaerker'):tx('lauf.neuer_verstaerker')} freigeschaltet!</h2>${ks.map(k=>{const c=CARDS[k];return`<div class="dwbox"><div class="dwh"><span>${c.icon}</span><div><b>${c.name}</b><small>${fxHtml(c)}</small></div></div><p class="dwg">✓ Geschafft: ${VCOND[k]}</p></div>`}).join('')}<p style="margin:0;color:var(--muted);font-size:13.5px">${tx('lauf.verstaerker_zaehlen_selbst')}</p>${btn}</div>`}
function finishGame(){const sl=activeSlot(),won=state.phase==='win',date=Date.now();logZoo(won);tallyZoo();try{if(state.mode==='camp'&&sl&&sl.run){const r=sl.run,sp=(state.stats&&state.stats.spent)||0;flAdd('spent',sp-(r.flSpent||0),1);r.flSpent=sp;if(won)flAdd('zoos',1,1);else if(state.season===3)flAdd('winterFail',1,1)}}catch(e){}
  if(state.mode==='camp'&&sl&&sl.run){const run=sl.run;if(won)try{fsCheck('zoo')}catch(e){console.warn(e)}run.total=(run.total||0)+state.totalScore;run.stats=state.stats;run.game=null;if(state.zl)run.grow=state.zl.grow;{const keep=null;/* 0.94a: 4 Tage zählen auch für die Bestwerte (cu) */tallyUnlock(sl,run);if(keep){const o=JSON.parse(keep);sl.cu=o.cu||undefined;run.newNow=[]}} // 0.81a: Testlauf: Bestwerte (cu) getrennt, Freischaltungen zählenstatZoo(sl,run,won);
    if(run.z2)z2After(sl,run,won);
    if(!won){endRun(false);return}
    if(!run.tut)verstUnlock(sl,run);
    run.kasse=Math.max(0,Math.round(state.money||0));run.zoo++;state=null;modal=null;if(run.zoo===runGoal(run)){sl.trophy=sl.trophy||{};sl.trophy[run.deckId||'grund']=1}run.reward=run.zoo===runGoal(run)?{step:'won'}:newReward(run);screen='creward';screenArg=run.reward;saveMeta();Sfx.win();renderAll();return}
  // 0.73a: Ende eines freien Spiels gibt es nicht mehr (nur noch Zoolatro-Läufe)
  state=null;modal=null;screen='title';screenArg={};saveMeta();renderAll()}
function summaryHtml(){const VW=!!screenArg.view; // 0.88a: aus den Highscores nur ansehen
  if(!VW&&(screenArg.sum.newNow||[]).length&&!screenArg.deckAck)return deckWinHtml(screenArg.sum.newNow,`<button class="btn main big" data-sdack="1">${tx('lauf.weiter_2')}</button>`);
  if(!VW&&screenArg.sum.fb&&!screenArg.fbDone)return fbHtml();
  const m=screenArg.sum,mx=Math.max(1,...Object.values(m.habs)),fav=Object.keys(m.habs).reduce((a,b)=>m.habs[b]>m.habs[a]?b:a),tot=Object.values(m.habs).reduce((a,b)=>a+b,0);
  const head=m.camp?(m.won?tx('lauf.zoolatro_geschafft'):tx('lauf.lauf_beendet')):(m.won?tx('lauf.jahr_geschafft'):tx('lauf.spiel_beendet'));
  const sub=m.camp?tx('lauf.zoo_geschafft',{zoos:m.zoos,w:m.zoos===1?'':'s',w2:sumTags(m)?'<br>'+sumTags(m):''}):`${MAPS[m.map]?MAPS[m.map].icon+' '+MAPS[m.map].name:''} · ${m.won?tx('lauf.alle_vier_jahreszeiten'):'bis '+SEASONS[m.season].name}`;
  const box=(k,v,d='')=>`<div class="sumbox"><span class="k">${k}</span><span class="v">${v}</span>${d?`<span class="d">${d}</span>`:''}</div>`;
  return`${screenArg.fbMsg?`<p class="fbok">${screenArg.fbMsg}</p>`:''}<h2>📊 ${head}</h2><p style="margin:0;color:var(--muted)">${sub}</p><div class="bigscore">${fmt(m.total)}</div>${m.z2news||''}${m.fsNow?`<div class="fsbox">${m.fsNow.length?`${tx('lauf.in_diesem_lauf_freigeschaltet')}<div class="fschips">${m.fsNow.map(u=>`<span>${unName(u)}</span>`).join('')}</div>`:`${tx('lauf.diesmal_nichts_freigeschaltet',{w:(m.fsNear||[]).length?`<div class="fschips">${m.fsNear.map(x=>`<span>${x}</span>`).join('')}</div>${tx('lauf.am_naechsten_dran')}`:''})}`}</div>`:''}${m.look?lookHtml(m.look):''}
    <div class="sumgrid">${box(tx('lauf.bester_tag'),m.best?fmt(m.best.pts):'–',m.best?`${m.camp?`${tx('lauf.zoo')} `+((m.best.zoo||0)+1)+' · ':''}${SEASONS[m.best.season].name}, Tag ${m.best.day+1}`:'')}${box(tx('lauf.groesste_kombo'),m.combo?'×'+m.combo:'–',m.combo>=4?tx('lauf.nachbarn_fuer_ein_gehege'):'')}
      ${box(tx('lauf.hoechster_ausbau'),`${tx('lauf.stufe')} `+ROMAN[Math.min(3,m.lvl)])}${VW?'':box(tx('lauf.freigeschaltet'),(m.fsNow||[]).length,tx('lauf.in_diesem_lauf'))}${box(tx('lauf.taler_verdient'),'🪙 '+fmt(m.earned))}${box(tx('lauf.taler_ausgegeben'),'🪙 '+fmt(m.spent))}</div>
    <h3 class="sh">${tx('lauf.dein_zoo')}</h3><div class="habbars">${tot?Object.keys(HAB).map(h=>`<div class="hbar ${h===fav?'fav':''}"><span>${HAB[h].icon} ${HAB[h].label}${h===fav?' ★':''}</span><span class="tr"><i style="width:${m.habs[h]/mx*100}%;background:${HAB[h].col}"></i></span><b>${m.habs[h]}</b></div>`).join(''):`<span style="color:var(--muted);font-size:13px">${tx('lauf.keine_gehege_gebaut')}</span>`}
      <div class="slotrow" style="margin-top:4px"><span>🎡 Attraktionen: ${m.cats.attr}</span><span>${tx('lauf.gastro_gebaeude',{essen:m.cats.essen})}</span><span>🌳 Naturschutz: ${m.cats.schutz}</span></div></div>
    <h3 class="sh">${tx('lauf.deine_5_staerksten_karten')}</h3>${m.top.length?`<div class="toplist">${m.top.map((t,i)=>`<div><span class="rk">${i+1}.</span><span class="nm">${CARDS[t.k].icon} ${CARDS[t.k].name}</span><span class="a">${fmt(t.a)} B</span><span class="s">${fmt(t.s)} N</span></div>`).join('')}</div><p style="margin:0;color:var(--muted);font-size:12.5px">${tx('lauf.summe_aller_besucher_und')}</p>`:`<p style="margin:0;color:var(--muted)">${tx('lauf.fuer_dieses_spiel_wurde_noch')}</p>`}
    ${VW?'':rpSaveHtml()}${VW?`<button class="btn main big" data-sumback="1">${tx('lauf.zurueck_2')}</button>`:`${m.camp&&META.lastRunTxt?`<button class="btn sub" data-runcopy="2" style="align-self:center">${tx('lauf.lauf_kopieren')}</button>`:''}<button class="btn main big" data-sumnext="1">${tx('lauf.weiter_2')}</button>`}`}
// ===== 0.78a: Feedback-Kasten nach einem Lauf (einmal je Lauf, nicht im Tutorial/Testlauf; Senden über das Teilen-Menü, sonst kopieren) =====
const fbAsk=run=>!!run&&!run.tut&&!run.fbAsked&&!META.fbOff; // 0.80a: auch nach dem Testlauf „4 Tage“
const FBDIFF=[['leicht',tx('lauf.zu_leicht')],['passt','passt'],['schwer',tx('lauf.zu_schwer')]];
function fbText(){const a=screenArg,F=a.sum.fb,s=a.fbS||0,L=[...(F.d5?['🐢 5 Tage']:[]),...(F.lage?[tx('lauf.lage_am_rand_2')]:[]),...(F.wr?['🌍 Weltreise']:[]),tx('lauf.zoolatro_feedback_version',{v:F.v})];
  L.push(`${tx('lauf.spass',{w:s?'⭐'.repeat(s)+'☆'.repeat(5-s)+` (${s}/5)`:'–'})}`);L.push(tx('lauf.schwierigkeit',{w:a.fbD?FBDIFF.find(d=>d[0]===a.fbD)[1]:'–'}));
  L.push(`${tx('lauf.profil_lauf_zoos',{w:F.stage?`${tx('lauf.stufe')} `+F.stage+' · ':'',deck:F.deck,w2:F.won?'gewonnen':'verloren',zoos:F.zoos,w3:F.goal||CAMP_GOAL})}`);
  const c=(a.fbC||'').trim();if(c)L.push(tx('lauf.kommentar',{c:c}));if(a.fbInc!==false&&F.txt)L.push('','— Lauf —',F.txt);return L.join('\n')}
function fbSave(){const a=screenArg;if(a.fbSaved)return;a.fbSaved=1;META.fbHist=[{d:Date.now(),v:a.sum.fb.v,s:a.fbS||0,diff:a.fbD||null,c:(a.fbC||'').trim()},...(META.fbHist||[])].slice(0,5);saveMeta()}
function fbSend(){const t=fbText(),a=screenArg;fbSave();const ok=()=>{a.fbDone=1;a.fbMsg=tx('lauf.danke_fuer_dein_feedback');renderScreen()};
  try{if(navigator.share){navigator.share({text:t}).then(ok,()=>{});return}}catch(e){}
  try{const S=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Share;if(S&&S.share){Promise.resolve(S.share({text:t})).then(ok,()=>{});return}}catch(e){}
  copyTxt(t);a.fbCopied=1;renderScreen()}
function fbHtml(){const a=screenArg,s=a.fbS||0;
  return`<div class="fbbox"><h2>${tx('lauf.wie_hat_s_dir_gefallen')}</h2><p class="fbsub">${tx('lauf.alles_freiwillig_gesendet')}</p>
    <div class="fbstars">${[1,2,3,4,5].map(i=>`<button class="fbst ${i<=s?'on':''}" data-fbs="${i}" aria-label="${i} Sterne">${i<=s?'⭐':'☆'}</button>`).join('')}</div>
    <div class="fbl">${tx('lauf.schwierigkeit_2')}</div><div class="chips">${FBDIFF.map(([k,l])=>`<button class="chip2 ${a.fbD===k?'on':''}" data-fbd="${k}">${l}</button>`).join('')}</div>
    <div class="fbl">${tx('lauf.was_war_gut_was_hat_genervt')}</div><textarea id="fbTxt" rows="4" placeholder="${tx('lauf.darf_leer_bleiben')}">${esc(a.fbC||'')}</textarea>
    <label class="fbinc"><input type="checkbox" id="fbInc" ${a.fbInc!==false?'checked':''}> ${tx('lauf.lauf_mitschicken')}</label>
    ${a.fbCopied?`<p class="fbok">${tx('lauf.kopiert_jetzt_z_b_in_whatsapp')}</p>`:''}
    <div class="shopbar"><button class="btn sub" data-fbskip="1">${a.fbCopied?tx('lauf.weiter_2'):tx('lauf.ueberspringen')}</button><button class="btn main" data-fbsend="1">${tx('lauf.feedback_senden')}</button></div>
    <button class="fboff" data-fboff="1">${tx('lauf.nicht_mehr_fragen')}</button></div>`}
/* ---------- spielbares Tutorial: drei Kapitel auf einem kleinen Übungs-Zoo ---------- */
const tB=(k)=>state.buildings.filter(b=>sameArt(b.key,k));
const tAdj=(k,f)=>{const idx=mkIndex(state.buildings);return tB(k).some(b=>nbrs(b,idx).some(n=>f(CARDS[n.key],n)))};
const tHand=(...ks)=>s=>{s.discard.push(...s.hand.filter(k=>!ks.includes(k)));s.hand=ks.slice();s.bp=s.bpMax;s.selected=null;s.preview=null;s.undo=[]};
