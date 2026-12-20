# Plan: Tutorial als Mini-Kampagne (6 Zoos)

Stand 20.12. (Chat mit Tobi). **Noch kein Bauauftrag.** Grundlage: Tutorial seit 0.9903a (4 Zoos, Weltreise, `daten/tutorial.json`), Feedback Viv 17.12.

## Entscheidungen (Tobi 20.12.)

- **6 Zoos, alle komplett** (4 Jahreszeiten × 4 Tage). Man soll sich mit jeder Mechanik richtig beschäftigen können.
- **Je Zoo 1–2 neue Mechaniken.** Jasper führt sie am Anfang ein, danach spielt man den Rest des Zoos frei damit.
- **Story und Mission je Zoo.** Es soll sich wie eine kleine Kampagne anfühlen.
- **Zwischenspeichern** (heute wird der Tutorial-Stand nicht gespeichert) und **freie Kapitelwahl** (jeden Zoo einzeln starten oder wiederholen).
- **Freischaltungen:** Eine geschaffte Mission schaltet etwas im echten Spiel frei.

## Vorschlag Ablauf (zum Abstimmen)

| Zoo | Neu | Mission (Vorschlag) | Freischaltung (Vorschlag) |
|---|---|---|---|
| 1 | Bauen, B × N, BP, Lebensräume, Kartenwahl, Shop, Spezialisten | Den Zoo eröffnen (Saisonziele) | – (Grundlagen) |
| 2 | Merkmale Show/Ruhig/Trubel, Auflage | z. B. 3 Showtiere mit 🎉 Publikum | z. B. Profil oder Spezialist mit Show-Bezug |
| 3 | Raubtier/Beute, Revier, Scheu, Stress, Winter-Bedingung | Den harten Winter überstehen | z. B. Winter-Spezialist |
| 4 | Futter, Ausbau, Umbau | Ein Gehege auf Ausbaustufe 3 | z. B. Futter-/Ausbau-Spezialist |
| 5 | Bedrohte Tiere, Zucht, Freundschaften | Nachwuchs einer bedrohten Art | z. B. `c:zucht`-Bereich |
| 6 | Ensembles, Promis, Förderung/Werbung, Weltreise-Ziel-Auflagen | Großes Finale (z. B. Ensemble + Ziel-Auflage) | z. B. ein Profil |

Die Freischaltungen sind nur Beispiele. Tobi wählt aus `daten/freischaltungen.json` (`kunststueck`/`fleiss`) oder etwas Eigenes. Wichtig ist, dass alles, was das Tutorial freischaltet, auch ohne Tutorial weiter freischaltbar bleibt (gleiche Kennung, zweiter Weg).

## Story (Idee, Tobi entscheidet)

- Roter Faden: Jasper baut einen Zooverbund auf und muss nach sechs Zoos bei einer Prüfung bestehen (oder: rettet Tiere rund um die Welt).
- Je Zoo kurze Texte zum Start (Lage, Auftrag, Mission) und zum Ende (Ergebnis, Überleitung). Keine langen Lesestrecken.
- Jasper siezt den Spieler wie bisher.

## Führung

- **Zoo 1 und 2:** geführt wie heute (Schritte, Häppchen, feste Hand). Vivs Punkte aus Abschnitt 6 gelten weiter.
- **Ab Zoo 3:** kurze Einführung der neuen Mechanik an einem Beispiel (1–2 geführte Bau-Schritte), dann frei. Die Mission steht dauerhaft sichtbar (z. B. wie die Ziel-Auflage `wrBadge`).
- Weiter keine Erstmal-Hinweise im ganzen Tutorial (Tobi 17.12.).
- Mechaniken, die noch nicht dran waren, bleiben aus (wie heute `TUTNOW` in Zoo 1). Dafür muss jeder Zoo einen Stand „welche Regeln an“ haben, statt nur Zoo 1 vereinfacht.

## Technik (grob, für den Bauauftrag)

- `tutorial.json` `zoos` von 2 festen Plänen auf 6 erweitern (Gelände, Lebensräume, Auflage, Winter, Mission, Regeln an/aus, Story-Texte); `ziele` je Zoo neu.
- Regel-Schalter je Zoo statt `TUTNOW` (z. B. `regeln: ["merkmale","stress","futter",…]`), abgefragt an den Stellen, die heute `TUTNOW` prüfen.
- Missionen als eigene Prüfung (ähnlich `wrGoal`), Erfolg → Freischaltung über die bestehende Freischalt-Logik (`FSG`), auch wenn das Tutorial sonst nichts freischaltet.
- Speichern: Tutorial-Stand im eigenen Slot `META.slots.tut` speichern und laden (heute bewusst nicht gespeichert; `tutOldFix` beachten).
- Kapitelwahl: Menü „🎓 Tutorial“ mit 6 Zoos (geschafft ✓, Mission ✓, gesperrt bis vorheriger Zoo geschafft); Start eines Zoos mit festem Startdeck/Team je Zoo, damit man nicht vom Vorlauf abhängt.
- Ziele neu messen (Bot liegt heute in freien Jahreszeiten weit darüber, siehe Abschnitt 6 „Nach 0.9903a beobachten“).
- Länge: 6 × 16 Tage ≈ 2–3 Stunden, deshalb Speichern Pflicht.

## Offen

- Reihenfolge der Mechaniken (Tabelle oben) und Missionen.
- Konkrete Freischaltung je Mission.
- Story-Rahmen und Regionen/Kontinente der 6 Zoos (passend zur Weltreise).
- Startdeck/Team bei freier Kapitelwahl: fest je Zoo oder aus dem eigenen Tutorial-Lauf?


---

## Neu 20.12. (Chat): Richtige Kampagne mit 12 Zoos

**Entscheidungen Tobi 20.12.:**
- Kampagne als eigener Modus mit **12 Zoos in 4 Akten**, nicht nur Tutorial. Das **heutige Tutorial bleibt vorerst** wie es ist (der Plan oben mit 6 Zoos ist damit überholt bzw. wird Akt I/II).
- Gewollt: **Jahreszeiten-Aufträge** (wie Kartograph, 4 offene Aufträge, je Jahreszeit zählen zwei, von Anfang an bekannt), **Sterne** (Pflichtziel + 2 Zusatzaufträge, Sterne schalten im echten Spiel frei), **mehrere Jahre** in einem Zoo (Gelände wächst je Jahr), **Erbe** (nach jedem Zoo eine Sache mitnehmen) mit kleinen Story-Entscheidungen, **Konkurrent** (Freizeitpark-Konzern), **Krisen** (negative Ereignisse, eine Jahreszeit vorher angekündigt).
- **Decks wechseln je Zoo** (mal Wasserzoo, mal Dschungel-Zoo …), nicht ein Deck durch die ganze Kampagne.

**Akte (Vorschlag):** I Zoo 1–3 Lernen · II Zoo 4–6 Unterwegs (erste Kampagnen-Regeln) · III Zoo 7–9 der große Zoo über mehrere Jahre · IV Zoo 10–12 Finale gegen den Konkurrenten.

**Lebensräume (Vorschlag):** Spiel kennt Wasser, Savanne, Wald, Wüste (Start) und Gebirge, Arktis (Freischaltung); Dschungel/Küste/Oase/Steppe als Profile.
| Zoo | Lebensräume | Idee |
|---|---|---|
| 1 | Savanne + Wasser | Lernzoo (Pantanal-artig) |
| 2 | Wüste + Savanne | Oase, Lebensraum-Regeln |
| 3 | Wald (Dschungel-Deck) | Merkmale, viele scheue Tiere |
| 4 | Gebirge neu (+ Wald) | Felsen, Raubtiere, Winter |
| 5 | Wasser (Küsten-Deck) | Futter/Ausbau, Inselzoo |
| 6 | Arktis neu | harter Winter, Zucht bedrohter Arten |
| 7–9 | großer Zoo, je Jahr ein Lebensraum dazu | Gelände wächst, Erbe zählt |
| 10–12 | Mischungen, Finale alle 6 | Konkurrent, Ensembles/Promis |

**Weitere Ideen (zur Auswahl):** Zoo-Typen mit Sonderregeln (Auffangstation, Safaripark, Nachtzoo, Stadtzoo, Aquarium) · Rätsel-Zoos (feste Hand, festes Gelände, genaues Ziel) · Konkurrent als Punktekurve je Jahreszeit · Tier-Gast (Rettungstier kommt angekündigt) · Leittier, das die Kampagne begleitet · Verzweigung auf der Weltkarte innerhalb eines Akts · Bonus-Zoos über Sterne · Schulklassen-/Besuchertage.

**Bau in Etappen (Vorschlag):** zuerst Grundgerüst (Kampagnen-Menü, Speichern, Kapitelwahl, Sterne, feste Pläne je Zoo, Akt I), dann Aufträge + Krisen (Akt II), dann mehrere Jahre + Erbe (Akt III), dann Konkurrent/Finale (Akt IV).


### Entscheidungen Tobi 20.12. (Klick-Fragen)
- Zusätzlich in den Plan: **Zoo-Typen mit Sonderregeln**, **Konkurrent als Punktekurve**, **Leittier**, **Bonus-Zoos über Sterne**. Nicht übernommen: Rätsel-Zoos, Rettungstier, Wege auf der Weltkarte, Besuchertage.
- **Lebensraum-Reihenfolge wie vorgeschlagen** (Gebirge Zoo 4, Arktis Zoo 6, großer Zoo je Jahr einer mehr).
- Nächster Schritt: **Akt I Zoo für Zoo** (Story, Auftrag, Sterne).

### Entwurf Akt I (zum Abstimmen)
Rahmen: Der Spieler übernimmt mit Jasper den kleinen Verbund „Wildwelt“. Am Ende von Akt I taucht der Konkurrent (Freizeitpark-Konzern) auf.

| Zoo | Ort / Deck | Neu | Story | ★ Pflicht | ★★ | ★★★ |
|---|---|---|---|---|---|---|
| 1 | Flussufer, Savanne + Wasser | Bauen, BP, B × N, Nachbarn, Ziel, Kartenwahl; Leittier wählen | Verwaister Zoo wird neu eröffnet | Winter geschafft | Ein Gehege mit 3 Gehege-Nachbarn | Winter mit 150 % des Ziels |
| 2 | Oase, Wüste + Savanne | Lebensräume (Reinheit, Herde), Gold/Krone, Shop + Spezialisten | Partnerzoo in der Wüste braucht Hilfe | Winter geschafft | 4 Wüsten-Gehege zusammen | Kronenfeld und beide Goldfelder genutzt |
| 3 | Regenwaldstation, Wald/Dschungel-Deck | Merkmale (Show/Ruhig/Trubel, scheu), Auflage, Umziehen/Abreißen | Forschungsstation; am Ende kauft der Konzern das Nachbargelände | Winter geschafft | 3 Showtiere mit Trubel | Kein gelangweiltes Showtier am Saisonende |

Leittier (Vorschlag): In Zoo 1 eins von drei Jungtieren wählen; es kommt in jedes Startdeck und wird nach jedem Zoo stärker (z. B. +1 B/N oder ein neues Merkmal).
Jahreszeiten-Aufträge und Krisen erst ab Akt II; in Akt I höchstens ein einzelner Auftrag in Zoo 3 als Vorgeschmack.


### Entscheidungen Tobi 20.12. (Leittier, Konkurrent)
- **Leittier: je Akt ein neues.** Es wächst auf verschiedene Arten, **je Akt ein anderer Schwerpunkt**: das Gehege wächst (größer, Ausbau), Prägung, Persönlichkeit entwickelt sich (wird Show- oder scheues Tier), Familie (bekommt Jungtier), geht viral (wirkt wie ein Promi-Verstärker).
- **Konkurrent: rivalisierender Zoodirektor** (persönlich, etwas eitel, augenzwinkernd), dazu seine Punktekurve.
- Stern-Aufgaben Akt I: Frage übersprungen, noch offen.

Vorschlag Leittiere (Schwerpunkt passend zum Akt):
| Akt | Leittier | Wächst durch |
|---|---|---|
| I | Erdmännchen-Gruppe | **Persönlichkeit:** steht es oft neben Trubel, wird es Showtier, neben Ruhe/Natur scheu (passt zu Merkmale in Zoo 3) |
| II | Schneeleopardin (bedroht) | **Familie und Prägung:** bekommt Jungtiere (Zucht, Zoo 5/6), Futter prägt sie |
| III | Elefantenfamilie | **Gehege wächst** mit dem großen Zoo, jedes Jahr ein Feld größer/Ausbaustufe |
| IV | Pinguin-Kolonie | **Geht viral:** wird zum Verstärker wie ein Promi und hilft gegen den Rivalen |


### Entscheidungen Tobi 20.12. (2)
- **Leittiere: neue Tiere, die es in keinem Deck gibt. Nasenbär unbedingt dabei.** (Erdmännchen, Schneeleoparden, Elefanten, Pinguine gibt es schon → raus.)
- **Rivale: Konstantin von Prunk** (Prunkzoo, liebt Glitzer und Rekorde). **Erster Auftritt Ende Akt I** (kauft das Nachbargelände).

Vorschlag Leittiere (neu, keins davon in `karten.json`):
| Akt | Leittier | Wächst durch |
|---|---|---|
| I | **Nasenbär** (Wald/Dschungel, neugierig) | Persönlichkeit: wird Show- oder scheues Tier, je nach Nachbarn |
| II | **Walross** (Wasser/Arktis) oder **Takin** (Gebirge, bedroht) | Familie und Prägung (Jungtier, Futter) |
| III | **Capybara-Herde** (Wasser/Savanne) | Herde und Gehege wachsen jedes Jahr |
| IV | **Quokka** („glücklichstes Tier der Welt“) | geht viral, wirkt wie ein Promi-Verstärker |

### Sterne – Konzept (Vorschlag)
- Jeder Zoo hat **3 Sterne, jeder einzeln erreichbar**:
  - ★ **Pflicht:** Zoo geschafft (alle vier Jahreszeiten). Nur dieser Stern öffnet den nächsten Zoo.
  - ★★ **Lern-Stern:** die neue Mechanik des Zoos gut nutzen.
  - ★★★ **Meister-Stern:** ein kniffliges Ziel, oft mit dem Leittier.
- Die Sterne stehen **von Anfang an sichtbar** im Zoo (kleine Leiste wie die Ziel-Auflage) mit Fortschritt; erfüllt = sofort ✓ (außer Ziele „am Saisonende“).
- **Wiederholen** über die Kapitelwahl: Es zählt der beste Stand je Stern, einmal verdient bleibt verdient.
- **Belohnung über Stern-Schwellen** (12 Zoos × 3 = 36 Sterne): z. B. 6/12/18/24/30 Sterne schalten je etwas im echten Spiel frei (Karte, Spezialist, Profil), 33+ den Bonus-Zoo. Dazu je Akt mit allen 9 Sternen das Leittier als Karte im echten Spiel.

### Sterne Akt I (Vorschlag)
| Zoo | ★ | ★★ (Lern-Stern) | ★★★ (Meister-Stern) |
|---|---|---|---|
| 1 Flussufer | geschafft | **Gute Nachbarschaft:** ein Gehege mit 4 bebauten Nachbarfeldern | **Schnellstarter:** zwei Jahreszeiten schon an Tag 3 geschafft |
| 2 Oase | geschafft | **Reine Wüste:** 4 Wüsten-Gehege als eine zusammenhängende Gruppe | **Goldgräber:** Kronenfeld und alle Goldfelder bebaut, dazu 3 Spezialisten im Team |
| 3 Regenwald | geschafft | **Publikumsliebling:** 3 Showtiere gleichzeitig mit 🎉 Trubel daneben | **Nasenbär-Charakter:** Nasenbär bis zum Winter voll entwickelt (Show oder scheu) und kein Tier gelangweilt oder gestresst |


### Entscheidungen Tobi 20.12. (3)
- **Leittier Akt II: Takin** (Gebirge, bedroht).
- **Sterne-Konzept passt** (★ Pflicht, ★★ Lern-Stern, ★★★ Meister-Stern, Stern-Schwellen).
- Zoo 1 ★★ „4 bebaute Nachbarfelder“ **zu leicht**. Zoo 2 ★★ „4 Wüsten-Gehege zusammen“ **passt nicht** (Wüste = Einzelgänger, `habRule` Modul 09: Wüsten-Nachbar ×0,5, allein ×2).

Neuer Vorschlag:
- Zoo 1 ★★ **Treffpunkt:** ein Gastro-Gebäude mit 4 verschiedenen Tierarten als Nachbarn (Alternative: an einem Tag Besucher und Natur beide mindestens 50).
- Zoo 2 ★★ **Oasen-Mosaik:** gleichzeitig 3 Wüsten-Gehege als Einzelgänger (×2) und eine Savannen-Herde aus 4 Gehegen.
- **Tobi 20.12.: Zoo 1 ★★ = „Treffpunkt“** (Gastro-Gebäude mit 4 verschiedenen Tierarten als Nachbarn). Zoo 2 ★★ „Oasen-Mosaik“ ohne Widerspruch übernommen.


### Fragen Tobi 20.12.: Kartenwahl je Szenario, Meta-Aufgabe (Vorschlag)
**Kartenwahl ans Szenario anpassen: ja, gewichtet statt ausschließlich.**
- Jeder Zoo hat ein Thema (z. B. Show: Showtiere + 🎉 Trubel-Gebäude). In der Kartenwahl nach dem Bauen ist **mindestens 1 von 3 Karten thematisch**, die anderen gewichtet (etwa doppelt so oft Themenkarten), damit man nicht nur „das Richtige“ vorgesetzt bekommt.
- Dasselbe für den Shop (Bewerber passend zum Thema öfter) und das Startdeck je Zoo.
- Akt I eher stark gesteuert (lernen), ab Akt III fast normal (Können zeigen).

**Meta-Aufgabe zwischen den Zoos: ja, als „Verbund-Zentrale“** (ersetzt/enthält das Erbe):
- Währung **🏛️ Ansehen**: aus Sternen und Punkten über dem Ziel.
- Drei Bereiche:
  - **🔬 Forschung:** kleiner Baum mit dauerhaften Kampagnen-Vorteilen (z. B. +1 Handkarte in Akt III, Leittier-Fähigkeit früher, Krisen eine Jahreszeit früher sichtbar).
  - **🧭 Expedition:** Forscher vor einem Zoo losschicken; kommt nach 1–2 Zoos zurück mit einem neuen Tier (Karte nur in der Kampagne) oder einem Fundstück. Verzögerte Belohnung = Entscheidung.
  - **🤝 Kooperationen:** geschaffte Zoos werden Partner und liefern je Zoo einen kleinen Bonus (Oase: Wüsten-Karte im Startdeck; Regenwald: 1× Futter). Prunk wirbt Partner ab, wenn man gegen seine Kurve verliert.
- Bewusst klein halten (je Besuch 1–2 Entscheidungen), damit es nicht vom Zoo-Bauen ablenkt.

**Entscheidungen Tobi 20.12. (4):**
- **Kartenwahl nur gering gewichtet** zum Thema (keine Garantie „1 von 3 thematisch“; Vorschlag: Themenkarten etwa ×1,3 statt ×2; gilt auch für Mappe/Startdeck).
- **Verbund-Zentrale: erst mal nur 🧭 Expedition.** Forschung und Kooperationen vorerst nicht. Bei der Expedition **wählt man den Lebensraum** selbst (z. B. Gebirge), die Forscher kommen nach 1–2 Zoos mit einem Tier aus diesem Lebensraum zurück. Offen: Kosten (Ansehen oder Taler?), was genau zurückkommt (Kampagnen-Karte, seltenes Tier, Fundstück), wie viele Expeditionen gleichzeitig.

**Entscheidungen Tobi 20.12. (5):** Expedition **ohne Kosten**, bringt **besondere Kampagnen-Karten**, **immer nur eine Expedition** unterwegs.
**Führung in Akt I: nicht jeden Klick begleiten.** Manches nur erklären, manches erst erläutern, nachdem der Spieler es selbst entdeckt hat.

### Vorschlag Führung Akt I
Drei Arten:
- **🎬 Szene:** kurzer Jasper-Text am Zoo-Start/-Ende (Story, Ziel, Sterne), 2–3 Häppchen.
- **👉 Geführt:** nur wenige Schritte mit Markierung/Spotlight, nur wenn die Bedienung neu ist.
- **💡 Entdeckt:** Jasper meldet sich *nachdem* der Spieler etwas zum ersten Mal tut oder sieht (wie die Erstmal-Hinweise, aber als Jasper, höchstens einer pro Tag, Schalter „Jasper-Tipps aus“).

**Zoo 1 Flussufer (Savanne + Wasser)**
- 🎬 Ankunft: verwaister Zoo, Saisonziel, Sterne-Leiste kurz zeigen. Nasenbär-Jungtier kommt als Fundtier dazu (Leittier, ohne Lebensraum-Bindung).
- 👉 Erste Karte bauen: Karte antippen → leuchtendes Feld → drehen → 🔨 (einziger vollständig geführter Bau).
- 👉 Zweite Karte: nur „Bauen Sie, wo Sie mögen – die Vorschau zeigt, was es bringt.“
- 🎬 Erstes Tagesende: Besucher × Natur, Ziel-Balken.
- 🎬 Erste Kartenwahl: ein Satz.
- 💡 Entdeckt: erster Nachbarbonus, erstes Gastro-Gebäude, erstes Gehege auf passendem Naturfeld („Lebensräume erkläre ich im nächsten Zoo“), BP leer, Saisonziel früh geschafft, Ziel knapp verfehlt.
- Shop in Zoo 1 gesperrt (Kasse läuft still mit).
- 🎬 Zoo-Ende: Sterne-Bilanz, erste **Expedition** (Lebensraum wählen, „kommt in ein, zwei Zoos zurück“).

**Zoo 2 Oase (Wüste + Savanne)**
- 🎬 Ankunft: Partnerzoo braucht Hilfe; Lebensraum-Regeln in 3 Häppchen (Savanne Herde, Wüste Einzelgänger, Wasser Fluss).
- 👉 Ein geführter Bau: Wüsten-Gehege allein setzen (Vorschau zeigt ×2).
- 💡 Entdeckt: erste Savannen-Herde ab 3, erstes Wüsten-Gehege neben Wüste (×0,5), Karte über Gold-/Kronenfeld gezogen, Reinheit.
- 👉 Erster Shop: Bewerbermappe öffnen, einen der 2 Bewerber einstellen. Danach Shop frei; Umbau/Futter nur „gibt es, kommt später“.
- 💡 Entdeckt: erster Spezialist wirkt sichtbar (Gruppen-Bonus o. ä.).

**Zoo 3 Regenwaldstation (Wald, Dschungel-Deck)**
- 🎬 Ankunft: Forschungsstation, Auflage-Einblendung mit einem Satz Jasper; Nasenbär-Persönlichkeit wird erklärt.
- 💡 Entdeckt: erstes Showtier auf der Hand (Trubel/Ruhig), Merkmal-Bänder auf dem Brett, erstes gelangweiltes oder gestresstes Tier → „Sie können umziehen oder abreißen“ (dort 👉 ein geführter Umzug nur beim ersten Mal, falls gewünscht).
- 💡 Entdeckt: Nasenbär-Persönlichkeit kippt Richtung Show oder scheu.
- 🎬 Zoo-Ende: Konstantin von Prunk kauft das Nachbargelände; Ausblick Akt II; Expedition kehrt ggf. zurück.

**Tobi 20.12.: Shop in Zoo 1 gesperrt** (bestätigt).


### Entscheidungen Tobi 20.12. (6) – offene Punkte Akt I
- **Nasenbär:** kommt **in Zoo 1 als Jungtier** und wächst bis Zoo 3; Show/Trubel werden erst in Zoo 3 erklärt, also entscheidet sich die Persönlichkeit erst dort. **Endform: Gehege 2 Felder, Wald.**
  Vorschlag (Tobi fragte „welcher Lebensraum am Anfang?“): Jungtier in Zoo 1–2 = **1 Feld, ohne Lebensraum** (passt überall, kleine Werte), in Zoo 3 wächst es zum 2-Felder-Wald-Gehege; Persönlichkeit in Zoo 3 nach Nachbarn (Trubel = Show-Punkt, Ruhe/Natur = Scheu-Punkt, bei 3 Punkten fest).
- **Gelände Zoo 1–3:** fester Zufall (generiert mit festem Startwert, für alle gleich).
- **Ton:** locker und humorvoll.
- **Expedition:** bringt **seltene Exoten** (neue Tiere nur für die Kampagne, je Lebensraum 2–3).
- **Schwierigkeit Akt I:** leicht (★ schafft fast jeder, Knobeln in ★★/★★★).
- **Deck:** fest je Zoo + Erbe (Leittier, Expeditions-Karte).
- **Tobi 20.12. bestätigt:** Kampagne als **eigener Menüpunkt, sofort offen**; Auflage Zoo 3 = **Showpflicht** (vorhandene Auflage `show3`); Stern-Schwellen schalten **Expeditions-Exoten, Spezialisten und Profile** im echten Spiel frei; Jasper-Szenen **zu Zoo-Start, Zoo-Ende und bei verdienten Sternen**.

**Story-Texte Akt I:** Entwurf in [`docs/plan/kampagne-akt1-texte.md`](kampagne-akt1-texte.md) (Tobi prüfen).
**Inhalte Akt I (Exoten, Ziele, Startdecks, Belohnungen):** Entwurf in [`docs/plan/kampagne-akt1-inhalte.md`](kampagne-akt1-inhalte.md) (Tobi prüfen).


### Inhalte Akt I: Tobi 20.12. „passt erst einmal“ (Exoten, Ziele, Startdecks, Belohnungen); Doppel-Lebensraum der Exoten gefällt.
**Gebäudearten (Vorschlag, Frage Tobi):** bisher nur indirekt geplant. Vorschlag:
- Zoo 1: 🦓 Gehege, 🍿 Gastro, 🌳 Naturschutz (stehen im Startdeck). Jasper erklärt jede Art 💡 beim ersten Mal auf der Hand bzw. beim ersten Bau in einem Satz (Gastro = Besucher + Taler, Naturschutz = Natur für die Nachbarn).
- Zoo 3: 🎡 Attraktionen, zusammen mit Trubel/Ruhig (Spielplatz im Startdeck), weil Attraktionen vor allem über Trubel wirken.
- Die Farben der Karten-Köpfe zeigt Jasper einmal in der Startszene von Zoo 1 („Gehege, Gastro, Naturschutz – Attraktionen kommen später“).

**Lebensraum-Gebäude (Vorschlag, Frage Tobi 20.12.):** Gebäude mit Lebensraum-Bindung (`rq`: Bratwurst/Bistro/Wasserloch = Savanne, Beduinenzelt/Oase = Wüste, Wasserfall/Aquarium/Delfinshow = Wasser, Baumschule = Wald, Gebirge/Arktis später).
- Zoo 1: nur die Bratwurstbude (mag Savannen-Gehege daneben) – 💡 ein Satz beim ersten Mal: „Das Symbol oben zeigt, welche Nachbarn sie mag.“
- Zoo 2: richtig erklärt zusammen mit den Lebensräumen (Startszene + 💡): solche Gebäude gibt es nur, wenn ihr Lebensraum im Zoo vorkommt, und sie wirken mit Gehegen dieses Lebensraums (Beduinenzelt, Oase, Wasserloch im Startdeck).
- Zoo 3: Baumschule (Wald) als Wiederholung ohne Erklärung.

**Nasenbär bauen (Frage Tobi 20.12.):** ja, schon ab Zoo 1, als normale Karte im Startdeck. Vorschlag Werte: Zoo 1 Jungtier 1 Feld, ohne Lebensraum, 2 B / 2 N; Zoo 2 Jungtier 1 Feld, 3 B / 3 N; Zoo 3 Waldgehege 2 Felder, 5 B / 4 N + Persönlichkeit (Show ×1,4 B und N mit Trubel bzw. scheu ×1,4 N mit Ruhe, je nach Entwicklung). Einmalig (nur 1× im Deck), 💡 Jasper beim ersten Bau.

**Tobi 20.12. (7):** erster Bauauftrag = **Gerüst + Zoo 1** (Zoo 2–3 im nächsten Auftrag). Expedition aus Zoo 1 kommt **zum Start von Zoo 3** zurück. Naturschutz-Erklärung **kürzer: ein Satz beim ersten Mal**, z. B. „Naturschutz bringt kaum Besucher, aber Natur für jedes Gehege daneben – je mehr Tiere drumherum, desto besser.“ (Wald-Satz in Zoo 3 bleibt.)
