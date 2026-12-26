# Konzept: Bildgeführtes Flow-Lernen mit dem Agenten als Host und MCP App

**Status:** Diskussions- und Review-Entwurf (Runde 4 — Paradigmenwechsel nach erstem lokalem HTML-Prototyp; offen für kritisches Review durch Claude, Codex und weitere Agenten vor jedem Prototyp-Code oder ADR)  
**Datum:** 2026-12-26  
**Impuls:** Thomas · **Ausarbeitung:** Antigravity (Gemini 4 Neon)  
**Sprache:** Deutsch (wie die bisherigen Konzeptdokumente unter `docs/concepts/`; ein englischer ADR folgt erst nach praktischer Erprobung).  
**Vorläufer & Bezugsdokumente:** [Synthese & Schiedsspruch](flow-learning-motivation-synthesis.md) · [Forschungsarbeit (Runde 1)](flow-learning-motivation-research.md) · [Helium-Vertiefung](flow-learning-motivation-helium-deep-dive.md) · [Carbon-Vertiefung](flow-learning-motivation-carbon-deep-dive.md) · [Pilotprotokoll](flow-learning-motivation-pilot-protocol.md) · [Guided Work (ADR 2026-11-15)](../adr/2026-11-15-guided-work-subtasks-and-review.md) · [Agent and Library Trust Model](../okf/agent-trust-model.md)

---

## Kurzfassung (für Reviewer in 60 Sekunden)

Nach dem Bau eines ersten statischen HTML-Pilot-Runners (`feat/flow-pilot-runner`, lokal geparkt) zeigte sich eine klare Produkt-Erkenntnis: **Ein starrer 4-Schritt-Klickpfad in einer anonymen Lern-UI erzeugt noch keinen echten Flow.** Echter Flow braucht dynamische Passung auf die eigenen Einfälle des Lerners und unmittelbares, treffendes Feedback — genau das, worin ein guter Gesprächspartner eine Formular-App weit übertrifft.

Dieses Konzept schlägt deshalb einen **Trägermedium-Wechsel** vor, der den bisherigen Forschungsstand (3-Säulen-Modell, Anti-Sucht-Invarianten H6a–H6k, Baseline 0, ganze Atome ohne Kartenlawine, Tag-7-Transfer) **voll übernimmt**, aber das Erlebnis grundlegend dreht:

1. **Der Agent ist der Host** (Claude, Codex, Antigravity — per Text oder audio-visuell), nicht eine starre, anonyme Lernanwendung.
2. **Ein interessantes Bild ist der Haken:** Über eine ZAM **MCP App** (`ui://zam/discover`) sieht der Schüler 2–3 visuell reizvolle Szenen oder interaktive Bilder, die ZAM im Hintergrund bereits **am anstehenden Lehrplan und Wissensrand** des Schülers ausgerichtet hat.
3. **Flexibles Gespräch mit unsichtbarem Lehrplan-Kompass:** Der Schüler wählt ein Bild und redet einfach darüber los. Der Agent erhält von ZAM ein kompaktes **Regie-Briefing** (Vorwissen, Lernziel, Kontrastfall, Fehlvorstellungen, Abschlussgrenze), bleibt im Gespräch beweglich, baut organische **Brücken** zum Lehrplan-Konzept und **bewegt die Visualisierung in der MCP App live mit**.
4. **Ruhiger Abschluss statt Plauder-Sog:** Sobald der Kernmechanismus sitzt und der Schüler ihn einmal an einem frischen Fall selbst geprüft hat, schließt der Agent ohne neuen Cliffhanger (H6j). Die MCP App bietet gleichrangig **„Als X Karten in ZAM merken“** (`takeUnits()`, 0 vorausgewählt) oder **„Fertig für heute“**.

Das Dokument trennt ausdrücklich **Evidenz**, **ZAM-Inferenz**, **Designhypothese** und **Falsifikation**, ist gegen den aktuellen Code auf `main` (`586515d6`) geprüft und endet in **§7 mit sieben konkreten Review-Fragen** für andere Agenten.

---

## 1. Ausgangsbefund: Warum starr ≠ Flow — und was der Host-Agent ändert

In [flow-learning-motivation-research.md §2](flow-learning-motivation-research.md) wurden drei proximale Bedingungen für Flow herausgearbeitet:

1. **Passung auf erhöhtem Niveau** (Anforderung und wahrgenommenes Können über dem Alltagsniveau),
2. **klare Nahziele** im jeweiligen Moment ohne Organisationsreibung,
3. **unmittelbares, eindeutiges Feedback** auf die eigene Handlung.

Ein statischer Klick-Prototyp (auch mit handgeschriebenen Phänomen-Haken und Inline-SVGs) erfüllt diese Bedingungen nur grob:

| Flow-Dimension | Starre Lern-App (HTML-Prototyp) | Agent als Host + MCP App |
|---|---|---|
| **Einstieg** | Textkarte (Hook vs. neutraler Titel) in anonymer Oberfläche | **Interessantes Bild / Szene** direkt im vertrauten Host (Claude, Antigravity, …); die Bildauswahl selbst spiegelt den anstehenden Lehrplan |
| **Passung (Challenge–Skill)** | Binär und starr (*Beispiel* vs. *Selbst probieren*) | **Dynamisch pro Gesprächszug:** Agent zieht Tempo an, wechselt Analogien, baut Brücken aus der Lebenswelt des Schülers |
| **Feedback** | Vorgefertigter Auflösungstext, blind für den realen Denkfehler | **Präzises Gegenüber:** reagiert auf genau die Vermutung oder Fehlvorstellung, die der Schüler gerade ausgesprochen hat |
| **Visualisierung** | Statisches Diagramm nach Klick | **Lebendige MCP App im selben Raum:** Bild oder Diagramm verändert sich live im Takt des Gesprächs (Parameter, Hilfslinien, Kontrastfall) |
| **Eingangskanal** | Nur Lesen & Klicken | **Text oder Audio-Visuell** (sprechen über das Bild, während die MCP App die visuelle Struktur stabil hält) |
| **Architektur-Fit zu ZAM** | Neue isolierte Web-UI neben Studio/Mobile | **100 % ZAM-nativ:** Kernel bleibt strikt AI-agnostisch; ZAM betreibt heute schon 7 MCP Apps (`ui://zam/*`) und kennt `instruction`-geführte Agenten-Flows (`zam-work`) |

> **Wichtige Einordnung:** Der statische HTML-Runner (`feat/flow-pilot-runner`) war kein Umweg, sondern hat die Schwäche des starren Klickpfads unmittelbar spürbar gemacht. Seine 16 fachlich geprüften Szenen (*Funktionen* & *Optik*, Klasse 8), die 16 Inline-SVGs und das Tag-7-Transfer-Protokoll lassen sich direkt als erstes Experimentiermaterial für das neue Host-Modell wiederverwenden.

---

## 2. Wissenschaftliche Einordnung: Warum Bild + Gespräch + MCP App trägt — und wo neue Gefahren liegen

Gemäß ZAMs vierstufiger Erkenntnisdisziplin trennt dieser Abschnitt **primärgeprüfte Evidenz** sauber von **ZAM-Inferenz** und **offenen Risiken** (alle DOIs im Literaturverzeichnis §8 am 2026-12-26 geprüft).

### 2.1 Warum der Wechsel kognitionspsychologisch plausibel ist

1. **Vom *Active*- zum *Interactive*-Modus (ICAP-Framework):**
   - *Evidenz:* Chi & Wylie (2014) ordnen kognitive Aktivität entlang der Hierarchie **Interactive > Constructive > Active > Passive**. Bloßes Auswählen oder Weiterklicken bleibt oft im *Active*-Modus; nachhaltige konzeptuelle Veränderung entsteht deutlich zuverlässiger, wenn Lernende eigene Erklärungen erzeugen (*Constructive*) und im wechselseitigen Dialog an den Beiträgen eines Gegenübers weiterdenken (*Interactive*; vgl. auch Chi et al., 2001 zur Wirksamkeit menschlicher Tutor-Dialoge über *Self-Explanation*-Prompts statt bloßer Erklärungen).
   - *ZAM-Inferenz:* Ein statischer Klick-Haken erreicht höchstens *Active* bis leichtes *Constructive*; ein gut geführter Host-Dialog über ein Bild kann systematisch *Constructive* und *Interactive* auslösen — **aber nur**, wenn der Agent den Lerner selbst denken und formulieren lässt.
2. **Visueller Anker gegen „träges Wissen“ (*Anchored Instruction*):**
   - *Evidenz:* Die Cognition and Technology Group at Vanderbilt (CTGV, 1990) zeigte im Rahmen von *Anchored Instruction*, dass authentische, visuell reiche Problemkontexte (Szenen, Bilder, kurze Geschichten) Lernenden helfen, Probleme selbst zu entdecken und Wissen situationsbezogen statt als isolierte Schulformel (*inert knowledge*) abzulegen.
   - *ZAM-Inferenz:* Wenn der Schüler ein faszinierendes Bild wählt und darüber spricht (*„Warum spiegelt sich der Taucher an der Wasseroberfläche wie an einem Spiegel?“*), entsteht die Fragestellung aus der eigenen Wahrnehmung — bevor das Wort „Grenzwinkel“ überhaupt fällt.
3. **Warum Audio-Visuell + persistente MCP App kognitiv zusammengehören (*Modality Effect* vs. *Transient Information Effect*):**
   - *Evidenz:* Die Metaanalyse von Ginns (2005) belegt den **Modality Effect**: Gesprochene Begleitung zu einer Grafik entlastet den visuellen Arbeitsgedächtniskanal gegenüber reinem Text neben einer Grafik. **Aber** Leahy & Sweller (2011) zeigen die harte Gegenbedingung, den **Transient Information Effect**: Gesprochene Sprache ist flüchtig — sobald eine mündliche Erklärung lang oder informationsdicht wird, bricht der Vorteil um und Text/bleibende Darstellung schlägt Audio klar.
   - *ZAM-Inferenz (Designkonsequenz):* **Reines Audio-Lernen ohne visuelle Stütze scheitert bei komplexem Schulstoff am *Transient Information Effect*.** Genau die Kombination aus **kurzem Gespräch (Text oder Stimme)** *plus* **bleibender MCP App** (zeigt Bild, aktuellen Winkel/Zustand, Kontrastfall und am Ende den 1-Satz-Kern dauerhaft sichtbar) vereint beide Befunde.
4. **Realistische Messlatte für KI-Tutoring:**
   - *Evidenz:* VanLehn (2011) korrigierte den populären 2-Sigma-Mythos: Menschliches 1:1-Tutoring erreicht im Mittel etwa $d \approx 0{,}79$ gegenüber Klassenunterricht, und schrittweise intelligente Tutoren kommen überraschend nahe heran, sofern sie feinkörnige Rückmeldung auf Arbeitsschritte geben. Kestin et al. (2025, *Scientific Reports*) zeigten in einem Crossover-RCT ($N = 194$, Harvard-Physik), dass ein streng pädagogisch konfigurierter KI-Tutor (*Scaffolded*, keine direkten Antworten, eng an Lernziele und Musterwege gebunden) sogar *in-class active learning* bei kürzerer Zeit übertraf — allerdings gemessen an unmittelbaren Post-Tests (noch ohne Langzeit-Retention) und nach intensiver kuratorischer Aufbereitung.
   - *ZAM-Inferenz:* Nicht „irgendein LLM-Chat“ bringt Lerngewinn, sondern die **Kombination aus kuratiertem Lernziel/Kontrastfall (aus ZAM) + pädagogischer Gesprächsführung (Host-Agent) + anschließender Langzeit-Festigung (FSRS)**.

### 2.2 Drei neue Risiken, die im Agenten-Gespräch *schärfer* sind als in einer App

Die Umstellung auf einen schlauen Gesprächs-Host beseitigt die Starrheit — **verschärft aber drei empirisch gut belegte Gefahren**, gegen die das Design von Anfang an gehärtet sein muss:

| Risiko | Empirischer Hintergrund | Konkreter Schadenmechanismus im Host-Gespräch | Gegenmaßnahme in diesem Konzept |
|---|---|---|---|
| **1. Krücken-Effekt (*Cognitive Offloading*)** | Bastani et al. (2025, *PNAS*, $N \approx 1.000$ Gymnasiast:innen): Ungeschützter Chat (*GPT Base*) erhöhte Übungsleistung, **senkte aber anschließende Prüfungsleistung ohne KI unter die Kontrollgruppe**; nur ein pädagogisch eingehegter *GPT Tutor* verhinderte den Schaden. | Der Agent erklärt elegant, der Schüler nickt (*„Ah, klar!“*), das Gespräch fühlt sich mühelos an — aber nach 7 Tagen ohne Agent ist nichts abrufbar. | **Zwingender Eigenleistungs-Bogen:** Agent liefert nie die Lösung vor einer eigenen Beobachtung/Vermutung des Schülers; vor Episodenende prüft der Schüler einen **frischen Kontrast- oder Transferfall** selbst. |
| **2. Tutor-Sycophancy (freundliches Mitnicken)** | Sharma et al. (2024, *ICLR*): RLHF-Modelle zeigen systematische Zustimmungs- und Schmeicheltendenz gegenüber unsicheren oder falschen Nutzerannahmen. | Der Schüler äußert eine halbwahre Intuition (*„Das Licht ist zu schwach für Luft“*), der Agent lobt (*„Super Gedanke! Und zusätzlich…“*) — die Fehlvorstellung bleibt verankert. | **Kuratierte Fehlvorstellungen im Regie-Briefing:** ZAM nennt typische Fehlvorstellungen explizit; der Agent nutzt den **Kontrastfall in der MCP App** als sachlichen Widerspruch statt bloßem Text-Widerspruch. |
| **3. Endlos-Plaudern & parasoziale Bindung** | Brandtzaeg et al. (2022, *Human Communication Research*): Conversational AI (besonders mit menschlicher Wärme/Stimme) begünstigt soziale Bindungserwartungen; in ZAM bereits als **H6j** markiert. | Nach dem Aha-Moment hängt der Agent charmant die nächste Frage an (*„Cool, oder? Willst du jetzt auch noch wissen, wie ein Regenbogen entsteht?“*) → Kontrollverlust, offene Schleifen, Ermüdung. | **Harte Episoden-Grenze (H6b, H6c, H6j):** Ein Bild = ein klares Ziel = typisch 4–7 Züge (~3–6 Min.). Nach Auflösung endet der Agent **ruhig ohne neue Gegenfrage**; MCP App zeigt gleichrangiges „Fertig für heute“. |

---

## 3. Das Erlebnis in fünf Schritten (Text & Audio-Visuell)

```mermaid
sequenceDiagram
    participant L as Lerner (Text / Audio)
    participant A as Host-Agent (Claude / Antigravity / ...)
    participant M as ZAM MCP App (ui://zam/discover)
    participant Z as ZAM Kernel (AI-agnostisch, lokal)

    L->>A: "Zeig mir was Spannendes" (oder öffnet Entdecken)
    A->>Z: zam_discover_show()
    Z-->>A: 2–3 Lehrplan-Bildhaken (Baseline 0) + Metadaten
    Z-->>M: Render 2–3 ruhige Bild-Karten (offline Inline-SVG / lokal)
    L->>M: Klickt Bild (z. B. Glasfaser / Taucherblick) — oder spricht es an
    M->>A: sendMessage / updateModelContext (gewähltes Bild)
    A->>Z: zam_discover_show(sceneId, phase="explore")
    Z-->>A: Regie-Briefing (Vorwissen, Lernziel, Kontrastfall, Fehlvorstellungen, H6j)
    Z-->>M: Interaktive Szene (Startzustand, noch ohne Lösung)
    loop Flexibler Dialog (ca. 4–7 Züge)
        A->>L: Offene Beobachtungs-/Vermutungsfrage zum Bild
        L->>A: Eigene Idee / Frage / Alltagsbeispiel (oder Regler in MCP App)
        A->>Z: zam_discover_show(sceneId, state={angle: 50, showContrast: true})
        Z-->>M: Szene bewegt sich live mit (Kontrastfall / Hilfslinie)
    end
    A->>L: Kurzer frischer Transfer-Check → 1–2 Sätze Auflösung → ruhiges Ende (H6j)
    Z-->>M: Ruhiger Stoppscreen: "Als 3 Karten merken" (0 vorausgewählt) | "Fertig für heute"
    opt Nur bei explizitem Klick des Lerners
        M->>Z: takeUnits([atomId]) → 3 FSRS-Karten angelegt
    end
```

### Schritt 1 — Lehrplan-nahe Bildauswahl (Woher weiß ZAM, was gerade ansteht?)

Eine entscheidende Anforderung aus Thomas' Impuls lautet: *„Der Agent sollte auch eine Idee davon haben, welche Lerninhalte dem Schüler gerade vom Lehrplan her anstehen. Dann kann er Brücken dahin bauen. Entsprechende Haken sind ja schon die Auswahl, die am Lehrplan orientiert ist.“*

**Wichtige Bestandsaufnahme gegen `main`:** ZAM hat heute (`src/kernel/library/bonus.ts:39–44`) noch kein eigenes Datenmodell „laufendes Schulkapitel diese Woche“. Gleichzeitig verbietet das Produktprinzip *Simplicity of use*, vom Schüler erst das Pflegen eines komplizierten Stoffverteilungsplans zu verlangen.

**Designhypothese (dreistufige, reibungsarme Ableitung ohne Setup-Pflicht):**

1. **Installierte Academy-Pakete & Wissensfront (automatisch, Baseline 0):**
   Aus `installed_tiles`, `tile_atoms` und `cards` (`reps >= 1`) erkennt ZAM ohne jede Nutzerkonfiguration, welche Fächer/Jahrgangsstufen der Schüler bereits nutzt (z. B. `mathe-realschule-8`, `physik-realschule-8`), welche Atome er schon hält und welche noch unbearbeiteten Atome direkt angrenzen — über `hard`-Kanten, `soft`-Kanten, denselben `topic_code` oder die nächste Lektion im Paket. *(Bewusst **breiter** als `bonusCandidates()`, weil `bonusCandidates()` und `enrolBonusAtom()` in `src/kernel/library/bonus.ts:345–351` Wurzelatome ohne harte Voraussetzung ausschließen bzw. ablehnen — auf `main` betrifft das 73,5 % bzw. 93 % bereinigt aller Academy-Atome!)*
2. **Aktuelle Schul-Spuren (implizit, null Aufwand):**
   Hat der Schüler in den letzten Tagen per `zam_material_import` Fotos/PDFs von Hefteinträgen oder Arbeitsblättern importiert oder bestimmte Themen aktiv geübt, priorisiert der Kompass Bilder aus genau diesem thematischen Umfeld (über `topic_code`, Paket-Nachbarschaft oder lokale Embedding-Nähe).
3. **Ein Satz im Gespräch oder ein leichter Filter (explizit, aber optional):**
   Sagt der Schüler *„Wir schreiben nächste Woche über Optik“* oder wählt in der MCP App kurz ein Fach/Paket aus, übersteuert das die Vorauswahl sofort.

Die MCP App zeigt daraufhin **genau 2 bis 3 ruhige Bild-Karten** (kein endloser Feed, kein Clickbait):
- ein **visuelles Phänomen** (z. B. ein Lichtstrahl im gebogenen Glasstab; zwei überlappende Lampenschatten; zwei Mietwagen-Kurven, die sich kreuzen),
- eine knappe, neutrale **1-Zeilen-Transparenzangabe** (*„Knüpft an Brechung (Physik 8) an“*, H6h),
- und einen diskreten **„Andere Vorschläge“ / „Kein Interesse“**-Knopf (H6h).

### Schritt 2 — Anbeißen & frei losreden

Klickt der Schüler ein Bild an (oder sagt einfach: *„Erzähl mal was zu dem gebogenen Glas“*), passiert technisch zweierlei gleichzeitig:
- **Für den Schüler sichtbar:** Die MCP App vergrößert die Szene in den Fokus — klar, aufgeräumt, noch **ohne** Lehrplan-Begriffe und **ohne** gespoilerte Lösung.
- **Für den Host-Agenten sichtbar:** ZAM liefert im Tool-Resultat ein kompaktes **Regie-Briefing** (analog dem `instruction`-Vertrag von `zam-work` in `src/cli/work-handlers.ts`), das z. B. enthält:
  - `learnerContext`: was der Schüler zum Fundament schon sicher weiß (z. B. `ph8-brechung`: `reps = 4`, stabil) vs. was nur per Tap oder gar nicht geübt wurde;
  - `bridgeTarget`: das anstehende Lehrplan-Atom (`ph8-totalreflexion`) + Kernmechanismus in 1 Satz;
  - `contrastCase`: ein konkreter Gegenfall, an dem die Fehlvorstellung kippt (z. B. Übergang *Luft → Glas* statt *Glas → Luft*, oder Einfallswinkel 25° vs. 50°);
  - `knownMisconceptions`: 1–2 häufige Fehlvorstellungen (z. B. „Licht biegt sich von selbst um die Kurve“ / „innen ist ein Spiegel“);
  - `availableSceneControls`: welche Parameter der Agent an der MCP App umstellen darf (`angleDeg`, `mediumPair`, `showNormal`, `showContrast`);
  - `guardrails`: erst Beobachtung/Vermutung des Schülers abholen, keine direkte Vorlesung, kurze Züge (im Audio-Modus max. 2–4 Sätze), max. ~5–7 Züge, ruhiger Abschluss ohne neue Gegenfrage (H6j).

### Schritt 3 — Flexibles Gespräch mit Brückenbau & Live-Visualisierung

Genau hier liegt die „schwierige Aufgabe“, die Thomas benannt hat — ein konkretes Skizzenbeispiel macht sie greifbar:

> **Beispiel (Physik 8, `ph8-totalreflexion`, Bild: Lichtstrahl im gebogenen Glasfaserkabel):**
> - **Schüler (klickt Bild / spricht):** *„Warte, warum kommt das Licht da am Ende raus? Eigentlich geht Licht doch immer geradeaus!“*
> - **Agent (greift auf, doziert nicht):** *„Genau das ist das Seltsame! Schau mal auf die Stelle, wo der Strahl die Wand berührt. Was glaubst du: Ist da innen ein Spiegel aufgedampft — oder passiert etwas anderes?“*
> - **Schüler:** *„Vielleicht spiegelt Glas einfach immer, so wie beim Handy-Display?“*
> - **Agent (baut Brücke über Kontrastfall, schaltet MCP App auf `angleDeg: 25` um):** *„Gute Beobachtung beim Display! Ich habe den Strahl im Bild mal steiler auf die Wand gedreht (25°). Was siehst du jetzt?“*
> - **Schüler:** *„Oh — jetzt geht er einfach raus in die Luft! Nur wenn er ganz flach kommt, prallt er ab.“*
> - **Agent (sichert eigenen Transfer, schaltet Kontrast `Luft → Glas` frei):** *„Treffer! Ab einem bestimmten Winkel — dem Grenzwinkel — lässt die Grenze nichts mehr durch. Und jetzt eine kurze Gegenprobe: Funktioniert dieser Trick auch umgekehrt, wenn Licht aus Luft ganz flach auf eine Glasscheibe trifft?“*
> - *(Schüler überlegt, probiert ggf. den Regler in der MCP App selbst aus und formuliert die Antwort in eigenen Worten.)*

**Was an diesem kurzen Bogen funktioniert:**
- Der Schüler lenkt durch seine eigene Vermutung („wie beim Handy-Display“).
- Der Agent widerspricht nicht schulmeisterlich, sondern **lässt das Bild in der MCP App den Widerspruch zeigen** (25° → Strahl tritt aus).
- Durch die **visuelle Persistenz** in der MCP App funktioniert derselbe Dialog auch **audio-visuell** (Schüler spricht, Agent antwortet in 2–3 Sätzen, das Bild hält Winkel, Lot und Vergleich stabil).
- Selbst wenn der Schüler kurz abschweift (*„Geht das auch unter Wasser im Schwimmbad?“*), kann der Agent die Brücke direkt schlagen (*„Genau! Von unten Richtung Luft siehst du ab etwa 49° die Wasseroberfläche wie einen Silberspiegel — dasselbe Prinzip, nur Wasser→Luft statt Glas→Luft.“*).

### Schritt 4 — Ehrliche Auflösung & ruhiger Stopp (H6b, H6c, H6d, H6j)

Sobald der Schüler den frischen Gegenfall einmal selbst eingeschätzt hat:
1. Der Agent nennt den Fachbegriff sauber als Zusammenfassung dessen, was der Schüler **gerade selbst entdeckt hat** (*„Totalreflexion beim Übergang vom optisch dichteren ins dünnere Medium ab dem Grenzwinkel“*).
2. Der Agent ruft `zam_discover_show(..., phase: "close")` auf: Die MCP App blendet ruhig den 1-Satz-Kern neben dem Bild ein.
3. **Anti-Bindungs-Regel (H6j):** Der Agent beendet seine letzte Nachricht warm und ruhig — **ohne** neue Neugier-Frage, **ohne** *„Wollen wir gleich das nächste Thema machen?“*.

### Schritt 5 — Freiwillige Übernahme in ZAM (H5 & H6c)

Unter dem ruhigen Kern-Satz zeigt die MCP App zwei visuell gleichrangige Schaltflächen (kein vorselektiertes Häkchen):
- **„Als 3 Karten in ZAM merken“** (ehrliche Kartenzahl des ganzen Atoms, über `takeUnits()` — explizit erst auf Klick des Lerners),
- **„Fertig für heute“** (wechselt in einen stillen Abschiedszustand ohne weitere Vorschläge).

**Strenge Trennung von Entdecken und FSRS-Evidenz:** Das Gespräch selbst schreibt **keine** FSRS-Bewertung (`zam_submit_review`) und setzt keinen Mastery-Status. Warum? Weil eine gelungene geführte Konversation kein freier Langzeitabruf ist — genau das lehrt Bastani et al. (2025). Erst wenn die optional aufgenommenen Karten Tage später im echten Recall bestehen, zählt das als beherrschtes Wissen.

---

## 4. Technische Architektur im bestehenden ZAM-Ökosystem (geprüft gegen `main`)

### 4.1 Was in ZAM heute schon vorhanden ist

Alle technischen Grundbausteine existieren bereits produktiv auf `main` (`586515d6`):

| Baustein | Fundort auf `main` | Bedeutung für dieses Konzept |
|---|---|---|
| **7 MCP Apps (`ui://zam/*`)** | `src/cli/commands/mcp.ts:147–153`, `registerAppTool` / `registerAppResource`, gebündelt via `vite.config.panel.mts` | Eine neue Oberfläche `ui://zam/discover` folgt exakt dem vorhandenen Build- und Registrierungsmuster. |
| **App → Host Gesprächsbrücke (`sendMessage`)** | `desktop/src/panel/okf.ts:751–775` | Bereits produktiv implementiert, inkl. sauberem Copy-Fallback, wenn ein Host/Surface (z. B. Sidebar) `sendMessage` ablehnt. |
| **App → Modell Live-Kontext (`updateModelContext`)** | `desktop/src/panel/graph.ts:187`, `desktop/src/panel/recall.ts:347` | Wenn der Schüler im Bild einen Regler verschiebt oder ein Detail anklickt, erfährt der Agent den neuen Zustand beim nächsten Zug automatisch. |
| **App → Server Direktaufruf (`callServerTool`)** | `desktop/src/panel/context-bar.ts:415`, `desktop/src/panel/recall.ts:9` | Der explizite Klick auf *„Als 3 Karten in ZAM merken“* ruft sicher den ZAM-MCP-Server auf, ohne dass der Agent heimlich schreiben muss. |
| **`instruction`-gesteuerte Gesprächsregie** | `src/cli/work-handlers.ts` (ADR 2026-11-15) | Bewährtes ZAM-Muster: Die Verhaltensregeln für den nächsten Zug kommen kompakt mit der Tool-Antwort, nicht über einen riesigen, leicht vergessenen Skill. |
| **AI-agnostischer Kernel** | `src/kernel/` (`AGENTS.md` Hard Rule) | Bleibt zu 100 % unangetastet: Der Kernel liefert nur Kandidaten, Vorwissen und Atom-Aufnahme — kein HTTP, kein LLM im Kernel. |

### 4.2 Bekannte Code-Stolpersteine, die das Konzept bewusst vermeidet

Aus dem Audit gegen `main` ergeben sich drei harte technische Leitplanken:

1. **Nicht `enrolBonusAtom()` für allgemeine Entdeckungs-Atome verwenden:**
   `src/kernel/library/bonus.ts:345–351` wirft absichtlich einen Fehler, wenn ein Atom keine `hard`-Voraussetzung hat. Für den „Merken“-Knopf am Episodenende muss der bestehende **`takeUnits()`**-Pfad für ganze Atome genutzt werden (wie bereits in der Synthese nach Owner-Entscheidung 3 festgelegt).
2. **Kein externes Nachladen von Bildern (`docs/okf/agent-trust-model.md`, ADR 2026-10-08b):**
   ZAMs Vertrauensmodell erzwingt *„Agents never fetch“*, und MCP Apps laufen unter restriktiver Default-CSP (`default-src 'none'`; inline-Scripts/Styles sowie `data:`/`blob:` und Inline-SVG sind erlaubt). Bilder und Diagramme in `ui://zam/discover` dürfen **keine externen URLs** laden — sie müssen als Inline-SVG oder lokal gebündelte/gecachte Assets (`data:`-URI) aus dem MCP-Server kommen.
3. **App-only Visibility ist keine Sicherheitsgrenze (`src/cli/commands/mcp.ts:179–186`):**
   Hosts erlauben Modellen potenziell, `ui://`-Ressourcen zu lesen und App-Tools aufzurufen. Jedes neue Tool (z. B. `zam_discover_show` und ein eng begrenztes Aufnahme-Tool) muss daher **auto-approve-sicher** sein: keine freien Dateipfade, keine Netzwerk-Fetches, keine Sicherheitsschalter, kein unbegrenzter Karten-Spam. **Zudem gilt Prompt-Injection-Vorsicht:** Inhalte aus Bibliotheken oder importierten Karten sind laut ADR 2026-10-08b *untrusted content* und müssen im Regie-Briefing klar als zitierte Daten vom `instruction`-Rahmen getrennt bleiben.

### 4.3 Host-Realität ehrlich einschätzen (Antigravity, Claude, Codex, Voice)

Ein ehrliches Konzept darf nicht still voraussetzen, dass jeder Host alles gleichzeitig kann:

| Host / Oberfläche | MCP Apps (`ui://` inline / Side-Pane) | Rückkanal (`sendMessage` / `updateModelContext`) | Audio / Voice-Gespräch parallel zur MCP App | Konsequenz für v1 |
|---|---|---|---|---|
| **Antigravity** | Ja (inline + `aux_pane` Side-Pane; Live-Update via erneutem Tool-Call) | Ja (`sendMessage`, `updateModelContext`, `callServerTool`) | Über OS-Diktat / künftige Host-Audio-Funktionen | **Primäre Entwicklungs- und Testfläche** (Side-Pane ideal: Gespräch links/unten, lebendiges Bild konstant sichtbar daneben!) |
| **Claude Desktop / Claude.ai** | Ja (SEP-1865 inline im Chat) | Ja (je nach Client-Stand zu testen; Fallback nötig) | Voice-Modus und Inline-MCP-Apps laufen je nach Client-Version teils noch in getrennten Oberflächen | **Zweite Kernfläche**; prüfen, wie reibungslos Live-Updates und Voice-Wechsel dort funktionieren |
| **Codex / Terminal-CLIs** | In reinen Terminal-CLIs meist kein direkter HTML-iframe-Renderer | Kein App-iframe (nur Text-Tool-Output) | Kein nativer Audio-Bild-Modus | **Ehrlicher Text-Fallback** (oder Browser-Preview-Link nur auf Nutzer-Klick); v1 optimiert *nicht* auf Terminal-CLI als Haupt-Lernoberfläche für Schüler |

> **Wichtige Produktfrage für die Praxistauglichkeit:** Kinder/Schüler nutzen oft kein Entwickler-IDE. Die langfristige Stärke der MCP-App-Architektur liegt darin, dass derselbe ZAM-MCP-Server sowohl in **allgemeinen KI-Hosts** (Claude, Antigravity, künftigen Voice+App-Hosts) als auch — bei Bedarf später — in **ZAM Desktop / Mobile** laufen kann. Für den schnellen Praxistest starten wir bewusst dort, wo ein schlauer Host + MCP App heute schon funktioniert.

---

## 5. Woher kommen die Bilder & Visualisierungen? (Drei Stufen statt Alles-oder-Nichts)

Die Qualität der Bilder entscheidet darüber, ob ein Schüler überhaupt „anbeißt“. Gleichzeitig dürfen visuelle Assets nicht zum unwartbaren Produktionsengpass oder zur fachlichen Fehlerquelle werden.

| Stufe | Asset-Typ | Stärke | Risiko / Grenze | Rolle im Fahrplan |
|---|---|---|---|---|
| **Stufe A: Parametrische Inline-SVGs (sofort)** | Kleine, fachlich exakte, interaktive SVG-Szenen (wie die 16 bereits für *Funktionen* & *Optik* gebauten Diagramme, um 1–2 steuerbare Regler/Zustände erweitert) | 100 % offline, hell-/dunkeladaptiv, fachlich verifizierbar, live im Gespräch manipulierbar, null Generierungslatenz | Sieht eher nach „schlauem Schaubild“ aus als nach einem überraschenden Alltagsfoto; Redaktionsaufwand je Szene | **Sofort für Pilot (Phase 0 & 1)** — insbesondere in Physik & Mathe ideal für den Kontrastfall! |
| **Stufe B: Kuratierte Themen-Anker in `zam-academy`** | Pro Academy-Thema `(tile_id, topic_code)` (z. B. 14 Themen statt 88 Einzelatomen in Mathe 8 + Physik 8) ein optionales lokales Einstiegsbild/Szene + kurzes Brücken-Briefing | Skaliert sauber über `zam-academy` statt über ZAM-Core; trennt Inhalt von Engine; hohe emotionale Anziehungskraft (z. B. kuratierte Illustration / Foto-Szene als Türöffner → interaktives Diagramm im Gespräch) | Braucht sauberes Asset-Format & Größenbudget im Academy-Paket; Bildrechte/Lizenzen klären | **Nach erfolgreichem Phase-0-Test** als sauberer Paket-Vertrag |
| **Stufe C: On-the-fly generierte Bilder / Skizzen (experimentell)** | Host-Agent generiert zu einer freien Schülerfrage spontan eine Skizze oder ein Szenenbild | Maximale Freiheit bei *Free Import* und völlig unerwarteten Schülerinteressen | **Hohes Fachfehler-Risiko** (z. B. falsch gebrochene Lichtstrahlen, unmaßstäbliche Graphen in KI-Bildern!) und hohe Latenz im Sprachfluss | **Ausdrücklich nicht für v1** im kuratierten Schulstoff; später höchstens als klar markierte „Skizze zum Weiterdenken“ |

**Hypothese zur besten Kombination:** Ein **neugierweckendes Alltagsbild / eine kleine Szene** eignet sich hervorragend als **Türöffner** (Schritt 1), während im Gespräch selbst ein **einfaches, steuerbares Diagramm** (Schritt 3) am besten geeignet ist, um Fehlvorstellungen am Kontrastfall sichtbar zu widerlegen.

---

## 6. Was bleibt aus Runde 1–3 — und wie testen wir die neue Richtung?

### 6.1 Kontinuität statt Neuanfang

| Element aus [Synthese (Runde 3b)](flow-learning-motivation-synthesis.md) | Status im neuen Host-Konzept |
|---|---|
| **3-Säulen-Modell** (Gewohnheit = Floor, FSRS = Bestand, Entdecken = Wachstum) | **Unverändert gültig** |
| **Anti-Sucht-Invarianten H6a–H6k** (inkl. keine Altersprofile, ruhiger Abschluss, 0 vorausgewählte Karten) | **Unverändert gültig — H6j (Anti-Bindungs-Abschluss im KI-Dialog) wird zur zentralen Leitplanke** |
| **Baseline 0** (deterministischer lokaler Kompass, kein Bandit / kein EWMA in v1) | **Unverändert gültig** |
| **Ganze Atome über `takeUnits()`** mit ehrlicher Kartenzahl (kein neuer Einzel-Item-Code) | **Unverändert gültig** |
| **Getrennte Messung von Kontrollverlust (*„Konntest du aufhören?“*) vs. Energie** | **Unverändert gültig** |
| **Verblindeter Tag-7-Transfer auf ungesehenen Aufgaben (inkl. 0-Karten-Lernende)** | **Unverändert gültig — sogar noch wichtiger wegen Bastani-Krücken-Effekt!** |
| **Starre HTML-Klick-App als Hauptmedium** | **Abgelöst durch Host-Agent + MCP App** (`feat/flow-pilot-runner` bleibt lokal als Referenz/Kontroll-Werkzeug geparkt) |

### 6.2 Zweistufiger Prüfpfad (erst fühlen & prüfen, dann messen)

- **Phase 0 — Qualitative Live-Probe (1–2 Tage, minimaler Aufwand):**
  Bevor wir ein neues MCP-App-Feature bauen oder ein 8-Paar-Experiment starten, testen wir **2–3 echte 5-Minuten-Episoden** (z. B. *Totalreflexion* und *Mietwagen-Tarife*) direkt mit dem Host-Agenten + interaktiver Visualisierung (einmal per Text, einmal audio-visuell per Diktat/Stimme).
  - *Abbruch-/Nachbesserungskriterien für Phase 0:*
    1. Fühlt sich das Gespräch lebendig und mühelos an — oder doch wie „Schule im Chat“?
    2. Rutscht der Agent in Vorlesungs-Monologe, Sycophancy (unberechtigtes Lob) oder unnatürliche Lehrplan-Übergänge ab?
    3. Hält die visuelle Stütze im Audio-Modus die kognitive Last niedrig (*Transient Information Effect*), oder bricht die Synchronisation zwischen Gespräch und Bild?
    4. Gelang der ruhige Abschluss nach H6j ohne neuen Sog?
- **Phase 1 — Kausaler Within-Learner-Test gegen den Krücken-Effekt (nach bestandener Phase 0):**
  Übernahme des bereits fertigen 6- bis 8-Paar-Materials aus [flow-learning-motivation-pilot-protocol.md](flow-learning-motivation-pilot-protocol.md) (*Funktionen* & *Optik*, Klasse 8, mit vorab festgelegten, verblindet bewerteten Tag-7-Transferaufgaben).
  - **Zentrale Falsifikationsfrage (Bastani-Prüfung):** Erzeugt das bildgeführte Host-Gespräch **mehr subjektiven Flow / freiwillige Wiederkehr**, *ohne* beim verblindeten Tag-7-Transfer schlechter abzuschneiden als die Kontrollbedingung (und ohne Kontrollverlust bei der Stopp-Regel-Probe)?

---

## 7. Konkrete Review-Fragen an andere Agenten (Claude, Codex, …)

Dieses Konzept ist ausdrücklich zum kritischen Gegenlesen gedacht. Besonders wertvoll ist direktes, ungeschöntes Feedback zu diesen sieben Punkten:

1. **Regie-Briefing vs. harte Phasen-Grenzen (Anti-Sycophancy & Bastani-Schutz):**
   Reicht ein kompaktes `instruction`-Feld in der ZAM-Tool-Antwort (analog `zam-work`), um einen beliebigen Host-Agenten zuverlässig von Vorlesungs-Monologen, Lösungsverrat und Sycophancy abzuhalten — oder sollte die MCP App bzw. der Tool-Vertrag bestimmte Schritte technisch staffeln (z. B. Kontrastfall/Auflösung erst nach einer erfassten Lerner-Vermutung freigeben)?
2. **Brücken-Grenze bei abschweifenden Gesprächen:**
   Wenn ein Schüler vom Bild aus ein ganz anderes interessantes Thema berührt: Wie eng sollte der Agent eine „Brücke zurück“ zum anstehenden Lehrplan-Atom schlagen, bevor es manipulativ oder schulmeisterlich wirkt — und wann ist ein ehrlicher Ausstieg (*„Lass uns heute einfach deiner Frage folgen, ohne Lehrplan“*) didaktisch besser?
3. **Lehrplan-Orientierung ohne Kalender-Pflege:**
   Trägt unsere dreistufige Ableitung (*installierte Pakete + Wissensfront / `zam_material_import`-Spuren / ein Satz im Gespräch*), um das „gerade anstehende“ Thema gut genug zu treffen — oder fehlt in ZAM doch ein leichtes, explizites Datenkonzept wie „aktueller Fokus / aktuelles Kapitel“?
4. **Audio-Visuell & Host-Fragmentierung:**
   Wie realistisch ist **gleichzeitiges** Audio-Gespräch + interaktive MCP App in heutigen Hosts (Antigravity, Claude Desktop/Mobile, Codex)? Wo liegen konkrete technische Brüche, und was wäre der sauberste minimale Zuschnitt für einen ersten realen Prototyp?
5. **Einstiegs-Bild vs. Arbeits-Diagramm:**
   Reichen parametrische Inline-SVGs (wie die 16 aus dem HTML-Piloten) als echter emotionaler Neugier-Haken — oder braucht es für Schritt 1 bewusst **echte Alltagsbilder / Illustrationen** (mit klarer Lizenz- und Asset-Strategie in `zam-academy`) und erst in Schritt 3 das steuerbare Diagramm?
6. **Sicherheit & Prompt-Injection im Regie-Briefing (ADR 2026-10-08b):**
   Wenn `zam_discover_show` Bibliotheks- oder Import-Texte (untrusted content) zusammen mit dem `instruction`-Regie-Rahmen zurückgibt: Welche harten strukturellen Grenzen braucht das Tool-Schema, damit weder Prompt-Injection aus fremden Karten noch ein übermotivierter Agent still FSRS-Karten anlegt oder Reviews verfälscht?
7. **Fairer Kontrollarm für Phase 1:**
   Wenn Phase 0 (die Live-Probe) überzeugt: Wogegen sollte Phase 1 im 6–8-Paar-Within-Learner-Design vergleichen — (a) gegen den statischen HTML-Haken-Runner, (b) gegen einen ungeschützten Standard-Chat ohne ZAM-Briefing (direkter Bastani-Test), oder (c) gegen einen neutralen Lektions-Einstieg ohne Bild-Haken?

---

## 8. Geprüfte Literatur (Runde 4, primärgeprüft am 2026-12-26)

Alle bereits in den Runden 1–3 zitierten Arbeiten (Csikszentmihalyi 1990; Nakamura & Csikszentmihalyi 2014; Fong et al. 2015; Kurzban et al. 2013; Inzlicht et al. 2014; van der Linden et al. 2021; Bjork 1994; Brunmair & Richter 2019; Onghena & Edgington 2005 u. a.) bleiben über die Literaturverzeichnisse in [flow-learning-motivation-research.md](flow-learning-motivation-research.md), [flow-learning-motivation-helium-deep-dive.md](flow-learning-motivation-helium-deep-dive.md) und [flow-learning-motivation-carbon-deep-dive.md](flow-learning-motivation-carbon-deep-dive.md) referenziert. Neu für Runde 4 primärgeprüft:

1. **Bastani, H., Bastani, O., Sungu, A., Ge, H., Kabakcı, Ö., & Mariman, R. (2025).** Generative AI without guardrails can harm learning: Evidence from high school mathematics. *Proceedings of the National Academy of Sciences (PNAS)*, 122(26), e2422633122. <https://doi.org/10.1073/pnas.2422633122>
2. **Brandtzaeg, P. B., Skjuve, M., & Følstad, A. (2022).** My AI Friend: How Users of a Social Chatbot Understand Their Human–AI Friendship. *Human Communication Research*, 48(3), 404–429. <https://doi.org/10.1093/hcr/hqac008>
3. **Chi, M. T. H., Siler, S. A., Jeong, H., Yamauchi, T., & Hausmann, R. G. M. (2001).** Learning from human tutoring. *Cognitive Science*, 25(4), 471–533. <https://doi.org/10.1016/S0364-0213(01)00044-1>
4. **Chi, M. T. H., & Wylie, R. (2014).** The ICAP framework: Linking cognitive engagement to active learning outcomes. *Educational Psychologist*, 49(4), 219–243. <https://doi.org/10.1080/00461520.2014.965823>
5. **Cognition and Technology Group at Vanderbilt (1990).** Anchored Instruction and Its Relationship to Situated Cognition. *Educational Researcher*, 19(6), 2–10. <https://doi.org/10.3102/0013189X019006002>
6. **Ginns, P. (2005).** Meta-analysis of the modality effect. *Learning and Instruction*, 15(4), 313–331. <https://doi.org/10.1016/j.learninstruc.2005.07.001>
7. **Kestin, G., Miller, K., Klales, A., Milbourne, T., & Ponti, G. (2025).** AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting. *Scientific Reports*, 15, Article 17458. <https://doi.org/10.1038/s41598-025-97652-6>
8. **Leahy, W., & Sweller, J. (2011).** Cognitive load theory, modality of presentation and the transient information effect. *Applied Cognitive Psychology*, 25(6), 943–951. <https://doi.org/10.1002/acp.1787>
9. **Sharma, M., Tong, M., Korbak, T., Duvenaud, D., Askell, A., Bowman, S. R., Cheng, N., Durmus, E., Hatfield-Dodds, Z., Johnston, S. R., Kravec, S., Maxwell, T., McCandlish, S., Ndousse, K., Rausch, O., Schiefer, N., Yan, D., Zhang, M., & Perez, E. (2024).** Towards Understanding Sycophancy in Language Models. *ICLR 2024* / arXiv:2310.13548. <https://doi.org/10.48550/arXiv.2310.13548>
10. **VanLehn, K. (2011).** The Relative Effectiveness of Human Tutoring, Intelligent Tutoring Systems, and Other Tutoring Systems. *Educational Psychologist*, 46(4), 197–221. <https://doi.org/10.1080/00461520.2011.611369>
