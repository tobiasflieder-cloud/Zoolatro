// 0.70a: Früh geschafft als eigener Kasten im Sieg-Fenster; Reiter für Geschenke
const giftTab=g=>g==='gprofi'||g==='gmappe'?['run','👥 Team']:['umb','🧰 Umbau & Futter'];
const giftOnTab=k=>{try{if(!state||state.phase!=='shop')return false;return fixedItems().some(it=>EARLYG[it.kind]&&giftTab(it.kind)[0]===k)}catch(e){return false}};
function earlyBoxHtml(){const E=state.earlyR;if(!E||!E.left)return'';const n=E.left,G=E.gift&&EARLYG[E.gift];
  return`<div class="earlybox"><div class="eb1">${tx('shop.frueh_geschafft_noch_tag',{n:n,w:n>1?'e':''})}</div>
  ${state.earlyBonus?`<div class="ebr">🪙 <b>+${state.earlyBonus} Taler</b></div>`:''}
  <div class="ebr">${tx('shop.baupunkt_in_der_naechsten',{bp:E.bp,w:E.bp>1?'e':''})}</div>
  ${E.gtal?`<div class="ebr">${tx('shop.als_geschenk',{gtal:E.gtal})}</div>`:''}
  ${G?`<div class="ebgift"><span class="ebi">${G[0]}</span><div><small>🎁 Geschenk · gratis</small><b>${G[1]}</b><span>${tx('shop.liegt_im_shop_bereit_reiter',{w:giftTab(E.gift)[1]})}</span></div></div>`:''}</div>`}
//@@ modul: 08-shop-menues
const eroeffHtml=()=>eroeffOn()?`<p class="shopd eroeff">${tx('shop.eroeffnungsangebot_alles_0_75')}</p>`:''; // 0.98a
// 0.9901a: Futter nur für Karten, die im Lauf-Deck stehen (sonst wäre es nach dem Zoo weg). Mehrfachmenge aus run.deck: gebaute Gehege zuerst, dann Deck/Ablage/Hand.
// Ohne Lauf oder im Tutorial wie bisher (alle Karten).
function feedPool(){const run=runOf();if(!run||run.tut||!run.deck)return null;const m=new Map();for(const k of run.deck)m.set(k,(m.get(k)||0)+1);return m}
const poolTake=(m,k)=>{if(!m)return true;const n=m.get(k)||0;if(n>0){m.set(k,n-1);return true}return false};
function feedLists(f){const m=feedPool(),B=(state.buildings||[]).filter(b=>isCat(b,'gehege')),okB=[];
  for(const b of B){let hit=!m||poolTake(m,b.key);if(!hit&&m){const k=[...m.keys()].find(x=>m.get(x)>0&&bldK(x)===b.key);if(k)hit=poolTake(m,k)}if(hit&&(!f||fdFits(f,b.key)))okB.push(b)}
  const P=foodPile().map(x=>x[2]).filter(k=>poolTake(m,k));return{B:okB,P:f?P.filter(k=>fdFits(f,k)):P,lim:!!m}}
function shopHtml(){tutShopFix();const se=seOf(state.season),nx=seOf(state.season+1);try{const LK0=tShopLk()||kampShopLk()||(gRun()&&state.season===0?{tab:'run'}:null);shopMarkSeen(LK0?LK0.tab:(META.shopT==='umb'&&!umbOn()&&!sackOn()?'run':META.shopT||'run'))}catch(e){}
  if(state.shopSub==='umbau'&&state.umbOpts){const inv=umbInv(),full=inv.length>=UMBMAX;
    if(state.umbRep)return`<h2>${tx('shop.welcher_umbau_fliegt_raus')}</h2><p>${tx('shop.deine_ablage_ist_voll_plaetze',{UMBMAX:UMBMAX,icon:UMB[state.umbRep].icon,name:UMB[state.umbRep].name})}</p><div style="display:flex;flex-direction:column;gap:6px">${inv.map((id,i)=>`<div class="umbrow"><span class="ti">${UMB[id].icon}</span><div><b>${UMB[id].name}</b><small>${UMB[id].text}</small></div><button class="btn sub" data-umbrep="${i}">${tx('shop.ersetzen')}</button></div>`).join('')}</div><div class="shopbar"><button class="btn sub" data-umbskip="1">${tx('shop.doch_keinen_nehmen')}</button></div>`;
    return`<h2>${tx('shop.umbau_kiste')}</h2><p>${tx('shop.drei_umbauten_nimm_einen_du',{length:inv.length,UMBMAX:UMBMAX,w:full?` ${tx('shop.deine_ablage_ist_voll_der')}`:''})}</p><div style="display:flex;flex-direction:column;gap:8px">${state.umbOpts.map(id=>`<div class="umbrow"><span class="ti">${UMB[id].icon}</span><div><b>${UMB[id].name}</b><small>${UMB[id].text}</small></div><button class="btn main" data-umbtake="${id}">${tx('shop.nehmen')}</button></div>`).join('')}</div>${tShopLk()?'':`<div class="shopbar"><button class="btn sub" data-umbskip="1">${tx('shop.keinen_nehmen')}</button></div>`}`}
  if(state.shopSub==='mappe'&&state.mappe){const M=state.mappe,full=(state.spec||[]).length>=maxSpec();
    if(M.pick)return`<h2>${tx('shop.wen_ersetzt',{icon:SPEC[M.pick].icon,name:SPEC[M.pick].name})}</h2><p>${tx('shop.dein_team_ist_voll_plaetze',{maxSpec:maxSpec()})}</p><div style="display:flex;flex-direction:column;gap:6px">${(state.spec||[]).filter(id=>SPEC[id]).map(id=>specCard(id,`<button class="btn sub" data-marep="${id}">${tx('shop.ersetzen')}</button>`)).join('')}</div><div class="shopbar"><button class="btn sub" data-mapback="1">${tx('shop.zurueck')}</button></div>`;
    return`<h2>${M.pro?tx('shop.profi_mappe'):'📁 Bewerbermappe'}</h2><p>${tx('shop.bewerbungen_stelle_eine_ein',{w:({2:tx('shop.zwei'),3:tx('shop.drei'),4:tx('shop.vier')})[(M.opts||[]).length]||(M.opts||[]).length,w2:M.pro?tx('shop.mindestens_eine_selten_oder'):'',w3:full?` ${tx('shop.dein_team_ist_voll_der_neue')}`:''})}</p>${specDeckMix()}<div style="display:flex;flex-direction:column;gap:8px">${M.opts.map(id=>specCard(id,`<button class="btn main" data-mapick="${id}">${tx('shop.einstellen')}</button>`)).join('')||`<p style="margin:0;color:var(--muted)">${tx('shop.keine_bewerbungen')}</p>`}</div>${teamMini()}${tShopLk()||kampShopLk()?'':`<div class="shopbar"><button class="btn sub" data-maskip="1">${tx('shop.niemanden_einstellen')}</button></div>`}`}
  if(state.shopSub==='sack'&&state.sack){const S=state.sack;return`<h2>🧺 Futtersack</h2><p>${S.opts.length?tx('shop.nimm_eines_der_futter_es'):tx('shop.leider_nichts_passendes_im')}</p><div style="display:flex;flex-direction:column;gap:8px">${S.opts.map(o=>foodCard(o,`<button class="btn main" data-fdpick="${o}">${tx('shop.nehmen')}</button>`)).join('')}</div><div class="shopbar"><button class="btn sub" data-fdskip="1">${S.opts.length?tx('shop.keins_nehmen'):tx('shop.weiter')}</button></div>`}
  if(state.shopSub==='feed'&&state.feedF){const f=state.feedF,F=FOOD[f],FL=feedLists(f),all=FL.P;return`<h2>${tx('shop.wer_bekommt',{icon:F.icon,name:F.name})}</h2><p>${F.text}. Das Futter bleibt dauerhaft auf der Karte. Futterplätze: gewöhnliche Tiere ${1+(fdTeam('futtermeister')?1:0)}, seltene ${2+(fdTeam('futtermeister')?1:0)}, legendäre ${3+(fdTeam('futtermeister')?1:0)}.</p>${(()=>{const B=FL.B;return B.length?`<h3 class="sh">${tx('shop.steht_im_zoo_wirkt_sofort')}</h3>${B.map(b=>deckRows([b.key],()=>`<button class="btn main" data-feedb="${b.id}">${tx('shop.fuettern')}</button>`,fdSlotsHtml)).join('')}<h3 class="sh">${tx('shop.im_deck_und_auf_der_hand')}</h3>`:''})()}${all.length?deckRows(all,k=>`<button class="btn main" data-feedk="${k}">${tx('shop.fuettern')}</button>`,fdSlotsHtml):`<p class="hint">${tx('shop.keine_passende_karte_im_deck')}</p>`}${FL.lim?`<p class="hint">${tx('shop.nur_karten_die_du_in_den')}</p>`:''}<div class="shopbar"><button class="btn sub" data-fdback="1">${tx('shop.zurueck_zum_sack')}</button></div>`}
  if(state.shopSub==='futter'){const FL=feedLists(null),all=FL.P.filter(k=>!String(k).includes('^')&&!String(k).includes('~')&&CARDS[k]&&CARDS[k].cat!=='verst'&&!CARDS[k].ms);
    return`<h2>${tx('shop.welche_karte_bekommt_die')}</h2><p>${tx('shop.kostet_die_karte_bekommt_eine',{w:state.pendItem?state.pendItem.price:0})}</p>${all.length?deckRows(all,k=>`<button class="btn main" data-futk="${k}">${tx('shop.fuettern')}</button>`):`<p class="hint">${tx('shop.keine_passende_karte_im_deck')}</p>`}${FL.lim?`<p class="hint">${tx('shop.nur_karten_die_du_in_den')}</p>`:''}<button class="btn sub" id="mBack">${tx('shop.zurueck')}</button>`}
  if(state.shopSub==='remove'){const all=[...state.deck,...state.discard,...state.hand],pr=state.pendItem&&state.pendItem.key==='tierarzt'?state.pendItem.price:priced(10);
    return`<h2>${tx('shop.welche_karte_entfernen')}</h2><p>${tx('shop.kostet_die_karte_verschwindet',{pr:pr,length:all.length})}</p>${deckRows(all,k=>`<button class="btn ${state.rmArm===k?'main':'sub'}" data-rmk="${k}">${state.rmArm===k?tx('shop.wirklich'):tx('shop.entfernen')}</button>`)}<button class="btn sub" id="mBack">${tx('shop.zurueck')}</button>`}
  const lt=lohnHeute(),debt=lohnOn()&&(state.spec||[]).length?`<p class="hint">👔 ${tx('geld.team_kostet',{n:lt})}${Object.keys(strikes()).length?' ✊ '+Object.keys(strikes()).map(id=>SPEC[id].name).join(', ')+` ${tx('shop.streikt_nachzahlen_am_team')}`:''}</p>`:'';  /* 0.9917a: kein Minus mehr, dafür Lohn-Hinweis */
  const L=state.ledger||{entry:0,care:0,interest:0,early:0},led=`<div class="bill"><span>Im ${se.name}:</span><span>🎟️ Grundeinkommen ${sgn(L.entry)}</span>${L.gas?`<span>🍔 Gastro ${sgn(L.gas)}</span>`:''}${L.lohn?`<span class="neg">${tx('shop.loehne',{sgn:sgn(-L.lohn)})}</span>`:''}${L.spec?`<span class="${L.spec<0?'neg':''}">👥 Spezialisten ${sgn(L.spec)}</span>`:''}${L.early?`<span>${tx('shop.frueh_fertig',{sgn:sgn(L.early)})}</span>`:''}</div>`;
  const slots=`<div class="slotrow">${state.progs.map(id=>`<span>${PROGS[id].icon} ${PROGS[id].name}</span>`).join('')||`<span>${tx('shop.noch_keine_foerderprogramme')}</span>`}${state.adsNext.map(id=>`<span>${ADS[id].icon} ${ADS[id].name} (${nx.name})</span>`).join('')}${state.bpNext?`<span>${tx('shop.saison_bautrupp',{name:nx.name})}</span>`:''}</div>`;
  const mk=state.market,tab=mk&&state.shopTab==='market'?'market':'shop',evs=(state.eventsNext||[]).length?`<h3>${tx('shop.ereignis_im',{name:nx.name})}</h3><div class="shopgrid">${state.eventsNext.map(e=>`<div class="item ev"><span class="kind">${tx('shop.gilt_die_ganze_jahreszeit')}</span><span class="nm">${evIcon(e)} ${evName(e)}</span><span class="tx">${fxHtml({fx:evFx(e)})}</span></div>`).join('')}</div>`:'';
  const tabs=mk?`<div class="stabs"><button class="${tab==='shop'?'on':''}" data-stab="shop">🛒 Shop <i>${cnt(state.shop.items,x=>!x.sold)}</i></button><button class="${tab==='market'?'on':''} ${mk.seen?'':'new'}" data-stab="market" title="Spezialisten: wirken den ganzen Lauf">👥 Stellenmarkt <i>${mk.bought?0:mk.items.length}</i></button></div>`:'';
  if(tab==='market')return`<h2>${tx('shop.saisonende',{monHtml:monHtml(state.money)})}</h2>${tabs}<p class="shopd">${tx('shop.spezialisten_wirken_den')}</p>${debt}${eroeffHtml()}${marketHtml()}
    <div class="shopbar"><button class="btn sub" id="mMkRoll" ${mk.bought||!canPay(marketRoll())?'disabled':''}>${tx('shop.andere_bewerber',{marketRoll:marketRoll()})}</button><button class="btn main" id="mLeave">${tx('shop.weiter_zum',{name:nx.name})}</button></div>`;
  return`<h2>${mk?tx('shop.saisonende_2'):tx('shop.zoo_shop')} · ${monHtml(state.money)}</h2>${tabs}${led}${debt}${eroeffHtml()}${etatOn()?`<p class="shopd">${tx('shop.kleiner_etat_noch_von_kaeufen',{etatLeft:etatLeft(),n:AUFN.etat.n})}</p>`:''}${state.shop.note?`<p style="color:var(--gold)">${state.shop.note}</p>`:''}
    ${evs}
    ${!mk?(()=>{const LK=tShopLk()||kampShopLk()||(gRun()&&state.season===0?{tab:'run'}:null);if(LK)META.shopT=LK.tab;else if(!kampShopOk(META.shopT||'run'))META.shopT='run';const T=META.shopT||'run';return`<div class="stabs shtabs">${[['run','👥 Team'],['umb',tx('shop.umbau_futter')],['more','🎟️ Extras']].filter(([k])=>k!=='umb'||umbOn()||sackOn()||!kampShopOk(k)).map(([k,t])=>`<button class="${(T==='umb'&&!umbOn()&&!sackOn()?'run':T)===k?'on':''}" data-shtab="${k}" ${(LK&&LK.tab!==k)||!kampShopOk(k)?'disabled':''}>${kampShopOk(k)?'':'🔒 '}${t}${giftOnTab(k)?' <span class="gbadge">🎁</span>':shopDot(k)?`<span class="shdot" title="${tx('shop.hier_gibt_es_noch_etwas_das')}"></span>`:''}</button>`).join('')}</div>`})():''}
    ${(()=>{const T0=META.shopT||'run',T=mk?null:(T0==='umb'&&!umbOn()&&!sackOn()?'run':T0),tabOf=shopTabOf,shelf=shopShelf,fxd=fixedItems();return[['run',tx('shop.dein_team'),tx('shop.spezialisten_wirken_ueber')],['deck',tx('shop.fuers_deck'),tx('shop.karten_kommen_in_dein_deck')],['foerd',tx('shop.foerderung'),tx('shop.foerderprogramme_wirken',{MAXPROGS:MAXPROGS,name:nx.name})],['season',tx('shop.nur_naechste_jahreszeit'),tx('shop.wirkt_nur_im_danach_ist_es',{name:nx.name})],['umb','🧰 Umbauten',tx('shop.einmalige_effekte_zum')],['food','🧺 Futter',tx('shop.futter_wirkt_den_ganzen_lauf')],['once',tx('shop.einmal_karten'),tx('shop.wirken_sofort_oder_in_der')],['ausb',tx('shop.zoo_ausbau'),tx('shop.einer_je_zoo_wirkt_den_ganzen')],['zoo',tx('shop.fuer_diesen_zoo'),tx('shop.wirkt_bis_zum_ende_dieses')]].map(([g,t,d])=>{const body=state.shop.items.map((it,i)=>[it,i]).filter(([it])=>shelf(it.kind)===g&&!(it.kind==='einmal'&&!EINMAL[it.key])&&!(it.kind==='ausbau'&&!AUSBAU[it.key])).map(([it,i])=>itemHtml(it,i,false)).join('')+fxd.map((it,i)=>[it,i]).filter(([it])=>shelf(it.kind)===g).map(([it,i])=>itemHtml(it,i,true)).join('');return body&&(!T||tabOf(g)===T)&&kampShopOk(tabOf(g))?`<h3>${t}</h3>${d?`<p class="shopd">${d}</p>`:''}<div class="shopgrid">${body}</div>`:''}).join('')})()}
    ${umbOn()&&umbInv().length&&(mk||(META.shopT||'run')==='umb')?`<h3>${tx('shop.deine_umbauten',{length:umbInv().length,UMBMAX:UMBMAX})}</h3>${umbTrayHtml(true)}`:''}
    ${mk||(META.shopT||'run')==='run'||((META.shopT==='umb')&&!umbOn()&&!sackOn())?teamHtml(state.mode==='camp'?'msell':null):''}
    ${kampShopHint()}
    <div class="shopbar"><button class="btn main${(tShopSt()||{}).leave?' tutgo':''}" id="mLeave" ${tShopLk()||kampShopLk()?'disabled':''}>${tx('shop.weiter_zum',{name:nx.name})}</button></div>`}

// 0.80a: Shop-Reiter mit Leuchtpunkt: mindestens ein Angebot leistbar und der Reiter in dieser Jahreszeit noch nicht (mit diesen Angeboten) geöffnet
const shopShelf=k=>['card','remove'].includes(k)?'deck':k==='prog'||k==='ad'?'foerd':['bp','tv'].includes(k)?'season':k==='sack'||k==='gsack'?'food':k==='gumb'?'umb':k==='gprofi'||k==='gmappe'?'run':k==='ausbau'?'ausb':k==='spec'||k==='mappe'||k==='profi'?'run':k==='umbau'?'umb':k==='einmal'?'once':'zoo';
const shopTabOf=g=>g==='run'?'run':g==='umb'||g==='food'?'umb':'more';
function shopTabItems(T){if(!state||!state.shop)return[];let fx=[];try{fx=fixedItems()}catch(e){}return[...(state.shop.items||[]),...fx].filter(it=>it&&!it.sold&&shopTabOf(shopShelf(it.kind))===T&&!(it.kind==='einmal'&&!EINMAL[it.key])&&!(it.kind==='ausbau'&&!AUSBAU[it.key]))}
const shopSig=T=>`${state.zoo||0}|${state.season}|`+shopTabItems(T).map(it=>it.kind+':'+it.key).join(',');
function shopDot(T){if(!state||!state.shop||gRun())return false;const L=shopTabItems(T);if(!L.some(it=>it.price!=null&&canPay(it.price)))return false;return(state.shopSeen||{})[T]!==shopSig(T)}
function shopMarkSeen(T){if(!state||!state.shop)return;state.shopSeen=state.shopSeen||{};state.shopSeen[T]=shopSig(T)}
const foerdOk=()=>!!state&&!!state.shop&&modal==='shop'&&(state.shop.items||[]).some(it=>!it.sold&&(it.kind==='prog'||it.kind==='ad')&&canPay(it.price));
// ===== 0.94 Umbauten: einmalige Effekte, im Shop 1 aus 3 (12 Taler), aufbewahrt in run.umb (3 Plätze), einsetzbar im Spiel und (ohne Ziel) im Shop =====
const UMBMAX=3,UMBPRICE=GELD.umbau;
// t = Ziel: 'cell' freies Feld/Felsen · 'free' freies Feld · 'geh' Gehege · 'bld' Gehege/Gebäude · null = sofort
const UMB={
  natur:{icon:'🌿',name:tx('shop.naturflaeche_aendern'),text:tx('shop.bis_zu_3_naturflaechen'),t:'free',pick:'hab',n:3,nat:'nur'}, // 0.87a: bis zu 3 Felder; 0.95a: nur unbebaute Naturflächen
  habw:{icon:'🔄',name:tx('shop.lebensraum_aendern'),text:tx('shop.ein_gebautes_gehege_zaehlt_ab'),t:'geh',pick:'hab'},
  fels:{icon:'🪨',name:tx('shop.felsen_setzen_oder_wegbaggern'),text:tx('shop.ein_felsen_verschwindet_oder'),t:'cell'},
  erw:{icon:'📐',name:tx('shop.gelaende_erweitern'),text:tx('shop.das_gelaende_bekommt_1_feld'),t:null},
  vergr:{icon:'🏗️',name:tx('shop.gehege_vergroessern'),text:tx('shop.ein_gehege_bekommt_1_feld'),t:'geh',two:1},
  tausch:{icon:'🔁',name:tx('shop.karte_tauschen'),text:tx('shop.eine_karte_aus_deiner_hand'),t:'hand'},
  umzug:{icon:'🚚',name:tx('shop.umzugstag'),text:tx('shop.heute_bzw_am_naechsten'),t:null},
  abbau:{icon:'🏚️',name:tx('shop.abbau'),text:tx('shop.ein_gehege_gebaeude_wird'),t:'bld'},
  aufst:{icon:'⬆️',name:tx('shop.aufstieg'),text:tx('shop.ein_gehege_gebaeude_steigt'),t:'bld'},
  neu:{icon:'🎲',name:tx('shop.alles_neu'),text:tx('shop.tippe_ein_gehege_an_alle'),t:'geh'},
  natur3:{icon:'🌱',name:tx('shop.mehr_natur'),text:tx('shop.bis_zu_3_freie_felder_werden'),t:'free',pick:'hab',n:3,nat:'leer'}, // 0.95a: zum Auswählen, Felder ohne Natur
  woist:{icon:'❓',name:tx('shop.wo_ist_es_hin'),text:tx('shop.ein_zufaelliges_gebaeude_kein'),t:null},
  tierweg:{icon:'🐾',name:tx('shop.das_tier_ist_weg'),text:tx('shop.ein_zufaelliges_gehege'),t:null},
  x2:{icon:'✨',name:'×2-Feld',text:tx('shop.auf_einem_zufaelligen_freien'),t:null},
  krone:{icon:'👑',name:tx('shop.mehr_kronen'),text:tx('shop.auf_einem_zufaelligen_freien_2'),t:null},
  x4:{icon:'💥',name:'×4?!',text:tx('shop.mit_20_chance_erscheint_ein_4'),t:null},
  luck:{icon:'🍀',name:tx('shop.good_luck'),text:tx('shop.eine_seltene_oder_legendaere'),t:null},
  bauplan:{icon:'📜',name:tx('shop.bauplan'),text:tx('shop.1_baupunkt_fuer_den_laufenden'),t:null},
  baum:{icon:'👷',name:tx('shop.baumeister'),text:tx('shop.heute_bzw_am_naechsten_2'),t:null}};
const umbInv=()=>{const r=runOf();if(!r)return[];return r.umb=r.umb||[]};
const umbOn=()=>!!(state&&state.mode==='camp'&&state.zl&&runOf()&&(!runOf().tut||state.season>=1||state.phase==='shop'));
function rollUmb(n){return shuffle(Object.keys(UMB)).slice(0,n)}
const umbBm=()=>!!(state&&state.bmDay&&state.bmDay===dayKeyNow());
const umbUz=()=>!!(state&&state.uzDay&&state.uzDay===dayKeyNow());
// Machbarkeit (für die Rückfrage „kein Platz“)
function umbOk(id){const fc=freeCells(),idx=mkIndex(state.buildings);
  switch(id){case'natur':return fc.some(k=>TERR.get(k));case'habw':case'neu':return state.buildings.some(b=>isCat(b,'gehege'))&&habsNow().length>1;case'fels':return fc.length>0||[...TERR.values()].includes('block');
    case'erw':return erwCells().length>0;case'vergr':return state.buildings.some(b=>isCat(b,'gehege')&&growCells(b,idx).length);case'tausch':return state.hand.some(k=>CARDS[k]&&!CARDS[k].ms);
    case'abbau':case'aufst':return state.buildings.some(b=>!CARDS[b.key].ms&&(id!=='aufst'||(b.lvl||1)<MAXLVL));case'natur3':return fc.some(k=>!TERR.get(k));
    case'woist':return state.buildings.some(b=>!isCat(b,'gehege')&&!CARDS[b.key].ms);case'tierweg':return state.buildings.some(b=>isCat(b,'gehege')&&!CARDS[b.key].ms);
    case'x2':case'krone':case'x4':return fc.some(k=>cellRuleOk(k)&&!(state.zl.gold||[]).includes(k)&&k!==state.zl.crown&&!(state.zl.crown2||[]).includes(k)&&!(state.zl.g4||[]).includes(k));
    case'luck':return luckPool().length>0;default:return true}}
const erwCells=()=>{const out=new Set();for(const[q,r]of BOARD)for(const[dq,dr]of DIRS){const k=hk(q+dq,r+dr);if(!ONBOARD.has(k))out.add(k)}return[...out]};
const growCells=(b,idx)=>{const out=new Set();for(const[q,r]of b.cells)for(const[dq,dr]of DIRS){const k=hk(q+dq,r+dr);if(ONBOARD.has(k)&&!idx.has(k)&&TERR.get(k)!=='block')out.add(k)}return[...out]};
const natur3Cells=()=>{const idx=mkIndex(state.buildings),H=habsNow();return BOARD.map(([q,r])=>hk(q,r)).filter(k=>!TERR.get(k)&&!idx.has(k)&&(()=>{const[q,r]=k.split(',').map(Number);return DIRS.some(([dq,dr])=>{const t=TERR.get(hk(q+dq,r+dr));return t&&t!=='block'&&H.includes(t)})})())};
const luckPool=()=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return(c.rar==='selten'||c.rar==='sehr selten')&&!k.includes('^')&&!k.includes('~')&&c.cat!=='verst'&&!c.ms&&!isLocked(k)&&(!c.hab||habsNow().includes(c.hab))&&(!c.rq||habsNow().includes(c.rq))});
const pickRnd=L=>L[Math.floor(Math.random()*L.length)];
function umbMsg(t){state.bannerQ=(state.bannerQ||[]).concat([[t[0],t[1],'umb:'+t[0]]]);try{flushBanners()}catch(e){}}
// sofort wirkende Umbauten
function umbNow(id){const Z=state.zl,fc=freeCells(),idx=mkIndex(state.buildings),U=UMB[id];let out=null;
  if(id==='erw'){const L=erwCells();if(L.length){const k=pickRnd(L),c=k.split(',').map(Number);state.board=(state.board||BOARD.map(x=>x.slice())).concat([c]);setBoard(state.board);try{computeView()}catch(e){}out=tx('shop.das_gelaende_ist_um_1_feld')}}
  else if(id==='umzug'){state.uzDay=state.phase==='play'?dayKeyNow():'next';out=`${tx('shop.umziehen_ist')} `+(state.phase==='play'?'heute':tx('shop.am_naechsten_spieltag'))+` ${tx('shop.beliebig_oft_gratis')}`}
  else if(id==='bauplan'){if(state.phase==='play'){state.bp=(state.bp||0)+1;out=tx('shop.1_baupunkt_fuer_heute')}else{state.bpWish=(state.bpWish||0)+1;state.bpWhy=(state.bpWhy||[]).concat('📜 Bauplan');out=tx('shop.1_baupunkt_am_naechsten')}}
  else if(id==='baum'){state.bmDay=state.phase==='play'?dayKeyNow():'next';out=`${tx('shop.jede_karte_kostet')} `+(state.phase==='play'?'heute':tx('shop.am_naechsten_spieltag'))+` ${tx('shop.0_baupunkte_neu_ziehen_geht')}`}
  else if(id==='neu'){const H=habsNow();let n=0;for(const b of state.buildings){if(!isCat(b,'gehege')||CARDS[b.key].ms)continue;const cur=K(b).hab,o=H.filter(h=>h!==cur);if(o.length){b.hab=pickRnd(o);if(b.hab===CARDS[b.key].hab)delete b.hab;n++}}out=tx('shop.gehege_haben_einen_neuen',{n:n})}
  else if(id==='natur3'){const L=shuffle(natur3Cells()).slice(0,3),H=habsNow();for(const k of L){const[q,r]=k.split(',').map(Number),ts=DIRS.map(([dq,dr])=>TERR.get(hk(q+dq,r+dr))).filter(t=>t&&t!=='block'&&H.includes(t));TERR.set(k,pickRnd(ts))}state.terr=[...TERR];out=tx('shop.neue_naturflaechen',{length:L.length})}
  else if(id==='woist'||id==='tierweg'){const L=state.buildings.filter(b=>(id==='tierweg')===isCat(b,'gehege')&&!CARDS[b.key].ms);if(L.length){const b=pickRnd(L);state.buildings=state.buildings.filter(x=>x!==b);state.money+=wTal(40);state.stats.earned+=wTal(40);state.bpWish=(state.bpWish||0)+2;state.bpWhy=(state.bpWhy||[]).concat(id==='woist'?tx('shop.wo_ist_es_hin_2'):tx('shop.das_tier_ist_weg_2'));out=tx('shop.ist_verschwunden_taler_am',{icon:CARDS[b.key].icon,name:CARDS[b.key].name,wTal:wTal(40)})}}
  else if(id==='x2'||id==='krone'||id==='x4'){const L=fc.filter(k=>cellRuleOk(k)&&!(Z.gold||[]).includes(k)&&k!==Z.crown&&!(Z.crown2||[]).includes(k)&&!(Z.g4||[]).includes(k));if(L.length){const k=pickRnd(L);
      if(id==='x2'){Z.gold=(Z.gold||[]).concat([k]);out=tx('shop.ein_neues_2_feld_ist')}else if(id==='krone'){Z.crown2=(Z.crown2||[]).concat([k]);out=tx('shop.ein_neues_kronenfeld_ist')}else if(Math.random()<.2){Z.g4=(Z.g4||[]).concat([k]);out=tx('shop.glueck_gehabt_ein_4_feld_ist')}else out=tx('shop.leider_nichts_diesmal_kein_4')}}
  else if(id==='luck'){const L=luckPool();if(L.length){const k=pickRnd(L);if(state.phase==='play')state.hand.push(k);else state.discard.push(k);out=`${CARDS[k].icon} ${CARDS[k].name} kommt ${state.phase==='play'?tx('shop.auf_die_hand'):tx('shop.ins_deck_fuer_diesen_zoo')}.`}}
  syncCtx();return out||tx('shop.kein_platz_fuer_den_effekt')}
// Einsetzen aus der Ablage (i = Platz)
function umbUse(i,force){const inv=umbInv(),id=inv[i],U=UMB[id];if(!U||!umbOn())return;if(state.phase==='scoring'){Sfx.deny();return}
  const inShop=modal==='shop'||state.phase!=='play';if(U.t&&inShop){Sfx.deny();state.umbNote=tx('shop.setzt_du_auf_dem_spielfeld',{icon:U.icon,name:U.name});render();return}
  if(!force&&!umbOk(id)){state.umbAsk=i;render();return}state.umbAsk=null;
  if(!U.t||!umbOk(id)){inv.splice(i,1);const t=umbNow(id);state.umbNote=null;umbMsg([`${U.icon} ${U.name}`,t]);state.umbOpen=false;Sfx.till&&Sfx.till();saveSoon();render();return}
  state.umbT={i,id,step:0};state.umbOpen=false;state.selected=null;state.preview=null;state.info=null;Sfx.select();render()}
function umbCancel(){state.umbT=null;state.umbPick=null;state.umbPend=null;Sfx.select();render()}
function umbDone(t){const T=state.umbT,inv=umbInv();if(T){const U=UMB[T.id];inv.splice(T.i,1);umbMsg([`${U.icon} ${U.name}`,t])}state.umbT=null;state.umbPick=null;state.umbPend=null;state.undo=[];syncCtx();Sfx.build();saveSoon();render()}
// Klick aufs Spielfeld im Zielmodus
function umbClick(q,r){const T=state.umbT;if(!T)return false;const U=UMB[T.id],k=hk(q,r),idx=mkIndex(state.buildings),b=idx.get(k),blk=TERR.get(k)==='block';
  if(!ONBOARD.has(k)){Sfx.deny();return true}
  if(T.id==='vergr'&&T.step===1){const g=state.buildings.find(x=>x.id===T.b);if(!g||!growCells(g,idx).includes(k)){Sfx.deny();return true}state.umbPend={k};Sfx.select();render();return true} // 0.9902a: erst Vorschau
  if(U.t==='free'&&(b||blk)){Sfx.deny();return true}
  if(U.nat==='leer'&&TERR.get(k)||U.nat==='nur'&&!TERR.get(k)){Sfx.deny();return true} // 0.95a: Mehr Natur nur Felder ohne Natur, Naturfläche ändern nur bestehende
  if(U.t==='cell'&&b){Sfx.deny();return true}
  if((U.t==='geh'||U.t==='bld')&&(!b||CARDS[b.key].ms||(U.t==='geh'&&!isCat(b,'gehege')))){Sfx.deny();return true}
  if(T.id==='fels'||T.id==='abbau'||T.id==='aufst'){if(T.id==='aufst'&&(b.lvl||1)>=MAXLVL){state.umbPend={k,max:1};Sfx.deny();render();return true}state.umbPend={k};Sfx.select();render();return true} // 0.9902a: erst Vorschau, „✅ Einsetzen“ führt aus
  if(T.id==='vergr'){if(!growCells(b,idx).length){Sfx.deny();return true}T.step=1;T.b=b.id;Sfx.select();render();return true}
  if(T.id==='neu'){const src=K(b).hab,H=habsNow(),to=pickRnd(H);let n=0;for(const x of state.buildings){if(!isCat(x,'gehege')||CARDS[x.key].ms||K(x).hab!==src)continue;n++;if(to===src)continue;x.hab=to;if(to===CARDS[x.key].hab)delete x.hab}umbDone(to===src?tx('shop.ausgelost_alles_bleibt_wie_es',{label:HAB[to].label}):tx('shop.alle_gehege_sind_jetzt_gehege',{n:n,label:HAB[src].label,label2:HAB[to].label}));return true}
  if(U.n>1){const S=T.sel=T.sel||[],i=S.indexOf(k);if(i>=0)S.splice(i,1);else if(S.length<U.n)S.push(k);else{Sfx.deny();return true}Sfx.select();render();return true} // 0.87a: mehrere Felder wählen, „Fertig“ → Lebensraum
  if(U.pick==='hab'){state.umbPick={k,b:b?b.id:null};Sfx.select();render();return true}
  return true}
// 0.9902a: Umbau-Vorschau – ausgewähltes Ziel (state.umbPend) wird erst mit „✅ Einsetzen“ umgesetzt
function umbApply(){const T=state.umbT,P=state.umbPend;if(!T||!P||P.max){Sfx.deny();return}const k=P.k,b=mkIndex(state.buildings).get(k);state.umbPend=null;
  if(T.id==='vergr'){const g=state.buildings.find(x=>x.id===T.b);if(!g)return umbCancel();g.cells=g.cells.concat([k.split(',').map(Number)]);umbDone(tx('shop.ist_um_1_feld_gewachsen',{name:CARDS[g.key].name}));return}
  if(T.id==='fels'){if(TERR.get(k)==='block'){TERR.delete(k);state.terr=[...TERR];umbDone(tx('shop.der_felsen_ist_weg'))}else{TERR.set(k,'block');state.terr=[...TERR];umbDone(tx('shop.ein_felsen_steht_jetzt_hier'))}return}
  if(!b)return umbCancel();
  if(T.id==='abbau'){state.buildings=state.buildings.filter(x=>x!==b);state.deck.splice(Math.floor(Math.random()*(state.deck.length+1)),0,b.key);umbDone(tx('shop.ist_abgebaut_die_karte_ist',{name:CARDS[b.key].name}));return}
  if(T.id==='aufst'){if((b.lvl||1)>=MAXLVL){Sfx.deny();return}b.lvl=(b.lvl||1)+1;umbDone(tx('shop.ist_jetzt_stufe',{name:CARDS[b.key].name,w:['','I','II','III'][b.lvl]}));return}}
// Simulation auf Kopien: Brett (neues Array, neue Objekte), Gelände (eigene Map, TERR nur in try/finally getauscht)
function umbSim(id,o){const bs=state.buildings.map(b=>Object.assign({},b,{cells:b.cells.map(c=>c.slice())})),tr=new Map(TERR);let tid=null;
  const byK=k=>{const ix=mkIndex(bs);return ix.get(k)};
  if(id==='aufst'){const b=byK(o.k);if(b){b.lvl=(b.lvl||1)+1;tid=b.id}}
  else if(id==='abbau'){const b=byK(o.k);if(b)bs.splice(bs.indexOf(b),1)}
  else if(id==='vergr'){const b=bs.find(x=>x.id===o.b);if(b){b.cells.push(o.k.split(',').map(Number));tid=b.id}}
  else if(id==='fels'){if(tr.get(o.k)==='block')tr.delete(o.k);else tr.set(o.k,'block')}
  else if(id==='habw'){const b=bs.find(x=>x.id===o.b);if(b){b.hab=o.h;if(o.h===CARDS[b.key].hab)delete b.hab;tid=b.id}}
  else if(id==='natur'||id==='natur3'){for(const k of o.ks){if(o.h)tr.set(k,o.h);else tr.delete(k)}}
  const T0=TERR;let r1;TERR=tr;try{r1=scoreZoo(bs)}finally{TERR=T0}const r0=scoreZoo(state.buildings.slice());
  const s0=tid!=null?r0.steps.find(x=>x.id===tid):null,s1=tid!=null?r1.steps.find(x=>x.id===tid):null;return{d0:r0.total,d1:r1.total,b0:s0,b1:s1,tid}}
const umbDelta=v=>`<b class="${v<0?'umbneg':'umbpos'}">${v<0?'−':'+'}${fmt(Math.abs(v))}</b>`;
function umbPrevHtml(R){if(!R)return'';const b=R.b0&&R.b1?`<p class="umbpv">B ${fmt(Math.round(R.b0.a))} → ${fmt(Math.round(R.b1.a))} · N ${fmt(Math.round(R.b0.s))} → ${fmt(Math.round(R.b1.s))}</p>`:'';
  return`<div class="umbprev">${b}<p class="umbpv">${tx('shop.zoo_pro_tag_jetzt_danach',{fmt:fmt(R.d0),fmt2:fmt(R.d1),umbDelta:umbDelta(R.d1-R.d0)})}</p></div>`}
const umbSelOverlay=()=>{const S0=state&&state.umbT&&state.umbT.sel,PK=state&&state.umbT&&state.umbPend&&state.umbPend.k,S=(S0||[]).concat(PK&&!(S0||[]).includes(PK)?[PK]:[]);if(!S.length)return'';return S.map(k=>{const[x,y]=px(...k.split(',').map(Number));return`<polygon class="umbsel" points="${hexPts(x,y,SZ*.86)}" pointer-events="none"/>${k===PK?'':`<text class="tic" x="${x}" y="${y}">🌿</text>`}`}).join('')}; // 0.87a; 0.9902a: auch das gewählte Umbau-Ziel
function umbHab(h){const P=state.umbPick,T=state.umbT;if(!P||!T)return;if(T.id==='natur'||T.id==='natur3'){const ks=P.ks||[P.k];for(const k of ks){if(h)TERR.set(k,h);else TERR.delete(k)}state.terr=[...TERR];const m=ks.length>1;umbDone(h?(m?tx('shop.felder_sind_jetzt',{length:ks.length,label:HAB[h].label}):tx('shop.das_feld_ist_jetzt',{label:HAB[h].label})):(m?tx('shop.die_naturflaechen_sind_weg'):tx('shop.die_naturflaeche_ist_weg')))}
  else{const b=state.buildings.find(x=>x.id===P.b);if(!b)return umbCancel();b.hab=h;if(h===CARDS[b.key].hab)delete b.hab;umbDone(tx('shop.zaehlt_jetzt_als_gehege',{name:CARDS[b.key].name,label:HAB[h].label}))}}
// Hand-Ziel: Karte tauschen
function umbHand(hi){const T=state.umbT;if(!T||T.id!=='tausch')return false;const k=state.hand[hi],c=CARDS[k];if(!c||c.ms){Sfx.deny();return true}
  const L=Object.keys(CARDS).filter(x=>{const d=CARDS[x];return x!==k&&d.cat===c.cat&&!x.includes('^')&&!x.includes('~')&&!d.ms&&!isLocked(x)&&(!d.hab||habsNow().includes(d.hab))&&(!d.rq||habsNow().includes(d.rq))});if(!L.length){Sfx.deny();return true}
  const n=pickRnd(L),run=runOf();state.hand[hi]=n;if(run){const j=run.deck.indexOf(k);if(j>=0)run.deck[j]=n}umbDone(tx('shop.auch_im_deck',{icon:c.icon,name:c.name,icon2:CARDS[n].icon,name2:CARDS[n].name}));return true}
// Anzeige: Knopf, Ablage, Zielhinweis
// 0.89a: Umbau-Detail-Fenster vor dem Einsetzen (Symbol, Name, Text, Hinweise; „✅ Einsetzen“ / „Abbrechen“)
function umbConfHtml(){const C=state.umbConf,id=C&&umbInv()[C.i];if(!C||id!==C.id||!UMB[id])return'';const U=UMB[id],inShop=modal==='shop'||state.phase!=='play',field=!!U.t&&inShop,ask=!field&&!umbOk(id);
  return`<div class="wpi">${U.icon}</div><h3>${U.name}</h3><p class="wpr">${U.text}</p>${field?`<p class="wph">${tx('shop.diesen_umbau_setzt_du_auf_dem')}</p>`:ask?`<p class="wph">${tx('shop.kein_platz_trotzdem_einsetzen')}</p>`:U.t?`<p class="wph">${tx('shop.danach_waehlst_du_das_ziel')}</p>`:`<p class="wph">${tx('shop.wirkt_sofort_und_ist_danach')}</p>`}
    <div class="shopbar" style="justify-content:center"><button class="btn sub" data-umbcx="1">${tx('shop.abbrechen')}</button><button class="btn main" data-bpok ${field?'disabled':''}>✅ Einsetzen</button></div>`}
function umbConfOk(){const C=state.umbConf;state.umbConf=null;if(!C||umbInv()[C.i]!==C.id){render();return}umbUse(C.i,true)}
function umbTrayHtml(shop){const inv=umbInv();return`<div class="umbtray ${shop?'inshop':''}">${inv.map((id,i)=>{const U=UMB[id],ask=state.umbAsk===i;return`<button class="ub" data-umbuse="${i}" title="${U.text}"><span class="ti">${U.icon}</span><span class="nm">${U.name}</span><span class="tv">${ask?tx('shop.kein_platz_trotzdem'):shop&&U.t?tx('shop.nur_auf_dem_spielfeld'):'einsetzen'}</span></button>`}).join('')}${Array.from({length:Math.max(0,UMBMAX-inv.length)},()=>'<span class="ub empty">＋ frei</span>').join('')}</div>${state.umbNote?`<p class="umbnote">${state.umbNote}</p>`:''}`}
function umbHintHtml(){const T=state.umbT;if(!T)return'';const U=UMB[T.id];
  if(state.umbPick){const P=state.umbPick,H=habsNow(),sel=P.h!==undefined?P.h:undefined,o=h=>T.id==='habw'?{b:P.b,h}:{ks:P.ks||[P.k],h},pv=h=>{try{const R=umbSim(T.id,o(h));return umbDelta(R.d1-R.d0)}catch(e){return''}};
    const opt=(h,lab)=>`<button class="btn ${sel===h?'main':'sub'}" data-umbhab="${h||''}">${lab}<small class="umbhd">${pv(h)}</small></button>`;let R=null;if(sel!==undefined)try{R=umbSim(T.id,o(sel))}catch(e){}
    return`<h3>${U.icon} ${U.name}</h3><p class="hint">${tx('shop.welcher_lebensraum_die_zahl')}</p><div class="umbhabs">${H.map(h=>opt(h,`${HAB[h].icon} ${HAB[h].label}`)).join('')}${T.id==='natur'?opt(null,tx('shop.keine_naturflaeche')):''}</div>${umbPrevHtml(R)}<div class="umbhabs"><button class="btn main" data-umbok="1" ${sel===undefined?'disabled':''}>✅ Einsetzen</button><button class="btn sub" data-umbx="1">${tx('shop.abbrechen')}</button></div>`}
  if(state.umbPend&&['fels','abbau','aufst','vergr'].includes(T.id)){const P=state.umbPend;if(P.max)return`<h3>${U.icon} ${U.name}</h3><p class="hint">${tx('shop.das_ist_schon_stufe_iii')}</p><button class="btn sub" data-umbx="1">${tx('shop.abbrechen')}</button>`;
    let R=null;try{R=umbSim(T.id,T.id==='vergr'?{b:T.b,k:P.k}:{k:P.k})}catch(e){}return`<h3>${U.icon} ${U.name}</h3><p class="hint">${tx('shop.vorschau_ein_anderes_ziel')}</p>${umbPrevHtml(R)}<div class="umbhabs"><button class="btn main" data-umbok="1">✅ Einsetzen</button><button class="btn sub" data-umbx="1">${tx('shop.abbrechen')}</button></div>`}
  const w={free:tx('shop.ein_freies_feld'),cell:tx('shop.einen_felsen_oder_ein_freies'),geh:tx('shop.ein_gehege'),bld:tx('shop.ein_gehege_oder_gebaeude'),hand:tx('shop.eine_karte_in_deiner_hand')}[U.t]||'';
  if(U.n>1){const n=(T.sel||[]).length;return`<h3>${U.icon} ${U.name}</h3><p class="hint">${tx('shop.tippe_bis_zu_an_nochmal',{n:U.n,w:U.nat==='nur'?tx('shop.unbebaute_naturflaechen'):U.nat==='leer'?tx('shop.freie_felder_ohne_natur'):tx('shop.freie_felder'),text:U.text})}</p><p class="hint">${tx('shop.gewaehlt_von',{n:n,n2:U.n})}</p><div class="umbhabs"><button class="btn main" data-umbfin="1" ${n?'':'disabled'}>${tx('shop.fertig')}</button><button class="btn sub" data-umbx="1">${tx('shop.abbrechen')}</button></div>`}
  return`<h3>${U.icon} ${U.name}</h3><p class="hint">${T.id==='vergr'&&T.step===1?tx('shop.tippe_jetzt_ein_freies_feld'):`${tx('shop.tippe')} `+w+' an.'} ${U.text}</p><button class="btn sub" data-umbx="1">${tx('shop.abbrechen')}</button>`}
// Klicks rund um Umbauten (Kartenleiste, Info-Kasten, Shop)
document.addEventListener('click',e=>{const t=e.target.closest('[data-umbuse],[data-umbhab],[data-umbok],[data-umbx],[data-umbfin],[data-umbtake],[data-umbrep],[data-umbskip],#btnUmb');if(!t||!state)return;
  if(t.id==='btnUmb'){if(!umbOn()||state.phase!=='play'){Sfx.deny();return}state.umbOpen=!state.umbOpen;state.umbAsk=null;state.umbNote=null;Sfx.select();render();return}
  const d=t.dataset;e.stopPropagation();
  if(d.umbuse!=null){const i=+d.umbuse;if(!UMB[umbInv()[i]])return;state.umbConf={i,id:umbInv()[i]};state.umbAsk=null;Sfx.select();render();return} // 0.89a: erst Detail-Fenster, „Einsetzen“ löst aus
  if(d.umbhab!=null){if(state.umbPick){state.umbPick.h=d.umbhab||null;Sfx.select();render()}return} // 0.9902a: erst wählen (Vorschau), dann Einsetzen
  if(d.umbok){if(state.umbPick&&state.umbPick.h!==undefined){umbHab(state.umbPick.h)}else if(state.umbPend)umbApply();else Sfx.deny();return}
  if(d.umbx){umbCancel();return}
  if(d.umbfin){const T=state.umbT;if(!T||!(T.sel||[]).length){Sfx.deny();return}state.umbPick={ks:T.sel.slice()};Sfx.select();render();return}
  if(d.umbtake){const inv=umbInv();if(inv.length>=UMBMAX){state.umbRep=d.umbtake;Sfx.select();render();return}inv.push(d.umbtake);state.umbOpts=null;state.shopSub=null;Sfx.win();saveSoon();render();return}
  if(d.umbrep!=null){const inv=umbInv();inv[+d.umbrep]=state.umbRep;state.umbRep=null;state.umbOpts=null;state.shopSub=null;Sfx.win();saveSoon();render();return}
  if(d.umbskip){state.umbRep=null;state.umbOpts=null;state.shopSub=null;Sfx.select();render();return}},true);
/* ---------- start screen: choose the park ---------- */
function mapPreviewSvg(m,mk){return withRot(false,()=>{const[x0,y0,x1,y1]=bbox(m.cells),p=SZ+1;let g='';const gold=new Set(mk&&mk.gold||[]),ek=mk&&mk.entry?hk(...mk.entry):null,hs=mk&&mk.half;
  for(const[q,r]of m.cells){const[x,y]=px(q,r),k=hk(q,r),t=m.terr.get(k);g+=`<polygon class="mp ${t||'g'}" points="${hexPts(x,y,SZ*.93)}"/>`;
    if(gold.has(k))g+=`<polygon points="${hexPts(x,y,SZ*.8)}" fill="#ffd16655" stroke="#ffd166" stroke-width="1.4"/><text x="${x}" y="${y}" font-size="5.5" font-weight="900" fill="#fff" stroke="#3a2a00" stroke-width=".5" paint-order="stroke" text-anchor="middle" dominant-baseline="central">×2</text>`;
    if(mk&&mk.crown===k)g+=`<polygon points="${hexPts(x,y,SZ*.8)}" fill="#b06cff55" stroke="#b06cff" stroke-width="1.4"/><text x="${x}" y="${y}" font-size="7" text-anchor="middle" dominant-baseline="central">👑</text>`;
    if(hs&&!halfOk({side:hs,mid:halfMid(m.cells)},q,r))g+=`<polygon points="${hexPts(x,y,SZ*.93)}" fill="#0009" pointer-events="none"/>`;
    if(ek===k)g+=`<polygon points="${hexPts(x,y,SZ*.8)}" fill="#ffffff44" stroke="#fff" stroke-width="1.4"/><text x="${x}" y="${y}" font-size="7" text-anchor="middle" dominant-baseline="central">🚪</text>`}
  return`<svg viewBox="${x0-p} ${y0-p} ${x1-x0+2*p} ${y1-y0+2*p}" aria-hidden="true">${g}</svg>`})}

/* ---------- tutorial slideshow ---------- */
function tutSlides(){return withRot(false,()=>{
  const at=(ox,oy,q,r)=>{const[x,y]=px(q,r);return[ox+x,oy+y]};
  const grass=(ox,oy,list)=>list.map(([q,r])=>{const[x,y]=at(ox,oy,q,r);return`<polygon class="tt-grass" points="${hexPts(x,y,SZ*.9)}"/>`}).join('');
  const shp=(ox,oy,cells,cls,icon,extra='')=>{const[cx,cy]=centroid(cells);return`<g transform="translate(${ox},${oy})"><g class="${cls} ${extra}">${shapeSvg(cells)}</g><text class="tt-ic ${cells.length>1?'big':''}" x="${cx}" y="${cy}">${icon}</text></g>`};
  const terr=(ox,oy,q,r,h,icon)=>{const[x,y]=at(ox,oy,q,r),pts=hexPts(x,y,SZ*.9);return`<polygon class="tt-terr ${h}" points="${pts}"/>${h!=='block'?`<polygon fill="url(#pt-${h})" points="${pts}"/>`:''}${icon&&h==='block'?`<text class="tt-ic sm" x="${x}" y="${y}">${icon}</text>`:''}`};
  const badge=(x,y,lines,neg)=>{const w=Math.max(...lines.map(l=>l.t.length))*4.3+10,h=lines.length*9+5;
    return`<g transform="translate(${(x-w/2).toFixed(1)},${(y-h/2).toFixed(1)})"><rect class="tt-badge ${neg?'neg':''}" width="${w.toFixed(1)}" height="${h}" rx="4"/>${lines.map((l,i)=>`<text class="tt-bt ${l.c||''}" x="${(w/2).toFixed(1)}" y="${9+i*9}">${l.t}</text>`).join('')}</g>`};
  const box=(x,y,w,h,cls,label,val)=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text class="tt-lab ${cls}" x="${x+w/2}" y="${y+11}">${label}</text><text class="tt-val ${cls}" x="${x+w/2}" y="${y+h-8}">${val}</text>`;
  const card=(x,y,icon,name,col,sel)=>`<g transform="translate(${x},${y})"><rect class="tt-card ${sel?'sel':''}" width="40" height="52" rx="5"/><rect width="40" height="5" rx="2" style="fill:${col}"/><text class="tt-ic" x="20" y="21" style="font-size:15px">${icon}</text><text class="tt-cn" x="20" y="40">${name}</text></g>`;
  const arrow=(x1,y1,x2,y2,bend=-18)=>`<path class="tt-arrow" d="M${x1},${y1} Q${(x1+x2)/2},${Math.min(y1,y2)+bend} ${x2},${y2}" marker-end="url(#tta)"/>`;
  const link=(a,b,neg)=>`<line class="tt-link ${neg?'neg':''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  const t=(x,y,txt,cls='')=>`<text class="tt-t ${cls}" x="${x}" y="${y}">${txt}</text>`;
  const btn=(x,y,w,txt,cls='')=>`<rect class="tt-btn ${cls}" x="${x}" y="${y}" width="${w}" height="17" rx="5"/><text class="tt-bt2 ${cls}" x="${x+w/2}" y="${y+11.5}">${txt}</text>`;
  const svg=inner=>`<svg viewBox="0 0 240 124" role="img"><defs><marker id="tta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="tt-gold"/></marker></defs>${inner}</svg>`;
  const spf=(ox,oy,q,r,txt,col)=>{const[x,y]=at(ox,oy,q,r);return`<polygon points="${hexPts(x,y,SZ*.8)}" fill="${col}44" stroke="${col}" stroke-width="1.3" stroke-dasharray="2 1.5"/><text class="tt-ic sm" style="opacity:1;font-size:7px;fill:#fff;font-weight:700" x="${x}" y="${y}">${txt}</text>`};
  const G7=[[0,0],[1,0],[-1,0],[0,-1],[1,-1],[0,1],[-1,1]];
  const W=[[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,-1],[0,-1],[1,-1],[2,-1],[-2,1],[-1,1],[0,1],[1,1]];
  return[
  {title:tx('shop.das_ziel'),text:tx('shop.jeden_abend_zahlt_dein_ganzer'),
   svg:svg(box(16,14,58,44,'tt-a','BESUCHER','12')+t(86,42,'×','big')+box(98,14,58,44,'tt-s','NATUR','8')+t(168,42,'=','big')+box(180,14,46,44,'tt-tot','TAG','96')
     +`<rect class="tt-bar" x="16" y="78" width="210" height="9" rx="4.5"/><rect class="tt-barfill" x="16" y="78" width="132" height="9" rx="4.5"/>`+t(16,102,tx('shop.saison_380'),'l')+t(226,102,tx('shop.ziel_600'),'r')+t(121,118,tx('shop.jede_nacht_kommen_die'),'m'))},
  {title:tx('shop.karten_bauen'),text:tx('shop.ziehe_eine_karte_aufs'),
   svg:svg(card(14,22,'🦒',tx('shop.giraffen'),'var(--h-savanne)',true)+`<g>${[0,1,2].map(i=>`<circle class="tt-gold" cx="${40+i*-6+8}" cy="30" r="1.8"/>`).join('')}</g>`+arrow(58,40,118,50)
     +grass(160,56,W)+shp(160,56,[[-1,0],[0,0],[0,1]],'hab-savanne','🦒','tt-ghost')
     +t(34,98,tx('shop.baupunkte'),'m')+`${[0,1,2,3].map(i=>`<circle class="${i<4?'tt-gold':''}" cx="${18+i*11}" cy="108" r="4"/>`).join('')}`+btn(122,98,52,'↻ Drehen')+btn(180,98,46,tx('shop.bauen'),'gold'))},
  {title:tx('shop.nachbarn_zaehlen'),text:tx('shop.viele_karten_bekommen_boni'),
   svg:svg(grass(120,74,W)+shp(120,74,[[-2,0],[-1,0]],'cat-attr','🐬')+shp(120,74,[[0,0]],'cat-essen','🍿')+shp(120,74,[[1,0]],'hab-wald','🐒')
     +link(at(120,74,-1.5,0),at(120,74,0,0))+link(at(120,74,1,0),at(120,74,0,0),true)
     +badge(at(120,74,0,0)[0],at(120,74,0,0)[1]-26,[{t:'1 B · 0 N',c:'b'},{t:'+5 B  −1 N',c:''}])
     +t(66,116,tx('shop.delfinshow_5_b'),'m')+t(176,116,tx('shop.gehege_daneben_1_n'),'m'))},
  {title:tx('shop.lebensraeume_und_gelaende'),text:tx('shop.gehege_mit_gleichem'),
   svg:svg(grass(44,60,[[0,0],[1,0],[0,-1],[-1,1]])+shp(44,60,[[0,0]],'hab-savanne','🦓')+shp(44,60,[[1,0]],'hab-savanne','🦒')+badge(at(44,60,.5,0)[0],30,[{t:'+1 B',c:'a'}])+t(52,100,'gleicher','m')+t(52,110,tx('shop.lebensraum'),'m')
     +grass(126,60,[[0,-1],[1,-1],[-1,1]])+terr(126,60,0,0,'wasser','')+terr(126,60,1,0,'wasser','💧')+shp(126,60,[[0,0]],'hab-wasser','🐧','tt-onterr')+badge(at(126,60,0,0)[0],32,[{t:'+1 N',c:'s'}])+t(134,100,tx('shop.wasser_flaeche'),'m')+t(134,110,tx('shop.nur_wasser_gehege'),'m')
     +terr(206,60,0,0,'block','🪨')+`<path class="tt-x" d="M198,52L214,68M214,52L198,68"/>`+t(206,100,tx('shop.felsen'),'m')+t(206,110,tx('shop.nicht_bebaubar'),'m'))},
  {title:tx('shop.besondere_tiere'),text:tx('shop.ein_roter_punkt_markiert_die'),
   svg:svg(grass(84,64,[[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,-1],[1,-1],[2,-1]])+shp(84,64,[[-1,0],[0,0]],'hab-wald','🐼')
     +`<circle class="tt-rl" cx="${at(84,64,-1,0)[0]-5.5}" cy="${at(84,64,-1,0)[1]-4}" r="2.4"/>`+shp(84,64,[[1,0]],'cat-schutz','🩺')
     +link(at(84,64,-.5,0),at(84,64,1,0))+badge(at(84,64,1,0)[0],at(84,64,1,0)[1]-24,[{t:'0 B · 2 N',c:'b'},{t:'+2 N',c:'s'}])
     +`<circle class="tt-rl" cx="168" cy="30" r="3.2"/>`+t(176,33,tx('shop.rote_liste'),'l')
     +t(162,54,'🩺 Tierarztpraxis  +2 N','l')+t(162,68,'🥚 Zuchtstation','l')+t(162,82,tx('shop.eu_fonds_shop'),'l')
     +t(84,112,tx('shop.panda_neben_tierarzt'),'m'))},
  {title:tx('shop.tag_beenden'),text:tx('shop.mit_tag_beenden_wird'),
   svg:svg(grass(56,62,G7)+shp(56,62,[[0,0]],'hab-wasser','🐧')+shp(56,62,[[1,0]],'cat-schutz','🌳')+shp(56,62,[[-1,1]],'cat-essen','🍦')
     +`<text class="tt-float a" x="56" y="44">+4 B</text><text class="tt-float s" x="76" y="38" style="animation-delay:.5s">+3 N</text>`+btn(28,100,62,tx('shop.tag_beenden'))
     +arrow(112,62,140,62,-4)+card(156,34,'🦦',tx('shop.otter'),'var(--h-wasser)')+card(184,26,'🍿',tx('shop.popcorn'),'var(--c-essen)',true)+t(190,108,tx('shop.1_aus_2_je_gebauter_karte'),'m'))},
  {title:tx('shop.wiederholen_oder_ausbauen'),text:tx('shop.eine_zweite_gleiche_anlage'),
   svg:svg(grass(50,58,[[0,0],[1,0],[0,1],[1,-1]])+shp(50,58,[[0,0]],'hab-wald','🐒')+shp(50,58,[[1,0]],'hab-wald','🐒')+t(at(50,58,1,0)[0],at(50,58,1,0)[1]+7.5,'2×','ink')
     +badge(at(50,58,1,0)[0],30,[{t:'nur ×0,75',c:'n'}],true)+t(58,106,tx('shop.neu_bauen'),'m')+t(120,62,'oder','m')
     +grass(186,58,[[0,0],[1,0],[-1,0],[0,1]])+shp(186,58,[[0,0]],'hab-wald','🐒','tt-up')+`<text class="tt-star" x="186" y="47">★</text>`
     +badge(186,24,[{t:tx('shop.stufe_ii'),c:'b'},{t:'+1 B  +1 N',c:''}])+t(186,96,'ausbauen','m')+t(186,108,tx('shop.gleiche_kosten'),'m'))},
  {title:tx('shop.geld_und_shop'),text:tx('shop.jeder_tag_bringt_ein_festes'),
   svg:svg(`<circle class="tt-coin" cx="40" cy="44" r="22"/><text class="tt-ic" x="40" y="45" style="font-size:22px">🪙</text>`
     +t(40,84,tx('shop.6_je_tag'),'a')+t(40,96,tx('shop.1_je_gastro'),'a')+t(40,108,tx('shop.loehne_2'),'m')
     +`<g transform="translate(92,16)"><rect class="tt-card" width="66" height="84" rx="6"/><text class="tt-kind" x="33" y="12">${tx('shop.foerderprogramm')}</text><text class="tt-ic" x="33" y="32" style="font-size:16px">🌾</text><text class="tt-cn" x="33" y="50">${tx('shop.savannen')}</text><text class="tt-cn" x="33" y="58">${tx('shop.patenschaft')}</text><text class="tt-price" x="33" y="76">🪙 50</text></g>`
     +`<g transform="translate(166,16)"><rect class="tt-card" width="66" height="84" rx="6"/><text class="tt-kind" x="33" y="12">WERBUNG</text><text class="tt-ic" x="33" y="32" style="font-size:16px">📺</text><text class="tt-cn" x="33" y="50">${tx('shop.tv_spot')}</text><text class="tt-cn" x="33" y="58">×1,3 B</text><text class="tt-price" x="33" y="76">🪙 28</text></g>`
     +t(162,116,tx('shop.preise_steigen_jede_saison'),'m'))},
  {title:tx('shop.jahreszeiten_und_helfer'),text:tx('shop.erreichst_du_ein_ziel_frueher'),
   svg:svg([['🌱',tx('shop.fruehling')],['☀️',tx('shop.sommer')],['🍂',tx('shop.herbst')],['❄️',tx('shop.winter')]].map(([i,n],k)=>`<rect class="tt-chip ${k===3?'w':''}" x="${10+k*56}" y="14" width="52" height="40" rx="8"/><text class="tt-ic" x="${36+k*56}" y="30" style="font-size:14px">${i}</text><text class="tt-cn lt" x="${36+k*56}" y="47">${n}</text>`).join('')
     +t(120,72,tx('shop.ziel_frueh_erreicht_5_je'),'gold')
     +btn(14,90,40,'↶')+btn(62,90,86,'🚚 Umziehen · 1 BP')+btn(156,90,70,tx('shop.menue')))},
  {title:tx('shop.zoolatro_sonderfelder'),text:tx('shop.auf_dem_gelaende_liegen_drei'),
   svg:svg(grass(120,66,W)+spf(120,66,-1,0,'×2','#ffd166')+spf(120,66,1,-1,'👑','#b06cff')+shp(120,66,[[0,0]],'hab-wald','🐒')+badge(at(120,66,-1,0)[0],at(120,66,-1,0)[1]+24,[{t:tx('shop.zaehlt_doppelt'),c:''}])+badge(at(120,66,1,-1)[0]+22,at(120,66,1,-1)[1]-22,[{t:tx('shop.1_3_b_mit_4_feldern'),c:''}]))},
  {title:tx('shop.zoolatro_veredelungen_und'),text:tx('shop.veredelte_karten_gold_1_2'),
   svg:svg(grass(120,66,W)+shp(120,66,[[-2,0]],'hab-wasser','🐧')+shp(120,66,[[-1,0],[0,0]],'hab-wasser','🦭')+shp(120,66,[[1,0]],'hab-wasser','🐢')+shp(120,66,[[0,-1],[1,-1]],'hab-wasser','🦩')+t(at(120,66,-0.5,0)[0]+9,at(120,66,0,0)[1]-9,'🪙')+badge(120,at(120,66,0,1)[1]+14,[{t:tx('shop.4_wasser_gehege_zusammen'),c:'b'},{t:tx('shop.1_1_natur_fuer_den_zoo'),c:''}]))},
  {title:tx('shop.zoolatro_auflage_und_winter'),text:tx('shop.jeder_zoo_hat_eine_auflage'),
   svg:svg(grass(120,62,W)+shp(120,62,[[-1,0]],'cat-essen','🍿')+shp(120,62,[[0,0],[1,0]],'hab-wasser','🦭')+t(at(120,62,-1,0)[0]-6,at(120,62,-1,0)[1]-7,'❄️')+badge(at(120,62,-1,0)[0]-6,at(120,62,-1,0)[1]+24,[{t:tx('shop.zaehlt_selbst_nicht'),c:'b'},{t:'gibt +2 B weiter',c:''}])+badge(at(120,62,2,-1)[0]+6,at(120,62,2,-1)[1]-20,[{t:'💸 +1 BP',c:''}]))},
  ]})}

/* ---------- modals ---------- */
const haveTxt=(nd,d)=>nd||d?[nd?tx('shop.im_deck',{nd:nd}):'',d?`gebaut: ${d}×`:''].filter(Boolean).join(' · '):tx('shop.neu_fuer_dich');
const inDeckN=k=>cnt([...state.hand,...state.deck,...state.discard],x=>x===k);
function offerCard(k,i){const c=CARDS[k],d=cnt(state.buildings,b=>sameArt(b.key,k)),nd=inDeckN(k),rg=rgOf(c.rar);return`<button class="ocard${tutDraft()?(i?' tutno':' tutgo'):''}${rg?' '+rg:''}${c.cat==='verst'?' vst':''}" data-pick="${i}">${glzHtml(rg,i||0)}
  <span class="band" style="background:${colOf(c)}">${metaTxt(c)}${rg?' · '+rgName(rg):''}${habIcs(c)?' '+habIcs(c):''}${catDotHtml(c)} · ${costTxt(k)}</span>
  <span class="ic">${icB(c)}</span>${miniShape(k)}<span class="nm">${c.name}</span>${c.cat==='verst'?`<span class="vtag">${tx('shop.promi_verstaerker')}</span><span class="vval">${vstVal(c)}</span>`:`<span class="st"><span class="a">${c.a} B</span><span class="s">${c.s} N</span></span>`}
  ${c.ed?`<span class="edl">${EDS[c.ed].icon} ${EDS[c.ed].name}: ${EDS[c.ed].text}</span>`:''}<span class="scopes">${scopeOf(c)}</span><span class="tx">${fxHtml(c)}</span>${perkN(k)?`<span class="rar">🏅 ${perkN(k)}× verbessert</span>`:''}${c.cat==='verst'?`<span class="rar" style="color:#d26a00">${tx('shop.verstaerker_zaehlt_selbst',{w:vNew(k)?' · ✨ Neu':''})}</span>`:''}${c.tags.includes('einmalig')?`<span class="rar">${tx('shop.einmalig_im_zoo')}</span>`:''}${c.tags.includes('bedroht')&&!TUTNOW&&!kampAus('rote_liste')?`<span class="rar" style="color:#c0392b">${tx('shop.rote_liste_2')}</span>`:''}<span class="rar" style="color:${nd||d?'#c0392b':'#2e7d32'}">${haveTxt(nd,d)}</span>${c.cat==='gehege'&&state.buildings.some(b=>sameArt(b.key,k)&&(b.lvl||1)<MAXLVL)?'<span class="rar">ausbaubar</span>':''}${c.rar!=='gewöhnlich'&&!rg?`<span class="rar">${rarLabel(c)}</span>`:''}</button>`}
function pileHtml(keys){if(!keys.length)return'<em>leer</em>';const m={};keys.forEach(k=>m[k]=(m[k]||0)+1);
  return Object.keys(m).sort((a,b)=>CARDS[a].name.localeCompare(CARDS[b].name,'de')).map(k=>`<span style="border-left-color:${colOf(CARDS[k])}">${CARDS[k].icon} ${CARDS[k].name}${m[k]>1?' ×'+m[k]:''}</span>`).join('')}
let helpOpen=false;
// 0.62a: Übersicht der Eigenschaften und ihrer Wechselwirkungen
function traitsMapHtml(){const N=(ic,t,cl)=>`<span class="tmn ${cl||''}"><b>${ic}</b>${t}</span>`,R=(a,lab,b,note)=>`<div class="tmr">${a}<span class="tma"><small>${lab}</small><i></i></span>${b}</div>${note?`<p class="tmx">${note}</p>`:''}`;
  return`<h2>🔗 Eigenschaften</h2><p class="hint" style="margin:0">${tx('shop.wer_wirkt_auf_wen_die_symbole')}</p><div class="tmap">
  ${R(N('🦷',tx('shop.raubtier'),'bad'),tx('shop.stresst_direkt_daneben'),N('🐇',tx('shop.beute')))}
  ${R(N('🐇',tx('shop.beute_2_felder_entfernt'),'good'),'×1,4 je · bis ×2,25',N('🦷',tx('shop.raubtier')),tx('shop.revier_raubtiere_moegen_beute'))}
  ${R(N('🌳',tx('shop.naturschutz_daneben'),'good'),'×1,4 je · bis ×2,25',N('🐇',tx('shop.beute')),'🌿 <b>Versteck</b>')}
  ${R(N('🎉',tx('shop.trubel_daneben'),'bad'),'stresst',N('🙈',tx('shop.scheu')))}
  ${R(N('🤫',tx('shop.ruhig_daneben'),'good'),'×1,4 je · bis ×2,25',N('🙈',tx('shop.scheu')),tx('shop.ruhe_jedes_gastro_gebaeude'))}
  ${R(N('🎉',tx('shop.trubel_daneben'),'good'),'×1,4 je · bis ×2,25',N('🎭',tx('shop.showtier')),tx('shop.ruhig_zaehlt_nicht_die'))}
  ${R(N('🩺',tx('shop.tierarzt_daneben'),'good'),tx('shop.hebt_stress_auf'),N('😣','gestresst'),tx('shop.bei_scheuen_tieren_hilft_auch'))}
  </div><ul class="tml"><li>${tx('shop.stress_jedes_gestresste_tier')}</li><li>${tx('shop.bedroht_keine_wirkung_auf')}</li><li>${tx('shop.trubel_und_ruhig_tragen_nur')}</li></ul><button class="btn main big" id="mTrBack">${tx('shop.zurueck_zum_menue')}</button>`}
function helpHtml(){const rs=(()=>{try{const r=runOf();return r&&r.seed?r.seed:''}catch(e){return''}})();return`<h2>${tx('shop.menue_2')}</h2>${rs?`<p class="seedline">🌱 Seed: <b class="seedv">${rs}</b> <button class="btn sub" id="mSeed" style="padding:3px 10px">${tx('shop.kopieren')}</button></p>`:''}<button class="btn main big" id="mClose">▶ Weiterspielen</button>${(()=>{try{return!!kampRun()&&!!state}catch(e){return false}})()?`<div class="kmenu"><button class="btn sub big" id="mHomeK">${ktx('menu_home')}</button><button class="btn sub big" id="mKampU">${ktx('menu_kamp')}</button><small>${ktx('menu_gespeichert')}</small></div>`:''}
  ${(()=>{try{const r=runOf();return r&&!r.tut&&state&&state.mode==='camp'}catch(e){return false}})()?`<button class="btn sub" id="mRunCopy" style="align-self:center;padding:6px 14px">${tx('shop.lauf_kopieren')}</button>`:''}<div class="viewsel"><span>📐 Ansicht</span>${[['auto',tx('shop.automatisch')],['hoch',tx('shop.hochformat')],['quer',tx('shop.querformat')]].map(([k,t])=>`<button class="btn sub${(META.view||'auto')===k?' on':''}" data-view="${k}">${t}</button>`).join('')}</div><div class="menubtns"><button class="btn sub" id="mHome">${tx('shop.hauptmenue')}</button><button class="btn sub" id="mTut">${tx('shop.kurzuebersicht')}</button><button class="btn sub" id="mTraits">🔗 Eigenschaften</button><button class="btn sub" id="mNews">📜 Neuigkeiten</button><button class="btn sub" id="mRestart">${state&&(state.mode==='tut'||gRun())?tx('shop.tutorial_beenden'):state&&state.mode==='camp'?tx('shop.lauf_beenden'):tx('shop.neues_spiel')}</button></div>
  <div class="setrow"><span>${tx('shop.ton')}</span>${[[0,'🔊 An'],[1,'🔇 Aus']].map(([v,l])=>`<button class="chip2 ${(Sfx.muted?1:0)===v?'on':''}" data-mute="${v}">${l}</button>`).join('')}</div>
  <div class="setrow"><span>${tx('shop.neu_anfangen')}</span><button class="chip2" id="mReset">${tx('shop.alles_zuruecksetzen')}</button></div>
  <div class="setrow"><span title="${tx('shop.aus_keine_vorgerechneten')}">${tx('shop.vorschau_wirkungen_vorrechnen')}</span>${[[0,'An'],[1,tx('shop.aus')]].map(([v,l])=>`<button class="chip2 ${(META.pvOff?1:0)===v?'on':''}" data-pvm="${v}">${l}</button>`).join('')}</div>
  ${kampMenuHtml()}<div class="setrow"><span>${tx('shop.lebendige_gehege')}</span>${[[0,'an'],[1,'aus']].map(([v,l])=>`<button class="chip2 ${(META.liveOff?1:0)===v?'on':''}" data-livem="${v}">${l}</button>`).join('')}</div><div class="setrow"><span>${tx('shop.feedback_nach_dem_lauf')}</span>${[[0,'An'],[1,tx('shop.aus')]].map(([v,l])=>`<button class="chip2 ${(META.fbOff?1:0)===v?'on':''}" data-fbm="${v}">${l}</button>`).join('')}</div>
  ${META.dev?`<div class="setrow"><span>🌿 Spielfeld:</span>${[[0,'neu'],[1,'alt']].map(([v,l])=>`<button class="chip2 ${(META.oldBoard?1:0)===v?'on':''}" data-nbm="${v}">${l}</button>`).join('')}</div>
  <div class="setrow"><span>💥 Wucht:</span>${[['s','stark'],['n','normal']].map(([v,l])=>`<button class="chip2 ${(META.fxPow||'s')===v?'on':''}" data-pwm="${v}">${l}</button>`).join('')}</div>
  <div class="setrow"><span>${tx('shop.effekt_probe')}</span>${[[0,'an'],[1,'aus']].map(([v,l])=>`<button class="chip2 ${(META.fxOff?1:0)===v?'on':''}" data-fxm="${v}">${l}</button>`).join('')}</div>`:''}
  <div class="setrow"><span>${tx('shop.auszaehl_tempo')}</span>${[[0,tx('shop.normal')],[1,tx('shop.schnell')]].map(([v,l])=>`<button class="chip2 ${SCFAST===v?'on':''}" data-scf="${v}">${l}</button>`).join('')}</div>
  <div class="setrow"><span>${tx('shop.schiebe_tempo_im_zoom')}</span>${[[1.5,tx('shop.normal')],[2.25,tx('shop.schnell')],[3,tx('shop.sehr_schnell')]].map(([v,l])=>`<button class="chip2 ${PANSPEED===v?'on':''}" data-pan="${v}">${l}</button>`).join('')}</div>
  <button class="btn sub" id="mRules">${helpOpen?tx('shop.spielregeln_ausblenden'):tx('shop.spielregeln_anzeigen')}</button>
  ${helpOpen?`<ul>
  <li>${tx('shop.jeden_morgen_ziehst_du_5')}</li>
  <li>${tx('shop.karte_aufs_gelaende_ziehen')}</li>
  <li>${tx('shop.tag_beenden_uebrige')}</li>
  <li>${tx('shop.seltenheit_seltene_karten')}</li>
  <li>${tx('shop.gebaute_karten_sind')}</li>
  <li>${tx('shop.wiederholung_die_zweite')}</li>
  <li>${tx('shop.jahreszeiten_karten_manche')}</li>
  <li>${tx('shop.meilensteine_ab_verschiedenen',{n:MILE.wasser.n,n2:MILE.attr.n,n3:MILE.essen.n,n4:MILE.schutz.n,n5:MILE.bunt.n})}</li>
  <li>${tx('shop.stress_jedes_raubtier_loewen')}</li>
  <li>${tx('shop.pause_nach_jeder_auszaehlung')}</li>
  <li>${tx('shop.lebensraum_1_besucher_je')}</li>
  <li>${tx('shop.umziehen_gebautes_antippen')}</li><li>${tx('shop.abreissen_gebautes_antippen')}</li>
  <li>${tx('shop.ausbauen_ziehe_eine_gehege')}</li>
  <li>${tx('shop.bonus_karten_schaffst_du_alle')}</li>
  <li>${tx('shop.speicherplaetze_und')}</li>
  <li>${tx('shop.zoom_sitzt_in_einer_freien')}</li>

  <li>${tx('shop.zoolatro_zoo_um_zoo_wird_es')}</li>
  <li>${tx('shop.spezialisten_nur_zoolatro')}</li>
  <li>${tx('shop.neu_ziehen_einmal_pro')}</li>
  <li>${tx('shop.rueckgaengig_nimmt_bauen')}</li>
  <li>${tx('shop.einmalig_gehege_gebaeude_mit')}</li>
  <li>${tx('shop.rote_liste_roter_punkt')}</li>
  <li>${tx('shop.saisonende_sobald_das_ziel',{EARLY_BONUS:EARLY_BONUS})}</li>
  <li>${tx('shop.geld_jeder_tag_bringt_taler',{grund:GELD.grund,gastro_je:GELD.gastro_je,w:GELD.gastro_deckel,lohn:GELD.lohn,lohn_stufe3:GELD.lohn_stufe3,natur_bau:GELD.natur_bau})}</li>
  <li>${tx('shop.shop_nach_jeder_saison',{mappe:GELD.mappe,profi:GELD.profi,sack:GELD.sack,sack_plus:GELD.sack_plus})}</li><li>${tx('shop.glueck_0_92_gluecks_praegung')}</li><li>${tx('shop.freischalten_ueber_ziele')}</li>
  <li>${tx('shop.winter_savannen_und')}</li></ul>
  <div class="habrow">${Object.values(HAB).map(h=>`<span><i style="background:${h.col}"></i>${h.icon} ${h.label}</span>`).join('')}</div>
  <div class="habrow">${['attr','essen','schutz'].map(k=>`<span><i style="background:var(--paper);border:3px solid ${CAT[k].col}"></i>${CAT[k].label}</span>`).join('')}</div>`:''}`}
let mapCssDone=false;
// die Gelände-Stile gelten auch für die kleine Karte in der Profilwahl
function mapCss(){if(mapCssDone)return;mapCssDone=true;try{for(const sh of document.styleSheets){let rs;try{rs=[...sh.cssRules]}catch(e){continue}for(const r of rs)if(r.selectorText&&r.selectorText.includes('#board'))sh.insertRule(r.cssText.replace(/#board/g,'.zlmap svg'),sh.cssRules.length)}}catch(e){}}
let FSBACK=null;
function renderModal(){try{return renderModal0()}catch(e){logErr(`${tx('shop.fenster')} `+(modal||'-'),e);try{const root=$('modalRoot');root.innerHTML=`<div class="overlay"><div class="modal" role="dialog" aria-modal="true"><h2>⚠️ Fehler</h2><p>${tx('shop.dieses_fenster_konnte_nicht',{slice:String(e&&e.message||e).replace(/</g,'&lt;').slice(0,160)})}</p><p class="hint" style="color:var(--muted)">${tx('shop.bitte_ueber_das_menue_lauf')}</p><button class="btn sub" id="mErrCopy">${tx('shop.lauf_kopieren')}</button><button class="btn main" id="mErrClose">${tx('shop.schliessen')}</button></div></div>`;$('mErrCopy').onclick=()=>{try{const r=runOf();copyTxt(r?runText(r):errTxt(),$('mErrCopy'))}catch(e5){}};$('mErrClose').onclick=()=>{modal=null;try{renderAll()}catch(e2){root.innerHTML=''}}}catch(e4){}}}
function renderModal0(){const root=$('modalRoot'),se=state?seOf(state.season):null,inGame=!!state&&!screen;let h='',wide=false;
  if((!modal||modal==='zoo')&&inGame&&state.mode==='camp'&&state.phase==='play'){const r=runOf();if(r&&r.fsIntro)r.fsIntro=0}  // 0.79a: keine 3 Ziele je Lauf mehr, also auch keine Einblendung
  const kh=inGame?kampModalHtml():null;if(kh){h=kh;wide=false}
  else if(modal==='fsIntro'&&inGame){const r=runOf(),sl=activeSlot();h=`<h2>${tx('shop.freischalt_ziele_fuer_diesen')}</h2><p style="margin:0">${tx('shop.in_diesem_lauf_kannst_du',{length:r.fsPick.length})}</p>${fsRunHtml(r,sl)}<button class="btn main big" id="mFsIntroOk">${tx('shop.los_geht_s')}</button>`}
  else if(modal==='help')h=helpHtml();else if(modal==='traits')h=traitsMapHtml();
  else if(modal==='zoo'&&inGame){h=zooBoxHtml();wide=true}
  else if(modal==='prof'&&inGame&&profOn()){h=profHtml();wide=true}
  else if(modal==='mwarn'&&inGame){h=`<h2>${tx('shop.loehne_reichen_nicht')}</h2><p>${tx('shop.heute_abend_kommen_taler',{mwInc:state.mwInc,mwLohn:state.mwLohn,money:state.money})}</p><p class="hint" style="text-align:left">${tx('shop.wer_zuletzt_eingestellt_wurde')}</p><div class="shopbar"><button class="btn sub" id="mClose">${tx('shop.zurueck')}</button><button class="btn main" id="mEndAnyway">${tx('shop.trotzdem_beenden')}</button></div>`}
  else if(modal==='inspPick'&&inGame&&state.zl){h=`<h2>${tx('shop.der_winter_kommt_waehle_die')}</h2><p style="margin:0">${tx('shop.eine_der_beiden_gilt_fuer_den')}</p><div class="zboxes">${state.zl.inspOpts.map(i=>{const zz={...state.zl,insp:i};if(i==='hab')zz.inspHabs=habTop(state.buildings);return`<div class="zbox zi2"><span class="zi">${inspIcon(zz)}</span><div><b>${INSP[i].name}</b><span>${inspText(zz)}</span><button class="btn main" data-ipick="${i}" style="margin-top:8px;display:block">${tx('shop.diese_nehmen')}</button></div></div>`}).join('')}</div>`}
  else if(modal==='wetter'&&inGame&&state.zl){const Z=state.zl,O=Z.inspOpts&&!Z.inspPicked?Z.inspOpts:[Z.insp];h=`<h2>❄️ Wetterbericht</h2><p style="margin:0">${tx('shop.der_herbst_beginnt',{w:O.length>1?tx('shop.fuer_den_winter_sind_zwei'):tx('shop.fuer_den_winter_ist_angesagt')})}</p><div class="zboxes">${O.map(i=>{const zz={...Z,insp:i};return`<div class="zbox zi2"><span class="zi">${inspIcon(zz)}</span><div><b>${INSP[i].name}</b><span>${inspText(zz)}</span></div></div>`}).join('')}</div>${O.length===1?winterHitTxt():''}<p style="margin:0;color:var(--muted);font-size:13px">${tx('shop.du_hast_den_ganzen_herbst_um')}</p>${wSwapBtn()}<button class="btn main" id="mClose">${tx('shop.verstanden')}</button>`}
  else if(modal==='insp'&&inGame&&state.zl){h=`<h2>${tx('shop.winter_bedingung',{inspIcon:inspIcon(state.zl)})}</h2><div class="zboxes"><div class="zbox zi2"><span class="zi">${inspIcon(state.zl)}</span><div><b>${INSP[state.zl.insp].name}${inspStufeTag(state.zl.insp)}</b><span>${inspText(state.zl)}</span></div></div></div>${winterHitTxt()}${wSwapBtn()}<button class="btn main" id="mClose">${tx('shop.verstanden')}</button>`}
  else if(modal==='tut'){const sl=tutSlides(),i=Math.max(0,Math.min(tutIdx,sl.length-1)),S=sl[i];
    h=`<div class="tut"><div class="tuthead"><span>Tutorial · ${i+1} / ${sl.length}</span><button class="icbtn" id="mClose" aria-label="${tx('shop.tutorial_schliessen')}">✕</button></div>${S.svg}<h2>${S.title}</h2><p>${S.text}</p>
      <div class="dotsnav">${sl.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
      <div class="shopbar"><button class="btn sub" id="tPrev" ${i?'':'disabled'}>${tx('shop.zurueck_2')}</button><button class="btn main" id="tNext">${i<sl.length-1?tx('shop.weiter_2'):tx('shop.los_geht_s_2')}</button></div></div>`}
  else if(modal==='restart')h=state.mode==='camp'?`<h2>${tx('shop.lauf_beenden_2')}</h2><p>${tx('shop.der_zoolatro_lauf_endet_hier',{zoo:state.zoo,w:state.zoo===1?'':'s'})}</p><div class="shopbar"><button class="btn sub" id="mClose">${tx('shop.abbrechen')}</button><button class="btn main" id="mRestartYes">${tx('shop.ja_lauf_beenden')}</button></div>`
    :`<h2>${tx('shop.neues_spiel_starten')}</h2><p>${tx('shop.dein_aktueller_zoo_dein_deck')}</p><div class="shopbar"><button class="btn sub" id="mClose">${tx('shop.abbrechen')}</button><button class="btn main" id="mRestartYes">${tx('shop.ja_neu_starten')}</button></div>`;
  else if(modal==='deck')h=`<h2>${tx('shop.dein_deck')}</h2>${deckMixHtml([...state.deck,...state.discard,...state.hand])}<h3 class="stk">📥 Nachziehstapel <i>${state.deck.length}</i></h3>${state.deck.length?deckRows(state.deck,()=>''):'<div class="pile"><em>leer</em></div>'}
    <h3 class="stk">🗑️ Ablagestapel <i>${state.discard.length}</i></h3>${state.discard.length?deckRows(state.discard,()=>''):'<div class="pile"><em>leer</em></div>'}
    <h3 class="stk">✋ Hand <i>${state.hand.length}</i></h3>${state.hand.length?deckRows(state.hand,()=>''):'<div class="pile"><em>leer</em></div>'}${(state.spec||[]).length?`<h3>${tx('shop.spezialisten')}</h3><div class="pile">${state.spec.filter(id=>SPEC[id]).map(id=>`<span>${SPEC[id].icon} ${SPEC[id].name}: ${SPEC[id].fx.map(l=>l.replace('|',' ')).join(', ')}</span>`).join('')}</div>`:''}<h3>${tx('shop.meilensteine')}</h3><div class="mile">${mileKeys().map(t=>{const M=MILE[t],n=Math.min(M.n,mileCount(state.buildings,t)),ok=(state.miles||{})[t];return`<span class="${ok?'ok':''}">${M.icon} ${ok?'✓ '+CARDS[M.card].name:n+'/'+M.n}</span>`}).join('')}</div><button class="btn main" id="mClose">${tx('shop.schliessen')}</button>`;
  else if(inGame&&state.wpick&&state.wpick.n>0&&!modal&&['play','draft','seasonWon','win','review'].includes(state.phase)){const P=state.wpick,g=P.L[0]==='gold',ks=wpickKeys();
    h=`<h2>${tx('shop.besucherwunsch_karte_nach',{w:g?'🪙':'⭐'})}</h2><p style="margin:0">${tx('shop.welche_karte_deines_decks',{w:g?tx('shop.gold_1_2_b'):tx('shop.star_1_25'),w2:P.n>1?` ${tx('shop.danach_noch_weitere',{w:P.n-1})}`:''})}</p>${ks.length?deckRows(ks,k=>`<button class="btn main" data-wpk="${k}">${tx('shop.waehlen')}</button>`):`<p class="hint">${tx('shop.keine_passende_karte_im_deck_2')}</p><button class="btn main" data-wpk="-">OK</button>`}`;wide=true}
  else if(inGame&&state.phase==='play'&&(state.mileNew||[]).length){const t=state.mileNew[0],M=MILE[t],c=CARDS[M.card];
    h=`<h2>${tx('shop.meilenstein_erreicht')}</h2><p style="margin:0">${tx('shop.du_hast_verschiedene_in',{n:M.n,label:M.label})}</p>
      <div class="milecard"><span class="ic">${icB(c)}</span><span class="nm">${c.name}</span><span style="font-size:12px;font-weight:600;color:#5d6b60">${c.hab?HAB[c.hab].label+'-Gehege':CAT[c.cat].label} · ${costOf(M.card)} BP · Einmalig</span><span class="vals3"><span class="a">${c.a} B</span><span class="s">${c.s} N</span>${miniShape(M.card)}</span>${fxHtml(c)}</div>
      <button class="btn main big" id="mMileOk">${tx('shop.auf_die_hand_nehmen')}</button>`}
  else if(inGame&&state.phase==='draft')h=`<h2>${tx('shop.neue_karte_von',{w:state.pickTotal-state.picks+1,pickTotal:state.pickTotal})}</h2><p>${tx('shop.du_hast_karte_verbaut_und',{pickTotal:state.pickTotal,w:state.pickTotal>1?'n':''})}</p>${state.pendingSeason&&seOf(state.season+1)?evLine(state.eventsNext,'im '+seOf(state.season+1).name):''}<div class="offer">${state.offer.map(offerCard).join('')}</div><div class="shopbar" style="display:grid"><button class="btn sub" id="mDraftRoll" ${canPay(draftPrice())?'':'disabled'}>${tx('shop.neue_auswahl',{draftPrice:draftPrice()})}</button></div><p style="margin:0;font-size:12.5px;color:var(--muted)">${tx('shop.waehle_eine_der_beiden_karten',{deckTotal:deckTotal(),fmt:fmt(state.money)})}</p>`;
  else if(inGame&&state.phase==='shop'){h=shopHtml();wide=true}
  else if(inGame&&['seasonWon','win','lost'].includes(state.phase)&&(state.fsNew||[]).length){h=fsNewHtml(state.fsNew)+`<button class="btn main big" id="mFsOk">${tx('shop.super')}</button></div>`}
  else if(inGame&&(state.phase==='seasonWon'||state.phase==='win')&&(state.z2born||[]).length&&!state.z2bornSeen){let conf='';if(!reduced)for(let i=0;i<40;i++){const d=(2.4+Math.random()*2.4).toFixed(2);conf+=`<i style="left:${(Math.random()*100).toFixed(1)}%;background:${['#ffd166','#9be7a0','#ff9ec4','#fff','#7cc6ff'][i%5]};animation-duration:${d}s;animation-delay:${(Math.random()*1.2).toFixed(2)}s"></i>`}
    if(!state.z2bornSnd){state.z2bornSnd=1;Sfx.combo()}const nB=state.z2born.length;
    h=`<div class="wconf" aria-hidden="true">${conf}</div><h2>🍼 Nachwuchs!</h2><p style="margin:0">${tx('shop.nachwuchs_bekommen_in_dein',{w:nB>1?tx('shop.zwei_zuchtpaare_haben'):tx('shop.ein_zuchtpaar_hat'),w2:nB>1?tx('shop.die_jungtiere_kommen'):tx('shop.das_jungtier_kommt'),w3:nB>1?'liegen':'liegt'})}</p><div class="bornrow">${state.z2born.map(k=>{const c=CARDS[k];return`<div class="milecard"><span class="ic">${icB(c)}</span><span class="nm">${c.name}</span><span style="font-size:12px;font-weight:600;color:#5d6b60">${tx('shop.jungtier_bp',{costOf:costOf(k)})}</span><span class="vals3"><span class="a">${c.a} B</span><span class="s">${c.s} N</span>${miniShape(k)}</span>${fxHtml(c)}</div>`}).join('')}</div><p class="hint" style="margin:0">${tx('shop.zucht_zwei_gleiche_gehege')}</p><button class="btn main big" id="mBornOk">${tx('shop.willkommen')}</button>`}
  else if(inGame&&state.phase==='win'&&gRun()&&tutWinHtml())h=tutWinHtml(); // 0.9903a: Jasper nach Zoo 1, 2 und 4
  else if(inGame&&state.phase==='seasonWon'&&state.season===0&&state.fruehMiss){const nx=seOf(1);h=`<h2>${tx('shop.fruehlingsziel_verfehlt')}</h2><div class="bigscore">${fmt(state.seasonScore)} / ${fmt(se.target)}</div><p>${tx('shop.es_fehlen_kein_problem_der',{fmt:fmt(state.fruehRest),name:nx.name,fmt2:fmt(nx.target),fmt3:fmt(state.fruehRest)})}</p><p class="hint">${tx('shop.ab_dem_sommer_muss_jedes')}</p>${evLine(state.eventsNext,'im '+nx.name)}<button class="btn main" id="mNext">${tx('shop.weiter')}</button>`}
  else if(inGame&&state.phase==='seasonWon'){const nx=seOf(state.season+1);
    h=`<h2>${se.name} ${se.frei?'vorbei':'geschafft'}${state.day<DAYS-1?` ${tx('shop.an_tag',{w:state.day+1})}`:''}!</h2><div class="bigscore">${fmt(state.seasonScore)}</div><p>${tx('shop.in_der_kasse',{w:se.frei?tx('shop.vorbei_punkte',{name:se.name,fmt:fmt(state.seasonScore)}):tx('shop.ziel_war',{fmt:fmt(se.target)}),w2:state.earlyBonus&&!state.earlyR?` ${tx('shop.frueh_fertig_fuer_uebrige_tag',{earlyBonus:state.earlyBonus,w:state.earlyBonus/EARLY_BONUS,w2:state.earlyBonus/EARLY_BONUS>1?'e':'',w3:state.earlyInfo||''})}`:'',fmt:fmt(state.money),w3:kampShopAus()?tx('shop.danach_waehlst_du_neue_karten'):tx('shop.nach_deinen_neuen_karten_geht'),w4:nx.frei?tx('shop.im_gibt_es_noch_kein',{name:nx.name}):tx('shop.im_brauchst_du_punkte',{name:nx.name,fmt:fmt(nx.target)})})}</p>${earlyBoxHtml()}${bestHtml()}${evLine(state.eventsNext,'im '+nx.name)}<button class="btn main" id="mNext">${tx('shop.weiter')}</button>`}
  else if(inGame&&state.phase==='lost'&&state.wrFail){const G=wrGoal()||{Z:{icon:'🌍',name:tx('shop.auflage'),text:''},n:0,need:0,unit:''};h=`<h2>${tx('shop.auflage_nicht_erfuellt',{icon:G.Z.icon})}</h2><div class="bigscore">${G.n} / ${G.need}${G.unit}</div><p>${tx('shop.das_saisonziel_im_winter_hast',{name:G.Z.name,text:G.Z.text,fmt:fmt(state.totalScore),w:state.zoo+1})}</p><button class="btn main" id="mFinish">${tx('shop.weiter_zur_zusammenfassung')}</button>`}
  else if(inGame&&state.phase==='lost')h=`<h2>${tx('shop.saisonziel_verfehlt')}</h2><div class="bigscore">${fmt(state.seasonScore)} / ${fmt(se.target)}</div><p>${tx('shop.der_war_zu_ruhig_gesamtpunkte',{name:se.name,fmt:fmt(state.totalScore),w:state.mode==='camp'?tx('shop.dein_lauf_endet_in_zoo_und',{w:state.zoo+1}):tx('shop.dein_ergebnis_kommt_in_die')})}</p><button class="btn main" id="mFinish">${tx('shop.weiter_zur_zusammenfassung')}</button>`;
  else if(inGame&&state.phase==='win'&&!state.fliv)h=flivHtml();
  else if(inGame&&state.phase==='win')h=state.mode==='camp'?`<h2>${tx('shop.zoo_geschafft',{w:state.zoo+1})}</h2><div class="bigscore">${fmt(state.totalScore)}</div><p>${tx('shop.alle_vier_jahreszeiten',{fmt:fmt(Math.max(0,state.money))})}</p>${bestHtml()}<button class="btn main" id="mFinish">${tx('shop.weiter_zur_belohnung')}</button>`
    :`<h2>${tx('shop.dein_zoo_hat_das_jahr')}</h2><div class="bigscore">${fmt(state.totalScore)}</div><p>${tx('shop.alle_vier_jahreszeiten_2')}</p><button class="btn main" id="mFinish">${tx('shop.weiter_zur_zusammenfassung')}</button>`;
  root.innerHTML=h?`<div class="overlay${kh&&KSZ?kampOvCls():''}"><div class="modal ${wide?'wide':''}${kh&&KSZ?' kszene':''}" role="dialog" aria-modal="true">${guideHtml()}${h}</div></div>`:'';try{kampLicht(!!(kh&&KSZ))}catch(e){}
  root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pick(+b.dataset.pick));
  root.querySelectorAll('[data-wpk]').forEach(b=>b.onclick=()=>wpickDo(b.dataset.wpk));
  root.querySelectorAll('[data-iswap]').forEach(b=>b.onclick=()=>wSwap());root.querySelectorAll('[data-ipick]').forEach(b=>b.onclick=()=>{Sfx.select();zlInspPick(b.dataset.ipick)});
  root.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>pick(null));
  root.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const v=b.dataset.item,i=+v.slice(1);buy(v[0]==='f'?fixedItems()[i]:state.shop.items[i])});
  root.querySelectorAll('[data-rmk]').forEach(b=>b.onclick=()=>{const k=b.dataset.rmk;if(state.rmArm!==k){state.rmArm=k;Sfx.select();render();return}removeCard(['deck','discard','hand'].find(p=>state[p].includes(k)),k)});
  root.querySelectorAll('[data-mhire]').forEach(b=>b.onclick=()=>{const id=b.dataset.mhire,pr=specPrice(id),m=state.market;if(m.bought||!canPay(pr)||!hireSpec(id)){Sfx.deny();return}state.money-=pr;state.stats.spent+=pr;m.bought=true;m.items=m.items.filter(x=>x!==id);Sfx.till();Sfx.win();render()});
  root.querySelectorAll('[data-fdpick]').forEach(b=>b.onclick=()=>{const o=b.dataset.fdpick,run=runOf();if(!state.sack||!run)return;{const ts=gRun()&&tutStep0();if(ts&&ts.food&&o!==ts.food){Sfx.deny();return}}
    if(o.startsWith('h:')){const h=o.slice(2);run.fdl=run.fdl||{};run.fdl[h]=(run.fdl[h]||0)+1;const v=fdLvB(run.fdl[h]);state.sack=null;state.shopSub=null;state.shop.note=tx('shop.ist_jetzt_stufe_alle_gehege_b',{icon:HFOOD[h].icon,name:HFOOD[h].name,label:HAB[h].label,w:run.fdl[h],label2:HAB[h].label,v:v,v2:v});foodLogAdd(`${HFOOD[h].name} → ${HAB[h].label} Stufe ${run.fdl[h]}`);syncCtx();Sfx.win();render();return}
    if(o==='ue'){const L=foodPile().filter(x=>ueFits(x[2]));state.sack=null;state.shopSub=null;if(!L.length){state.shop.note=tx('shop.kein_passendes_gehege_im_deck');render();return}const[pile,ix,k]=L[Math.floor(Math.random()*L.length)],P=praegLos(),pg=P[Math.floor(Math.random()*P.length)],nk=prKey(k,pg);state[pile][ix]=nk;const j=run.deck.indexOf(k);if(j>=0)run.deck[j]=nk;state.shop.note=tx('shop.ueberraschung_bekommt',{name:CARDS[k].name,icon:PRAEG[pg].icon,name2:PRAEG[pg].name,replace:PRAEG[pg].text.replace(/\.$/,'')});state.surprise={key:nk,pg};foodLogAdd(tx('shop.ueberraschungsfutter',{name:CARDS[k].name,name2:PRAEG[pg].name}));Sfx.win();render();return}
    state.feedF=o;state.shopSub='feed';Sfx.select();render()});
  root.querySelectorAll('[data-fdskip]').forEach(b=>b.onclick=()=>{{const ts=gRun()&&tutStep0();if(ts&&ts.food){Sfx.deny();return}}state.sack=null;state.shopSub=null;render()});
  root.querySelectorAll('[data-fdback]').forEach(b=>b.onclick=()=>{state.feedF=null;state.shopSub='sack';render()});
  // 0.94a: gebautes Gehege füttern (genau dieses Gebäude per id; wirkt sofort, auch im Lauf-Deck ersetzt)
  root.querySelectorAll('[data-feedb]').forEach(b=>b.onclick=()=>{const id=+b.dataset.feedb,f=state.feedF,B=state.buildings.find(x=>x.id===id);if(!B||!f||!fdFits(f,B.key))return;const k=B.key,nk=fdKey(k,f),run=runOf();B.key=nk;if(run){let i=run.deck.indexOf(k);if(i<0)i=run.deck.findIndex(x=>bldK(x)===k);if(i>=0)run.deck[i]=fdKey(run.deck[i],f)}state.undo=[];state.feedF=null;state.sack=null;state.shopSub=null;state.shop.note=tx('shop.im_zoo_bekommt',{icon:FOOD[f].icon,name:CARDS[k].name,name2:FOOD[f].name,text:FOOD[f].text});foodLogAdd(`${FOOD[f].name} → ${CARDS[k].name}`);try{syncCtx()}catch(e){}Sfx.win();render()});
  root.querySelectorAll('[data-feedk]').forEach(b=>b.onclick=()=>{const k=b.dataset.feedk,f=state.feedF,P=foodPile().find(x=>x[2]===k);if(!P||!f||!fdFits(f,k))return;const nk=fdKey(k,f),run=runOf();state[P[0]][P[1]]=nk;if(run){const i=run.deck.indexOf(k);if(i>=0)run.deck[i]=nk}state.feedF=null;state.sack=null;state.shopSub=null;state.shop.note=`${FOOD[f].icon} ${CARDS[k].name} bekommt ${FOOD[f].name}: ${FOOD[f].text}.`;foodLogAdd(`${FOOD[f].name} → ${CARDS[k].name}`);Sfx.win();render()});
  root.querySelectorAll('[data-futk]').forEach(b=>b.onclick=()=>{const k=b.dataset.futk,it=state.pendItem;if(!it||!canPay(it.price)){Sfx.deny();return}const pile=['deck','discard','hand'].find(p=>state[p].includes(k));if(!pile)return;const P=praegLos().filter(p=>!(PRAEG[p].geh&&CARDS[k].cat!=='gehege')),p=P[Math.floor(Math.random()*P.length)],nk=prKey(k,p),arr=state[pile];arr[arr.indexOf(k)]=nk;const run=runOf();if(run){const i=run.deck.indexOf(k);if(i>=0)run.deck[i]=nk}state.money-=it.price;state.stats.spent+=it.price;it.sold=true;state.pendItem=null;state.shopSub=null;state.shop.note=`🥕 ${CARDS[k].name} bekommt ${PRAEG[p].icon} ${PRAEG[p].name}: ${PRAEG[p].text}.`;Sfx.till();Sfx.win();render()});
  root.querySelectorAll('[data-mapick]').forEach(b=>b.onclick=()=>{const id=b.dataset.mapick,M=state.mappe;if(!M)return;{const ts=gRun()&&tutStep0();if(ts&&ts.spec&&id!==ts.spec){Sfx.deny();return}}if((state.spec||[]).length>=maxSpec()){M.pick=id;Sfx.select();render();return}if(!hireSpec(id)){Sfx.deny();return}state.shopSub=null;state.mappe=null;state.shop.note=tx('shop.ist_jetzt_in_deinem_team',{icon:SPEC[id].icon,name:SPEC[id].name});Sfx.win();saveMeta();render()});
  root.querySelectorAll('[data-marep]').forEach(b=>b.onclick=()=>{const M=state.mappe;if(!M||!M.pick)return;const old=b.dataset.marep,nw=M.pick;fireSpec(old,false);if(!hireSpec(nw)){Sfx.deny();return}state.shopSub=null;state.mappe=null;state.shop.note=`${SPEC[nw].icon} ${SPEC[nw].name} ersetzt ${SPEC[old].icon} ${SPEC[old].name}.`;Sfx.win();saveMeta();render()});
  {const mb=$('mBack');}root.querySelectorAll('[data-mapback]').forEach(b=>b.onclick=()=>{if(state.mappe)state.mappe.pick=null;Sfx.select();render()});
  root.querySelectorAll('[data-maskip]').forEach(b=>b.onclick=()=>{state.shopSub=null;state.mappe=null;state.shop.note=tx('shop.diesmal_niemand_eingestellt');Sfx.select();render()});
  root.querySelectorAll('[data-msell]').forEach(b=>b.onclick=()=>{const id=b.dataset.msell;if(state.sellArm!==id){state.sellArm=id;Sfx.select();render();return}state.sellArm=null;const p=SELLP[SPEC[id].tier]||10;fireSpec(id,false);state.money+=p;if(state.stats)state.stats.earned=(state.stats.earned||0)+p;Sfx.till();render()});
  root.querySelectorAll('[data-mfire]').forEach(b=>b.onclick=()=>{fireSpec(b.dataset.mfire,true);Sfx.till();render()});
  {const mr2=$('mMkRoll');if(mr2)mr2.onclick=()=>{const pr=marketRoll(),m=state.market;if(m.bought||!canPay(pr)){Sfx.deny();return}state.money-=pr;state.stats.spent+=pr;m.rolls++;m.items=rollMarket(3,m.items);Sfx.till();Sfx.shop();render()}}
  root.querySelectorAll('[data-shtab]').forEach(b=>b.onclick=()=>{if(b.disabled){Sfx.deny();return}META.shopT=b.dataset.shtab;saveMeta();Sfx.select();render()});
  root.querySelectorAll('[data-stab]').forEach(b=>b.onclick=()=>{state.shopTab=b.dataset.stab;if(state.market&&state.shopTab==='market')state.market.seen=true;Sfx.select();render()});
  root.querySelectorAll('[data-bhl]').forEach(b=>b.onclick=()=>{root.classList.add('peek');const el=$b().querySelector(`[data-bid="${b.dataset.bhl}"]`);if(el){el.parentNode.appendChild(el);el.style.setProperty('--s',1.6);el.classList.remove('pop','popbig','pulse');el.getBoundingClientRect();el.classList.add('popbig');if(typeof sparks==='function'){const B=state.buildings.find(x=>x.id===+b.dataset.bhl);if(B)sparks(centroid(B.cells),12)}}Sfx.select();setTimeout(()=>root.classList.remove('peek'),1700)});
  {const fi=$('mFsIntroOk');if(fi)fi.onclick=()=>{const r=runOf();if(r)r.fsIntro=0;modal=FSBACK||null;FSBACK=null;Sfx.select();saveMeta();render()}}{const fo=$('mFsOk');if(fo)fo.onclick=()=>{state.fsNew=[];Sfx.select();saveMeta();render()}}
  {const bo=$('mBornOk');if(bo)bo.onclick=()=>{state.z2bornSeen=true;Sfx.select();render()}}
  const mo=$('mMileOk');if(mo)mo.onclick=()=>{state.mileNew.shift();Sfx.select();render()};
  const dr=$('mDraftRoll');if(dr)dr.onclick=draftRoll;
  const bk=$('mBack');if(bk)bk.onclick=()=>{state.shopSub=null;state.rmArm=null;state.pendItem=null;render()};
  const rr=$('mReroll');if(rr)rr.onclick=()=>{const p=rerollPrice();if(!canPay(p)){Sfx.deny();return}state.money-=p;state.stats.spent+=p;state.shop.rerolls++;state.shop.items=genShopItems();state.shop.note=null;Sfx.draw();render()};
  const lv=$('mLeave');if(lv)lv.onclick=()=>{const sh=state.shop;if(sh&&!sh.warned&&!gRun()&&state.money>=50&&(sh.items||[]).some(it=>!it.sold&&(it.kind==='prog'||it.kind==='card')&&canPay(it.price))){sh.warned=1;sh.note=tx('shop.du_hast_noch_taler_geld',{money:state.money});Sfx.deny&&Sfx.deny();render();return}beginNextSeason()};
  const mr=$('mRules');if(mr)mr.onclick=()=>{helpOpen=!helpOpen;Sfx.select();renderModal()};
  const mrc=$('mRunCopy');if(mrc)mrc.onclick=()=>{try{copyTxt(runText(runOf()),mrc)}catch(e){}};
  const mea=$('mEndAnyway');if(mea)mea.onclick=()=>{modal=null;state.mwOk=true;renderModal();$('btnEnd').click()};
  const msd=$('mSeed');if(msd)msd.onclick=()=>{try{navigator.clipboard.writeText(runOf().seed);msd.textContent=tx('shop.kopiert')}catch(e){}};
  const cl=$('mClose');if(cl)cl.onclick=()=>{const gh=state&&gRun()?guideHint():null;if(gh&&gh.go)gRun().guide.seen[gh.id]=1;modal=null;renderAll()};
  const rs=$('mRestart');if(rs)rs.onclick=()=>{if(state&&gRun()){modal=null;guideEnd(false);return}if(state&&state.mode==='tut'){exitTut(false);return}modal='restart';render()};
  const ry=$('mRestartYes');if(ry)ry.onclick=()=>{state.phase='lost';finishGame()};
  root.querySelectorAll('[data-mute]').forEach(b=>b.onclick=()=>{Sfx.muted=b.dataset.mute==='1';try{localStorage.setItem('zoodeck-muted',Sfx.muted?'1':'0')}catch(e){}if(!Sfx.muted){Sfx.init();Sfx.select()}render()});
  root.querySelectorAll('[data-nbm]').forEach(b=>b.onclick=()=>{META.oldBoard=+b.dataset.nbm;saveMeta();Sfx.select();render()});
  root.querySelectorAll('[data-pwm]').forEach(b=>b.onclick=()=>{META.fxPow=b.dataset.pwm;saveMeta();Sfx.select();renderModal()});
  root.querySelectorAll('[data-livem]').forEach(b=>b.onclick=()=>{META.liveOff=+b.dataset.livem;saveMeta();Sfx.select();render()});
  root.querySelectorAll('[data-fxm]').forEach(b=>b.onclick=()=>{META.fxOff=+b.dataset.fxm;saveMeta();Sfx.select();document.body.classList.toggle('fxp',fxOn());renderModal()});
  {const rb=$('mReset');if(rb)rb.onclick=()=>{Sfx.select();resetAsk(1)}}
  root.querySelectorAll('[data-pvm]').forEach(b=>b.onclick=()=>{META.pvOff=+b.dataset.pvm?1:0;saveMeta();Sfx.select();renderAll()});
  kampBind(root);root.querySelectorAll('[data-fbm]').forEach(b=>b.onclick=()=>{META.fbOff=+b.dataset.fbm?1:0;saveMeta();Sfx.select();renderModal()});
  root.querySelectorAll('[data-vtm]').forEach(b=>b.onclick=()=>{META.testVerst=!!+b.dataset.vtm;saveMeta();Sfx.select();renderModal()});
  root.querySelectorAll('[data-scf]').forEach(b=>b.onclick=()=>{SCFAST=+b.dataset.scf;try{localStorage.setItem('zoodeck-fast',SCFAST)}catch(e){}Sfx.select();renderModal()});
  root.querySelectorAll('[data-pan]').forEach(b=>b.onclick=()=>{PANSPEED=+b.dataset.pan;try{localStorage.setItem('zoodeck-pan',PANSPEED)}catch(e){}Sfx.select();renderModal()});
  {const zb=root.querySelector('#zlBack');if(zb)zb.onclick=()=>{zlBack()}}
  {const zm=$('zlMap'),bd=$b();if(zm&&bd){mapCss();const sv=bd.cloneNode(true);sv.removeAttribute('id');sv.setAttribute('viewBox',VB.join(' '));sv.querySelectorAll('[id]').forEach(e=>{if(e.tagName!=='pattern')e.removeAttribute('id')});zm.appendChild(sv)}}
  {const pk=$('mPeek');if(pk)pk.onclick=()=>zlPeek()}
  document.querySelectorAll('[data-proft]').forEach(b=>b.onclick=()=>{PROFT=b.dataset.proft;Sfx.select();renderModal()}); // 0.93a: Reiter im Profil-Fenster
  {const fl=$('mFliv');if(fl)fl.onclick=()=>{state.fliv=true;Sfx.select();render()}}
  {const a=$('mTraits');if(a)a.onclick=()=>{modal='traits';Sfx.select();render()};{const nw=$('mNews');if(nw)nw.onclick=()=>{Sfx.select();showNews()}}document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{META.view=b.dataset.view;saveMeta();Sfx.select();applyView();render();setTimeout(()=>{try{railRender()}catch(e){}},0)});const z=$('mTrBack');if(z)z.onclick=()=>{modal='help';Sfx.select();render()}}const mt=$('mTut');if(mt)mt.onclick=()=>{tutIdx=0;modal='tut';render()};
  const tp=$('tPrev');if(tp)tp.onclick=()=>{tutIdx--;renderAll()};
  const tn=$('tNext');if(tn)tn.onclick=()=>{if(tutIdx>=tutSlides().length-1){modal=null;tutIdx=0}else tutIdx++;renderAll()};
  const nx=$('mNext');if(nx)nx.onclick=()=>{state.pendingSeason=true;nextDraft()};
  const fi=$('mFinish');if(fi)fi.onclick=finishGame;
  /* 0.9917a: Kampagne – Hauptmenü und Kampagnen-Übersicht oben im Menü */{const a=$('mHomeK');if(a)a.onclick=()=>{saveMeta();modal=null;screen='title';renderAll()};const b=$('mKampU');if(b)b.onclick=()=>{saveMeta();modal=null;screen='kamp';screenArg={};renderAll()}}
  const ho=$('mHome');if(ho)ho.onclick=()=>{if(state&&state.mode==='tut'){exitTut(false);screen='title';renderAll();return}saveMeta();modal=null;screen='title';renderAll()}}

/* ---------- Speicher: drei Speicherplätze, Highscores, Verbesserungen ---------- */
const SAVE_KEY='zoodeck-save-v1';
let META={slots:[null,null,null],active:null,lastSlot:null,scores:[]},screen=null,screenArg={},saveT=0;
function loadMeta(){let old5=false;try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const m=JSON.parse(raw);if(m&&Array.isArray(m.slots)&&m.slots.length===3){META=Object.assign({scores:[],cscores:[]},m);old5=!m.st5}}}catch(e){}
  // 0.73a: nur noch Zoolatro (2.0): alte Kampagnen-, Zoolatro-1- und Freies-Spiel-Stände verwerfen, Verbesserungen und Freischaltungen bleiben
  for(const sl of META.slots){if(!sl)continue;const rs=[sl.run,sl.runAlt].filter(r=>r&&r.z2);sl.run=rs[0]||null;sl.runAlt=rs[1]||null;sl.game=null}
  if(META.lastMode&&META.lastMode!=='camp')META.lastMode=null;
  // 0.83a: einmalig nachträglich: ein laufender Testlauf „4 Tage“, der Zoo 3 schon geschafft hat, schaltet die nächste Stufe frei (abgeschlossene Läufe sind nicht mehr gespeichert)
  /* 0.9917a: kein Minus mehr – alte Spielstände mit negativer Kasse auf 0 */for(const sl of META.slots){if(!sl)continue;for(const r of[sl.run,sl.runAlt])if(r&&r.game&&r.game.money<0)r.game.money=0}
  /* 0.9909a: Lage am Rand gilt je Lauf – alte Läufe ohne run.lage übernehmen einmal die Menü-Einstellung */for(const sl of META.slots){if(!sl)continue;for(const r of[sl.run,sl.runAlt])if(r&&r.lage===undefined)r.lage=!r.tut&&META.lage?1:0}
  for(const sl of META.slots){if(!sl)continue;for(const r of[sl.run,sl.runAlt]){if(!r||!r.z2||!r.d4||r.seed||r.d4st||(r.zoo||0)<3)continue;r.d4st=1;const Z2=z2Of(sl),d=r.deckId||'grund',st=r.stage||1;if(st<(old5?8:STMAXN)&&(Z2.st[d]||1)<=st)Z2.st[d]=st+1}}
  // 0.95a: einmalig 8 Stufen → 5 Stufen umrechnen (freigeschaltete Stufen je Profil, laufende Läufe, Highscores, Feedback), Merker META.st5
  if(old5){for(const sl of META.slots){if(!sl)continue;const Z=sl.z2&&sl.z2.st;if(Z)for(const d in Z)Z[d]=st5(Z[d]);for(const r of[sl.run,sl.runAlt])if(r&&r.stage)r.stage=st5(r.stage)}
    for(const e of META.cscores||[]){if(e.stage)e.stage=st5(e.stage);if(e.sum&&e.sum.stage)e.sum.stage=st5(e.sum.stage)}for(const f of META.fbHist||[])if(f&&f.stage)f.stage=st5(f.stage)}
  META.st5=1;try{tutOldFix()}catch(e){}try{kampLoad()}catch(e){console.warn(e)}} /* 0.9912a: Kampagnen-Speicher META.kamp → META.slots.kamp */
function saveMeta(){if(RESETTING)return;try{const sl=activeSlot();if(sl&&state&&state.mode!=='tut'){if(state.mode==='camp'){if(sl.run)sl.run.game=state}else sl.game=state;sl.last=Date.now()}localStorage.setItem(SAVE_KEY,JSON.stringify(META))}catch(e){}}
// 0.80a: „Alles zurücksetzen“ mit doppelter Abfrage (eigenes Fenster), danach nichts mehr speichern und neu laden
var RESETTING=false;
function resetAsk(step){let el=document.getElementById('resetPop');if(el)el.remove();if(!step)return;el=document.createElement('div');el.id='resetPop';el.className='wishpop bigpop';
  el.innerHTML=`<div class="wpc">${step===1?`<div class="wpi">🗑️</div><h3>${tx('shop.alles_zuruecksetzen_2')}</h3><p class="wpr">${tx('shop.wirklich_alles_loeschen')}</p><div class="shopbar"><button class="btn sub" data-rs="0">${tx('shop.abbrechen')}</button><button class="btn main" data-rs="2">${tx('shop.ja_weiter')}</button></div>`:`<div class="wpi">⚠️</div><h3>${tx('shop.letzte_sicherheitsfrage')}</h3><p class="wpr">${tx('shop.das_laesst_sich_nicht')}</p><div class="shopbar"><button class="btn sub" data-rs="0">${tx('shop.abbrechen')}</button><button class="btn rsdel" data-rs="go">${tx('shop.loeschen')}</button></div>`}</div>`;
  document.body.appendChild(el);el.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{const v=b.dataset.rs;try{Sfx.select()}catch(e){}if(v==='0')resetAsk(0);else if(v==='2')resetAsk(2);else resetAll()})}
function resetKeys(){const ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k===SAVE_KEY||/^zoodeck-/.test(k))ks.push(k)}}catch(e){}return ks}
function resetAll(){RESETTING=true;clearTimeout(saveT);try{resetKeys().forEach(k=>localStorage.removeItem(k))}catch(e){}try{location.reload()}catch(e){}}
function saveSoon(){clearTimeout(saveT);saveT=setTimeout(saveMeta,400)}
const activeSlot=()=>META.active!=null?META.slots[META.active]:null;
/* ---------- Zoolatro 2.0: Stufen, Regelbrecher, Zucht, Winter-Wahl, Herausforderungen ---------- */
const isZ2=()=>{try{const sl=activeSlot();return!!(sl&&sl.run&&sl.run.z2)}catch(e){return false}};
const stOf=()=>{try{const sl=activeSlot();return sl&&sl.run&&sl.run.z2?sl.run.stage||1:0}catch(e){return 0}};
// Godot-Vorbereitung 2b: Stufen stehen in daten/stufen.json; jede Stufe nennt eine Kennung, die hier und im Spiel abgefragt wird
const STUFEN_DATEN=/*@@DATEN:stufen@@*/null;
// 0.76a: eine Stufe kann mehrere Wirkungen haben. stAb(k): Wirkung k aus der höchsten schon erreichten Stufe (sonst null); stW(k,d): ihr Wert, sonst d.
// Saisonziele (ziel) multiplizieren sich über alle erreichten Stufen.
const stWirk=()=>{const s=stOf();return STUFEN_DATEN.stufen.filter(x=>x.nr<=s).flatMap(x=>x.wirkungen||[])};
const stAb=k=>{let w=null;for(const x of stWirk())if(x.kennung===k)w=x;return w},stW=(k,d)=>{const x=stAb(k);return x&&x.wert!=null?x.wert:d};
const stTF=i=>i===0?1:stWirk().filter(x=>x.kennung==='ziel').reduce((f,x)=>f*x.wert,1);
const STAGES=['',...STUFEN_DATEN.stufen.map(x=>x.text)],STMAXN=STUFEN_DATEN.stufen.length; // 0.95a: 5 Stufen
const ST5MAP=[0,1,2,2,3,3,4,4,5],st5=n=>n?ST5MAP[Math.max(1,Math.min(8,n))]:n; // 0.95a: alte Stufe (1–8) → neue (1–5)
const z2Of=sl=>{sl.z2=sl.z2||{};sl.z2.st=sl.z2.st||{};sl.z2.ch=sl.z2.ch||{};return sl.z2};
const stMax=(sl,d)=>Math.min(STMAXN,z2Of(sl).st[d]||1);
// Godot-Vorbereitung 2c: Herausforderungen stehen in daten/herausforderungen.json; Bedingungen hier in CHAL_WIRKUNG (Kennung = Schlüssel)
const CHAL_DATEN=/*@@DATEN:herausforderungen@@*/null;
const RBFREE=CHAL_DATEN.regelbrecher_frei.slice();
const gehOf=()=>state.buildings.filter(b=>CARDS[b.key].cat==='gehege');
const CHAL_WIRKUNG={ok:{
  zwei:x=>x.won&&gehOf().length>=6&&new Set(gehOf().map(b=>CARDS[b.key].hab)).size<=2,
  ohnegastro:x=>x.won&&x.z===2&&!state.buildings.some(b=>CARDS[b.key].cat==='essen'),
  koenig:x=>x.won&&state.zl&&state.zl.insp==='koenig',
  klein:x=>x.won&&state.buildings.length<=14,
  jung3:x=>(x.run.jtBorn||0)>=3,
  mio:()=>!!(state.stats.best&&state.stats.best.pts>=1e6),
  rein:()=>zlPurity(state.buildings,mkIndex(state.buildings)).n>=10,
  regel:x=>x.won&&(state.spec||[]).some(id=>SPEC[id]&&SPEC[id].rb),
  spar:x=>x.won&&state.money>=40,
  alle5:x=>x.won&&x.z>=CAMP_GOAL-1,
  vielseitig:x=>Object.values(z2Of(x.sl).st).filter(v=>v>=4).length>=3,
  gipfel:x=>Object.values(z2Of(x.sl).st).some(v=>v>=STMAXN)}};
const CHAL={};for(const d of CHAL_DATEN.herausforderungen){const C={};for(const p in d){if(p==='key')continue;C[p]=d[p];if(p==='ok'){C.ok=CHAL_WIRKUNG.ok[d.ok];if(!C.ok)throw new Error(`${tx('shop.wirkung_fehlt_ok')} `+d.ok)}}CHAL[d.key]=C}
const rbOpen=(sl,id)=>RBFREE.includes(id)||(!!sl&&Object.keys(CHAL).some(c=>CHAL[c].rb===id&&z2Of(sl).ch[c]));
const rbHow=id=>{const c=Object.keys(CHAL).find(c=>CHAL[c].rb===id);return c?tx('shop.herausforderung',{icon:CHAL[c].icon,name:CHAL[c].name}):tx('shop.von_anfang_an')};
// nach einem Zoo: höchstens ein Regelbrecher pro Lauf, mit 25 % als dritter Bewerber
function z2Rb(run,opts){if(!run||!run.z2||(run.spec||[]).some(id=>SPEC[id]&&SPEC[id].rb)||Math.random()>=.25)return;const sl=activeSlot(),av=Object.keys(SPEC).filter(id=>SPEC[id].rb&&rbOpen(sl,id)&&!opts.includes(id));if(av.length)opts[opts.length-1]=av[Math.floor(Math.random()*av.length)]}
// Zucht: zwei gleiche Gehege nebeneinander (gleiche Art, Futter egal), eines mindestens Stufe II -> 0.96a: am Ende jedes Tages ein Jungtier
// (eins pro Art und Zoo, höchstens 3 im Deck); es kommt ins Lauf-Deck und liegt am nächsten Tag zusätzlich auf der Hand (state.jtNext)
function z2Breed(){state.z2born=[];const sl=activeSlot(),run=sl&&sl.run;if(!run||!run.z2||tut0Aus(run,'zucht')||state.mode!=='camp')return[];const idx=mkIndex(state.buildings),born=[];state.z2jt=state.z2jt||[];
  for(const b of state.buildings){const c=CARDS[b.key],bk=baseK(b.key);if(c.cat!=='gehege'||c.jt||c.ms||state.z2jt.includes(bk)||born.includes(bk+'~j'))continue;
    if(cnt(run.deck,k=>CARDS[k]&&CARDS[k].jt)+born.length>=3)break;
    const mate=nbrs(b,idx).find(n=>sameArt(n.key,b.key));if(!mate||Math.max(b.lvl||1,mate.lvl||1)<2||!CARDS[bk+'~j'])continue;born.push(bk+'~j')}
  state.jtNext=state.jtNext||[];for(const j of born){state.z2jt.push(CARDS[j].par);state.jtNext.push(j);run.deck.push(j);run.jtBorn=(run.jtBorn||0)+1}
  state.z2born=born;state.z2bornD=dayKeyNow();state.z2bornSeen=!born.length;state.z2bornSnd=0;return born}
// Stress-Felder: solange eine passende Karte gewählt ist, die Felder direkt neben möglichen Störern bzw. Gestressten markieren (0.99a: nur noch direkte Nachbarn) (nur Reichweite, keine Bewertung)
function strzMarks(sc,idx){if(!sc||state.phase!=='play'||(MERKAUS))return'';const t=(c,x)=>(c.tags||[]).includes(x),food=c=>(c.cat==='essen'||c.cat==='attr')&&!ruhigC(c),vs=new Set(state.buildings.map(b=>b.key));
  const jOff=hasSpec('dompteur')||hasSpec('rb_jagd')||hasSpec('frieden'),tOff=vs.has('ruhezone')||hasSpec('rb_party')||hasSpec('ruhepol'),src=[];
  if(!jOff){if(t(sc,'beute'))src.push([c=>t(c,'raubtier'),'🦷']);if(t(sc,'raubtier'))src.push([c=>t(c,'beute'),'🦷'])}
  if(!tOff){if(t(sc,'scheu'))src.push([food,'🙈']);if(food(sc))src.push([c=>t(c,'scheu'),'🙈'])}
  if(!src.length)return'';const n=new Map(),ic=new Map(),bk=new Set(BOARD.map(([q,r])=>hk(q,r)));
  for(const b of state.buildings){if(b.id===state.moving)continue;const c=CARDS[b.key];for(const[f,i]of src){if(!f(c))continue;if((t(c,'scheu')||t(c,'beute'))&&!t(sc,'scheu')&&!t(sc,'beute')){let st0=0;try{st0=evalB(b,state.buildings,idx).st||0}catch(e){}if(st0>=1)continue}const seen=new Set();
    for(const[q,r]of b.cells)for(const[dq,dr]of DIRS)for(const[eq,er]of[[0,0]]){const k=hk(q+dq+eq,r+dr+er);if(seen.has(k)||!bk.has(k)||idx.has(k)||TERR.get(k)==='block')continue;seen.add(k);n.set(k,(n.get(k)||0)+1);ic.set(k,i)}}}
  let o='<defs><pattern id="szh" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="2.6" height="2.6" fill="#ff5a5f22"/><rect width=".8" height="2.6" fill="#ff5a5f77"/></pattern></defs>';
  for(const[k,v]of n){const[q,r]=k.split(',').map(Number),[x,y]=px(q,r);o+=`<polygon class="strz" points="${hexPts(x,y,SZ*.8)}" pointer-events="none"/><text class="strzi" x="${x+4.2}" y="${y-4.2}" pointer-events="none">${ic.get(k)}</text>`}return o}
const zooStress=bs=>{const idx=mkIndex(bs);let n=0;for(const b of bs){const c=CARDS[b.key];if(c&&(c.tags.includes('beute')||c.tags.includes('scheu')))n+=evalB(b,bs,idx).st||0}return n};
// ===== 0.86: Saison-Wünsche (Frühling bis Herbst, nur Belohnung, kein Malus; nicht im Tutorial) =====
const wNew=W=>state.buildings.filter(b=>!(W.ids0||[]).includes(b.id)),wGeh=b=>CARDS[b.key].cat==='gehege',wKinds=cat=>new Set(state.buildings.filter(b=>CARDS[b.key].cat===cat).map(b=>baseK(b.key))).size;
const wSchutzGrp=()=>{const bs=state.buildings.filter(b=>CARDS[b.key].cat==='schutz'),idx=mkIndex(bs),seen=new Set();let best=0;for(const b of bs){if(seen.has(b))continue;let n=0;const st=[b];seen.add(b);while(st.length){const x=st.pop();n++;for(const y of nbrs(x,idx))if(!seen.has(y)){seen.add(y);st.push(y)}}best=Math.max(best,n)}return best};
const wShowFull=()=>{const idx=mkIndex(state.buildings);return cnt(state.buildings,b=>wGeh(b)&&CARDS[b.key].tags.includes('show')&&cnt(nbrs(b,idx),n=>(isCat(n,'essen')||isCat(n,'attr'))&&trubelC(n))>=2)}; // 0.9902a: nur trubelige zählen (seit 0.99a Show-Regel)
const wCalmN=()=>cnt(state.buildings,b=>wGeh(b)&&(CARDS[b.key].tags.includes('beute')||CARDS[b.key].tags.includes('scheu')));
const WISH={
  hab2:{hab:1,ic:W=>HAB[W.h].icon,t:W=>tx('shop.baue_2_gehege',{w:HABADJ[W.h]}),need:2,n:W=>cnt(wNew(W),b=>wGeh(b)&&CARDS[b.key].hab===W.h),rw:['tal',15]},
  big4:{se:[1,2],ic:()=>'🐘',t:()=>tx('shop.baue_ein_gehege_mit_4_feldern'),need:1,n:W=>cnt(wNew(W),b=>wGeh(b)&&b.cells.length>=4),rw:['tal',15]},
  gastro3:{ic:()=>'🍦',t:()=>tx('shop.3_verschiedene_gastro'),need:3,n:()=>wKinds('essen'),rw:['rd',1]},
  lvl3:{se:[1,2],ic:()=>'⭐',t:()=>tx('shop.ein_gehege_oder_gebaeude_auf'),need:1,n:()=>cnt(state.buildings,b=>(b.lvl||1)>=3),rw:['gold',1]},
  rote2:{ic:()=>'🔴',t:()=>tx('shop.2_verschiedene_bedrohte_arten'),need:2,n:()=>new Set(state.buildings.filter(b=>wGeh(b)&&CARDS[b.key].tags.includes('bedroht')).map(b=>spK(baseK(b.key)))).size,rw:['tal',20]},
  small4:{ic:()=>'🐭',t:()=>tx('shop.4_gehege_mit_nur_1_feld_im'),need:4,n:()=>cnt(state.buildings,b=>wGeh(b)&&b.cells.length===1),rw:['bp',1]},
  schutz3:{ic:()=>'🌳',t:()=>tx('shop.3_naturschutz_gebaeude_die'),need:3,n:()=>wSchutzGrp(),rw:['star',1]},
  show:{ic:()=>'🎭',t:()=>tx('shop.ein_showtier_mit_2_trubeligen'),need:1,n:()=>wShowFull(),rw:['tal',15]},
  arten5:{get se(){return wrOn()?[0,1]:[0]},ic:()=>'🦓',t:()=>tx('shop.verschiedene_tierarten_im_zoo',{w:wrOn()?6:5}),get need(){return wrOn()?6:5},n:()=>new Set(state.buildings.filter(wGeh).map(b=>spK(baseK(b.key)))).size,rw:['rd',1]},
  day4:{se:[1,2],ic:()=>'🏗️',t:()=>tx('shop.baue_an_einem_tag_4_karten'),need:4,n:W=>Math.max(W.best||0,state.builtToday||0),rw:['rd',1]},
  calm:{se:[1,2],end:1,ic:()=>'😌',t:()=>tx('shop.beende_die_jahreszeit_mit'),need:1,n:()=>wCalmN()>=3&&!zooStress(state.buildings)?1:0,rw:['bp',1]},
  early:{gone:1,se:[1,2],end:1, // 0.84a: wird nicht mehr ausgelost (laufende Spielstände spielen ihn zu Ende)
   ic:()=>'⏱️',t:()=>tx('shop.schaffe_das_saisonziel'),need:1,n:W=>W.early?1:0,rw:['tal',25]}};
const wRwTxt=r=>({umb:tx('shop.1_umbau_kiste_gratis_im'),sack:tx('shop.1_futtersack_gratis_im'),mappe:tx('shop.1_bewerbermappe_gratis_im'),bp2:tx('shop.1_baupunkt_an_den_naechsten_2'),starW:tx('shop.eine_karte_deiner_wahl_wird'),goldW:tx('shop.eine_karte_deiner_wahl_wird_2')})[r[0]]||(r[0]==='rd'&&r[1]>1?r[1]+` ${tx('shop.gratis_neuziehen')}`:'')||(r[0]==='tal'?`+${wTal(r[1])} Taler`:r[0]==='rd'?tx('shop.1_gratis_neuziehen'):r[0]==='bp'?tx('shop.1_baupunkt_am_naechsten_2'):r[0]==='gold'?tx('shop.eine_karte_deines_decks_wird'):tx('shop.eine_karte_deines_decks_wird_2'));
const wishOn=()=>{try{const r=runOf();return!!(state&&state.zl&&state.mode==='camp'&&r&&r.zl&&!tut0Aus(r,'wuensche')&&(r.wr?state.season===1:state.season<3)&&!stAb('keine_wuensche'))}catch(e){return false}}; // 0.85a: Weltreise nur im Sommer
// 0.85a: Weltreise – stärkere Belohnungen (Wunsch nur einmal pro Zoo)
const WRWISH={hab2:['tal',30],gastro3:['rd',2],arten5:['rd',2],big4:['umb',1],rote2:['tal',40],show:['tal',35],small4:['bp2',1],day4:['sack',1],schutz3:['starW',1],lvl3:['goldW',1],calm:['mappe',1]};
const wTal=n=>Math.max(1,Math.round(n*GELD.wunsch_f)); /* 0.9917a: Wunsch-Taler auf das neue Geld-Niveau */
const wRw=W=>(wrOn()&&WRWISH[W.id])||WISH[W.id].rw;
function wishRoll(){if(!wishOn()){state.wish=null;return}if(state.wish&&state.wish.s===state.season&&state.wish.z===(state.zoo||0))return;const run=runOf(),seen=run?(run.wishSeen=run.wishSeen||[]):(state.wishSeen=state.wishSeen||[]);
  const f=()=>{const H=habsNow(),ids=Object.keys(WISH).filter(id=>{const D=WISH[id];if(D.gone)return false;if(D.se&&!D.se.includes(state.season))return false;if(seen.includes(id))return false;return true});const sh=shuffle(ids);
    for(const id of sh){const D=WISH[id],W={id,s:state.season,z:state.zoo||0,ids0:state.buildings.map(b=>b.id)};if(D.hab)W.h=H[Math.floor(Math.random()*H.length)];if(!D.end&&D.n(W)>=D.need)continue;return W}return null};
  let W=run&&run.seed?withSeed(run.seed+'|w|'+(state.zoo||0)+'|'+state.season+'|'+(run.stage||1),f):f();if(!W&&seen.length){seen.length=0;W=f()}state.wish=W;if(W){seen.push(W.id);if(!(run&&run.tut&&!(run.zoo>0)))state.wishIntro=1}}
// 0.85a: „Karte nach Wahl“ (Weltreise-Wunsch ⭐ Star / 🪙 Gold): Karten aus Nachziehstapel und Ablage
const wpickOk=k=>{const c=CARDS[k];return!!c&&c.cat!=='verst'&&!String(k).includes('~')&&!String(k).includes('^')&&!c.ms};
const wpickKeys=()=>[...new Set(['deck','discard'].flatMap(p=>state[p]).filter(wpickOk))];
function wpickDo(k){const P=state.wpick;if(!P||P.n<=0)return;const g=P.L[0]==='gold';if(k==='-'){state.money+=wTal(15);state.stats.earned+=wTal(15)}else{let done=false;for(const p of['deck','discard']){const i=state[p].indexOf(k);if(i>=0&&wpickOk(k)){state[p][i]=g?k+'~g':prKey(k,'star');done=true;break}}if(!done){Sfx.deny();return}Sfx.win();Sfx.sparkle()}
  P.n--;P.L.shift();if(P.n<=0)state.wpick=null;render()}
function wishGive(r){const run=runOf();if(r[0]==='umb'||r[0]==='mappe'||r[0]==='sack'){if(r[0]==='sack'&&!foodOnRun(run)){state.money+=wTal(20);state.stats.earned+=wTal(20);return tx('shop.taler_futter_ist_aus',{wTal:wTal(20)})}run.gifts=(run.gifts||[]).concat(r[0]==='umb'?'gumb':r[0]==='sack'?'gsack':'gmappe');return wRwTxt(r)}
  if(r[0]==='bp2'){state.wbp2=(state.wbp2||0)+2;return wRwTxt(r)}
  if(r[0]==='starW'||r[0]==='goldW'){const P=state.wpick=state.wpick||{n:0,L:[]};P.n++;P.L.push(r[0]==='goldW'?'gold':'star');return wRwTxt(r)+` ${tx('shop.gleich_auswaehlen')}`}
  if(r[0]==='tal'){const t=wTal(r[1]);state.money+=t;state.stats.earned+=t}else if(r[0]==='rd')state.rdBonus=(state.rdBonus||0)+r[1];else if(r[0]==='bp'){state.bpWish=(state.bpWish||0)+r[1];state.bpWhy=(state.bpWhy||[]).concat('🌟 Besucherwunsch')}
  else{const piles=['deck','discard'],ok=k=>{const c=CARDS[k];return c&&c.cat!=='verst'&&!String(k).includes('~')&&!String(k).includes('^')&&!c.ms};let L=[];for(const p of piles)state[p].forEach((k,i)=>{if(ok(k))L.push([p,i,k])});const G=L.filter(x=>CARDS[x[2]].cat==='gehege');if(G.length)L=G;
    if(!L.length){state.money+=wTal(15);return tx('shop.taler_keine_passende_karte_im',{wTal:wTal(15)})}const[p,i,k]=L[Math.floor(Math.random()*L.length)],nk=r[0]==='gold'?k+'~g':prKey(k,'star');state[p][i]=nk;return tx('shop.ist_jetzt',{name:CARDS[nk].name,w:r[0]==='gold'?'🪙 Gold':'⭐ Star'})}return wRwTxt(r)}
// am Tagesende (vor dem nächsten Tag) und zum Saisonende prüfen
function wishEval(seasonEnd,left){const W=state.wish;if(!W||W.ok||!wishOn()&&!seasonEnd)return;const D=WISH[W.id];if(!D)return;W.best=Math.max(W.best||0,state.builtToday||0);if(seasonEnd&&W.id==='early')W.early=left>=2?1:0;
  if(D.end&&!seasonEnd)return;if(D.n(W)>=D.need){W.ok=1;const rw=wRw(W);let txt=wishGive(rw);if(hasSpec('wunsch'))txt+=' · 🎈 doppelt: '+wishGive(rw);W.got=txt;state.wishFx=1;try{Sfx.win();Sfx.sparkle()}catch(e){}}}
const wishBadge=()=>{const W=state.wish;if(!W||!WISH[W.id])return'';const D=WISH[W.id],n=Math.min(D.need,D.n(W));return`<button class="evb wbb ${W.ok?'ok':''} ${W.seen?'':'new'}" data-ev="wish" title="Besucherwunsch: ${D.t(W)}">🌟 ${W.ok?'✓':D.end?'…':n+'/'+D.need}</button>`};
const wishChip=()=>{const W=state.wish;if(!W||!WISH[W.id])return'';const D=WISH[W.id],n=Math.min(D.need,D.n(W));return`<button class="evb wsh ${W.ok?'ok':''} ${W.seen?'':'new'}" data-ev="wish" aria-label="Besucherwunsch">${D.ic(W)} ${W.ok?'✓':D.end?'…':n+'/'+D.need}</button>`};
const wishInfoHtml=()=>{const W=state.wish;if(!W||!WISH[W.id])return`<h3>🌟 Besucherwunsch</h3><p class="hint">${tx('shop.in_dieser_jahreszeit_gibt_es')}</p>`;const D=WISH[W.id],n=Math.min(D.need,D.n(W));
  return`<h3>${tx('shop.besucherwunsch_im',{name:seOf(state.season).name})}</h3><p style="font-size:14px;margin:0"><b>${D.ic(W)} ${D.t(W)}</b></p><p class="hint">${tx('shop.belohnung',{wRwTxt:wRwTxt(wRw(W)),w:D.end?` ${tx('shop.wird_am_ende_der_jahreszeit')}`:` ${tx('shop.wird_am_ende_des_tages')}`})}</p>${W.ok?`<p class="resgood">${tx('shop.erfuellt',{w:W.got||''})}</p>`:D.end?'':`<p class="hint">${tx('shop.stand_von_kein_muss_wer_ihn',{n:n,need:D.need})}</p>`}`};
// Erstmal-Hinweise: je Spielstand einmal, wenn etwas zum ersten Mal passiert (nicht im Tutorial)
const HINTS=[
 ['wish','🌟',tx('hinweise.wish.t'),tx('hinweise.wish.x'),()=>!!state.wish&&state.phase==='play'],
 ['rule','📜',tx('hinweise.rule.t'),()=>{const R=RULES[state.rule.id];return tx('hinweise.rule.x',{icon:R.icon,name:R.name,zoo:(state.zoo||0)+1})},()=>state.phase==='play'&&!!state.rule&&!!RULES[state.rule.id]&&!!RULES[state.rule.id].name],
 ['habr','🌍',tx('hinweise.habr.t'),X=>tx('hinweise.habr.x',{regel:HABRULE[X.sel.hab],zoo:(state.zoo||0)+1}),X=>X.sel&&X.sel.cat==='gehege'&&!!HABRULE[X.sel.hab]&&habRulesOn()],
 ['jagd','🦷',tx('hinweise.jagd.t'),tx('hinweise.jagd.x'),X=>X.sel&&(X.t(X.sel,'raubtier')||X.t(X.sel,'beute'))],
 ['scheu','🙈',tx('hinweise.scheu.t'),tx('hinweise.scheu.x'),X=>X.sel&&(X.t(X.sel,'scheu')||(X.food(X.sel)&&state.buildings.some(b=>X.t(CARDS[b.key],'scheu'))))],
 ['stress','😣',tx('hinweise.stress.t'),tx('hinweise.stress.x'),X=>!!X.cur&&(X.cur.mults||[]).some(m=>m.icon==='😣')],
 ['show','🎭',tx('hinweise.show.t'),tx('hinweise.show.x'),X=>X.sel&&(X.t(X.sel,'show')||(X.food(X.sel)&&state.buildings.some(b=>X.t(CARDS[b.key],'show'))))],
 ['dead','⚠️',tx('hinweise.dead.t'),tx('hinweise.dead.x'),()=>!!state.zl&&state.buildings.some(b=>['insp','half','prof'].includes(zlDead(b,state.buildings)))],
 ['winter','❄️',tx('hinweise.winter.t'),tx('hinweise.winter.x'),()=>modal==='inspPick'],
 ['mile','🏅',tx('hinweise.mile.t'),tx('hinweise.mile.x'),()=>(state.mileNew||[]).length>0],
 ['spec','👥',tx('hinweise.spec.t'),tx('hinweise.spec.x'),()=>(state.spec||[]).length>0],
 ['ed','✨',tx('hinweise.ed.t'),tx('hinweise.ed.x'),()=>state.hand.some(k=>CARDS[k]&&CARDS[k].ed)||state.buildings.some(b=>b.ed)],
 ['verst','🔆',tx('hinweise.verst.t'),tx('hinweise.verst.x'),()=>state.hand.some(k=>CARDS[k]&&CARDS[k].cat==='verst')],
 ['zucht','💞',tx('hinweise.zucht.t'),tx('hinweise.zucht.x'),()=>z2Marks()!==''],
 ['foerd','📣',tx('hinweise.foerd.t'),tx('hinweise.foerd.x'),()=>foerdOk()],
 ['debt','✊',tx('hinweise.debt.t'),tx('hinweise.debt.x'),()=>Object.keys(strikes()).length>0]
].map(([id,ic,t,x,w])=>({id,ic,t,x,w}));
const hintOk=(sl,id)=>!sl.run.tut; /* 0.9911a: im ganzen Tutorial keine Erstmal-Hinweise, sie kommen im ersten echten Zoo */ // 0.67a: im Tutorial erklärt Jasper alles selbst; 0.9903a: außerhalb der geführten Kapitel die normalen Erstmal-Hinweise
function hintSlot(){try{const sl=activeSlot();return sl&&sl.run?sl:null}catch(e){return null}}
function hintHide(){const el=$('hintBox');if(el){el.className='';el.innerHTML=''}}
function hintCheck(cur){let el=$('hintBox');if(!el){el=document.createElement('div');el.id='hintBox';el.setAttribute('role','status');document.body.appendChild(el)}
  const sl=hintSlot();if(!state||!sl||META.noHints||screen||state.wishIntro||state.ruleIntro||state.surprise){hintHide();return}sl.hints=sl.hints||{};
  const X={sel:selKey()&&state.phase==='play'?CARDS[selKey()]:null,cur,t:(c,x)=>(c.tags||[]).includes(x),food:c=>(c.cat==='essen'||c.cat==='attr')&&!ruhigC(c)};
  let H=state.hintNow&&!sl.hints[state.hintNow]&&hintOk(sl,state.hintNow)?HINTS.find(h=>h.id===state.hintNow):null;
  if(!H)for(const h of HINTS){if(sl.hints[h.id]||!hintOk(sl,h.id))continue;let ok=false;try{ok=h.w(X)}catch(e){}if(ok){H=h;break}}
  if(!H){hintHide();return}if(modal&&H.id!=='winter'&&!(H.id==='foerd'&&modal==='shop')){hintHide();return} // Tipp wartet, bis das Fenster zu ist (verdeckte sonst Fenster-Knöpfe)
  const cls=modal?'on inmod':'on';if(state.hintNow!==H.id){state.hintNow=H.id;el.innerHTML=''}if(el.dataset.h===H.id&&el.className===cls)return;el.dataset.h=H.id;el.className=cls;
  el.innerHTML=`<div class="hic">${H.ic}</div><div class="htx"><b>${H.t}</b><span>${bnFarbe(typeof H.x==='function'?H.x(X):H.x)}</span><div class="hbt"><button class="btn main" id="hOk">${tx('shop.verstanden')}</button><button class="btn sub" id="hOff">${tx('shop.keine_hinweise_mehr')}</button></div></div>`;
  const done=off=>{sl.hints[H.id]=1;if(off)META.noHints=1;state.hintNow=null;el.dataset.h='';Sfx.select();saveMeta();render()};$('hOk').onclick=()=>done(false);$('hOff').onclick=()=>done(true)}
// Zuchtpaare im Zoo (2.0): 💞 zwischen zwei gleichen benachbarten Gehegen, eines Stufe II, wenn noch Zucht möglich ist
function z2Marks(){const sl=activeSlot(),run=sl&&sl.run;if(!run||!run.z2||tut0Aus(run,'zucht')||state.mode!=='camp'||state.phase!=='play')return'';if(cnt(run.deck,k=>CARDS[k]&&CARDS[k].jt)>=3)return'';const idx=mkIndex(state.buildings),done=new Set(),jt=state.z2jt||[];let o='';
  const ctr=b=>{let x=0,y=0;for(const[q,r]of b.cells){const[a,c]=px(q,r);x+=a;y+=c}return[x/b.cells.length,y/b.cells.length]};
  for(const b of state.buildings){const c=CARDS[b.key];const bk=baseK(b.key);if(c.cat!=='gehege'||c.jt||c.ms||jt.includes(bk)||done.has(bk)||!CARDS[bk+'~j'])continue;const m=nbrs(b,idx).find(n=>sameArt(n.key,b.key)&&Math.max(b.lvl||1,n.lvl||1)>=2);if(!m)continue;done.add(bk);const[x1,y1]=ctr(b),[x2,y2]=ctr(m);o+=`<text class="z2pair" x="${(x1+x2)/2}" y="${(y1+y2)/2+2}" pointer-events="none">💞</text>`}return o}
// Punktebringer der Jahreszeit (Anteil an Besuchern + Natur), beste Kombo, bester Tag
function bestHtml(){const S=state.sc||{},L=Object.entries(S).filter(([id])=>state.buildings.some(b=>b.id===+id)&&CARDS[S[id].k]);if(!L.length)return'';const TA=L.reduce((t,[,e])=>t+e.a,0)||1,TS=L.reduce((t,[,e])=>t+e.s,0)||1;
  const top=L.slice().sort((x,y)=>(y[1].a/TA+y[1].s/TS)-(x[1].a/TA+x[1].s/TS)).slice(0,3),bc=L.slice().sort((x,y)=>y[1].p-x[1].p)[0],dp=state.dayPts||[],bd=dp.reduce((m,v,i)=>v>(dp[m]||0)?i:m,0);
  return`<div class="bestbox"><h3 class="sh" style="margin:0">${tx('shop.deine_punktebringer')}</h3>${top.map(([id,e],i)=>`<button class="bestrow" data-bhl="${id}"><span>${i+1}.</span><b>${CARDS[e.k].icon} ${CARDS[e.k].name}</b><i><span class="a">+${fmt(e.a)} B</span> <span class="s">+${fmt(e.s)} N</span></i></button>`).join('')}${bc&&bc[1].p>=2?`<button class="bestrow" data-bhl="${bc[0]}"><span>🎯</span>${tx('shop.beste_kombo',{icon:CARDS[bc[1].k].icon,name:CARDS[bc[1].k].name,p:bc[1].p,join:(bc[1].src||[]).map(k=>CARDS[k]?CARDS[k].icon:'').join(' ')})}</button>`:''}${dp.length?`<p style="margin:0;color:var(--muted);font-size:13px">${tx('shop.bester_tag_tag_mit_punkten',{w:bd+1,fmt:fmt(dp[bd]||0)})}</p>`:''}</div>`}
const bornHtml=()=>(state.z2born||[]).length?`<p class="resgood">${tx('shop.nachwuchs_kommt_in_dein_lauf',{join:state.z2born.map(k=>CARDS[k].icon+' '+CARDS[k].name).join(', ')})}</p>`:'';
// Winter-Wahl: zwei Bedingungen stehen fest, nach dem Herbst wählst du eine
function zlInspPick(id){const Z=state.zl;if(!Z||!(Z.inspOpts||[]).includes(id))return;Z.insp=id;Z.inspPicked=1;if(id==='hab')Z.inspHabs=habTop(state.buildings);syncCtx();modal='insp';render()}
const winterBox=(Z,box,peek,hid)=>{if(hid||inspHid())return box('zi2','❄️',tx('shop.winter_bedingung_noch'),tx('shop.wird_zu_beginn_des_herbstes'));if(Z.inspOpts&&!Z.inspPicked)return box('zi2','❄️',`${tx('shop.winter_2')} `+Z.inspOpts.map(i=>INSP[i].name).join(' oder '),Z.inspOpts.map(i=>`<b>${inspIcon({insp:i})} ${INSP[i].name}:</b> ${inspText({...Z,insp:i})}`).join('<br>')+tx('shop.du_waehlst_eine_davon_wenn'),Z.inspOpts.map(i=>INSP[i].name).join(' oder '));
  return box('zi2',inspIcon(Z),`${tx('shop.winter_2')} `+INSP[Z.insp].name,inspText(Z)+(peek||''))};
// am Ende jedes Zoos: Stufe freischalten (Zoo 3 geschafft) und Herausforderungen prüfen
function z2After(sl,run,won){const z=state.zoo||0,Z2=z2Of(sl),d=run.deckId||'grund',st=run.stage||1;run.stNew=0;run.chNow=[];if(run.seed||run.stTest)return; // 0.83a: Testlauf „4 Tage“ schaltet Stufen und Herausforderungen frei
  if(won&&z>=2&&st<STMAXN&&(Z2.st[d]||1)<=st){Z2.st[d]=st+1;run.stNew=st+1;(run.stNewAll=run.stNewAll||[]).push(st+1)}
  const x={won,z,run,sl};for(const id in CHAL){if(Z2.ch[id])continue;let ok=false;try{ok=CHAL[id].ok(x)}catch(e){}if(ok){Z2.ch[id]=1;run.chNow.push(id)}}}
const z2NewsHtml=(run,all)=>(all&&(run.stNewAll||[]).length?run.stNewAll.map(n=>`<p style="margin:0;color:var(--gold);font-weight:700">${tx('shop.stufe_fuer_freigeschaltet',{n:n,icon:DECKS[run.deckId||'grund'].icon,name:DECKS[run.deckId||'grund'].name})}</p>`).join(''):run.stNew?`<p style="margin:0;color:var(--gold);font-weight:700">${tx('shop.stufe_fuer_freigeschaltet_2',{stNew:run.stNew,icon:DECKS[run.deckId||'grund'].icon,name:DECKS[run.deckId||'grund'].name})}</p>`:'')+(run.chNow||[]).map(id=>{const C=CHAL[id];return`<p style="margin:0;color:var(--gold);font-weight:700">${tx('shop.herausforderung_geschafft',{icon:C.icon,name:C.name,w:C.rb?` ${tx('shop.regelbrecher_freigeschaltet',{icon:SPEC[C.rb].icon,name:SPEC[C.rb].name})}`:` ${tx('shop.titel',{title:C.title})}`})}</p>`}).join('');
const cperkCount=sl=>Object.values(sl&&sl.cperks||{}).reduce((t,q)=>t+(q.a||0)+(q.s||0),0);
const perkCount=sl=>Object.values(sl&&sl.perks||{}).reduce((t,q)=>t+(q.a||0)+(q.s||0),0);
/* ---------- 0.9917a: Tierwünsche – Sprechblase über einem Gehege, höchstens 1 je Jahreszeit (daten/tierwuensche.json, Texte tierwunsch) ---------- */
const TW_DATEN=/*@@DATEN:tierwuensche@@*/null;
const twOn=()=>{try{const r=runOf();if(!state||state.mode!=='camp'||!r||!r.zl)return false;if(r.tut&&!r.kamp)return false;if(r.kamp){if(kampAus('tierwuensche'))return false;const Z=KZ(r.kamp);return state.season>=((Z&&Z.tierwuensche_ab)!=null?Z.tierwuensche_ab:GELD.tierwunsch.ab)}return state.season>=GELD.tierwunsch.ab}catch(e){return false}};
const twPiles=()=>[...(state.hand||[]),...(state.deck||[]),...(state.discard||[])];
const twFree=b=>{const fc=new Set(freeCells());return b.cells.some(([q,r])=>DIRS.some(([a,c])=>fc.has(hk(q+a,r+c))))};
/* mögliche Wünsche für ein Gehege – nur solche, die noch erfüllbar und nicht schon erfüllt sind */
function twCands(b){const ix=mkIndex(state.buildings),nb=nbrs(b,ix),P=twPiles(),out=[];if(!twFree(b))return out;const own=K(b);
  for(const A of TW_DATEN.arten){if(A.key==='hab'){for(const h of habsNow())if(h!==own.hab&&HAB[h]&&!nb.some(n=>isCat(n,'gehege')&&isHab(n,h))&&P.some(k=>CARDS[k]&&CARDS[k].cat==='gehege'&&CARDS[k].hab===h))out.push({art:'hab',p:h,w:A.w})}
    else if(A.key==='karte'){const ks=[...new Set(P.map(baseK))].filter(k=>CARDS[k]&&CARDS[k].cat!=='verst'&&!sameArt(k,b.key)&&!nb.some(n=>baseK(n.key)===k));if(ks.length)out.push({art:'karte',p:ks[Math.floor(Math.random()*ks.length)],w:A.w})}
    else if(A.key==='partner'){const ks=[...new Set(P.map(baseK))].filter(k=>friendOf(k,baseK(b.key))>=0&&!nb.some(n=>friendOf(n.key,b.key)>=0));if(ks.length&&!MERKAUS&&!kampAus('freundschaften'))out.push({art:'partner',p:ks[0],w:A.w})}
    else if(A.key==='natur'){if(!nb.some(n=>isCat(n,'schutz'))&&P.some(k=>CARDS[k]&&CARDS[k].cat==='schutz'))out.push({art:'natur',w:A.w})}
    else if(A.key==='ruhe'){if(!MERKAUS&&(has(b,'scheu')||has(b,'ruhig'))&&!nb.some(n=>has(n,'trubel')))out.push({art:'ruhe',w:A.w,n:A.abende||2})}}
  return out}
/* zu Beginn jeder Jahreszeit: mit Chance ein Wunsch an einem gebauten Gehege */
function twRoll(){if(!state||state.day!==0||state.twS===state.season)return;state.twS=state.season;state.tw=null;if(!twOn()||Math.random()>=GELD.tierwunsch.chance)return;
  const G=shuffle(state.buildings.filter(b=>isCat(b,'gehege')&&!CARDS[b.key].ms));for(const b of G){const C=twCands(b);if(!C.length)continue;const tot=C.reduce((t,c)=>t+c.w,0);let r=Math.random()*tot,c=C[0];for(const x of C){r-=x.w;if(r<=0){c=x;break}}
    const T=GELD.tierwunsch;state.tw={id:b.id,art:c.art,p:c.p||null,n:c.n||0,k:0,rw:T.min+Math.floor(Math.random()*(T.max-T.min+1)),s:state.season,done:0,neu:1};return}}
const twB=()=>state&&state.tw&&state.buildings.find(b=>b.id===state.tw.id);
const twVars=W=>{const b=twB();return{name:b?CARDS[baseK(b.key)].name:'',hab:W.art==='hab'&&HAB[W.p]?HABADJ[W.p]:'',karte:W.p&&CARDS[W.p]?CARDS[W.p].name:'',n:W.n,k:W.k}};
const twText=(W,kurz)=>tx('tierwunsch.'+(kurz?'kurz_':'')+W.art,twVars(W));
/* erfüllt? (ruhe zählt am Abend, siehe twEvening) */
function twMet(W){const b=twB();if(!b)return false;const nb=nbrs(b,mkIndex(state.buildings));
  if(W.art==='hab')return nb.some(n=>isCat(n,'gehege')&&isHab(n,W.p));if(W.art==='karte')return nb.some(n=>baseK(n.key)===W.p);if(W.art==='partner')return nb.some(n=>friendOf(n.key,b.key)>=0);if(W.art==='natur')return nb.some(n=>isCat(n,'schutz'));return false}
function twPay(W){const v=twVars(W);W.done=1;state.money+=W.rw;state.stats.earned+=W.rw;state.msg={title:'💬 '+tx('tierwunsch.titel'),text:tx('tierwunsch.erfuellt',Object.assign(v,{n:W.rw}))};const m=state.msg;setTimeout(()=>{if(state&&state.msg===m){state.msg=null;render()}},4000);try{Sfx.till()}catch(e){}}
function twCheck(){const W=state&&state.tw;if(!W||W.done||state.phase!=='play')return;if(W.s!==state.season||!twB()){state.tw=null;return}if(W.art!=='ruhe'&&twMet(W))twPay(W)}
function twEvening(){const W=state&&state.tw;if(!W||W.done||W.art!=='ruhe')return;const b=twB();if(!b)return;if(nbrs(b,mkIndex(state.buildings)).some(n=>has(n,'trubel')))W.k=0;else W.k++;if(W.k>=W.n)twPay(W)}
/* Sprechblase über dem Gehege */
function twMarks(){const W=state&&state.tw;if(!W||W.done||W.s!==state.season)return'';const b=twB();if(!b||b.id===state.moving)return'';const[cx,cy]=centroid(b.cells),t='💬 '+twText(W,1),w=Math.min(46,t.length*1.55+4),y=cy-(b.cells.length>1?9:7.5);
  return`<g class="twb${W.neu?' neu':''}"><rect x="${(cx-w/2).toFixed(2)}" y="${(y-3).toFixed(2)}" width="${w.toFixed(2)}" height="6" rx="3"/><path d="M${(cx-1.2).toFixed(2)} ${(y+3).toFixed(2)} L${cx.toFixed(2)} ${(y+5).toFixed(2)} L${(cx+1.2).toFixed(2)} ${(y+3).toFixed(2)}Z"/><text x="${cx.toFixed(2)}" y="${(y+.15).toFixed(2)}">${t}</text></g>`}
