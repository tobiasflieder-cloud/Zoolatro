# Zoolatro – Spielregeln (Stand 0.73a)

Vorlage für einen Nachbau (z. B. in Godot). Beschrieben ist das, **was der Code tut**. Wo Kommentar, Hilfetext oder alte Tests etwas
anderes sagen, steht das unter „⚠️ Unklar/Widerspruch“ (gesammelt in Abschnitt 13).
Verweise: `Datei:Funktion` bezieht sich auf `quelltext/src/`. Die Referenzfälle in `tests/referenz/faelle/` zeigen die Wertung an
50 echten Aufstellungen (siehe `tests/referenz/README.md`).

Kurzform: Man baut auf einem Hexfeld-Gelände Gehege und Gebäude aus Handkarten. Jeden Abend ergibt **Besucher (B) × Natur (N)** die
Tagespunkte. Eine Jahreszeit hat 5 Tage und ein Punkteziel. Vier Jahreszeiten sind ein Zoo, fünf Zoos sind ein Zoolatro-Lauf.

---

## 1. Grundbegriffe

### 1.1 Gelände (`01:setBoard`, `01:hexDisc`, `04:genMap`)
- **Hexfelder** in Achsen-Koordinaten `(q,r)`, Schlüssel `"q,r"` (`01:hk`). Nachbarn über `DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]]`.
  Die Reihenfolge der Richtungen ist wichtig (Drehung).
- `BOARD` = Liste der Felder, `ONBOARD` = Menge. `TERR` = Map Feld → Geländeart:
  - `'block'` = Felsen (nicht bebaubar, außer mit Spezialist Sprengmeister `spreng`),
  - ein Lebensraum (`wasser`, `savanne`, `wald` = Dschungel, `wueste`, `arktis`, `gebirge`) = **Naturfläche**,
  - kein Eintrag = normales Baufeld.
- **Randfeld** (`isEdge`): Feld mit mindestens einem Nachbarn außerhalb von `BOARD`.

### 1.2 Karten (`daten/karten.json` → `01:CARDS`, Wirkungen in `01:KARTEN_WIRKUNG`)
Jede Karte hat: `cat` (Kategorie), `a` (Grund-Besucher B), `s` (Grund-Natur N), `shape` (Form), optional `hab` (Lebensraum),
`tags`, `rar` (Seltenheit), `bonus` (Nachbar-Bonus, Funktion), `km` (Kombo-Faktor), `mult` (Zoo-Multiplikator), `tal` (Taler je Tag).
- **Kategorien** (`01:CAT`): `gehege`, `attr` (Attraktion), `essen` (Gastro & Shops), `schutz` (Naturschutz), `verst` (Verstärker).
- **Formen** (`01:SHAPES`): `s1` 1 Feld · `s2` 2 · `l3` 3er-Reihe · `t3` Dreieck · `b3` Bogen · `l4` 4er-Reihe · `d4` Raute · `z4` Zickzack.
  Drehung: `rotCells` wendet `rot`-mal `(q,r) → (−r, q+r)` an (60°-Schritte). Platzieren: `placeCells(key,rot,q,r)` = gedrehte Form + Anker.
- **Tags**: `bedroht` (Rote Liste), `gross`, `einmalig` (nur einmal je Zoo baubar, mit Sammler 2×). Merkmale aus `01:TRAITS`:
  `raubtier`, `beute`, `scheu`, `show`, `ruhig`, `trubel` (`traitsOf`; im Tutorial ausgeblendet).
- **Kartenschlüssel** (`basis~variante#futter1.futter2^prägung`): `CARDS` ist ein Proxy, der aus dem Schlüssel eine Karte mit Futter,
  Variante und Prägung macht. `baseK(k)` liefert die Grundart. Futter: `04:fdOf(k)`.
- **Gebäude im Zoo**: `{id, key, cells:[[q,r],…], lvl (1–3), pr (Prägung), ed (Veredelung), ate/ea/es (Jäger)}`. Die Drehung wird nicht
  gespeichert, nur die Felder. Die Referenzfälle rechnen `rot` und `anchor` zurück.

### 1.3 Bauen (`04:fits`, `01:costOf`)
- Alle Felder müssen auf dem Gelände liegen und frei sein, es darf kein Storchennest darauf sein.
- **Felsen** sind gesperrt (außer mit Sprengmeister). Auf **Naturflächen** sind nur **Gehege anderer Lebensräume** gesperrt
  (`fits`: `c.cat!=='gehege'||c.hab===t`). Attraktionen, Gastro und Naturschutz dürfen auf Naturflächen stehen (außer mit der Auflage 🌳 Baumschutz).
  Ausnahme: Wildhüterin `rb_wild` gibt alle Naturflächen auch für fremde Gehege frei, der Natur-Bonus gilt aber nur auf der passenden.
- `einmalig`-Karten nur einmal je Zoo.
- **Baupunkte-Kosten** (`costParts`/`costOf`): Anzahl Felder, Gehege mit ≥4 Feldern 1 weniger, mindestens 1.
  Dazu Profil-Regeln (Freizeit: Attraktion −1, Steppe: Gastro +1 (seit 0.9905a), Dschungel: Attraktion +1),
  Zuschläge (Polier an Tag 1 bei 1-Feld-Karten +1, Teuerung +1), Prägung `leicht` −1, Leichtbauer `rb_leicht`: 1-Feld-Karten 0 BP
  (höchstens 2 je Tag). In der Bau-Modus-Phase des Umbaus (`umbBm`) kostet alles 0.

---

## 2. Wertung eines Gebäudes: `04:evalB(b, bs, idx, parts)`

Eingaben: das Gebäude `b`, alle Gebäude `bs`, Index Feld → Gebäude `idx`. Nachbarn `nb` = alle Gebäude, die an mindestens ein Feld
von `b` grenzen (`04:nbrs`). „Umkreis 2“ = `04:nbrs2` (alle Gebäude bis 2 Felder entfernt). Der Rechenkontext `CTX` kommt aus
`05:syncCtx` (Jahreszeit, Winter, Team, Profil, Zoolatro-Daten …).

Die Schritte laufen **genau in dieser Reihenfolge**. „+x“ addiert. „×f“ bedeutet: zum aktuellen Wert wird `round(max(0,wert)·(f−1))`
addiert, getrennt für B und N. Negative Werte werden also nicht vervielfacht. Jeder Schritt erzeugt eine Zeile `parts` mit Text und
Betrag, das sind die Zeilen in den Referenzfällen.

1. **Grundwert** `a=c.a`, `s=c.s`. Spezialist Querdenker `quer`: bei Attraktion/Gastro B und N tauschen.
2. **Lebensraum** (nur wenn die Karte `hab` hat):
   - `+1 B` je benachbartes **Gehege** desselben Lebensraums („-Nachbarn“).
   - `+1 N` je **eigenes Feld** auf passender Naturfläche („-Naturfläche“).
   - Profil Küste: Wasser-Gehege `+1 N` je benachbartes Wasser-Gehege („Schwarm“), Wüsten-Gehege `−1 N`.
   - Profil Alpen: Gehege `+1 B` je benachbarten Felsen, höchstens +2 (`rocksNb`).
   - **Winterkälte**: im Winter Savanne/Wüste `−1 B` (nicht mit Winterquartier daneben, Winterfest `rb_winter` oder Tropenhaus daneben).
   - **Sommerhitze**: im Sommer Arktis/Gebirge `−1 B` (Arktis nicht mit Polarstation daneben). (`01:cold`, `01:hot`)
3. **Kartenbonus** `c.bonus(nb,bs,b)` → `+a,+s` (je Karte eigene Funktion in `01:CARDS`).
4. **Futter, feste Werte** (`04:fdOf`): Kraftfutter `kf` +2/+2 · Beeren `be` +3 N · Möhrchen `mo` +3 B · Mehlwürmer `mw` +3 N ·
   Großpackung `gp` +3/+3 · Honig `ho` +1 B je Gastro im Umkreis 2.
   **Lebensraum-Futter** (`run.fdl[hab]=n`, nur Gehege): `+2^(n−1)` B und N (`04:fdLvB`: Stufe 1 → +1, 2 → +2, 3 → +4 …).
5. **Feste Boni und Faktor-Boni sammeln** (seit 0.76a Faktoren statt Prozente):
   - Förderprogramme `PROGS[id].per`, Werbung `ADS[id].per`, Spezialisten `SPEC[id].per`: liefern entweder feste `{a,s}` (sofort addiert)
     oder einen Satz `{pa,ps,n}` (gesammelt). Spezialisten wirken immer, auch bei Taler < 0 (Streik seit 0.9906a gestrichen).
   - Ereignisse der Jahreszeit `EVENTS[id].per` (fest; Eventmanager schneidet Minus ab), Lauf-Boni `RUNB` (fest, × Anzahl).
   - Umrechnung `04:pctF`: Satz X → Faktor **×(1 + 0,8·X), gerundet auf 0,05** (0,15 → ×1,1 · 0,2 → ×1,15 · 0,25 → ×1,2 · 0,3 → ×1,25 ·
     0,4 → ×1,3 · 0,5 → ×1,4 · 0,6 → ×1,5); Abzüge bleiben (−0,1 → ×0,9). „Je Stück“ (`n`): Faktor hoch n.
   - Weitere: Futterküche daneben ×1,25 N (Gehege) · Aquarium daneben ×1,15 N je Aquarium (Wasser-Gehege) · Besucherlotse daneben ×1,25 B ·
     Prägung Gold ×1,2 B · Veredelung Gold ×1,2 B je Stück · Naturbund ×1,1 N je Naturfeld · Bauleiterin ×1,1 B und N je Ausbaustufe.
   - Plus-Förderprogramme (ab Zoo 3) liefern direkt den Faktor `{fa,fs}` = 1 + (Faktor − 1)·1,5 (passt zum Text).
   - **Die Faktoren werden nacheinander multipliziert**, jeweils auf `max(0, aktueller Wert)`, in der Reihenfolge Programme, Werbung,
     Spezialisten, Futterküche, Aquarium, Besucherlotse, Gold, Gold-Ausgabe.
6. **Prägung Lieblingstier** `liebling`: `+z` B und N mit z = Nummer des Zoos (1–5).
7. **Nur im Zoolatro-Lauf** (`CTX.zl`):
   - **Veredelung Schimmernd** (`ed` mit n× `s`): ×(n+1).
   - **Goldenes Feld** (`Z.gold`): je eigenes Feld auf einem goldenen Feld ×2. **×4-Feld** (`Z.g4`): je Feld ×4.
     Seit 0.72a **nacheinander multipliziert** (jeweils auf `max(0,aktueller Wert)`): Schimmernd + 1 Goldfeld = ×4, 2 Goldfelder = ×4,
     2× Schimmernd + 2 Goldfelder = ×12. Reihenfolge: erst Schimmernd, dann die Felder in der Reihenfolge von `b.cells`.
   - **Winter-Bedingung** (Abschnitt 6), wenn Winter, kein Winterquartier daneben, nicht Arktis-Gehege mit Profil Polar.
     Gerechnet mit `inspFx`; Winterfest halbiert Nachteile.
8. **Jungtier** (`c.jt`): neben einem Elterntier (`c.par`) oder mit Aufzuchtmilch `mi` **×2** („Familie“).
9. **Prägung Star** `star`: ×1,25.
10. **Futter-Faktoren**: Frühlingsgras/Wassermelone/Kürbis/Wintervorrat je ×1,5 in ihrer Jahreszeit, Goldhafer ×1,5 immer (multipliziert).
11. **Scheinwerfer** (Verstärker) daneben: das stärkste benachbarte Gehege (nach `a+s` der Karte, bei Gleichstand kleinere id, `04:spotOf`) ×1,5.
12. **Show und Stress** (nicht im Tutorial):
    - **Schutz vor Stress** („vet“): Beruhigungskräuter `kr`, Tierarzt daneben, scheues Tier mit Regenkuppel daneben, Antilopen neben
      Naturschutz, scheues Gebirgstier mit Bergwacht daneben.
    - **Raubtier-Stress** (Beutetier): Anzahl Raubtiere im Umkreis 2 ohne Knochen `kn` (Ereignis „Ausbruch“ ×2). Aus mit Dompteur,
      Friedensstifter oder Jagdrevier.
    - **Trubel-Stress** (scheues Tier): Gastro/Attraktionen ohne `ruhig` im Umkreis 2, mit Profil Dschungel nur direkt daneben.
      Aus mit Ruhezone daneben, Spezialist Ruhepol, Partyzoo.
    - Ein Gebäude ist höchstens **einfach** gestresst (`st=min(1,…)`). Es verliert selbst nichts, sondern zählt für den Zoo-Faktor (Abschnitt 3).
    - **Showtier** (`show`): `sh = min(4, min(2, normale Gastro/Attraktionen daneben + Bühne + 2 bei Savanne neben Bistro) + 2·(Trubel-Gastro/-Attraktionen daneben + Tribünen im Umkreis 2, nicht direkt daneben))`.
      Faktor (0.91a, `04:showF`) `f = min(2,5, 1 + (Leckerli 0,5 | Belugas 0,45 | sonst 0,35) · sh · (Nova/Bühne daneben 2))`, auf 0,05 gerundet; Zuschlag `round(max(0,a)·(f−1))`.
      0.93a: Auslöser-Zahl `04:showN(b,c,nb,idx,vs)` (aus `evalB` herausgezogen). **Gelangweilt:** Showtier mit `sh = 0` (auch ohne Tribüne/Nova) ×`SHOWBORED` = 0,8 auf B (N bleibt), nicht im Tutorial.
    - Jagdrevier/Partyzoo: statt Stress +30 % je Auslöser direkt daneben, höchstens 2.
13. **Kombo** `c.km(...)` → Faktor (×fa auf B, ×fs auf N).
14. **Zoolatro-Zusätze** `09:extra92` (nur mit `state.zl`). Jeder Eintrag ist entweder fest `{a,s}` oder Faktor `[Text, fa, fs]`,
    jeweils **nacheinander** auf den aktuellen Wert (Faktoren verketten sich hier):
    1. **Lebensraum-Regel** `09:habRule` (wenn `habRulesOn`; im Tutorial nur Savanne, Abschnitt 4),
    2. Jäger-Beute fest `+ea,+es`,
    3. **Freundschaft** ×1,25 je verschiedenes Freundespaar daneben (`09:FRIENDS`, z. B. Zebras–Giraffen),
    4. ~~Formen~~ (Innenhof, Allee, Dreiländereck) seit 0.77a gestrichen,
    5. Storchennest daneben +2 N je Nest (seit 0.80a wird der Storch nicht mehr ausgelost; alte Nester wirken bis Zoo-Ende),
    6. Besucherliebling des Tages ×2, Nachbar des Lieblings ×1,25,
    7. Lebensraum-Lotto ×2 (0.81a: nur an manchen Tagen, `chance(.25)` in `dayRoll`) · Tagesfeld ×3 · Vermesser-Linie ×2 · Panorama ×(1+Randfelder/Felder) · Fotograf ×3 ·
       Zeitungsartikel ×1,5 (Showtiere) · Prägung Wackelig ×2 · Glück ×3 · Zugabe ×2 · Zirkus-Zelt ×2 (Showtiere).
15. **TÜV / Lebensmittelaufsicht** (Winter mit Bedingung `attr` bzw. verschärftem `essen`): Was benachbarte Attraktionen (bzw. Gastro)
    diesem Gebäude bringen, wird zur Hälfte abgezogen (Winterfest: ein Viertel). Gerechnet wird mit einer zweiten Wertung ohne diese Nachbarn.

Ergebnis `{a,s}` (kann negativ sein), dazu `st` (gestresst 0/1).

---

## 3. Wertung des Zoos: `04:scoreZoo` → `scoreZoo0`

1. `V[i] = evalB(b_i)` für alle Gebäude.
2. **Mehrfach-Bau und Ausbau** `04:multiAdj`, gemessen am eigenen Wert `own=max(0,V)`:
   - Das n-te Gebäude **derselben Karte** (gleicher Schlüssel, Reihenfolge der Bau-Liste) zählt `DUPW=[1, 0,75, 0,25]` →
     1. 100 %, 2. 75 %, ab dem 3. 25 %. Zuschlag `round((w−1)·own)`. Ausnahmen: Klonlabor 100 %, Zwilling: der 2. 100 %.
   - **Ausbaustufe** `lvl`: Stufe II `+0,75·w·own`, Stufe III `+1,25·w·own` (`LVLW=[0,0,0,75,1,25]`).
3. Prägung **Publikumsmagnet**: +50 % von dem, was das Gebäude seinen Nachbarn bringt (`06:giveOf`).
4. `A = Σ B`, `S = Σ N` (negative Werte zählen mit).
5. **Zoo-Multiplikatoren** (`mults`, jeweils `ma` für B oder `ms` für N):
   - Karten-Multiplikator `c.mult(nb,bs)` (z. B. Verstärker),
   - **Gestresste Tiere**: N × `(1 − min(0,4; Anzahl·0,05))`,
   - Förderprogramme, Werbung, Spezialisten mit `mult`,
   - nur Zoolatro: **Regenbogen** ×1,2^n B (Veredelungen `r` im Zoo), **Kronenfeld** ×1,3 B je Krone (`Z.crown`, `Z.crown2`), wenn
     darauf ein **Gehege mit ≥4 Feldern** steht, **Vielfalt oder Reinheit** (das Bessere, Abschnitt 4.3), Fernsehteam.
6. `A2 = round(A·Π ma)`, `S2 = round(S·Π ms)`, beide mindestens 0. **Tagespunkte `total = A2 · S2`.**

`breakdown(b,bs)` liefert dieselben Zeilen wie die Anzeige: `evalB`-Zeilen + Magnet + Mehrfach/Ausbau.

---

## 4. Lebensraum-Regeln, Reinheit, Vielfalt

### 4.1 Lebensraum-Regeln `09:habRule` (Faktor auf B und N, in Schritt 14.1)
Gilt im Zoolatro-Lauf (`habRulesOn`). Im Tutorial nur Savanne, und erst ab dem Schritt mit `tutHerd`.
| Lebensraum | Regel | Faktor |
|---|---|---|
| 💧 Wasser „Fluss“ | Gruppe = zusammenhängende Wasser-Gehege. Jedes Gehege darf **höchstens 3 Seiten** (Feldkanten) an anderen Wasser-Gehegen haben (`wSides`). | ohne Wasser-Nachbar: kein Faktor; sonst ×(1,5 + 0,25·⌊Gruppengröße/3⌋), höchstens ×2 |
| 🌾 Savanne „Herde“ | Gruppe zusammenhängender Savannen-Gehege (`grpN`) | allein ×0,5; zu zweit ×1; ab 3 ×(1,15 + 0,1·(g−3)), Profil Steppe 0,15, höchstens ×1,75 (0.86a, `HERD3`/`HERDMAX`) |
| 🌿 Dschungel „Schutzgebiet“ | Naturschutz-Gebäude daneben | ×2, sonst ×0,5 |
| 🏜️ Wüste „Einzelgänger“ | Wüsten-Gehege daneben | ×0,5, sonst ×2 |
| 🧊 Arktis „Nordlage“ | Schwerpunkt (mittleres r) nördlich der Gelände-Mitte (`isNorth`) | ×2 |
| ⛰️ Gebirge „Rand/Felsen“ | n = Randfelder + verschiedene angrenzende Felsen (`gebN`) | ×(1,5 + 0,25·(n−1)), höchstens ×2 |

**Gruppenbruch** (`habViol`, nur Wasser/Gebirge/Arktis): Verletzt **ein** Gehege der Gruppe die Regel (Wasser > 3 Seiten, Gebirge n=0,
Arktis südlich), dann zählt **die ganze Gruppe** ×0,5.

### 4.2 ~~Formen~~
Innenhof, Allee und Dreiländereck gibt es seit 0.77a nicht mehr (`shapes92`/`shapesOf` entfernt).

### 4.3 Reinheit und Vielfalt (`04:zlPurity`, `04:vielfalt`, nur Zoolatro)
- **Reinheit**: größte zusammenhängende Gruppe von Gehegen eines Lebensraums. n = Anzahl **verschiedener Arten** (`spK`) + Jäger-Beute
  + einmal +1 für Prägung Zucht. Wüsten-Gehege zählen zusätzlich **ohne Zusammenhang** (wegen „Einzelgänger“).
  Ab `PURN` (Stufe 1–3: 4, ab Stufe 4: 6; gesetzt in `syncCtx`): N × `min(1,6; 1 + 0,15·(n−PURN+1))`.
- **Vielfalt**: für alle Lebensräume des Laufs (`CTX.habs`) die Anzahl verschiedener Gehege-Arten. Der kleinste Wert `lvl` (höchstens 5)
  zählt, ab lvl 2: N × (1 + 0,05·lvl).
- Es gilt **nur das Bessere** von beiden.

---

## 5. Kronenfeld, Goldfelder (`06:initZl`)
- Zu Beginn jedes Zoos wird gelost: **Kronenfeld** = ein zufälliges normales Baufeld (keine Naturfläche, kein Felsen, nicht der Eingang
  der Auflage). **Goldene Felder**: 3 (ab Stufe 3: 2) Felder mit Abstand ≥2 zueinander und zur Krone (notfalls ≥1).
- **Kronenfeld (0.86a, `06:crownPick`/`crownFits`):** unter den freien Feldern ohne Naturfläche (zufällige Reihenfolge, Baugrube zuletzt) das erste ohne Randlage mit mindestens 3 verschiedenen Lagen eines 4-Felder-Geheges (alle Formen der Gehege-Karten, 6 Drehungen; Lage nur auf dem Feld, ohne Felsen, Eingang, Baugrube, Naturflächen höchstens eines Lebensraums), dann dasselbe mit Randfeldern, sonst das Feld mit den meisten Lagen.
- Krone: ×1,3 B für den Zoo, solange ein Gehege mit ≥4 Feldern darauf steht. Gold: Abschnitt 2, Schritt 7.

---

## 6. Winter-Bedingungen (`daten/winter.json` → `02:INSP`, Wirkungen in `02:WINTER_WIRKUNG`, Auswahl in `06:initZl`)
- Ab dem Herbst sichtbar (0.81a): `02:winterHit(b,bs,idx)` liefert den Faktor je Gebäude (gleiche Regeln wie `inspFx` in der Wertung), Schilder `06:winterMarks`, Ansage `winterHitTxt`.
- Je Zoo wird **eine** Bedingung gelost (bevorzugt noch nicht gesehene, `SEEN.i`). `zucht` erst ab Zoo 2, `futter` erst ab Zoo 3.
  Sichtbar ab Herbst (`inspHid`). Einmal je Zoo für 30 Taler tauschbar (`wSwap`).
- **Verschärft** (`Z.hard`) ab Zoo 3. `HARD(Z)` gilt nur für Bedingungen mit verschärfter Fassung (`ht`).
- **Winterziel +10 %** ab Zoo 5 (`Z.wplus`, in `seTarget`).
- Sie wirken nur im Winter (Jahreszeit 4) und nicht, wenn ein Winterquartier daneben steht. f=0 heißt: zählt selbst nicht,
  wirkt aber weiter als Nachbar.

| Schlüssel | Wirkung (normal / verschärft) |
|---|---|
| `essen` | Gastro f=0 / zusätzlich Lebensmittelaufsicht: Gastro-Boni für Nachbarn halb |
| `attr` | Attraktionen f=0, TÜV: Attraktions-Boni halb / zusätzlich Gehege neben Attraktion ×0,9 |
| `nachbar` | Gebäude mit weniger als 3 (verschärft 4) Nachbarn f=0 |
| `klein` | 1-Feld f=0,5 / 1-Feld f=0, 2-Feld f=0,5 |
| `markt` | Gastro ×1,5, Attraktionen f=0, Gehege ohne Gastro daneben ×0,85 / ×0,7 |
| `zucht` | bedrohte Gehege ×2, andere Gehege ×0,7 / ×0,5 |
| `koenig` | Schneekönig: je **Sorte** (`MILE`-Kategorie) nur das beste Gebäude (B+N ohne Winter, × Ausbau) ×2,5 / ×2, alle anderen f=0 (`kingSet0`) |
| `team` | nur die ersten 3 / 2 Spezialisten der Reihe wirken (`05:teamAct`) |
| `hab` | Gehege des häufigsten Lebensraums (Stand Winterbeginn, `habTop`) ×0,5 / f=0 |
| `schutzp` | Gehege ohne Naturschutz daneben ×0,5 / ×0,25 |
| `laerm` | Gehege neben Attraktion (außer Lehrpfad): N ×0,5 / N=0 |
| `gross` | Gehege < 3 Felder und Stufe I ×0,75 / verschärft ×0,5 (0.81a; erst ab Zoo 3 auslosbar) |
| `heiz` | Pflege-Taler ×1,5 / ×2 (keine Punkte-Wirkung, `dayIncome`) |
| `ruhe` | Attraktionen und Gastro f=0 |
| `inventur` | je Lebensraum nur die 3 besten Gehege zählen (`topSet 'inv'`) |
| `glatteis` | kein Umziehen, kein Neu ziehen / zusätzlich 1 BP weniger je Tag |
| `wenig` | alle B ×0,7, N ×1,2 |
| `chaos` | jeden Tag ein zufälliges Gebäude f=0 (`dayRoll`, `state.chaosB`) |
| `futter` | nur die 10 besten Gebäude zählen (`topSet 'top10'`) |
| `frei` | keine (nur Tutorial) |

Mit Winterfest `rb_winter`: Nachteile halb so stark (`inspFx`), König ×3,75.

---

## 7. Tagesablauf, Baupunkte, Geld

### 7.1 Ablauf (`06:startDay`, `07:endDay`, `07:nextDraft`, `07:advance`)
1. **Morgen** (`startDay`): Baupunkte auffüllen, Hand auf `HAND=5` Karten ziehen (`04:drawHand`; nicht gebaute Karten bleiben auf der Hand,
   leerer Stapel → Ablage mischen). Ereignisse des Tages (`09:dayRoll`: Besucherliebling ab Sommer, Lotto, Tagesfeld, Vermesser,
   Schneechaos, Zoo-Momente, Jäger).
2. **Bauen**: Karten auf freie Felder legen, mit Baupunkten bezahlen. Zusätzlich möglich: Ausbauen (gleiche Karte auf ein Gehege
   ziehen → Stufe II/III, `MAXLVL=3`), Umziehen (`moveCost`), Neu ziehen (1 BP, einmal je Jahreszeit gratis; Profil Grund 2×; ab Stufe 6 nie gratis),
   Rückgängig innerhalb des Tages.
3. **Abend** (Tag beenden): `scoreZoo` → `total` wird zu Jahreszeit und Zoo addiert, Taler aus `dayIncome`.
4. `endDay`: Ziel der Jahreszeit erreicht? → `seasonWon` (bzw. `win` nach dem Winter). Sonst am letzten Tag → `lost`.
   Sonst **Kartenwahl** (`draft`): je heute gebautes Gebäude eine Wahl aus `OFFER=2` Karten (`06:newOffer`, `04:makeOffer`, gewichtet nach
   Seltenheit `RARW`), die Karte kommt in die Ablage. Danach nächster Tag.

### 7.2 Baupunkte (`01:bpBase`, `06:startDay`)
`BP=4` je Tag, +1 mit Polier. Abzüge: Ereignis Baustelle am Tag 1 −1, ab Stufe 4 (0.95a; vorher 7) am Tag 1 jeder Jahreszeit −1, Glatteis verschärft −1,
mindestens 1. Dazu Extra-Baupunkte (`bpWish`), z. B. „früh geschafft“: je übrigen Tag +1 BP an einem Tag der nächsten Jahreszeit (`run.bpCarry`).

### 7.3 Taler (`04:dayIncome`)
- Eintritt `flatC(A/9)` minus Pflege `flatC(S/8)`. `flatC` (nur Zoolatro) flacht ab: bis 30 voll, 30–90 halb, über 90 ein Viertel.
  Profil-Faktoren: Genießer Eintritt ×1,2 und Pflege ×1,25, Oase Eintritt ×0,9 und Pflege ×0,75, Heizkosten im Winter ×1,5/×2.
- Dazu: Schuldzinsen (−1 je angefangene 10 Taler Minus), Kassenwart +3, Spekulant −5, Spenden-Prägung, Karawane, `tal`-Karten,
  Besuchersnack +1.
- **Früh geschafft**: `EARLY_BONUS=5` Taler je übrigen Tag, Geschenk ab 2/3/4 Tagen (Futtersack/Umbau-Kiste/Profi-Mappe, `01:earlyReward`).
- Unter 0 Taler: nichts kaufen (Geschenke abholen geht), Zinsen 1 Taler je 10 Schulden. Spezialisten wirken weiter (bis 0.9905a: Streik).

---

## 8. Jahreszeiten und Ziele (`01:SEASONS`, `05:seTarget`, `05:seOf`)
- 4 Jahreszeiten mit je 4 Tagen (0.94a Standard, `run.days=4`; Schalter „🐢 5 Tage“ `META.d5` → `run.days=5` = `DAYS0`; alte Spielstände ohne `days`: `run.d4` → 4, sonst 5; `01:isD4`/`runDays`, gesetzt in `05:syncCtx`; Tutorial 5 Tage): Frühling 9.500 · Sommer 51.000 · Herbst 118.000 · Winter 267.000 (Grundziele).
- **Zoolatro**: `Ziel = Grund · ZLUP[i] · ZLSEAS[i]^zoo · deckTF · deckSF(i) · stTF · (Winter ab Zoo 5: 1,1) · d4TF · einTF(i)`.
  - `d4TF` (0.78a): 4-Tage-Lauf ×0,6 (seit 0.94a der Standard). `einTF(i)` (0.80a): Profil mit `einstieg` in `daten/profile.json` (Zoogründer) nur auf Stufe 1: seit 0.82a alle ×0,8.
  - Preise im 4-Tage-Lauf (0.80a, seit 0.94a Standard): `priced` ×0,8, aufgerundet.
  - `ZLUP=[1, 1,2, 1,2, 1,2]` (0.70a), `ZLSEAS=[1,15, 1,35, 1,6, 1,55]` (0.81a: Sommer 1,46 → 1,35; 0.82a: Herbst 1,68 → 1,6) (Steigerung je Zoo, zoo = 0 … 4),
  - `deckSF`: Profil Polar Sommer ×1,15, Winter ×0,85,
  - `stTF` (Stufen, 0.95a): ab Sommer ×1,15 ab Stufe 2, ×1,32 ab 3, ×1,6 ab 4, ×2,0 ab 5 (Frühling ×1).
  - Rundung: ab 100.000 auf Tausender, sonst auf Hunderter.
- Freies Spiel: `Grund · tmult`. Tutorial: feste Ziele je Zoo aus `daten/tutorial.json` `ziele` (`state.tT`, 0.9903a).
- Ereignisse je Jahreszeit (`rollSeason`, `EVENTS`), im Zoolatro statt Ereignissen Besucherwünsche (`wishEval`).

---

## 9. Shop (`07:openShop`, `07:fixedItems`, `08:shopHtml`)
Nach jeder gewonnenen Jahreszeit (außer Winter). Reiter: 👥 Team · 🧰 Umbau & Futter · 🎟️ Extras (`META.shopT`).
- **Feste Angebote**: Geschenke aus „früh geschafft“ (gratis), 📁 Bewerbermappe (3 zufällige Spezialisten, `25+10·n` Taler),
  💼 Profi-Mappe (mindestens einer selten/legendär, `45+15·n`), 🧺 Futtersack (2 Angebote aus `rollFood`, `20+10·n`),
  🧰 Umbau (`UMBPRICE`), Karte aussortieren (10), Felsen räumen (12).
- **Wechselnde Angebote**: Einmal-Angebote (`EINMAL`: Futterlieferung, Zeitungsartikel, Glückslos), ein Zoo-Ausbau je Zoo (`AUSBAU`:
  größere Hand, mehr Büros, Kartenautomat …), Stellenmarkt (`state.market`).
- Preise: `priced(p) = p · inflation · (keine Stufen-Preissteigerung mehr seit 0.98a; 0.96a–0.97a ×1,1 ab Stufe 3, vorher ×1,25) · (Eröffnungsangebot nach dem Frühling ×0,75, seit 0.98a) · (Genießer 0,8)`; Mappe/Profi ebenso, Freizeit ×1,25 für Spezialisten.
- **Futtersack** (`04:rollFood`): Kandidaten = Lebensraum-Futter für jeden Lebensraum des Laufs (Gewicht `HFOODW=4`) + jedes Einzelfutter,
  das auf mindestens eine Karte in Stapel/Hand/Ablage passt (Gewicht `FOODR=[6,3,1]` nach Seltenheit). Ziehen ohne Zurücklegen.
  **Futterplätze** je Karte `fdMaxK`: gewöhnlich 1, selten 2, sehr selten 3, Futtermeister +1.
- Spezialisten (`daten/spezialisten.json` → `01:SPEC`, Wirkungen in `01:SPEZ_WIRKUNG`): höchstens `MAXSPEC=5` (+1 Profil Freizeit, +1 Ausbau „Mehr Büros“). Stufe 1–3 (`SPECTIER`), Regelbrecher (`rb`).
  Die Reihenfolge im Team zählt (Doppelgänger, Teamsitzung).

---

## 10. Zoolatro-Lauf

### 10.1 Aufbau (`09:enterCamp`, `04:CAMP`, `09:finishGame`)
- **5 Zoos** (`CAMP_GOAL = CAMP.length = 5`), je 4 Jahreszeiten. Jeder Zoo startet mit dem **Lauf-Deck**, mit Spezialisten und Lebensraum-Futter des Laufs.
- Gelände je Zoo gewürfelt (`mapRoll`, ohne Wiederholung, Zerklüftet erst ab Zoo 3). Felsen: Zoo 1 keine, sonst `max(MAPROCKS, 2·zoo−2)`,
  Zerklüftet 3, Profil Alpen +3. Naturfelder: 18 (Abschnitt 11).
- Auflagen (`06:RULES`, z. B. Eingang, halbes Gelände, Achse) je Zoo. Eingang (0.80a): nur Randfelder mit mindestens 2 bebaubaren Nachbarn (Naturflächen zählen, Felsen nicht); gibt es keins, werden Felsen daneben entfernt.
- Zwischen den Zoos (`newReward`, Bildschirm `creward`): Vorschau des nächsten Zoos → Verbesserung/Prägung (`perk`) → neue Karten
  (die erste gratis, weitere aus der Zoo-Kasse = übrige Taler) → Aussortieren → Spezialist → Start.
- Verlieren einer Jahreszeit beendet den Lauf.

### 10.2 Profile (Decks) `daten/profile.json` → `04:DECKS`, `04:DECKRULE`
Startdeck mit 16 Karten (`deckCards`, `grundDeck`: Gehege passend zu den 3 gewählten Lebensräumen + Grundgebäude). Themen-Profile
bringen Themen- und Signatur-Karten und eine Regel mit Vorteil und Kehrseite:
Grund (2× gratis neu ziehen) · Küste (Schwarm, Wüste −1 N) · Steppe (Herde stärker, Gastro +1 BP seit 0.9905a, vorher 1-Feld-Gehege +1 BP; seit 0.86a kein 4-Feld-Rabatt mehr) ·
Dschungel (Trubel-Stress nur direkt daneben, Attraktion +1 BP) · Oase (+40 Taler je Zoo, Pflege −25 %, Eintritt −10 %) ·
Freizeit (Attraktion −1 BP, +1 Team-Platz, Spezialisten +25 %) · Genießer (Eintritt +20 %, Shop −20 %, Pflege +25 %) ·
Forscher (Meilensteine 1 Art weniger, 1 Karte weniger zur Auswahl) · Polar (Winterziel −15 %, Arktis ohne Winter-Bedingung, Sommerziel +15 %) ·
Alpen (+1 B je Felsen daneben, höchstens 2, 3 Felsen mehr).
Freischalten über Ziele (`09:FSG`, `fsCheck`; Texte und Zahlen in `daten/freischaltungen.json`, seit 0.79a):
- Alle Ziele zählen in jedem Lauf (keine 3 gezogenen Ziele mehr, keine Gruppen „leichteste zuerst“). Nicht im Tutorial, Testlauf „4 Tage“ und Seed-Lauf.
- **Kunststück** (`kunststueck`): innerhalb eines Zoos/Laufs, geprüft je nach `ev` (Ende jeder Jahreszeit, Zoo geschafft, Lauf beendet, Tagesende …); Bestwert in `sl.fsb`.
- **Fleiß** (`fleiss`): Zähler je Spielstand `sl.fl` über alle Läufe (auch verlorene), mehrere Freischaltungen können einen Zähler teilen.
  Gezählt wird: Bauen (`flBuilt`, Rückgängig zieht ab; Gehege je Lebensraum, Raubtiere/Show/scheu, Attraktionen, Gastro, Gebirgs-Gehege an Felsen),
  Tagesauswertung (`flDay`: B der Dschungel-Gehege, N der Naturschutz-Gebäude, B und Taler der Gastro-Gebäude selbst), Shop/Kartenwahl
  (seltene/legendäre Karten, Futtersäcke, Spezialisten eingestellt), Zoo-Ende (Zoos geschafft, Taler ausgegeben, im Winter gescheitert), Lauf-Ende (Läufe).
  Startwerte einmalig aus `statOf(sl)` und `cuOf(sl)` (`flOf`). Erreicht = sofort frei (ev `any`), was frei ist, bleibt frei.

### 10.3 Stufen (Zoolatro 2.0, `daten/stufen.json` → `08:STAGES`, Wirkungen über `stAb`/`stW`, `stOf`, `stMax`)
Je Profil Stufe 1–8. Die nächste wird frei, wenn man mit der höchsten freien Stufe Zoo 3 schafft. Jede Stufe enthält alle davor.
Seit 0.76a kann eine Stufe mehrere Wirkungen haben; kommt eine Kennung mehrfach vor, gilt die höchste erreichte Stufe, nur `ziel` multipliziert sich.
| Stufe | Verschärfung | Kennung → Code |
|---|---|---|
| 1 | Grundstufe (3 Goldfelder ×2, Kronenfeld ×1,3, 18 Naturfelder, Reinheit ab 4) | – |
| 2 | Saisonziele +10 % · nur 15 Naturfelder | `ziel` → `stTF` · `natur` → `natNow`/`natQuota` (Schwerpunkt anteilig) |
| 3 | nur 1 goldenes Feld | `gold` → `initZl` |
| 4 | Saisonziele +10 % · Reinheit erst ab 6 | `ziel` · `reinheit` → `PURN` (in `syncCtx`) |
| 5 | ~~Shop und Stellenmarkt teurer~~ (gestrichen in 0.98a; vorher ×1,1 bzw. ×1,25) | `teurer` → `priced`, `mappePrice`, `profiPrice` |
| 6 | Krone ×1,15 · Tag 1 jeder Jahreszeit 1 BP weniger | `krone` → `CROWNF` (in `syncCtx`) · `bp_erster_tag` → `startDay` |
| 7 | Saisonziele +10 % · nur 12 Naturfelder | `ziel` · `natur` |
| 8 | keine Besucherwünsche (keine 🎈 Wunscherfüllerin) · keine Gold- und Kronenfelder · nur 9 Naturfelder | `keine_wuensche` → `wishOn`, `rollSpecs` · `gold` 0, `keine_krone` → `initZl` · `natur` |
Das ×4-Feld aus dem Shop bleibt auch auf Stufe 5 möglich. 0.95a: 5 Stufen (`daten/stufen.json`), Ziele ab Sommer gesamt: Stufe 1 ×1, 2 ×1,15, 3 ×1,32, 4 ×1,6, 5 ×2,0.

### 10.4 Meilensteine (`01:MILE`, `mileCount`)
Je Sorte (Wasser-, Savannen-, Dschungel-, Wüsten-, Arktis-, Gebirgs-Gehege, Attraktionen, Gastro: 6 verschiedene Arten; Naturschutz 7;
„Arten je Kategorie“ 4) → am nächsten Tag eine besondere Meilenstein-Karte (`ms`). Forscher-Profil: 1 weniger.
Die Sorten bestimmen auch den Schneekönig.

---

## 11. Gelände erzeugen (`daten/gelaende.json`; `04:genMap` = `genMap0` → `shrinkMap` → `natPlace`)
- `genMap0`: Form je Gelände (Wiese Sechseck Radius 5, Flusstal 13×7, Bucht/Zerklüftet Sternform, Zwei Hügel zwei Scheiben mit Brücke)
  und Felsen (`addRocks`). `shrinkMap` behält 80 % (`MAPSHRINK`) der Felder um die Mitte, zusammenhängend (4-Tage-Lauf: nochmals ×0,8, Naturfelder ×0,8 in `natNow`).
- `natPlace` (0.71a): alle Naturflächen werden neu gelegt, **18** (`NATN`), nur in den gewählten Lebensräumen (`GENHABS`), Mengen nach
  `natQuota`: Wiese gleich verteilt · Flusstal Wasser 8 · Bucht Wasser 7 + Wüste 7 · Zwei Hügel Wald 8 (sonst Savanne 8) · Zerklüftet Wüste 8.
  Der Rest wird gleichmäßig auf die übrigen gewählten Lebensräume verteilt, ungerade Reste reihum.
  Flecken zu 2–4 Feldern, die möglichst nichts anderes berühren. Flusstal: Wasser als zusammenhängender Strang von links nach rechts.
  Bucht: Wasser und Wüste am Rand.
- Während des Zoos wächst die Landschaft am Ende jeder Jahreszeit mit 40 % Chance (`09:seasonTurn`): Dschungel +1, Wüste +2, oder eine Quelle zwischen Wasser-Gehegen.

---

## 12. Weitere Bausteine (nur Verweise)
Prägungen (`b.pr`: gold, star, liebling, magnet, zucht, wackel, leicht, spende …, vergeben über `perk` und Futterlieferung) ·
Veredelungen (`b.ed`, `02:EDS`: Gold +25 % B, Schimmernd ×2, Regenbogen ×1,2 B für den Zoo) · Verstärker (`cat:'verst'`,
`04:verstHit`) · Jungtiere/Zucht (`z2Breed`, `c.jt`) · Förderprogramme `PROGS`, Werbung `ADS`, Ereignisse `EVENTS` (Daten in `daten/foerderprogramme.json`, `werbung.json`, `ereignisse.json`), Lauf-Boni `RUNB`
(`01`) · wachsende Spezialisten (`grw`, `09:grwF`) · Glück (`state.luckNow`, `LK`) · Besucherwünsche (`wishEval`) ·
Zoo-Momente (`09:MOMENTS`).

---

## 13. ⚠️ Unklar / widersprüchlich (gefunden beim Aufschreiben)

**Entscheidungen von Tobi (08.11.2026):** 1. Reinheit ab **4** ist richtig · 2. das 3. gleiche Gehege **25 %** ist richtig ·
4. **1 Störer je Tier** bleibt · 5. **ganze Gruppe ×0,5** ist richtig · 6. Schimmernd + Goldfeld **soll ×4** sein → gebaut in 0.72a,
Referenzfall `51-gold-schimmernd`. 3. Show: Code bleibt (Trubel doppelt, höchstens +120 %), nur der Text wird angepasst · einzelnes Wasser-Gehege ohne Wasser-Nachbar bleibt ×1. Offen: 7–15.
1. **Reinheit ab 4 oder 6?** `04` setzt `PURN=6`, `05:syncCtx` überschreibt bei jedem Aufruf mit `PURN=4`. Kommentare, Hilfetexte und
   alte Tests (`jsd93`: „Reinheit ab 6“) sagen 6. Es gilt also 4.
2. **Mehrfach-Bau**: Der Kommentar in `evalB` sagt „2. 75 %, 3. 50 %, ab 4. 25 %“, der Code (`DUPW=[1,.75,.25]`) gibt dem 3. schon 25 %.
3. **Showtier „höchstens +60 %“** (Text bis 0.71a; seit 0.72a erklärt der Text die Doppelzählung): Laut Code kann `sh` bis 4 gehen, weil Trubel doppelt zählt. Mit Bühne ×2 sind bis
   +240 % möglich (Manege gibt es seit 0.73a nicht mehr). Entschieden: Code bleibt, Text erklärt es.
4. **Stress „Störer max. 2“** (Kommentar): Der Code zählt je Tier höchstens 1 (`st=min(1,…)`), der Zoo-Faktor dann −5 % je gestresstes Tier.
5. **Gebirge/Arktis/Wasser-Text** (`HABRULE`, Hilfe): „Ganz innen nur ×0,5“. Laut Code bricht dann **die ganze Gruppe** (×0,5 für alle).
   Ein einzeln stehendes Wasser-Gehege bekommt gar keinen Faktor, laut Text „Kette ×1,5“.
6. ~~Schimmernd + Goldfeld addieren sich~~ → seit 0.72a multipliziert (×4).
7. **Lauf-Länge**: Ein Zoolatro-Lauf hat **5 Zoos** (`CAMP`). Die Stufe schaltet nach Zoo 3 frei, der Lauf geht aber weiter.
   Der Auftrag sprach von 3 Zoos.
8. ~~Zoo-Profile abgeschaltet, aber noch abgefragt~~ → in 0.73a ganz entfernt (mit Manege, Stadtzoo, Ruhezoo, Erlebnis, Bau …).
9. **Winter-Bedingung „koenig“ verschärft schwächer**: verschärft ×2, normal ×2,5. Da die anderen ohnehin 0 zählen, ist „verschärft“
   hier nur ein kleinerer Bonus. Vermutlich gewollt, aber auffällig.
10. **`nachbar`, `koenig` u. a. ohne `text`**: Manche Bedingungen haben nur die verschärfte Fassung `ht`, der normale Text kommt aus `daten/texte_de.json` (TXT).
    Bei `ruhe`, `inventur`, `wenig`, `chaos`, `futter` gibt es keine verschärfte Fassung, auch ab Zoo 3 gilt dort die normale.
11. **Meilensteine**: Alte Tests (`jsd93`) erwarten „Meilensteine 7, Naturschutz 8, Vielfalt 4“, der Code hat 6/7/4. Die Tests schlagen
    seit Langem fehl, `pruefen.sh` meldet sie als „gleich“.
12. ~~Prozent-Boni nicht verkettet~~ → seit 0.76a sind alle Boni Faktoren und werden nacheinander multipliziert (Schritt 5 und 14). Die Reihenfolge in `extra92` ändert das Ergebnis nur durch die Rundung. Für den Nachbau genau übernehmen.
13. **Rundung**: Jeder Zuschlag wird einzeln gerundet (`Math.round`, .5 → aufwärts, bei negativen Zahlen Richtung +∞). GDScript `round()`
    rundet .5 von null weg, also anders bei −x,5. Im Nachbau `floor(x+0.5)` nehmen.
14. ~~Teil-Listen bei Formen~~ → entfällt, Formen gibt es seit 0.77a nicht mehr.
15. **Abhängigkeit vom globalen Zustand**: `evalB` liest außer `CTX` auch `state` (Liebling, Nester, Chaos, Tagesfeld …) und `TERR`/`BOARD`.
    Im Nachbau alles als Eingabe der Wertung übergeben.

## 14. Detail-Fenster und Aufstellung (0.81a)
- `evalB` gibt bei Faktor-Schritten `fa`/`fs` mit (`add(label,da,ds,{fa,fs})`), die Werte selbst bleiben gleich. `breakdown` ergänzt Wiederholung/Ausbau als Faktor-Zeile (`own:1`).
- `07:detCalc(a0,parts,k,fin)` baut die Rechnung aus denselben Schritten: Plus-Werte in Klammern, dann je Faktor „× f → Zwischenwert“ (gerundet wie die Wertung, nach jedem Schritt).
  Geprüft für alle 1.689 Gebäude der Referenzfälle: Ergebnis = Wertung.
- Aufstellung am Zähler (`aufOf`, `aufBlock`): Summe der Gebäude (`r.steps`), dann `r.mults` in Reihenfolge; gerundet wird erst am Ende (`scoreZoo0`). `state.yday.auf` speichert sie zum Zählerwert.

## 15. Gruppen-Bonus der Spezialisten (0.82a)
- `01:SPGRP`: Pflegerinnen (Gehege des Lebensraums), Kleintier-Expertin (1-Feld-Gehege), Architektin (Gehege ab 3 Feldern, nur B), Raubtier-Dompteur (Raubtiere, nur B),
  Artenschützerin (bedroht, nur N), Bauleiterin (ausgebaute, Zahl = Summe der Ausbaustufen `lvl−1`), Sammlerin (Gehege, nur N, nur bei Vielfalt-Stufe ≥ 2).
- Jedes betroffene Gebäude ×(1 + `schritt` × Anzahl im Zoo), `schritt` in `daten/spezialisten.json` (0,1 / 0,15 / 0,05). Als Faktor-Schritt in `evalB` (`pctAdd` mit `fa/fs`).
- „Aktuell pro Tag“: `07:yieldCmp` = `scoreZoo` (A und S nach Zoo-Faktoren) mit minus ohne die Wirkung.
- Heizkosten (`dayIncome`): Pflege ×1,25, verschärft ×1,5.

## 16. 🌍 Weltreise-Modus (0.85a, `run.wr`; Plan `docs/plan/weltreise.md`, Daten `daten/kontinente.json` → `06:WR_DATEN`)
- **Start:** Schalter `META.wr` bei der Lebensraum-Wahl → `09:enterCamp` setzt `run.wr`, `run.wrN` (Lauflänge `06:wrGoalN` = 4 + je 1 für freigeschaltete Arktis/Gebirge, `habOpen`) und `run.boni=[]`.
  Ohne Plan für den aktuellen Zoo zeigt `enterCamp` die Kontinent-Wahl (`run.reward={step:'wr',first:1}`). `06:runGoal(run)` ersetzt `CAMP_GOAL` überall, wo der Lauf endet.
- **Auslosung** `06:wrRollOpts` (mit Seed: `seed|wr|zoo|stufe`), seit 0.86a über **Regionen** (`regionen`, `06:WRREG`): eine Region zählt, wenn einer ihrer `foki` im Lauf gewählt und freigeschaltet ist
  (und, falls `frei` gesetzt, einer dieser Lebensräume freigeschaltet ist, z. B. Antarktis → Arktis); ein Kontinent zählt, wenn er eine solche Region hat und in `run.wrRoute` noch nicht vorkommt (alte Kennungen über `alt`, `wrKOf`).
  Bis zu `lauf.ziele` (3, ab Stufe 2 `ziele_ab_stufe2` = 2) Kontinente zufällig, je eine zufällige Region und darin ein zufälliger passender Schwerpunkt. Fehlen Ziele und war Europa noch nicht dran, kommt **Europa** dazu
  (Stadtname aus `staedte`, kein Schwerpunkt, keine Auflage, keine Belohnung); wäre gar kein Ziel übrig, kommt Europa immer. Schwierigkeit je Ziel zufällig
  (vor Zoo 1 nur leicht/mittel), nie nur schwere; Auflage aus `auflagen` mit dieser Schwierigkeit, keine doppelt in einer Wahl, bevorzugt noch nicht gesehene (`seenOf`), im Testlauf ohne `locker`.
  Belohnung: leicht keine, mittel eine aus `belohnungen.sofort` (Speisekammer nur mit Futter), schwer eine noch nicht erhaltene aus `belohnungen.dauerhaft` (sonst sofort).
  Je Ziel wird der Plan vorab erzeugt (`rollPlan0` mit `WRCTX={foc,rule,rw,eu}`, eigenes Gelände `run.maps[zoo]` je Ziel), die Vorschau zeigt dieses echte Gelände. Anzeige: Region als Name, Kontinent darunter.
- **Gelände** (`04:natPlace` mit `WRCTX` → `06:wrQuota`): Naturflächen = runde(bebaubare Felder × `natur_anteil` 0,4 – seit 0.87a, vorher 0,5), davon runde(× `schwerpunkt_anteil` ⅔) im Schwerpunkt, der Rest gleichmäßig auf die übrigen gewählten
  Lebensräume; Flecken `fleck_min`–`fleck_max` (4–7). Europa: `europa_naturfelder` (18, im Testlauf ×0,8) gleich verteilt. Stufen-Naturfelder (`stW('natur')`) gelten nicht. Im Testlauf „4 Tage“ ist das Feld ×0,8, die Hälfte davon ergibt sich anteilig.
- **Wahl** `06:wrGo`: Plan übernehmen, `run.wrDest`/`run.wrRoute` merken; dauerhafte Belohnung → `run.boni`; sofort: Speisekammer 2× `gsack`, Bewerberflut `gprofi`, Bauoffensive 2× `gumb` (Geschenke im Shop, `run.gifts`),
  Mitbringsel = Schritt `wrgift` (3 Karten aus dem seltenen Kartenwahl-Los `11:zkPools`), Prägung = Schritt `perk` mit `a.wrPerk` (danach Start), Partnerschaft = beim Start ein zufälliges Förderprogramm (`06:wrArrive`).
- **Dauerhafte Boni** (`06:wrBon`, wirken ab dem Zoo, in dem man sie bekommt): Goldader `initZl` +1 Goldfeld · Fleißige Helfer `startDay` +1 BP am 1. Tag von Frühling und Sommer · Gastforscher `07:rollMarket` +1 Bewerber ·
  Leichter Boden `04:genMap` entfernt 3 Felsen des fertigen Geländes (wird seit 0.87a nicht angeboten, wenn Gebirge im Lauf ist).
- **Ziel-Auflagen** (`ziel_auflagen`, `RULES[..].ziel`, Stand `06:wrGoal`): Prüfung in `07:endDay`, wenn das Winterziel erreicht ist: offen und noch Tage übrig → weiterspielen (Hinweis), offen am letzten Wintertag
  → `state.wrFail`, Zoo gescheitert (eigener Text). Vielfalt zählt Lebensräume mit ≥ 2 Gehegen; Nachwuchs = Gehege mit `jt`. **Auswilderung** (`06:wrAuswild`, aus `startDay`): am 1. Herbsttag (seit 0.9901a; 0.87a–0.99a Sommer und Herbst) ein zufälliges
  Gehege (ohne Meilenstein) weg, eine passende Karte aus `run.deck` (`run.wrGone`), Einblendung `#wrAusPop`. Weltreise-Auflagen (`RULES[..].wr`) kommen in `ruleRoll` nie vor.
- **Zwischen den Zoos:** `06:newReward` mit `run.wr`: keine Vorschau, kein Prägungs-Schritt; Karten → Team → `data-cwr` → Schritt `wr` (Kontinent-Wahl `06:wrPickHtml`). Beim Start `rulePop` = „Willkommen in …“ (`06:wrWelcomeHtml`).
- **Besucherwunsch** (`08:wishOn`): nur im Sommer; Belohnungen `08:WRWISH` (über `wRw`), `arten5` braucht 6 Arten und darf im Sommer kommen. „Karte nach Wahl“ (Star/Gold) öffnet das Fenster `state.wpick` (`08:wpickDo`).
- **Highscores:** Einträge mit `wr`, `goal`, `zp` (Punkte je Zoo); Sortierung `09:csCmp`: erst erreichte Zoos bis zum kürzeren Ziel, dann Punkte bis dahin.
- **Baugrube** (`achse`, auch im normalen Modus): `06:initRule` wählt 5 zusammenhängende Felder (möglichst mittig, erst ohne Naturflächen), `R.ax`.

## 17. Zoo-Menü (0.86a, `06:zooBoxHtml`, Entwurf `docs/stil/zoomenue-entwurf.html`)
- **„Dieser Zoo“** (`ZT`, feste Reihenfolge): Weltreise-Ziel/Schwerpunkt (nur `run.wr`) · Auflage (Stand aus `wrGoal`, rot solange offen) · Besucherwunsch, sonst Ereignisse, sonst kurzer Hinweis · Winter (`inspHid` → „Herbst“, Wahl, Bedingung mit `#mPeek` und `wSwapBtn`).
- **Chips:** dauerhafte Boni (`run.boni`), Teuerung (`Z.ban`), Geschenk vom Raubtierhaus (`Z.gift`).
- **„Dein Stand“** (`ZD`, `<details>`): Reinheit (`zlPurity`/`purF`), Vielfalt (`vielfalt`), Zucht (`zuchtNow`, gleiche Prüfung wie `z2Breed` ohne Wirkung), wachsende Spezialisten, Futter (`foodBoxHtml`), Lebensraum-Regeln.
- **„📖 Regeln“** (`ZRULES`, `zooRulesHtml`): Stufe, Profil-Regel, Weltreise-Boni, Zucht/Reinheit/Vielfalt ausführlich, Gelände (`zlTerrTile`). Die Seitenleiste im Querformat (`railRender`) zeigt immer die Hauptansicht (`zooBoxHtml(1)`) ohne Knöpfe.

## 18. Schliff 0.87a
- **Winter-Stufe** (`daten/winter.json` `stufe`, `02:inspStufeTag`): Ziel mit schwerer Auflage (`06:wrHardRule`, Schwierigkeit aus `auflagen`) → `initZl` und `wSwap` losen nur `leicht`.
- **Arktis-Zone** (`05:viewRotFor`, `05:northOf`, `05:scrY`): obere Hälfte nach Bildschirm-y (gedreht: `q+r/2`, sonst `r`), Median aller Felder; `state.north={rot,m,ks}` beim Zoo-Start (`newGame`, aus dem Plan `p.north`),
  `09:isNorth` nutzt sie (alte Spielstände ohne `north` wie bisher). `04:natPlace`: mit Arktis im Lauf mindestens ⅔ der Zone (ohne Felsen) neutral/Arktis, sonst größte fremde Flecken in den Süden verlegen (`ALLOW`).
- **Meilensteine** (`04:fits`): `c.ms` ignoriert Naturflächen und Felsen; Felsen unter Gebäuden fallen beim Bauen weg, die Vorschau rechnet über `06:noRocks` schon ohne sie.
- **Naturfläche ändern** (`UMB.natur.n=3`, `umbClick` sammelt `T.sel`, `data-umbfin`, `umbHab` für alle Felder, Markierung `umbSelOverlay`).
- **Früh geschafft im Testlauf** (`01:earlyReward`): Stufe = Tage + 1 (1 → Futtersack, 2 → Umbau-Kiste, 3 → Profi-Mappe).
- **Detail-Fenster** (`07:calcData`, `07:zooFxHtml`): Diese Karte · Nachbarn · Mehrfach · Zwischensumme · Zoo-Faktoren (gerundet) · Sonstiges (Faktor-Änderung, Rundung) = Zoo, genau `ΔA`/`ΔS`.

## 19. 0.88a
- **Weltkarte** (`06:wrWorldSvg`, Daten `lage`/`staedte_lage`): Projektion `X=(Länge+180)·400/360`, `Y=(80−Breite)·1,5`, Umrisse `WMLAND` (mit Kontinent für „besucht“), Lage je Ziel `wrLage` (Region `r`, sonst Name, Europa-Stadt). Punkte `.wpin[data-wrsel]`, Route aus `run.wrRoute` (seit 0.88a mit `r`).
- **Auslosung** (`wrRollOpts0`): bei ≥ 2 Zielen, wenn alle leicht (Europa zählt leicht) → ein Ziel mittel (vor Zoo 1) bzw. mittel/schwer.
- **Statistik** (`09:statOff`): zählt auch `run.d4`; nicht Tutorial, Seed, „Test verstärkt“ (`run.tv`), Stufen-Test (`run.stTest`). Bestwerte (`bestZoo`, `bestRun`) ohne Testlauf.
- **Highscores:** Eintrag mit `deck` und Endbild-Kopie `sum` (`sumSlim`, nur die 20 jüngsten, `csPrune`); `scoresHtml` Zeile `data-hsum` → `summary` mit `view:1` (ohne Feedback/Freischalt-Meldungen, `data-sumback`). `sumTags` im Endbild.
- **Alle Stufen** (`META.stAll`, `data-zsstall`): Stufenwahl bis 8; Lauf über `stMax` → `run.stTest=1`, `run.test=1`, `z2After` schaltet nichts frei. `run.stNewAll`, Endbild `z2NewsHtml(run,1)`.
- **Profilwahl:** Profil ohne gewählten Lebensraum (offen, z2) zeigt Stufen-Knöpfe `data-hdlock` (gesperrt) und Hinweis `.hdhint`.
- **Lebensraum-Prüfung im Protokoll:** `ih` aus `Z.inspHabs`; `inspHab` entfällt (Zufallszug bleibt für gleiche Seeds).

## 20. 0.89a
- **Weltreise:** `wrRollOpts0` lost je Kontinent ein Paar (Region, Schwerpunkt); im ersten Durchgang nur Schwerpunkte, die noch < 2-mal vorkommen; reicht das nicht, zweiter Durchgang ohne Grenze. Europa zählt nicht.
- **Verbotene Paare** (`daten/gelaende.json` `verbotene_paare`, `06:paarVerboten`): `ruleRoll(mapId)` lässt verbotene Auflagen weg; `04:mapRoll` lässt in der Weltreise (Auflage steht vorher fest) verbotene Gelände weg. Heute: Zerklüftet + Eingang.
- **Eingang:** nur noch Eingangsfeld frei, erstes Gebäude am Eingang, alles verbunden (`entryCut`); zubauen erlaubt.
- **Stufen-Ziele** `08:stTF(i)`: Frühling ×1, ab Sommer Produkt der `ziel`-Wirkungen. Ab 0.92a: Stufe 2 ×1,1, Stufe 4 ×1,2, Stufe 7 ×1,1 → ab Stufe 4 zusammen ×1,32, ab Stufe 7 ×1,452. Einstieg (`einTF`) und Testlauf (`d4TF`) unverändert.
- **Raubtier-Kenner** `k_raub`: ×(1+0,12·Raubtiere) auf N, höchstens ×1,6.
- **Umbau:** `data-umbuse` öffnet `#umbConfPop` (`umbConfHtml`), „Einsetzen“ ruft `umbUse(i,true)`.
- **Vorschau-Schalter** `META.pvOff` (`07:pvHide`, nicht im Tutorial), seit 0.90a vollständig: keine Auswahl-Hinweise (`.trl`/`trm`), keine Vorschau-Schilder/Linien, Info-Feld beim Platzieren nur Karteninfo, keine Winter-Wirkungen (`winterMarks`, `data-dead`, `zlDead`-Markierungen außer Profil und „Betroffene zeigen“). Auflagen-Felder, Umriss und Gründe für „passt nicht“ bleiben.
- **Stufenwahl** `09:stageBox`, Auswahl `screenArg.stSel`.
- **Bratwurstbude** `rq:'savanne'`, Ersatz Popcorn.

## 21. 0.91a – Ensembles, Promis, Spezialisten, Auflagen-Kategorien
- **Show-Bonus** `04:showF(sh,art,nova)`: je Auslöser +0,35 (Belugas 0,45, Leckerli 0,5), Nova verdoppelt, höchstens ×2,5. Vorschau-Schilder nutzen `showF`.
- **Stress** `04:strOf(b,c,nb,idx,vs)` (aus `evalB` herausgezogen, gleiche Rechnung): liefert `st` für die Wertung und die Ensembles.
- **Ensembles** (`daten/ensembles.json` → `04:ENS`, Texte `texte_de.json` `ensemble`, Bedingungen `04:ENS_WIRKUNG`):
  - `04:ensFind(bs,idx)`: je Ensemble alle passenden Karten (bei `ruhig` nur ungestresste nach `strOf`), zusammenhängende Teile (Nachbarschaft wie `nbrs`) ab `mindest` = 3, Food Corner zusätzlich `verschieden` = 3 verschiedene Grundkarten. Ergebnis wird je Brett-Array zwischengespeichert (Signatur aus Gebäuden, Team, Profil, Ereignissen, Winter).
  - Wertung: in `evalB` als Prozent-Schritt (`pct`, vor Gold) je Ensemble `[Icon Ensemble Name, fa, fs, 1]` → eigene Zeile im Detail-Fenster; zwei Ensembles multiplizieren sich, jedes Mitglied genau einmal.
  - Faktoren: Food Corner ×1,25 B, Vergnügungsmeile ×1,25 B, Stilles Eck ×1,2 N, Sicherer Hain ×1,2 B/N, Schutzzone ×1,5 B/N, Öko-Viertel (0.92a, `oeko`, Kennung `natur` = Naturschutz, 3 verschiedene Grundkarten) ×1,25 N; Ensemble-Regisseur (`regie`): 1,25→1,5, 1,2→1,4, 1,5→1,75 (`regisseur` in der JSON).
  - Taler: `dayIncome` → `ens` = Summe `taler` (Food Corner +1 je Ensemble).
  - Aus, wenn kein `CTX.zl` oder im Tutorial (`04:ensOn`). Entdecken `09:ensDiscover` (in `discover92`): `sl.ens[key]`, Einblendung `#ensPop` (`state.ensNew`), sonst Banner einmal je Zoo (`state.ensSeen`). Brett: `06:ensMarks` (Außenkanten golden, Schild). Zoo-Buch: `09:ensBuchHtml` im Reiter „Freundschaften & Ensembles“.
- **Promi-Verstärker** (Kennungen unverändert): Chef Carmen `futterkueche` ×1,5 N Nachbar-Gehege, Mia Megaviral `besucherlotse` ×1,5 B, beide `preis:1` (`01:costParts`); Stella Starr `scheinwerfer` ×2,5 (stärkstes Nachbar-Gehege), Nova `buehne` (Show doppelt, bis ×2,5), Sven Frost `winterquartier` (ohne Winter-Bedingung, ×1,2 B/N im Winter für Nicht-Verstärker), Luna Lotus `ruhezone` (kein Trubel, ×1,25 N für scheue Gehege). Story in `texte_de.json` `story` (→ `c.story`, `07:fxHtml`). Brett: `06:vstMarks` (Strahlen + Schild), Zählen: „⚡ ×…“ (`07:startScoring0`).
- **Neue Spezialisten** (`daten/spezialisten.json`, Wirkung `01:SPEZ_WIRKUNG`): `zweiraum` (Gruppen-Bonus `SPGRP`, Gehege mit 2 Feldern, ×1,1 B/N je solches), `hirtin` (+2 B je benachbartes Beutetier für Beutetiere), `grenz` (×1,2 N, wenn Nachbar-Gehege aus ≥ 2 Lebensräumen), `naturpur` (×1,3 N bei ≤ 2 Gastro+Attraktionen), `kl_kueche` (×1,3 B bei ≤ 2 Gastro), `ruhlage` (×1,3 B bei ≤ 2 Attraktionen), `frueh` (×1,5 B/N an `state.day===0`), `spurt` (×1,4 B/N an `state.day===DAYS−1`), `wetterfrosch` (`02:inspHid`/`winterSee`: Winter-Bedingung samt Schildern ab Frühling; gewertet wird weiter nur im Winter), `regie` (s. o.; Freischaltung `s:regie` in `LEGEND91`/`FSG`, sobald `sl.ens` ein Ensemble hat).
- **Auflagen-Kategorien** (`daten/auflagen.json` → `06:AUFL_DATEN`; `kategorien`, `auflagen` mit `kat`/`stufe`/`kont`; `WRLV` kommt jetzt von dort):
  - `06:ruleRoll(mapId)`: Kategorien der früheren Zoos (`seenOf(run)` + `SEEN`) meiden, solange möglich; danach wie bisher ungesehene bevorzugen.
  - Weltreise `06:wrRollOpts0`: nur `aufPasst(id, Kontinent)`; Reihenfolge der Kandidaten: gleiche Stufe + neue Kategorie → erlaubte Stufe + neue Kategorie → gleiche Stufe → erlaubte Stufe → alle; `o.lv` = Stufe der gelosten Auflage.
  - Neue Limitierungen in `06:ruleWhy`: `show3` (≤ 3 Showtier-Gehege), `raub2` (≤ 2 Raubtier-Gehege), `klein4` (≤ 2 Gehege mit 4 Feldern), `misch` (gleicher Lebensraum darf sich nicht berühren). `etat`: `07:buy` zählt Karten, Futtersack, Futterlieferung und Umbau je Shop-Besuch (`state.shop.etat`, höchstens 3; Geschenke und Spezialisten nicht).
  - `spflicht` (nur Weltreise, in `kontinente.json` `ziel_auflagen`): `wrGoal` zählt Gehege im Schwerpunkt `state.wrDest.foc`, nötig `max(1, ⌈Gehege/2⌉)`, Prüfung Ende Winter wie die Ziel-Auflagen.
  - Vorlieben (`vorlieben` in der JSON, Gruppen `06:VORL_WIRKUNG`): `06:vorlOf(b,c)` → Faktoren je Gehege/Gebäude auf B und N, in `evalB` als Prozent-Schritt (Zeile im Detail-Fenster), Schild `06:vorlMarks`.
  - Anzeige der Kategorie `06:aufKatHtml` (Auflage-Einblendung, Willkommen der Weltreise, Ziel-Karten, Zoo-Menü); Zoo-Buch Regeln nach Kategorien.

## 22. 0.92a
- **Zoo-Momente** `09:dayRoll`: der Fotograf (`foto`) ist ausgeschlossen, wenn am selben Tag ein Besucherliebling (`state.fav`) gelost wurde; dann ggf. kein Moment.
- **Stufe 4** `ziel` 1,2 (Abschnitt 20). **Spezialisten** `kl_kueche`/`ruhlage` ×1,2 B, `naturpur` ×1,2 N.
- **Ensembles im Protokoll** `06:ensLog` (am Tagesende in `startScoring0`): erstes Auftreten je Zoo `state.ensLog` `{k,s,d}`, in `logZoo` als `en`, `runText` „Ensembles: …“.
- **Kasse** `07:canPay(p)`: Preis ≤ 0 immer erlaubt (Geschenke aus `run.gifts`), sonst Kasse ≥ 0 und ≥ Preis.
- **Einmal-Angebote** `07:genEinmal`: kein `zeitung` bei `state.zl.news`, kein `glueckslos` bei `state.luckNext`.

## 23. 0.93a
- **Profil-Fenster** `06:profHtml` (Knopf `#btnProf`, sichtbar über `profOn()`: laufender Zoolatro-Lauf, nicht Tutorial), Reiter `PROFT` lauf/deck/regeln; Lauf: Profil-Regel, `zooStageHtml`, Weltreise (Route, Boni, Ausgewildert), wachsende Spezialisten, Futter, Lebensraum-Regeln; Deck: `deckMixHtml` + `deckRows`; Regeln: `zooRulesHtml`.
  `zooBoxHtml` (Zoo-Übersicht und Seitenleiste) zeigt nur noch Zoo-Inhalte. Personen-Text `profile.json` `person` (auch in der Profilwahl).
- **Show-Spektrum** `07:showSpecHtml` im Detail-Fenster: Leiter aus `showF` je Auslöser 1–4 (mit Nova/Belugas/Leckerli die eigenen Werte), jetzt-Stufe nach `showN`, höchstens `SHOWMAX`.
- **Gelangweilt:** Abschnitt 2 (Show), Schild `06:boredMarks` nur ohne `pvHide()`.

## 24. 0.94a
- **Lauflänge** (Abschnitt 8): 4 Tage Standard ohne Testlauf-Kennzeichen; 4- und 5-Tage-Läufe zählen voll (`statOff` ohne Sonderfall, Bestwerte `bestZoo`/`bestRun`/`cu`, Pokal). Highscores/Protokoll/Feedback: `d5` → „🐢 5 Tage“. Weltreise: weicht eine Auflage von der gelosten Stufe ab, werden „nie nur leicht/schwer“ danach wiederhergestellt (`wrRollOpts0`).
- **Futter auf Gebautes** (`08:shopSub==='feed'`, `data-feedb`): Gehege aus `state.buildings` mit `fdFits`, Schlüssel `b.key=fdKey(b.key,f)` (wirkt sofort), im Lauf-Deck ein passender Schlüssel ersetzt.
- **Legendäre Spezialisten** `rudel`/`fluester`/`patin` (tier 3, `SPEZ_WIRKUNG.per`): Gehege mit `raubtier`/`scheu`/`bedroht` ×1,75 B und N (Prozent-Schritt in `evalB`), nicht im Tutorial.
- **Winter-Anzeige** `06:winterMarks`: Frost (Außenkanten `frostl`, Reif `frostf` nur im Winter, ❄️ bzw. ❄️❄️ bei `HARD`) statt Schild; Vorteile (z. B. Schneekönig) behalten ihr Schild. Zahl in `09:winterDayChip` (Tages-Zeile).
- **Tages-Zeile** `09:todayHtml`: Glücksfälle · Trennstrich · Zoo-Boni (`data-tip`, Sprechblase `#tipBub` in `07`) · ❄️-Zahl; Glückslos-Wirkungstag = `state.luckBoost===Tag/Jahreszeit`.
- **Kartentexte** `07:fxLine`: Zeile ohne „|“ wird einfach gezeigt.

## 25. 0.95a
- **Stufen** (Abschnitt 10.3): 5 statt 8 (`STMAXN` = Anzahl in `stufen.json`). Umrechnung alter Spielstände einmalig in `08:loadMeta` (Merker `META.st5`, Tabelle `ST5MAP`: 1→1, 2–3→2, 4–5→3, 6–7→4, 8→5) für `sl.z2.st`, laufende Läufe, Highscores (`stage`, `sum.stage`) und Feedback-Verlauf. Herausforderung „Gipfelstürmer“: höchste Stufe (5).
- **Lauf-Start** `09:enterCamp`: Weltreise (`run.wr`) und Futter immer an (kein `META.wr`/`META.foodOff`/`META.testVerst` mehr; `META.klassik` nur für Tests). Alte Läufe ohne `wr`/mit `foodOff`/`tv` laufen weiter.
- **Zielkurve** `05:ZLSEAS` Sommer 1,45 je Zoo (vorher 1,35).
- **Umbauten** `08:UMB`: `natur3` (Mehr Natur) = bis zu 3 freie Felder ohne Natur wählen, dann Lebensraum (`nat:'leer'`); `natur` (Naturfläche ändern) = bis zu 3 unbebaute Naturflächen (`nat:'nur'`), anderer Lebensraum oder entfernen. Verfügbarkeit `umbOk` danach.

## 26. 0.96a
- **Stufen** (Abschnitt 10.3): `teurer` ab Stufe 3 ×1,1 (vorher ×1,25), wirkt in `07:priced`, `mappePrice`, `profiPrice`. Saison-Inflation und Team-Aufschlag ×1,25 je Spezialist unverändert.
- **Gebäude-Schlüssel** `04:bldK(k)` = Art + Futter (`affen#kf`), ohne Ausgabe `~g` und Prägung `^…` (stehen in `b.ed`/`b.pr`). Bauen (`07:build`) und Vorschau (`06:hypo`) nutzen `bldK` statt `baseK`: Futter von Hand-/Deckkarten wirkt nach dem Bauen.
- **Art-Vergleich** `04:sameArt(a,b)` = `baseK(a)===baseK(b)` (Futter, Ausgabe, Prägung egal; Jungtier `~j` ist eine eigene Art). Gilt für Ausbau-Erkennung (`06:previewAt`), Wiederholung (`dupOf`, `multiAdj`), Einmalig (`builtUnique`, `ownsUnique`), Auflage „Weniger ist mehr“, Zähler an Hand-/Angebotskarten, Meilenstein-Hinweis, Doppelt-Markierung (`twinMarks`), Freundschaft, Auswildern, `fsPair`, Zucht.
- **Ausbau mit Futter** `04:upFdKey(gebaut,hand)`: Futter des Gebäudes bleibt, Futter der Handkarte kommt dazu, solange `fdFits` (Plätze `fdMaxK`). Rückgängig setzt den alten Schlüssel zurück (`ok0` im Undo-Eintrag).
- **Zucht** `08:z2Breed` am Anfang von `07:endDay` (jeden Tag, jede Jahreszeit, unabhängig vom Saisonziel). Partner per `sameArt`, Jungtier `baseK(b.key)+'~j'`, eins pro Art und Zoo (`state.z2jt`), höchstens 3 im Lauf-Deck. Das Jungtier kommt in `run.deck` und `state.jtNext` (nicht in die Ablage); `06:startDay` legt es nach den Meilenstein-Karten zusätzlich auf die Hand.
  Einblendung: mitten in der Jahreszeit Banner (`07:bornBanner`), am Saisonende das Nachwuchs-Fenster (Jungtier am ersten Tag der nächsten Jahreszeit auf der Hand).
- **Ziel-Auflage Nachwuchs** (`06:wrGoal`): am letzten Wintertag zählt zusätzlich ein an diesem Tag geborenes Jungtier (`state.z2bornD===dayKeyNow()`).
- **Verstärker antippen**: `06:vstTargets(v)` (Nachbarn mit `verstHit`, Scheinwerfer nur `spotOf`, Winterquartier nur im Winter; Zuwachs = `evalB` mit/ohne Verstärker), `vstInfoHtml` im Info-Feld, auf dem Brett Hervorhebung, Linie, Zuwachs-Schild. Unabhängig von „Vorschau aus“.
- **Deck-Mischung** `07:deckMixData(keys)` → `{hab,mk,gb}`; `deckMixHtml` baut daraus; `specDeckMix` (`<details class="spdmix">`) in Stellenmarkt, Mappe/Profi-Mappe/Geschenk, Auswahl zwischen den Zoos; Weltkarte (`06:wrPickHtml`) zweite Leiste „Deine Tiere und Gebäude“.

## 27. 0.97a
- **Deck-Übersicht** `07:deckMixData` liefert zusätzlich `gr` = Anzahl der **Gehege** je Felderzahl 1–4 (`SHAPES[c.shape].cells.length`, Jungtiere mit Form `s1`), Chips „⬢1 n“ … mit Titel „1 Feld“/„n Felder“, leere weg.
  Gilt für `deckMixHtml` (Kartenwahl, Aufräumen, Deck-Fenster), `specDeckMix` und die Weltkarte (`06:wrPickHtml`, Leiste „Deine Tiere und Gebäude“, Gruppen durch „·“ getrennt).
- **Braunbären** (`01:bonus.braunbaeren`): +2 N je benachbartes **Gebirge**-Gehege (vorher Dschungel/`wald`).
- **Sammlerstück in der Kartenwahl** `11:zkPools`: Einzigartige Karte fällt erst aus dem Los, wenn `cnt(run.deck, baseK=k) ≥ (sammel in run.spec ? 2 : 1)` (Team aus dem Lauf, nicht `hasSpec`). Gilt auch für das Mitbringsel.
- **Seltenheit** `01:RARW`: gewöhnlich 10, selten **4** (vorher 5), legendär **1** (vorher 2); Forscher (`talent`) ×2,5 auf selten/legendär unverändert.
- **Kartenwahl** `11:zkDeal`: Das Selten-Los wird nach Gewicht gezogen (`zkOrder`/`zkW`: Seltenheit aus `RARW`, Bonus-Karten wie selten, `talent` aus `run.spec` ×2,5; ohne Doppel). Gewöhnlich-Los bleibt gleichverteilt, Platzregeln (1 selten, 2 zu 50 %, 3 gewöhnlich, Forscher-Profil 2 Plätze, Ausweichen, Veredelungen) unverändert.
  Gemessen in `jsd97a` (je 5.000, Teststand mit 19 gesperrten seltenen/legendären Karten): Zoo-Angebot mind. 1 legendär 4,2 %, mind. 1 selten 48 %; Kartenwahl Platz 1 legendär 5,4 %, mind. 1 legendär 8,1 %.

## 28. 0.98a
- **Stufen** (`daten/stufen.json`): Stufe 3 ohne `teurer`; es gibt keine Stufen-Preissteigerung mehr (`stW('teurer',1)` in `priced`/`mappePrice`/`profiPrice` liefert 1).
- **Seltenheit** `01:RARW`: gewöhnlich 10, selten **5**, legendär **2** (wie bis 0.96a), neu `promi` **3**. Die gewichtete Kartenwahl (`11:zkOrder`/`zkW`) bleibt.
- **Promis** (die 6 Verstärker, `cat:'verst'`): `rar:'sehr selten'` (Glanz `rg2`, Label „Legendär“, Shop-Preis 20), Gewicht `RARW.promi`=3 in `04:weightOf` und `11:zkW`; Forscher ×2,5 gilt mit. Im Kartenwahl-Los bleiben sie im Selten-Los. Futterplätze betrifft das nicht (Futter nur auf Gehege).
- **Besucher-Vielfalt** `04:besVielfalt`/`bvF`, Zahlen in `BVIEL` (`ab` 3, `f0` 1,1, `schritt` 0,05, `max` 1,3): verschiedene Gastro-Arten (`essen`) und verschiedene Attraktions-Arten (`attr`), Art über `spK`; nur die größere Gruppe zählt (Gleichstand: Gastro).
  Faktor auf Besucher (`ma`) in `scoreZoo` im `CTX.zl`-Block nach Reinheit/Vielfalt, zusätzlich zu diesen: ab 3 Arten ×1,1, je weitere +0,05, höchstens ×1,3. Zeile „🍔 Gastro-Vielfalt: n Arten“ bzw. „🎡 Attraktions-Vielfalt: n Arten“.
  Anzeige: Zoo-Faktoren, Zoo-Übersicht „Dein Stand“ (`ZTXT.bviel`), Regeln im Profil-Fenster, Glossar.
- **Eröffnungsangebot** `07:eroeffOn`/`eroeffF` (`EROEFF` 0,75): im Shop nach dem Frühling (`state.season===0`, Phase nicht `play`, nicht im Tutorial) alle Preise ×0,75 in `priced` (Karten, Spezialisten, Umbau, Futter, Extras) und in `mappePrice`/`profiPrice`; mindestens 1. Hinweis `eroeffHtml` im Shop und im Stellenmarkt.
- Festgestellt (nicht geändert): `priced` rechnet bei `isD4(run)` ×0,8 (aufgerundet). Seit 0.94a sind 4 Tage Standard, damit gilt dieser alte Testlauf-Rabatt in jedem 4-Tage-Lauf (nicht bei „🐢 5 Tage“). Mappe/Profi-Mappe haben ihn nicht.
- Nebenbei: Die Aufstellung „Wiederholung/Ausbau“ in `breakdown` zählt Wiederholungen jetzt auch nach Art (`sameArt`, wie die Wertung seit 0.96a).

## 29. 0.99a
- **Stella Starr** (`04:spotOf(n,idx,bs)`): stärkstes benachbartes Gehege nach **Ist-Wert** a+s aus `evalB` (ohne Stellas ×2,5: während der Suche `SPOTOFF`, dann wirkt keine Stella), Gleichstand kleinere `id`. Zwischenspeicher `VSC` je Brett-Array mit Signatur `vsSig` (Schlüssel, Stufe, Ausgabe, Prägung, Felder, Team, Profil, Ereignisse, Jahreszeit, Winter-Bedingung).
- **Nur ein Verstärker je Ziel** (`04:vsPick`/`vsCands`/`vsActive`): Kandidaten = benachbarte Verstärker mit `verstHit`, Winterquartier nur im Winter, Scheinwerfer nur auf sein `spotOf`. Bei mehreren wird `evalB` je Kandidat allein gerechnet (`VSFORCE`), es gilt der größte a+s. `evalB` nutzt die gewählte Menge statt aller Nachbar-Verstärker. Anzeige: `vstMarks` blasse Strahlen (`.off`), `vstInfoHtml` „wirkt schon: …“, Zähl-Animation nur für den wirkenden.
- **Winter „Lebensraum-Prüfung“** (`02:WINTER_WIRKUNG.fx.hab`): ×0,75, verschärft (ab Zoo 3) ×0,5 (vorher ×0,5 / 0).
- **Ruhig/Trubel:** Jedes Gastro-Gebäude und jede Attraktion hat genau eins (`karten.json` `tags`, `merkmale.json`); neu trubelig: Popcornstand, Souvenirshop, Getränkestand, Crêpes-Wagen, Pizzeria, Streichelzoo, Spielplatz, Karussell, Zoo-Bahn, Eisbahn; neu ruhig: Eiswagen, Zoo-Café, Beduinenzelt, Berghütte, Safari-Bistro, Aquarium, Seilbahn, Weltzoo-Pavillon. Kartentexte über `tagfx.ruhig/trubel`.
- **Zahlen** `04:MERK` = {show 0,5, belugas 0,6, le 0,65, ruhe 0,5, versteck 0,3, revier 0,25, max 2,25}; Faktor je Merkmal `1 + Schritt·n`, auf 0,05 gerundet, höchstens 2,25 (`showF`, `merkF`).
- **Show** (`showN`): Auslöser = trubelige Gastro/Attraktionen daneben (je 1) + Tribüne im Umkreis 2 (je 1) + Nova (Bühne) daneben 1 (und doppelte Schrittweite) + Safari-Bistro neben Savannen-Showtier 1; höchstens 4. Ohne Auslöser ×0,8 B.
- **🤫 Ruhe** (`ruheN`): scheue Gehege je ruhigem Gastro/Attraktion daneben ×(1+0,5·n). **🌿 Versteck** (`versteckN`): Beute je Naturschutz-Gebäude daneben ×(1+0,3·n). **🦷 Revier** (`revierN`): Raubtiere je Beute-Gehege in `nbrs2`, aber nicht direkt daneben, ×(1+0,25·n). Jeweils auf B und N.
- **Stress** (`strOf`): nur noch direkte Nachbarn (Beute durch Raubtier, Scheu durch Trubel). **Dschungelforscher:** Dschungel-Gehege (`wald`) bekommen keinen Stress. Brett-Markierungen (`08:strzMarks`) nur direkte Nachbarfelder; Revier-Ring `06:revierMarks` (gestrichelt, ohne Bewertung).
- **Freischaltungen** „volle Show“ (`fsShowFull`, Sieg-Zusammenfassung) zählen nur noch trubelige Nachbarn.
- **Lauf-Rückblick:** `06:rpSnap` in `logSeason` (jede Jahreszeit, auch gescheitert) → `run.replay[zoo][season]` mit Gelände (`g`: Felder, Terrain, Gold/×4/Krone, Drehung), Gebäuden (`b`: Schlüssel, Felder, Stufe, Ausgabe, Prägung, Endwert a/s, `breakdown`-Zeilen), Zoo-Faktoren (`x`), A/S, Auflage, Ziel-Auflage, Winter-Bedingung, Wunsch, Ereignisse, Team, Förderung, Punkte je Tag, Ziel, Kasse, Region. `09:endRun` legt ihn in `RPTMP` (nur im Speicher), `run.replay` wird gelöscht.
  „💾 Lauf speichern“ (`11:rpSave`) → `META.replays` (höchstens `RPMAX` 20, sonst Auswahl zum Löschen). Ansicht Bildschirm `replay` (`rpHtml`, Brett `rpBoard` als eigenes SVG, Reiter Zoo, Pfeile Jahreszeit, Gebäude antippen = gespeicherte Wertung, Zoo-Faktoren aufklappbar), Aufruf aus Highscores („💾 Rückblick“) und nach dem Speichern.

## 30. 0.9901a
- **Merkmale** `04:MERK` = {show 0,4, belugas 0,5, le 0,55, ruhe 0,4, versteck 0,4, revier 0,4, max 2,25}: Show, Ruhe, Versteck und Revier je Auslöser ×1,4 (auf 0,05 gerundet, höchstens ×2,25).
- **Promis je Merkmal** (alle `cat:'verst'`, `einmalig`, `rar:'sehr selten'`, Gewicht `RARW.promi` 3, `preis:1`, nur ein Verstärker je Ziel über `vsPick`):
  - 🧘 Luna Lotus (`ruhezone`): `ruheN` +1 und doppelter Schritt (×1,8 allein), Zeile „🤫 Ruhe mit 🧘 Luna Lotus“; „kein Trubel“ (Stress-Schutz) bleibt, das alte ×1,25 N entfällt.
  - 🏕️ Wanda Wildnis (`tarnzelt`): `versteckN` +1 und doppelter Schritt für Beute-Nachbarn.
  - 🥾 Rocco Revier (`faehrte`): `revierN` +1 und doppelter Schritt für Raubtier-Nachbarn.
  - 🩺 Rosa Rettung (`artengala`): ×1,5 N für bedrohte Nachbar-Gehege (`pct`).
  - Freischaltung (Fleiß, `daten/freischaltungen.json`): `v:tarnzelt` 100 `beuteGeh`, `v:faehrte` 60 `raubtier`, `v:artengala` 100 `bedrohtGeh` (neue Zähler in `09:flOf`-Startwerten und `flBuilt`). Namen vorläufig (nur in `texte_de.json`).
- **Auswilderung** (`06:wrAuswild`): nur noch am 1. Herbsttag ein Gehege.
- **Futter nur Lauf-Deck** (`08:feedPool`/`feedLists`): Futterwahl (`feed`) und Futterlieferung (`futter`) zeigen nur Karten, die als Mehrfachmenge in `run.deck` stehen; gebaute Gehege zählen zuerst (Schlüssel gleich oder `bldK` gleich), dann Deck/Ablage/Hand. Ohne Lauf und im Tutorial wie bisher. Füttern eines Gebäudes findet den Lauf-Deck-Eintrag auch bei Ausgaben (`~g` …).
- **Icons mit mehreren Emojis** (`02:icSplit`/`icB`): erstes Graphem groß, weitere als Abzeichen `.icx` (Hand, Angebot, Kartenlisten, Zoo-Buch, Brett über `icSvg`). ZWJ-Emojis (🐻‍❄️) bleiben ein Graphem.

## 31. 0.9902a
- **Einmal-Angebote je Merkmal** (`07:EINMAL`, `EINM_TAG`): `zeitung` (Merker `news`, Showtiere), `radio` (`radio`, scheu), `doku` (`doku`, Beute), `foto` (`foto`, Raubtiere), je 20 Taler, ×1,5 B und N für passende Gehege bis Zoo-Ende (`09`, Wertungs-Zusatz), nicht doppelt im selben Zoo. `genEinmal` liefert 3 Angebote (mit Ausbau `shop` 4). Chips in Tageszeile und Zoo-Übersicht.
- **Umbau-Vorschau** (`08:umbClick`/`umbApply`/`umbSim`/`umbPrevHtml`): Aufstieg, Abbau, Vergrößern (Feld), Felsen wählen das Ziel nur aus (`state.umbPend`); Lebensraum ändern, Naturfläche ändern und Mehr Natur wählen den Lebensraum nur aus (`state.umbPick.h`, Knöpfe mit ±Punkte pro Tag). `umbSim` rechnet auf einer Kopie (neue Gebäude-Objekte, eigene `TERR`-Map, nur in `try/finally` getauscht) mit `scoreZoo`; „✅ Einsetzen“ (`data-umbok`) führt aus, erst dann `umbDone`.
- **Tagesverlauf** (`06:logSeason`): `tg` = kumulierte Tagespunkte (`state.dayPts`) in % des Saisonziels; `runText` „Verlauf a % → b % → …“, Rückblick ebenso.
- **Kronenfeld** (`04:scoreZoo`): Kronenfelder nur aus dem sichtbaren Zoo (`state.zl`, nicht aus der `CTX`-Kopie), auf Stufen mit `keine_krone` nur gekaufte (`crown2`); `CROWNF`/`PURN` vor der Wertung frisch aus der Stufe. Abweichung zwischen Kopie und Zoo → `META.lastErr` („Kronenfeld-Abweichung …“, `kroneWarn`). Beschriftungen zeigen `CROWNF`.
- Besucherwunsch „volle Show“ (`wShowFull`) zählt nur trubelige Nachbarn.

## 32. 0.9903a
- **Tutorial = Weltreise** (`09:enterCamp('tut',…,'z2',DEFHABS,…,1)`, `run.tut`+`run.wr`, `run.days=4`, `run.wrN` = Anzahl `ziele` = 4; `01:isD4` zählt `run.days` jetzt auch im Tutorial).
  Zoo 1 und 2 haben feste Pläne `daten/tutorial.json` `zoos` (`10:tutPlan`: `felder` Feldliste oder `sechseck5`, `terr`, `gold`, `krone`, `auflage`, `winter`, `gelaende`);
  `06:wrRollOpts` liefert im Tutorial `10:tutWrOpts` (festes Ziel + `ausgegraut` mit `off:1`, nicht wählbar, Pin grau mit 🔒), Zoo 3/4 normal gelost. Ziele je Zoo `state.tT` (`10:tutZooStart`), geführte Zoos ohne Ereignisse.
- **Vereinfachte Regeln nur in Tutorial-Zoo 1** (`05:syncCtx`: `TUTNOW = run.tut && zoo 0`): Merkmale, Stress, Lebensraum-Regeln außer Savanne, Ensembles, Freundschaften/Glück (`09:luckOn`), Rote Liste, Früh-geschafft-Bonus, Drehen aus.
  Ab Zoo 2 normale Regeln: Profil-Knopf (`06:profOn`), Wetterbericht im Herbst, Besucherwunsch mit Einblendung, Zucht (`z2Breed`/`zuchtNow`/`z2Marks`), Erstmal-Hinweise außerhalb geführter Kapitel (`08:hintOk`).
  Weiter aus im ganzen Tutorial: Freischaltungen, Bestwerte, Highscores, Feedback, Fleiß-Zähler (`statOff`, `fsSl`, `flSl`, `fbAsk`, `endRun` → `guideEnd`).
- **Kapitel** (`10:TUTCH`, je Zoo): `z1fr` (Zoo 1 Frühling, Start), `z1frsh`, `z1so`, `z1sosh`, `z1he` (Herbst Tag 1, danach frei), `z2fr` (Zoo 2 Frühling, startet nach der Auflage-Einblendung), `z2sh` (Shop-Text), `z2he` (Herbst Tag 1 nach dem Wetterbericht).
  Geführt (`TUTGUIDED`, feste Hand, Kartenwahl `kartenwahl[zoo]` über `10:tutOffer`, Saison endet erst am letzten Tag): `z1fr`, `z1so`, `z1he`, `z2fr`. Texte mit `{x:show}` usw. = Faktor aus `MERK`/`SHOWBORED` (`10:tutX`).
  Neue Kennungen: `done` `zoofenster_zu`/`profil_zu` (mit `setup` `fenster_merken`), `{weg:Karte}`; `mark` `winterruhe`; `tag_ende` mit eigenem Text.
- **Ende:** Sieg-Fenster je Zoo aus `abschluss` (`10:tutWinHtml`): Zoo 1/2 Jasper + „Weiter zur Belohnung“, Zoo 4 Abschluss + `data-gend`. Alter Tutorial-Stand ohne `run.wr` → `10:tutOldFix` (beim Laden), Hinweis `erneuert` im Tutorial-Menü (`META.tutNeu`).
- **Merkmal-Bänder** (`06:bandsAnimal`/`bandsOf`/`bandPreview`/`bandList`/`bandMarks`, in `zlMarks` vor `ensMarks`):
  Paare wie in `evalB`: Show (Showtier + trubeliges Gastro/Attraktion daneben, Faktor `showF`), Ruhe (scheu + ruhig, `merkF(ruheN)`), Versteck (Beute + Naturschutz, `merkF(versteckN)`), Revier (Raubtier + Beute in genau 2 Feldern, `merkF(revierN)`, gestrichelt Mitte–Mitte),
  Stress (`strOf`: `pr1` Raubtier daneben, `sc1` Trubel daneben; Schild ×(1−`STRZ0`) N; Tierarzt, Ruhepol, Partyzoo, Dompteur, Friedensstifter … ohne Band). Promis (`verst`) nie.
  Sichtbar: Vorschau (gedachtes Brett mit der neuen/umziehenden Karte, alle Bänder), angetipptes Gebäude (`state.info`), Stress-Bänder immer. Aus mit `pvHide()` und in Tutorial-Zoo 1.
  Merkmal-Schilder (`07:labs`) entfallen für Partner, die schon ein Band haben.

## 33. 0.9904a
- **Tutorial:** `tutorial.json` `ziele[0][1]` = 30 000; `zoos[n].habs` = Lebensräume des Lauf-Decks ab Zoo n (Zoo 1 ohne Wald). `10:tutHabs(run)` am Anfang von `09:startZoo`: neue Lebensräume → `run.habs` und `gehege3(neu)` ins Lauf-Deck.
  Große Karte `10:tutCardFit`: am Handy unterer Rand = Oberkante `#coach`, zu hoch → `--tcs` (Skalierung).
- **Revier-Ring** (`06:revierMarks`): Raubtier gewählt (Vorschau/Umzug) oder angetippt → Ring um dieses; **Beutetier gewählt** (Hand oder Umzug, Gehege) → Ring um jedes gebaute Raubtier. Nur freie, bebaubare Felder in genau 2 Feldern Abstand, jedes Feld einmal (`.revz`, grün gestrichelt). Aus bei `pvHide()` und `TUTNOW&&!TUTTR`.
  Alte Stress-Schilder in `07:labs` (Raubtier/Beute, Scheu/Trubel) entfallen, solange `bandsOn()` (außer mit Jagdrevier/Partyzoo).
- **Kurzübersicht gebauter Gebäude** (`07:infoHtml`, `state.info`): `<!--paper-->` + `.pc-row.bmk` (Kärtchen `.pc-sm` mit `data-det`), Kopf `.bmh` = `bldName` (ohne Futter-Emoji) + Stufe + Merkmale + `fdBoxHtml` (Futter-Icons + ◯ je freiem Platz, `fdMaxK`);
  Zeile `.mkr` mit Wert, Nachbarn und allen Zoo-Faktoren des Gebäudes aus `mults` mit `icon`; `chipRow(…,noDet)` ohne „Details ▾“; Papier-Farben `.paper .mkc.*`. `setInfo` setzt `--mkc` auch für das angetippte Gebäude.

## 34. 0.9905a
- **Tutorial-Shop** (`07:tShopLk`): Schritte mit `btn` oder ungelesenen Häppchen (`_read`) ohne `leave` sperren alle Shop-Teile (`{tab:META.shopT,kind:'-'}`), bis Jasper fertig ist. `07:tutShopFix` (am Anfang von `08:shopHtml`): verlangt der Schritt `food`/`spec`, das nicht in `state.sack.opts`/`state.mappe.opts` liegt, ersetzt es `opts[0]`.
- **Startdeck** (`04:deckCards`): Während des Baus gilt `habsNow()` = die gewählten Lebensräume (`01:DKHABS`); vorher lief der Bau mit den Lebensräumen des alten Laufs/Grund, dadurch galten Arktis-/Gebirgstiere als gesperrt (`habOff`) und Ersatz-Platzhalter wurden doppelt (2× Polarfuchs).
  Ersatz `04:subPick`: ungenutzt+frei aus der Liste → ungenutzt+frei desselben Lebensraums (andere Größe, auch außerhalb `habsub`) → ungenutzt+frei aus einem anderen gewählten Lebensraum (gleiche Größe zuerst) → wie bisher. Kein Zufall.
- **Safari-Ranger** (`steppe`, `01:costParts`): Gastro (`essen`) +1 BP statt 1-Feld-Gehege +1 BP; Herde +0,15 bleibt.

## 35. 0.9906a
- **Kein Streik:** `strike`/`CTX.strike` gestrichen, Spezialisten (`per`, `mult`, `hasSpec`, Team-Anzeige, Auszählung) wirken immer. Im Minus bleiben Kaufsperre, Zinsen, Warnung `mwarn` und rote Kasse.
  `01:debtNote` (statt `strikeNote`): beim ersten Mal ins Minus Fenster `modal==='strike'` (Kaufsperre + Zinsen), später kurzer Hinweis „🪙 Kasse im Minus“.

## 36. 0.9907a
- **Ausbau-/Umzugs-Vorschau** (`07:upPrevHtml`/`mvPrevHtml`, Gerüst `bmkHead`/`bmkGain`): Papier wie die Kurzübersicht, Kopf mit „I → II“ bzw. „🚚 Umzug“, Zuwachs des Gebäudes und „Zoo …“, Chips ohne Details-Knopf.
- **Drehung fest je Zoo** (`05:computeView(force)`, `state.vrot`, `state.vrotL` = Querformat ja/nein): `newGame` legt fest (`force`), sonst gilt `state.vrot`, neu entschieden nur bei Wechsel Hoch/Quer (`viewLand()`) oder alten Ständen ohne `vrot`.
- **Frühling** (`07:endDay`): Frühling verfehlt → kein Aus: `state.fruehRest` = Ziel − erreicht (mind. 1), `state.fruehMiss`, Phase `seasonWon` mit eigenem Fenster, keine Frühlings-Belohnung (kein Früh-Bonus, `wishEval`/`fsCheck('won')` nicht). `05:seOf(1)` = Sommerziel + `fruehRest` (`rest` für die Anzeige „+X aus dem Frühling“). Log `fr`/`rest` (`06:logSeason`, `runText`). Sommer bis Winter wie bisher.
- **Profile** (`daten/profile.json` `spezial`, `geb`, `regel`; Faktoren `04:profFx` als eigene Schritte in `evalB`):
  Zirkusdirektor Showtier neben Attraktion ×1,2 B, scheu daneben ×0,8 N (Spezialisten ×1,25 weg); Sterneköchin Gastro mit ≥ 2 Tierarten daneben ×1,2 B, Gastro neben Gastro ×0,8 B, Futter +1 B/+1 N je Futter (Eintritt/Shop/Pflege weg);
  Biologin Naturschutz neben bedrohtem Tier ×1,2 N, Gastro +1 BP (`costParts`; Meilenstein-Rabatt und Kartenwahl −1 weg); Kapitänin Wasser-Gehege ohne Wasser-Nachbar ×0,8 N (Wüste −1 N weg);
  Dschungelforscher Freundschaft ×1,5 statt ×1,25 (`extra92`; `dsch` in `strOf` weg); Dschinn Wüsten-Gehege ×1,2 B, Naturschutz ×0,8 N (40 Taler, Pflege ×0,75, Eintritt ×0,9 weg).
- **Startdecks** (`04:deckCards1`, `bldSet`, `bldCands`, `gehN`): Gebäude-Profile `gehege3` + 2/2/2 aus `geb` + Spezial; Lebensraum-Profile 4 aus `inn` + 1 eigenes + 3 + 2 aus den anderen gewählten Lebensräumen (Wahl-Reihenfolge) + 2 Gastro, 2 Naturschutz, 1 Attraktion + Spezial; Auffüllen zuerst `rq` = Lebensraum (gewöhnlich), dann Grundgebäude, nur Freigeschaltetes.
  `04:friendSplit`: Freundschafts-Paar im Startdeck (außer Zebras + Giraffen) → später hinzugekommenes Tier ersetzt (gleicher Lebensraum/Größe → andere Größe → anderer Lebensraum). `FRIENDS` ohne Otter + Schwan (14).
- **Lage am Rand** (Test, Schalter beim Laufstart `META.lage` → `run.lage` (seit 0.9909a, nur wenn beim Laufstart eingeschaltet), `daten/lagen.json`, `04:LAGE`/`LAGE_WIRKUNG`/`lageFx`, `06:lageRoll`/`lageArea`/`lageOverlay`/`LAGE_GRAFIK`): je Zoo mit Chance `chance` eine Lage; Randabschnitt ≈ `anteil` der Randfelder (zusammenhängend, nach Winkel sortiert), betroffen Felder mit Abstand ≤ `abstand`; `state.lage={key,rand,area}`; Gebäude betroffen, wenn ein Feld im Bereich liegt.

## 37. 0.9908a
- **Platzier-Vorschau** (`07:prevHtml`): Papier (`<!--paper-->`, `.pc-row.bmk`), Kärtchen `.pc-sm` mit `data-det`, Kopf `.bmh` (Name, Merkmale, `fdBoxHtml`, `.bmw` = Lebensraum · Felder · BP), Zeile `.mkr2` (Karte/Zoo), darunter Chips ohne Details-Knopf (`chipRow(…,1)`), Nachbarn, `zlNote`, `lockTxt`; aufgeklappt `detChips`/`fxOwn`/`calcHtml` wie bisher. Tutorial-Leuchten `#info .mkr2` (vorher `#info .resbig`, das es dort nicht mehr gab).
- **Texte** (`03:tx(pfad,{platzhalter})`): `texte_de.json` Abschnitte `hinweise` (Erstmal-Hinweise `08:HINTS`), `glossar` (`sec`/`rows` in `11`), `tutmenue` (`10:tutMenuHtml`); Platzhalter `{name}`.


## 38. 0.9909a
- **Lage am Rand je Lauf:** Schalter `data-zslage` in `09:zlSetupHtml` neben „🐢 5 Tage“ schaltet `META.lage` (Voreinstellung). Beim Laufstart `run.lage = META.lage ? 1 : 0` (Tutorial 0); `06:lageRoll` fragt nur `run.lage` ab. Alte Läufe ohne `run.lage` bekommen es einmal in `08:loadMeta` aus `META.lage`. Kein Schalter mehr im ☰-Menü.
- Anzeige: Profil-Fenster (`profsub`) und Zoo-Übersicht (`zlage`, auch wenn in diesem Zoo keine Lage liegt) „🧪 Lage am Rand: an (Test)“; Lauftext `runText`, Highscore-Schild `sumTags` und Feedback `fbText` mit „🧪 Lage am Rand“.

## 39. 0.9910a
- **Tutorial-Spotlight** (`10:tutDimTargets`/`tutDimRender`, SVG `#tutDim` mit Maske, z-index 25, alle 300 ms und bei `render` neu): Ziele = `.tutglow`, `.tutgo`, `#board polygon.tgo`, `#tutCard .ocard`, dazu Jaspers Kasten; Handlungs-Schritte (`at`/`up`/`end`/`undo`/`redraw`/`mv`/`ev`/Vorschau-Pause am Ende) 25 % und zusätzlich gewählte Handkarte und Info-Feld, sonst (Erklär-Häppchen) 55 %, dann schluckt ein Klick-Abfänger (capture) Klicks auf die dunkle Fläche. `.tcard` ohne eigenen Hintergrund.
- **Aufgabe** im Jasper-Kasten (`#coach.task`, „👉 Ihre Aufgabe“ + `h`), Leiste nur nach „einklappen“ (`coachMin`). Standard-Hinweis `tutorial.json` `texte.bau_hinweis` mit `{F}` (Feld/Felder). Bei Bau-/Ausbau-Schritten `DET=false` + `detClose()` und Brett-Anpassung auf die `at`-Felder (`05:fitUnderInfo`, auch nach oben unter dem Info-Feld weg).
- Texte: `tutBN` färbt „(B)“/„(N)“ und Zahl + B/N (`.tba`/`.tbs`), `tutX` kennt `{w:karte.s}`/`{w:karte.s+2}`; Glow `~Text` sucht Schilder im Info-Feld (`#info .mkc`, `li`) per Titel/Text.
- Vorschau-Beschriftung `07:ownLbl` („Dieses Gehege/Gebäude“), „Ganzer Zoo“ in `prevHtml`, `bmkGain` (jetzt mit Beschriftung), Kurzübersicht, `calcHtml`; Lebensraum-Abzeichen `hbBadge` im Kopf; Naturflächen-Schild über `natIc` in `chipsOf`. `.info.paper` max. 40vh.

## 40. 0.9911a
- **Tutorial:** Beim letzten Häppchen eines Schritts mit `h` und ohne `btn` steht die Aufgabe unter dem Text (`10:tutTaskP`, `.ctask`, auch in `.ghint`; Vorschau-Pause: „Tippen Sie auf 🔨 Bauen.“). `{x:ende}` wird beim Anzeigen eingesetzt (`10:tutEnde`/`tutEndIc` in `tutChunks`): Symbol des Tag-Knopfs (`💤` spielen, `▶` Rückblick, `🏁` Rückblick am letzten Tag oder Ziel erreicht); `texte.tag_ende` wird im Rückblick zu `texte.tag_ende_rv`.
- Spotlight mit offenem Fenster (`#modalRoot .overlay`, z. B. Kartenwahl, Shop): Löcher nur für `.ghint` und `.tutglow`/`.tutgo` im Fenster, kein Loch für `#coach`; stark, wenn der Schritt einen Knopf hat oder noch Häppchen kommen.
- Erstmal-Hinweise: `08:hintOk` im ganzen Tutorial-Lauf falsch (eigener Slot, im ersten echten Zoo alle). Nach Zoo 1 im Tutorial Jasper-Kasten auf „Karten & Deck“ und „Team“ (`tutorial.json` `texte.zwischen_karten`/`zwischen_team`, `11:crewardHtml`).
- Zoo-Übersicht: `06:ZOOAUTO` = 1, wenn sie beim Zoo-Start von selbst aufgeht (`09`), 0 über den Zoo-Knopf (`07`); Knopf „Los geht's“ bzw. „Zurück zum Zoo“.
- Jasper-Kasten (`#coach`, `.ghint`) im Hinweis-Look: Papier, dunkle Schrift, goldener Rand, 🧑‍💼 links (`::before`); B/N dunkler (`#b85400`/`#0b7a70`).
- **Bewerbermappen:** `07:mappeN()` = 2, mit Ausbau „Personalbüro“ (`runAus('mappe')`) 3 – Shop-Mappe, Profi-Mappe (mind. 1 selten/legendär), Gratis-Mappe (`11:crewardStep('spec')`, Wiederherstellung `09`), Geschenk-Mappe, Tutorial-Mappe (erzwungener Bewerber + Rest). Regelbrecher ersetzt weiter den letzten Platz (`z2Rb`).
- **Lage im Verlauf:** `06:lageLog(r)` (Schlüssel, `null` = keine; `undefined` ohne Schalter) in `logSeason` (`lg`), `logZoo` (`lg`) und `rpSnap` (`lg` als Text); `runText` hängt an die Zoo-Zeile „· Lage 🛣️ Autobahn“ bzw. „· Lage –“, Rückblick-Zeile „Lage“, Feedback über den Lauftext.
- Hinweis-Texte angepasst: `wish` (nur Sommer), `show` (×1,4 je Trubel, zwei ×1,8, höchstens ×2,25), `jagd` (Revier ×1,4 je Beutetier statt ×1,25), `habr` (Regeln im Profil-Knopf), `mile` (Karte auf der Hand, Info-Feld beim Platzieren).

## 41. 0.9912a
- **Kampagne** (neues Modul `10k-kampagne.js`, Daten `daten/kampagne.json` → `KAMP_DATEN`; läuft vor Modul 11, weil `start()` am Ende von Modul 11 steht). Menüpunkt „🗺️ Kampagne“ (`data-go="kamp"`), Bildschirm `kamp` (`kampHtml`): Akte mit Zoos, ★ je Zoo, Summe x/36 (`sterne_max`), nächste Belohnung, Expedition unterwegs, „▶ Weiterspielen“.
- Speicher: `META.kamp` = `{slot, best:{zoo:[★,★,★]}, tips, tipsOff, erbe:{nasen,karten}, exp, expVon, gDone, rwN, prev}`; `META.slots.kamp` zeigt auf `META.kamp.slot` (in `kampLoad` am Ende von `loadMeta` neu verknüpft, `start()` setzt `META.active='kamp'` zurück). Sterne werden sofort beim Verdienen gespeichert (nur besser, nie schlechter).
- Ein Kampagnen-Zoo ist ein Lauf mit `run.tut` (keine Bestwerte, Highscores, Fleiß, Hinweise, Lage, Weltreise) und `run.kamp=<Zoo>`; `10:gRun()` ist dafür `null` (keine Tutorial-Führung). `run.zoo=0`, 4 Tage, Stufe 1, Deck = `startdeck` + `erbe` + Expeditions-Erbe, `maps:{0:karte}`; Gelände `kampPlan` = `genMap(karte)` mit `withSeed('kamp|zoo|seed')` und `GENHABS=habs` (gleich für alle), kein Gold, keine Krone, Winter `frei`, keine Auflage (Daten `auflage`). Start: `kampStart` → `enterCamp('kamp',false,…)` → `startZoo` → `kampZooStart` (Ziele `state.tT`, keine Ereignisse, `state.kamp`).
- Regeln: `05:syncCtx` – `TUTNOW` = Kampagnen-Zoo mit `regeln.einfach` oder Tutorial-Zoo 1 (Zoo 1 Flussufer: einfach). Die übrigen Abfragen „Tutorial und Zoo 0“ (Wünsche, Glück, Auflagen-Los, Gelände-Los) gelten für jeden Kampagnen-Zoo, weil `run.zoo` immer 0 ist. Kartenwahl unter `TUTNOW` nur aus den Lebensräumen des Zoos (`kampHabs`), Themen-Gewicht `thema_f` (×1,3) für Lebensräume in `thema` (`kampThemaF` in `weightOf`, Zoo 1: keins). Shop `shop:false` → `07:advance` geht nach der Kartenwahl direkt in die nächste Jahreszeit (`kampShopAus`).
- Sterne `STERN_WIRKUNG`: `geschafft` (Phase `win`), `treffpunkt` (höchste Zahl verschiedener Tierarten neben einem Gastro-Gebäude, `kampTreff`, Bestwert im Zoo), `schnellstart` (Jahreszeiten, die an Tag ≤ 3 geschafft wurden, ohne Frühlings-Verfehlung). Geprüft in `kampCheck` bei jedem Zeichnen (vor dem Fenster); neuer Stern → Stern-Szene. Sterne-Leiste `kampBadge` in `#evs` (`data-ev="kstern"` → Fenster mit den 3 Aufgaben).
- Belohnungen `belohnungen` (Schwellen 6/12/18/24/30/33): `kampRw('c:'|'p:'|'s:'…)`; Exoten (`kamp:"exot"`) sind sonst `gone` (Kartenwahl, Shop, Startdecks, Zoo-Buch) und werden über `kampSync` frei; Profile über `deckOpen`, Spezialist über `specLocked`. Bonus-Zoo und Leittier sind nur als Daten angelegt (`bald`).
- Szenen (`zoos.*.szenen`, `sterne_szenen`, Expedition) im Fenster als Jasper-Kasten mit Weiter/Zurück, Warteschlange `state.kamp.q`. Ende: Phase `win`/`lost` → Ende-Szene, nach Zoo 1 (geschafft) Expedition (Lebensraum wählen, `META.kamp.exp`, Rückkehr beim Start von `zurueck` mit zufälligem Exoten aus `exoten[hab]`, dann im Erbe), dann Bilanz mit „Zur Kampagne“ (`kampFin`) bzw. „Noch einmal versuchen“.
- Geführter erster Bau (`gefuehrt.karte` = Zebras, liegt auf der Starthand): Karte leuchtet → 2 Felder nahe der Mitte leuchten (`kampAt`, `kampMarks`) → 🔄/🔨 leuchten; danach ein Satz bis zum zweiten Bau. Nur einmal je Kampagne (`gDone`).
- 💡 Tipps `TIPP_WIRKUNG` (Reihenfolge der Daten): höchstens einer je Tag, je Kampagne einmal (`META.kamp.tips`), nicht während Szenen oder Führung; Schalter „💡 Jasper-Tipps“ im ☰-Menü. Anzeige im Jasper-Kasten (Spielen/Rückblick) bzw. im Fenster (Kartenwahl, Saison geschafft).
- Neue Karten am Ende von `karten.json` (nur Kampagne, `kamp`): Nasenbär-Jungtier (`hab:'frei'` = kein Lebensraum, nicht aufzählbar in `HAB`, steht nur auf freien Feldern, 2/2, einmalig) und 14 Exoten. Wirkungen: Seekuh +1 N je Naturschutz, Erdferkel ×1,3 N ohne Trubel daneben, Sekretär +1 B je Savannen-Gehege (≤ 3), Karakal Einzelgänger ×2,5 (`habRule`), Dornteufel ×2 N im Sommer, Saiga +1 B +1 N je anderes Wüsten-Gehege im Zoo (≤ 3), Tapir/Walross +2 N neben Wasser, Fossa ×1,3 B ohne Gastro daneben, Andenkondor Rand/Felsen doppelt (`habRule`), Goldstumpfnase +1 B je Trubel daneben; Schnabeltier, Okapi, Narwal ohne Sonderwirkung (doppelte Lebensräume offen).

## 42. 0.9913a
- **Regeln je Kampagnen-Zoo:** `kampagne.json` `regeln_standard` (Akt I: alles aus) + `zoos.*.regeln` → `kampRegeln(run)`, in `05:syncCtx` als `KREG`; `kampAus(k)` = Kampagnen-Zoo und Schalter `k` aus. `TUTNOW` nur noch bei `regeln.einfach` (Zoo 1). Neu `MERKAUS` (= `TUTNOW` ohne Merkmale oder Kampagnen-Schalter `merkmale` aus) ersetzt überall `TUTNOW&&!TUTTR` (Merkmale, Stress, Show, Bänder, Langeweile, Revier, Spezialisten rudel/fluester/patin). Schalter: `lebensraum` (`habRulesOn`), `rote_liste` (roter Punkt), `ensembles` (`ensOn`), `freundschaften` (Faktor in `extra92`), `frueh_bonus` (Taler und Geschenk bei früh geschafft), `ereignisse` (Zoo-Momente in `dayRoll`), `winter` (kein Wetterbericht). Die Abfragen „Tutorial und Zoo 0“ (`wishOn`, `luckOn`, Zucht `zuchtNow`/`z2Breed`/`z2Marks`) laufen über `tut0Aus(run,k)` (Kampagne: Schalter `wuensche`/`glueck`/`zucht`, Tutorial wie bisher). Profil-Knopf nie in der Kampagne. Gold/Krone über `regeln.gold`/`krone` (Gelände-Plan `kampGoldKrone`: Kronenfeld wie `crownPick`, `gelaende.gold` Goldfelder mit Abstand, fest über den Startwert).
- Akt I: Zoo 1 einfach; Zoo 2 Oase Lebensraum-Regeln, Gold (3) und Krone; Zoo 3 Regenwald zusätzlich Merkmale und Auflage `show3` (Höchstens 3 Showtiere). Alles andere aus.
- **Shop je Zoo:** `shop:false` (kein Shop) oder Liste offener Reiter (`["run"]` = Team). Gesperrte Reiter mit 🔒 und Hinweis `texte.shop_akt2`; auch im Saisonende-Shop mit Stellenmarkt werden nur Regale offener Reiter gezeigt (`kampShopOk`). Geführter erster Shop (`shop_gefuehrt`, einmal je Kampagne `gsDone`): Geld mindestens Mappenpreis, nur 📁 Bewerbermappe kaufbar (`kampShopLk` → Sperre wie im Tutorial), in der Mappe kein „Niemanden einstellen“, Weiter gesperrt; nach dem Einstellen frei (Jasper-Satz im Fenster).
- **Geführter Bau je Zoo:** `gefuehrt` true (Flussufer, Daten `gefuehrt`) oder Objekt (Oase: Wüstenigel, `allein` = keine gleichen Lebensräume daneben, bevorzugt passendes Naturfeld, `frei:false` = danach kein Satz). Einmal je Zoo (`gDoneZ`, Flussufer `gDone`).
- **Sterne:** `mosaik` (3 Wüsten-Gehege ohne Wüsten-Nachbarn **und** eine Savannen-Herde ≥ 4, gleichzeitig), `goldgraeber` (Kronenfeld + alle Goldfelder bebaut und ≥ 3 Spezialisten), `publikum` (3 Showtiere mit einem Trubel-Gebäude daneben), `charakter` (Persönlichkeit vor dem Winter fest **und** in Phase `win` kein Tier gelangweilt oder gestresst, `kampUnhappy`: Showtier ohne Auslöser oder `strOf.st`).
- **Tipps** neu: `herde`, `wueste_nb`, `goldkrone` (Vorschau oder Gebäude auf Gold/Krone), `reinheit`, `lr_geb` (Karte mit `rq` auf der Hand, nur mit Lebensraum-Regeln), `spez`, `showhand`, `baender`, `stress`, `nasen_pers` (Text `nasen.show`/`scheu`).
- **Szenen:** Häppchen dürfen Objekte `{wer,t}` sein (Sprecher aus `sprecher`, Prunk: 🎩-Name, Klasse `prunk` mit goldenem Rand). Auflage-Einblendung mit Jasper-Satz `auflage_jasper` (`kampAufJ`), erst nach den Szenen (`kampBusy`). Nach Zoo 3 (`akt2_hinweis`): „Akt II kommt bald“ auf dem Kampagnen-Bildschirm.
- **Nasenbär-Stufen** (Karten am Ende von `karten.json`): Zoo 1 `nasenbaer` (1 Feld, 2/2), Zoo 2 `nasenbaer2` (1 Feld, 3/3), Zoo 3 `nasenbaer3` (Wald, 2 Felder, 5/4, einmalig, selten). Das Erbe steht je Zoo in `zoos.*.erbe` (beim Wiederholen gilt die Stufe dieses Zoos). **Persönlichkeit** (`nasen:true`, `state.kamp.pers`): am Anfang von `07:endDay` (`kampDayEnd`) zählt jeder Trubel-Nachbar 1 Show-Punkt, jeder Ruhe-/Naturschutz-Nachbar 1 Scheu-Punkt; bei 3 Punkten (mehr gewinnt, Gleichstand Show) fest: Gebäude und alle Karten werden zu `nasenbaer3s` (Merkmal show, ×1,4 B und N mit Trubel daneben) bzw. `nasenbaer3q` (scheu, ×1,4 N mit Ruhe daneben). Punkte im Detail-Fenster (`kampPersHtml`).
- **Expedition:** Ziel je Zoo `expedition.zurueck` (Flussufer → Regenwald, Regenwald → `akt2`). Exot fest je Kampagne (`kampExpTier`: `withSeed('kexp|'+META.kamp.seed+'|'+Lebensraum)`). Erbe-Exoten `{k, ab}` liegen ab dem Rückkehr-Zoo in allen folgenden Startdecks (auch beim Wiederholen), alte Einträge gelten ab der Regenwaldstation. Nur eine Expedition unterwegs; nach Zoo 2 deshalb keine.
- **Doppelter Lebensraum** `hab2` (Okapi Savanne+Wald, Schnabeltier Wasser+Wald, Narwal Arktis+Wasser): `isHab` prüft beide → Gruppen (`grpN`/`grpList`, Fluss-Seiten), Lebensraum-Regeln der Nachbarn, Lebensraum-Gebäude und Karten-Wirkungen mit `isHab`; Reinheit (`zlPurity`) prüft zusätzlich die Gruppe des zweiten Lebensraums. Die eigene Lebensraum-Regel des Geheges, Naturfelder und Lebensraum-Freischaltung nutzen nur `hab`.
- **Leittier:** alle 9 Sterne in Akt I → `kampLeit()` in `kampRwList`, Karte `nasenbaer3` (`kamp:"leit"`, sonst `gone`) im echten Spiel frei (ohne Persönlichkeit).
- **Lebendige Gehege** (`07:liveOn`): Tier-Icons der Gehege in `<g class="liv lvN">` (Wackeln/Hüpfen/Umdrehen je Gebäude, Takt 7 s, Bewegung nur kurz), Deko je Lebensraum auf höchstens 2 Nebenfeldern (`livDeko`, fest aus Gebäude-Nummer und Art, nicht auf dem Feld mit dem Icon), Ebene `.dekol` zwischen Gebäuden und Schildern, `pointer-events:none`. Nur CSS (`transform`/`opacity`), Versatz `--ld` aus der Uhrzeit (`livD`). Aus mit `META.liveOff` (☰ „🐾 Lebendige Gehege“), `fxOn()` falsch (`reduced`, `META.fxOff`), `META.oldBoard`, bei offener Platzier-Vorschau, beim Auszählen und im Tutorial-Spotlight. Keine Wirkung auf die Wertung.

## 43. 0.9914a
- **Kategorien je Jahreszeit** (`kampagne.json` `zoos.*.kategorien` = `{fruehling,sommer,herbst,winter}` → Listen aus `gehege`/`essen`/`schutz`/…): `10k:kampKatOk(c)` gilt für die **laufende** Jahreszeit; `04:weightOf` (Kartenwahl, Shop) und `11:zkPools` lassen andere Kategorien weg. Ohne `kategorien` alles erlaubt. Zoo 1 Flussufer: Frühling/Sommer nur Gehege, Herbst + Gastro, Winter + Naturschutz.
- **Saisonziel `null`** (`zoos.*.ziele`, z. B. Flussufer `[null,null,null,X]`): `05:seOf0` liefert `target:0, frei:1`. Die Jahreszeit endet nach dem letzten Tag (`07:endDay` `reach`), kein Verfehlen, kein Früh-Bonus, kein `fruehRest`; Balken `.gbar.nogoal` zeigt nur die Punkte der Saison, Fenster „{Saison} vorbei“.
- **Lebensraum-Regeln in Zoo 1:** `regeln.lebensraum` schaltet `09:habRulesOn` auch bei einfachen Regeln an (`habRule`/`habViol` ohne Savannen-Sonderfall); Merkmale, Stress, Freundschaften bleiben aus.
- **Sterne erst am Ende:** Während des Zoos zeigt die Sterne-Leiste nur Aufgabe und Stand (`STERN_WIRKUNG.*.p`, z. B. „🌾 3/5“). `kampStarsEnd()` prüft einmal am Ende auf dem End-Brett, **nur wenn der Zoo geschafft ist**; danach Szene `sterne` (Satz nach Anzahl aus `sterne_szenen`, neue Sterne leuchten „neu!“, bei Wiederholung ohne neuen Stern `texte.sterne_keine`), dann `ende`. Verloren = keine Sterne. Treffpunkt prüft das End-Brett (Merkhilfe `tp` entfällt), Schnellstarter gestrichen, neu `herde` (größte Savannen-Herde ≥ `n` = 5).
- **Szenen zum Jahreszeitbeginn** `szenen.herbst`/`szenen.winter` (Queue `{a:'jz'}` am ersten Tag der Jahreszeit). Tipps `gastro`/`natur` beim ersten **gebauten** Gebäude der Kategorie (gelb/lila), neu `fluss` (erste Fluss-Kette mit Faktor > 1) und `fluss_klump` (Faktor < 1), `frueh` erst nach gewonnener Saison. Baupunkte-Häppchen `gefuehrt.bp` direkt nach dem geführten ersten Bau (einmal je Kampagne, `META.kamp.bpDone`), Leuchten `#bp` und `#btnEnd`.
- **Auszählung als Kettenreaktion** (`07:chainSteps`/`chainAnim` in `startScoring0`): Gebäude mit mindestens einem ×-Faktor zeigen Grundwert → Nachbar-Plus (mit Linien) → jeden Faktor als Schild über dem Gebäude, die Zahl am Gebäude und die Zähler oben wachsen mit; höchstens 6 Schritte (`CHMAX`), Rest zusammengefasst; ein Korrekturschritt sorgt dafür, dass die Summe genau dem Endwert entspricht. Zeit für die Ketten ≈ 5 s je Tag (`SCFAST` halb), Schrittdauer 45–340 ms. Nur mit starken Effekten (`fxStrong`), nicht bei Antippen (`quick`), `reduced`/`fxOff` wie bisher. Wertung unverändert.

## 44. 0.9915a

Auftrag [`docs/auftraege/0.9915a-kampagne-akt1-schliff-lage-darstellung.md`](auftraege/0.9915a-kampagne-akt1-schliff-lage-darstellung.md).

- **Kampagnen-Szenen** (`10k:kampModalHtml`/`kampJ`): Szenen ohne Fensterrahmen (`.modal.kszene`), Titel wandert in die Jasper-Zeile („Jasper · Titel“, Startszene ohne Titel), größerer Kasten (`.kgh`). Häppchen dürfen Objekte sein: `{t, karte}` zeigt die Karte groß über dem Kasten (`.kbild`), `{t, sterne:1}` zeigt dort die Sterne-Leiste. Flussufer-Startszene: Grundwert B/N, Naturfelder, Jahreszeiten, Nasenbär mit Bild, Sterne zuletzt.
- **Geführter erster Bau:** `kampFixAt(key)` → `06:hypo` sperrt alle anderen Felder („👉 Auf die leuchtenden Felder legen (mit ↻ drehen)“).
- **Ende Tag 1** (Zoo mit `gefuehrt`): Baupunkte-Häppchen nur in der Spielphase, nach der Auszählung einmal je Kampagne (`META.kamp.nxDone`) das Häppchen `gefuehrt.weiter` „Tippen Sie auf ▶ …“ mit Spotlight (`kampDimTargets` über `10:tutDimTargets`), ebenso das Tagesende-Häppchen (Zähler/Ziel). Saisons ohne Ziel (`seOf0.frei`) zeigen am Tagesende ▶ statt 🏁 (`07:seEnd`, `10:tutEndIc`).
- **Tipps sofort:** `kampRenderCheck()` ruft `kampCheck()` bei jedem Zeichnen, sobald sich Phase/Tag/Gebäude/Hand/Auswahl/Fenster ändern (vorher nur über das Fenster); keine Grenze „ein Tipp je Tag“ mehr, Tipps kommen nacheinander. Gestrichen: `nachbar`, `kartenwahl`. Neu: `ausbau` (Gehege-Karte auf der Hand, deren Art schon steht), `vielfalt` (Besucher-Vielfalt > 1), `praegung` (geprägte Karte in Kartenwahl oder Hand).
- **Zoo 1 Flussufer:** `regeln.kasse_hinweis:false` (kein „🪙 Kasse im Minus“, `01:debtNote`), `kampAus('winter')` → kein Fenster „Winter-Bedingung“; `karten_aus` (Gastro ohne Tier-Bezug: Popcorn, Café, Picknick, Biergarten, Pizzeria, Lotterie, Weihnachtsmarkt) in `kampKatOk`; `hand_jz` → `kampHandFill` am ersten Tag von Herbst (2 Gastro: Bratwurst, Eiswagen) und Winter (2 Naturschutz: Wasserloch, Wasserfall); fehlende Karten aus Stapel/Ablage, sonst neu ins Lauf-Deck (bleiben). Szenen `sommer_ende` (Tipps am Rande: Umziehen, Rückgängig, Neu ziehen), `herbst`, `winter` (Besucher × Natur).
- **Kettenreaktion** nur für die 3 besten Gehege des Tages (nach B + N, `CHTOP`), alle anderen zählen wie vor 0.9914a.
- **Zoo 2 Oase:** `kategorien` je Jahreszeit ohne `attr`; Merkmal „bedroht“ (Symbol, Text, Deck-Übersicht, Kartendetail) aus, wenn `kampAus('rote_liste')` oder `TUTNOW`; Shop: „Umbau & Futter“ als gesperrter Reiter (🔒) mit Jasper-Satz `texte.shop_akt2` unter den Angeboten; `preis_f` 0,6 (über `eroeffF` → alle Shop-Preise); `mappe_sicher:['sommer']`: reicht die Kasse im Shop nach dem Sommer nicht für eine Bewerbermappe, legt der Förderverein bis zum Mappenpreis dazu (`texte.zuschuss`). Mappen-Text nennt die tatsächliche Zahl der Bewerbungen.
- **Lage am Rand** (`daten/lagen.json`): `anteil` 0,25 (≈ ¼ der Randfelder), `abstand` 1 (Randreihe + 1 Feld), `farbe` je Lage. Bereich als Schraffur (SVG-`pattern` in der Lage-Farbe) mit Lage-Symbol in der Ecke jedes Felds (`.lagez`/`.lagei`, kein gestrichelter Rand). Die Lage selbst als Streifen eigener Sechsecke **außerhalb** des Geländes (`06:lageStrip`: Nachbarn der Rand-Felder des Abschnitts, die nicht zum Gelände gehören und weiter außen liegen), je Grafik gezeichnet (`LAGE_STREIF`: Asphalt mit Mittelstreifen und – nur mit `liveOn` – fahrendem 🚗, Wasser mit Wellen, Bäume, Gebäude-Symbole), Beschriftung einmal. `05:computeView` nimmt den Streifen in die Ansicht auf. Antippen eines betroffenen Felds oder des Streifens zeigt die Wirkung im Info-Feld (`state.infoProg='lage'`).
- **Ziele** (`daten/kampagne.json` `ziele`): 40 % des Bot-Medians nach allen Änderungen – Flussufer Winter 171 900, Oase 4 800 / 50 300 / 140 100 / 297 200, Regenwald 20 800 / 143 000 / 396 700 / 1 019 300 (seit 0.9917a mit Wasser: 19 800 / 233 000 / 1 364 400 / 3 154 500, siehe 46.6).

## 45. 0.9916a · Querformat neu (Entwurf E)

Nur Anzeige, keine Regeländerung.
- **Wann Querformat:** `07:viewNowK` – Einstellung „quer“ oder automatisch ab 600 px Breite und Seitenverhältnis ≥ 1:1 (vorher 860 px; Handys quer fielen ins Hochformat). Nur noch eine Querformat-Art (`body.land`); `land3` mit der Zoo-Übersicht als dritter Spalte (`#rail`) ist im Querformat nicht mehr in Gebrauch.
- **Aufbau:** `#app` als Raster `50px | 2fr | 1fr` mit `#lbar` (☰ `#btnHelp`, Profil `#btnProf`, Zoo-Infos `#btnZooI` → `modal='zoo'`, Aufgaben `#btnTasks` mit `#tasksNew` ❗, Ton `#btnMute` unten), Brett `.boardarea` mit Aufgaben-Spalte `#tasks` (enthält `#tlines`, `#evs`, `#progs`, `#mkBar`) und Lupe `#btnZoom.landz` oben rechts, Fußleiste `#foot` (Jahreszeit `.season`, `#gcol` mit `.goal` und `.counters` ohne `#cT`, `#team`, Geldbeutel `#money`), Baubereich `#bx` (`.infowrap`/`#info`, Aktionen `#bact` mit ↻ 🔨 ⇄ `#btnMv` 💥, `.handbar` mit ↶ `#btnUndo` hinter `#bp`, `#hand`, `#bend` mit Umbau-Plätzen `#umbWrap` und `#btnEnd`).
- **Umhängen statt Doppeln:** `07:landMove(on)` hängt die Elemente nach `LANDMV` um und merkt sich ihren Platz über einen Kommentar-Knoten; beim Zurückdrehen kehrt alles an den alten Platz zurück (ids bleiben eindeutig). `.actions.ov` ist im Querformat ausgeblendet.
- **Baubereich:** `landRender(rv)` (aus `render`) setzt `#bx.review`/`.mvb`, den ⇄-Knopf (wie 🚚, Kosten `moveCost`), die Umbau-Plätze (`umbTrayHtml`, immer sichtbar, solange `umbOn()`); `#bend` klebt unten im scrollenden Baubereich (Tag beenden immer sichtbar).
- **Vorschau:** `prevHtml` hat oben `zHeute(cur,h.r)` = „📊 Zoo heute A → B (±x)“ (Tagesertrag ohne/mit Bau, nur im Querformat sichtbar). Boni-Kärtchen bekommen über `chipKind(label)` eine Art: `k-hab` (Herde, Fluss, Lebensraum, Vielfalt …) gelb, `k-nat` (Naturfläche) grün, `k-spec` (Name eines Spezialisten) lila, `k-gold` (Krone, Gold) gold, sonst `k-nb` (Nachbar, Freundschaft …) orange; Abzüge bleiben rot.
- **Aufgaben:** `taskList()` liefert Zeilen für Auflage (`rule`) und den nächsten Meilenstein (`mile`), daneben stehen die bisherigen Abzeichen aus `#evs` (Zoo, Wunsch, Weltreise-Ziel, Kampagnen-Sterne, Ereignisse). Ohne 🎯 höchstens 2 Zeilen, Förderprogramme nur mit 🎯 (`state.tasksAll`). ❗: Signatur `tasksSig()` (Wunsch, Auflage, Ereignisse, Kampagnen-Zoo) gegen `state.taskSeen` (je Zoo im Spielstand); Antippen von 🎯, einer Zeile oder eines Abzeichens setzt sie auf gesehen.
- **Geldbeutel:** `purseFly(v)` nach dem Einkommen in der Auszählung: „+8 🪙“ fliegt in den Beutel bzw. „−3 🪙“ heraus, Beutel wackelt (`.money.wob`); bei `prefers-reduced-motion` nur die Zahl. Zähler `PURSEN` (für Tests).

## 46. 0.9917a · Geldsystem neu, Vorschau als Spielkarte (Desktop), Kampagne-Schliff

### 46.1 Geld (Werte in `daten/geld.json` → `GELD`, Modul 01)
- **Grundeinkommen:** `04:grundOf()` = `GELD.grund` (6) × Stufen-Hebel `stW('einkommen',1)` (Stufe 5: ×0,84 → 5), in der Kampagne `zoos.*.einkommen` (Flussufer 6, Oase 6, Regenwald 7). Winter-Bedingung Heizkosten: ×`GELD.heiz` (0,75 / 0,5). Eintritt nach Besuchern und Pflege nach Natur gibt es nicht mehr.
- **Tagesende** (`07` Auszählung): 1. Wertung (Streikende zählen nicht: `05:teamAct` lässt `onStrike(id)` weg, damit fehlen sie in `CTX.spec`/`hasSpec`) → 2. Einnahmen `04:dayIncome` (Grund + Gastro + Spendenbox/Lotterie + Spezialisten + Snacks + Ensemble) → 3. Löhne `04:payWages()`.
- **Kein Minus:** `canPay`/`buy` nur mit Geld in der Kasse; Zinsen, `debtNote`, Fenster „Kasse im Minus“, Kampagnen-Zuschuss (`mappe_sicher`, `preis_f`, `kasse_hinweis`) entfallen. Alte Spielstände mit Minus → 0 (`loadMeta`).
- **Gastro:** `04:gastroOf(bs)` = 1 je Gastro-Gebäude + `talOf` (Gastro-Karten mit `tal`) + Karawanen-Oase, zusammen höchstens `GELD.gastro_deckel` (3).
- **Naturschutz:** Bau kostet `GELD.natur_bau` (1 Taler) zusätzlich zu den Baupunkten (`06:talerBau`, nicht im Tutorial Zoo 1); ohne Taler `h.noTal` → 🔨 gesperrt, Warnung auf der Karte; Rückgängig gibt den Taler zurück. Keine Pflege.
- **Löhne:** `04:lohnOf(id)` = `GELD.lohn` (1), Stufe 3 `lohn_stufe3` (2), Feld `lohn` in `spezialisten.json` (Kassenwart 0). `lohnOn()`: nur Zoolatro-Läufe, nicht Tutorial Zoo 1, Kampagne über `regeln.loehne` (Flussufer aus). Bezahlt wird in Einstell-Reihenfolge; wer nicht bezahlt werden kann (zuletzt Eingestellte zuerst), kommt in `state.lohnOff` → streikt am nächsten Tag (✊ `.tm.strk`). `payBack(id)` (Knopf `[data-paybk]`) zahlt nach, sofort wirksam (auch für die Wertung desselben Tages). Neuer Zoo → `lohnOff` leer.
- **Sofort-Geld:** Besucherwunsch (Belohnung ×`wunsch_f`), Früh geschafft `frueh_je_tag` (4) je übrigem Tag, Tierwunsch 3–6.
- **Preise:** Mappe 25, Profi 45 fest; Inflation `GELD.inflation`; `priced(p)` ×`preis_f` (0,5); Umbau 12, Futtersack 10 (+5 je weiterem). Lotterie +1…+3, Bank je 5 Taler, Fossil +10, Herausforderung „Sparfuchs“ 40, Freischalt-Zähler etwa ÷4.
- **Anzeige:** `#tonight` „Heute Abend: +x · −y“ neben dem Geldbeutel (`tonightRender`), Lohn auf Bewerbungen (`lohnTxt`), Shop-Zeile „Ihr Team kostet täglich n 🪙“, Warnung `geldWarn(h)`, wenn ein Natur-Bau dazu führt, dass die Löhne nicht reichen.

### 46.2 Tierwünsche (`daten/tierwuensche.json`, Modul 08 am Ende)
- `twRoll()` am ersten Tag jeder Jahreszeit ab `GELD.tierwunsch.ab` (Sommer), Chance 50 %, höchstens einer je Jahreszeit; nur erfüllbare Wünsche (`twCands`). Arten: `hab` (Gehege eines Lebensraums daneben), `karte` (bestimmte Karte daneben), `partner` (Freundschaft daneben), `natur` (Naturschutz-Gebäude daneben – vereinfacht statt Naturfeld), `ruhe` (2 Abende ohne Trubel daneben). Erfüllt (`twCheck` beim Zeichnen, `twEvening` abends) → sofort 3–6 Taler. Sprechblase `.twb` über dem Gehege (`twMarks`), Zeile `tw:` in der Aufgaben-Liste. Kampagne: `regeln.tierwuensche` + `zoos.*.tierwuensche_ab` (Oase ab Herbst); Tutorial aus.

### 46.3 Aufgaben
- `07:taskList()` liefert Kennungen (`wish:`, `tw:`, `rule:`, `mile:`, `wr:`, `st:kamp:i`); `tasksSig` = Kennungen (+ „+“ wenn erfüllt), ❗ nur bei neuer Kennung oder neu erfüllter Aufgabe (`tasksNew`), Ereignisse/Wetter zählen nicht. Keine Aufgabe → 🎯 ausgegraut (`.off`, `disabled`).

### 46.4 Desktop-Ansicht `desk`
- `07:deskNow()` = ab 1000 px Breite **und** 620 px Höhe, zusätzlich zu `land` (Handy hoch/quer unverändert). CSS `body.land.desk`: Raster `54px | 440–480px | 1fr` = Leiste · Baubereich · Brett; `#foot` als Kopfzeile über dem Brett (Jahreszeit + Tag eigene Zeile, darunter Spezialisten, Geldbeutel, „Heute Abend“, Punkte).

### 46.5 Vorschau als Spielkarte (`07:cardDeskHtml`, nur `desk`)
- **Linke Hälfte:** Baupunkte · Name · Lebensraum-Plakette; Bild mit Merkmalen (oben links), Warnung (oben rechts, rot: kein Taler, Löhne reichen nicht, zu teuer, schon gebaut), Form als Silhouette in der jetzigen Drehung (`miniShape(k,rot)`, unten links), Futterplätze (unten rechts), Meilenstein-Abzeichen 🏅; eine Zeile Kartentext; Endwerte „👥 Besucher a → **b**“ / „🌿 Natur“ (Grundwert → hier, inkl. aller Boni/Abzüge = `breakdown`).
- **Familien** (`famRows`): Grundwert-Zeile, dann nur die wirkenden Familien in fester Reihenfolge 🌾 Lebensraum · ↔ Nachbarn · 🗺️ Gelände · 👥 Team · 🐾 Verhalten. Wert = Summe der Punkte, die die Teile dieser Familie im Rechenweg (`breakdown.parts`, Rechenreihenfolge) dazubringen; Faktor (Produkt der `fa`/`fs`) klein darunter; grauer Grund = stärkster Teil. Rundungsrest auf die Familie mit dem größten Betrag → Grundwert + Familien = Endwert. Nicht wirkende Familien grau: „wirkt hier nicht: …“.
- **Zuordnung** (`famOf(label)`, nach der Beschriftung, in dieser Prüfreihenfolge):

| Familie | Bonus-Arten (Beschriftung enthält …) |
|---|---|
| 🗺️ Gelände | Goldenes Feld ★, Kronenfeld, …-Naturfläche/Naturfeld, Lage am Rand, Sommerhitze, Winterkälte, Inventur und andere Winter-/Frost-Wirkungen |
| 👥 Team | Name eines Spezialisten (z. B. Wüsten-Pflegerin, Kapitänin, Gipfelstürmer), Futter (Möhrchen, Beeren, Kraftfutter, Mehlwürmer, Großpackung, Lieblingstier, Honig), Pfleger/Kenner/Artenschützer, Förderprogramme und Werbung |
| 🐾 Verhalten | Showtier, gelangweilt, Ruhe, Versteck, Revier, Gestresst/Stress, Wiederholung („zählt ×… des eigenen Werts“), Ausbau, Prägung Star, Persönlichkeit/Leittier |
| 🌾 Lebensraum | Herde, Fluss, Einzelgänger, Gebirge-Regeln (ganz innen, Rand/Felsen), Nordlage, Schutzgebiet, Reinheit, Schwarm, Gruppe/Rudel |
| ↔ Nachbarn | alles andere: Kartenbonus, …-Nachbarn, Freundschaft, Kombo, Nervenkitzel, Ensembles, Publikumsmagnet, Promis/Verstärker |

- **Rechte Hälfte** (`pcZoo`): Kopf „Was die Zebras bewirken“ (Tier-Mehrzahl aus der Kennung, sonst „Was dieses Gehege/Gebäude bewirkt“), ein Satz aus Bausteinen (`texte_de.json` `karte.satz_*`, je nachdem, ob das Gebäude selbst, die Nachbarn oder Zoo-Faktoren am meisten bringen oder es unterm Strich kostet). Zwei Kästen „👥 Besucher im Zoo“ / „🌿 Natur im Zoo“ = `scoreZoo` mit − ohne, getrennt nach B und N, Balken aus drei Teilen: dieses Gebäude (sein Wert vor Zoo-Faktoren) · andere Gebäude (Summe ihrer Änderungen) · Zoo-Faktoren (Rest; rot schraffiert = Verlust). „Was sich verändert“: Zoo-Faktoren neu/geändert/weg und die drei am stärksten betroffenen Gebäude, je mit B/N-Abzeichen. Betroffene Gebäude leuchten auf dem Brett (wie bisher `hl` + ±-Schilder). Nur für das Feld, auf dem die Karte liegt.
- **Rückseite** (`pcBack`, Antippen `[data-pcflip]`, `PCBACK`; neue Karte/neues Feld → wieder vorne): Grundwert, jeder Teil mit Familien-Symbol, Punkten und Faktor, Ergebnis.
- Ohne Feld zeigt die Karte nur die linke Hälfte mit Grundwerten. **Hover = Klick:** Fahren über eine Handkarte zeigt dasselbe wie das Antippen (Papier-Kasten bzw. am Desktop die Karte).

### 46.6 Kampagne
- **Spezialisten** `zoos.*.spezialisten[jahreszeit]` = `{typ, pool}` oder `{typ, habs}` (frei: alle, die zu den Lebensräumen passen). Jahreszeit = für die eingestellt wird (`kampSpecJz`: im Shop die nächste). `kampSpecPool` ersetzt in `rollSpecs` den Pool (Freischaltung ignoriert, `gone`/`rb` nicht), zu klein → passende Lebensraum-Spezialisten bis Stufe 2. Typ-Erklärung als Tipp `spt_typ` (`spez_typen`), Tipp `lohn` beim ersten Lohn, `tierwunsch` beim ersten Tierwunsch.
- **Scheitern:** `szenen.verloren_glueck` (2 Varianten je Zoo), eine zufällig vor dem letzten Häppchen (`K0.vg`).
- **Regenwald:** `habs ["wald","wasser"]`, Startdeck + Seekuh, Schildkröten, Krokodile; Wasser-Regeln (Fluss) wirken über den Lebensraum des Gehege (`c.hab`), nicht über den ersten Zoo-Lebensraum. Ziele neu nach Bot-Messung (40 % des Medians, 6 Läufe): 19 800 / 233 000 / 1 364 400 / 3 154 500.
- **Menü:** ☰ in der Kampagne oben `#mHomeK` / `#mKampU` (Stand bleibt in `META.slots.kamp`), Übersicht und Sterne-Szene „◂ Hauptmenü“ (`data-khome`).
- **Sprechblase:** `.modal.kszene .kgh` 18 px (Desktop 19 px), bis 640/700/780 px breit, kein Schiebebalken, Jasper 84 px unten links außerhalb der Blase mit Spitze. Bei Höhe ≤ 520 px steht das Karten-Bild (`.kbild`) klein oben rechts über der Blase; die Szene mit `licht` (`.overlay.klicht`, z-index 40) liegt über dem hervorgehobenen Bereich, damit „Weiter“ antippbar bleibt.
- **Zoo-1-Einstieg:** `zoos.*.start_brett` (Flussufer 1): ab diesem Häppchen `.overlay.khell` (Brett sichtbar, leicht abgedunkelt). Häppchen-Feld `licht` (`hand`/`natur`/`jahreszeit`/`brett`/`sterne`, `KLICHT`): `.overlay.klicht` + `.klgo` am Ziel (großer Schatten = Spotlight), `natur` lässt die Naturfelder leuchten (`body.klnat`). Häppchen mit Karte: nach „Weiter“ fliegt die Karte auf die Hand (`kampFly`). Erster Bau `gefuehrt.karte = nasenbaer` (leuchtendes Feld passend zur Form, `kampAt`).

## 47. 0.9918a · Jasper-Lage, Besucher/Natur in Farbe, 🎯 im Hochformat, Hilfen-Frage, Tipps, Banner-Reihe

- **Jasper-Lage** (`10k-kampagne.js`): Nach `kampLicht(on)` misst `kampPlatz(ov,bx,Z,licht)` die hellen Ziele (`kampZiele`: bei `natur` jedes Naturfeld `#board .terr` außer Felsen, sonst das Element aus `KLICHT`) und probiert Lagen der Sprechblase durch: Hochformat `kp-bot`/`kp-top`, Querformat `kp-rgt`/`kp-lft` (Klassen am `.overlay.klicht`, Ausrichtung per Flex); `hand` → immer oben, `jahreszeit` → immer unten. Gewählt wird die Lage mit der kleinsten überdeckten Fläche; überdeckt auch die kleinste noch etwas, wird `kp-s` dazugenommen (schmalere Blase, Jasper 46 px, Text 15 px, kein Schiebebalken). Ergebnis in `data-kp`.
- **Tipps zum Brett:** `kampCoachPlatz(c,id)` für `#coach` mit Zielen aus `kampTipZiele` (herde = Savannen-Gehege, fluss/fluss_klump = Wasser-Gehege, reinheit = Gehege des Reinheits-Lebensraums, goldkrone = Gebäude auf Gold/Krone + Vorschau): unten (Standard) / `kc-top`, im Querformat `kc-lft`/`kc-rgt` (44 % breit). Tutorial-`#coach` unverändert.
- **bnFarbe(html)** (Modul 03): färbt nur Text außerhalb von Tags; überspringt Inhalte von Elementen mit Klasse `bnA`/`bnN`/`tba`/`tbs`/`ba`/`bn`/`kbild`. Wörter „Besucher“/„Natur“ als ganzes Wort oder vor „-“ (nicht Besuchern, Naturschutz, natürlich, Naturfläche); Kürzel B/N direkt nach einer Zahl („+3 N“, „×1,2 B“, „5 B“), nach „×“ („(×B)“) und „B × N“. Platzhalter `{B}`/`{N}` (Wort), `{b}`/`{n}` (Kürzel). Ausgabe `<b class="bnA|bnN">`, Farben hell auf dunklem Grund (#ffb066/#5fe0d2), kräftig auf Papier/Banner (#b35c00/#0f7f74).
  Angewendet in: `kampJ` (Szenen, Shop-Häppchen), `kampCoach`-Text (Tipps, Führung), `tutBN` (Tutorial-Jasper und Aufgabe), `hintCheck` (Erstmal-Hinweise, Text), `mbanner` (alle Brett-Banner), `popNext` (Meldungen „Neu im Zoo“), Glossar-Reiter Regeln (`glossZl`). Nicht angewendet: Kartentexte, Vorschau-Spielkarte und Detail-Fenster (dort sind die Zahlen schon farbig), Shop/Menüs, Zoo-Übersicht.
- **🎯 im Hochformat** (Modul 07, `portTasks`): `#btnTasksP` neben `.season` (nur `state.mode==='camp'`, nicht `land`), Klapp-Fenster `#taskPop` mit `taskList()` (`#tlinesP`, gleicher Klick-Handler `tlClick` wie `#tlines`) und darunter Kopien von `#evs`/`#progs` (`#tpMore`; Klicks werden an die Originale weitergegeben). Die Originale bleiben an ihrem Platz, im Hochformat (`body.tpon`) ist davon nur das Zoo-Abzeichen `.zoob` sichtbar (das Tutorial lässt es leuchten). Grau ohne Aufgaben/Ereignisse/Programme, ❗ nach `tasksNew()`. `state.tpOpen`; `pointerdown` außerhalb schließt. `KLICHT.sterne` sucht zusätzlich `#btnTasksP`.
- **Hilfen-Frage:** `META.kamp.played[id]` (beim Start gesetzt, Altstände aus `best`), Merker `KM.tips[id]`, `bpDone`, `nxDone`, `gsDone` speichern den Zoo, in dem sie zuerst kamen (`kampMig18`: alte Werte `1` → `flussufer`, `gsDone` → `oase`). `kampStart(id,hilfe)`: ohne Antwort und `kampAsk(id)` (gespielt und Tipps nicht aus) → Fenster `kampHilfeHtml` (`screenArg.kHilfe`, Knöpfe `data-khilfe`). `run.hilfen`/`state.kamp.hilfen`; `kampSeen(v)` ist falsch, wenn Hilfen an und `v` der laufende Zoo ist. Geführter erster Bau läuft mit Hilfen wieder. `K0.tSh` verhindert, dass ein Tipp im selben Zoo zweimal kommt.
- **Tipps:** `vielfalt` → `besucher_vielfalt`, neu `natur_vielfalt` (`vielfalt(state.buildings).f>1`), Text `reinheit` erklärt das Gegenstück.
- **Banner-Reihe** (Modul 07): `mbanner(html,cls)` → `MBQ`, je 2,8 s ein Banner, `mbBusy()`; Meilenstein, Vielfalt/Reinheit, Wunsch erfüllt und `banner92` laufen darüber. Vielfalt und Reinheit im selben Bau = ein Banner (`mb2`). `kampTipCheck` wartet, solange `mbBusy()`; nach dem letzten Banner wird neu gezeichnet.

## 48. 0.9919a · Spielertexte in den Daten
- Keine Regeländerung. Alle Spielertexte der Module 07 (Anzeige), 08 (Shop/Menüs), 09 (Speichern/Lauf) und 11 (Bildschirme) stehen in `daten/texte_de.json`, Abschnitte `anzeige`, `shop`, `lauf`, `bildschirm` (1 402 Texte). Abruf `tx('abschnitt.schluessel',{platzhalter:wert})` (Modul 03); Platzhalter `{name}` werden ersetzt, fehlende Werte bleiben als `{name}` stehen.
- Ein Text ist ein zusammenhängender Lauf zwischen Block-Tags (Inline-Auszeichnung `<b>`, `<i>`, `<small>`, `<br>` … bleibt im Text), dazu Attribut-Texte (`title`, `aria-label`, `placeholder`, `alt`). Zahlen/Namen mitten im Satz sind Platzhalter.
- Prüfung: `tests/jsddaten.js` (jeder `tx`-Schlüssel im Code vorhanden, keine verwaisten Schlüssel in den vier Abschnitten), `tests/textvergleich.sh` (sichtbarer Text gleich).

