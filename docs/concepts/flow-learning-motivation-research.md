# Forschungsarbeit: Flow, Neugier und autonomes Wissenswachstum jenseits von Suchtmechaniken

**Status:** Wissenschaftlicher Diskussions- und Forschungsentwurf (Runde 1 — Erstfassung; vertieft in Runde 2 durch [Helium-Vertiefung](flow-learning-motivation-helium-deep-dive.md) und [Carbon-Vertiefung](flow-learning-motivation-carbon-deep-dive.md); nach Reviews von Claude Opus 5.6 und Codex GPT-6 gehärtet konsolidiert in [Synthese & Schiedsspruch](flow-learning-motivation-synthesis.md))  
**Datum:** 2026-12-26  
**Autor:** Antigravity (Gemini 4 Neon) · Impuls & Fragestellung: Thomas  
**Branch-Hinweis:** Entstanden auf `flow_learning_motivation_research` (Basis `e6a235f7` / v0.59). Verweise auf neuere ZAM-Entwicklungen auf `main` (v0.73–v0.74: Habit Tracker, Cleaning Plan, *Free Capacity*, Socratic Hints, >80 Academy-Pakete) sind ausdrücklich als `main`-Stand gekennzeichnet; relative Links zeigen nur auf Dateien dieses Branches.  
**Verwandte ZAM-Dokumente:** [Kognitionswissenschaftliche Hypothesenlandkarte](central-learning-path-cognitive-foundations.md) · [Bonus-Inhalte am Rand des Wissens](central-learning-path-bonus-content.md) · [Einstiegsproblem](central-learning-path-entry-problem.md) · [Choice & Auto](../adr/2026-09-27-choice-and-auto-learning-modes.md) · [Knowledge Atlas](../adr/2026-10-13-knowledge-atlas.md) · [ZAM Academy](../adr/2026-10-19-zam-academy-cells.md) · `docs/adr/2026-12-22-habit-tracker.md` (`main`) · `beliefs/free-capacity/README.md` (`main`)

---

## Methodische Vorbemerkung

Diese Arbeit übernimmt die in [central-learning-path-cognitive-foundations.md](central-learning-path-cognitive-foundations.md) und [central-learning-path-status.md](central-learning-path-status.md) festgelegte erkenntnistheoretische Disziplin von ZAM:

1. **Keine Quelle ohne Primärprüfung.** Alle im Literaturverzeichnis geführten Arbeiten, Autorenschaften, Jahreszahlen, Zeitschriften, Seitenzahlen und DOIs wurden am 2026-12-26 gegen Primärdaten geprüft.
2. **Vier-Ebenen-Trennung.** Wo wissenschaftliche Befunde auf ZAM bezogen werden, trennt dieser Text ausdrücklich zwischen **Evidenz** (was mit wem und welchem Endpunkt untersucht wurde), **ZAM-Inferenz** (welcher ungeprüfte Übertragungsschritt darin liegt), **Gestaltungshypothese** (keine fertige Produktspezifikation) und **Falsifikation** (woran sich ein Scheitern erkennen ließe).
3. **Werte- und Evidenzentscheidungen bleiben unterscheidbar.** ZAM hat bereits explizite Wertegrenzen gezogen (kein Besitz-Framing, keine Punkte, keine Streaks, keine Schuldmechaniken; „Useful, not sticky“). Empirie stützt viele dieser Grenzen, ersetzt aber keine normativen Entscheidungen.

---

## 1. Abstract & Problemstellung: Warum Gewohnheit und FSRS-6 allein nicht reichen

Die wohl härteste Engstelle beim nachhaltigen Lernen ist nicht die Verfügbarkeit von Stoff und nicht einmal der optimale Wiederholungsalgorithmus, sondern **Motivation — genauer: das Verhältnis aus erlebter Mühe, innerer Anziehungskraft und freiwilligem Dranbleiben**.

ZAM adressiert bisher zwei tragende Säulen dieses Problems — und stößt genau an der Grenze zwischen ihnen auf eine offene Lücke:

1. **Gewohnheit & *Free Capacity* (`main`, v0.73–v0.74: Habit Tracker & Cleaning Plan):** Implementation Intentions („Wenn X, dann Y“; Gollwitzer, 1999) und niedrige Einstiegshürden (3-Minuten-Kurzform, kein Streak-Zwang) senken die tägliche Aktivierungsenergie. Doch die Gewohnheitsforschung zeigt auch klare Grenzen: In der Feldstudie von Lally et al. (2010) brauchte die Automatisierung einer neuen Alltagsgewohnheit im **Median 66 Tage**, bei einer Spannweite von **18 bis 254 Tagen** — wobei komplexere Tätigkeiten deutlich langsamer automatisierten und ein Teil der Teilnehmenden gar kein stabiles Plateau erreichte. Zudem sind Gewohnheiten stark kontextgebunden und brechen bei Alltagswechseln (Ferien, Krankheit, Jobwechsel) leicht ab (Wood & Rünger, 2016). Vor allem aber sichert eine Gewohnheit primär den **Boden (Floor)** — das Anfangen an einem gewöhnlichen Dienstag —, nicht das **begeisterte, schnelle Wachsen** eines Wissensnetzes.
2. **FSRS-6 Retention-Queue (Kern von ZAM):** Spaced Repetition schützt bestehendes Wissen hocheffizient gegen das Vergessen. Psychologisch fühlt sich eine fällige Wiederholungs-Queue jedoch häufig wie **Wartungsschuld** an („24 Karten offen“): notwendig, nützlich, aber als „Ich-muss“-Aufgabe (*have-to*) anfällig für subjektive Erschöpfung und Aufschieben (Inzlicht, Schmeichel & Macrae, 2014).

Dem steht die Ausgangsidee des Owners gegenüber:

- **Schnelles Netzwachstum:** Je mehr Knoten ein persönliches Wissensnetz trägt, desto leichter findet neues Wissen Halt („desto mehr kann darin hängen bleiben“).
- **Flow als Energieträger:** Im Flow sinkt die empfundene Mühe, und die Energie trägt länger.
- **Der richtige „Haken“:** Algorithmen wie bei TikTok oder Facebook finden präzise, wofür ein Mensch Aufmerksamkeit spendiert. Lässt sich ein verwandtes Such- und Anpassungsprinzip nutzen, um Lernende durch den Dschungel der Lerninhalte in echten Flow zu führen — **ohne** in Abhängigkeit, Kontrollverlust und Willenlosigkeit abzurutschen, sondern in **Wachstum mit Freude**?

Diese Forschungsarbeit weitet den Blick über sechs Disziplinen — **Flow-Psychologie & Neurophysiologie**, **Kognitive Lernforschung**, **Schema- & Netzwerk-Neurowissenschaft**, **Motivations- & Interessenforschung**, **Sucht-, Dissoziations- & Recommender-Ethik** sowie **Algorithmische Neugierforschung (Learning Progress / Information Foraging)** —, um die tragfähigen Zusammenhänge von gefährlichen Analogien zu trennen.

```mermaid
flowchart LR
    subgraph S1["Säule 1: Gewohnheit (besteht auf main)"]
        H["Alltags-Cue + Kurzform\n(Free Capacity)"] --> Floor["Senkt Startschwelle\n(Floor / Kontinuität)"]
    end
    subgraph S2["Säule 2: Retention (Kern von ZAM)"]
        FSRS["FSRS-6 + Active Recall\n+ Prereq-Reaktivierung"] --> Keep["Schützt Bestand\n(Langzeitgedächtnis)"]
    end
    subgraph S3["Säule 3: Flow & Neugier (Forschungsfeld)"]
        Hook["Phänomen-Haken +\nLearning-Progress-Kompass\nam Outer Fringe"] --> Growth["Erzeugt Sog & Freude\n(schnelles Netzwachstum)"]
    end
    Floor -->|"bringt ins System"| Keep
    Floor -->|"bringt an den Rand"| Growth
    Growth -->|"selektive Übernahme\n(ohne Kartenlawine)"| Keep
    Keep -->|"größeres Fundament =\nbreiterer Outer Fringe"| Growth
```

---

## 2. Tiefenanalyse der Flow-Forschung: Was Flow wirklich ist — und wo die Mythen beginnen

### 2.1 Struktur des Flow-Konzepts: Bedingungen statt bloßer Symptome

Csikszentmihalyi (1990) sowie Nakamura & Csikszentmihalyi (2014) unterscheiden zwischen den **proximalen Bedingungen (Antecedents)** und dem **Erleben (Phenomenology)** von Flow:

- **Proximale Bedingungen:**
  1. Eine wahrgenommene **Passung zwischen Anforderung und eigenem Können** — entscheidend dabei ist die Erweiterung durch das *Experience Fluctuation Model* von Massimini & Carli (1988): Niedrige Anforderung bei niedrigem Können erzeugt **Apathie**, nicht Flow. Flow entsteht erst, wenn **sowohl wahrgenommene Herausforderung als auch wahrgenommene Fähigkeit über dem persönlichen Durchschnitt** liegen.
  2. **Klare Nahziele** (*clear proximal goals*): Der Mensch weiß im jeweiligen Moment genau, was als Nächstes zu tun ist — ohne jedes Mal mühsam organisieren oder entscheiden zu müssen.
  3. **Unmittelbares, eindeutiges Feedback**: Die Handlung selbst meldet sofort zurück, ob man auf dem richtigen Weg ist.
- **Erlebensmerkmale:** Verschmelzung von Handlung und Bewusstsein, hochfokussierte Konzentration, Gefühl der Handlungsfähigkeit/Kontrolle (*sense of control*), Rückgang von Selbstbeobachtung und sozialer Befangenheit, verändertes Zeiterleben sowie ein **autotelisches Erleben** (die Tätigkeit trägt ihren Wert in sich).

**Kritische Relativierung durch die Metaanalyse:** Populäre Zusammenfassungen verkürzen Flow oft auf die Gleichung „Challenge = Skill → Flow“. Die Metaanalyse von Fong, Zaleski & Leach (2015; 28 Studien, 34 Stichproben, $N = 9.620$) zwingt zu größerer Nüchternheit:

- Über alle Studien hinweg liegt der Zusammenhang zwischen Challenge–Skill-Balance und Flow bei **Fisher’s $z = 0{,}52$** (95 %-KI [0,38; 0,62], entspricht ca. $r \approx 0{,}48$).
- Wird Challenge–Skill-Balance jedoch sauber als **getrenntes Konstrukt** und nicht als Teilskala desselben Flow-Fragebogens gemessen, sinkt der Zusammenhang auf **$z = 0{,}30$** (gegenüber $z = 0{,}75$ bei Skalenüberlappung).
- In **Arbeits- und Bildungskontexten** fällt der Effekt deutlich schwächer aus (**$z = 0{,}32$**) als in der **Freizeit** (**$z = 0{,}73$**).
- Der Zusammenhang mit intrinsischer Motivation liegt bei $z = 0{,}32$. **Klare Ziele** und **Kontrollerleben** sind als Antezedenzien mindestens ebenso tragend wie die bloße Schwierigkeitsbalance.

Auch die systematische Übersichtsarbeit von Perttula et al. (2017) zu Flow im spielbasierten Lernen bestätigt: Flow korreliert häufig positiv mit wahrgenommenem Lernen und Engagement, ist aber in Lernkontexten **fragil** und bricht bei unklaren Zielen, verzögerter Rückmeldung oder überfordernder Benutzeroberfläche sofort weg.

### 2.2 Das Paradox von „geringerer Mühe“ und „längerer Energie“

Die Intuition des Owners — *„Wenn man im Flow ist, sinkt die Mühe, die man bei der Tätigkeit empfindet und die Energie bleibt länger erhalten“* — trifft einen realen, aber neurophysiologisch **subtilen** Sachverhalt:

1. **Flow ist physiologisch KEINE Entspannung und KEINE geringe kognitive Last.**
   - de Manzano et al. (2010) zeigten beim Klavierspielen, dass Flow mit **erhöhter sympathischer Aktivierung** (höherer Herzrate/Blutdruck, tieferer Atmung) bei gleichzeitiger Aktivierung des *M. zygomaticus major* (positiver Affekt) einhergeht — also ein Zustand **hoher, aber positiv getönter Anspannung ohne Stress-Abwehr**.
   - Peifer et al. (2014) fanden unter experimentellem Stress eine **umgekehrte U-Kurve** zwischen physiologischer Aktivierung (Cortisol, sympathische Aktivierung) und Flow-Erleben, begleitet von parasympathischer Modulation: Sowohl Unterforderung als auch Überlastung zerstören Flow.
   - Das neurokognitive Modell von van der Linden, Tops & Bakker (2021a, 2021b) verbindet Flow mit einer **optimalen phasischen Aktivität des Locus-Coeruleus-Noradrenalin-Systems (LC-NE)** — hohe aufgabenbezogene Signalstärke ohne überbordendes tonisches „Ausbeuten/Abschweifen“ — sowie einer **Herunterregulierung selbstbezogener Netzwerke** (*Default Mode Network*, innerer Kritiker, Grübeln über eigene Bewertung).
2. **Warum die subjektive Mühe trotzdem sinkt:**
   - Nach dem **Opportunity-Cost-Modell mentaler Anstrengung** (Kurzban et al., 2013) signalisiert das Gefühl von „Mühe“ nicht primär leere Energietanks im Gehirn, sondern die **Opportunitätskosten**: den inneren Widerstand gegen eine Aufgabe, während attraktivere Alternativen um dieselben exekutiven Ressourcen konkurrieren.
   - Das **Prozessmodell der Selbstkontrolle** (Inzlicht, Schmeichel & Macrae, 2014) ergänzt: Erschöpfung entsteht vor allem bei erzwungenen **„Have-to“-Zielen** (Selbstkontrolle gegen eigene Impulse). Wandelt sich eine Tätigkeit zu einem selbstgewählten **„Want-to“-Ziel**, verschwindet der innere Konflikt — die subjektive Anstrengung fällt ab, **obwohl das Gehirn objektiv intensiv arbeitet**.
3. **Warum die Energie länger trägt — und wann sie dennoch endet:**
   - Ryan & Frederick (1997) zeigen für das Konstrukt der **subjektiven Vitalität** (*subjective vitality*), dass autonom getragene, kompetenzwirksame Tätigkeiten das Erleben verfügbarer Energie stärken oder erhalten, während kontrollierte, fremdbestimmte Anstrengung Vitalität schnell aufzehrt.
   - **Grenze:** Flow macht den Menschen nicht unermüdbar. Da Flow selbstbezogene Warn- und Zeitwahrnehmung dämpft, kann eine ungebrochene Flow-Phase ohne Ausstiegspunkt in plötzliche Erschöpfung danach umschlagen — ein weiterer Grund, warum ein Lernwerkzeug **klare Episodenenden** braucht.

### 2.3 Der zentrale Zielkonflikt für ZAM: Flow versus *Desirable Difficulties*

An dieser Stelle scheitern viele naive EdTech-Konzepte. Die kognitive Lernforschung dokumentiert eine **echte Spannung** zwischen unmittelbarem Wohlfühl-Flow und langfristiger Behaltensleistung:

- **Desirable Difficulties (Bjork, 1994):** Gerade wirksame Lernmethoden — aktiver freier Abruf (*retrieval practice*), zeitliche Verteilung (*spacing*) und Mischen verwandter Aufgabentypen (*interleaving*) — machen den Moment des Lernens **schwieriger und unflüssiger**, erzeugen aber stärkere Langzeitspuren.
- **Misinterpreted-Effort-Effekt:** Lernende lesen empfundene Mühe systematisch falsch als Zeichen von „Ich lerne schlecht“ (Kirk-Johnson, Galla & Fraundorf, 2019). In einer kontrollierten Hochschulstudie (Physik) lernten Studierende in aktiv-kognitiven Einheiten messbar **mehr**, *fühlten* sich aber weniger kompetent und bevorzugten die passiv-flüssige Vorlesung (Deslauriers et al., 2019).
- **Task-Switching-Kosten vs. thematische Absorption:** ZAMs FSRS-Queue mischt fällige Karten domänenweise (`interleave`, siehe [cognitive-foundations §4.3–4.4](central-learning-path-cognitive-foundations.md)). Während Interleaving *innerhalb* verwandter Unterscheidungsaufgaben gut belegt ist, erzeugt häufiges Springen zwischen unverbundenen Themenfeldern (Physik → Französisch → Geschichte) klassische **Task-Switching-Kosten** (Monsell, 2003) und zerstört die mentale Einbettung, die Flow überhaupt erst ermöglicht.

**Wo treffen sich Flow und effektives Lernen dennoch?** Drei unabhängige Forschungslinien konvergieren auf einen **schmalen optimalen Schwierigkeitskorridor**:

| Modell / Befund | Kernresultat | Übertragbarkeit & Grenze |
|---|---|---|
| **Region of Proximal Learning (RPL)** (Metcalfe & Kornell, 2005) | Lernende lenken Lernzeit bevorzugt auf Items knapp *jenseits* des aktuell Gekonnten und brechen ab, wenn die geschätzte Lernrate stagniert. | Gilt für selbstgesteuertes Lernen, setzt aber brauchbare Metakognition voraus (die bei Novizen oft verzerrt ist). |
| **Goldilocks-Effekt** (Kidd, Piantadosi & Aslin, 2012) | Aufmerksamkeit zeigt eine umgekehrte U-Kurve über statistischer Komplexität/Überraschung: Weder zu vorhersagbar noch zu chaotisch hält Blick und Interesse. | Ursprünglich an Säuglingen mit visuellen Sequenzen gezeigt; strukturelle Analogie zu kognitiver Komplexität, kein direkter Nachweis für Schulstoff. |
| **85 %-Regel für optimales Lernen** (Wilson et al., 2019) | Für eine breite Klasse binärer, gradientenbasierter Lernmodelle maximiert eine Erfolgsrate von **~85 %** (~15,87 % Fehler) die Lerngeschwindigkeit. | Mathematisch-theoretische Herleitung mit empirischen Beispielen; **keine** magische Konstante für jede menschliche Aufgabe (komplexe Transferaufgaben oder offene Erklärungen folgen anderen Dynamiken). |

**ZAM-Schlussfolgerung aus Abschnitt 2:**
Ein Lernwerkzeug darf **nicht** versuchen, *jede einzelne Sekunde* (insbesondere freien Langzeitabruf) maximal flüssig und reibungsfrei zu machen — sonst züchtet es Kompetenzillusionen. Gleichzeitig ist eine kalte, thematisch zerhackte Fehlerwand der sicherste Flow-Killer. Die Brücke liegt in der **Unterscheidung von Phasen und einer kalibrierten Challenge-Rampe**: Niedrigschwelliger, hoch-interaktiver Einstieg mit unmittelbarem Feedback (wie in ZAM Academy und Choice/Auto) baut das lokale Können und den Kontext auf; erst *innerhalb* dieser stabilen thematischen Episode steigt die produktive Herausforderung bis zum generativen Abruf.

---

## 3. Das Wissensnetz als Wachstumsbeschleuniger: „Je mehr Knoten, desto mehr bleibt hängen“

Die zweite Grundthese des Owners — ein größeres Wissensnetz erleichtere das Hängenbleiben neuer Inhalte und erlaube schnelleres Wachstum — ist kognitions- und neurowissenschaftlich **stark unterfüttert**, enthält aber zwei wichtige Randbedingungen, die über Erfolg oder Scheitern entscheiden.

### 3.1 Schema-Assimilation und beschleunigte Konsolidierung

Bereits Ausubel (1968, S. vi) formulierte den klassisch gewordenen Leitsatz: *„The most important single factor influencing learning is what the learner already knows. Ascertain this and teach him accordingly.“* Die moderne Gedächtnisneurowissenschaft liefert dafür konkrete Mechanismen:

- **Tse et al. (2007, *Science*):** Im Tiermodell (Ratten, Geschmacks-Orts-Assoziationen) verkürzte ein bereits etabliertes mentales **Schema** die Konsolidierung neuer, schemakongruenter Gedächtnisinhalte von Wochen auf **unter 48 Stunden** (schnelle Unabhängigkeit vom Hippocampus).
- **SLIMM-Modell (van Kesteren et al., 2012):** Neues Wissen wird über zwei komplementäre Pfade eingespeichert: Ist ein neuer Inhalt mit bestehenden kortikalen Schemata verknüpft (**Resonanz**), beschleunigt der mediale präfrontale Kortex (mPFC) die direkte kortikale Integration; völlig isolierte Neuheit benötigt dagegen aufwendige, langsame Konsolidierung über den medialen Temporallappen (MTL).
- **Brod, Werkle-Bergner & Shing (2013):** Die entwicklungsneurowissenschaftliche Übersicht bestätigt den massiven Vorteil von Vorwissen über die gesamte Lebensspanne — nennt aber zugleich die **Kehrseite**: Ungenaue oder starre Schemata erzeugen **Schema-induzierte Fehlgedächtnisse** und proaktive Interferenz, wenn neue Informationen vorschnell in alte Muster gepresst werden.

### 3.2 Netzwerktopologie: Nicht nur die eigenen Knoten, sondern auch die angebotene Nachbarschaft

- **Struktur mentaler Netze (Siew, 2019):** Bei Psychologie-Studierenden korrelierten kompaktere, besser vernetzte Concept Maps (kürzere mittlere Pfadlängen) mit besseren Quizleistungen (Details und Grenzen bereits in [cognitive-foundations §5](central-learning-path-cognitive-foundations.md)).
- **Eine überraschende Nuance aus Hills et al. (2009):** Wer annimmt, frühes Wissen wachse rein nach „Wer schon viele Knoten hat, zieht neue an“ (*Preferential Attachment*), übersieht den Gegenbefund von Hills et al. (2009) zur frühen semantischen Netzwerkentwicklung (130 früh erworbene Nomen bis 30 Monate). Dort schlug **Preferential Acquisition** sowohl *Preferential Attachment* als auch *Lure of the Associates*: Neue Begriffe wurden nicht primär gelernt, weil sie an besonders populäre *bereits bekannte* Wörter andockten, sondern weil sie in der **angebotenen Lernumgebung** dicht vernetzt und kontextuell gut eingebettet waren.
  - **ZAM-Bedeutung:** Es kommt nicht nur darauf an, wie viele Knoten der Lerner schon besitzt, sondern auch darauf, **wie gut kuratiert und verknüpft der unmittelbar sichtbare Ausschnitt der Lernumgebung** (ZAM Atlas, rote Fäden, Academy-Kontexte, Bonus-Brücken) präsentiert wird!

### 3.3 Die positive Rückkopplung zwischen Vorwissen, Neugier und Gedächtnis

Besonders brisant für ZAM ist die Verbindung von Netzgröße und Neugier:

1. **Der wachsende „äußere Rand“ (*Outer Fringe*):** Nach Loewensteins Information-Gap-Theorie (1994) und der empirischen Bestätigung durch **Wade & Kidd (2019)** steigt epistemische Neugier mit der **metakognitiven Einschätzung, wie nahe man der Antwort bereits ist** — nicht bei totaler Ahnungslosigkeit und nicht bei voller Gewissheit. Geometrisch gesprochen: **Jeder neue Knoten im Wissensgraph vergrößert die Grenzfläche (den *Outer Fringe*) zu noch unbekannten, aber unmittelbar anschlussfähigen Nachbarknoten.** Mehr Wissen erzeugt also mehr spürbare, angenehm lösbare Wissenslücken — und damit mehr potenzielle „Haken“!
2. **Neugier öffnet das Gedächtnis sogar für Beifang:** Kang et al. (2009) zeigten, dass epistemische Neugier dopaminerge Belohnungsareale aktiviert und das spätere Erinnern verbessert. **Gruber, Gelman & Ranganath (2014, *Neuron*)** wiesen darüber hinaus nach, dass hohe Neugierzustände über die Aktivierung von SN/VTA und Hippocampus nicht nur das Erinnern der gesuchten Antwort steigern, sondern **auch das Behalten beiläufig präsentierter Zusatzinformationen** im selben Zeitfenster. Im **PACE-Framework** (*Prediction, Appraisal, Curiosity, Exploration*; Gruber & Ranganath, 2019) entsteht dieser Lernverstärker genau dann, wenn ein Vorhersagefehler als **bewältigbar und wertvoll** bewertet wird (*Appraisal*), statt als bedrohlich oder unlösbar.

### 3.4 Die zwei Fallen des „schnellen Netzwachstums“

Wachstum ohne Bremse kippt schnell in zwei bekannte Pathologien:

1. **Das Wikipedia-Kaninchenbau-Phänomen (Schein-Wachstum):** Schnelles Durchstöbern vernetzter Konzepte erzeugt hohe *Familiarity* (Wiedererkennungsgefühl), aber kaum stabile Abrufspuren — ohne aktives Verankern verflüchtigt sich der Großteil binnen Tagen.
2. **Die FSRS-Kartenlawine (Wachstums-Bestrafung):** Wenn jeder entdeckte Knoten in ZAM sofort als reguläre FSRS-Pflichtkarte mit Fälligkeit morgen angelegt wird, bestraft ZAM ausgerechnet hohe Neugier: Wer heute im Flow 30 spannende Konzepte entdeckt, steht übermorgen vor einer erdrückenden Wartungswand. **Schnelles Netzwachstum braucht deshalb eine saubere Architektur-Grenze zwischen „entdecktem Orientierungsknoten“ und „verbindlich eingeplanter Erinnerungskarte“** (siehe Hypothese H5 in Abschnitt 6).

---

## 4. Die Anatomie des „Hakens“: Warum TikTok in Willenlosigkeit führt — und wie Wachstum mit Freude entsteht

Die zentrale Frage des Owners berührt einen ethisch und psychologisch hochsensiblen Kern: *Wenn TikTok und Facebook Algorithmen nutzen, um Aufmerksamkeit zu binden — was unterscheidet einen heilsamen Lern-Haken fundamental von einer Suchtmaschine?*

Die Literatur aus Suchtforschung, Human-Computer Interaction (HCI), Motivationspsychologie und Recommender-Theorie zeichnet eine erstaunlich scharfe Grenze. Es geht **nicht** um „Algorithmus ja oder nein“, sondern um **vier strukturelle Gegensätze**.

### 4.1 Warum Social-Media-Feeds in Abhängigkeit und Willenlosigkeit kippen

1. **Dark Flow & normative Dissoziation statt echtem Flow:**
   - Dixon et al. (2018, 2019) prägten am Beispiel von Spielautomaten den Begriff **„Dark Flow“**: ein tranceartiges Versinken, das äußerlich der Zeitvergessenheit im Flow ähnelt, aber auf **Flucht, Betäubung und geringer kognitiver Eigenleistung** beruht und eng mit depressiver Vermeidung korreliert — nicht mit Kompetenzwachstum.
   - **Baughan et al. (2022, *CHI*)** untersuchten dieses Phänomen direkt auf Social Media (*„I Don’t Even Remember What I Read“*): Designmuster wie **Infinite Scroll, Autoplay und das Entfernen natürlicher Stopppunkte** induzieren **normative Dissoziation** — Nutzende verlieren Zeitgefühl und Erinnerung an das Gelesene und berichten anschließend von Reue statt Bereicherung.
   - **Lukoff et al. (2018, 2021, *CHI*)** zeigen für Smartphones und YouTube: Empfehlungs-Feeds und Autoplay erodieren gezielt das **Sense of Agency** (das Erleben eigener Handlungsurheberschaft). Sinnvoll erlebte Nutzung entsteht dagegen, wenn Nutzende mit eigener Absicht handeln und Design-Mechanismen ihre Kontrolle stützen statt unterlaufen.
2. **Entkopplung von *Wanting* und *Liking* (Incentive Sensitization):**
   - Nach **Berridge & Robinson (2016)** werden *Wanting* (dopaminerg getriebener Handlungsimpuls / Anreizsalienz) und *Liking* (tatsächliche hedonische Freude/Erfüllung) von getrennten neuronalen Systemen getragen. Variable, unvorhersagbare Belohnungen im Feed sensibilisieren das **Wanting-System** — der Finger wischt weiter, **selbst wenn das Liking längst abgeflacht ist**. Genau das erlebt der Mensch subjektiv als **Willenlosigkeit**.
3. **Ausbeutung ungeschlossener D-Typ-Neugierschleifen:**
   - **Litman (2008)** unterscheidet zwei qualitativ verschiedene Faktoren epistemischer Neugier:
     - **Interest-Type (I-Typ):** lustvolle, offene Freude am Entdecken neuer Ideen (*„Wie faszinierend — ich will mehr darüber erfahren!“*).
     - **Deprivation-Type (D-Typ):** ein drängendes, teils unangenehmes Spannungsgefühl, eine konkrete Informationslücke schließen zu *müssen* (*„Ich kann nicht aufhören, bis ich das weiß!“*).
   - Clickbait, Cliffhanger und endlose Feeds bewaffnen **D-Typ-Spannung**, ohne je echte epistemische Sättigung herzustellen: Bevor eine Frage wirklich verstanden ist, öffnet der nächste Clip drei neue Reize.
4. **Fehlausgerichtete Zielfunktion (System 1 gegen System 2):**
   - **Kleinberg, Mullainathan & Raghavan (2024; zuerst EC ’22)** formalisieren das fundamentale Problem von Engagement-Algorithmen: Menschen haben inkonsistente Präferenzen zwischen impulsivem **System 1** (sofortige Reizbefriedigung) und reflektiertem **System 2** (langfristige Werte, Ziele, Selbstachtung). Ein Algorithmus, der kurzfristige Klicks und Verweildauer maximiert, lernt mathematisch zwangsläufig, **System-1-Impulse gegen System-2-Ziele auszuspielen** — und verwechselt dabei gezeigtes Verhalten („hat 40 Minuten gescrollt“) fälschlich mit echtem Wollen.
5. **Obsessive statt harmonische Leidenschaft:**
   - Das **Dualistische Modell der Leidenschaft** von **Vallerand et al. (2003)** bringt den Unterschied psychologisch auf den Punkt:
     - **Obsessive Leidenschaft (OP)** entsteht aus kontrollierter, äußerlich oder ich-bezogen unter Druck gesetzter Bindung → zwanghaftes Weitermachen, innerer Konflikt mit anderen Lebensbereichen, Schuldgefühle beim Aufhören, langfristig Erschöpfung.
     - **Harmonische Leidenschaft (HP)** entsteht aus autonomer Integration der Tätigkeit ins Selbst → sagt **echten Flow**, positiven Affekt **und** die Fähigkeit voraus, **jederzeit frei und ohne Reue aufzuhören**!

### 4.2 Was einen gesunden „Haken“ beim Lernen ausmacht

Ein heilsamer Lern-Haken ist kein Köder, der den Willen aushebelt, sondern ein **Resonanzpunkt, der freie Neugier weckt und in eigene Kompetenz überführt**:

1. **Der Übergang vom situativen Haken zum eigenen Interesse (Hidi & Renninger, 2006):**
   Im **Vier-Phasen-Modell der Interessenentwicklung** beginnt neues Interesse fast immer von außen gestützt:
   - **Phase 1 — Ausgelöstes situatives Interesse (*Triggered Situational Interest*):** genau das ist der „Haken“! Auslöser sind kognitive Inkongruenz, ein überraschendes Alltagsphänomen, persönliche Relevanz, ein konkretes Rätsel oder eine greifbare Anwendung.
   - **Phase 2 — Aufrechterhaltenes situatives Interesse (*Maintained Situational Interest*):** fokussierte Aufmerksamkeit über eine zusammenhängende Episode hinweg, gestützt durch Sinnhaftigkeit, aktive Beteiligung und klare Struktur.
   - **Phase 3 — Aufkeimendes individuelles Interesse:** der Lernende stellt eigene Fragen, knüpft selbstständig an gespeichertes Wissen an und sucht das Thema wieder auf.
   - **Phase 4 — Gut entwickeltes individuelles Interesse:** dauerhafte, selbsttragende Motivation, die auch bei Rückschlägen stabil bleibt.
   *Entscheidende Einsicht:* Ein Algorithmus soll den Lernenden nicht dauerhaft in Phase 1 („immer neuer Reiz“) festhalten, sondern ihn von Phase 1 über Phase 2 in **Phase 3/4 (Selbstständigkeit)** hinüberbegleiten — und sich dabei schrittweise entbehrlich machen!
2. **Selbstbestimmungstheorie (SDT) als Sicherheits- und Motivationsgerüst (Ryan & Deci, 2000, 2020; Niemiec & Ryan, 2009):**
   Intrinsische Motivation und die **Internalisierung** zunächst ungeliebter Pflichtinhalte (z. B. Schulstoff!) hängen an drei psychologischen Grundbedürfnissen:
   - **Autonomie** (echte, sinnvolle Wahlfreiheit, transparente Begründung, kein Druck). Die Metaanalyse von **Patall, Cooper & Robinson (2008; 41 Studien)** zeigt einen signifikanten positiven Effekt von Wahlfreiheit auf intrinsische Motivation ($d \approx 0{,}30$ fixed / $0{,}36$ random), der bei **Kindern besonders ausgeprägt** ist und **stärker ausfällt, wenn keine externen Belohnungen** (Punkte/Preise) angehängt werden — perfekt kongruent mit ZAMs Belohnungsverzicht (Deci, Koestner & Ryan, 1999). Zugleich warnt die Metaanalyse von **Chernev, Böckenholt & Goodman (2015)** vor **Choice Overload**, wenn Optionen zu zahlreich, zu komplex oder ohne klare Entscheidungsbasis präsentiert werden: **2 bis 3 gut gerahmte Optionen** treffen den Bereich zwischen Zwang und Überforderung.
   - **Kompetenz** (spürbarer Fortschritt durch eigene Aktivität — genau die Schnittstelle zu Flow).
   - **Verbundenheit (*Relatedness*)** (Sinnbezug zur realen Welt, Nützlichkeit für andere, geteiltes Lernen).
3. **Dynamik epistemischer Emotionen (D’Mello & Graesser, 2012; Pekrun et al., 2017):**
   Komplexes Lernen verläuft nicht als glatte Glückskurve, sondern als **Affekt-Zyklus**:
   $$\text{Neugier / Engagement} \longrightarrow \text{Kognitive Sackgasse / Verwirrung (produktiv!)} \longrightarrow \text{Auflösung / Aha-Moment} \longrightarrow \text{Freude \& Kompetenz}$$
   Entscheidend nach D’Mello & Graesser (2012): **Verwirrung ist produktiv, solange sie aufgelöst wird.** Bleibt sie ungelöst, kippt sie in **Frustration** und schließlich in **Langeweile / Ausstieg**. Ein gutes Lernsystem erkennt steckengebliebene Verwirrung (z. B. wiederholtes Scheitern) und bietet gezielte, minimale Stützung (*Scaffolding*, wie ZAMs Socratic Hints auf `main` oder eine Academy-Übung), statt den Lernenden im Frust allein zu lassen.

### 4.3 Systematische Gegenüberstellung: Sucht-Feed vs. ZAM-Flow-Motor

| Dimension | Aufmerksamkeits-Suchtmaschine (TikTok / Infinite Feed) | Autonomer Flow- & Wachstumsmotor (ZAM-Leitbild) |
|---|---|---|
| **Zielfunktion des Algorithmus** | Verweildauer, Klicks, Scrolltiefe, Rückkehrhäufigkeit | Empirischer Lernfortschritt ($\Delta$ Kompetenz), Einsicht, langfristige Behaltensfähigkeit |
| **Präferenz-Ebene** | System 1 (impulsiv, kurzfristig; Kleinberg et al., 2024) | System 2 (reflektierte Lern- und Lebensziele) |
| **Psychologischer Zustand** | Dark Flow / normative Dissoziation (Dixon et al., 2018; Baughan et al., 2022) | Echter Flow / aktive Kompetenzentfaltung (Csikszentmihalyi, 1990; Massimini & Carli, 1988) |
| **Kognitiver Anspruch** | Minimal, passiv-rezeptiv, kein Fähigkeitsaufbau | Moderat-hoch, aktiv-generativ, steigende Komplexität |
| **Neugier-Typ** | Ungelöste D-Typ-Cliffhanger & variable Reizlotterie (Litman, 2008) | I-Typ-Entdeckerfreude + sauber geschlossene Mikro-Lücken (Gruber & Ranganath, 2019) |
| **Neuro-Motivationaler Treiber** | Sensibilisiertes *Wanting* ohne *Liking* (Berridge & Robinson, 2016) | *Wanting* im Einklang mit *Liking* und Kompetenzerleben |
| **Handlungsurheberschaft (Agency)** | Autoplay, opake Fremdsteuerung (Lukoff et al., 2021) | 2–3 transparente, begründete Optionen; explizite Wahl (Patall et al., 2008) |
| **Stopppunkte** | Bewusst entfernt (Infinite Scroll) | Bewusst gestaltet (natürliches Episodenende mit Abschlussgefühl) |
| **Leidenschafts-Typ** | Obsessive Bindung, Schuld/Unruhe beim Stoppen (Vallerand et al., 2003) | Harmonische Leidenschaft, freies Aufhören-Können |
| **Nachwirkung (*Aftermath*)** | Leere, Reue, Vergessen des Gesehenen | Subjektive Vitalität (Ryan & Frederick, 1997), bleibende Knoten im Atlas |

---

## 5. Algorithmische Wege zum „richtigen Haken“: Was die Informatik und KI-Forschung tatsächlich bieten

Die berechtigte Kernfrage des Owners bleibt: **Welcher Algorithmus kann tatsächlich herausfinden, wo für *diesen* konkreten Menschen gerade der optimale Einstieg durch den Dschungel der Lerninhalte liegt — ohne ein TikTok-Klon zu sein?**

Die Forschung zu intrinsischer Motivation in KI, Intelligent Tutoring Systems und menschlichem Informationsverhalten liefert dafür drei präzise Bausteine, die bemerkenswert genau zu ZAMs bestehender Architektur passen.

### 5.1 Die *Learning Progress Hypothesis* und ZPDES statt Klick-Optimierung

Ein naiver „Neugier-Algorithmus“, der einfach **maximale Neuheit oder maximalen Vorhersagefehler** belohnt, fällt in das bekannte **„Noisy-TV-Problem“**: Ein Agent starrt gebannt auf weißes Rauschen (maximale Unvorhersagbarkeit, null Lerngewinn) — das maschinelle Äquivalent zum endlosen Social-Media-Feed!

**Oudeyer, Kaplan & Hafner (2007)** und **Gottlieb, Oudeyer, Lopes & Baranes (2013)** lösten dieses Problem mit der **Learning Progress (LP) Hypothesis**:

- Intrinsische Motivation maximiert weder *leichte Gewissheit* (Fehler $\approx 0$, Langeweile) noch *chaotische Neuheit* (Fehler dauerhaft hoch, Überforderung / Rauschen), sondern die **zeitliche Änderungsrate des Könnens (Reduktion von Vorhersage- oder Ausführungsfehlern)**:
  $$LP(a, t) \propto \frac{\Delta \text{Kompetenz}(a)}{\Delta \text{Aufwand}}$$
- **Konkrete Umsetzung in Lernsystemen — ZPDES (Clément, Roy, Oudeyer & Lopes, 2015):**
  Das System **ZPDES** (*Zone of Proximal Development and Empirical Success*) kombiniert einen **Prerequisite-Wissensgraphen** (exakt wie ZAMs DAG!) mit **Multi-Armed Bandits**:
  1. Der Graph definiert eine aktive **Zone der nächsten Entwicklung (ZPD / Outer Fringe)** — nur Aufgaben, deren Voraussetzungen erfüllt sind, werden als „Arme“ aktiviert.
  2. Der Bandit schätzt für jeden aktiven Bereich den **empirischen Lernfortschritt** (Verbesserung der Erfolgsrate über die letzten Versuche).
  3. Bereiche mit hohem Lernfortschritt erhalten Priorität; Bereiche, die entweder **gemeistert** ($LP \to 0$ wegen Sättigung) oder **aktuell unlösbar** ($LP \to 0$ wegen Stagnation) sind, verlieren automatisch Gewicht, während neue Nachbarknoten im Graphen freigeschaltet werden.
- **Warum das radikal anders ist als TikTok:**
  - Ein Klick-Bandit belohnt alles, was **fesselt** (auch triviales oder manipulatives Material).
  - Ein **Learning-Progress-Bandit** verliert *mathematisch zwingend* das Interesse an jedem Thema, sobald der Lerner dort nichts Neues mehr dazulernt! Er kann per Konstruktion keine endlose Komfort- oder Suchtschleife füttern, sondern drängt immer weiter ins **Wachstum** — und schützt zugleich vor Überforderung.

### 5.2 *Information Foraging* und „Information Scent“: Der Haken ist oft eine Frage der Rahmung, nicht nur des Rankings

Selbst das topologisch perfekteste Nachbar-Atom zündet nicht, wenn es wie eine Behördenakte benannt ist. Nach der **Information Foraging Theory** von **Pirolli & Card (1999)** navigieren Menschen komplexe Informationsdschungel anhand von **Information Scent** — dem unmittelbar wahrnehmbaren Hinweis darauf, welchen gedanklichen Gewinn ein Pfad im Verhältnis zum erwarteten Aufwand verspricht.

- **Schwacher Scent (heutige Lehrplan-Realität):** *„Physik 8 · Lernbereich 2: Totalreflexion“* → abstrakt, ohne spürbare Lücke, löst bei den meisten Lernenden kein Phase-1-Interesse aus.
- **Starker Scent (Phänomen- & Brücken-Haken am Outer Fringe):** *„Du kennst schon Lichtbrechung an Glas — warum kann ein dünnes Glasfaserkabel Licht um enge Kurven schicken, ohne dass es herausfällt?“* → aktiviert Vorwissen (SLIMM / Schema-Anker), öffnet eine **kleine, lösbare** Lücke (Loewenstein / Wade & Kidd) und signalisiert sofortigen Realwelt-Sinn (SDT-Verbundenheit).

**Wichtige Korrektur zur ersten Intuition:** Der „Algorithmus“ findet nicht nur *welchen Knoten*, sondern koppelt **Topologie (Outer Fringe + Hebel)** mit **epistemischer Rahmung (Phänomen-Haken + Brücke zum eigenen Vorwissen)**.

### 5.3 Erkundungsstile respektieren: *Hunter*, *Busybody* und *Dancer*

**Lydon-Staley et al. (2021, *Nature Human Behaviour*)** untersuchten, wie Menschen über 21 Tage hinweg frei Wissensnetze (Wikipedia) durchqueren, und verknüpften die Netzwerktopologie der entstandenen Pfade mit philosophischen Neugier-Archetypen (weitergeführt bei **Zurn & Bassett, 2022**):

- **Hunter (Jäger):** tiefenorientiert, hohe lokale Clusterbildung, schließt gezielt eng zusammenhängende Lücken (assoziiert mit höherer Deprivation-Curiosity).
- **Busybody (Weltensammler):** breitenorientiert, springt locker zwischen weit entfernten Themenfeldern und sammelt vielfältige Eindrücke.
- **Dancer (Tänzer):** kreativ-verbindend, schlägt überraschende Brücken zwischen ansonsten getrennten Wissensinseln.

**Folgerung für ZAMs „Kompass“:** Ein Algorithmus, der alle Lernenden auf einen einzigen Pfadtyp zwingt (z. B. rein linear-tief oder rein zufällig-breit), verfehlt systematisch einen Teil der Lernenden — und denselben Lernenden an verschiedenen Tagen! Statt einem einzigen opaken „Next Video“ bietet ein **stilsensitiver, transparenter Kompass** am Rand des Wissens **2 bis 3 klar benannte Richtungen** an:

1. **Vertiefen (*Hunter*):** Der nächste logische Schritt auf der aktuellen Insel / im aktuellen Thema.
2. **Brücke schlagen (*Dancer*):** Ein roter Faden zu einer anderen Insel, der zwei bereits bekannte Konzepte überraschend verbindet (z. B. Optik ↔ Internet-Glasfaser oder Bruchrechnung ↔ Musikintervalle).
3. **Neuland antesten (*Busybody*):** Ein alltagsnaher Phänomen-Haken an einem noch unberührten Küstenabschnitt des Atlas.

Die Auswahl bleibt beim Menschen — das System lernt lokal-first aus den *frei gewählten* Richtungen und dem anschließenden Lernfortschritt, welche Art von Haken in welchem Kontext trägt, bleibt aber jederzeit vollständig einsehbar und übersteuerbar.

---

## 6. Synthese für ZAM: Sechs prüfbare Gestaltungs- und Forschungshypothesen

> [!NOTE]
> **Revisionshinweis (Runde 2–3b):** Die nachfolgenden Hypothesen H1–H6 dokumentieren den unveränderten Diskussionsstand aus Runde 1. Mehrere Entwurfsdetails wurden in den nachfolgenden Prüfrunden (Helium, Carbon, Claude Opus 5.6, Codex GPT-6) geschärft oder verworfen — insbesondere entfällt in **H5** der persistierte „Orientierungsknoten“ (ersetzt durch Option B ohne zweiten Status), **H4** startet in v1 rein mit **Baseline 0** (ohne Bandit und ohne EWMA-Schätzer), **H3** behandelt ~85 % strikt als grobe Heuristik ohne starre Zielquote, und **H6** wurde zu elf prüfbaren Invarianten **H6a–H6k** konkretisiert. Maßgeblich für den aktuellen Stand ist **[flow-learning-motivation-synthesis.md](flow-learning-motivation-synthesis.md)**.

Im Einklang mit ZAMs Architektur (AI-agnostischer Kernel, lokal-first, kein FSRS-Schreiben ohne echten Abruf, keine Punkte/Streaks) und der Vier-Ebenen-Methodik formulieren wir **sechs scharf geschnittene Hypothesen** — als Ausgangspunkt für kontroverse Prüfung durch weitere Agenten, **nicht** als beschlossene Features.

```mermaid
flowchart TD
    Entry["Einstieg über Gewohnheit / Heute\noder direkt über den Atlas"] --> Split{"Zwei sauber getrennte Modi\n(kein Vermischen!)"}
    Split -->|"1 · Pflege (kurz, klar begrenzt)"| Maint["FSRS-6 Wartung\n(geschützter Bestand)"]
    Split -->|"2 · Entdecken & Wachsen (Episoden-Flow)"| Compass["Flow-Kompass am Outer Fringe\n2–3 Phänomen-Haken\n(Vertiefen · Brücke · Neuland)"]
    Compass -->|"Freie Wahl (kein Autoplay)"| Arc["Thematisch kohärente Episode (5–12 Min.)\n1. Phänomen-Einstieg (Academy / Vorhersage)\n2. Kalibrierte Challenge-Rampe (~80–85 %)\n3. Ein klares Aha + Mini-Synthese"]
    Arc --> Stop["Natürlicher Stopppunkt\n(Vitalitäts-Abschluss, kein Infinite Scroll)"]
    Stop -->|"Freiwillige Entscheidung"| Commit{"Was soll dauerhaft sitzen?"}
    Commit -->|"Als Orientierung im Atlas behalten"| AtlasOnly["Leichtgewichtiger Atlas-Anker\n(keine FSRS-Pflichtlast)"]
    Commit -->|"Aktiv festigen"| Enrol["Gezielte FSRS-Aufnahme\n(begrenzte, tragfähige Dosis)"]
```

### Übersicht der Hypothesen

| ID | Arbeitstitel | Kernmechanismus | Status |
|---|---|---|---|
| **H1** | Phänomen-Haken am Outer Fringe | Information Scent + Vorwissen-Brücke statt Lehrplan-Titel | Forschungshypothese |
| **H2** | Episodischer Themen-Flow statt Einheits-Queue | Trennung von FSRS-Wartung und kohärenten 5–12-Min.-Episoden | Forschungshypothese |
| **H3** | Kalibrierte Challenge-Rampe (Flow → Desirable Difficulty) | Erst interaktives Verstehen/Vorhersagen, dann abgestufter Abruf | Forschungshypothese |
| **H4** | Transparenter Learning-Progress- & Stil-Kompass | ZPDES-Idee + Hunter/Busybody/Dancer mit 2–3 offenen Optionen | Forschungshypothese |
| **H5** | Entkopplung von Netzwachstum und FSRS-Pflichtlast | Schnelles Schema-Wachstum ohne morgige Kartenlawine | Forschungshypothese |
| **H6** | Anti-Sucht-Invarianten als prüfbare Guardrails | Harte Grenzen gegen Dark Flow, Autoplay & System-1-Kapern | Normative & empirische Leitplanke |

---

### H1: Phänomen-Haken am Rand des Gekonnten (*Outer-Fringe Information Scent*)

- **Evidenz:** Epistemische Neugier steigt bei wahrgenommener Nähe zum Wissen (Loewenstein, 1994; Wade & Kidd, 2019), aktiviert dopaminerge Belohnungs- und Hippocampus-Netzwerke und verstärkt selbst beiläufiges Lernen (Kang et al., 2009; Gruber et al., 2014). Situatives Interesse (Phase 1) entsteht durch konkrete Inkongruenz, Überraschung oder persönliche Relevanz (Hidi & Renninger, 2006); Navigationsentscheidungen folgen wahrnehmbarem *Information Scent* (Pirolli & Card, 1999).
- **ZAM-Inferenz:** Die bestehende Bonus-Logik ([bonus-content.md](central-learning-path-bonus-content.md)) berechnet bereits den *Outer Fringe* (`held`-Voraussetzungen + `unlockCount`), zeigt aber bisher abstrakte Atomtitel. Unsere Inferenz: Dieselben Nachbarknoten lösen drastisch häufiger freiwilliges Einlassen aus, wenn sie über eine **konkrete Phänomen-Frage** plus **explizite Brücke zum eigenen Bestand** („Du kannst X — damit lässt sich sofort erklären, warum Y passiert“) gerahmt werden. **Ungeprüft:** Ob vorformulierte oder KI-formulierte Haken authentisch wirken oder rasch als werblich/gekünstelt abgenutzt werden (*Novelty Decay*).
- **Gestaltungshypothese:** Kuratierte Atome (oder Academy-Pakete) tragen optionale, kurze **Phänomen-Haken** (Präsentationsdaten, analog zu kuratierten Hinweisen/Distraktoren — keine Änderung an Substanz/FSRS). Wo ein Nutzer Vorwissen besitzt, knüpft der Kompass die Brücke explizit an ein konkretes `held`-Atom.
- **Falsifikation:** Phänomen-gerahmte Angebote werden nicht häufiger freiwillig geöffnet als neutrale Titel — oder sie werden zwar öfter angeklickt, aber häufiger binnen 30 Sekunden abgebrochen („Clickbait-Effekt“).

### H2: Episodischer Themen-Flow statt fragmentierter Pflicht-Einheitsqueue

- **Evidenz:** Flow erfordert kontinuierliche Konzentration, klare Nahziele und Abwesenheit häufiger Kontextwechsel (Nakamura & Csikszentmihalyi, 2014). Häufiges Umschalten zwischen unverbundenen Aufgaben erzeugt kognitive Wechselkosten (Monsell, 2003). Gleichzeitig zeigen Fong et al. (2015), dass Flow im Bildungskontext schwerer entsteht als in der Freizeit ($z = 0{,}32$ vs. $0{,}73$) und von klarer Zielstruktur abhängt.
- **ZAM-Inferenz:** Eine gemischte FSRS-Queue schützt Retention gut, erzeugt aber selten Flow, weil sie Themen hart durchwechselt und als Wartungsschuld erlebt wird. Unsere Inferenz: Die Trennung zwischen **(a) kurzer, klar begrenzter FSRS-Pflege** und **(b) thematisch kohärenten Flow-Episoden (ca. 5–12 Minuten, 3–6 logisch verkettete Schritte auf derselben Atlas-Insel oder entlang eines roten Fadens)** ermöglicht echten Flow, ohne die Retention-Regeln (ADR 2026-08-14) anzutasten. **Ungeprüft:** Ob thematisch gebündelte Episoden die langfristige Diskriminationsleistung gegenüber domänenübergreifendem Interleaving schwächen (siehe offene Frage in [cognitive-foundations §4.3](central-learning-path-cognitive-foundations.md)).
- **Gestaltungshypothese:** Neben der regulären fälligen Wiederholung (und ohne sie zu verdrängen) gibt es den expliziten, frei gewählten Einstieg in eine **thematisch geschlossene Mini-Reise** mit sichtbarem Bogen (*Einstieg → Erkunden/Anwenden → Aha-Abschluss*) und festem Ende.
- **Falsifikation:** Lernende brechen thematische Episoden ebenso häufig vorzeitig ab wie gemischte Wartungssitzungen; oder die Episoden verdrängen fällige Wiederholungen signifikant, sodass die langfristige Retention im Bestand sinkt.

### H3: Kalibrierte Challenge-Rampe — Brücke zwischen Flow und *Desirable Difficulties*

- **Evidenz:** Massimini & Carli (1988) verorten Flow im Quadranten *überdurchschnittliche Herausforderung + überdurchschnittliches Können*. Wilson et al. (2019) zeigen für binäre Lernprozesse eine optimale Lernrate um ~85 % Erfolg; Metcalfe & Kornell (2005) zeigen fokussierte Lernzeit in der *Region of Proximal Learning*. D’Mello & Graesser (2012) zeigen, dass vorübergehende Verwirrung produktiv ist, ungelöste Verwirrung aber in Frustration und Langeweile kippt. Zugleich warnen Bjork (1994), Kirk-Johnson et al. (2019) und Deslauriers et al. (2019) davor, flüssige Leichtigkeit mit echtem Lernen zu verwechseln.
- **ZAM-Inferenz:** ZAM besitzt bereits nahezu alle Stufen dieser Rampe — **ZAM Academy** (interaktive Anschauung & unmittelbares visuelles Feedback), **Choice / Auto** (ADR 2026-09-27, Deckelung bei 20 Tagen Stabilität und Übergang zu freiem Abruf) und **Socratic Hints** (`docs/adr/2026-10-21-socratic-scaffolded-hints.md` auf `main`). Unsere Inferenz: Wenn ein neues Konzept **nicht** als kalte Text-Karteikarte beginnt, sondern als **3-stufige Mikro-Rampe** — (1) aktive Vorhersage oder kurzes Academy-Experiment mit Sofort-Feedback, (2) 1–2 präzise Choice-/Anwendungsschritte im ~80–85-%-Erfolgskorridor, (3) erst bei erstem Halt eine kompakte eigene Erklärung/Synthese — sinkt die Frustrationsrate, ohne die *Desirable Difficulty* im Langzeitgedächtnis zu opfern. **Ungeprüft:** Ob die Übergangsgeschwindigkeit zwischen Stufe 1, 2 und 3 stark zwischen Alter/Fach variiert und ob ein zu glatter Start die spätere Bereitschaft für echten freien Abruf *senkt* statt hebt!
- **Gestaltungshypothese:** Eine Flow-Episode reguliert Schwierigkeit nicht als flache Wohlfühlzone, sondern als **sichtbare Aufwärtskurve** (erst Verstehen/Anfassen → dann sicheres Anwenden → dann echte Bewährungsprobe), unterstützt durch sofort verfügbare, nicht-beschämende sokratische Hilfen bei steckengebliebener Verwirrung.
- **Falsifikation:** Höhere unmittelbare Abschlussraten in der Episode führen *nicht* zu besserer Behaltensleistung beim ersten freien Abruf nach 7–14 Tagen (gemessen an `review_logs` mit `answer_format = 'recall'`), oder Lernende weichen danach vermehrt von freiem Abruf auf reines Choice aus.

### H4: Learning-Progress- & Stil-Kompass statt Engagement-Recommender

- **Evidenz:** Intrinsische Lernmotivation optimiert empirischen Lernfortschritt ($\Delta$ Kompetenz), nicht maximale Neuheit oder Klicks (Oudeyer et al., 2007; Gottlieb et al., 2013). ZPDES (Clément et al., 2015) demonstriert, dass Bandit-Verfahren über einem Prerequisite-Graphen Lernfortschritt empirisch steuern können. Menschen erkunden Wissensnetze in unterschiedlichen Stilen (*Hunter*, *Busybody*, *Dancer*; Lydon-Staley et al., 2021; Zurn & Bassett, 2022). Sinnvolle, begrenzte Wahlfreiheit erhöht intrinsische Motivation ($d \approx 0{,}30\text{–}0{,}36$; Patall et al., 2008), während zu viele unstrukturierte Optionen *Choice Overload* auslösen können (Chernev et al., 2015).
- **ZAM-Inferenz:** Statt eines einzigen, schwarzen „Für-dich“-Feeds kann der ZAM-Kernel **rein lokal und ohne LLM-Aufruf** über Graph-Topologie, FSRS-Beobachtungen und lokale Reaktions-/Erfolgsverläufe einen **transparenten Kompass mit genau 2–3 beschrifteten Pfaden** vorschlagen:
  1. **Vertiefen (*Hunter*):** höchster empirischer Lernfortschritt / direkter nächster Knoten im aktuellen Cluster;
  2. **Brücke schlagen (*Dancer*):** Knoten, der zwei bestehende Inseln des Lerners über eine Querkante verbindet;
  3. **Neuland antesten (*Busybody*):** zugänglicher Outer-Fringe-Knoten mit hohem `unlockCount` in einer noch unerschlossenen Region.
  Der Kernel schlägt Kandidaten vor; ein LLM (optional im CLI/Agent-Layer, strikt außerhalb von `src/kernel/`) kann höchstens die sprachliche Brücke zum Vorwissen formulieren, falls keine kuratierte vorliegt. **Ungeprüft:** Ob in einer typischen persönlichen Bibliothek (oft <500 Atome, dünne fächerübergreifende Kanten!) überhaupt genug topologische Dichte existiert, damit sich *Hunter*-, *Dancer*- und *Busybody*-Vorschläge substanziell unterscheiden — das **Cold-Start- und Graph-Dichte-Problem**!
- **Gestaltungshypothese:** Der Kompass ist **vollständig einsehbar und steuerbar** („Warum schlägt ZAM das vor?“, Themen stummschalten, eigene Richtung auf dem Atlas antippen). Er optimiert *niemals* Sitzungslänge, Öffnungsfrequenz oder Klicks, sondern **beobachteten Kompetenzzuwachs bei freiwilliger Wiederaufnahme**.
- **Falsifikation:** Lernende nutzen die drei Stil-Pfade nicht unterschiedlich, empfinden die Begründungen als künstlich, oder der Learning-Progress-Schätzer schneidet auf realen ZAM-Graphen nicht besser ab als eine einfache deterministische Heuristik (z. B. `unlockCount` + Nachbarschaft im Atlas).

### H5: Entkopplung von schnellem Netzwachstum und FSRS-Pflichtlast („Entdecken ohne Schuldenberg“)

- **Evidenz:** Vorwissen und Schemata beschleunigen die Integration späterer Inhalte dramatisch (Tse et al., 2007; van Kesteren et al., 2012; Brod et al., 2013), und eine dichter vernetzte sichtbare Umgebung erleichtert den Erwerb (Hills et al., 2009). Zugleich verwandeln wachsende Pflichtlisten intrinsisches *Want-to* in aversives *Have-to* (Inzlicht et al., 2014; Ryan & Deci, 2020) — ein Muster, das ZAMs Habit-ADR (`docs/adr/2026-12-22-habit-tracker.md`: max. 9 aktive Gewohnheiten, „more is a to-do list“) ausdrücklich vermeiden will.
- **ZAM-Inferenz:** Heute erzeugt jede aufgenommene Zelle oder jedes angenommene Bonus-Atom sofort eine vollwertige FSRS-Karte. Wer im Flow ein ganzes Themengebiet erkundet, lädt sich damit einen großen künftigen Review-Berg auf — und lernt unbewusst, seine eigene Neugier zu bremsen! Unsere Inferenz: Ein **zweistufiges Einbetten** — (a) **Orientierungsknoten** (im Atlas als „kennengelernt / angefasst“ sichtbar, liefert Schema-Kontext und rote Fäden, erzeugt aber *keine* FSRS-Fälligkeit und fälscht *keinen* Gedächtniszustand) und (b) **bewusste Auswahl einzelner Kern-Atome** („Diese 2–3 Bausteine will ich dauerhaft behalten“) — ermöglicht **schnelles, angstfreies Wachsen des gedanklichen Netzes**, während FSRS fokussiert auf hochwirksamen Ankerknoten bleibt. **Achtung, direkte Reibung mit ZAM-Prinzipien:** In [central-learning-path-status.md](central-learning-path-status.md) hat ZAM bislang bewusst *keinen zweiten Beherrschungszustand neben der Karte* gewollt! Eine saubere Abgrenzung („Orientierung ≠ Beherrschung“, kein fiktiver Mastery-Score, keine Voraussetzungs-Freigabe ohne echten Abruf) ist hier zwingend zu prüfen.
- **Gestaltungshypothese:** Am Ende einer Flow-Episode entscheidet der Lernende explizit, welche 1–3 Kernkonzepte in die FSRS-Festigung wandern; der Rest bleibt höchstens als unverbindliche, ehrliche Orientierungsspur („gesehen, nicht abgefragt“) im Atlas erhalten.
- **Falsifikation:** „Nur gesehene“ Orientierungsknoten erzeugen eine starke **Kompetenzillusion** (Lernende glauben, den Atlas „zu können“, obwohl sie nichts davon frei abrufen können), oder die spätere Lernzeit bei Folge-Atomen verkürzt sich durch bloße Orientierungsknoten messbar *nicht*.

### H6: Anti-Sucht-Invarianten als harte Gestaltungs- und Prüfgrenzen

- **Evidenz:** Normative Dissoziation und Kontrollverlust entstehen systematisch durch Infinite Scroll, Autoplay, fehlende Stopppunkte, opake Engagement-Optimierung und ungelöste D-Typ-Spannung (Dixon et al., 2018, 2019; Baughan et al., 2022; Lukoff et al., 2018, 2021; Kleinberg et al., 2024; Vallerand et al., 2003).
- **Normative & architektonische Leitplanken für jedes künftige ZAM-Flow-Feature:**
  1. **Keine Engagement-Zielfunktion:** Weder lokal noch zentral darf irgendein Algorithmus Sitzungslänge, Klickzahl, tägliche Öffnungen oder Verweildauer maximieren.
  2. **Harte Stopppunkte statt Infinite Scroll:** Jede Flow-Episode hat eine vorher sichtbare endliche Länge und endet in einer ruhigen Abschlussansicht („Das hast du gerade zusammengefügt. Genug für heute — oder bewusst noch eine kurze Etappe?“). Kein automatisches Weiterstarten, kein Countdown.
  3. **Aktive Eigenleistung als Eintrittskarte:** Kein passiver Konsum-Feed. Jeder Schritt verlangt eigenes Denken, Vorhersagen, Ausprobieren oder Formulieren — ohne aktive Kompetenzbeteiligung entsteht kein Flow, sondern nur Dark Flow.
  4. **Saubere Schließung statt Cliffhanger:** Jede Episode löst den eröffneten Phänomen-Haken ehrlich auf. Neue Anschlusshaken erscheinen erst *nach* dem Abschluss, nüchtern und ohne Dringlichkeits- oder Verlust-Framing (kein „Verpasse nicht…“, kein roter Punkt, kein Streak).
  5. **System-2-Steuerbarkeit & Transparenz:** Der Lernende sieht in einem Satz, *warum* ein Pfad vorgeschlagen wird, und kann Themen, Fächer oder Neugier-Vorschläge jederzeit stummschalten oder selbst über den Atlas steuern.
  6. **Erfolgsmaß ist Vitalität & Können — nicht App-Zeit:** Erfolg heißt: Der Lernende schließt ZAM mit einem Gefühl von Klarheit, Freude und Energie (*subjective vitality*, Ryan & Frederick, 1997) und behält mehr von dem, was ihm wichtig ist — **auch wenn er insgesamt weniger Minuten in der App verbringt**.

---

## 7. Kritische Selbstprüfung: Wo diese Arbeit verwundbar ist

Eine redliche wissenschaftliche Grundlage muss ihre eigenen Schwachstellen offenlegen, bevor weitere Agenten darauf aufbauen:

1. **Der „Pflichtstoff-Stresstest“ (Schule & Prüfungsdruck):**
   Viele ZAM-Lernende sind Schülerinnen und Schüler (Realschule, Gymnasium, Grundschule), die nächste Woche eine Klassenarbeit über ein Thema schreiben, das sie gerade *nicht* freiwillig gewählt haben. Ein Flow-Kompass darf nicht so tun, als ließe sich jeder Prüfungsstoff magisch in intrinsische Neugier verwandeln. Hier greift SDTs **Internalisierungs-Kontinuum** (Ryan & Deci, 2020): Statt falscher „Alles macht Spaß!“-Versprechen zählen *ehrliche Bedeutungsbegründung*, *minimale Reibung beim Einstieg*, *erlebbarer Kompetenzfortschritt* und *Autonomie im Wie/In welcher Reihenfolge* innerhalb des Pflichtrahmens.
2. **Das Graph-Dichte- und Redaktionsproblem:**
   Phänomen-Haken (H1) und fächerübergreifende Brücken (*Dancer*-Pfad in H4) fallen nicht vom Himmel. Heute haben die ZAM-Academy-Pakete zwar über 80 Kurse (`main`), aber kaum explizite **paketübergreifende Querkanten** (siehe `docs/adr/2026-12-03-learning-paths-and-shared-knowledge.md` auf `main` und [bonus-content §9](central-learning-path-bonus-content.md)). Ohne echte Brücken-Kanten und hochwertige Phänomen-Aufhänger bleibt der beste Algorithmus blind — und schlecht automatisch generierte KI-Haken wären schlechter als gar keine!
3. **Konflikt mit dem „einziger Wahrheitsort = Karte“-Prinzip (H5):**
   H5 schlägt Orientierungsknoten ohne FSRS-Last vor. Das berührt eine der härtesten, mehrfach verteidigten Invarianten von ZAM ([central-learning-path-status.md §4–5](central-learning-path-status.md)). Weitere Agenten müssen scharf prüfen, ob man die Kartenlawine nicht sauberer *ohne* neuen Knotenzustand löst (z. B. über tägliche Neu-Karten-Dosierung oder explizite Auswahl *vor* der Materialisierung statt einem zweiten Status).
4. **Messbarkeit ohne Überwachung (Datenschutz & kleine Stichprobe):**
   ZAM sammelt bewusst keine zentrale Telemetrie (`beliefs/free-capacity/README.md`). Subjektive Flow-, Vitalitäts- und Autonomie-Erfahrungen lassen sich aus reinen `review_logs` **nicht** ablesen (wie [bonus-content §10](central-learning-path-bonus-content.md) bereits klargestellt hat: Weiternutzung misst Gewohnheit oder Zwang ebenso gut wie Freude!). Jede Validierung braucht sparsame, freiwillige qualitative Rückmeldung und erst bei größerer Nutzerzahl ein sauber kontrolliertes Design.
5. **Alters- und Entwicklungsunterschiede:**
   Die zitierten Studien zu Flow, Metakognition, Wahlfreiheit und Social-Media-Dissoziation stammen überwiegend aus Stichproben mit Jugendlichen und Erwachsenen (Ausnahmen: Kidd et al. 2012; Hills et al. 2009; Altersmoderator bei Patall et al. 2008). Kinder im Grundschulalter haben deutlich geringere exekutive Selbststeuerung und eine höhere Anfälligkeit für impulsive Reize — Anti-Sucht-Invarianten und klare elterliche/pädagogische Begleitung wiegen dort noch schwerer.

---

## 8. Strukturierte Forschungs-Briefings für beteiligte KI-Agenten

Diese Arbeit ist bewusst als **Startpunkt für eine kollaborative Multi-Agenten-Runde** angelegt (analog zum Review- und Schiedsverfahren des zentralen Lernpfads). Die folgenden sechs Briefings benennen gezielt die Rollen und schärfsten Prüfaufträge für die nächsten Beiträge:

### Briefing 1 — Kognitionswissenschaftlicher Gegenprüfer (*Desirable Difficulties* & Gedächtnis)
> **Prüfauftrag:** *Wo widersprechen sich episodischer Themen-Flow (H2), die 85-%-Challenge-Rampe (H3) und die Entkopplung von Netzwachstum und FSRS-Last (H5) mit der empirischen Literatur zu Retrieval Practice, Spacing, Interleaving und Kompetenzillusionen? Welche Mindestanforderungen braucht eine Flow-Episode, damit sie nicht in das „Feeling of Learning ohne Actual Learning“ (Deslauriers et al., 2019) abrutscht?*

### Briefing 2 — Algorithmik- & Recommender-Architekt (ZPDES, Cold Start & Lokal-First)
> **Prüfauftrag:** *Wie lässt sich ein Learning-Progress- und Erkundungsstil-Kompass (H4) konkret auf ZAMs dünnem, schrittweise wachsendem Prerequisite-Graphen (typisch 50–1.500 Atome pro Lerner) ohne Cloud-Tracking und ohne LLM-Latenz im Kernel formulieren? Welche einfachen deterministischen Baselines müssen erst geschlagen werden, bevor ein Bandit-Verfahren überhaupt gerechtfertigt ist?*

### Briefing 3 — Ethik-, HCI- & Jugendschutz-Gutachter (Anti-Sucht & Agency)
> **Prüfauftrag:** *Reichen die sechs Anti-Sucht-Invarianten in H6 aus, um Dark Flow (Dixon et al., 2018), normative Dissoziation (Baughan et al., 2022) und System-1-Kapern (Kleinberg et al., 2024) verlässlich auszuschließen — insbesondere bei Kindern und Jugendlichen? Wo könnten gut gemeinte „Haken“ (H1) trotzdem zu subtilen Dark Patterns, FOMO oder Druck umschlagen?*

### Briefing 4 — Didaktik- & Schulrealitäts-Prüfer (Pflichtstoff & ZAM Academy)
> **Prüfauftrag:** *Wie funktioniert der Übergang von situativem Haken (Hidi & Renninger, 2006) zu stabilem Lernen bei echtem, teils trockenem Schulstoff (LehrplanPLUS, Prüfungsdruck in 5 Tagen)? Welche Rolle spielen die interaktiven ZAM-Academy-Apps dabei, und wie müssen Phänomen-Haken formuliert sein, damit sie fachlich sauber bleiben und nicht verflachen?*

### Briefing 5 — ZAM-Architektur- & Kernel-Prüfer (Invarianten & Einfachheit)
> **Prüfauftrag:** *Welche der Hypothesen H1–H6 lassen sich mit bestehenden ZAM-Primitiven (Atlas, Academy, Bonus-Oberfläche, Choice/Auto, Socratic Hints, Habit Tracker) abbilden — und wo drohen Architekturbrüche (z. B. zweiter Mastery-Zustand in H5, Verletzung der Kernel-AI-Freiheit, Verkomplizierung des Erststarts entgegen dem Product Principle „simplicity of use“)?*

### Briefing 6 — Empiriker & Falsifikations-Designer (Prüfung ohne Überwachung)
> **Prüfauftrag:** *Wie lässt sich die Grundthese („Flow-Episoden am Outer Fringe fördern freiwilliges Wissenswachstum und Vitalität, ohne Retention zu schädigen“) unter ZAMs strengem Datenschutz („keine Telemetrie“) schrittweise testen — beginnend mit 1–5 Pilot-Lernenden bis hin zu späteren Vergleichsstudien? Welche kleinsten, ehrlichen Signale zeigen frühzeitig ein Scheitern?*

---

## 9. Literaturverzeichnis

Alle DOIs und bibliografischen Angaben wurden am **2026-12-26** gegen Primärquellen geprüft. Jede aufgeführte Quelle wird im Text zitiert.

1. **Ausubel, D. P. (1968).** *Educational Psychology: A Cognitive View.* New York: Holt, Rinehart and Winston.
2. **Baughan, A., Zhang, M. R., Rao, R., Lukoff, K., Schaadhardt, A., Butler, L. D., & Hiniker, A. (2022).** “I Don’t Even Remember What I Read”: How Design Influences Dissociation on Social Media. In *Proceedings of the 2022 CHI Conference on Human Factors in Computing Systems (CHI ’22)*, Article 359, 1–13. <https://doi.org/10.1145/3491102.3501899>
3. **Berridge, K. C., & Robinson, T. E. (2016).** Liking, wanting, and the incentive-sensitization theory of addiction. *American Psychologist*, 71(8), 670–679. <https://doi.org/10.1037/amp0000059>
4. **Bjork, R. A. (1994).** Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. P. Shimamura (Hrsg.), *Metacognition: Knowing about knowing* (S. 185–205). MIT Press.
5. **Brod, G., Werkle-Bergner, M., & Shing, Y. L. (2013).** The influence of prior knowledge on memory: A developmental cognitive neuroscience perspective. *Frontiers in Behavioral Neuroscience*, 7, 139. <https://doi.org/10.3389/fnbeh.2013.00139>
6. **Chernev, A., Böckenholt, U., & Goodman, J. (2015).** Choice overload: A conceptual review and meta-analysis. *Journal of Consumer Psychology*, 25(2), 333–358. <https://doi.org/10.1016/j.jcps.2014.08.002>
7. **Clément, B., Roy, D., Oudeyer, P.-Y., & Lopes, M. (2015).** Multi-Armed Bandits for Intelligent Tutoring Systems. *Journal of Educational Data Mining*, 7(2), 20–48. <https://doi.org/10.5281/zenodo.3554667>
8. **Csikszentmihalyi, M. (1990).** *Flow: The Psychology of Optimal Experience.* New York: Harper & Row.
9. **Deci, E. L., Koestner, R., & Ryan, R. M. (1999).** A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. *Psychological Bulletin*, 125(6), 627–668. <https://doi.org/10.1037/0033-2909.125.6.627>
10. **de Manzano, Ö., Theorell, T., Harmat, L., & Ullén, F. (2010).** The psychophysiology of flow during piano playing. *Emotion*, 10(3), 301–311. <https://doi.org/10.1037/a0018432>
11. **Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. (2019).** Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. *Proceedings of the National Academy of Sciences (PNAS)*, 116(39), 19251–19257. <https://doi.org/10.1073/pnas.1821936116>
12. **Dixon, M. J., Stange, M., Larche, C. J., Graydon, C., Fugelsang, J. A., & Harrigan, K. A. (2018).** Dark flow, depression and multiline slot machine play. *Journal of Gambling Studies*, 34(3), 735–752. <https://doi.org/10.1007/s10899-017-9695-1>
13. **Dixon, M. J., Gutierrez, J., Stange, M., Larche, C. J., Graydon, C., Vintan, S., & Kruger, T. B. (2019).** Mindfulness problems and depression symptoms in everyday life predict dark flow during slots play: Implications for gambling as a form of escape. *Psychology of Addictive Behaviors*, 33(1), 59–71. <https://doi.org/10.1037/adb0000435>
14. **D’Mello, S., & Graesser, A. (2012).** Dynamics of affective states during complex learning. *Learning and Instruction*, 22(2), 145–157. <https://doi.org/10.1016/j.learninstruc.2011.10.001>
15. **Fong, C. J., Zaleski, D. J., & Leach, J. K. (2015).** The challenge–skill balance and antecedents of flow: A meta-analytic investigation. *The Journal of Positive Psychology*, 10(5), 425–446. <https://doi.org/10.1080/17439760.2014.967799>
16. **Gollwitzer, P. M. (1999).** Implementation intentions: Strong effects of simple plans. *American Psychologist*, 54(7), 493–503. <https://doi.org/10.1037/0003-066X.54.7.493>
17. **Gottlieb, J., Oudeyer, P.-Y., Lopes, M., & Baranes, A. (2013).** Information-seeking, curiosity, and attention: computational and neural mechanisms. *Trends in Cognitive Sciences*, 17(11), 585–593. <https://doi.org/10.1016/j.tics.2013.09.001>
18. **Gruber, M. J., Gelman, B. D., & Ranganath, C. (2014).** States of curiosity modulate hippocampus-dependent learning via the dopaminergic circuit. *Neuron*, 84(2), 486–496. <https://doi.org/10.1016/j.neuron.2014.08.060>
19. **Gruber, M. J., & Ranganath, C. (2019).** How curiosity enhances hippocampus-dependent memory: The prediction, appraisal, curiosity, and exploration (PACE) framework. *Trends in Cognitive Sciences*, 23(12), 1014–1025. <https://doi.org/10.1016/j.tics.2019.10.003>
20. **Hidi, S., & Renninger, K. A. (2006).** The four-phase model of interest development. *Educational Psychologist*, 41(2), 111–127. <https://doi.org/10.1207/s15326985ep4102_4>
21. **Hills, T. T., Maouene, M., Maouene, J., Sheya, A., & Smith, L. (2009).** Longitudinal analysis of early semantic networks: Preferential attachment or preferential acquisition? *Psychological Science*, 20(6), 729–739. <https://doi.org/10.1111/j.1467-9280.2009.02365.x>
22. **Inzlicht, M., Schmeichel, B. J., & Macrae, C. N. (2014).** Why self-control seems (but may not be) limited. *Trends in Cognitive Sciences*, 18(3), 127–133. <https://doi.org/10.1016/j.tics.2013.12.009>
23. **Kang, M. J., Hsu, M., Krajbich, I. M., Loewenstein, G., McClure, S. M., Wang, J. T.-y., & Camerer, C. F. (2009).** The wick in the candle of learning: Epistemic curiosity activates reward circuitry and enhances memory. *Psychological Science*, 20(8), 963–973. <https://doi.org/10.1111/j.1467-9280.2009.02402.x>
24. **Kidd, C., Piantadosi, S. T., & Aslin, R. N. (2012).** The Goldilocks effect: Human infants allocate attention to visual sequences that are neither too simple nor too complex. *PLoS ONE*, 7(5), e36399. <https://doi.org/10.1371/journal.pone.0036399>
25. **Kirk-Johnson, A., Galla, B. M., & Fraundorf, S. H. (2019).** Perceiving effort as poor learning: The misinterpreted-effort hypothesis of how experienced effort and perceived learning relate to study strategy choice. *Cognitive Psychology*, 115, 101237. <https://doi.org/10.1016/j.cogpsych.2019.101237>
26. **Kleinberg, J., Mullainathan, S., & Raghavan, M. (2024).** The challenge of understanding what users want: Inconsistent preferences and engagement optimization. *Management Science*, 70(9), 6336–6355. <https://doi.org/10.1287/mnsc.2022.03683> (Erstfassung: *EC ’22*, <https://doi.org/10.1145/3490486.3538365>).
27. **Kurzban, R., Duckworth, A., Kable, J. W., & Myers, J. (2013).** An opportunity cost model of subjective effort and task performance. *Behavioral and Brain Sciences*, 36(6), 661–679. <https://doi.org/10.1017/S0140525X12003196>
28. **Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010).** How are habits formed: Modelling habit formation in the real world. *European Journal of Social Psychology*, 40(6), 998–1009. <https://doi.org/10.1002/ejsp.674>
29. **Litman, J. A. (2008).** Interest and deprivation factors of epistemic curiosity. *Personality and Individual Differences*, 44(7), 1585–1595. <https://doi.org/10.1016/j.paid.2008.01.014>
30. **Loewenstein, G. (1994).** The psychology of curiosity: A review and reinterpretation. *Psychological Bulletin*, 116(1), 75–98. <https://doi.org/10.1037/0033-2909.116.1.75>
31. **Lukoff, K., Yu, C., Kientz, J., & Hiniker, A. (2018).** What makes smartphone use meaningful or meaningless? *Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies (IMWUT)*, 2(1), Article 22. <https://doi.org/10.1145/3191754>
32. **Lukoff, K., Lyngs, U., Zade, H., Liao, J. V., Choi, J., Fan, K., Munson, S. A., & Hiniker, A. (2021).** How the design of YouTube influences user sense of agency. In *Proceedings of the 2021 CHI Conference on Human Factors in Computing Systems (CHI ’21)*, Article 368, 1–17. <https://doi.org/10.1145/3411764.3445467>
33. **Lydon-Staley, D. M., Zhou, D., Blevins, A. S., Zurn, P., & Bassett, D. S. (2021).** Hunters, busybodies and the knowledge network building associated with deprivation curiosity. *Nature Human Behaviour*, 5, 327–336. <https://doi.org/10.1038/s41562-020-00985-7>
34. **Massimini, F., & Carli, M. (1988).** The systematic assessment of flow in daily experience. In M. Csikszentmihalyi & I. S. Csikszentmihalyi (Hrsg.), *Optimal Experience: Psychological Studies of Flow in Consciousness* (S. 266–287). Cambridge University Press. <https://doi.org/10.1017/CBO9780511621956.016>
35. **Metcalfe, J., & Kornell, N. (2005).** A Region of Proximal Learning model of study time allocation. *Journal of Memory and Language*, 52(4), 463–477. <https://doi.org/10.1016/j.jml.2004.12.001>
36. **Monsell, S. (2003).** Task switching. *Trends in Cognitive Sciences*, 7(3), 134–140. <https://doi.org/10.1016/s1364-6613(03)00028-7>
37. **Nakamura, J., & Csikszentmihalyi, M. (2014).** The concept of flow. In *Flow and the Foundations of Positive Psychology: The Collected Works of Mihaly Csikszentmihalyi* (S. 239–263). Springer. <https://doi.org/10.1007/978-94-017-9088-8_16>
38. **Niemiec, C. P., & Ryan, R. M. (2009).** Autonomy, competence, and relatedness in the classroom: Applying self-determination theory to educational practice. *Theory and Research in Education*, 7(2), 133–144. <https://doi.org/10.1177/1477878509104318>
39. **Oudeyer, P.-Y., Kaplan, F., & Hafner, V. V. (2007).** Intrinsic motivation systems for autonomous mental development. *IEEE Transactions on Evolutionary Computation*, 11(2), 265–286. <https://doi.org/10.1109/TEVC.2006.890271>
40. **Patall, E. A., Cooper, H., & Robinson, J. C. (2008).** The effects of choice on intrinsic motivation and related outcomes: A meta-analysis of research findings. *Psychological Bulletin*, 134(2), 270–300. <https://doi.org/10.1037/0033-2909.134.2.270>
41. **Peifer, C., Schulz, A., Schächinger, H., Baumann, N., & Antoni, C. H. (2014).** The relation of flow-experience and physiological arousal under stress — Can u shape it? *Journal of Experimental Social Psychology*, 53, 62–69. <https://doi.org/10.1016/j.jesp.2014.01.009>
42. **Pekrun, R., Vogl, E., Muis, K. R., & Sinatra, G. M. (2017).** Measuring emotions during epistemic activities: The epistemically-related emotion scales. *Cognition and Emotion*, 31(6), 1268–1276. <https://doi.org/10.1080/02699931.2016.1204989>
43. **Perttula, A., Kiili, K., Lindstedt, A., & Tuomi, P. (2017).** Flow experience in game based learning – a systematic literature review. *International Journal of Serious Games*, 4(1), 57–72. <https://doi.org/10.17083/ijsg.v4i1.151>
44. **Pirolli, P., & Card, S. K. (1999).** Information foraging. *Psychological Review*, 106(4), 643–675. <https://doi.org/10.1037/0033-295X.106.4.643>
45. **Ryan, R. M., & Deci, E. L. (2000).** Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist*, 55(1), 68–78. <https://doi.org/10.1037/0003-066X.55.1.68>
46. **Ryan, R. M., & Deci, E. L. (2020).** Intrinsic and extrinsic motivation from a self-determination theory perspective: Definitions, theory, practices, and future directions. *Contemporary Educational Psychology*, 61, 101860. <https://doi.org/10.1016/j.cedpsych.2020.101860>
47. **Ryan, R. M., & Frederick, C. (1997).** On energy, personality, and health: Subjective vitality as a dynamic reflection of well-being. *Journal of Personality*, 65(3), 529–565. <https://doi.org/10.1111/j.1467-6494.1997.tb00326.x>
48. **Siew, C. S. Q. (2019).** Using network science to analyze concept maps of psychology undergraduates. *Applied Cognitive Psychology*, 33(4), 662–668. <https://doi.org/10.1002/acp.3484>
49. **Tse, D., Langston, R. F., Kakeyama, M., Bethus, I., Spooner, P. A., Wood, E. R., Witter, M. P., & Morris, R. G. M. (2007).** Schemas and memory consolidation. *Science*, 316(5821), 76–82. <https://doi.org/10.1126/science.1135935>
50. **Vallerand, R. J., Blanchard, C. M., Mageau, G. A., Koestner, R., Ratelle, C., Léonard, M., Gagné, M., & Marsolais, J. (2003).** Les passions de l’âme: On obsessive and harmonious passion. *Journal of Personality and Social Psychology*, 85(4), 756–767. <https://doi.org/10.1037/0022-3514.85.4.756>
51. **van der Linden, D., Tops, M., & Bakker, A. B. (2021a).** Go with the flow: A neuroscientific view on being fully engaged. *European Journal of Neuroscience*, 53(4), 947–963. <https://doi.org/10.1111/ejn.15014>
52. **van der Linden, D., Tops, M., & Bakker, A. B. (2021b).** The neuroscience of the flow state: Involvement of the locus coeruleus norepinephrine system. *Frontiers in Psychology*, 12, 645498. <https://doi.org/10.3389/fpsyg.2021.645498>
53. **van Kesteren, M. T. R., Ruiter, D. J., Fernández, G., & Henson, R. N. (2012).** How schema and novelty augment memory formation. *Trends in Neurosciences*, 35(4), 211–219. <https://doi.org/10.1016/j.tins.2012.02.001>
54. **Wade, S., & Kidd, C. (2019).** The role of prior knowledge and curiosity in learning. *Psychonomic Bulletin & Review*, 26(4), 1377–1387. <https://doi.org/10.3758/s13423-019-01598-6>
55. **Wilson, R. C., Shenhav, A., Straccia, M. A., & Cohen, J. D. (2019).** The Eighty Five Percent Rule for optimal learning. *Nature Communications*, 10, 4646. <https://doi.org/10.1038/s41467-019-12552-4>
56. **Wood, W., & Rünger, D. (2016).** Psychology of habit. *Annual Review of Psychology*, 67, 289–314. <https://doi.org/10.1146/annurev-psych-122414-033417>
57. **Zurn, P., & Bassett, D. S. (2022).** *Curious Minds: The Power of Connection.* MIT Press. <https://doi.org/10.7551/mitpress/11009.001.0001>
