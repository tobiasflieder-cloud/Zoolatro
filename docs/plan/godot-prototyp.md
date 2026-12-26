# Godot-Prototyp zum Ausprobieren (Idee Tobi 26.12.2026)

**Stand: Vorschlag, noch kein Bauauftrag.** Ziel: Erfahrung mit Godot sammeln. Grafiken aus Gemini einsetzen, UI und
anderes im Godot-Editor von Hand ändern. Kein Beginn des Ports aus `docs/godot-plan.md` (dort kommt zuerst die Wertung
gegen die Referenzfälle); der Prototyp darf danach weggeworfen werden. Die HTML-Version bleibt unberührt.

## 1. Umfang (Vorschlag)
- Ordner `godot/` in diesem Repo, Godot 4, Handy-Hochformat.
- **Ein kleiner Zoo:** Brett mit 37 Hexfeldern (Spitze oben, wie im Spiel), Naturflächen, Felsen, Eingang.
- **Hand mit 5 Karten**, Karte antippen → Feld antippen → gebaut. Tag beenden → neue Hand, Besucher × Natur.
- **9 Karten** mit Werten, Formen und Namen aus `daten/karten.json` und `daten/texte_de.json` (als Kopie im Godot-Ordner).
- **Vereinfachte Wertung:** Grundwerte plus Lebensraum passt/passt nicht. Kein Shop, keine Spezialisten, keine Merkmale.
- **Zebra mit Bewegung:** blinzeln, atmen, springen (wie im Artefakt „Tier-Animationen (Zebra-Test)“).
- **Im Editor änderbar:** alle Leisten, Karten und Knöpfe sind echte Szenen (`Zoo.tscn`, `Karte.tscn`, `Tier.tscn`),
  Farben/Schrift/Rahmen in einem Theme (`thema.tres`), Abstände und Zeiten als Felder im Inspektor.
- **Fehlt ein Bild, steht dort ein Platzhalter** (Emoji/Farbe). Das Projekt läuft also ab dem ersten Tag.
- Kurze Anleitung `godot/LIESMICH.md`: öffnen, Bild tauschen, Knopf verschieben, Farbe ändern.

## 2. Bilder (erste Runde)
Dateiname = Platz im Spiel. Gleicher Name → Bild ist getauscht.

| Ordner | Dateien | Bildformat |
|---|---|---|
| `godot/grafik/tiere/` | `zebras` (gibt es schon), `pinguine`, `pandas`, `seeloewen`, `fennek`, `steinboecke` | quadratisch, freigestellt |
| `godot/grafik/gebaeude/` | `eiswagen`, `gruen`, `turm` | quadratisch, freigestellt |
| `godot/grafik/gelaende/` | `wasser`, `savanne`, `wald`, `wueste`, `arktis`, `gebirge`, `wiese`, `fels` | quadratisch, randlos; Godot schneidet das Sechseck aus |
| `godot/grafik/ui/` | `karte`, `knopf`, `kasten` (Rahmen) · `besucher`, `natur`, `taler`, `baupunkt` (Symbole) | quadratisch, freigestellt |

Weitere Gesichter je Tier erst, wenn das Grundbild gefällt: `_zu`, `_freude`, `_traurig`, `_hocke`, `_luft`
(z. B. `pinguine_freude.png`), so wie beim Zebra.

**Hintergrund:** Bildgeneratoren liefern oft kein echtes Transparent. Deshalb einfarbig Magenta bestellen; Claude stellt frei,
schneidet zu und benennt um. Für Tiere mit Rosa-Tönen (Flamingo) stattdessen Grün nehmen.

## 3. Vorlagen für Gemini
Am besten **ein** Gespräch, zuerst das Zebra-Bild hochladen, dann ein Motiv nach dem anderen.

**Einstieg (einmal, mit Zebra-Bild):**
> Das ist das Zebra aus meinem Zoo-Spiel. Alle weiteren Bilder sollen genau diesen Zeichenstil haben: gleiche Linienstärke,
> gleiche Farbigkeit, gleiches Licht von links oben, gleiche Proportionen. Quadratisches Bild, keine Schrift, kein Rahmen.

**Tier** (Pinguin, Großer Panda, Seelöwe, Fennek, Steinbock):
> Zeichne einen [PINGUIN] im Stil des Zebras. Ganzer Körper, gleiche Blickrichtung und Haltung wie das Zebra, freundlicher Blick,
> Augen offen. Mittig, etwas Rand ringsum. Hintergrund komplett einfarbig Magenta (#FF00FF), kein Schatten am Boden.

**Gesichter** (nach dem Grundbild):
> Dasselbe Tier, gleiche Größe und gleiche Position im Bild. Nur ändern: [Augen geschlossen / freut sich / traurig / geht in die Hocke / springt mit angezogenen Beinen].

**Gebäude** (Eiswagen, kleine Grünfläche mit Bäumen, Aussichtsturm):
> Zeichne einen [EISWAGEN] im selben Stil, leicht von oben gesehen, ohne Menschen, ohne Schrift. Mittig, Hintergrund einfarbig Magenta (#FF00FF), kein Schatten am Boden.

**Gelände** (Wasser, Savanne, Wald, Wüste, Schnee und Eis, Gebirge, Wiese, Felsbrocken):
> Bodentextur [SAVANNE] im selben Stil, senkrecht von oben, füllt das ganze Quadrat bis zum Rand, gleichmäßig ohne auffälliges
> Einzelmotiv, ruhige, etwas blasse Farben (darauf stehen später Tiere). Kein Rand, kein Sechseck, kein Text.

**Rahmen** (Spielkarte hochkant, Knopf, Kasten):
> Leerer [SPIELKARTEN-RAHMEN] für ein Handyspiel im selben Stil, gerade von vorn. Cremefarbenes Papier (#F4EFE1), Rand in warmem Gold (#E2C873),
> alle vier Ecken gleich, Kanten gerade und ohne Verzierung in der Mitte, Innenfläche leer. Hintergrund einfarbig Magenta (#FF00FF).

**Symbole** (Besuchergruppe, Blatt, Goldmünze, Hammer):
> Einfaches Symbol [BLATT] im selben Stil, dicke Umrisse, auch sehr klein gut erkennbar. Mittig, Hintergrund einfarbig Magenta (#FF00FF).

## 4. Offen
1. Reicht der Umfang aus Abschnitt 1, oder soll etwas Bestimmtes dabei sein?
2. Hochformat zuerst (Vorschlag) oder gleich Querformat/Desktop?
