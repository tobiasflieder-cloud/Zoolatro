//@@ modul: 10-tutorial
const TUT={};

/* ---------- Geführtes Tutorial: ein ganzer Zoolatro-Zoo mit Einblendungen ---------- */
const gRun=()=>{const sl=activeSlot();return sl&&sl.run&&sl.run.tut&&!sl.run.kamp?sl.run:null}; /* 0.9912a: Kampagne läuft mit run.tut (keine Bestwerte usw.), aber ohne Tutorial-Führung */
const gB=f=>state.buildings.some(b=>f(CARDS[b.key],b)),gH=f=>state.hand.some(k=>f(CARDS[k],k));
// festes Übungsgelände und Drehbuch für den Frühling
// ===== Godot-Vorbereitung 2c: Tutorial (Gelände, Ziele, Kartenwahl, Texte, Schritte) steht in daten/tutorial.json (von mache.py eingebaut).
// Bedingungen und Vorbereitungen, die Code sind, stehen unten in TUT_WIRKUNG und werden über eine Kennung angesprochen.
const TUT_DATEN=/*@@DATEN:tutorial@@*/null;
// 0.9903a: Tutorial = Weltreise mit 4 Zoos; Zoo 1 (Pantanal) und Zoo 2 (Europa, Bucht) haben feste Pläne (TUT_DATEN.zoos), Ziele je Zoo, Kartenwahl je geführtem Zoo
const TUTOFF=TUT_DATEN.kartenwahl.map(z=>z.map(x=>x.slice())); // Karten der nächsten Tage zuerst
// Faktoren in Texten aus dem Spiel: {x:show} = ×1,4 usw.
const tutX=s=>typeof s!=='string'?s:s.replace(/\{w:(\w+)\.([as])(?:\+(\d+))?\}/g,(m,k,f,p)=>CARDS[k]?String(CARDS[k][f]+(+p||0)):m)/* 0.9910a: Kartenwerte aus dem Spiel */.replace(/\{x:(\w+)\}/g,(m,k)=>{const v={show:1+MERK.show,ruhe:1+MERK.ruhe,versteck:1+MERK.versteck,revier:1+MERK.revier,max:MERK.max,bored:SHOWBORED,krone:1.3}[k];return v==null?m:'×'+String(Math.round(v*100)/100).replace('.',',')});
const tFree=k=>!mkIndex(state.buildings).has(k)&&ONBOARD.has(k)&&TERR.get(k)!=='block',tNb=(b)=>{const o=new Set();for(const[q,r]of b.cells)for(const[dq,dr]of DIRS){const k=hk(q+dq,r+dr);if(tFree(k))o.add(k)}return[...o]};
const tAt=(k,cell)=>tB(k).some(b=>b.cells.some(([q,r])=>hk(q,r)===cell)),tNear=(k)=>tB(k).flatMap(tNb);
const tDay=(...ks)=>s=>{tHand(...ks)(s)},tBp=s=>{s.bp=Math.max(s.bp,s.bpMax)};
// Komplett geführt: Frühling (Grundlagen), Sommer (Tiere und Platz), Herbst (Fortgeschritten) – jeder Tag mit vorgegebener Hand und festen Feldern; den Winter spielst du allein.
const tUp=(key,t,h,lvl,o={})=>{const st={t,h,only:key,up:true,mark:()=>tB(key).filter(b=>(b.lvl||1)<lvl).slice(0,1).flatMap(b=>b.cells.map(c=>hk(...c))),done:()=>tB(key).some(b=>(b.lvl||1)>=lvl)};if(o.day)st.setup=s=>tDay(...o.day)(s);return st};
// ===== 0.67a Neues Tutorial (Tobi, 04.11.): Berater Jasper, Zoo 1 geführt bis Herbst Tag 2, danach frei bis Jahresende =====
// Texte als Häppchen: t = Liste; Eintrag = Text oder {t,glow,mark}. Handy: eins nach dem anderen (Weiter ▸), Querformat: alle zusammen.
const tNat=()=>[...TERR.entries()].filter(([k,v])=>v&&v!=='block'&&ONBOARD.has(k)).map(([k])=>k),tRock=()=>[...TERR.entries()].filter(([k,v])=>v==='block').map(([k])=>k);
const tEndS=(day,extra)=>({t:extra||[TUT_DATEN.texte.tag_ende],only:'-',end:true,done:()=>state.phase==='play'&&state.day>=day});
const tPut=(key,at,t,o={})=>Object.assign({t,only:key,at,rot:o.rot!==false&&SHAPES[CARDS[key].shape].cells.length>1,h:o.h||TUT_DATEN.texte.bau_hinweis.replace('{N}',CARDS[key].name).replace('{D}',SHAPES[CARDS[key].shape].cells.length>1&&o.rot!==false?TUT_DATEN.texte.bau_drehen:'').replace('{F}',at.length>1?'die leuchtenden Felder':'das leuchtende Feld'),done:()=>tAt(key,at[0])},o.x||{});
const tSetHand=(...ks)=>s=>{s.discard.push(...s.hand.filter(k=>!ks.includes(k)));s.hand=ks.slice();s.selected=null;s.preview=null};
// Kennungen aus daten/tutorial.json: done = erledigt-Bedingung, setup = Vorbereitung, mark = Markierung
const TUT_WIRKUNG={
  done:{
  tagesbilanz:()=>state.phase==='review',
  kartenwahl_oder_tag1:()=>state.phase==='draft'||(state.phase==='play'&&state.day>=1),
  tag1:()=>state.phase==='play'&&state.day>=1,
  jahreszeit_vorbei:()=>!['play','scoring','review'].includes(state.phase),
  nach_ziel:()=>state.phase!=='seasonWon',
  mappe_offen:()=>state.shopSub==='mappe'||(state.spec||[]).length>0,
  pflegerin_da:()=>(state.spec||[]).includes('pfleger_savanne')||state.phase!=='shop',
  sommer_beginnt:()=>state.phase==='play'&&state.season>=1,
  zoofenster_zu:()=>{if(modal==='zoo')state.tut.saw=1;return!!state.tut.saw&&modal!=='zoo'},
  profil_zu:()=>{if(modal==='prof')state.tut.saw=1;return!!state.tut.saw&&modal!=='prof'},
  neu_gezogen:()=>!!state.tut.redrawn,
  futtersack_offen:()=>state.shopSub==='sack'||((runOf()||{}).fdl||{}).savanne>0,
  steppenheu_da:()=>((runOf()||{}).fdl||{}).savanne>0,
  herbst_beginnt:()=>state.phase==='play'&&state.season>=2},
  setup:{
  herde:s=>{s.tutHerd=1;syncCtx()},
  mappe_vorbereiten:s=>{s.money=Math.max(s.money,60);META.shopT='run'},
  neu_ziehen_vorbereiten:s=>{s.tut.redrawn=false},
  reiter_umbau:s=>{META.shopT='umb'},
  fenster_merken:s=>{s.tut.saw=0},
  futtersack_vorbereiten:s=>{META.shopT='umb';const it=(fixedItems()||[]).find(i=>i.kind==='sack');s.money=Math.max(s.money,it?it.price:30)}},
  mark:{natur:tNat,felsen:tRock,goldfelder:()=>(state.zl.gold||[]),krone:()=>[state.zl.crown],
  korallenriff_umziehen:()=>state.moving==null?tB('korallenriff').flatMap(b=>b.cells.map(c=>hk(...c))):[],
  winterruhe:()=>[...tB('popcorn'),...tB('lotterie')].flatMap(b=>b.cells.map(c=>hk(...c)))}};
const tutW=(art,k)=>{const f=TUT_WIRKUNG[art][k];if(!f)throw new Error('Wirkung fehlt: '+art+' '+k);return f};
const tutMk=m=>Array.isArray(m)?(()=>m.slice()):tutW('mark',m);
const tutHp=x=>typeof x==='string'?tutX(x):Object.assign({},x,{t:tutX(x.t)},x.mark?{mark:tutMk(x.mark)}:{});
const tutDone=d=>typeof d==='string'?tutW('done',d):d.weg?()=>!tB(d.weg).length:()=>tAt(d.steht[0],d.steht[1]);
// Vorbereitung: neue Hand (hand), Hand austauschen (hand_setzen), danach die Vorbereitung mit Kennung (setup)
const tutSetup=d=>{const f=d.setup?tutW('setup',d.setup):null;if(d.hand_setzen)return tSetHand(...d.hand_setzen);if(d.hand){const h=tDay(...d.hand);return f?s=>{h(s);f(s)}:h}return f};
function tutSchritt(d){
  if(d.bau){const x={},su=tutSetup(d);if(su)x.setup=su;if(d.pv)x.pv=d.pv.map(tutHp);if(d.arot)x.arot=true;if(d.done)x.done=tutDone(d.done);const o={x};if(d.h)o.h=d.h;if(d.drehen===false)o.rot=false;return tPut(d.bau,d.at.slice(),d.t.map(tutHp),o)}
  if(d.tag_ende!=null)return tEndS(d.tag_ende,d.t?d.t.map(tutHp):null);
  if(d.ausbau)return Object.assign(tUp(d.ausbau,'',d.h,d.stufe,d.hand?{day:d.hand.slice()}:{}),{t:d.t.map(tutHp)});
  const st={};for(const p in d){const v=d[p];if(p==='hand'||p==='hand_setzen')continue;if(p==='t')st.t=v.map(tutHp);else if(p==='mark')st.mark=tutMk(v);else if(p==='done')st.done=tutDone(v);else if(p==='setup')continue;else st[p]=Array.isArray(v)?v.slice():v&&typeof v==='object'?{...v}:v}
  const su=tutSetup(d);if(su)st.setup=su;return st}
for(const ch in TUT_DATEN.kapitel){const K=TUT_DATEN.kapitel[ch];TUT[ch]={name:K.name,steps:K.schritte.map(tutSchritt)}}
// Kapitel starten automatisch, sobald ihre Jahreszeit oder ihr Shop beginnt
// 0.9903a: je Zoo; Zoo 2 startet erst, wenn die Auflage-Einblendung zu ist, die Herbst-Meldung nach dem Wetterbericht
const tZ=z=>(state.zoo||0)===z,tPlay=(s,d)=>state.season===s&&state.day===d&&state.phase==='play';
const TUTCH=[['z1fr',()=>tZ(0)&&tPlay(0,0)],['z1frsh',()=>tZ(0)&&state.season===0&&state.phase==='shop'],['z1so',()=>tZ(0)&&tPlay(1,0)],['z1sosh',()=>tZ(0)&&state.season===1&&state.phase==='shop'],['z1he',()=>tZ(0)&&tPlay(2,0)],
  ['z2fr',()=>tZ(1)&&tPlay(0,0)&&!state.ruleIntro],['z2sh',()=>tZ(1)&&state.season===0&&state.phase==='shop'],['z2he',()=>tZ(1)&&tPlay(2,0)]];
const tMark=()=>{if(state.tut){state.tut.ids=state.buildings.map(b=>b.id);state.tut.nb=state.buildings.length}},tNew=k=>tB(k).some(b=>!(state.tut&&state.tut.ids||[]).includes(b.id));
const TUTGUIDED=['z1fr','z1so','z1he','z2fr'],tutGuided=()=>!!(state&&state.tut&&TUTGUIDED.includes(state.tut.ch)&&typeof gRun==='function'&&gRun());
function tutChapter(){const run=gRun();if(!run||state.tut||modal)return;const G=run.guide=run.guide||{seen:{}};G.ch=G.ch||{};for(const[ch,f]of TUTCH){if(G.ch[ch])continue;let ok=false;try{ok=f()}catch(e){}if(!ok)continue;G.ch[ch]=1;state.tut={ch,i:0};tMark();const st=tutStep();if(st&&st.setup)st.setup(state);setTimeout(()=>{if(state)render()},0);return}}
const guideHint=()=>null; // 0.73a: alte Tutorial-Hinweise (GUIDE) und Kapitel zls/zlh/zlw entfernt
// Tutorial: Schritt-Wechsel merken; passt die Spielphase nicht zum Schritt, gibt es einen neutralen Text (gilt für den Kasten unten und für die Kästen in Fenstern)
function tutKey(st){const key=state.tut.ch+':'+state.tut.i;if(key!==coachKey){coachKey=key;coachPh=st.ph||state.phase;coachMin=false;const s0=tutStep0()||st;tutFit=!!(st.tap&&st.mark)||!!s0.at;/* 0.9910a: bei Bau-Schritten Details zu, Brett so schieben, dass die Zielfelder frei liegen */if(s0.at||s0.up){DET=false;try{detClose()}catch(e){}}}}
const TUTGEN={...TUT_DATEN.phasen_texte};
function tutGen(st){tutKey(st);const phG=p=>['play','scoring','review'].includes(p)?'play':p;if(phG(state.phase)===phG(coachPh)||(st.ph&&st.ph===state.phase))return null;return TUTGEN[state.phase]||''}
const guideHtml=()=>{if(state&&kampRun())return kampGhint();const h=guideHint(),st=!h&&gRun()&&state&&!screen&&state.tut?tutStep():null;if(st){const g=tutGen(st);if(g!==null)return g?`<div class="ghint"><div class="gh1">🎓 Tutorial</div><p>${g}</p></div>`:''}if(st)return`<div class="ghint"><div class="gh1">Jasper</div>${tutText(st)}${tutTaskP(st)}${tutNav(st,'data-gback="1"','data-gmore="1"',st.btn?`<button class="btn main" data-gstep="1">${st.btn}</button>`:'')}</div>`;return h?`<div class="ghint"><div class="gh1">🎓 Tutorial</div><p>${h.t}</p>${h.go?'':`<button class="btn main" data-gok="${h.id}">Verstanden</button>`}</div>`:''};
document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target:null;if(!t)return;const b=t.closest('[data-gok]'),q=t.closest('[data-gend]'),g=t.closest('[data-gstep]'),gm=t.closest('[data-gmore]'),gb=t.closest('[data-gback]');if(!b&&!q&&!g&&!gm&&!gb)return;const run=gRun();if(!run)return;e.stopPropagation();e.preventDefault();if(gm){tutKAdd(1);Sfx.select();renderAll();return}if(gb){tutKAdd(-1);Sfx.select();renderAll();return}if(g){tutNext();return}
  if(q){Sfx.win();guideEnd(true);return}(run.guide=run.guide||{seen:{}}).seen[b.dataset.gok]=1;Sfx.select();saveMeta();renderAll()},true);
function startGuide(){META.tutNeu=0;const lm=META.lastMode,ls=META.lastSlot;META.tutPrev=META.active==='tut'?null:META.active;META.slots.tut={name:'Tutorial',created:1,last:1,game:null,perks:{},games:0,ctype:{}};enterCamp('tut',true,'grund','z2',(TUT_DATEN.zoos[0].habs||DEFHABS).slice(),undefined,1);META.lastMode=lm;META.lastSlot=ls;saveMeta()}
function guideEnd(done){if(done){META.tutDone=META.tutDone||{};META.tutDone.zl=1}delete META.slots.tut;META.active=META.tutPrev!=null&&META.slots[META.tutPrev]?META.tutPrev:null;state=null;modal=null;screen='tut';screenArg={done:!!done};document.body.classList.remove('tutmode');$('coach').classList.remove('gshow');$('coach').innerHTML='';
  const sl=activeSlot()||(META.lastSlot!=null?META.slots[META.lastSlot]:null);if(sl)applySlot(sl);else{applyPerks({});UNLOCK=new Set()}saveMeta();renderAll()}
const tutFix=()=>{const st=tutStep();return st&&tutGuided()&&state.phase==='play'?st:null},tutCellsEq=(cells,at)=>cells.map(c=>hk(...c)).sort().join('|')===at.slice().sort().join('|');
const tutStep0=()=>state&&state.tut&&TUT[state.tut.ch]&&(state.mode==='tut'||gRun())?TUT[state.tut.ch].steps[state.tut.i]:null;
const tutWide=()=>{try{return document.body.classList.contains('land')}catch(e){return false}};
// 0.9911a: {x:ende} = Symbol des Tag-Knopfs gerade jetzt (💤 / ▶ / 🏁), erst beim Anzeigen eingesetzt
const tutEndIc=()=>{try{const rv=state.phase==='review',se=rv&&((!seOf(state.season).frei&&state.seasonScore>=seOf(state.season).target)||state.day===DAYS-1);return rv?(se?'🏁':'▶'):'💤'}catch(e){return'💤'}};
const tutEnde=s=>{if(typeof s!=='string')return s;if(s===TUT_DATEN.texte.tag_ende&&state&&state.phase==='review'&&TUT_DATEN.texte.tag_ende_rv)s=TUT_DATEN.texte.tag_ende_rv;return s.includes('{x:ende}')?s.replace(/\{x:ende\}/g,tutEndIc()):s};
const tutChunks=st=>{const t=st&&st.t;return(Array.isArray(t)?t:[t]).filter(x=>x!=null&&x!=='').map(x=>typeof x==='string'?{t:tutEnde(x)}:Object.assign({},x,{t:tutEnde(x.t)}))};
const tutK=st=>Math.min((state.tut&&(st&&st._pv?state.tut.pk:state.tut.k))||0,Math.max(0,tutChunks(st).length-1));
// 0.70a: Pause in der Vorschau (Schritt-Feld pv): liegt die Karte genau auf den Zielfeldern, aber noch nicht gebaut → eigener Text, 🔨 erst nach dem letzten Häppchen
const tutPvOn=st=>{try{if(!st||!st.pv||!st.at||state.phase!=='play'||state.selected==null||state.hand[state.selected]!==st.only)return false;const c=ghostCells();return!!c&&tutCellsEq(c,st.at)}catch(e){return false}};
const tutPvLock=()=>{try{const st=state&&state.tut?tutStep():null;return!!(st&&st._pv&&tutMore(st))}catch(e){return false}};
const tutKAdd=d=>{const st=tutStep();if(st&&st._pv)state.tut.pk=Math.max(0,tutK(st)+d);else state.tut.k=Math.max(0,tutK(tutStep0())+d)};
// Handy: solange noch Häppchen kommen, ist der Schritt im „Lese“-Zustand (nichts bauen, nichts leuchtet außer dem Häppchen)
const tutStep=()=>{const st=tutStep0();if(!st)return st;if(tutPvOn(st)){const o=Object.create(st);Object.assign(o,{t:st.pv,_pv:true,rot:false,arot:false,h:'Jasper lesen, dann 🔨'});return o}const C=tutChunks(st);if(C.length>1&&!tutWide()&&tutK(st)<C.length-1){const c=C[tutK(st)],o=Object.create(st);Object.assign(o,{only:'-',at:null,mv:null,up:false,end:false,rot:false,undo:false,redraw:false,ev:false,btn:null,leave:false,arot:false,lock:st.lock?{tab:st.lock.tab,kind:'-'}:null,glow:c.glow||[],mark:c.mark||null,done:()=>false,_read:true});return o}return st};
// 0.9910a: Besucher (B) orange, Natur (N) türkis wie die Zähler oben – nur „(B)“, „(N)“ und Zahl + B/N, nie Wörter wie „Bauen“ oder „BP“
const tutBN=t=>typeof t!=='string'?t:bnFarbe(tutBN0(t));  /* 0.9918a: dazu Besucher/Natur farbig */
const tutBN0=t=>typeof t!=='string'?t:t.replace(/\((B|N)\)/g,(m,l)=>`(<b class="tb${l==='B'?'a':'s'}">${l}</b>)`).replace(/((?:[+−-]|×)?\d[\d.,]*) (B und N|B|N)(?![\wäöüÄÖÜß])/g,(m,n,l)=>l==='B und N'?`${n} <b class="tba">B</b> und <b class="tbs">N</b>`:`<b class="tb${l==='B'?'a':'s'}">${n} ${l}</b>`);
const tutText=st=>{const C=tutChunks(st);if(!C.length)return'';if(tutWide())return C.map(c=>'<p>'+tutBN(c.t)+'</p>').join('');const k=tutK(st);return'<p>'+tutBN(C[k].t)+'</p>'+(C.length>1?`<div class="tdots">${C.map((_,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div>`:'')};
// 0.9911a: beim letzten Häppchen eines Schritts ohne Weiter-Knopf steht die Aufgabe schon unter dem Text (vor dem Antippen)
const tutTaskP=(st,w)=>{if(!st||w||st.btn||st._read||tutMore(st))return'';const h=st._pv?'Tippen Sie auf 🔨 Bauen.':st.h;return h?`<p class="ctask">👉 <b>Ihre Aufgabe:</b> ${tutBN(h)}</p>`:''};
const tutBack=st=>!tutWide()&&tutChunks(st).length>1&&tutK(st)>0; // 0.70a: ◂ Zurück in Häppchen-Texten
const tutNav=(st,back,more,btn)=>{const b=tutBack(st)?`<button class="btn sub" ${back}>◂ Zurück</button>`:'',m=tutMore(st)?`<button class="btn main" ${more}>Weiter ▸</button>`:btn||'';return(b||m)?`<div class="tnav">${b}${m}</div>`:''}; // 0.71a: Knöpfe immer rechts
const tutMore=st=>{const C=tutChunks(st);return!tutWide()&&C.length>1&&tutK(st)<C.length-1};
const tutMarkAll=st=>{let m=[];try{if(st.mark)m=st.mark()||[]}catch(e){}if(st._read)return m;const C=tutChunks(st);(tutWide()?C:[C[tutK(st)]]).forEach(c=>{if(c&&c.mark)try{m=m.concat(c.mark()||[])}catch(e){}});return m};
const tutGlowAll=st=>{const g=[...(st.glow||[])];if(st._pv&&!tutMore(st))g.push('btnBuild');if(tutWide())tutChunks(st).forEach(c=>(c.glow||[]).forEach(x=>g.push(x)));else{const c=tutChunks(st)[tutK(st)];if(c&&c.glow)c.glow.forEach(x=>g.push(x))}return g};
// 0.75a: Häppchen können eine Karte groß in der Mitte zeigen: {t:'…', karte:'giraffen', leuchten:['show','kosten','form','werte','name','symbol']}
// Sie bleibt, solange Häppchen sie nennen (Querformat: alle Häppchen auf einmal, die erste Karte gilt), Hintergrund abgedunkelt, Textbox bleibt bedienbar.
const TUTLEUCHT={kosten:'.band',form:'.shape',werte:'.st',name:'.nm',symbol:'.ic'};
const tutKarte=st=>{if(!st)return null;const C=tutChunks(st);const L=tutWide()?C:[C[tutK(st)]];const c=L.find(x=>x&&x.karte&&CARDS[x.karte]);return c?{karte:c.karte,leuchten:c.leuchten||[]}:null};
function tutCardRender(){const co=$('coach');let el=$('tutCard');let K=null;try{K=state&&state.tut&&gRun()&&!modal&&!screen?tutKarte(tutStep()):null}catch(e){K=null}
  if(!K||!co){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='tutCard';el.className='tcard';co.parentNode.insertBefore(el,co)}
  if(el.dataset.k!==K.karte){el.dataset.k=K.karte;el.innerHTML=offerCard(K.karte,0).replace(/ data-pick="0"/,' tabindex="-1"')}
  el.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'));
  for(const l of K.leuchten){if(TUTLEUCHT[l])el.querySelectorAll(TUTLEUCHT[l]).forEach(e=>e.classList.add('tutglow'));
    else if(TRAITIC[l])el.querySelectorAll('.tx > *').forEach(e=>{if(e.textContent.includes(TRAITIC[l]))e.classList.add('tutglow')})}
  tutCardFit(el,co)}
// 0.9904a: am Handy nur bis zur Oberkante von Jaspers Kasten; passt die Karte nicht, wird sie verkleinert (ganz sichtbar, auch die Merkmal-Texte)
function tutCardFit(el,co){try{const oc=el.querySelector('.ocard');if(!oc)return;if(tutWide()){el.style.bottom='';el.style.setProperty('--tcs',1);return}
  const P=el.parentNode.getBoundingClientRect(),c=co.getBoundingClientRect(),bot=c.height>0&&c.top>P.top?Math.max(0,P.bottom-c.top+6):0;el.style.bottom=bot+'px';
  const av=P.height-bot-12,h=oc.offsetHeight;el.style.setProperty('--tcs',h>0&&av>0&&h>av?(av/h).toFixed(3):1)}catch(e){}}
// 0.9910a: Spotlight – alles abdunkeln außer Jaspers Kasten und den Zielen (Erklär-Häppchen 55 %, Handlungs-Schritte 25 %, dann bleibt alles bedienbar)
let TDIM=null,tdimT=0;
function tutDimTargets(){if(state&&state.kamp&&!screen&&kampRun())return kampDimTargets();  /* 0.9915a: Spotlight auch in der Kampagne */
  if(!state||!state.tut||!gRun()||modal||screen)return null;const st=tutStep();if(!st)return null;
  /* 0.9911a: offenes Fenster (Kartenwahl, Shop): Löcher nur für Jasper im Fenster und die Leucht-Ziele darin, kein Loch für den Kasten unter dem Fenster */
  const ov=$('modalRoot')&&$('modalRoot').querySelector('.overlay');if(ov){const L=[...ov.querySelectorAll('.ghint,.tutglow,.tutgo')];if(!L.length)return null;return{strong:!!st.btn||tutMore(st),els:L,ov:1}}
  const act=!st._read&&!(st._pv&&tutMore(st))&&state.phase==='play'&&!!(st.at||st.up||st.end||st.undo||st.redraw||st.mv||st.ev||st._pv);
  const els=[...document.querySelectorAll('.tutglow,.tutgo,#board polygon.tgo,#tutCard .ocard')].filter(e=>!e.closest('#coach'));
  if(act){const sel=state.selected!=null?document.querySelectorAll('#hand .card')[state.selected]:null;if(sel)els.push(sel);if(state.selected!=null&&$('info'))els.push($('info'))}
  if(!els.length)return null;return{strong:!act,els}}
function tutDimRender(){let el=$('tutDim');const T=tutDimTargets();if(!T){if(el)el.remove();TDIM=null;return}
  const W=innerWidth,H=innerHeight,pad=6,hs=[];const co=T.ov?null:$('coach');const all=co&&co.offsetHeight?[co,...T.els]:T.els;
  for(const e of all){try{if(e instanceof SVGPolygonElement&&e.getScreenCTM()){const M=e.getScreenCTM(),pts=[...e.points].map(p=>{const q=p.matrixTransform?p.matrixTransform(M):new DOMPoint(p.x,p.y).matrixTransform(M);return q.x.toFixed(1)+','+q.y.toFixed(1)});hs.push(`<polygon points="${pts.join(' ')}" stroke="#000" stroke-width="8" stroke-linejoin="round"/>`);continue}
    const r=e.getBoundingClientRect();if(r.width<1||r.height<1)continue;hs.push(`<rect x="${(r.left-pad).toFixed(1)}" y="${(r.top-pad).toFixed(1)}" width="${(r.width+2*pad).toFixed(1)}" height="${(r.height+2*pad).toFixed(1)}" rx="12"/>`)}catch(x){}}
  if(!el){el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.id='tutDim';document.body.appendChild(el)}
  const sig=(T.strong?'s':'l')+W+'x'+H+hs.join('');TDIM={strong:T.strong,n:T.els.length};el.setAttribute('data-lvl',T.strong?'stark':'leicht');el.setAttribute('data-n',T.els.length);
  if(el.dataset.sig===sig)return;el.dataset.sig=sig;el.setAttribute('viewBox',`0 0 ${W} ${H}`);
  el.innerHTML=`<defs><mask id="tdMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><g fill="#000">${hs.join('')}</g></mask></defs><rect x="0" y="0" width="${W}" height="${H}" fill="#000" fill-opacity="${T.strong?.55:.25}" mask="url(#tdMask)"/>`}
// Erklär-Häppchen: Antippen der dunklen Fläche bewirkt nichts (Jasper, große Karte und die hellen Ziele bleiben bedienbar)
['pointerdown','click'].forEach(ev=>document.addEventListener(ev,e=>{try{if(!TDIM||!TDIM.strong||!$('tutDim'))return;const t=e.target;if(!t||!t.closest||t.closest('#coach,#tutCard,.modal,.overlay,#hintBox,.bigpop'))return;
  const x=e.clientX,y=e.clientY;for(const el of document.querySelectorAll('.tutglow,.tutgo')){const r=el.getBoundingClientRect();if(x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6)return}e.stopPropagation();e.preventDefault()}catch(x){}},true));
try{addEventListener('resize',()=>{try{tutDimRender()}catch(e){}});document.addEventListener('scroll',()=>{try{if($('tutDim'))tutDimRender()}catch(e){}},true);setInterval(()=>{try{if(state&&state.tut||$('tutDim'))tutDimRender()}catch(e){}},300)}catch(e){}
// ===== 0.9903a: Tutorial-Weltreise =====
// fester Plan eines geführten Zoos (wie rollPlan1 ihn liefert)
function tutPlan(z){const P=TUT_DATEN.zoos[z],cells=P.felder==='sechseck5'?hexDisc(5):P.felder.map(k=>k.split(',').map(Number));
  return{zoo:z,cells,terr:P.terr.map(x=>x.slice()),ev:[],rule:P.auflage?{id:P.auflage}:null,gold:P.gold.slice(),crown:P.krone,opts:null,insp:P.winter||'frei',prof:NOPROF,ban:null,map:P.gelaende}}
// Weltkarte im Tutorial: das feste Ziel, dazu ausgegraute (nicht wählbar)
function tutWrOpts(run){const z=run.zoo||0,P=TUT_DATEN.zoos[z],plan=tutPlan(z),K=wrK(P.kontinent);
  const o={k:P.kontinent,r:P.region||undefined,ort:P.ort,foc:P.schwerpunkt||null,eu:K.ruhe?1:undefined,rule:P.auflage||null,lv:P.auflage?WRLV[P.auflage]||null:null,rw:null,plan,nat:wrNatOf(plan.terr)};
  return[o,...(P.ausgegraut||[]).map(x=>({k:x.kontinent,r:x.region,ort:x.ort,foc:x.schwerpunkt||null,off:1}))]}
const tutWrHtml=run=>{const L=run&&run.tut&&TUT_DATEN.weltkarte[run.zoo||0];return L?`<div class="tutwr"><span class="twj">🧑‍💼</span><div><b>Jasper</b>${L.map(t=>`<p>${t}</p>`).join('')}</div></div>`:''};
// 0.9904a: Lebensräume des Lauf-Decks je Zoo (Zoo 1 ohne Wald); neue Lebensräume bringen ihre 3 Grund-Gehege ins Lauf-Deck (vor newGame)
function tutHabs(run){let H=null;for(let z=Math.min(run.zoo||0,TUT_DATEN.zoos.length-1);z>=0&&!H;z--)H=TUT_DATEN.zoos[z].habs;if(!H)H=DEFHABS;const add=H.filter(h=>!(run.habs||[]).includes(h));if(!add.length)return;run.habs=(run.habs||[]).concat(add);run.deck.push(...gehege3(add))}
// Zoo-Start: Ziele je Zoo; geführte Zoos ohne Ereignisse
function tutZooStart(run){const z=run.zoo||0,T=TUT_DATEN.ziele[z];if(T)state.tT=T.slice();if(TUT_DATEN.zoos[z])state.events=[];const G=run.guide=run.guide||{seen:{}};G.oz=z;G.oi=0;syncCtx()}
// Kartenwahl in geführten Kapiteln: feste Reihenfolge je Zoo
function tutOffer(gr){const G=gr.guide=gr.guide||{seen:{}},L=TUTOFF[state.zoo||0]||TUTOFF[0];if(G.oz!==(state.zoo||0)){G.oz=state.zoo||0;G.oi=0}const o=L[Math.min(G.oi||0,L.length-1)];G.oi=(G.oi||0)+1;return o.slice()}
// Jasper-Fenster am Ende eines Tutorial-Zoos (null = normales Fenster)
function tutWinHtml(){const run=gRun(),A=run&&TUT_DATEN.abschluss[state.zoo||0];if(!A)return null;return`<div class="fliv"><div class="fheart">🧑‍💼</div><h2 style="color:var(--gold)">${A.titel}</h2>${A.t.map(t=>`<p style="margin:0;text-align:left">${t}</p>`).join('')}<p style="margin:0;text-align:right;color:var(--muted)">– Jasper</p>${A.ende?`<button class="btn main big" data-gend="1">${A.knopf}</button>`:`<button class="btn main big" id="mFinish">${A.knopf}</button>`}</div>`}
// Spielstand mit altem Tutorial (vor 0.9903a, ohne Weltreise): sauber beenden
function tutOldFix(){const s=META.slots&&META.slots.tut;if(!s||!s.run||!s.run.tut||s.run.wr)return;delete META.slots.tut;META.tutNeu=1;if(META.active==='tut')META.active=META.tutPrev!=null&&META.slots[META.tutPrev]?META.tutPrev:null;if(META.lastSlot==='tut')META.lastSlot=META.active}
function tutRotFor(key,at){for(let rot=0;rot<6;rot++)for(const[q,r]of BOARD){const c=placeCells(key,rot,q,r);if(c&&tutCellsEq(c,at))return rot}return null}
function tutMarks(){const st=tutStep();if(!st||state.phase!=='play')return'';const mk=tutMarkAll(st);if(!st.at&&!mk.length)return'';const cs=st.at&&(!st.mv||state.moving!=null)?st.at:[];const fc=cs.filter(tFree);let ar='';if(fc.length){const[cx,cy]=centroid(fc.map(k=>k.split(',').map(Number)));ar=`<text class="tgar" x="${cx.toFixed(2)}" y="${(cy-SZ*1.25).toFixed(2)}" pointer-events="none">👇</text>`}return[...fc,...mk].map(k=>{const[q,r]=k.split(',').map(Number),[x,y]=px(q,r);return`<polygon class="tgo" points="${hexPts(x,y,SZ*.86)}" pointer-events="none"/>`}).join('')+ar}
function exitTut(done){if(done&&state&&state.tut){META.tutDone=META.tutDone||{};META.tutDone[state.tut.ch]=1}state=null;modal=null;screen='tut';screenArg={};document.body.classList.remove('tutmode');
  const sl=META.lastSlot!=null?META.slots[META.lastSlot]:null;if(sl)applySlot(sl);else applyPerks({});saveMeta();renderAll()}
function tutNext(){const T=TUT[state.tut.ch];state.tut.i++;state.tut.k=0;state.tut.pk=0;tMark();let st=tutStep();while(st&&st.skip&&st.skip()){state.tut.i++;st=tutStep()}if(!st){if(gRun()){state.tut=null;Sfx.sparkle();render();return}exitTut(true);return}if(st.setup)st.setup(state);Sfx.sparkle();render()}
let tutBusy=false;
// 0.71a: mehrere schon erledigte Schritte auf einmal weiterschalten (sonst kurz falsche Hand an Tag 2)
function tutCheck(){let st=tutStep();if(!st||tutBusy||!st.done||!st.done())return;tutBusy=true;try{let n=0;do{tutNext();st=state&&state.tut?tutStep():null}while(st&&st.done&&st.done()&&++n<12)}finally{tutBusy=false}}
function tutNudge(){const c=$('coach');c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge')}
function renderCoach(){if(state&&!screen&&kampRun()){kampCoach();return} /* 0.9912a: Kampagne hat eigenen Jasper (Führung, Tipps) */const gr0=state&&gRun();if(gr0)tutChapter();
  const st=tutStep(),c=$('coach');if(state&&gRun()&&!st){const gh=null;document.body.classList.remove('tutmode');c.classList.remove('small');c.classList.toggle('gshow',!!gh);$('btnUmb').classList.toggle('ugl',!!gh&&gh.id==='umbuse');c.innerHTML=gh?`<div class="ch"><span>🎓 Tutorial</span><button id="tutQuit">Tutorial beenden</button></div><p>${gh.t}</p><button class="btn main" data-gok="${gh.id}">Verstanden</button>`:'';return}c.classList.remove('gshow');document.body.classList.toggle('tutmode',!!st);if(!st){c.innerHTML='';document.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'));$('btnRot').classList.remove('tutgo');$('btnUndo').classList.remove('tutgo');return}
  const T=TUT[state.tut.ch],w=st.wrong&&state.phase==='play'?st.wrong():null;
  // beim Platzieren klappt der Hinweis auf eine Zeile zusammen, damit das Gelände frei bleibt
  tutKey(st);
  // Phase gewechselt, der Schritt gehört aber zu einer anderen: neutraler Text statt des alten
  const gen=tutGen(st)!==null;if(gen){const gt=tutGen(st);
    c.classList.toggle('small',!gt);c.innerHTML=gt?`<div class="ch"><span>${gRun()?'🎓 '+T.name:T.name}</span></div><p>${gt}</p>`:`<div class="ch"><span>Einen Moment…</span></div>`}
  else{const small=!st._pv&&!w&&((!st.btn&&(state.selected!=null||state.moving!=null||state.phase==='scoring'))||(coachMin&&!st.btn)),task=small&&!coachMin&&!!st.h;c.classList.toggle('small',small&&!task);c.classList.toggle('task',task);
  /* 0.9910a: die Aufgabe steht im gleichen Jasper-Kasten (einklappen nur auf Wunsch) */
  c.innerHTML=task?`<div class="ch"><span>👉 Ihre Aufgabe</span><span><button data-cmin="1" class="cmb">▾ einklappen</button></span></div><p>${tutBN(st.h)}</p>`:small?`<div class="ch" data-cmin="1"><span>Schritt ${state.tut.i+1}/${T.steps.length}${st.h?' · <b>'+tutBN(st.h)+'</b>':''}</span><span class="cmx">▴ aufklappen</span></div>`
    :`<div class="ch"><span>${gRun()?'Jasper · '+T.name:'Kapitel '+state.tut.ch+' · '+T.name}</span><span><button data-cmin="1" class="cmb">▾ einklappen</button></span></div>${tutText(st)}${tutTaskP(st,w)}${w?`<p class="bad">${w}</p>`:''}${tutNav(st,'id="tutBack"','id="tutMore"',st.btn?`<button class="btn main" id="tutBtn">${st.btn}</button>`:'')}`;
  {const sg=state.tut.ch+':'+state.tut.i+':'+tutK(st)+':'+(c.classList.contains('task')?1:0);if(c.dataset.sg!==sg){c.dataset.sg=sg;c.scrollTop=0}} /* 0.9911a: neuer Text beginnt oben (Querformat scrollt) */
  if(st.arot&&!st._read&&state.phase==='play'&&state.selected!=null&&state.hand[state.selected]===st.only&&state.tut.ar!==state.tut.i){const r0=tutRotFor(st.only,st.at);if(r0!=null){state.tut.ar=state.tut.i;if(state.rot!==r0){state.rot=r0;setTimeout(()=>{try{render()}catch(e){}},0)}}}}
  document.querySelectorAll('#hand .card').forEach((el,i)=>{const k=state.hand[i];el.classList.toggle('tutgo',!!st.only&&k===st.only&&state.selected!==i);el.classList.toggle('tutno',!!st.only&&k!==st.only)});
  $('btnEnd').classList.toggle('tutgo',!!st.end&&(state.phase==='play'||state.phase==='review'));$('btnRot').classList.toggle('tutgo',!!st.rot&&state.selected!=null);$('btnUndo').classList.toggle('tutgo',!!st.undo);document.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'));tutGlowAll(st).forEach(id=>{const L=id[0]==='~'?[...document.querySelectorAll('#info .mkc,#info li')].filter(e=>(e.title+' '+e.textContent).includes(id.slice(1))):/^[#.\[]/.test(id)?document.querySelectorAll(id):[$(id)];L.forEach(e=>{if(e)e.classList.add('tutglow')})});$('btnRedraw').classList.toggle('tutgo',!!st.redraw);
  document.querySelectorAll('#evs .evb').forEach(e=>e.classList.toggle('tutgo',!!st.ev))}
$('coach').addEventListener('click',e=>{if(e.target.closest('#tutMore')){tutKAdd(1);Sfx.select();render();return}if(e.target.closest('#tutBack')){tutKAdd(-1);Sfx.select();render();return}if(e.target.closest('[data-cmin]')&&!e.target.closest('#tutSkip,#tutQuit,#tutBtn')){coachMin=!coachMin;Sfx.select();render();return}if(e.target.closest('#tutSkip')){if(gRun()&&state.tut){state.tut=null;state.bp=Math.max(state.bp,1);Sfx.select();render()}return}if(e.target.closest('#tutQuit')){if(gRun())guideEnd(false);else exitTut(false);return}if(!e.target.closest('#tutBtn'))return;const st=tutStep();if(!st)return;
  if(st.fin){Sfx.win();exitTut(true);return}if(st.act){const a=st.act;state.tut.i++;const n=tutStep();if(n&&n.setup)n.setup(state);a(state);return}tutNext()});
function tutMenuHtml(){const dn=(META.tutDone||{}).zl;
  return`<div class="bar2"><h2>${tx('tutmenue.titel')}</h2><button class="btn sub" data-go="title">${tx('tutmenue.zurueck')}</button></div>${screenArg&&screenArg.done?'<p style="margin:0;color:var(--gold);font-weight:700">'+tx('tutmenue.geschafft')+'</p>':''}${META.tutNeu?`<p style="margin:0;color:var(--gold);font-weight:700">${TUT_DATEN.erneuert}</p>`:''}
    <div class="slot zlm"><h3>${dn?'✅':'🎓'} ${tx('tutmenue.zoo')}</h3><p>${tx('tutmenue.text')}</p><div class="acts"><button class="btn main" data-tutch="z1fr">${dn?tx('tutmenue.nochmal'):tx('tutmenue.starten')}</button></div></div>
    <button class="btn sub" id="sTut">${tx('tutmenue.bilder')}</button>`}
function deckChips(deck,hl,trimBtn){const m={};deck.forEach(k=>m[k]=(m[k]||0)+1);const ord={gehege:0,attr:1,essen:2,schutz:3,verst:4},ks=Object.keys(m).sort((a,b)=>ord[CARDS[a].cat]-ord[CARDS[b].cat]||CARDS[a].name.localeCompare(CARDS[b].name,'de'));
  const n=c=>cnt(deck,k=>CARDS[k].cat===c);
  return`<div class="deckchips">${ks.map(k=>trimBtn?`<button data-ctrim="${k}" ${trimBtn.ok?'':'disabled'}>${CARDS[k].icon} ${CARDS[k].name}${m[k]>1?' ×'+m[k]:''} ✕</button>`:`<span class="${k===hl?'hl':''}">${ic(CARDS[k])} ${CARDS[k].name}${m[k]>1?' ×'+m[k]:''}</span>`).join('')}<span class="dist">${deck.length} Karten · Gehege ${n('gehege')} · Attraktionen ${n('attr')} · Gastro & Shops ${n('essen')} · Naturschutz ${n('schutz')}</span></div>`}
function runOverviewHtml(run,open){const sl=activeSlot(),cp=sl&&sl.cperks||{},rp=run.perks||{},ks=[...new Set([...Object.keys(cp),...Object.keys(rp)])].filter(k=>CARDS[k]);
  const sp=(run.spec||[]).filter(id=>SPEC[id]),pk=q=>q?[q.a?`+${q.a} B`:'',q.s?`+${q.s} N`:''].filter(Boolean).join(' '):'';
  return`<details class="runov" ${open?'open':''}><summary>🎖️ Dein Lauf bisher</summary>
    ${(run.deck||[]).some(k=>String(k).includes('^'))?`<h4>Verbesserte Karten</h4><div class="rw">${run.deck.filter(k=>String(k).includes('^')&&CARDS[k]).map(k=>`<span>${CARDS[k].name}: ${PRAEG[CARDS[k].pr].text}</span>`).join('')}</div>`:''}
    <h4>Spezialisten ${sp.length}/${maxSpec()}</h4><div class="rw">${sp.length?sp.map(id=>`<span>${SPEC[id].icon} ${SPEC[id].name}: ${SPEC[id].fx.map(l=>`<b>${l.split('|')[0]}</b> ${l.split('|')[1]}`).join(', ')}</span>`).join(''):'<span>noch keine</span>'}</div>
    <h4>Verbesserte Karten</h4><div class="rw">${ks.length?ks.map(k=>`<span>${CARDS[k].icon} ${CARDS[k].name} <b>${CARDS[k].a} B · ${CARDS[k].s} N</b>${pk(cp[k])?` · 🏅 ${pk(cp[k])} dauerhaft`:''}${pk(rp[k])?` · ${pk(rp[k])} im Lauf`:''}</span>`).join(''):'<span>noch keine</span>'}</div>
    <h4>${DECKS[run.deckId||'grund'].icon} ${DECKS[run.deckId||'grund'].name} · ${run.deck.length} Karten</h4></details>`}
/* ---------- Kampagne: Belohnungen zwischen den Zoos ---------- */
function deckWinHtml(ids,btn){return`<div class="deckwin"><div class="dwi">🎴</div><h2>Neues Profil freigeschaltet!</h2>${ids.filter(id=>DECKS[id]).map(id=>{const U=UNLOCK_DECK[id];return`<div class="dwbox"><div class="dwh"><span>${DECKS[id].icon}</span><div><b>${DECKS[id].name}</b><small>${DECKS[id].text||''}</small></div></div>${U?`<p class="dwg">✓ Geschafft: ${fmt(U.goal)} ${U.txt}</p>`:''}${deckChips(deckCards(id))}</div>`}).join('')}<p style="margin:0;color:var(--muted);font-size:13.5px">Du kannst es beim nächsten Zoolatro-Lauf als Profil wählen.</p>${btn}</div>`}
