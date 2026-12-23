//@@ modul: 04-regeln-wertung
// stärkere Förderprogramme ab Zoo 3: gleiche Wirkung ×1,5, Preis ×1,8
{const sc=(o,f)=>{if(!o)return o;const r={};for(const k in o){const v=o[k];if(k==='pa'||k==='ps'){r[k==='pa'?'fa':'fs']=+(1+(pctF(v)-1)*f).toFixed(2);continue}r[k]=k==='n'?v:k==='ma'||k==='ms'?+(1+(v-1)*f).toFixed(2):k==='a'||k==='s'?Math.round(v*f):+(v*f).toFixed(3)}return r};
 const fxP=t=>String(t).replace(/([+−-])(\d+) %/g,(m,sg,n)=>sg+Math.round(+n*1.5)+' %').replace(/×(\d+),(\d+)/g,(m,a,b)=>'×'+String(+(1+(+(a+'.'+b)-1)*1.5).toFixed(2)).replace('.',','));
 for(const id of Object.keys(PROGS)){const P=PROGS[id];if(P.plus)continue;const Q={icon:P.icon,price:Math.round(P.price*1.8),plus:id};if(P.per)Q.per=(...x)=>sc(P.per(...x),1.5);if(P.mult)Q.mult=(...x)=>sc(P.mult(...x),1.5);
  Object.defineProperties(Q,{name:{get:()=>PROGS[id].name+' Plus',enumerable:true},fx:{get:()=>(PROGS[id].fx||[]).map(fxP),enumerable:true},text:{get:()=>(PROGS[id].fx||[]).map(fxP).map(x=>x.replace('|',' ')).join(' · '),enumerable:true}});PROGS['plus_'+id]=Q}}

// veredelte Karten sind eigene Exemplare: 'affen~s' erbt alles von 'affen', bleibt aber aus Listen und Zufallspools heraus
for(const k of Object.keys(CARDS))for(const e in EDS)Object.defineProperty(CARDS,k+'~'+e,{enumerable:false,value:Object.assign(Object.create(CARDS[k]),{ed:e,base:k,name:CARDS[k].name+' '+EDS[e].icon})});
// Verbesserungen nach jedem Zoo: liegen auf genau einem Exemplar im Deck (Schlüssel 'affen^star')
// Godot-Vorbereitung 2c: Prägungen stehen in daten/praegungen.json; ihre Wirkung steckt in der Wertung (Kennung = Schlüssel)
const PRAEG_DATEN=/*@@DATEN:praegungen@@*/null;
const PRAEG={};for(const d of PRAEG_DATEN.praegungen){const P={};for(const p in d)if(p!=='key')P[p]=d[p];PRAEG[d.key]=P}
// 0.76a: Prägungen mit aus:1 (🪙 Gold) werden nicht mehr ausgelost; vorhandene Karten mit ^gold behalten Prägung und Wirkung
const praegLos=()=>Object.keys(PRAEG).filter(p=>!PRAEG[p].aus);
const prKey=(k,p)=>String(k).split('^')[0]+'^'+p;
Object.setPrototypeOf(CARDS,new Proxy(Object.prototype,{get(t,k,r){if(typeof k==='string'&&k.includes('#')&&!k.includes('^')){const i=k.indexOf('#'),b0=k.slice(0,i),par=CARDS[b0];if(!par)return undefined;const F=k.slice(i+1).split('.').filter(f=>FOOD[f]);const o=derive(par,{food:F,base:par.base||b0,name:par.name+' '+F.map(f=>FOOD[f].icon).join('')});Object.defineProperty(o,'fx',{get(){return[...F.map(f=>`${FOOD[f].icon}|${FOOD[f].name}: ${FOOD[f].text}`),...(par.fx||[])]}});Object.defineProperty(CARDS,k,{enumerable:false,value:o});return o}
  if(typeof k==='string'&&k.includes('^')){const[b0,pp]=k.split('^'),par=CARDS[b0],P=PRAEG[pp];if(!par||!P)return undefined;const o=derive(par,{pr:pp,base:par.base||b0,name:par.name+' '+P.icon});Object.defineProperty(o,'fx',{get(){return[P.fx,...(par.fx||[])]}});Object.defineProperty(CARDS,k,{enumerable:false,value:o});return o}return Reflect.get(t,k,r)}}));
// ===== 0.64a Futter-System =====
// Einzelfutter liegt dauerhaft auf einer Karte: Schlüssel 'otter#kf.ho' (vor einer Prägung: 'otter#kf^star'), höchstens 2 je Karte (Futtermeister 3).
// Lebensraum-Futter: Lauf-Stufen run.fdl[h]; je Gehege +2^(Stufe−1) B und N. Kauf über den 🧺 Futtersack (2 zufällige verwendbare Futter, eines nehmen).
// Testschalter bei der Lauf-Einrichtung (META.foodOff → run.foodOff): aus = wie 0.63a.
// Godot-Vorbereitung 2b: Futter steht in daten/futter.json; Bedingungen, auf welche Karten es passt, hier in FUTTER_WIRKUNG (Kennung = Futter-Schlüssel)
const FUTTER_DATEN=/*@@DATEN:futter@@*/null;
const FUTTER_WIRKUNG={ok:{
  le:c=>(c.tags||[]).includes('show'),
  kn:c=>(c.tags||[]).includes('raubtier'),
  be:c=>(c.tags||[]).includes('bedroht'),
  mo:c=>(c.tags||[]).includes('beute'),
  mw:c=>(c.tags||[]).includes('scheu'),
  mi:c=>!!c.jt,
  gp:c=>+(String(c.shape||'').replace(/\D/g,'')||1)>=3}};
const FOOD={};for(const d of FUTTER_DATEN.futter){const F={};for(const p in d){if(p==='key')continue;F[p]=d[p];if(p==='ok'){F.ok=FUTTER_WIRKUNG.ok[d.ok];if(!F.ok)throw new Error('Wirkung fehlt: ok '+d.ok)}}FOOD[d.key]=F}
const FOODR=FUTTER_DATEN.seltenheit_gewicht.slice(),FOODRN=FUTTER_DATEN.seltenheit_name.slice(),HFOODW=FUTTER_DATEN.lebensraum_gewicht;
const HFOOD=JSON.parse(JSON.stringify(FUTTER_DATEN.lebensraum_futter));
const fdOf=k=>{const m=/#([^~^]*)/.exec(String(k));return m&&m[1]?m[1].split('.').filter(f=>FOOD[f]):[]};
const fdHas=(b,f)=>!!b&&fdOf(b.key).includes(f);
const fdKey=(k,f)=>{const s=String(k),i=s.indexOf('^'),head=i<0?s:s.slice(0,i),tail=i<0?'':s.slice(i),j=head.indexOf('#'),b0=j<0?head:head.slice(0,j),L=fdOf(head);L.push(f);return b0+'#'+L.join('.')+tail};
const fdLvB=n=>n>0?2**(n-1):0;
const foodOnRun=r=>!!r&&!!r.zl&&(!r.tut||(typeof state!=='undefined'&&state&&state.season>=1))&&!r.foodOff;
function foodOn(){try{return foodOnRun(runOf())&&!!state&&state.mode==='camp'}catch(e){return false}}
function foodLvNow(){try{const r=runOf();return foodOnRun(r)?(r.fdl||{}):{}}catch(e){return{}}}
const fdTeam=id=>{try{return(state&&state.spec||[]).includes(id)}catch(e){return false}};
// 0.71a: Futterplätze nach Seltenheit: gewöhnlich 1, selten 2, sehr selten 3; Futtermeister +1
const fdMaxK=k=>{const c=CARDS[k];const r=c&&c.rar;return(r==='sehr selten'?3:r==='selten'?2:1)+(fdTeam('futtermeister')?1:0)};
const fdSlotsHtml=k=>{try{const c=CARDS[k];if(!c||c.cat!=='gehege'||c.ms||!foodOn())return'';const n=fdOf(k).length,m=fdMaxK(k),fr=Math.max(0,m-n);return`<span class="fdslot${fr?'':' full'}" title="Futterplätze">🍽️ ${n}/${m}${fr?` · ${fr} frei`:' · voll'}</span>`}catch(e){return''}};
const sackPrice=()=>Math.round((GELD.sack+GELD.sack_plus*(state.sackN||0))*(fdTeam('tierern')?.75:1));
const sackOn=()=>foodOn();
function foodPile(){return['deck','discard','hand'].flatMap(p=>(state[p]||[]).map((k,i)=>[p,i,k]))}
function fdFits(f,k){const c=CARDS[k];if(!c||c.cat!=='gehege'||c.ms)return false;const F=fdOf(k);if(F.length>=fdMaxK(k)||F.includes(f))return false;return!FOOD[f].ok||FOOD[f].ok(c)}
// 0.96a: Gebäude-Schlüssel = Art + Futter (Ausgabe/Prägung stehen in b.ed/b.pr); Art-Vergleiche immer ohne Futter
const bldK=k=>{const F=fdOf(k);return baseK(k)+(F.length?'#'+F.join('.'):'')};
const sameArt=(a,b)=>baseK(a)===baseK(b);
// Ausbau: Futter des Gebäudes bleibt, Futter der Handkarte kommt dazu, solange Plätze frei sind und es passt
const upFdKey=(g,h)=>{let k=bldK(g);for(const f of fdOf(h))if(fdFits(f,k))k=fdKey(k,f);return k};
const ueFits=k=>{const c=CARDS[k];return!!c&&c.cat==='gehege'&&!c.pr&&!c.jt&&!c.sig&&!c.ms};
function rollFood(n){const P=foodPile(),C=[];for(const h of habsNow())if(HFOOD[h])C.push(['h:'+h,HFOODW]);
  for(const f in FOOD){const ok=f==='ue'?P.some(x=>ueFits(x[2])):P.some(x=>fdFits(f,x[2]));if(ok)C.push([f,FOODR[FOOD[f].r]])}
  const out=[];while(out.length<n&&C.length){const tot=C.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot,i=0;for(;i<C.length-1;i++){r-=C[i][1];if(r<=0)break}out.push(C.splice(i,1)[0][0])}return out}
function foodCard(o,btn){const run=runOf()||{};if(o.startsWith('h:')){const h=o.slice(2),H=HFOOD[h],n=(run.fdl||{})[h]||0,v0=fdLvB(n),v1=fdLvB(n+1);
    return`<div class="fdc hab"><span class="fdi">${H.icon}</span><div class="fdt"><small>🌍 Lebensraum-Futter · ganzer Lauf</small><b>${H.name}</b><span>Alle ${HAB[h].icon} ${HAB[h].label}-Gehege: Stufe ${n} → <b>${n+1}</b>, je Gehege <b>+${v1} B +${v1} N</b>${n?` (bisher +${v0})`:''}.</span></div>${btn}</div>`}
  const F=FOOD[o];return`<div class="fdc r${F.r}"><span class="fdi">${F.icon}</span><div class="fdt"><small>${o==='ue'?'🎁 sofort':'🐾 Einzelfutter · für '+F.for} · ${FOODRN[F.r]}</small><b>${F.name}</b><span>${F.text}.${o==='ue'?'':' Du wählst die Karte, das Futter bleibt dauerhaft auf ihr.'}</span></div>${btn}</div>`}
function foodLogAdd(t){const run=runOf();if(!run)return;(run.fdlog=run.fdlog||[]).push(`Zoo ${(run.zoo||0)+1} ${(seOf(state.season)||{}).name||''}: ${t}`)}
function foodBoxHtml(){const run=runOf();if(!run||!foodOnRun(run))return'';const L=run.fdl||{},hs=Object.keys(L).filter(h=>L[h]>0);
  return(hs.length?hs.map(h=>`${HFOOD[h].icon} ${HFOOD[h].name} · ${HAB[h].label} <b>Stufe ${L[h]}</b>: je Gehege +${fdLvB(L[h])} B +${fdLvB(L[h])} N`).join('<br>'):'Noch kein Lebensraum-Futter.')+'<br><span class="hint">Futter gibt es im Shop im Reiter 🧰 Umbau &amp; Futter: 🧺 Futtersack.</span>'}
const edFx={g:'×1,2 B|🪙 Gold-Ausgabe',s:'×2|✨ Schimmernd: das Gehege/Gebäude zählt doppelt',r:'×1,2 B|🌈 Regenbogen: für den ganzen Zoo'};
for(const k of Object.keys(CARDS))for(const e in EDS)Object.defineProperty(CARDS[k+'~'+e],'fx',{get(){return[edFx[e],...(CARDS[k].fx||[])]}});
// Zoolatro 2.0: Jungtiere ('zebras~j'): 1 Feld, halber Grundwert (aufgerundet), gleiche Eigenschaften; neben der Elternart zählen sie doppelt
for(const k of Object.keys(CARDS)){const P=CARDS[k];if(P.cat!=='gehege'||P.ms)continue;const o=Object.create(P);
  Object.defineProperties(o,{key:{value:k+'~j'},par:{value:k},jt:{value:1},shape:{value:'s1'},rar:{value:'Jungtier'},bonus_:{value:0},tags:{value:P.tags.filter(t=>t!=='gross'&&t!=='einmalig')},
    a:{get:()=>Math.ceil(CARDS[k].a/2)},s:{get:()=>Math.ceil(CARDS[k].s/2)},name:{get:()=>CARDS[k].name+' 🍼'},
    fx:{get:()=>['×2|🍼 Familie: neben einem Gehege der Elternart',...(CARDS[k].fx||[])]},text:{get:()=>'Jungtier. Neben der Elternart zählt es doppelt. '+(CARDS[k].text||'')}});
  Object.defineProperty(CARDS,k+'~j',{enumerable:false,value:o})}
const ZLMULT=z=>Math.pow(2,z); // Ziele verdoppeln sich mit jedem Zoo
const GROWMAX=3,gf=(id,st,mx=GROWMAX)=>Math.min(mx,+(1+st*(((CTX.zl||{}).grow||{})[id]||0)).toFixed(2));
const HGROW={ma:.05,ms:.05},HGMAX=1.5;
// 0.76a: aus „+X %“ wird ein Faktor ×(1+0,8·X), gerundet auf 0,05 (+25 % → ×1,2, +50 % → ×1,4); Abzüge bleiben (−10 % → ×0,9)
const pctF=x=>!x?1:x<0?+(1+x).toFixed(2):Math.round((1+.8*x)*20)/20;
let PURN=4,CROWNF=1.3; // Reinheit ab 4 verschiedenen Arten, Kronenfeld ×1,3; 0.76a: je Stufe (reinheit, krone), gesetzt in syncCtx
// Vielfalt: je Lebensraum mit mindestens 2 verschiedenen Gehege-Arten ×1,05 Natur (es gilt Vielfalt oder Reinheit, das Bessere)
function vielfalt(bs){const H=(CTX&&CTX.habs)||DEFHABS,m={};for(const h of H)m[h]=new Set();for(const b of bs){const c=K(b);if(c.cat!=='gehege'||!c.hab||!m[c.hab])continue;m[c.hab].add(spK(b.key))}const per=H.map(h=>m[h].size),lvl=Math.min(5,Math.min(...per));return{lvl,per,habs:H,f:lvl>=2?1+.05*lvl:1}}
const vfTxt=v=>v.habs.map((h,i)=>HAB[h].icon+v.per[i]).join(' ');
// Reinheit: verschiedene Gehege-Arten in einer zusammenhängenden Gruppe eines Lebensraums (gleiche Arten halten die Gruppe nur zusammen)
// 0.98a: Besucher-Vielfalt – verschiedene Gastro- bzw. Attraktions-Arten (spK), nur die bessere Gruppe zählt; ab 3 Arten ×1,1, je weitere +0,05, höchstens ×1,3 auf Besucher
const BVIEL={ab:3,f0:1.1,schritt:.05,max:1.3};
const bvF=n=>n<BVIEL.ab?1:Math.min(BVIEL.max,+(BVIEL.f0+BVIEL.schritt*(n-BVIEL.ab)).toFixed(2));
function besVielfalt(bs){const n=cat=>new Set(bs.filter(b=>isCat(b,cat)).map(b=>spK(b.key))).size,e=n('essen'),a=n('attr'),cat=a>e?'attr':'essen',k=Math.max(a,e);return{cat,n:k,e,a,f:bvF(k)}}
const purF=n=>n>=PURN?Math.min(1.6,+(1+.15*(n-PURN+1)).toFixed(2)):1;
function zlPurity(bs,idx){let best=0,bh=null,zu=0;const seen=new Set();for(const b of bs){if(seen.has(b)||!isCat(b,'gehege'))continue;const h=K(b).hab,st=[b],ks=new Set();seen.add(b);let z=0;
    while(st.length){const x=st.pop();ks.add(spK(x.key));z+=x.ate||0;if(x.pr==='zucht'&&!zu){zu=1;z+=1}for(const y of nbrs(x,idx))if(!seen.has(y)&&isCat(y,'gehege')&&K(y).hab===h){seen.add(y);st.push(y)}}const n=ks.size+z;if(n>best){best=n;bh=h}}{const WB=bs.filter(b=>isCat(b,'gehege')&&K(b).hab==='wueste'),W=new Set(WB.map(b=>spK(b.key))),wn=W.size+WB.reduce((t,b)=>t+(b.ate||0),0);if(wn>best){best=wn;bh='wueste'}}
  /* 0.9913a: Gehege mit zweitem Lebensraum zählen auch zur Gruppe dieses Lebensraums */for(const b of bs){const h2=isCat(b,'gehege')&&K(b).hab2;if(!h2)continue;const sn=new Set([b]),st=[b],ks=new Set();let z=0;while(st.length){const x=st.pop();ks.add(spK(x.key));z+=x.ate||0;for(const y of nbrs(x,idx))if(!sn.has(y)&&isCat(y,'gehege')&&isHab(y,h2)){sn.add(y);st.push(y)}}if(ks.size+z>best){best=ks.size+z;bh=h2}}
  return{n:best,hab:bh}}
// Profile der Kampagne: 16 Karten, zwei davon gegen den Schwerpunkt getauscht
// Godot-Vorbereitung 2b: Profile und Startdeck-Bausteine stehen in daten/profile.json, die Regeln wirken über den Profil-Schlüssel
const PROFIL_DATEN=/*@@DATEN:profile@@*/null;
const DECKGOAL=PROFIL_DATEN.ziel;
// ab 0.85: jedes Profil hat eine eigene kleine Regel (gilt im ganzen Lauf, nicht im Tutorial)
const DECKRULE=Object.fromEntries(PROFIL_DATEN.profile.map(d=>[d.key,d.regel]));
const runDeck=()=>{try{const r=runOf();return r&&r.zl&&!r.tut?r.deckId||'grund':''}catch(e){return''}};
const maxSpec=()=>MAXSPEC+(runDeck()==='freizeit'?1:0)+(runAus('team')?1:0);
const dkNow=()=>{try{if(typeof state==='undefined'||!state||state.mode!=='camp')return'';const sl=activeSlot(),r=sl&&sl.run;return r&&r.zl&&!r.tut?r.deckId||'grund':''}catch(e){return''}};
const kuDisc=key=>false;
const DECKS={};for(const d of PROFIL_DATEN.profile){const D={};for(const p in d)if(p!=='key'&&p!=='regel')D[p]=Array.isArray(d[p])?d[p].slice():d[p];DECKS[d.key]=D}
// Profil an die gewählten Lebensräume anpassen: Gehege aus abgewählten Lebensräumen werden gegen gleich große aus den neuen getauscht; Platzhalter _o1/_o2 = Gehege (1/2 Felder) aus den anderen gewählten Lebensräumen
const HABSUB=JSON.parse(JSON.stringify(PROFIL_DATEN.startdeck.habsub));
// 0.96: Grunddeck = je gewähltem Lebensraum 3 Gehege (1 / 2 / 3–4 Felder) + 7 Gebäude; Ersatz-Gehege nie gesperrt
const GRBLD=PROFIL_DATEN.startdeck.grund_gebaeude.slice(),GRPREF=PROFIL_DATEN.startdeck.grund_vorzug.slice();
const okK=k=>{try{return!isLocked(k)}catch(e){return true}},gSz=k=>SHAPES[CARDS[k].shape].cells.length;
function gehege3(H){const out=[],used=new Set();for(const h of H){const all=[...GRPREF,...Object.keys(CARDS)].filter((k,i,a)=>a.indexOf(k)===i&&CARDS[k]&&CARDS[k].cat==='gehege'&&CARDS[k].hab===h&&!CARDS[k].sig&&!CARDS[k].gone&&!String(k).includes('~'));
  for(const sz of[[1],[2],[3,4]]){const pick=all.find(k=>!used.has(k)&&sz.includes(gSz(k))&&okK(k))||all.find(k=>!used.has(k)&&okK(k))||all.find(k=>!used.has(k));if(pick){used.add(pick);out.push(pick)}}}
  return out}
const RQS1={...PROFIL_DATEN.startdeck.ersatz};
const bldFix=(L,H)=>L.map(k=>CARDS[k]&&CARDS[k].rq&&!H.includes(CARDS[k].rq)?(RQS1[k]||'gruen'):k);
function grundDeck(H){return gehege3(H).concat(bldFix(GRBLD,H))}
// 0.9905a: Ersatz-Gehege ohne Doppel: (1) ungenutzt+frei aus der Liste, (2) ungenutzt+frei desselben Lebensraums in anderer Größe, (3) ungenutzt+frei aus einem anderen gewählten Lebensraum (gleiche Größe zuerst), (4) wie bisher (Doppel/gesperrt). Kein Zufall.
const subGeh=hb=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return c&&c.cat==='gehege'&&c.hab===hb&&!c.sig&&!c.gone&&!c.ms&&!c.jt&&!/[~#^]/.test(k)});
const subPick=(L,h,n,used,H)=>{const ok=x=>!!x&&!!CARDS[x]&&!used.has(x)&&okK(x),ext=hb=>[...[n,1,2,3].flatMap(s=>(HABSUB[hb]&&HABSUB[hb][s])||[]),...subGeh(hb)];let p=L.find(ok)||ext(h).find(ok);
  if(!p)for(const h2 of H||[]){if(h2===h)continue;const E=ext(h2);p=E.find(x=>ok(x)&&SHAPES[CARDS[x].shape].cells.length===n)||E.find(ok);if(p)break}
  return p||L.find(okK)||L[0]};
const deckCards=(id,habs)=>{const o=DKHABS;DKHABS=habs||o;try{return friendSplit(deckCards1(id,habs),habs||DEFHABS)}finally{DKHABS=o}};
// 0.9907a: keine Freundschaften im Startdeck (außer Zebras + Giraffen): das später hinzugekommene Tier wird ersetzt – gleicher Lebensraum und gleiche Größe, dann andere Größe, dann anderer gewählter Lebensraum; nur Freigeschaltetes, nicht schon im Deck, ohne neues Paar. Sonst bleibt das Paar.
function friendSplit(d,H){if(typeof friendOf!=='function')return d;const out=d.slice(),isG=k=>!!CARDS[k]&&CARDS[k].cat==='gehege',pairOK=(a,b)=>{const i=friendOf(a,b);if(i<0)return true;const P=FRIENDS[i];return P.includes('zebras')&&P.includes('giraffen')};
  const habL=h=>[...GRPREF.filter(k=>CARDS[k]&&CARDS[k].hab===h),...subGeh(h)].filter((k,i,a)=>a.indexOf(k)===i);
  for(let j=0;j<out.length;j++){const k=out[j];if(!isG(k)||out.slice(0,j).every(x=>!isG(x)||pairOK(x,k)))continue;const h=CARDS[k].hab,n=gSz(k),inD=new Set(out),fine=x=>!inD.has(x)&&okK(x)&&out.every((y,i)=>i===j||!isG(y)||pairOK(y,x));
    const S=habL(h),C=[...S.filter(x=>gSz(x)===n),...S,...H.filter(x=>x!==h).flatMap(h2=>{const L=habL(h2);return[...L.filter(x=>gSz(x)===n),...L]})],p=C.find(fine);if(p)out[j]=p}
  return out}
// 0.9907a: Startdecks neu. Gebäude-Profile: 9 Gehege (gehege3) + 2 Attraktionen, 2 Gastro, 2 Naturschutz (Wunschliste geb) + 1 Spezial.
// Lebensraum-Profile: 10 Gehege (4 aus inn + 1 eigenes + 3 und 2 aus den anderen gewählten Lebensräumen, Reihenfolge der Wahl) + 2 Gastro, 2 Naturschutz, 1 Attraktion + 1 Spezial.
// Fehlende/gesperrte Gebäude: zuerst passende zum Lebensraum (rq, gewöhnlich), dann Grundgebäude; nur Freigeschaltetes, keine Doppel. Kein Zufall.
const BLDCAT=['attr','essen','schutz'],GRBALL=[...new Set([...PROFIL_DATEN.startdeck.kern,...PROFIL_DATEN.startdeck.grund_gebaeude])];
const bldCands=(cat,own,H)=>{const ok0=k=>{const c=CARDS[k];return!!c&&c.cat===cat&&!c.sig&&!c.gone&&!c.ms&&!c.jt&&!/[~#^]/.test(k)&&(!c.rq||H.includes(c.rq))};
  const R=own?Object.keys(CARDS).filter(k=>ok0(k)&&CARDS[k].rq===own&&CARDS[k].rar==='gewöhnlich'):[];return[...R,...GRBALL.filter(ok0),...Object.keys(CARDS).filter(k=>ok0(k)&&CARDS[k].rar==='gewöhnlich')].filter((k,i,a)=>a.indexOf(k)===i)};
function bldSet(D,H){const own=HAB[D.type]?D.type:null,need=own?{attr:1,essen:2,schutz:2}:{attr:2,essen:2,schutz:2},out=[],used=new Set(),fix=k=>bldFix([k],H)[0];
  const sp=D.spezial?fix(D.spezial):null;if(sp)used.add(sp);
  for(const k of(D.geb||(D.inn||[]).filter(x=>CARDS[x]&&CARDS[x].cat!=='gehege'))){if(!CARDS[k]||k===D.spezial)continue;const f=fix(k),c=CARDS[f].cat;if(need[c]>0&&!used.has(f)&&(D.geb?okK(f)||CARDS[f].sig:true)){need[c]--;out.push(f);used.add(f)}}
  for(const cat of BLDCAT)while(need[cat]>0){const L=bldCands(cat,own,H).filter(k=>!used.has(k)),p=L.find(okK)||L[0];if(!p)break;out.push(p);used.add(p);need[cat]--}
  return(sp?[sp]:[]).concat(out)}
function gehN(h,n,used,H){const out=[],all=[...GRPREF,...subGeh(h)].filter((k,i,a)=>a.indexOf(k)===i&&CARDS[k]&&CARDS[k].hab===h),S=[[1],[2],[3,4],[1,2,3,4],[1,2,3,4],[1,2,3,4]];
  for(let i=0;i<n;i++){const sz=S[i%S.length],pick=all.find(k=>!used.has(k)&&sz.includes(gSz(k))&&okK(k))||all.find(k=>!used.has(k)&&okK(k))||subPick([],h,sz[0],used,H);if(!pick)break;used.add(pick);out.push(pick)}return out}
const deckCards1=(id,habs)=>{const D=DECKS[id]||DECKS.grund,H=habs||DEFHABS;if(!D.type)return grundDeck(H);if(!HAB[D.type])return gehege3(H).concat(bldSet(D,H));
  const own=D.type,G=(D.inn||[]).filter(k=>CARDS[k]&&CARDS[k].cat==='gehege'),used=new Set(G),oth=H.filter(h=>h!==own);G.push(...gehN(own,1,used,H));
  if(oth.length>=2)G.push(...gehN(oth[0],3,used,H),...gehN(oth[1],2,used,H));else if(oth.length===1)G.push(...gehN(oth[0],5,used,H));else G.push(...gehN(own,5,used,H));
  return G.concat(bldSet(D,H))};
const typeOfCard=c=>c.hab||c.cat;
// Kampagne: jeder Zoo wird schwerer (Gelände, Felsen, Ereignisse, Ziele)
// Godot-Vorbereitung 2b: Kampagne, Würfel-Pool, Felsen, Schrumpfen und Naturfelder stehen in daten/gelaende.json
const CAMP=JSON.parse(JSON.stringify(GELAENDE_DATEN.kampagne));
const CAMP_GOAL=CAMP.length;
// ab 0.85: Gelände je Zoo gewürfelt (ohne Wiederholung, Zerklüftet erst ab Zoo 3), gespeichert in run.maps
const MAPPOOL=GELAENDE_DATEN.wuerfel_pool.slice();
function mapRoll(run){if(!run||!run.zl||(run.tut&&run.zoo<2))return;run.maps=run.maps||{};if(run.maps[run.zoo])return;const used=Object.keys(run.maps).filter(k=>+k<run.zoo).map(k=>run.maps[k]);
  const vb=m=>typeof WRCTX!=='undefined'&&WRCTX&&paarVerboten(m,WRCTX.rule); /* 0.89a: Weltreise-Auflage steht vorher fest */
  let pool=MAPPOOL.filter(m=>!used.includes(m)&&!(m==='zerkluftet'&&run.zoo<2)&&!vb(m));if(!pool.length)pool=MAPPOOL.filter(m=>!(m==='zerkluftet'&&run.zoo<2)&&!vb(m));run.maps[run.zoo]=pool[Math.floor(Math.random()*pool.length)]}
const MAPROCKS={...GELAENDE_DATEN.felsen};
const cfOf=run=>{const c=campCfg(run.zoo),m=run.maps&&run.maps[run.zoo];if(!m)return run.deckId==='alpen'&&run.zl&&!run.tut?{...c,rocks:(c.rocks||0)+3}:c;const z=run.zoo||0,rk=(z===0?0:m==='zerkluftet'?3:Math.max(MAPROCKS[m]||0,2*z-2))+(run.deckId==='alpen'&&run.zl&&!run.tut?3:0);return{...c,map:m,rocks:rk}};
function campCfg(z){if(z<CAMP.length)return CAMP[z];const ks=Object.keys(MAPS),e=z-CAMP.length+1;return{map:ks[z%ks.length],rocks:6+2*e,k:3,n:2,spring:true,hard:true,mult:2.2+.5*e}}
const axXY=(q,r)=>[Math.sqrt(3)*(q+r/2),1.5*r];
function connectedPart(cells,ctr){if(!cells.length)return cells;const set=new Set(cells.map(c=>hk(...c))),[ox,oy]=ctr||[0,0],dd=c=>{const[x,y]=axXY(...c);return Math.hypot(x-ox,y-oy)};
  let start=cells.reduce((b,c)=>dd(c)<dd(b)?c:b,cells[0]); // 0.86a: ctr = Mitte (shrinkMap), sonst Ursprung
  const seen=new Set([hk(...start)]),q=[start];while(q.length){const[a,b]=q.pop();for(const[dq,dr]of DIRS){const k=hk(a+dq,b+dr);if(set.has(k)&&!seen.has(k)){seen.add(k);q.push([a+dq,b+dr])}}}
  return cells.filter(c=>seen.has(hk(...c)))}
// star-shaped outline around the centre: rim(angle) gives the radius
function starShape(rim,lo,hi){let best=null;
  for(let base=3;base<9;base+=.05){const cells=connectedPart(hexDisc(10).filter(([q,r])=>{const[x,y]=axXY(q,r),d=Math.hypot(x,y)/Math.sqrt(3);return d<=base+rim(Math.atan2(y,x))}));
    if(cells.length>=lo&&cells.length<=hi)return cells;if(cells.length>hi)return best||cells;best=cells}return best}
function addPatches(t,set,habs,rnd,minSize=2,maxSize=4){const pick=a=>a[Math.floor(rnd()*a.length)],cells=[...set].map(k=>k.split(',').map(Number));
  const touches=([q,r],own)=>DIRS.some(([dq,dr])=>{const k=hk(q+dq,r+dr);return t.has(k)&&!own.has(k)});
  for(const h of habs){for(let tries=0;tries<80;tries++){const seed=pick(cells);if(t.has(hk(...seed))||touches(seed,new Set()))continue;
    const size=minSize+Math.floor(rnd()*(maxSize-minSize+1)),patch=[seed],own=new Set([hk(...seed)]);
    for(let g=0;g<40&&patch.length<size;g++){const[pq,pr]=pick(patch),[dq,dr]=pick(DIRS),n=[pq+dq,pr+dr],k=hk(...n);
      if(set.has(k)&&!t.has(k)&&!own.has(k)&&!touches(n,own)){patch.push(n);own.add(k)}}
    if(patch.length>=Math.min(2,minSize)){patch.forEach(p=>t.set(hk(...p),h));break}}}}
function addRocks(t,set,n,rnd){const cells=[...set];let placed=0;
  for(let tries=0;placed<n&&tries<300;tries++){const k=cells[Math.floor(rnd()*cells.length)];if(t.has(k))continue;
    const[q,r]=k.split(',').map(Number);if(DIRS.some(([dq,dr])=>t.get(hk(q+dq,r+dr))==='block'))continue;t.set(k,'block');placed++}}
// 0.91: Gelände etwa 80 %: die äußersten Felder (mit etwas Zufall) fallen weg, das Gelände bleibt zusammenhängend
const MAPSHRINK=GELAENDE_DATEN.schrumpfen,d4Now=()=>{try{return isD4(runOf())}catch(e){return false}};
function shrinkMap(m,rnd){const n0=m.cells.length,keep=Math.round(n0*MAPSHRINK*(d4Now()?.8:1));if(keep>=n0)return m;let cx=0,cy=0;for(const c of m.cells){const[x,y]=axXY(...c);cx+=x;cy+=y}cx/=n0;cy/=n0;
  const sc=m.cells.map(c=>{const[x,y]=axXY(...c);return[c,Math.hypot(x-cx,y-cy)+rnd()*1.8]}).sort((a,b)=>a[1]-b[1]),cells=connectedPart(sc.slice(0,keep).map(e=>e[0]),[cx,cy]), // 0.86a: von der Mitte aus (vorher Ursprung: Flusstal konnte selten auf 1 Feld schrumpfen)
  set=new Set(cells.map(c=>hk(...c)));
  for(const k of[...m.terr.keys()])if(!set.has(k))m.terr.delete(k);return{...m,cells}}
// 0.71a: Naturfelder fest verteilen – 18 je Zoo, nur gewählte Lebensräume, Flecken zu 2–4 (Flusstal: Wasser als Fluss-Strang)
// Schwerpunkt je Gelände: die erste Variante, deren Lebensräume alle gewählt sind, sonst die letzte
const NATN=GELAENDE_DATEN.naturfelder,NATFOCUS=Object.fromEntries(Object.entries(GELAENDE_DATEN.natur_fokus).map(([k,V])=>[k,H=>({...(V.find(v=>Object.keys(v).every(h=>H.includes(h)))||V[V.length-1])})]));
const natNow=()=>{let n;try{n=stW('natur',NATN)}catch(e){n=NATN}return d4Now()?Math.round(n*.8):n}; // 0.76a: Naturfelder je Stufe (18/15/12/9)
function natQuota(key,H,n=NATN){const F=(NATFOCUS[key]||(()=>({})))(H),q={};let left=n;for(const h of H)if(F[h]){q[h]=Math.round(F[h]*n/NATN);left-=q[h]} // 0.76a: Schwerpunkt anteilig zur Zahl der Naturfelder
  const rest=H.filter(h=>!F[h]);if(!rest.length){const fs=H.filter(h=>F[h]);let i=0;while(left>0){q[fs[i%fs.length]]++;left--;i++}return q}
  const b=Math.floor(left/rest.length);let r=left-b*rest.length;rest.forEach(h=>{q[h]=b+(r>0?1:0);if(r>0)r--});return q}
function natPlace(m,key,H,rnd){const t=m.terr,set=new Set(m.cells.map(c=>hk(...c))),pick=a=>a[Math.floor(rnd()*a.length)];
  for(const[k,v]of[...t])if(HAB[v])t.delete(k);
  let ALLOW=null;const free=k=>set.has(k)&&!t.has(k)&&(!ALLOW||ALLOW(k)),nbs=k=>{const[q,r]=k.split(',').map(Number);return DIRS.map(([dq,dr])=>hk(q+dq,r+dr))};
  const touch=(k,own)=>nbs(k).some(n=>t.has(n)&&HAB[t.get(n)]&&!own.has(n));
  const edge=[...set].filter(k=>nbs(k).some(n=>!set.has(n)));
  const Q=WRCTX?wrQuota(m,H):natQuota(key,H,natNow());let placed=0; // 0.85a: Weltreise eigene Verteilung (ohne Stufen-Naturfelder)
  // Flusstal: Wasser als zusammenhängender Strang von links nach rechts
  if(key==='flusstal'&&Q.wasser){const X=k=>axXY(...k.split(',').map(Number))[0];const xs=[...set].map(X),xmin=Math.min(...xs);
    for(let tries=0;tries<60;tries++){const st=pick([...set].filter(k=>free(k)&&X(k)<xmin+3));if(!st)break;const path=[st],own=new Set([st]);
      while(path.length<Q.wasser){const cur=path[path.length-1],c=nbs(cur).filter(n=>free(n)&&!own.has(n)&&X(n)>=X(cur)-.1&&!nbs(n).some(z=>own.has(z)&&z!==cur));if(!c.length)break;const e=c.filter(n=>X(n)>X(cur)+.5),nx=e.length&&rnd()<.75?pick(e):pick(c);path.push(nx);own.add(nx)}
      if(path.length===Q.wasser){path.forEach(k=>t.set(k,'wasser'));placed+=path.length;Q.wasser=0;break}}}
  const sizes=n=>{const o=[];if(WRCTX){const a=WRL.fleck_min,b=WRL.fleck_max;while(n>0){let s=n<=b?n:a+Math.floor(rnd()*(b-a+1));if(n-s>0&&n-s<a)s=Math.max(a,n-a);o.push(s);n-=s}return o}while(n>0){const s=n<=4?n:2+Math.floor(rnd()*Math.min(3,n-3));o.push(s);n-=s}return o};
  const patch=(h,size,strict)=>{const seeds=(key==='bucht'&&(h==='wasser'||h==='wueste')?edge:[...set]).filter(k=>free(k)&&(!strict||!touch(k,new Set())));
    for(let tries=0;tries<40&&seeds.length;tries++){const sd=pick(seeds),p=[sd],own=new Set([sd]);
      for(let g=0;g<60&&p.length<size;g++){const c=nbs(pick(p)).filter(n=>free(n)&&!own.has(n)&&(!strict||!touch(n,own)));if(c.length){const n=pick(c);p.push(n);own.add(n)}}
      if(p.length===size){p.forEach(k=>t.set(k,h));return size}}return 0};
  const order=Object.keys(Q).filter(h=>Q[h]>0).sort((a,b)=>Q[b]-Q[a]);
  for(const h of order)for(const sz of sizes(Q[h])){let got=patch(h,sz,true)||patch(h,sz,false);if(!got){for(let s2=sz-1;s2>=1&&!got;s2--)got=patch(h,s2,false)}placed+=got}
  // 0.87a: Arktis gewählt → in der Arktis-Zone (obere Hälfte wie auf dem Bildschirm) mindestens ⅔ der bebaubaren Felder neutral oder Arktis; sonst fremde Flecken in den Süden verlegen
  if(H.includes('arktis')&&!TUTNOW){const N=northOf(m.cells,viewRotFor(m.cells,key)),NS=new Set(N.ks),nk=N.ks.filter(k=>t.get(k)!=='block'),bad=()=>nk.filter(k=>{const v=t.get(k);return HAB[v]&&v!=='arktis'});
    const ok=()=>bad().length*3<=nk.length;
    for(let g=0;g<40&&!ok();g++){const B=bad(),seen=new Set();let best=null;for(const k0 of B){if(seen.has(k0))continue;const h=t.get(k0),C=[k0];seen.add(k0);for(let i=0;i<C.length;i++)for(const n of nbs(C[i]))if(!seen.has(n)&&t.get(n)===h){seen.add(n);C.push(n)}const nN=C.filter(k=>NS.has(k)).length;if(!best||nN>best.nN)best={h,C,nN}}
      if(!best)break;for(const k of best.C)t.delete(k);ALLOW=k=>!NS.has(k);let left=best.C.length;
      for(const sz of sizes(left)){let got=patch(best.h,sz,true)||patch(best.h,sz,false);if(!got){for(let s2=sz-1;s2>=1&&!got;s2--)got=patch(best.h,s2,false)}left-=got}
      ALLOW=null;if(left>0){const back=best.C.filter(k=>!NS.has(k)&&!t.has(k));for(const k of back){if(left<=0)break;t.set(k,best.h);left--}if(left>0){for(const k of best.C){if(left<=0)break;if(!t.has(k)){t.set(k,best.h);left--}}break}}}}
  return m}
function genMap(key,rnd=Math.random,extra=0){const m=shrinkMap(genMap0(key,rnd,extra),rnd);if(WRCTX&&wrBon('boden')){const R=shuffle([...m.terr].filter(e=>e[1]==='block').map(e=>e[0]),rnd).slice(0,3);for(const k of R)m.terr.delete(k)} // 0.85a: 🪨 Leichter Boden = 3 Felsen weniger
  const H=(GENHABS&&GENHABS.length?GENHABS:DEFHABS).filter(h=>HAB[h]);return natPlace(m,key,H,rnd)}
function genMap0(key,rnd=Math.random,extra=0){const t=new Map(),pick=a=>a[Math.floor(rnd()*a.length)],habs=DEFHABS.slice();let cells;
  if(key==='flusstal'){cells=[];for(let row=0;row<7;row++)for(let c=0;c<13;c++)cells.push([c-Math.floor(row/2),row]);
    let row=2+Math.floor(rnd()*3);const at=(c,rw)=>hk(c-Math.floor(rw/2),rw);
    for(let c=0;c<13;c++){t.set(at(c,row),'wasser');if(c<12&&rnd()<.55){const nr=Math.max(1,Math.min(5,row+(rnd()<.5?-1:1)));if(nr!==row){t.set(at(c,nr),'wasser');row=nr}}}
    const set=new Set(cells.map(c=>hk(...c)));addPatches(t,set,['savanne','wald','wueste'],rnd);addRocks(t,set,4,rnd)}
  else if(key==='bucht'){const ph=rnd()*Math.PI*2,ph2=rnd()*Math.PI*2;
    cells=starShape(a=>1.25*Math.cos(3*(a-ph))+.35*Math.cos(5*a+ph2),88,95);const set=new Set(cells.map(c=>hk(...c)));
    const edge=cells.filter(([q,r])=>DIRS.some(([dq,dr])=>!set.has(hk(q+dq,r+dr))));
    const angd=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));const ang=c=>{const[x,y]=axXY(...c);return Math.atan2(y,x)};
    const bay=ph+Math.PI/3+2*Math.PI/3*Math.floor(rnd()*3),cape=ph+2*Math.PI/3*Math.floor(rnd()*3);
    edge.filter(c=>angd(ang(c),bay)<.5).slice(0,9).forEach(c=>t.set(hk(...c),'wasser'));
    edge.filter(c=>angd(ang(c),cape)<.35&&!t.has(hk(...c))).slice(0,6).forEach(c=>t.set(hk(...c),'wueste'));
    addPatches(t,set,['savanne','wald'],rnd);addRocks(t,set,4,rnd)}
  else if(key==='huegel'){const flip=rnd()<.5,ca=flip?[-2,-4]:[-4,-2],cb=flip?[2,4]:[4,2],A=hexDisc(3,...ca),B=hexDisc(3,...cb);
    const inAB=new Set([...A,...B].map(c=>hk(...c))),line=[],N=12;
    for(let i=0;i<=N;i++){let fq=ca[0]+(cb[0]-ca[0])*i/N,fr=ca[1]+(cb[1]-ca[1])*i/N,fs=-fq-fr,q=Math.round(fq),r=Math.round(fr),s2=Math.round(fs);
      const dq=Math.abs(q-fq),dr=Math.abs(r-fr),ds=Math.abs(s2-fs);if(dq>dr&&dq>ds)q=-r-s2;else if(dr>ds)r=-q-s2;if(!inAB.has(hk(q,r)))line.push([q,r])}
    const bridge=new Map();line.forEach(([q,r])=>{for(const[dq,dr]of[[0,0],...DIRS]){const c=[q+dq,r+dr];if(!inAB.has(hk(...c)))bridge.set(hk(...c),c)}});
    cells=[...A,...bridge.values(),...B];const set=new Set(cells.map(c=>hk(...c)));
    for(const ctr of[ca,cb]){t.set(hk(...ctr),'wald');const nb=DIRS.map(([dq,dr])=>[ctr[0]+dq,ctr[1]+dr]);for(let i=0;i<3;i++){const n=pick(nb);t.set(hk(...n),'wald')}}
    line.forEach(c=>t.set(hk(...c),'savanne'));[...bridge.values()].forEach(c=>{if(!t.has(hk(...c))&&rnd()<.3)t.set(hk(...c),'savanne')});
    addPatches(t,set,['wasser','wueste'],rnd);addRocks(t,set,4,rnd)}
  else if(key==='zerkluftet'){const ph=rnd()*Math.PI*2,ph2=rnd()*Math.PI*2,j=Array.from({length:12},()=>rnd()*.6-.3);
    cells=starShape(a=>.9*Math.cos(5*(a-ph))+.55*Math.cos(9*a+ph2)+j[Math.floor(((a+Math.PI)/(2*Math.PI))*12)%12],96,102);
    const set=new Set(cells.map(c=>hk(...c)));addPatches(t,set,['wueste','wueste',pick(habs),pick(habs)],rnd);addRocks(t,set,11,rnd)}
  else{cells=hexDisc(5);const set=new Set(cells.map(c=>hk(...c)));addPatches(t,set,[...habs,pick(habs),pick(habs)],rnd);addRocks(t,set,5,rnd)}
  if(extra)addRocks(t,new Set(cells.map(c=>hk(...c))),extra,rnd);
  return{key,cells,terr:t}}

function mkIndex(bs){const m=new Map();for(const b of bs)for(const[q,r]of b.cells)m.set(hk(q,r),b);return m}
// Umkreis von 2 Feldern (für Stress): alle Gebäude, die höchstens 2 Felder entfernt sind
function nbrs2(b,idx){const s=new Set();for(const[q,r]of b.cells)for(const[dq,dr]of DIRS)for(const[eq,er]of[[0,0],...DIRS]){const o=idx.get(hk(q+dq+eq,r+dr+er));if(o&&o!==b)s.add(o)}return[...s]}
function nbrs(b,idx){const s=new Set();for(const[q,r]of b.cells)for(const[dq,dr]of DIRS){const o=idx.get(hk(q+dq,r+dr));if(o&&o!==b)s.add(o)}return[...s]}
const natCells=(cells,hab)=>hab?cnt(cells,([q,r])=>TERR.get(hk(q,r))===hab):0;
const upStep=b=>Math.ceil(b.cells.length/2); // Ausbau: +1 B und +1 N je angefangene 2 Felder
// Mehrfach gebaut und ausgebaut: Anteil am eigenen Wert (Grundwert plus die Boni, die es selbst bekommt), seit 0.61a
const DUPW=[1,.75,.25],LVLW=[0,0,.75,1.25]; // 0.61a: Ausbau +75 % / +50 % des eigenen Werts
const dupW=n=>hasSpec('rb_klon')||(n===1&&hasSpec('zwilling'))?1:DUPW[Math.min(n,2)];
const dupOf=(b,bs)=>{let n=0;for(const x of bs){if(x===b)break;if(sameArt(x.key,b.key))n++}return n};
// 0.90a: Show-Bonus je Auslöser ×1,35 (Belugas ×1,45, Leckerli ×1,5), Trubel/Tribüne zählen doppelt; Nova (Bühne) verdoppelt, alles höchstens ×2,5
// 0.99a Merkmale ausgleichen: alle Zahlen an einer Stelle (Show/Ruhe/Versteck/Revier je Auslöser additiv, gerundet auf 0,05, höchstens MERKMAX)
const MERK={show:.4,belugas:.5,le:.55,ruhe:.4,versteck:.4,revier:.4,max:2.25}; // 0.9901a: alle ×1,4 je Auslöser
const SHOWS={'':MERK.show,belugas:MERK.belugas,le:MERK.le},SHOWMAX=MERK.max,showF=(sh,k,bu)=>Math.min(SHOWMAX,Math.round((1+(SHOWS[k||'']||MERK.show)*sh*(bu?2:1))*20)/20);
const merkF=(n,st)=>n>0?Math.min(MERK.max,Math.round((1+st*n)*20)/20):1;
// 0.93a: Auslöser des Show-Bonus (aus evalB herausgezogen, auch fürs Spektrum im Detail-Fenster): normale Gastro/Attraktionen daneben + Nova + Bistro (Savanne) höchstens 2, dazu Trubel-Nachbarn und Tribünen (Umkreis 2) doppelt, zusammen höchstens 4
// 0.99a: Auslöser sind nur trubelige Gastro/Attraktionen daneben (je 1), Tribüne im Umkreis 2 wie ein trubeliger Nachbar, Nova (Bühne) 1 und verdoppelt, Safari-Bistro für Savannen-Showtiere 1
function showN(b,c,nb,idx,vs){return Math.min(4,cnt(nb,n=>(isCat(n,'essen')||isCat(n,'attr'))&&trubelC(n))+cnt(nbrs2(b,idx),n=>n.key==='tribuene'&&!nb.includes(n))+(vs.has('buehne')?1:0)+(c.hab==='savanne'&&nb.some(n=>n.key==='bistro')?1:0))}
const ruheN=(c,nb,vs)=>(c.tags||[]).includes('scheu')?cnt(nb,n=>(isCat(n,'essen')||isCat(n,'attr'))&&ruhigC(n))+(vs&&vs.has('ruhezone')?1:0):0, // 🤫 Ruhe: scheue Tiere neben ruhigen Gebäuden
  versteckN=(c,nb,vs)=>(c.tags||[]).includes('beute')?cnt(nb,n=>isCat(n,'schutz'))+(vs&&vs.has('tarnzelt')?1:0):0, // 🌿 Versteck: Beute neben Naturschutz
  revierN=(b,c,nb,idx,vs)=>(c.tags||[]).includes('raubtier')?cnt(nbrs2(b,idx),n=>!nb.includes(n)&&n!==b&&has(n,'beute'))+(vs&&vs.has('faehrte')?1:0):0; // 🦷 Revier: Beute in genau 2 Feldern Abstand
const SHOWBORED=.8; // 0.93a: Showtier ohne Auslöser ×0,8 B
const STRESS=.3,STRZ0=.05,STRMAX=.4;let STRZ=STRZ0;const strzNow=()=>STRZ0; // Show-Bonus je Auslöser; Stress: ×0,95 Natur (−0,05) für den ganzen Zoo je Störer, höchstens ×0,6
// ===== 0.9907a: Lage am Rand (Testphase, META.lage) – Daten daten/lagen.json, Wirkung über Kennung =====
const LAGE_DATEN=/*@@DATEN:lagen@@*/null,LAGE={};for(const L of LAGE_DATEN.lagen)LAGE[L.key]=L;
const LAGE_WIRKUNG={
  autobahn:(c,T)=>c.cat==='gehege'?[['×0,8 N',1,.8],...(T('scheu')?[['scheu ×0,8 N',1,.8]]:[])]:[],
  mall:c=>c.cat==='essen'?[['×1,2 B',1.2,1]]:[],
  freizeitpark:c=>c.cat==='attr'?[['×1,2 B',1.2,1]]:[],
  wald:(c,T)=>c.cat==='gehege'&&T('scheu')?[['scheu ×1,2 N',1,1.2]]:[],
  see:c=>c.cat==='gehege'&&c.hab==='wasser'?[['×1,2 N',1,1.2]]:[],
  bahnhof:(c,T)=>[['×1,2 B',1.2,1],...(c.cat==='gehege'&&T('scheu')?[['scheu ×0,8 N',1,.8]]:[])]};
let LAGESET=null,LAGEREF=null;
function lageFx(b,c){const L=CTX.lage;if(!L||!LAGE[L.key]||!L.area)return[];if(LAGEREF!==L.area){LAGEREF=L.area;LAGESET=new Set(L.area)}if(!b.cells.some(([q,r])=>LAGESET.has(hk(q,r))))return[];
  const D=LAGE[L.key],f=LAGE_WIRKUNG[D.wirkung];if(!f)return[];return f(c,t=>(c.tags||[]).includes(t)).map(([l,fa,fs])=>[`${D.icon} ${D.name}: ${l}`,fa,fs])}
// 0.9907a: neue Profil-Regeln (Faktoren je Gebäude)
function profFx(b,c,nb){const dk=CTX.dk,o=[],T=t=>(c.tags||[]).includes(t),geh=c.cat==='gehege';if(!dk)return o;
  if(dk==='freizeit'&&geh&&nb.some(n=>isCat(n,'attr'))){if(T('show'))o.push(['🎩 Zirkusdirektor: Showtier neben Attraktion',1.2,1]);if(T('scheu'))o.push(['🎩 Zirkusdirektor: scheu neben Attraktion',1,.8])}
  if(dk==='geniesser'&&c.cat==='essen'){const A=new Set(nb.filter(n=>isCat(n,'gehege')).map(n=>baseK(String(n.key).split('#')[0])));if(A.size>=2)o.push(['🧑‍🍳 Sterneköchin: 2+ Tierarten daneben',1.2,1]);if(nb.some(n=>isCat(n,'essen')))o.push(['🧑‍🍳 Konkurrenz: Gastro daneben',.8,1])}
  if(dk==='forscher'&&c.cat==='schutz'&&nb.some(n=>isCat(n,'gehege')&&has(n,'bedroht')))o.push(['🧑‍🔬 Biologin: neben bedrohtem Tier',1,1.2]);
  if(dk==='kueste'&&geh&&c.hab==='wasser'&&!nb.some(n=>isCat(n,'gehege')&&isHab(n,'wasser')))o.push(['🧑‍✈️ Kapitänin: Wasser-Gehege ohne Wasser-Nachbar',1,.8]);
  if(dk==='oase'){if(geh&&c.hab==='wueste')o.push(['🧞 Dschinn: Wüsten-Gehege',1.2,1]);if(c.cat==='schutz')o.push(['🧞 Dschinn: Naturschutz',1,.8])}
  return o}
// value of one building, with a labelled breakdown
function evalB(b,bs,idx,parts){const c=K(b),nb=nbrs(b,idx);let a=c.a,s=c.s,stN=0;if((c.cat==='attr'||c.cat==='essen')&&hasSpec('quer')){const t=a;a=s;s=t}const vs=vsPick(b,c,nb,bs,idx),wq=vs.has('winterquartier');const base0=[a,s];
  const add=(label,da,ds,m)=>{da=da||0;ds=ds||0;if(!da&&!ds)return;a+=da;s+=ds;if(parts)parts.push(m?{label,a:da,s:ds,fa:m.fa==null?1:m.fa,fs:m.fs==null?1:m.fs}:{label,a:da,s:ds})}; // 0.81a: m = Faktor (fa/fs) für das Detail-Fenster
  if(c.hab){add(`${HAB[c.hab].label}-Nachbarn`,cnt(nb,n=>isCat(n,'gehege')&&isHab(n,c.hab)),0);add(`${HAB[c.hab].label}-Naturfläche`,0,natCells(b.cells,c.hab));
    if(CTX.dk==='kueste'&&c.cat==='gehege'&&c.hab==='wasser')add('🐟 Schwarm (Die Kapitänin)',0,cnt(nb,n=>isCat(n,'gehege')&&isHab(n,'wasser')));
    if(CTX.dk==='geniesser'&&c.cat==='gehege'){const nf=fdOf(b.key).length;if(nf)add(`🧑‍🍳 Futter +${nf}/+${nf} (Sterneköchin)`,nf,nf)} // 0.9907a
    if(CTX.dk==='alpen'&&c.cat==='gehege'){const r=Math.min(2,rocksNb(b));if(r)add('⛰️ Der Gipfelstürmer: Felsen',r,0)}
    if(CTX.winter&&cold(c.hab)&&!wq&&!hasSpec('rb_winter')&&!nb.some(n=>n.key==='tropenhaus'))add('Winterkälte',-1,0);if(CTX.season===1&&hot(c.hab)&&!(c.hab==='arktis'&&nb.some(n=>n.key==='polarstation')))add('Sommerhitze',-1,0)}
  if(c.bonus){const r=c.bonus(nb,bs,b);add('Kartenbonus',r.a,r.s)}
  {const F=fdOf(b.key);if(F.length){if(F.includes('kf'))add('🥩 Kraftfutter',2,2);if(F.includes('be'))add('🫐 Beeren',0,3);if(F.includes('mo'))add('🥕 Möhrchen',3,0);if(F.includes('mw'))add('🐛 Mehlwürmer',0,3);if(F.includes('gp'))add('📦 Großpackung',3,3);if(F.includes('ho')){const g=cnt(nbrs2(b,idx),n=>isCat(n,'essen'));if(g)add('🍯 Honig: Gastro in der Nähe',g,0)}}
   if(c.cat==='gehege'&&c.hab&&CTX.fdl){const n=CTX.fdl[c.hab]||0;if(n){const v=fdLvB(n),H=HFOOD[c.hab];add(`${H.icon} ${HAB[c.hab].label}-Futter ${H.name} (Stufe ${n})`,v,v)}}}
  const pct=[],pctAdd=(name,e)=>{if(!e)return;const n=e.n==null?1:e.n;if(e.fa!=null||e.fs!=null){if(n>0)pct.push([name,e.fa||1,e.fs||1,n])}else if(e.pa!=null||e.ps!=null){if(n>0)pct.push([name,pctF(e.pa||0),pctF(e.ps||0),n])}else add(name,e.a,e.s)};
  for(const id of CTX.progs)pctAdd(PROGS[id].name,PROGS[id].per&&PROGS[id].per(b,c,nb));
  for(const id of CTX.ads)pctAdd(ADS[id].name,ADS[id].per&&ADS[id].per(b,c,nb));
  for(const ev of CTX.ev||[]){const E=EVENTS[ev.id],e=E&&E.per&&E.per(b,c,ev.k||1),em=hasSpec('eventmanager');if(e)add(ev.n||E.name,em?Math.max(0,e.a||0):e.a,em?Math.max(0,e.s||0):e.s)}
  for(const id of CTX.spec||[]){const S=SPEC[id];if(!S)continue;const e=S.per&&S.per(b,c,nb,bs);pctAdd(e&&['gastro','gaertner','animateur'].includes(id)?`${S.name} (${(e.a||e.s)/2} andere ${(e.a||e.s)===2?'Art':'Arten'} daneben)`:e&&e.l?`${S.icon} ${S.name} (${e.l})`:e&&e.ic?`${S.icon} ${S.name}`:S.name,e)}
  for(const id in CTX.boni||{}){const R=RUNB[id],n=CTX.boni[id],e=R&&n&&R.per(b,c);if(e)add(R.name+(n>1?' ×'+n:''),(e.a||0)*n,(e.s||0)*n)}
  // 0.76a: Prozent-Boni werden Faktoren ×(1+0,8·X) (gerundet auf 0,05) und nacheinander multipliziert; je Stück hoch n
  if(vs.has('futterkueche')&&c.cat==='gehege')pct.push(['🧑‍🍳 Chef Carmen',1,1.5,1]);if(vs.has('artengala')&&c.cat==='gehege'&&c.tags.includes('bedroht'))pct.push(['🩺 Rosa Rettung',1,1.5,1]);if(wq&&c.cat!=='verst'&&CTX.winter)pct.push(['🧗 Sven Frost',1.2,1.2,1]);if(c.cat==='gehege'&&c.hab==='wasser'){const aq=cnt(nb,n=>n.key==='aquarium');if(aq)pct.push(['🐠 Aquarium'+(aq>1?' ×'+aq:''),1,pctF(.2),aq])}if(vs.has('besucherlotse')&&c.cat!=='verst')pct.push(['🤳 Mia Megaviral',1.5,1,1]);
  for(const e of ensOf(b,bs,idx))pct.push(e);
  for(const e of vorlOf(b,c))pct.push(e); // 0.90a: Vorlieben-Auflage
  if(b.pr==='gold')pct.push(['🪙 Gold',pctF(.25),1,1]);{const eg=edN(b,'g');if(eg)pct.push(['🪙 Gold-Ausgabe'+(eg>1?' ×'+eg:''),pctF(.25),1,eg])}
  const pa0=Math.max(0,a),ps0=Math.max(0,s);for(const[nm,f1,f2,n]of pct){const fa=f1**n,fs=f2**n;add(`${nm} ×${mxs(+Math.max(fa,fs).toFixed(2))}${n>1&&!/×\d/.test(nm)?' ('+n+'×)':''}`,Math.round(Math.max(0,a)*(fa-1)),Math.round(Math.max(0,s)*(fs-1)),{fa,fs})}
  // Wiederholung: die 2. gleiche Anlage bringt 75 %, die 3. 50 %, ab der 4. 25 % (Besucher und Natur)
  if(b.pr==='liebling'){const z=(CTX.zoo||0)+1;add('📈 Lieblingstier',z,z)}
  if(CTX.zl){const Z=CTX.zl;
    {const mul=(l,f)=>{const a0=Math.max(0,a),s0=Math.max(0,s);add(l,a0*(f-1),s0*(f-1),{fa:f,fs:f})};{const es=edN(b,'s');if(es)mul(es>1?`✨ Schimmernd ×${es}: zählt ${es+1}-fach`:'✨ Schimmernd: zählt doppelt',es+1)}for(const[q,r]of b.cells){if(Z.gold.has(hk(q,r)))mul('★ Goldenes Feld: zählt doppelt',2);if(Z.g4&&Z.g4.has(hk(q,r)))mul('💥 ×4-Feld: zählt vierfach',4)}} // 0.72a: Schimmernd und Goldfelder multiplizieren (×2 · ×2 = ×4)
    if(Z.insp&&CTX.winter&&!CTX.ni&&!wq&&!(CTX.dk==='polar'&&c.cat==='gehege'&&c.hab==='arktis')){const I=INSP[Z.insp],e=inspFx(b,c,nb,bs,Z);if(e){const L='❄️ '+I.name;if(e.a)add(L,e.a,0);else if(e.fa!=null)add(L+(e.l?': '+e.l:''),a>0?Math.round(a*e.fa)-a:0,e.fs!=null&&s>0?Math.round(s*e.fs)-s:0,{fa:e.fa,fs:e.fs==null?1:e.fs});else if(e.fs!=null)add(L+(e.fs===.5?': nur halbe Natur':e.fs===0?': keine Natur':`: Natur ×${String(e.fs).replace('.',',')}`),0,s>0?Math.round(s*e.fs)-s:0,{fa:1,fs:e.fs});else if(e.f===0)add(L+': zählt nicht',-a,-s,{fa:0,fs:0});else if(e.f<1)add(L+(e.l?`: ${e.l}, ×${mxs(e.f)}`:e.f===.5?': nur die Hälfte':`: ×${mxs(e.f)}`),a>0?Math.round(a*e.f)-a:0,s>0?Math.round(s*e.f)-s:0,{fa:e.f,fs:e.f});else add(L+(e.f===2?': zählt doppelt':`: zählt ${String(e.f).replace(".",",")}-fach`),Math.round(Math.max(0,a)*(e.f-1)),Math.round(Math.max(0,s)*(e.f-1)),{fa:e.f,fs:e.f})}}}
  if(c.jt&&(nb.some(n=>String(n.key).split(/[#^]/)[0]===c.par)||fdHas(b,'mi')))add((fdHas(b,'mi')&&!nb.some(n=>String(n.key).split(/[#^]/)[0]===c.par)?'🍼 Aufzuchtmilch: ':'🍼 ')+'Familie: zählt doppelt',Math.max(0,a),Math.max(0,s),{fa:2,fs:2});
  if(b.pr==='star')add('⭐ Star: ×1,25',a>0?Math.round(a*.25):0,s>0?Math.round(s*.25):0,{fa:1.25,fs:1.25});
  {const F=fdOf(b.key);if(F.length){let m=1;const l=[];for(const f of['fr','wm','kb','wv'])if(F.includes(f)&&CTX.season===FOOD[f].se){m*=1.5;l.push(FOOD[f].icon+' '+FOOD[f].name)}if(F.includes('gh')){m*=1.5;l.push('✨ Goldhafer')}if(m>1)add(`${l.join(' + ')}: ×${mxs(m)}`,a>0?Math.round(a*(m-1)):0,s>0?Math.round(s*(m-1)):0,{fa:m,fs:m})}}
  if(vs.has('scheinwerfer')&&c.cat==='gehege')add('🎬 Stella Starr: ×2,5',a>0?Math.round(a*1.5):0,s>0?Math.round(s*1.5):0,{fa:2.5,fs:2.5});
  // Stress und Show (ganz am Ende): Stress (Beute neben Raubtier, scheu neben Essen/Attraktion außer Picknick/Restaurant) zählt Störer (max. 2) für den Zoo-Multiplikator −0,05 N je Störer (höchstens ×0,6, in scoreZoo0); Showtier neben Essen/Attraktion: 0.76a als Faktor pctF(0,3·Auslöser): ×1,25 / ×1,5, Trubel-Nachbarn und Tribünen zählen doppelt (bis ×1,95, Bühne/Manege verdoppeln); Tierarzt daneben hebt den Stress auf
  if(!(MERKAUS)){const{pr1,sc1,st,pp,jg}=strOf(b,c,nb,idx,vs),sh=c.tags.includes('show')?showN(b,c,nb,idx,vs):0;
   const ba=Math.max(0,a),bs0=Math.max(0,s);
   if(sh){const f=showF(sh,fdHas(b,'le')?'le':c.key==='belugas'?'belugas':'',vs.has('buehne'));add(`🎭 Showtier${vs.has('buehne')?' mit 🎤 Nova':''}: ×${mxs(f)}`,Math.round(ba*(f-1)),Math.round(bs0*(f-1)),{fa:f,fs:f})}else if(c.tags.includes('show'))add('😴 Showtier gelangweilt: ×0,8 B',Math.round(ba*(SHOWBORED-1)),0,{fa:SHOWBORED,fs:1}); // 0.93a: kein Auslöser
   {const rn=ruheN(c,nb,vs),vn=versteckN(c,nb,vs),wn=revierN(b,c,nb,idx,vs);for(const[n,st,l,pk,pl]of[[rn,MERK.ruhe,'🤫 Ruhe','ruhezone','🧘 Luna Lotus'],[vn,MERK.versteck,'🌿 Versteck','tarnzelt','🏕️ Wanda Wildnis'],[wn,MERK.revier,'🦷 Revier','faehrte','🥾 Rocco Revier']])if(n){const pr=vs.has(pk),f=merkF(n,pr?2*st:st);add(`${l}${pr?' mit '+pl:''}: ×${mxs(f)}`,Math.round(ba*(f-1)),Math.round(bs0*(f-1)),{fa:f,fs:f})}} // 0.99a; 0.9901a: Promi +1 Auslöser, doppelter Schritt
   if(pp){const f=pctF(STRESS*pp);add(`${jg&&c.tags.includes('beute')?'🦁 Jagdrevier':'🎉 Partyzoo'}: ×${mxs(f)}`,Math.round(ba*(f-1)),Math.round(bs0*(f-1)),{fa:f,fs:f})}
   if(st&&parts)parts.push({label:`😣 Gestresst (${pr1&&sc1?'Raubtier und Trubel':pr1?'Raubtier daneben':'Trubel daneben'}): Zoo ×${mxs(1-STRZ)} Natur`,a:0,s:0});stN=st}
  if(c.km&&!(MERKAUS&&/Beute|Raubtier|scheu|Show/i.test((c.fx||[]).join(' ')))){const m=c.km(nb,bs,b,{st:stN,idx});if(m){const fa=m.fa!=null?m.fa:m.f,fs=m.fs!=null?m.fs:m.f,aa=Math.max(0,a),ss=Math.max(0,s);add(`🔗 Kombo ×${String(Math.max(fa||1,fs||1)).replace('.',',')}: ${m.l}`,fa!=null?Math.round(aa*(fa-1)):0,fs!=null?Math.round(ss*(fs-1)):0,{fa:fa==null?1:fa,fs:fs==null?1:fs})}}
  // 0.9907a: Profil-Regeln als eigene Faktor-Schritte (Detail-Fenster/Aufstellung)
  {const pf=[...profFx(b,c,nb),...lageFx(b,c)];for(const[l,fa,fs]of pf){const aa=Math.max(0,a),ss=Math.max(0,s);add(l,Math.round(aa*(fa-1)),Math.round(ss*(fs-1)),{fa,fs})}}
  {const ex=extra92(b,c,nb,bs,idx);for(const e of ex){if(Array.isArray(e)){const[l,fa,fs]=e,aa=Math.max(0,a),ss=Math.max(0,s);add(l+(fa===fs&&!/×/.test(l)?' ×'+mxs(fa):''),Math.round(aa*(fa-1)),Math.round(ss*(fs-1)),{fa,fs})}else add(e.l,e.a,e.s)}}
  // TÜV-Prüfung im Winter: was Attraktionen ihren Nachbarn bringen, zählt nur zur Hälfte (nur Gewinne, Trubel bleibt)
  {const tc=CTX.zl&&CTX.winter?(CTX.zl.insp==='attr'?'attr':CTX.zl.insp==='essen'&&HARD(CTX.zl)?'essen':null):null;if(tc&&!CTX.ni&&!CTX.noTuv&&!wq&&c.cat!==tc&&nb.some(n=>isCat(n,tc))){CTX.noTuv=true;try{const bs2=bs.filter(n=>n===b||!isCat(n,tc)),v2=evalB(b,bs2,mkIndex(bs2)),k=hasSpec('rb_winter')?.25:.5,da=a-v2.a,ds=s-v2.s;add(tc==='attr'?'❄️ TÜV-Prüfung: Attraktions-Boni nur halb':'❄️ Lebensmittelaufsicht: Gastro-Boni nur halb',da>0?-Math.round(da*k):0,ds>0?-Math.round(ds*k):0)}finally{CTX.noTuv=false}}}
  return{a,s,nb,pa0,ps0,st:stN,a0:base0[0],s0:base0[1]}}
// 0.90a: Stress-Zustand eines Gehege/Gebäudes (aus evalB herausgezogen, auch für die Ensembles „keins gestresst“)
function strOf(b,c,nb,idx,vs){const vet=fdHas(b,'kr')||nb.some(n=>n.key==='tierarzt')||(c.tags.includes('scheu')&&nb.some(n=>n.key==='regenkuppel'))||(c.key==='antilopen'&&nb.some(n=>isCat(n,'schutz')))||(c.hab==='gebirge'&&c.tags.includes('scheu')&&nb.some(n=>n.key==='bergwacht')),n2=!vet&&(c.tags.includes('beute')||c.tags.includes('scheu'))?nb:[],pr=!vet&&c.tags.includes('beute')&&!hasSpec('dompteur')&&!hasSpec('frieden')?cnt(n2,n=>has(n,'raubtier')&&!fdHas(n,'kn'))*(hasEv('ausbruch')?2:1):0,sc=!vet&&!vs.has('ruhezone')&&!hasSpec('ruhepol')&&c.tags.includes('scheu')?cnt(n2,n=>((isCat(n,'essen')||isCat(n,'attr'))&&!ruhigC(n))):0,jg=hasSpec('rb_jagd'),py=hasSpec('rb_party'),pp=Math.min(2,(jg&&c.tags.includes('beute')?cnt(nb,n=>has(n,'raubtier')):0)+(py&&c.tags.includes('scheu')?cnt(nb,n=>((isCat(n,'essen')||isCat(n,'attr'))&&!ruhigC(n))):0)),pr1=jg?0:pr,sc1=py?0:sc,st=Math.min(1,pr1+sc1);return{pr1,sc1,st,pp,jg,py}}
// ===== 0.90a: Ensembles (Daten daten/ensembles.json, Texte texte_de.json „ensemble“) =====
// Zusammenhängende Gruppe ab 3 passenden Karten (Food Corner zusätzlich 3 verschiedene Karten); jedes Mitglied bekommt den Faktor einmal, zwei Ensembles multiplizieren sich.
// „ruhig“: nur Mitglieder, die nicht gestresst sind (strOf wie in der Wertung). Aus im Tutorial; Ensemble-Regisseur hebt die Faktoren (regisseur).
const ENS_DATEN=/*@@DATEN:ensembles@@*/null,ENS={},ENSORD=ENS_DATEN.ensembles.map(e=>e.key);for(const e of ENS_DATEN.ensembles)ENS[e.key]={...e,...((TXT.de.ensemble||{})[e.key]||{})};
const ENS_WIRKUNG={gastro:c=>c.cat==='essen',attr:c=>c.cat==='attr',natur:c=>c.cat==='schutz',scheu:c=>c.cat==='gehege'&&c.tags.includes('scheu'),beute:c=>c.cat==='gehege'&&c.tags.includes('beute'),bedroht:c=>c.cat==='gehege'&&c.tags.includes('bedroht')};
const ensOn=()=>!!CTX.zl&&!TUTNOW&&!kampAus('ensembles');
const ensF=f=>hasSpec('regie')&&ENS_DATEN.regisseur[String(f)]?ENS_DATEN.regisseur[String(f)]:f;
const ENSC=new WeakMap();
function ensFind(bs,idx){if(!ensOn()||!bs.length)return{groups:[],by:new Map()};idx=idx||mkIndex(bs);
  const sig=bs.map(b=>b.id+':'+b.key+':'+b.cells.map(c=>c.join(',')).join(';')+':'+(b.ate||0)).join('|')+'#'+(CTX.spec||[]).join(',')+'#'+CTX.dk+'#'+(CTX.ev||[]).map(e=>e.id).join(',')+'#'+(CTX.winter?1:0);
  const hit=ENSC.get(bs);if(hit&&hit.sig===sig)return hit.r;
  const groups=[],by=new Map();
  for(const ek of ENSORD){const E=ENS[ek],ok=ENS_WIRKUNG[E.wer];if(!ok)continue;
    const mem=bs.filter(b=>{const c=K(b);if(!ok(c))return false;if(E.ruhig){const nb=nbrs(b,idx),vs=new Set(nb.filter(n=>K(n).cat==='verst').map(n=>n.key));if(strOf(b,c,nb,idx,vs).st)return false}return true}),set=new Set(mem),seen=new Set();
    for(const b of mem){if(seen.has(b))continue;const G=[],st=[b];seen.add(b);while(st.length){const x=st.pop();G.push(x);for(const n of nbrs(x,idx))if(set.has(n)&&!seen.has(n)){seen.add(n);st.push(n)}}
      if(G.length<(ENS_DATEN.mindest||3))continue;if(E.verschieden&&new Set(G.map(x=>baseK(x.key))).size<E.verschieden)continue;
      groups.push({key:ek,m:G});for(const x of G){if(!by.has(x.id))by.set(x.id,[]);by.get(x.id).push(ek)}}}
  const r={groups,by};ENSC.set(bs,{sig,r});return r}
// Faktoren für ein Gebäude (für evalB, Detail-Fenster)
function ensOf(b,bs,idx){if(!ensOn())return[];const ks=ensFind(bs,idx).by.get(b.id)||[];return ks.map(k=>{const E=ENS[k];return[`${E.icon} Ensemble ${E.name}`,ensF(E.fa),ensF(E.fs),1]})}
const ensTaler=bs=>{if(!ensOn())return 0;let t=0;for(const g of ensFind(bs).groups)t+=ENS[g.key].taler||0;return t};
const ensFxTxt=(E,reg)=>{const f=x=>reg?ensF(x):x,fa=f(E.fa),fs=f(E.fs),o=[];if(fa>1&&fs>1&&fa===fs)o.push(`je ×${mxs(fa)} B und N`);else{if(fa>1)o.push(`je ×${mxs(fa)} B`);if(fs>1)o.push(`je ×${mxs(fs)} N`)}if(E.taler)o.push(`+${E.taler} 🪙/Tag`);return o};
// Winter-Bedingung für ein Gebäude (mit Regelbrecher Winterfest: Nachteile nur halb so stark, Vorteile bleiben)
function inspFx(b,c,nb,bs,Z){const e=INSP[Z.insp].fx(b,c,nb,bs,Z);if(!e||!hasSpec('rb_winter'))return e;
  if(Z.insp==='koenig')return e.f>1?{...e,f:+(e.f*1.5).toFixed(2)}:e; // Schneekönig: König ×3,75, die anderen zählen weiter nicht
  const h=v=>v==null||v>=1?v:1+(v-1)/2;return{...e,a:e.a<0?Math.round(e.a/2):e.a,f:h(e.f),fs:h(e.fs)}}
// Scheinwerfer: das stärkste benachbarte Gehege (nach Grundwert, bei Gleichstand das ältere)
// 0.90a: Verstärker sind Promis (Chef Carmen, Mia Megaviral, Stella Starr, Sven Frost, Nova, Luna Lotus); interne Kennungen bleiben
const verstHit=(v,c)=>v==='futterkueche'?(c.cat==='gehege'?'×1,5 N':null):v==='besucherlotse'?(c.cat!=='verst'?'×1,5 B':null):v==='scheinwerfer'?(c.cat==='gehege'?'×2,5 falls stärkstes':null):v==='winterquartier'?(c.cat!=='verst'?'ohne ❄️ ×1,2':null):v==='buehne'?((c.tags||[]).includes('show')?'Show ×2':null):v==='ruhezone'?((c.tags||[]).includes('scheu')?'Ruhe doppelt':null):v==='tarnzelt'?((c.tags||[]).includes('beute')?'Versteck doppelt':null):v==='faehrte'?((c.tags||[]).includes('raubtier')?'Revier doppelt':null):v==='artengala'?((c.tags||[]).includes('bedroht')?'×1,5 N':null):null;
// 0.99a: Stella Starr wählt das tatsächlich stärkste benachbarte Gehege (Ist-Wert a+s ohne Stellas ×2,5; Gleichstand: kleinere id)
// Zwischenspeicher je Brett-Array (Signatur wie bei den Ensembles, dazu Stufen/Ausgabe/Prägung/Jahreszeit)
const VSC=new WeakMap();let SPOTOFF=0;const VSFORCE=new Map();
const vsSig=bs=>bs.map(b=>b.id+':'+b.key+':'+(b.lvl||1)+':'+(b.ed||'')+':'+(b.pr||'')+':'+b.cells.map(c=>c.join(',')).join(';')+':'+(b.ate||0)).join('|')+'#'+(CTX.spec||[]).join(',')+'#'+CTX.dk+'#'+(CTX.ev||[]).map(e=>e.id).join(',')+'#'+(CTX.winter?1:0)+'#'+(CTX.season||0)+'#'+(CTX.zl&&CTX.zl.insp||'');
function vsCache(bs){const sig=vsSig(bs);let e=VSC.get(bs);if(!e||e.sig!==sig){e={sig,spot:new Map(),pick:new Map()};VSC.set(bs,e)}return e}
const bsOfIdx=idx=>[...new Set(idx.values())];
function spotOf(n,idx,bs){bs=bs||bsOfIdx(idx);const C=vsCache(bs);if(C.spot.has(n.id))return C.spot.get(n.id);let best=null,bv=-Infinity;SPOTOFF++;
  try{for(const g of nbrs(n,idx)){const c=K(g);if(c.cat!=='gehege')continue;let v;try{const r=evalB(g,bs,idx);v=r.a+r.s}catch(e){v=c.a+c.s}if(v>bv||(v===bv&&g.id<best.id)){bv=v;best=g}}}finally{SPOTOFF--}
  if(!SPOTOFF)C.spot.set(n.id,best);return best}
// 0.99a: nur ein Verstärker je Gehege/Gebäude – liegen mehrere wirksame daneben, gilt der mit dem größten Zuwachs (a+s) für dieses Ziel
function vsCands(b,c,nb,bs,idx){return nb.filter(n=>(K(n)||{}).cat==='verst'&&c&&verstHit(n.key,c)&&(n.key!=='winterquartier'||CTX.winter)&&(n.key!=='scheinwerfer'||(!SPOTOFF&&spotOf(n,idx,bs)===b)))}
function vsPick(b,c,nb,bs,idx){if(VSFORCE.has(b.id)){const k=VSFORCE.get(b.id);return new Set(k?[k]:[])}const L=vsCands(b,c,nb,bs,idx),keys=[...new Set(L.map(n=>n.key))];if(keys.length<=1)return new Set(keys);
  const C=vsCache(bs),ck=b.id+(SPOTOFF?'/s':'');if(C.pick.has(ck))return new Set([C.pick.get(ck)]);let best=null,bv=-Infinity;
  for(const k of keys){VSFORCE.set(b.id,k);let v=-Infinity;try{const r=evalB(b,bs,idx);v=r.a+r.s}catch(e){}finally{VSFORCE.delete(b.id)}if(v>bv){bv=v;best=k}}C.pick.set(ck,best);return new Set([best])}
// welcher Verstärker wirkt auf Ziel n (für Anzeige): Schlüssel oder null
function vsActive(n,bs,idx){const c=K(n);return[...vsPick(n,c,nbrs(n,idx),bs,idx)][0]||null}
// 0.9902a: Abweichung Kronenfeld zwischen Wertungs-Kopie (CTX) und echtem Zoo einmal je Zoo im Fehlerprotokoll vermerken
let KRWARN=null;function kroneWarn(a,b){const k=(typeof state!=='undefined'&&state?state.zoo:'')+'|'+a+'|'+b;if(KRWARN===k)return;KRWARN=k;try{META.lastErr={t:Date.now(),v:VERSION,m:'Kronenfeld-Abweichung: Kopie '+a+' / Zoo '+b+' (Zoo '+((state&&state.zoo||0)+1)+', Stufe '+stOf()+')'}}catch(e){}}
function scoreZoo(bs){const idx=mkIndex(bs);let A=0,S=0;const steps=[],mults=[];KING=null;if(CTX.zl&&CTX.zl.insp==='koenig'&&CTX.winter)KING={bs,set:kingSet0(bs)};try{return scoreZoo0(bs,idx,A,S,steps,mults)}finally{KING=null}}
// Summe aller Gehege/Gebäude einer Auswahl (ohne Multiplikatoren)
function rawSum(set){const ix=mkIndex(set);let a=0,s=0;for(const b of set){const v=evalB(b,set,ix);a+=v.a;s+=v.s}return[a,s]}
// Zuschläge/Abzüge für Mehrfach-Bau und Ausbau, gemessen am eigenen Wert (0.61a)
function multiAdj(bs,V){if(!V){const ix=mkIndex(bs);V=bs.map(b=>evalB(b,bs,ix))}const adj=new Map(),seen={};bs.forEach((b,i)=>{const bk=baseK(b.key),n=seen[bk]||0;seen[bk]=n+1;const w=n?dupW(n):1,v=V[i]||{a:0,s:0},oa=Math.max(0,v.a),os=Math.max(0,v.s);let a=0,s=0;const L=[];
  if(n&&w<1){const da=Math.round((w-1)*oa),ds=Math.round((w-1)*os);if(da||ds){a+=da;s+=ds;L.push(`${n+1}. ${CARDS[b.key].name}: zählt ×${mxs(w)} des eigenen Werts`)}}
  let ua=0,us=0;if((b.lvl||1)>1){const f=(LVLW[b.lvl]||0)*w;ua=Math.round(f*oa);us=Math.round(f*os);a+=ua;s+=us;L.push(b.lvl>2?'Ausbau Stufe III: ×2,25 des eigenen Werts':'Ausbau Stufe II: ×1,75 des eigenen Werts')}
  if(a||s||L.length)adj.set(b.id,{a,s,label:L.join(' · '),ua,us})});return adj}
function scoreZoo0(bs,idx,A,S,steps,mults){STRZ=strzNow();const V=bs.map(b=>evalB(b,bs,idx)),adj=multiAdj(bs,V);let stZ=0;
  for(const[bi,b]of bs.entries()){const c=CARDS[b.key],v=V[bi],j=adj.get(b.id);stZ+=v.st||0;if(j){v.a+=j.a;v.s+=j.s}if(b.pr==='magnet'){const g=giveOf(b,bs);v.a+=Math.round(.5*Math.max(0,g.a));v.s+=Math.round(.5*Math.max(0,g.s))}A+=v.a;S+=v.s;steps.push(j?{id:b.id,a:v.a,s:v.s,ba:c.a,bs:c.s,adjA:j.a,adjS:j.s,adjL:j.label}:{id:b.id,a:v.a,s:v.s,ba:c.a,bs:c.s});{const lk=luckLab(b);if(lk)steps[steps.length-1].luck=lk}
    if(c.mult){const m=c.mult(v.nb,bs);if(m)mults.push({id:b.id,label:c.name,...m})}}
  if(stZ)mults.push({id:null,label:`Gestresste Tiere: ${stZ}`,icon:'😣',ms:+(1-Math.min(STRMAX,stZ*STRZ)).toFixed(2)});
  for(const id of CTX.progs){const m=PROGS[id].mult&&PROGS[id].mult(bs);if(m)mults.push({id:null,label:PROGS[id].name,icon:PROGS[id].icon,...m})}
  for(const id of CTX.ads){const m=ADS[id].mult&&ADS[id].mult(bs);if(m)mults.push({id:null,label:ADS[id].name,icon:ADS[id].icon,...m})}
  for(const id of CTX.spec||[]){const S=SPEC[id],m=S&&S.mult&&S.mult(bs);if(m)mults.push({id:null,label:S.name,icon:S.icon,spec:id,...m})}
  if(CTX.zl){const Z=CTX.zl,rb=bs.reduce((t,b)=>t+edN(b,'r'),0);if(rb)mults.push({id:null,label:rb>1?`Regenbogen ×${rb}`:'Regenbogen',icon:'🌈',ma:+Math.pow(1.2,rb).toFixed(2)});
    // 0.9902a: Kronenfeld nur aus dem echten Zoo (state.zl, nicht aus einer alten CTX-Kopie), Stufenwert frisch; auf Stufen mit „keine Krone“ zählt nur ein gekauftes (crown2)
    {try{CROWNF=stW('krone',1.3);PURN=stW('reinheit',4)}catch(e){}}
    const LZ=(typeof state!=='undefined'&&state&&state.zl)?state.zl:Z,cr1=stAb('keine_krone')?null:LZ.crown,CR=[cr1,...(LZ.crown2||[])];
    if(LZ!==Z&&(Z.crown||null)!==(LZ.crown||null))try{kroneWarn(Z.crown,LZ.crown)}catch(e){}
    for(const ck of CR){if(!ck)continue;const cb=idx.get(ck);if(cb&&isCat(cb,'gehege')&&cb.cells.length>=4)mults.push({id:cb.id,label:'Kronenfeld',icon:'👑',ma:CROWNF})}
    const pu=zlPurity(bs,idx),vf=vielfalt(bs),pf=pu.n>=PURN?purF(pu.n):1;if(vf.f>1&&vf.f>pf)mults.push({id:null,label:`Vielfalt: alle Lebensräume, je ${vf.lvl}+ Arten`,icon:'🎨',ms:+vf.f.toFixed(2)});else if(pu.n>=PURN)mults.push({id:null,label:`Reinheit: ${pu.n} ${HAB[pu.hab].label}-Gehege`,icon:HAB[pu.hab].icon,ms:+purF(pu.n).toFixed(2)});
    {const bv=besVielfalt(bs);if(bv.f>1)mults.push({id:null,label:`${bv.cat==='attr'?'Attraktions':'Gastro'}-Vielfalt: ${bv.n} Arten`,icon:bv.cat==='attr'?'🎡':'🍔',ma:bv.f})}
    if(Z.tv){const f=Z.tv();mults.push({id:null,label:f>1?'Fernsehteam: gelungen':'Fernsehteam: zu wenig gebaut',icon:'📺',ma:f})}}
  let A2=A,S2=S;for(const m of mults){if(m.ma)A2*=m.ma;if(m.ms)S2*=m.ms}
  A2=Math.max(0,Math.round(A2));S2=Math.max(0,Math.round(S2));return{steps,mults,A:A2,S:S2,total:A2*S2}}
function breakdown(b,bs){const parts=[];const v=evalB(b,bs,mkIndex(bs),parts);if(b.pr==='magnet'){const g=giveOf(b,bs),ma=Math.round(.5*Math.max(0,g.a)),ms=Math.round(.5*Math.max(0,g.s));if(ma||ms){parts.push({label:'🧲 Publikumsmagnet',a:ma,s:ms});v.a+=ma;v.s+=ms}}const j=multiAdj(bs).get(b.id);if(j&&(j.a||j.s)){const f=(()=>{const n=bs.filter(x=>sameArt(x.key,b.key)).indexOf(b),w=n>0?dupW(n):1;return+(w*(1+(LVLW[b.lvl||1]||0))).toFixed(4)})();parts.push({label:j.label,a:j.a,s:j.s,fa:f,fs:f,own:1});v.a+=j.a;v.s+=j.s}return{a:v.a,s:v.s,parts,a0:v.a0,s0:v.s0}}
function sourcesOf(b,bs){const idx=mkIndex(bs),full=evalB(b,bs,idx),out=[];
  for(const n of full.nb){const bs2=bs.filter(x=>x!==n),v=evalB(b,bs2,mkIndex(bs2));const da=full.a-v.a,ds=full.s-v.s;if(da||ds)out.push({id:n.id,da,ds})}return out}
const builtUnique=(bs,key)=>CARDS[key].tags.includes('einmalig')&&cnt(bs,b=>sameArt(b.key,key))>=(hasSpec('sammel')?2:1);
function fits(bs,cells,key){const idx=mkIndex(bs),c=CARDS[key];if(builtUnique(bs,key))return false;
  return cells.every(([q,r])=>{const k=hk(q,r);if(!ONBOARD.has(k)||idx.has(k))return false;if(typeof state!=='undefined'&&state&&(state.nests||[]).includes(k))return false;const t=TERR.get(k);return!t||c.ms||(t==='block'?hasSpec('spreng'):(c.cat!=='gehege'||c.hab===t||hasSpec('rb_wild')))})}
function weightOf(k){const c=CARDS[k];if(isLocked(k)||!kampKatOk(c))return 0;return c.rar==='winter'?(CTX.winter?8:0):c.rar==='saison'?(sea(c.only)?8:0):(c.cat==='verst'?RARW.promi:RARW[c.rar])*((c.rar==='selten'||c.rar==='sehr selten')&&hasSpec('talent')?2.5:1)*kampThemaF(c)} // 0.98a: Promis legendär mit eigenem Gewicht 3
function pickWeighted(keys,rnd=Math.random){const tot=keys.reduce((t,k)=>t+weightOf(k),0);let r=rnd()*tot;
  for(const k of keys){r-=weightOf(k);if(r<=0)return k}return keys[keys.length-1]}
const ownsUnique=k=>CARDS[k].tags.includes('einmalig')&&typeof state!=='undefined'&&!!state&&(cnt(state.buildings,b=>sameArt(b.key,k))+cnt([...state.hand,...state.deck,...state.discard],x=>baseK(x)===baseK(k)))>=(hasSpec('sammel')?2:1);
function makeOffer(n=3,rnd=Math.random,bs=(typeof state!=='undefined'&&state)?state.buildings:[]){const Z=typeof state!=='undefined'&&state&&state.zl;
  const TH=kampHabs()||['wasser','savanne','wueste'],pool=Object.keys(CARDS).filter(k=>weightOf(k)>0&&!builtUnique(bs,k)&&!ownsUnique(k)&&(!TUTNOW||(!k.includes('^')&&!k.includes('~')&&!k.includes('#')&&(!CARDS[k].hab||TH.includes(CARDS[k].hab))&&(!CARDS[k].rq||TH.includes(CARDS[k].rq))))),out=[];
  while(out.length<n){let p=pool.filter(x=>!out.includes(x));{const last=(Z&&state.lastOffer)||[],q=p.filter(x=>!last.includes(x));if(q.length>=n)p=q}
    {const dk=typeof runDeck==='function'?runDeck():'';if(dk&&dk!=='grund'&&DECKS[dk]&&DECKS[dk].type&&rnd()<.2){const T=DECKS[dk].type,t=p.filter(x=>HAB[T]?CARDS[x].hab===T:CARDS[x].cat===T);if(t.length)p=t}}
    out.push(pickWeighted(p,rnd))}return out}
function shuffle(a,rnd=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawHand(st,rnd=Math.random){const HN=HAND+(st.mode==='camp'&&hasSpec('grosshand')?1:0)+(st.mode==='camp'&&runAus('hand')?1:0);while(st.hand.length<HN){if(!st.deck.length){if(!st.discard.length)break;st.deck=shuffle(st.discard,rnd);st.discard=[]}st.hand.push(st.deck.pop())}}
/* 0.9917a: Geldsystem neu (daten/geld.json): Grundeinkommen je Tag statt Eintritt/Pflege, kein Minus, Gastro zahlt (mit Deckel), Löhne am Abend */
const ENTRY=9;
const kampEink=()=>{try{const r=runOf();if(r&&r.kamp&&typeof KZ==='function'){const Z=KZ(r.kamp);if(Z&&Z.einkommen!=null)return Z.einkommen}}catch(e){}return null};
/* Grundeinkommen je Tag: Daten × Stufe (einkommen) bzw. Wert des Kampagnen-Zoos; Winter-Bedingung Heizkosten ×0,75 / ×0,5 */
function grundOf(){const k=kampEink();let g=k!=null?k:GELD.grund*(typeof stW==='function'?stW('einkommen',1):1);if(CTX.zl&&CTX.winter&&CTX.zl.insp==='heiz')g*=GELD.heiz[HARD(CTX.zl)?1:0];return Math.round(g)}
/* Lohn je Spezialist: Feld lohn in spezialisten.json, sonst Standard (Stufe 3: lohn_stufe3) */
const lohnOf=id=>{const S=SPEC[id];if(!S)return 0;if(S.lohn!=null)return S.lohn;return S.tier>=3?GELD.lohn_stufe3:GELD.lohn};
const lohnOn=()=>{try{const r=runOf();if(!r||state.mode!=='camp')return false;if(r.tut&&!r.kamp&&!(r.zoo>0))return false;if(r.kamp&&typeof kampAus==='function'&&kampAus('loehne'))return false;return true}catch(e){return false}};
/* wer heute streikt (Lohn offen): state.lohnOff = {id: offener Betrag} */
const strikes=()=>(typeof state!=='undefined'&&state&&state.lohnOff)||{};
const onStrike=id=>!!strikes()[id];
/* Löhne heute Abend: alle eingestellten, die nicht schon streiken */
function lohnHeute(){if(!lohnOn())return 0;let t=0;for(const id of state.spec||[])if(!onStrike(id))t+=lohnOf(id);return t}
const gastroOf=bs=>{let n=0,kar=0;const ix=mkIndex(bs);for(const b of bs){if(isCat(b,'essen'))n+=GELD.gastro_je;if(b.key==='karawane')kar+=cnt(nbrs(b,ix),x=>isCat(x,'gehege')&&!isHab(x,'wueste'))}const raw=n+talOf(bs)+kar;return{raw,kar,v:Math.min(GELD.gastro_deckel,raw)}};
function dayIncome(A,S,money){const LW=LK(),wb=LW&&LW.spec.wb?2:1,lot=LW?LW.lotto:0;const grund=grundOf()*wb;let don=0,kar=0,gas=0,snk=0,ens=0,gasRaw=0;
  const spec=(hasSpec('kassenwart')?GELD.kassenwart:0)-((CTX.spec||[]).includes('spekulant')?GELD.spekulant:0);
  if(typeof state!=='undefined'&&state&&state.buildings){const bs=state.buildings;don=GELD.spende_je*cnt(bs,b=>b.pr==='spende');snk=Math.floor(bs.filter(b=>fdHas(b,'sn')).length/2);const g=gastroOf(bs);gas=g.v;kar=g.kar;gasRaw=g.raw;ens=Math.round(ensTaler(bs)/2)}
  const total=grund+spec+don+lot+gas+snk+ens;return{base:grund,grund,entry:grund,care:0,interest:0,spec,don:don+lot,kar,gas,gasRaw,lot,snk,ens,total,lohn:lohnHeute(),A,S}}
/* ③ Löhne nach Wertung und Einnahmen: in Einstell-Reihenfolge; reicht das Geld nicht, bleiben die zuletzt Eingestellten unbezahlt → streiken ab dem nächsten Tag */
function payWages(){if(!lohnOn())return{paid:0,unpaid:[]};const off=state.lohnOff=state.lohnOff||{};let paid=0;const unpaid=[];for(const id of state.spec||[]){if(off[id])continue;const l=lohnOf(id);if(!l)continue;if(state.money>=l){state.money-=l;paid+=l}else{off[id]=l;unpaid.push(id)}}if(state.stats)state.stats.spent=(state.stats.spent||0)+paid;return{paid,unpaid}}
/* Nachzahlen: offener Lohn sofort, Spezialist arbeitet wieder (auch für die Wertung desselben Tages) */
function payBack(id){const off=state.lohnOff||{},l=off[id];if(!l||state.money<l)return false;state.money-=l;delete off[id];if(state.stats)state.stats.spent=(state.stats.spent||0)+l;try{syncCtx()}catch(e){}return true}
applyLang(LANG);
//ENGINE-END

/* ---------- sound (synthesised, no files) ---------- */
