# Synthese & Schiedsspruch: Flow, Neugier und autonomes Wissenswachstum für ZAM

**Status:** Konsolidierter und gehärteter Forschungsstand mit Owner-Entscheidungen (2026-12-26) nach Reviews durch Claude Opus 5.6 ([#1](https://github.com/zam-os/zam/pull/524#issuecomment-8091902001) & [#2](https://github.com/zam-os/zam/pull/524#issuecomment-8096847385)) und Codex GPT-6 auf PR #524 — bereit für Schritt (a)–(c) vor einem ersten englischen ADR  
**Datum:** 2026-12-26  
**Beteiligte Agenten:** Antigravity / Gemini 4 Neon (Runde 1 & Synthese) · Antigravity / Gemini Helium XHigh (Briefings 1, 3, 4) · Antigravity / Gemini Carbon High (Briefings 2, 5, 6) · Reviews: Claude Code / Opus 5.6 (zwei Prüfdurchgänge), Codex / GPT-6 (Review + 9 Inline-Prüfungen) · Impuls & Entscheidungen: Thomas  
**Zweck:** Einstiegspunkt dieses Forschungs-PRs. Fasst den über fünf Perspektiven gehärteten Konsens, alle korrigierten Irrtümer aus Runde 1–3, die verifizierten Code-/Fixture-Befunde auf `main` (`ef54eff3`) und den minimalen nächsten Prüfpfad zusammen — ausdrücklich **vor** jedem ADR oder Feature-Code.

> **Wesentliche Kurskorrekturen aus den Reviews (Claude Opus 5.6 & Codex GPT-6, alle gegen Code, `main` und Simulation bestätigt):**
> 1. **Stufe 1 (EWMA-Learning-Progress ab $n_r \ge 6$) gestrichen:** Simulation bestätigt 22–26 % falsche Fortschritts- und 11–18 % falsche Stagnationsalarme bei stabilen 70 % Leistung; zudem war $\tilde{y}$ durch Clamping bei `0` verzerrt. **v1 nutzt ausschließlich Baseline 0.**
> 2. **Doppelte Ratekorrektur bei Wilson et al. (2019) entfernt:** $\text{ER} = \frac{1}{2}\operatorname{erfc}(\beta\Delta/\sqrt{2})$ enthält bei $\Delta = 0$ bereits 50 % binäre Ratechance; die abgeleiteten Zahlen 89,4 % / 92,1 % sind gestrichen (es gilt Heliums *„Heuristik, kein Gesetz“*).
> 3. **Option C (`buried_reason = 'pacing'`) & Owner-Frage 3 (`dueToday`-Schock) gestrichen:** Auf `main` (seit #478) zeigt `getSessionOffer()` in Studio und Mobile fällige Wiederholungen und Neukarten bereits sauber getrennt im Sitzungslimit; zudem ignoriert `pull-forward.ts` alles außer `precondition`.
> 4. **Option B architektonisch präzisiert:** `buildReviewQueue({ tokenIds })` liest `FROM cards` (bei 0 Karten leer $\to$ eigener kartenfreier Preview-Lesepfad nötig); `takeUnits()` materialisiert für Academy-Inhalte **nur ganze Atome** (~2,5 Items/Atom $\to$ 1–3 Anker $\approx$ 3–8 Karten — `token:<id>` akzeptiert in `take.ts` nur `atom_id IS NULL` und erzeugt für Academy-Items `{ cardsCreated: 0 }` ohne Fehler!); am Stopppunkt gibt es **keine vorausgewählten Karten**.
> 5. **Offline-Diagnosen A1–A5 & Pilotdesign sauber getrennt und repariert:** Bestehende Logs entscheiden A1–A5 **nicht** allein (`abandoned_at` markiert nur ungesehene Reservierungen; `interleave()` konfundiert A1; Studio & Mobile loggen beide `channel = 'direct'` mit verschiedenen Uhren; Auto-Probe vs. Flash-Wechsel sind im Log ununterscheidbar; fixe ABAB-Wochen erlauben keinen gültigen Permutationstest). Im **paarweisen Within-Learner-Test** gilt: Einheit ist die **Lektion** (*Funktionen*: 10, *Optik*: 9), **mind. 6 Paare / 12 Lektionen** für $p_{\min} = 2/2^6 = 0{,}03125$ (bei 5 Paaren bleibt $p_{\min} = 0{,}0625$ rein deskriptiv), jede Lektion bekommt **eine eigene vorab festgelegte Transferaufgabe vergleichbarer Schwierigkeit**, und der H2-Ordnungstest vergleicht geblockt vs. gemischt strikt auf **demselben Material**.
> 6. **Fixture- & Didaktik-Korrekturen:** **256** Academy-Zellen auf `main` (nicht 257; Lock-Datei abgezogen) + **2.243 untypisierte Kanten** in 62 Zellen (nur 757 deklarierte `hard`-Kanten; ohne untypisierte Kanten haben **93 %** keine harte Voraussetzung); `exam_relevant` fehlt in Mathe 8 komplett (0/41) und gilt in BwR 9 fast überall (44/46); `answer-presentation.ts` liefert bei `ph8-totalreflexion` den binären `fast_check` vor `choice_distractors`; Physik-Auflösung („flacher zur Wand“, Mantelglas) und Mietwagen-Durchlauf (frischer Transferfall + korrekte Verschiebung $1/\Delta m$ pro Euro) korrigiert.

---

## 0. Dokumentenkarte (Lesereihenfolge)

1. **Dieses Dokument** — gehärteter Runde-3b-Stand, Schiedsspruch und dokumentierte Owner-Entscheidungen (2026-12-26).
2. [Erstfassung: Flow, Neugier und autonomes Wissenswachstum](flow-learning-motivation-research.md) (Gemini 4 Neon, 57 Quellen, mit Revisionshinweis über H1–H6) — interdisziplinärer Gesamtrahmen über sechs Disziplinen und Ausgangshypothesen **H1–H6**.
3. [Helium-Vertiefung: *Desirable Difficulties*, Anti-Sucht-Red-Teaming & Schulrealität](flow-learning-motivation-helium-deep-dive.md) (Gemini Helium XHigh, 60 Quellen, rev. nach Claude & Codex) — Briefings 1, 3 und 4 inkl. 3 real geerdeter Unterrichtsdurchläufe.
4. [Carbon-Vertiefung: Algorithmik, Kernel-Invarianten & Lokal-First-Falsifikation](flow-learning-motivation-carbon-deep-dive.md) (Gemini Carbon High, 44 Quellen, rev. nach Claude & Codex) — Briefings 2, 5 und 6 inkl. KVT-Vermessung, Kernel-Audit und repariertem Prüfdesign.
5. [Pilotprotokoll: Flow, Neugier und autonomes Wissenswachstum](flow-learning-motivation-pilot-protocol.md) — Stand der Schritte (a)–(c): `zam-academy`-Klärung, Einordnung der Offline-Diagnosen A1–A5 sowie das handgeschriebene 8-Paar-Pilotpaket (*Funktionen* & *Optik*).
6. [Konzept (Runde 4): Bildgeführtes Flow-Lernen mit dem Agenten als Host und MCP App](flow-agent-host-mcp-app-concept.md) — Paradigmenwechsel weg von einer starren Lern-App hin zum flexiblen (auch audio-visuellen) Gespräch mit dem Host-Agenten über lehrplan-nahe Bild-Haken in einer ZAM MCP App (`ui://zam/discover`), inkl. 7 Review-Fragen für andere Agenten.

---

## 1. Tragfähige Kernthese nach fünf Perspektiven

Die Ausgangsintuition des Owners — *Gewohnheit allein reicht nicht; echtes Wissenswachstum braucht einen freudvollen Sog ohne Suchtmechanik* — trägt in **drei schlanken, geprüften Bausteinen** (bewusst getrennt von noch offenen Hypothesen und Reviewer-Urteilen):

1. **Drei komplementäre Motoren ohne Pflicht-Belohnungs-Vermischung:**
   - **Gewohnheit & *Free Capacity*** (`docs/adr/2026-12-22-habit-tracker.md` auf `main`) senkt die tägliche **Startschwelle** (Floor).
   - **FSRS-6 Retention-Queue** schützt den **Bestand** (Spacing & echter Abruf).
   - **Endliche, freiwillige Entdeckungs-Episoden (Option B)** am Rand des Wissens erzeugen **Sog und Kompetenzzuwachs** — direkt neben der ehrlichen Fälligkeitsanzeige (`getSessionOffer()`), ohne Wartungspflicht zu verbergen und ohne Kartenlawine.
2. **Scharfe Grenze zu Sucht-Feeds (TikTok / Infinite Feed):**
   Statt Engagement/Verweildauer, Passivität, variabler Reizlotterie, Cliffhangern und entfernten Stopppunkten (Dark Flow / normative Dissoziation) erzwingen **prüfbare Guardrails (H6a–H6k)** aktive Eigenleistung, ehrliche Schließung innerhalb der Episode, einen ruhigen Stoppscreen ohne vorausgewählte Karten und echte Trennung von **Kontrollerleben** (*„Konntest du aufhören, als du wolltest?“*) und **Ermüdung**.
3. **Einfache Struktur und kuratierte Themen schlagen verfrühte Algorithmik:**
   Weder ein Bandit (Stufe 2) noch ein kurzfristiger EWMA-Schätzer (Stufe 1) tragen bei ZAMs realer Stichprobengröße. Gleichzeitig zeigen die Vermessungen auf `main` (`ef54eff3`): **256** Academy-Zellen mit **9.809 Atomen**, **0** paketübergreifenden Kanten, **73,5 %** Atomen ohne harte Voraussetzung (**93 %** bei rein deklarierten Kanten, weil **2.243** Kanten in 62 Zellen gar kein `type`-Feld tragen!) und **9.806** atom-spezifischen Lektions-URLs. Als spätere Redaktionseinheit über alle Pakete bietet sich das **Academy-Thema `(tile_id, topic_code)`** an (**1.664** Gruppen gesamt; in Mathe 8 + Physik 8 zusammen **14 Themen** statt 88 Atomen), während für den paarweisen H1-Lektions-Piloten auf Lektionsebene getestet wird (*Funktionen*: 10 Lektionen, *Optik*: 9 Lektionen).

### Bewusst getrennt als offene Hypothese (Urteil, kein Befund): *Relatedness* bei echter Lernunlust

Claude bezweifelt (ausdrücklich als Urteil markiert), dass eine rein individuelle App bei vollständiger Lernunlust allein ausreicht, weil auch reibungsarme Episoden ein Minimum an eigener Bereitschaft voraussetzen; Codex ergänzte eine optionale Zwei-Personen-Variante und hielt zugleich fest, dass eine Erklärung allein ebenfalls funktioniert. Als **offene Hypothese** (ausdrücklich *kein* empirischer Befund) bleiben zwei ranking- und trackingfreie soziale Bausteine nachgelagert vermerkt:
- ein vom Lerner ausgelöstes **„Jemandem zeigen, was ich verstanden habe“** am Stopppunkt (Claude — ausdrücklich als Urteil markiert);
- ein optionaler **Zwei-Personen-Modus auf einem Bildschirm** (*beide sagen vorher → kurzes Gespräch → der Lerner löst danach einen frischen Fall allein*; Codex, angelehnt an Peer Instruction in der Hochschul-Genetik, Smith et al., 2009 — die Motivationswirkung im Schulalltag bleibt ausdrücklich offen).

---

## 2. Gehärteter Stand: Verworfenes vs. Tragfähiges

### 2.1 Verworfen (nicht in einen ersten ADR übernehmen)

- **Persistierter „Orientierungsknoten“ (`learner_footprints` / achter Atlas-Zustand in H5):** Verletzt *„Einziger Wahrheitsort = Karte“* und Atlas Decision 1 (*„Wo nichts ist, kann man nichts vergessen“*) und begünstigt Kompetenzillusionen (Koriat, 1997; Koriat & Bjork, 2005).
- **Stochastischer Bandit (Stufe 2 / ZPDES) UND kurzfristiger EWMA-LP-Schätzer (Stufe 1) in v1:** Stufe 2 ist Over-Engineering bei kurzem Horizont (Doroudi, Aleven & Brunskill, 2019; Bassen et al., 2020); Stufe 1 liefert laut Simulation bei stabilen 70 % Leistung in **22–26 %** falsche Fortschrittssignale und in **11–18 %** falsche Stagnationsalarme. **v1 startet streng mit Baseline 0.**
- **Option C (`buried_reason = 'pacing'`):** Auf `main` trennt `getSessionOffer()` (#478) fällige Wiederholungen und Neukarten auf Studio/Mobile bereits im Sitzungslimit; zudem ignoriert `pull-forward.ts` alles außer `precondition`.
- **Numerische Wilson-Zielquoten (89,4 % / 92,1 %) und geclamptes $\tilde{y}$:** Wilsons $\text{ER} = \frac{1}{2}\operatorname{erfc}(\beta\Delta/\sqrt{2})$ schließt 50 % binäre Ratechance bereits ein; 89,4 % / 92,1 % waren eine Doppelkorrektur ohne Quelle.
- **Vorgepredigte Karriere-Nutzenhaken:** Direkt vorgepredigter Nutzen kann bei wenig zuversichtlichen Lernenden bedrohlich wirken und Leistung senken (Canning & Harackiewicz, 2015).
- **Gespeicherte Altersprofile *(Owner-Entscheidung 2026-12-26)*:** Ein einziger strenger, ruhiger Abschluss-Standard für alle ohne Altersabfrage/Altersprofil plus die direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“*.
- **Sofortiges Schemafeld `hook` über 256 Zellen & strikter `exam_relevant`-Filter:** Keine Schema-Erweiterung vor einem Hand-Piloten; `exam_relevant` fehlt in Mathe 8 komplett (0/41) und gilt in BwR 9 fast überall (44/46) — für Prüfungsfokus wählt der Lerner das Thema/die Lektion explizit.

### 2.2 Gehärtete Leitlinien für einen minimalen ersten Piloten (H1–H6 revidiert)

| ID | Gehärtete Fassung (Runde 3b) | Bewusst offen / noch zu bauen |
|---|---|---|
| **H1 (Phänomen-Haken)** | Kein Schemafeld in v1. Für den **paarweisen Within-Learner-Test** ist die Einheit die **Lektion** (*Funktionen* in Mathe 8 hat 10 Lektionen, *Optik* in Physik 8 hat 9 Lektionen): mindestens **6 Lektionspaare (12 Haken vorab geschrieben)** für einen gültigen zweiseitigen Randomisierungstest ($p_{\min} = 2/2^6 = 0{,}03125$; bei 5 Paaren bleibt das Ergebnis mit $p_{\min} = 0{,}0625$ deskriptiv). Jeder Haken trägt 1 Vorhersage + 1 Kontrastfall + 1 vollständige Auflösung (auch bei 0 gespeicherten Karten); Ablehnungsregel: Passt er nach Austausch durch ein fremdes Thema noch immer, wird er verworfen. *(Späterer Redaktionszuschnitt über alle 256 Zellen bei Bewährung: Themen-Ebene `(tile_id, topic_code)` = 1.664 Gruppen, 14 Themen in Mathe 8 + Physik 8.)* | Empirischer Vergleich: Schlagen handgeschriebene Haken neutrale gute Titel im paarweisen Test? |
| **H2 (Episoden-Flow)** | Endliche, thematisch kohärente Episode mit verpflichtendem inner-episodischem Kontrast (Brunmair & Richter, 2019). **Architekturpräzisierung:** Da `buildReviewQueue({ tokenIds })` aus `cards` liest, braucht Option B einen **eigenen kartenfreien Preview-Lesepfad** über installierte Inhalte/Übungen (ohne FSRS-Schreiben). | Kausaler Ordnungstest (geblockt vs. gemischt) zwingend auf **demselben Material** (nie neue Preview-Inhalte gegen fällige Bestandskarten vergleichen!). |
| **H3 (Challenge-Rampe)** | Einstiegswahl **„Erst ein Beispiel“** vs. **„Selbst probieren“**; mittlere Stufe als *heuristischer* Herausforderungskorridor ohne magische Prozentzahl; mindestens 1 frischer, **ungesehener** Transfer-/Erklärschritt ohne Lösung (kein Spoiler durch Stufe 1!). **Code-Grenze:** `answer-presentation.ts:390–405` zeigt bei vorhandenem `binary_choice` immer nur 2 Optionen (vor `choice_distractors`) — für echten 3er-Kontrast braucht es ein `multiple_choice`-Item oder eine eigene Preview-Übung; verzögerter Transfer auf `ph8-totalreflexion` (nur Tier 1!) braucht eine eigene Aufgabe. | Im Within-Learner-Lektionsvergleich braucht **jede Lektion eine eigene, vorab festgelegte ungesehene Transferaufgabe vergleichbarer Schwierigkeit** nach 7 Tagen (inkl. 0-Karten-Lernender). |
| **H4 (Lokal-First-Kompass)** | **Ausschließlich Baseline 0** in einem rein lesenden, deterministischen Kernel-Modul: erweiterter lokaler Hebel (`hard` + $0{,}35 \cdot \text{soft}$), Wurzelatome (`bloom_level <= 2`), Fundament-Frische ($R \ge 0{,}70$ abgeleitet), 2–3 transparente Slots (*Hunter / Dancer / Busybody*; *Dancer* über `connections`, Dual-Linsen-Differenz `schule` vs. `weltwissen` oder `token_embeddings` $0{,}72\text{–}0{,}90$, sonst ehrlich 2 Optionen). Explizite Themenwahl des Lerners hält fachfremde Exploration bei Prüfungsfokus sauber fern. | Erst wenn ein Offline-Replay auf realen Logs eine lernende Stufe 1 signifikant vor Baseline 0 sieht, darf Adaptivität ergänzt werden. |
| **H5 (Kein Schuldenberg)** | **Option B allein:** Exploration auf installierten Paketen (`installKvtTile` $\to$ 0 Karten); am Stopppunkt freie Wahl ganzer **Atome** über `takeUnits()` — **ohne Vorauswahl** und mit ehrlicher Kartenanzahl-Angabe (1 Atom $\approx$ 2–3 Karten, z. B. 3 Karten bei `m8-fu-9-anwendungen` und `ph8-totalreflexion`; **Owner-Entscheidung 2026-12-26: erst einmal einfach mit ganzen Atomen starten**). **Code-Grenze (`take.ts`):** Der `token:`-Zweig in `takeUnits()` akzeptiert nur eigene Karten mit `atom_id IS NULL` und liefert für Academy-Items still `{ cardsCreated: 0, skipped: 0 }`. Bestehende Today-Anzeige (`getSessionOffer()` auf `main`) bleibt unverändert. | Echte Einzel-Item-Aufnahme für Academy-Atome bleibt für v1 bewusst außen vor (wäre neuer Kernel-Code, nur bei realem Bedarf später). |
| **H6 (Anti-Sucht-Guardrails)** | **Elf prüfbare Invarianten H6a–H6k** als **ein einziger strenger, ruhiger Standard für alle** ohne Altersprofile (**Owner-Entscheidung 2026-12-26**): keine Engagement-Zielfunktion, harter statischer Stopp ohne Autoplay, gleichrangiges „Fertig für heute“, keine Vorauswahl, Pflicht-`resolution`, Manipulations-Blocklist, keine variable Belohnungslotterie, Anti-Bindungs-Abschluss im KI-Dialog. | Getrennte Messung von **Kontrollverlust** (*„Konntest du aufhören, als du wolltest?“*) und **Energie/Müdigkeit** mit explizitem Zähler/Nenner/Skips. |

---

## 3. Verifizierte Befunde für `zam-os/zam-academy` (unabhängig von diesem PR!)

Bei der gemeinsamen Prüfung gegen `zam-os/main` (`ef54eff3`) fielen drei konkrete Qualitätsbefunde in den Academy-Daten auf, die **unabhängig von jedem Flow-Feature** geprüft bzw. bereinigt werden sollten:

1. **Untypisierte Kanten in 62 Academy-Zellen (Claude-Fund, bestätigt & präzisiert):** Von 3.000 als `hard` gezählten Academy-Kanten auf `main` tragen **2.243 gar kein `type`-Feld** — `installKvtTile()` behandelt fehlendes `type` als `hard`. Allein in Mathematik Gymnasium 8–10 tragen 112 dieser untypisierten Kanten ein vom Importer ignoriertes `weight: 0.7`, was auf intendierte `soft`-Kanten hindeutet. Nur **757** Kanten sind explizit als `hard` deklariert (vs. 5.202 `soft`). *Präzisierung zur realen Wirkung im Code:* Eine `hard`-Kante hält **keine neue Karte zurück** (kein proaktives Gate); sie steuert (a) **`cascadeBlock` nach einer `Again`-Bewertung** (blockiert die Karte, bis ihre harten Voraussetzungen bearbeitet wurden) und (b) **was `bonusCandidates()` anbietet**. Die Prüfung in `zam-academy` lohnt sich daher unmittelbar.
2. **Fachfehler in `zam-academy:physik-realschule-8` (Helium-Fund, auf `main` bestätigt):** Zeile 1921 (`ph8-grenzwinkel-bedeutung`, `choice_distractors[1].reason`) nennt **„Beugung“** statt **„Brechung“**.
3. **Optionen- & Tier-Lücken (Helium- & Codex-Fund):** `zam-academy:bwr-realschule-9` enthält 0/92 `choice_distractors`, und bei `ph8-totalreflexion` verdeckt das vorhandene `binary_choice`-`fast_check` in `answer-presentation.ts:390–405` die kuratierten Distraktoren (alle 3 Items bleiben 2-Optionen-Fragen, 0 Tier-2-Items).

---

## 4. Repariertes Prüf- und Falsifikationskonzept (Kurzfassung)

Die früheren Überschätzungen der Offline-Logs und die Design-Vermischungen im Piloten sind korrigiert (Details in [Carbon §4](flow-learning-motivation-carbon-deep-dive.md)):

- **Bestehende Logs entscheiden A1–A5 nicht allein.** Vor jedem Lauf wird zuerst die nutzbare Zeilen-Abdeckung geprüft.
  - **A1 (rein deskriptiv, falsifiziert H2 nicht):** Ungesehene Reservierungen (`presented_at IS NULL`) ausschließen; gezeigte Versuche ohne Rating als `"unknown"` führen (kann assistierter Schritt, Skip oder expliziter Stopp sein); Timing strikt auf Sitzungen mit bekannter Uhr beschränken (Studio und Mobile loggen beide `channel = 'direct'`!).
  - **A3:** Beobachteten Erfolg gegen **FSRS-vorhergesagte Retrievability** vergleichen, Abstände aus aufeinanderfolgenden Zeitstempeln ableiten, nach Abstand/Vorkontakten/Content-Version/Thema matchen, nie erreichte Recalls berichten; Grund (`probe` vs. `mode`) erst im Opt-in-Piloten lokal mitschreiben.
  - **A4:** Erst-Reviews (`reps = 0`) ausschließen; dieselbe Kohorte morgens fälliger Bestandskarten bis Tagesende verfolgen (inkl. Tagen mit 0 erledigten Karten).
  - **A5:** Mit vollen Evaluator-Regeln (`applyTapCeiling`) replayen, Endzustand gegen gespeicherte `cards` gegenprüfen (fängt Card-Resets ab), Ausschlüsse berichten, als Schätzung kennzeichnen.
- **Kausaler Klein-Pilot ($n = 1\text{–}5$) — sauber getrennte Designs:**
  - Fixe ABAB-Wochen bleiben **deskriptiv** (kein ungültiger Permutationstest über 28 nicht-randomisierte Tage; Carryover & Tag-42-Nachlauf für B2 beachten).
  - **H1-Test (Within-Learner, Lektionsebene):** Mindestens **6 Paare** vergleichbarer Lektionen innerhalb desselben Lerners (z. B. aus *Funktionen* [10 Lektionen] und *Optik* [9 Lektionen]; vor der Auslosung erhält jede Lektion einen eigenen Haken **und** eine eigene ungesehene Transferaufgabe vergleichbarer Schwierigkeit). Die Zufallszuweisung entscheidet je Paar, welche Lektion den Haken und welche den neutralen Titel zeigt ($p_{\min} = 2/2^6 = 0{,}03125$; bei nur 5 Paaren bleibt $p_{\min} = 0{,}0625$ rein deskriptiv; Onghena & Edgington, 2005; CENT, 2015). *Nur* bei einem **Between-Learner**-Vergleich können beide Gruppen nach 7 Tagen dieselbe identische Transferaufgabe lösen — jeweils inkl. Lernender mit 0 gespeicherten Karten und separatem Ausweis fehlender Antworten.
  - **H2-Test (Ordnung statt Inhalt):** Geblockte vs. gemischte Reihenfolge wird pro Sitzung **auf demselben Material** randomisiert (nie neue Preview-Inhalte gegen fällige Bestandskarten vergleichen!).
  - **Anti-Sucht-Kontrolle (H6):** Getrennte Frage **„Konntest du aufhören, als du wolltest?“** (gleichwertiges Überspringen) neben getrennter Energie-Frage; stets **Zähler, Nenner und Skips** berichten (1/5 überschreitet bereits 15 %!).

---

## 5. Owner-Entscheidungen (Thomas, 2026-12-26)

Alle Richtungspunkte aus der Forschungsrunde sind entschieden:

1. **Zugang auf „Heute“:** **Immer** — Entdecken bleibt jederzeit direkt neben der ehrlichen Fälligkeitsanzeige (`getSessionOffer()`) zugänglich, ohne 3-Karten-Schranke.
2. **Altersprofile:** **Keine Altersprofile** (Empfehlung Claude + Codex) — ein einziger strenger, ruhiger Abschluss-Standard für alle ohne Altersabfrage, ergänzt um die direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“*.
3. **Aufnahme am Episodenende (`takeUnits()`):** **Erst einmal einfach starten** — ganze Atome mit ehrlicher Kartenzahl (~2–3 Karten/Atom) über bestehendes `takeUnits()`, kein neuer Einzel-Item-Kernel-Code in v1.
4. **Nächster Fahrplan *(freigegeben)*:**
   - **(a)** In `zam-os/zam-academy`: *Beugung/Brechung*-Fehler beheben und die 2.243 untypisierten Kanten prüfen.
   - **(b)** Auf realen lokalen DBs zählen, wie viele nutzbare Zeilen die reparierten Diagnosen A2–A5 überhaupt liefern.
   - **(c)** Kleiner Hand-Pilot auf **Lektionsebene** in *Funktionen* (Mathe 8, 10 Lektionen) und *Optik* (Physik 8, 9 Lektionen) — **mind. 6 Paare (12 Haken + 12 vorab festgelegte Transferaufgaben)** ohne Schemafeld (oder klar als deskriptiver 5-Paar-Pilot markiert; Relatedness bleibt als offene Hypothese nachgelagert/optional).
   - **(d)** Erst danach ein kompakter **ADR (auf Englisch)** mit **Baseline 0**, **Option B (inkl. kartenfreiem Preview-Lesepfad)** und **H6a–H6k**.
5. **Sprache:** Die vier Forschungsdokumente unter `docs/concepts/` bleiben auf **Deutsch** (wie `central-learning-path-*.md`); erst der spätere ADR unter `docs/adr/` wird auf **Englisch** verfasst (PR-Beschreibung auf GitHub ist auf Englisch).
6. **`dueToday`-Schock:** Auf `main` erledigt (`getSessionOffer()` seit #478); kein `buried_reason = 'pacing'` nötig.

---

## 6. Zusätzliche geprüfte Quellen aus Runde 3

Alle Quellen der Runden 1 und 2 stehen mit geprüften DOIs in den jeweiligen Einzeldokumenten; neu hinzugekommen durch das Codex-Review (am 2026-12-26 primärgeprüft):

1. **Onghena, P., & Edgington, E. S. (2005).** Customization of pain treatments: Single-case design and analysis. *The Clinical Journal of Pain*, 21(1), 56–68. <https://doi.org/10.1097/00002508-200501000-00007>
2. **Smith, M. K., Wood, W. B., Adams, W. K., Wieman, C., Knight, J. K., Guild, N., & Su, T. T. (2009).** Why peer discussion improves student performance on in-class concept questions. *Science*, 323(5910), 122–124. <https://doi.org/10.1126/science.1165919>
