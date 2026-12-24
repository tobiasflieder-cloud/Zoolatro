//@@ modul: 03-sprache
// ===== Sprachdatei: alle Namen und Kartentexte an einer Stelle. Eine weitere Sprache ist ein zweiter Block (z. B. TXT.en). =====
// Godot-Vorbereitung 2c: alle Namen und Kartentexte stehen in daten/texte_de.json (von mache.py eingebaut, inklusive der früheren Korrekturen aus 0.94).
const TXT={de:(({hinweis,...t})=>t)(/*@@DATEN:texte_de@@*/null)};
let LANG='de';
// 0.9908a: Spielertexte aus texte_de.json holen: tx('hinweise.wish.t') bzw. mit Platzhaltern tx('hinweise.rule.x',{name:'…'}) – {name} wird ersetzt
const tx=(path,v)=>{let o=TXT[LANG]||TXT.de;for(const p of String(path).split('.'))o=o==null?o:o[p];if(o==null){o=TXT.de;for(const p of String(path).split('.'))o=o==null?o:o[p]}if(typeof o!=='string')return path;return v?o.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?String(v[k]):m):o};
/* 0.9918a: Besucher und Natur immer in ihren Farben. bnFarbe(html) färbt im Text (nie in Tags/Attributen) die Wörter „Besucher“/„Natur“ (ganzes Wort, auch vor „-“)
   und die Kürzel B/N neben Zahlen („+3 N“, „×1,2 B“, „B × N“, „(×B)“). Schon gefärbte Stellen (.bnA/.bnN/.tba/.tbs) bleiben, wie sie sind.
   Kurzform in Datentexten: {B}/{N} = Wort farbig, {b}/{n} = Kürzel farbig. */
const BNW='[A-Za-zÄÖÜäöüß0-9]';
const bnSpan=(c,t)=>`<b class="bn${c}">${t}</b>`;
function bnFarbe(h){if(typeof h!=='string'||!h)return h;
  h=h.replace(/\{B\}/g,bnSpan('A','Besucher')).replace(/\{N\}/g,bnSpan('N','Natur')).replace(/\{b\}/g,bnSpan('A','B')).replace(/\{n\}/g,bnSpan('N','N'));
  const P=h.split(/(<[^>]*>)/);let skip=0,skTag=null,skN=0;
  for(let i=0;i<P.length;i++){const x=P[i];if(!x)continue;
    if(x[0]==='<'){const m=x.match(/^<\s*(\/)?\s*([a-zA-Z0-9]+)/);if(!m)continue;const tg=m[2].toLowerCase(),cl=!m[1];
      if(skip){if(tg===skTag){if(cl&&!/\/>$/.test(x))skN++;else if(!cl&&--skN<=0){skip=0;skTag=null}}continue}
      if(cl&&/class\s*=\s*"[^"]*\b(bnA|bnN|tba|tbs|ba|bn|kbild)\b/.test(x)&&!/\/>$/.test(x)){skip=1;skTag=tg;skN=1}continue}
    if(skip)continue;
    P[i]=x.replace(new RegExp(`B × N(?!${BNW})`,'g'),`${bnSpan('A','B')} × ${bnSpan('N','N')}`)
      .replace(new RegExp(`(^|[^A-Za-zÄÖÜäöüß0-9\\-])(Besucher|Natur)(?=$|[^A-Za-zÄÖÜäöüß0-9]|-)`,'g'),(m,v,w)=>v+bnSpan(w==='Besucher'?'A':'N',w))
      .replace(new RegExp(`((?:[+−-]|×)?\\d[\\d.,]*\\s?)(B|N)(?!${BNW})`,'g'),(m,n,l)=>bnSpan(l==='B'?'A':'N',n+l))
      .replace(new RegExp(`(\\(?×)(B|N)(?!${BNW})`,'g'),(m,v,l)=>v+bnSpan(l==='B'?'A':'N',l))}
  return P.join('')}
function applyLang(l){const L=TXT[l]||TXT.de,set=(o,t)=>{for(const k in t)if(o[k])Object.assign(o[k],t[k])};LANG=l;set(CARDS,L.card);for(const k in CARDS){const c=CARDS[k];c.fx=((L.card[k]||{}).fx||[]).slice();for(const t of['beute','raubtier','scheu','show','ruhig','trubel'])if(c.tags.includes(t))c.fx.push(L.tagfx[t]);c.text=c.fx.map(x=>x.replace('|',' ')).join(' · ')}try{set(EVENTS,L.event)}catch(e){}try{set(RULES,L.rule)}catch(e){}try{set(SPEC,L.spec)}catch(e){}try{spGrpFx()}catch(e){}try{set(PROGS,L.prog)}catch(e){}try{set(ADS,L.ad)}catch(e){}try{for(const P of[...Object.values(PROGS),...Object.values(ADS)])P.text=(P.fx||[]).map(x=>x.replace('|',' ')).join(' · ')}catch(e){}try{set(INSP,L.insp)}catch(e){}}
applyLang(LANG);
