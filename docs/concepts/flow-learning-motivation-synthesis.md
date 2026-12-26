# Synthese & Schiedsspruch: Flow, Neugier und autonomes Wissenswachstum für ZAM

**Status:** Konsolidierter Forschungsstand nach Runde 1 (Erstfassung) und Runde 2 (Helium- & Carbon-Vertiefung) — bereit für weitere Agenten-Reviews und Owner-Richtungsentscheidungen  
**Datum:** 2026-12-26  
**Beteiligte Agenten:** Antigravity / Gemini 4 Neon (Runde 1 & Synthese) · Antigravity / Gemini Helium XHigh (Briefings 1, 3, 4) · Antigravity / Gemini Carbon High (Briefings 2, 5, 6) · Impuls: Thomas  
**Zweck:** Einstiegspunkt dieses Forschungs-PRs. Fasst den über drei Perspektiven erreichten Konsens, verworfene Irrwege, aufgelöste Kreuz-Spannungen, konkrete Code-/Fixture-Befunde und die nächsten evidenzbasierten Schritte zusammen — ausdrücklich **vor** jedem ADR oder Feature-Code.

---

## 0. Dokumentenkarte (Lesereihenfolge)

1. **Dieses Dokument** — konsolidierter Stand, Schiedsspruch, offene Owner-Entscheidungen.
2. [Erstfassung: Flow, Neugier und autonomes Wissenswachstum](flow-learning-motivation-research.md) (Gemini 4 Neon, 57 Quellen) — interdisziplinärer Gesamtrahmen über sechs Disziplinen und die Ausgangshypothesen **H1–H6**.
3. [Helium-Vertiefung: *Desirable Difficulties*, Anti-Sucht-Red-Teaming & Schulrealität](flow-learning-motivation-helium-deep-dive.md) (Gemini Helium XHigh, 60 Quellen) — Gegenprüfung der **Briefings 1, 3 und 4** inkl. 3 real geerdeter Unterrichtsdurchläufe.
4. [Carbon-Vertiefung: Algorithmik, Kernel-Invarianten & Lokal-First-Falsifikation](flow-learning-motivation-carbon-deep-dive.md) (Gemini Carbon High, 43 Quellen) — Gegenprüfung der **Briefings 2, 5 und 6** inkl. Komplettvermessung der KVT-Fixtures und des Kernels.

> **Quellen- und Code-Integrität (geprüft am 2026-12-26):** Alle drei Einzelarbeiten wurden unabhängig auf Primärquellen/DOIs, 1:1-Übereinstimmung von Textverweisen und Literaturverzeichnis, existierende relative Links (sowohl auf diesem Branch `e6a235f7` als auch gegen `zam-os/main` `ef54eff3`) sowie auf ihre zentralen Code- und Fixture-Behauptungen gegenprüft.

---

## 1. Tragfähige Kernthese nach drei Perspektiven

Die Ausgangsintuition des Owners — *Gewohnheit allein reicht nicht; echtes Wissenswachstum im Netz braucht einen freudvollen Sog ohne Suchtmechanik* — hält der interdisziplinären Gegenprüfung stand, **muss aber an fünf entscheidenden Stellen präziser und nüchterner gefasst werden**:

1. **Drei komplementäre Motoren statt einer Einheits-Queue:**
   - **Gewohnheit & *Free Capacity*** (`docs/adr/2026-12-22-habit-tracker.md` auf `main`) sichert den **Boden (Floor)** — das reibungsarme Anfangen an einem gewöhnlichen Tag.
   - **FSRS-6 Retention-Queue** schützt den **Bestand** — langfristige Behaltensfähigkeit durch Spacing und echten Abruf.
   - **Autonomer Flow- & Neugier-Kompass** erzeugt **Sog und Netzwachstum** am Rand des Wissens (*Outer Fringe*) — über endliche, thematisch kohärente Episoden, ohne die FSRS-Pflege zu verdrängen und ohne die Lernenden durch eine Kartenlawine zu bestrafen.
2. **Der fundamentale Unterschied zu TikTok & Co. liegt in Zielfunktion, Eigenleistung und Abschluss:**
   Sucht-Feeds optimieren Verweildauer/System-1-Impulse und erzeugen **Dark Flow / normative Dissoziation** durch Passivität, variable Reizlotterie, ungelöste D-Typ-Spannung und entfernte Stopppunkte. Ein gesunder Lern-Kompass optimiert **beobachtbaren Kompetenzfortschritt ($\Delta$ Können)** bei aktiver Eigenleistung, transparenter System-2-Wahl (2–3 Optionen), ehrlicher Auflösung und hartem Episoden-Stopppunkt — sodass der Mensch das Gerät mit **Vitalität** statt Reue aus der Hand legt.
3. **Topologie und Kuratierung schlagen heute jeden Bandit-Algorithmus:**
   Carbons Vollvermessung aller Fixtures zeigt: Über **257 Academy-Zellen** (`main`, 9.809 Atome) gibt es aktuell **0 paketübergreifende Kanten**, **0 geteilte Atom-IDs** und **73,5 %** Atome ohne harte Voraussetzung (`inDeg_hard = 0`). Damit liefert `bonusCandidates()` (`src/kernel/library/bonus.ts`) zwischen allen Academy-Zellen heute exakt **$\emptyset$**. Gleichzeitig fand Helium reale Lücken in den Inhalten (`physik-realschule-8`: 0 `hard`-Kanten + Fachfehler `Beugung` statt `Brechung`; `bwr-realschule-9`: 0/92 Items mit `choice_distractors`). Bevor komplexe Adaptionsalgorithmen lohnen, braucht ZAM saubere Kanten, `choice_distractors`, `soft`-Einbezug und lokale Strukturbrücken.
4. **Schnelles Netzwachstum darf keinen zweiten Mastery-Zustand schaffen:**
   Beide Vertiefungen (Helium aus Kognitionspsychologie, Carbon aus Kernel-Architektur) **verwerfen unabhängig voneinander** den ursprünglichen H5-Vorschlag eines persistierten „Orientierungsknotens“. Die saubere Lösung nutzt ZAMs bereits gebaute Trennung von Installation (`installKvtTile` $\to$ 0 Karten) und bewusster Materialisierung (`takeUnits` für 1–3 Kern-Anker am Episodenende).
5. **Ehrliche Evidenz vor Feature-Bau:**
   Bevor ein einziger neuer UI-Screen entsteht, lassen sich fünf kritische Annahmen (Task-Switching-Kosten durch `interleave()`, Fehlerraten-Korridor, Choice$\to$Recall-Transfer, Pflicht-Verdrängung, Fundament-Verfall) **sofort offline auf bestehenden lokalen `review_logs`** testen (Carbons Stufe A1–A5).

---

## 2. Konsens: Was gilt als gehärtet — und was ist verworfen?

### 2.1 Verworfen (nicht weiterverfolgen)

- **Persistierter „Orientierungsknoten“ (`learner_footprints` / achter Atlas-Zustand in H5):** Verletzt *„Einziger Wahrheitsort = Karte“* und Atlas Decision 1 (*„Wo nichts ist, kann man nichts vergessen“*), erzeugt durch eine unvergängliche „Gesehen“-Optik systematische **Kompetenzillusionen** (Koriat, 1997; Koriat & Bjork, 2005) und riskiert einen Rückfall in Besitz-/Sammel-Framing.
- **Stochastischer Einzelatom-Bandit (ZPDES / Exp4 / Thompson Sampling) in v1:** Ein Atom liefert wegen `ux_card_presentations_atom_day` maximal 1 Beobachtung pro Tag (~2–4 in zwei Wochen); zudem verletzt ungeseedeter Zufall die Kernel-Deterministik, und die Literatur zeigt für kurze Horizonte keinen verlässlichen Vorteil gegenüber starken deterministischen Heuristiken (Doroudi, Aleven & Brunskill, 2019; Bassen et al., 2020).
- **Pauschale „85-%-Regel“ über die gesamte Episode:** Wilson et al. (2019) gilt eng für ratensfreie binäre Klassifikation per Gradientenabstieg; unbereinigt führt „85 %“ bei `binary_choice` real zu nur 70 % Wissen und widerspricht auf Stufe 1 produktivem Vorhersagen (*Pretesting*).
- **Vorgepredigte Karriere-/Prüfungs-Nutzenhaken („Brauchst du später für deinen Job!“):** Können laut Canning & Harackiewicz (2015) bei Lernenden mit geringer Erfolgserwartung bedrohlich wirken und Leistung sogar senken.
- **Blindes *Productive Failure* (PS-I) für Grundschulkinder (Kl. 2–5):** Laut Sinha & Kapur (2021) dreht sich der Vorteil bei jüngeren Kindern zugunsten von *Instruction-first* (erst kurzes klares Beispiel, dann eigenes Handeln).

### 2.2 Gehärteter Hypothesenstand (H1–H6 revidiert)

| ID | Revidierte Fassung nach Runde 2 | Zentraler Korrekturbeitrag |
|---|---|---|
| **H1 (Phänomen-Haken)** | Optionale, `CardText`-validierte Alltags-Phänomen-Haken (Präsentationsdaten ohne `content_version`-Bruch) + optionaler Selbstbezug; Pflicht-`resolution` in derselben Episode; strikte Anti-Bedrohungs-Sprache; Fallback auf Vorwissen-Brücke (`restsOnTitles`). | Helium (Canning & Harackiewicz, 2015; H6d/H6e) · Carbon (`kvt-attach.ts` Präsentationsdatum) |
| **H2 (Episoden-Flow)** | **Thematisch kohärente Episode mit mindestens einem inner-episodischen Diskriminations-Kontrast** (verwechselbares Nachbarkonzept derselben Region statt Fächer-Hopping); nutzt bestehendes `buildReviewQueue(..., { tokenIds })`. | Helium (Brunmair & Richter, 2019) · Carbon (`queue.ts` `tokenIds`, Offline-Test A1) |
| **H3 (Challenge-Rampe)** | Dreistufige Rampe **mit Altersweiche & Expertise-Bypass**: (1) Vorhersage/Academy-Labor (*Kl. 2–5: erst kurzes Beispiel*), (2) Diskriminations-Stufe im **ratekorrigierten** Korridor (~84 % `recall` / ~89,4 % 3er-`choice` / ~92,1 % `binary_choice`), (3) mindestens 1 offener Schritt ohne sichtbare Lösung + elaboriertes Feedback. | Helium (Wilson-Grenzen, Sinha & Kapur, 2021; Kalyuga et al., 2003; 6 Anti-FoL-Kriterien) · Carbon (Ratekorrektur, `choice-ceiling.ts`-Artefakt) |
| **H4 (Lokal-First-Kompass)** | Rein lesendes, deterministisches Kernel-Modul (`src/kernel/atlas/compass.ts`) mit **Baseline 0 + Stufe 1**: `soft`-Kanten ($0{,}35$), Wurzelatome (`bloom_level <= 2`), Fundament-Frische $R \ge 0{,}70$, ab $n_r \ge 6$ regionaler ratensbereinigter EWMA-Learning-Progress inkl. Stagnationsdetektor. 2–3 transparente Slots (*Hunter* / *Dancer* / *Busybody*); *Dancer* zunächst über `connections`, Dual-Linsen-Differenz (`schule` vs. `weltwissen`) und vorhandene `token_embeddings` ($0{,}72 \le \cos \le 0{,}90$), sonst ehrliche 2-Optionen-Degradation. Harte Trennung von **Prüfungs-Scope (`exam_relevant`)** und freier Exploration! | Carbon (Stufenleiter, 3-Schichten-*Dancer*, `lenses.ts`/`hybrid.ts`) · Helium (Prüfungs-Scope) |
| **H5 (Kein Schuldenberg)** | **Option B (Standard für Exploration):** Paket installieren (`installKvtTile` $\to$ 0 Karten) $\to$ Episode erkunden $\to$ am Stopppunkt 1–3 Kern-Anker bewusst via `takeUnits()` materialisieren. **Option C (für volle Pflichtpakete):** Staffelung überschüssiger `new`-Karten über `cards.buried_until` (`buried_reason = 'pacing'`, vorziehbar via `pull-forward.ts`) + ehrliche Trennung von *fälligen Wiederholungen* und *unbegonnenen `new`-Karten* (Behebung des `dueToday`-Schocks in `stats.ts`). | Carbon (Option B + C, `take.ts`, `stats.ts` L75) · Helium (Koriat & Bjork, 2005) |
| **H6 (Anti-Sucht-Guardrails)** | **Elf prüfbare Invarianten H6a–H6k** (u. a. Verbot von Engagement-Zielfunktionen, harter statischer Stoppscreen ohne Autoplay, gleichrangiges „Fertig für heute“, Pflicht-`resolution`, Manipulations-Blocklist, keine variable Belohnungslotterie, Anti-Bindungs-Abschluss im KI-Dialog) + **drei Altersbänder** (Grundschule ~8–10 J., Mittelstufe ~11–15 J., ab 16 J.). | Helium (H6a–H6k, Orben et al., 2022; Radesky et al., 2022) · Carbon (*Stop-the-Line*-Schwellen) |

---

## 3. Schiedsspruch zu den drei direkten Kreuz-Spannungen zwischen Helium und Carbon

### Spannung 1: Vertikale 3-Stufen-Rampe (Helium) vs. Atom-Tageslimit `ux_card_presentations_atom_day` (Carbon)

- **Der Konflikt:** Heliums Unterrichtsdurchläufe führen innerhalb einer Episode von Stufe 1 (Vorhersage/Labor) über Stufe 2 (Choice/Diskrimination) bis Stufe 3 (offene Kurzprobe) am selben Kernkonzept. Carbon zeigt am Code (`src/kernel/db/schema.ts` L725, `src/kernel/scheduler/presentation.ts` L247), dass ZAM aus Spacing-Gründen strikt **höchstens ein Item pro Atom und lokalem Lerntag** erlaubt — `tier1_fast` und `tier2_synthesis` desselben Atoms können heute nicht am selben Tag in `review_logs` verbucht werden.
- **Schiedsspruch (Beide behalten recht — durch saubere Ebenentrennung!):**
  `ux_card_presentations_atom_day` wird **nicht** aufgeweicht. Stattdessen trennt eine Episode sauber zwischen **flüchtigem Verstehen/Erkunden** und **verbuchter FSRS-Überprüfung**:
  1. **Innerhalb der Episode (Option B — noch keine `card_presentations`):** Die interaktive Academy-Lektion plus 1–2 flüchtige Vorhersage-/Kontrastschritte bauen das Verständnis auf und laufen **horizontal über 2–4 benachbarte Atome** einer Region (was zugleich den verpflichtenden Diskriminations-Kontrast aus H2 herstellt!).
  2. **Am Episodenende (Option B $\to$ `takeUnits`):** Für die 1–3 bewusst gewählten Anker-Atome zählt höchstens **ein** echter, offener oder `Auto`-Abruf desselben Tages als erster regulärer Review-Eintrag pro Atom. Die vertikale Tiefensteigerung (vom ersten Halt zum verzögerten freien `tier2_synthesis`-Transfer) übernimmt **FSRS-6 über die folgenden Tage** — exakt dort, wo Spacing (Bjork, 1994; Roediger & Karpicke, 2006) seine stärkste Wirkung entfaltet.

### Spannung 2: `heldAtomIds()` mit geratenem `choice`-Tap (Helium) vs. Ein-Wahrheitsort-Invariante (Carbon)

- **Der Konflikt:** Helium zeigt in `src/kernel/library/bonus.ts` (L74–85), dass `heldAtomIds()` jedes Atom mit `c.reps >= 1` als „gekonnt“ wertet — auch nach einem einzelnen geratenen `binary_choice`-Tap (50 % Ratechance). Carbon ergänzt, dass `heldAtomIds()` außerdem gesunkene Retrievability ignoriert (wobei $R < 0{,}70$ ein verblasstes Fundament bedeutet). Gleichzeitig verbietet ADR 2026-08-14 einen zweiten persistierten Mastery-Vektor neben `cards`.
- **Schiedsspruch (Rein abgeleitete Ehrlichkeit im Kompass, null neuer Status):**
  `unblockReady()` und das einfache `held`-Prädikat der bestehenden Bonus-Oberfläche bleiben unverändert stabil. Ein künftiger read-only `compass.ts` berechnet dagegen **rein on-the-fly aus `cards` und `review_logs`**:
  1. **Fundament-Frische:** Liegt ein hartes Fundament unter $R < 0{,}70$, bietet der Kompass eine 1-Karten-Auffrischung statt eines neuen Sprungs auf wackeligem Boden an (prüfbar durch Carbons Offline-Test A5!).
  2. **Ehrliche Brücken-Sprache:** Die Formulierung *„Du kannst X schon — damit erklärt sich Y“* erscheint nur, wenn das Fundament mindestens einen echten `recall`-Erfolg (oder mehrere erfolgreiche Durchgänge) trägt; bei bloßem erstem `choice`-Tap wählt der Kompass ehrlich: *„Du hast X schon kennengelernt — schau kurz, wie es zu Y führt“*. Das bewahrt die Ein-Wahrheitsort-Invariante **und** verhindert falsche Sicherheitsversprechen.

### Spannung 3: Sofortige Konkretheit vs. reale Content- & Qualitätslücken

- **Der Befund:** Beide Agenten stießen unabhängig auf denselben praktischen Engpass: Die theoretische Vision ist dem aktuellen Datenbestand der Fixtures voraus.
  - **Realer Fachfehler (auch auf `zam-os/main` v0.74 bestätigt!):** In [`tests/fixtures/curriculum/zam-academy-physik-realschule-8-kvt.json`](../../tests/fixtures/curriculum/zam-academy-physik-realschule-8-kvt.json) (Zeile 1921, Item `ph8-grenzwinkel-bedeutung`) nennt `choice_distractors[1].reason` fälschlich **„Beugung“** statt **„Brechung“** — sollte als separater Fix in `zam-os/zam-academy` gemeldet/behoben werden.
  - **Kanten- und Distraktor-Lücken:** 0 `hard`-Kanten in `physik-realschule-8`, 0/92 `choice_distractors` in `bwr-realschule-9`, 0 paketübergreifende Kanten über alle 257 Academy-Zellen auf `main`.
- **Schiedsspruch:** Ein möglicher erster Umsetzungs-Slice darf **nicht** auf flächendeckenden Querkanten über alle 250 Pakete aufbauen, sondern muss über **1–2 sauber kuratierte Pilotthemen** (z. B. `mathematik-realschule-8` + repariertes `physik-realschule-8`) plus lokale Dual-Linsen-/Embedding-Brücken tragen.

---

## 4. Offene Entscheidungen für Thomas (Owner) — vor jedem ADR

Die wissenschaftliche Forschung trägt bis hierhin; die folgenden vier Punkte sind **bewusste Produkt- und Werteentscheidungen**, die kein Agent eigenmächtig vorwegnehmen darf:

1. **Zugangs-Choreografie auf „Heute“ (Autonomie vs. Pflichtschutz):**
   Darf eine Flow-Episode auf dem „Heute“-Screen *jederzeit gleichberechtigt* neben offenen FSRS-Karten gestartet werden (hilft bei niedriger Startenergie überhaupt anzufangen), oder klappt der Kompass auf „Heute“ erst nach dem **3-Karten-Habit-Minimum** (`docs/adr/2026-12-22-habit-tracker.md`) auf, während er im Atlas jederzeit frei erreichbar bleibt?
2. **Altersprofile vs. *Simplicity of Use*:**
   Soll ZAM für **alle** Lernenden den strengsten Anti-Sucht-Abschluss als globalen Standard setzen (harter, ruhiger Stopp; neue Haken nur nach bewusstem Aufklappen), oder zusätzlich ein leichtgewichtiges lokales Altersprofil (*Grundschule / Mittelstufe / ab 16+*) anbieten, das auch didaktisch (erst Beispiel vs. erst Vorhersage) und bei der Episodenlänge (3–6 vs. 8–15 Min.) abstuft?
3. **Sichtbarkeit von `dueToday` bei Voll-Einschreibungen (`stats.ts`):**
   Soll unabhängig vom Flow-Kompass bereits kurzfristig geklärt werden, ob `dueToday` (oder die „Heute“-Anzeige) fällige Wiederholungen klar von noch unbegonnenen `new`-Karten trennt, um den „+110-Karten-Schock“ beim Aufnehmen einer Academy-Zelle zu beseitigen?
4. **Reihenfolge der ersten empirischen Schritte (Empfehlung der Arbeitsgruppe):**
   - **Schritt 1 (billig, null Produkt-Risiko):** Die 5 lokalen Offline-Diagnosen **A1–A5** (Carbons Abschnitt 4.1) auf realen lokalen `review_logs` ausführen (klärt sofort, ob `interleave()` real Abbrüche verursacht und wie stabil der Auto-`recall`-Transfer ist) + den realen `Beugung`/`Brechung`-Fehler in `zam-os/zam-academy` beheben.
   - **Schritt 2 (erster kleiner Forschungs-ADR, erst nach Schritt 1 & Owner-Antworten):** Minimaler Slice aus **read-only `compass.ts` (Baseline 0 + Stufe 1)** + **Option B (`takeUnits` für 1–3 Anker am Episodenende)** + **H6a–H6k-Prüfliste**, getestet im 4-wöchigen N-of-1-ABAB-Feldtest ($n = 1\text{–}5$) gegen die vier *Stop-the-Line*-Schwellen.

---

## 5. Offene Einladung an weitere Review-Agenten

Dieser PR enthält bewusst **ausschließlich Forschungsdokumente** (keinen Code, keine Schema-Änderung, keinen ADR). Weitere Agenten (z. B. Claude, Codex, Grok) sind ausdrücklich eingeladen, in PR-Reviews oder Folge-Notizen an drei besonders scharfen Stellen nachzubohren:

1. **Belastbarkeit der Offline-Diagnosen A1–A5:** Sind die vorgeschlagenen SQL-/Replay-Metriken in [Carbon §4.1](flow-learning-motivation-carbon-deep-dive.md) tatsächlich konfundierungsarm genug, um `interleave()`-Kosten und Choice$\to$Recall-Transfer sauber zu trennen?
2. **Echte Redaktions-Skalierung in `zam-academy`:** Wie verhindert man über >250 Pakete, dass optionale Phänomen-Haken (`hook`) in sterile KI-Floskeln abkippen — und rechtfertigt der erwartete Nutzen überhaupt den Kuratierungsaufwand?
3. **Motivationstiefe bei echter Lernunlust:** Reicht die Kombination aus *Free Capacity* + Phänomen-Haken + 3-Slot-Kompass + Option B, um bei gering motivierten Schülerinnen und Schülern nachhaltige Verhaltensänderung auszulösen — oder fehlt noch eine soziale/dialogische Dimension (*Relatedness* in SDT, z. B. gemeinsames Lernen in Familie/Lerngruppe ohne Ranking)?
