/**
 * ============================================================================
 * MÜLLBANDE – WASCHBÄREN CLICKER (Phase 1)
 * Datei: data.js
 * ============================================================================
 * Zentrale Spielkonfiguration, Balancing-Werte, Texte, Stufen-Logik und alle
 * Inline-SVGs im einheitlichen Comic-/Flat-Vector-Stil (ohne Emojis).
 *
 * ERWEITERBARKEIT (Phase 2+):
 * - Neue Stufen einfach im Array `STUFEN` ergänzen.
 * - Neue Einheiten im Array `AUTOMATISIERUNGEN` ergänzen (Formel bleibt gleich).
 * - Neue Upgrades im Array `UPGRADES` ergänzen; Bedingungen über `voraussetzung`.
 * - Story-Pfade (Farmer / Bänker / Sekte) nutzen `state.pfadDaten` in app.js.
 * ============================================================================
 */

/* --------------------------------------------------------------------------
 * TEST-MODUS SCHALTER
 * Steht TEST_MODUS auf true, erscheinen im Zahnrad-Menü ein Reset-Button
 * (mit Sicherheitsabfrage) sowie ein „+5.000 Müll“-Test-Button.
 * Für den produktiven Release einfach auf `false` setzen!
 * -------------------------------------------------------------------------- */
const TEST_MODUS = true;

/* --------------------------------------------------------------------------
 * GRUNDKONSTANTEN FÜR BALANCING & PERFORMANCE
 * -------------------------------------------------------------------------- */
const SPIEL_KONSTANTEN = {
  SPEICHER_KEY: 'muellbande_save_v1',
  AUTOSAVE_INTERVALL_MS: 5000,
  MAX_FLIEGENDER_MUELL_DOM: 18,      // Striktes DOM-Limit für flüssige Performance
  PREIS_FAKTOR: 1.15,                // Exponentieller Kostenfaktor pro gekaufter Einheit
  START_OFFLINE_LIMIT: 250,          // Maximale Offline-Menge ohne Vorrats-Upgrades
  OFFLINE_MIN_SEKUNDEN: 60,          // Ab wann beim Öffnen das Willkommens-Popup erscheint
  PFOTEN_DAUER_SEK: 25,              // Aktive Dauer von „Pfoten anfeuchten“
  PFOTEN_COOLDOWN_SEK: 60,           // Abklingzeit von „Pfoten anfeuchten“
  PFOTEN_KLICK_FAKTOR: 2,            // 2× Klick-Müll bei nassen Pfoten
  PFOTEN_FUND_FAKTOR: 5,             // 5× Fundstück-Chance bei nassen Pfoten
  BASIS_FUND_CHANCE: 0.006,          // 0,6 % Chance pro manuellem Tipp (nass: 3,0 %)
  FUNDSTUECK_BONUS_JE_ITEM: 0.02,    // +2 % dauerhaft auf allen Müll pro Fundstück
  NACHT_BONUS_FAKTOR: 1.35,          // +35 % auf Klicks & Fundrate (21:00–05:00 Uhr)
  DECKEL_KLOPFER_INTERVALL_MS: 2000, // Automatisches Tippen alle 2 Sekunden
  LONG_PRESS_MS: 2000,               // 2 Sekunden gedrückt halten für Easter Egg
  GEDULDSPROBE_SEK: 180,             // 3 Minuten ohne Tippen für geheime Trophäe
  UMZUG_ERINNERUNG_SCHRITT: 5000     // Nach Ablehnung erneute Erinnerung bei +5.000 Müll
};

/* --------------------------------------------------------------------------
 * RÄNGE FÜR GESTAFFELTE TROPHÄEN
 * -------------------------------------------------------------------------- */
const TROPHAEEN_RAENGE = [
  { id: 'urkunde', name: 'Teilnehmerurkunde', farbe: '#B5895A' },
  { id: 'bronze',  name: 'Bronze',            farbe: '#C67A3B' },
  { id: 'silber',  name: 'Silber',            farbe: '#8C9BA8' },
  { id: 'gold',    name: 'Gold',              farbe: '#E6A817' },
  { id: 'platin',  name: 'Platin',            farbe: '#5BA9C9' }
];

/* --------------------------------------------------------------------------
 * HILFS-SVG: GENERVER WASCHBÄR MIT SONNENBRILLE (EASTER EGG)
 * Wird in allen 3 Behältern sauber hinter dem Deckel eingebettet.
 * -------------------------------------------------------------------------- */
function erstelleWaschbaerPeekSvg(cx, cy, scale) {
  return `
    <g class="bin-raccoon-peek" transform="translate(${cx}, ${cy}) scale(${scale})">
      <!-- Ohren -->
      <path d="M-34,-18 L-44,-40 L-18,-30 Z" fill="#6F747A" stroke="#1E1B18" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-32,-21 L-39,-34 L-23,-28 Z" fill="#D9C8B8"/>
      <path d="M34,-18 L44,-40 L18,-30 Z" fill="#6F747A" stroke="#1E1B18" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M32,-21 L39,-34 L23,-28 Z" fill="#D9C8B8"/>
      <!-- Kopf -->
      <ellipse cx="0" cy="-6" rx="42" ry="30" fill="#8C9197" stroke="#1E1B18" stroke-width="3.4"/>
      <!-- Helle Wangen -->
      <ellipse cx="-22" cy="4" rx="16" ry="12" fill="#E6E1DA"/>
      <ellipse cx="22" cy="4" rx="16" ry="12" fill="#E6E1DA"/>
      <!-- Typische schwarze Augenmaske -->
      <path d="M-36,-10 Q-20,-22 -4,-10 Q-18,4 -36,-10 Z" fill="#2A2827"/>
      <path d="M36,-10 Q20,-22 4,-10 Q18,4 36,-10 Z" fill="#2A2827"/>
      <!-- Coole dunkle Sonnenbrille -->
      <rect x="-35" y="-17" width="30" height="16" rx="4" fill="#18181A" stroke="#1E1B18" stroke-width="2.6"/>
      <rect x="5" y="-17" width="30" height="16" rx="4" fill="#18181A" stroke="#1E1B18" stroke-width="2.6"/>
      <path d="M-5,-11 L5,-11" stroke="#1E1B18" stroke-width="3.4" stroke-linecap="round"/>
      <!-- Brillen-Glanz -->
      <path d="M-29,-13 L-21,-5" stroke="#6BD4FF" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
      <path d="M11,-13 L19,-5" stroke="#6BD4FF" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
      <!-- Genervte Augenbraue über Brille -->
      <path d="M-32,-22 L-10,-18" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/>
      <path d="M32,-22 L10,-18" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/>
      <!-- Schnauze & Nase -->
      <ellipse cx="0" cy="6" rx="13" ry="9" fill="#F2ECE4" stroke="#1E1B18" stroke-width="2.2"/>
      <ellipse cx="0" cy="2" rx="6" ry="4" fill="#1E1B18"/>
      <!-- Genervter Mund -->
      <path d="M-6,11 Q0,8 6,11" fill="none" stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Pfoten am Rand -->
      <ellipse cx="-30" cy="20" rx="11" ry="7" fill="#52565C" stroke="#1E1B18" stroke-width="2.8"/>
      <ellipse cx="30" cy="20" rx="11" ry="7" fill="#52565C" stroke="#1E1B18" stroke-width="2.8"/>
    </g>
  `;
}

/* --------------------------------------------------------------------------
 * INLINE-SVG BIBLIOTHEK (KEINE EMOJIS!)
 * Alle Spielobjekte, Müllstücke, Einheiten, Upgrades, Fundstücke, UI & Zeitung
 * -------------------------------------------------------------------------- */
const SVGS = {
  /* ========================================================================
   * HAUPT-OBJEKTE (STUFEN 1–3) – ENG AN DEN 3 REFERENZBILDERN ORIENTIERT
   * Jedes Objekt besitzt ein separates `<g class="bin-lid">`-Element!
   * ======================================================================== */
  behaelter: {
    /**
     * STUFE 1: Kleiner verbeulter Blech-Mülleimer (Referenzbild 1)
     */
    1: `
      <svg class="bin-svg bin-svg-1" viewBox="0 0 240 240" width="215" height="215" aria-hidden="true">
        <!-- Flacher Bodenschatten -->
        <ellipse class="bin-shadow" cx="128" cy="214" rx="74" ry="16" fill="#2A241E" opacity="0.22"/>

        <!-- Versteckter Waschbär (Easter Egg) -->
        ${erstelleWaschbaerPeekSvg(118, 86, 0.84)}

        <!-- Eimer-Körper (leicht verbeultes Wellblech wie in Bild 1) -->
        <g class="bin-body">
          <!-- Dunkle Innenseite (sichtbar wenn Deckel aufklappt) -->
          <ellipse cx="116" cy="78" rx="58" ry="12" fill="#2D2F33" stroke="#1E1B18" stroke-width="4.5"/>

          <!-- Äußere Kontur des leicht verbeulten Zylinders -->
          <path d="M62,78
                   L64,116
                   L57,128
                   L65,137
                   L60,147
                   L66,158
                   L61,196
                   C78,212 152,213 170,197
                   L176,142
                   L174,78 Z"
                fill="#92979D" stroke="#1E1B18" stroke-width="5.2" stroke-linejoin="round"/>

          <!-- Helle & dunkle Blech-Rippen (vertikale Glanzstreifen) -->
          <path d="M72,82 L75,118 L68,129 L75,140 L72,199" fill="none" stroke="#C5CACF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M90,84 L92,124 L85,136 L91,150 L87,204" fill="none" stroke="#C7CCD1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M113,85 L112,206" fill="none" stroke="#AEB3B9" stroke-width="11" stroke-linecap="round"/>
          <path d="M142,84 L138,205" fill="none" stroke="#767B81" stroke-width="10" stroke-linecap="round"/>
          <path d="M160,82 L156,200" fill="none" stroke="#676C72" stroke-width="9" stroke-linecap="round"/>

          <!-- Delle links (charakteristische Falte aus Referenzbild 1) -->
          <path d="M65,127 Q84,126 105,141 L97,151 Q79,144 66,143 Z" fill="#D5D9DD" opacity="0.85"/>

          <!-- Comic-Rippen-Outlines -->
          <path d="M76,84 L79,120 L73,131 L80,143 L77,199" fill="none" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M96,86 L98,125 L90,138 L97,151 L93,204" fill="none" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M121,87 L120,206" fill="none" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M147,86 L144,203" fill="none" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M164,84 L161,197" fill="none" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/>

          <!-- Oberer Schatten unter dem Deckelrand -->
          <path d="M63,80 C88,92 146,92 173,80 L173,90 C146,100 88,100 63,90 Z" fill="#5D6268" opacity="0.55"/>

          <!-- Außenkontur nochmal knackig nachgezogen -->
          <path d="M62,78 L64,116 L57,128 L65,137 L60,147 L66,158 L61,196 C78,212 152,213 170,197 L176,142 L174,78"
                fill="none" stroke="#1E1B18" stroke-width="5.2" stroke-linejoin="round" stroke-linecap="round"/>
        </g>

        <!-- SEPARATER ANIMIERBARER DECKEL (Scharnier links) -->
        <g class="bin-lid bin-lid-1">
          <!-- Deckel-Krempe -->
          <path d="M54,60 C84,74 150,74 178,61 L183,79 C152,92 84,92 50,78 Z"
                fill="#A8ADB3" stroke="#1E1B18" stroke-width="5" stroke-linejoin="round"/>
          <!-- Helle Kante links auf Krempe -->
          <path d="M58,64 L55,75 L70,80 L71,69 Z" fill="#D2D6DA"/>
          <!-- Deckel-Oberseite -->
          <path d="M54,60 C72,42 156,42 178,61 C150,74 84,74 54,60 Z"
                fill="#DCDFE3" stroke="#1E1B18" stroke-width="5" stroke-linejoin="round"/>
          <!-- Deckel-Griff (eckiger Bügel wie in Bild 1) -->
          <path d="M98,55 L98,37 L111,33 L144,39 L144,58 L131,61 L131,48 L110,45 L110,56 Z"
                fill="#9FA4AA" stroke="#1E1B18" stroke-width="4.8" stroke-linejoin="round"/>
          <path d="M98,37 L111,33 L144,39 L132,43 Z" fill="#E3E6EA" stroke="#1E1B18" stroke-width="3.6" stroke-linejoin="round"/>
        </g>
      </svg>
    `,

    /**
     * STUFE 2: Große grüne Kunststoff-Mülltonne (Referenzbild 2)
     */
    2: `
      <svg class="bin-svg bin-svg-2" viewBox="0 0 240 245" width="220" height="220" aria-hidden="true">
        <!-- Bodenschatten -->
        <ellipse class="bin-shadow" cx="122" cy="224" rx="78" ry="15" fill="#2A241E" opacity="0.22"/>

        <!-- Versteckter Waschbär (Easter Egg) -->
        ${erstelleWaschbaerPeekSvg(124, 72, 0.84)}

        <!-- Tonnen-Körper (3/4 Perspektive, saftiges Grün wie in Bild 2) -->
        <g class="bin-body">
          <!-- Dunkler Innenraum unter dem Deckel -->
          <polygon points="54,66 112,84 196,64 138,48" fill="#22361A" stroke="#1E261B" stroke-width="4"/>

          <!-- Linke Schattenseite -->
          <polygon points="54,66 106,86 110,224 68,196"
                   fill="#4C7336" stroke="#1E261B" stroke-width="4.6" stroke-linejoin="round"/>
          <!-- Eingelassenes Seitenfeld links -->
          <polygon points="65,86 96,99 98,200 74,184"
                   fill="#3E612B" stroke="#28421B" stroke-width="2.8" stroke-linejoin="round"/>

          <!-- Vordere helle Hauptfläche -->
          <polygon points="106,86 196,64 182,202 110,224"
                   fill="#7CB856" stroke="#1E261B" stroke-width="4.6" stroke-linejoin="round"/>

          <!-- Geformte vertikale Kunststoff-Streben vorne -->
          <polygon points="106,86 144,77 141,214 110,224" fill="#89C463" stroke="#1E261B" stroke-width="2.6" stroke-linejoin="round"/>
          <polygon points="144,77 177,69 167,207 141,214" fill="#73AF4E" stroke="#1E261B" stroke-width="2.6" stroke-linejoin="round"/>
          <polygon points="177,69 196,64 182,202 167,207" fill="#9BD477" stroke="#1E261B" stroke-width="2.6" stroke-linejoin="round"/>

          <!-- Lichtreflex auf vorderer Strebe -->
          <path d="M115,104 L118,208" stroke="#AEDF8D" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
          <path d="M185,84 L176,194" stroke="#B7E799" stroke-width="5" stroke-linecap="round" opacity="0.65"/>

          <!-- Schatten unter der Deckel-Lippe & Griffmulde vorne -->
          <polygon points="106,86 196,64 194,76 107,99" fill="#46752D" opacity="0.72"/>
          <polygon points="145,76 183,67 180,82 145,91" fill="#32571F" stroke="#1E261B" stroke-width="3" stroke-linejoin="round"/>

          <!-- Äußere Hauptkontur sauber verstärkt -->
          <path d="M54,66 L68,196 L110,224 L182,202 L196,64"
                fill="none" stroke="#1E261B" stroke-width="4.8" stroke-linejoin="round"/>
        </g>

        <!-- SEPARATER ANIMIERBARER KUNSTSTOFF-DECKEL (Referenzbild 2) -->
        <g class="bin-lid bin-lid-2">
          <!-- Unterer umlaufender Deckelrand -->
          <polygon points="44,58 106,84 205,60 202,48 106,72 47,46"
                   fill="#6EA84A" stroke="#1E261B" stroke-width="4.4" stroke-linejoin="round"/>
          <!-- Obere Deckelfläche -->
          <polygon points="47,46 135,24 202,48 106,72"
                   fill="#98CE72" stroke="#1E261B" stroke-width="4.4" stroke-linejoin="round"/>
          <!-- Konturierte Deckel-Erhebungen -->
          <path d="M62,46 L108,65 L142,57 L96,38 Z" fill="#82BC5B" stroke="#1E261B" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M142,57 L186,46 L140,29 L96,38 Z" fill="#A6DA82" stroke="#1E261B" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Kleiner weißer Aufkleber auf dem Deckel (Detail aus Bild 2) -->
          <ellipse cx="145" cy="46" rx="16" ry="7" transform="rotate(-12 145 46)" fill="#F9F7F1" stroke="#1E261B" stroke-width="2"/>
          <circle cx="144" cy="45" r="3" fill="#7D5A3B"/>
          <path d="M139,49 L145,45 L153,48" fill="none" stroke="#7D5A3B" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </svg>
    `,

    /**
     * STUFE 3: Grüner Müllcontainer auf 2 Rollen (Referenzbild 3)
     * 4 Rippen oben, seitliche Griffe, flacher langer Schatten, animierbarer Deckel
     */
    3: `
      <svg class="bin-svg bin-svg-3" viewBox="0 0 260 230" width="242" height="214" aria-hidden="true">
        <!-- Flacher langer Schatten nach rechts unten (wie in Referenzbild 3) -->
        <polygon class="bin-shadow" points="50,152 212,68 258,114 258,228 118,228 46,162" fill="#2A241E" opacity="0.16"/>
        <ellipse cx="130" cy="204" rx="92" ry="12" fill="#2A241E" opacity="0.14"/>

        <!-- Versteckter Waschbär (Easter Egg) -->
        ${erstelleWaschbaerPeekSvg(130, 68, 0.88)}

        <!-- Container-Körper & Rollen -->
        <g class="bin-body">
          <!-- Zwei Rollen-Halterungen & Räder (exakt nach Bild 3) -->
          <g class="container-wheels">
            <!-- Linke Rolle -->
            <path d="M72,175 L96,175 L92,188 L76,188 Z" fill="#3B4154" stroke="#1E261B" stroke-width="3.6" stroke-linejoin="round"/>
            <circle cx="84" cy="192" r="13" fill="#5D657A" stroke="#1E261B" stroke-width="4"/>
            <circle cx="84" cy="192" r="4.6" fill="#FFFFFF" stroke="#1E261B" stroke-width="2"/>
            <!-- Rechte Rolle -->
            <path d="M164,175 L188,175 L184,188 L168,188 Z" fill="#3B4154" stroke="#1E261B" stroke-width="3.6" stroke-linejoin="round"/>
            <circle cx="176" cy="192" r="13" fill="#5D657A" stroke="#1E261B" stroke-width="4"/>
            <circle cx="176" cy="192" r="4.6" fill="#FFFFFF" stroke="#1E261B" stroke-width="2"/>
          </g>

          <!-- Seitliche Hebe-Griffe (links & rechts) -->
          <rect x="33" y="88" width="18" height="14" rx="6" fill="#2F6620" stroke="#1E261B" stroke-width="4"/>
          <rect x="209" y="88" width="18" height="14" rx="6" fill="#2F6620" stroke="#1E261B" stroke-width="4"/>

          <!-- Dunkler Innenraum (sichtbar bei offenem Deckel) -->
          <rect x="46" y="70" width="168" height="14" rx="3" fill="#213E18" stroke="#1E261B" stroke-width="3.6"/>

          <!-- Hauptkörper (leicht trapezförmig mit abgerundeten unteren Ecken) -->
          <path d="M44,76 L216,76 L207,165 C206,174 198,180 189,180 L71,180 C62,180 54,174 53,165 Z"
                fill="#488A32" stroke="#1E261B" stroke-width="4.8" stroke-linejoin="round"/>

          <!-- Helleres Front-Panel rechts (wie im Referenzbild 3!) -->
          <path d="M104,88 L214,88 L208,162 C207,167 203,169 197,169 L106,169 C99,169 95,164 95,157 L95,97 C95,91 99,88 104,88 Z"
                fill="#63AE3F"/>

          <!-- Oberer Schattenstreifen direkt unter dem Deckel -->
          <rect x="45" y="76" width="170" height="12" fill="#3B7527"/>

          <!-- Vier vertikale gerundete Rippen oben (charakteristisch aus Bild 3!) -->
          <rect x="64"  y="76" width="14" height="36" rx="7" fill="#82CA53" stroke="#1E261B" stroke-width="3.6"/>
          <rect x="103" y="76" width="14" height="36" rx="7" fill="#82CA53" stroke="#1E261B" stroke-width="3.6"/>
          <rect x="143" y="76" width="14" height="36" rx="7" fill="#82CA53" stroke="#1E261B" stroke-width="3.6"/>
          <rect x="182" y="76" width="14" height="36" rx="7" fill="#82CA53" stroke="#1E261B" stroke-width="3.6"/>

          <!-- Hauptkörper-Kontur nochmals sauber obenauf -->
          <path d="M44,76 L216,76 L207,165 C206,174 198,180 189,180 L71,180 C62,180 54,174 53,165 Z"
                fill="none" stroke="#1E261B" stroke-width="4.8" stroke-linejoin="round"/>
        </g>

        <!-- SEPARATER ANIMIERBARER CONTAINER-DECKEL (Referenzbild 3) -->
        <g class="bin-lid bin-lid-3">
          <!-- Unterer Deckel-Steg -->
          <rect x="36" y="65" width="188" height="14" rx="5" fill="#67B13C" stroke="#1E261B" stroke-width="4.5"/>
          <!-- Oberer heller Deckel-Balken -->
          <rect x="36" y="52" width="188" height="15" rx="6" fill="#84CD56" stroke="#1E261B" stroke-width="4.5"/>
          <!-- Feine Highlight-Linie -->
          <line x1="48" y1="58" x2="212" y2="58" stroke="#A7E47D" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>
    `
  },

  /* ========================================================================
   * FLIEGENDER MÜLL (JE STUFE PASSEND)
   * ======================================================================== */
  muell: {
    // --- Stufe 1 ---
    papier: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M12,18 L20,8 L34,11 L41,24 L33,38 L16,40 L8,29 Z" fill="#F7F2E6" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M20,8 L24,23 L34,11 M24,23 L16,40 M24,23 L37,29" fill="none" stroke="#C6BDA8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M12,18 L24,23" stroke="#1E1B18" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    apfelkern: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M24,11 C25,6 28,4 31,4" fill="none" stroke="#6B4423" stroke-width="3" stroke-linecap="round"/>
        <path d="M14,13 C18,9 30,9 34,13 C33,17 29,18 28,24 C29,30 33,32 34,36 C29,41 19,41 14,36 C15,32 19,30 20,24 C19,18 15,17 14,13 Z" fill="#F4E5B8" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M14,13 C18,9 30,9 34,13 C31,16 17,16 14,13 Z" fill="#D9483B" stroke="#1E1B18" stroke-width="2.5"/>
        <path d="M14,36 C19,41 29,41 34,36 C30,33 18,33 14,36 Z" fill="#D9483B" stroke="#1E1B18" stroke-width="2.5"/>
        <ellipse cx="22" cy="23" rx="1.6" ry="2.6" fill="#3B2314"/>
        <ellipse cx="26" cy="25" rx="1.6" ry="2.6" fill="#3B2314"/>
      </svg>
    `,
    kaugummi: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M7,16 L16,20 L13,34 L6,30 Z" fill="#F29BB5" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M41,14 L32,19 L35,33 L42,28 Z" fill="#F29BB5" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <rect x="14" y="16" width="20" height="17" rx="4" transform="rotate(-6 24 24)" fill="#F56C94" stroke="#1E1B18" stroke-width="3"/>
        <line x1="18" y1="22" x2="30" y2="21" stroke="#FFE6EE" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="19" y1="27" x2="28" y2="26" stroke="#FFE6EE" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `,
    teebeutel: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M22,12 C23,5 33,6 35,14 L38,24" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="33" y="23" width="10" height="11" rx="2" transform="rotate(10 38 28)" fill="#E36D40" stroke="#1E1B18" stroke-width="2.4"/>
        <path d="M13,18 L18,12 L26,12 L31,18 L30,39 L14,39 Z" fill="#D4B082" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M15,28 L29,28 L28,37 L16,37 Z" fill="#8C5B32" opacity="0.7"/>
      </svg>
    `,

    // --- Stufe 2 ---
    banane: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <rect x="21" y="7" width="6" height="7" rx="2" fill="#6E4E2E" stroke="#1E1B18" stroke-width="2.6"/>
        <path d="M22,14 C16,22 10,25 6,34 C12,35 18,31 22,25" fill="#F2C94C" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M26,14 C32,22 38,25 42,34 C36,35 30,31 26,25" fill="#F2C94C" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M24,14 C22,25 18,33 17,40 C24,42 30,37 29,26 Z" fill="#F7DA6B" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
      </svg>
    `,
    pizza: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <polygon points="6,23 26,13 43,23 23,35" fill="#E6C38E" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="6,23 23,35 23,41 6,29" fill="#C9A26B" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="23,35 43,23 43,29 23,41" fill="#B58E58" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Fettfleck & kleine Pizza-Ecke -->
        <circle cx="24" cy="24" r="5" fill="#D14A32" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="24" cy="24" r="2" fill="#F5D061"/>
      </svg>
    `,
    dose: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <rect x="13" y="12" width="22" height="27" rx="4" fill="#B8C2CC" stroke="#1E1B18" stroke-width="3"/>
        <rect x="13" y="19" width="22" height="13" fill="#D9534F" stroke="#1E1B18" stroke-width="2.2"/>
        <ellipse cx="24" cy="12" rx="11" ry="4" fill="#DCE3EA" stroke="#1E1B18" stroke-width="2.8"/>
        <path d="M18,12 C18,6 28,5 32,10" fill="#9DA8B4" stroke="#1E1B18" stroke-width="2.4"/>
      </svg>
    `,
    schuh: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <path d="M10,14 L23,14 L26,25 L40,29 C42,30 42,36 39,37 L9,37 C7,37 7,33 8,28 Z" fill="#8D6346" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M8,34 L41,34 L40,38 L8,38 Z" fill="#3D3632" stroke="#1E1B18" stroke-width="2.4"/>
        <line x1="21" y1="20" x2="25" y2="20" stroke="#F4EFE6" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="23" y1="24" x2="27" y2="24" stroke="#F4EFE6" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `,

    // --- Stufe 3 ---
    zeitung: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <rect x="8" y="11" width="32" height="26" rx="3" transform="rotate(-7 24 24)" fill="#EFE6D5" stroke="#1E1B18" stroke-width="3"/>
        <line x1="13" y1="18" x2="33" y2="15" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="13" y="22" width="9" height="9" transform="rotate(-7 17 26)" fill="#96A89D" stroke="#1E1B18" stroke-width="1.8"/>
        <line x1="25" y1="22" x2="34" y2="21" stroke="#5A534A" stroke-width="2" stroke-linecap="round"/>
        <line x1="25" y1="26" x2="34" y2="25" stroke="#5A534A" stroke-width="2" stroke-linecap="round"/>
        <line x1="26" y1="30" x2="33" y2="29" stroke="#5A534A" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    schirm: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <path d="M24,22 L24,38 C24,42 18,42 18,38" fill="none" stroke="#6E4E2E" stroke-width="3" stroke-linecap="round"/>
        <path d="M7,25 C10,12 20,10 24,14 C29,9 39,14 42,21 L34,24 L27,19 L21,25 L14,22 Z" fill="#3C78A8" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <line x1="24" y1="9" x2="24" y2="14" stroke="#1E1B18" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `,
    flasche: `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <rect x="20" y="6" width="8" height="5" rx="1.5" fill="#D9483B" stroke="#1E1B18" stroke-width="2.4"/>
        <path d="M21,11 L27,11 L28,16 L32,21 L32,39 C32,41 30,42 28,42 L20,42 C18,42 16,41 16,39 L16,21 L20,16 Z" fill="#A9DCF0" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <rect x="16" y="25" width="16" height="9" fill="#5CB85C" stroke="#1E1B18" stroke-width="2"/>
        <line x1="20" y1="19" x2="20" y2="23" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `,
    graete: `
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <path d="M12,24 L37,24" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/>
        <path d="M8,24 C8,18 14,16 18,19 L18,29 C14,32 8,30 8,24 Z" fill="#F2EDE4" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="13" cy="23" r="1.5" fill="#1E1B18"/>
        <path d="M37,24 L43,17 L41,24 L43,31 Z" fill="#F2EDE4" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="23" y1="17" x2="23" y2="31" stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="28" y1="18" x2="28" y2="30" stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="33" y1="20" x2="33" y2="28" stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `
  },

  /* ========================================================================
   * AUTOMATISIERUNGS-ICONS
   * ======================================================================== */
  einheiten: {
    waschbaer: `
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <path d="M11,16 L8,7 L19,12 Z" fill="#6F747A" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M37,16 L40,7 L29,12 Z" fill="#6F747A" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <ellipse cx="24" cy="26" rx="18" ry="14" fill="#92979D" stroke="#1E1B18" stroke-width="2.8"/>
        <path d="M9,23 Q15,17 22,23 Q15,31 9,23 Z" fill="#2A2827"/>
        <path d="M39,23 Q33,17 26,23 Q33,31 39,23 Z" fill="#2A2827"/>
        <circle cx="16" cy="23" r="2.3" fill="#FFFFFF"/>
        <circle cx="32" cy="23" r="2.3" fill="#FFFFFF"/>
        <circle cx="16.5" cy="23" r="1.2" fill="#1E1B18"/>
        <circle cx="32.5" cy="23" r="1.2" fill="#1E1B18"/>
        <ellipse cx="24" cy="31" rx="7.5" ry="5.5" fill="#F2ECE4" stroke="#1E1B18" stroke-width="2"/>
        <ellipse cx="24" cy="29" rx="3.4" ry="2.2" fill="#1E1B18"/>
      </svg>
    `,
    taube: `
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <path d="M12,33 C12,23 19,20 26,20 L34,14 C37,12 40,15 38,19 L34,26 C34,34 26,38 15,38 L8,39 Z" fill="#8EA2B2" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M27,20 L35,17 L33,24 L25,25 Z" fill="#5D9B7E"/>
        <path d="M38,16 L44,18 L37,20 Z" fill="#E6A832" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="34" cy="16" r="1.8" fill="#1E1B18"/>
        <path d="M17,27 C21,25 27,26 29,31 C24,34 18,33 17,27 Z" fill="#6E8294" stroke="#1E1B18" stroke-width="2.2"/>
        <line x1="21" y1="38" x2="20" y2="43" stroke="#D96B52" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="27" y1="38" x2="28" y2="43" stroke="#D96B52" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
    ratte: `
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <path d="M12,32 C5,33 4,24 10,22" fill="none" stroke="#E0949E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="26" cy="15" r="5" fill="#A08B7D" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="26" cy="15" r="2.6" fill="#E8A9B2"/>
        <path d="M12,33 C12,22 20,18 30,20 L40,26 C42,27 42,30 39,31 L30,35 L14,35 Z" fill="#9E897B" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Kurier-Rucksack -->
        <rect x="16" y="18" width="10" height="11" rx="3" fill="#D97236" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="34" cy="25" r="1.8" fill="#1E1B18"/>
        <circle cx="41" cy="28" r="2.2" fill="#E07D8B" stroke="#1E1B18" stroke-width="1.6"/>
      </svg>
    `,
    nachtschicht: `
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#2A344D" stroke="#1E1B18" stroke-width="2.8"/>
        <path d="M31,11 C25,13 24,22 30,26 C24,27 19,21 21,15 C22,11 27,9 31,11 Z" fill="#F5D061"/>
        <!-- Stirnlampen-Kegel -->
        <polygon points="24,26 40,21 40,34" fill="#FFE680" opacity="0.45"/>
        <!-- Waschbär-Kopf mit Kappe -->
        <ellipse cx="21" cy="31" rx="11" ry="8" fill="#8C9197" stroke="#1E1B18" stroke-width="2.4"/>
        <path d="M11,26 C13,20 29,20 31,26 Z" fill="#3F4B66" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="24" cy="24" r="3" fill="#FFE680" stroke="#1E1B18" stroke-width="1.8"/>
      </svg>
    `,
    einkaufswagen: `
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <!-- Müllhaufen im Wagen -->
        <circle cx="23" cy="18" r="6" fill="#7CB856" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="31" cy="19" r="5" fill="#E6A832" stroke="#1E1B18" stroke-width="2.4"/>
        <rect x="24" y="13" width="6" height="8" rx="1.5" fill="#E06348" stroke="#1E1B18" stroke-width="2.2"/>
        <!-- Wagenkorb -->
        <path d="M6,13 L12,13 L17,33 L38,33 L42,19 L14,19" fill="none" stroke="#1E1B18" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="16" y1="26" x2="39" y2="26" stroke="#1E1B18" stroke-width="2.2"/>
        <line x1="23" y1="19" x2="24" y2="33" stroke="#1E1B18" stroke-width="2.2"/>
        <line x1="31" y1="19" x2="31" y2="33" stroke="#1E1B18" stroke-width="2.2"/>
        <circle cx="19" cy="39" r="3.5" fill="#5D657A" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="35" cy="39" r="3.5" fill="#5D657A" stroke="#1E1B18" stroke-width="2.4"/>
      </svg>
    `
  },

  /* ========================================================================
   * UPGRADE-ICONS
   * ======================================================================== */
  upgrades: {
    krallen: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M12,35 C12,24 17,15 24,10 C19,18 18,27 19,35 Z" fill="#F2ECE4" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M22,38 C22,26 27,16 35,10 C30,19 29,29 30,38 Z" fill="#F2ECE4" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M32,37 C33,28 37,20 42,16 C39,24 38,31 38,37 Z" fill="#F2ECE4" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
      </svg>
    `,
    vorderpfoten: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <ellipse cx="24" cy="31" rx="11" ry="9" fill="#6F747A" stroke="#1E1B18" stroke-width="2.8"/>
        <ellipse cx="13" cy="21" rx="3.4" ry="5.5" transform="rotate(-20 13 21)" fill="#6F747A" stroke="#1E1B18" stroke-width="2.5"/>
        <ellipse cx="20" cy="16" rx="3.4" ry="6" transform="rotate(-6 20 16)" fill="#6F747A" stroke="#1E1B18" stroke-width="2.5"/>
        <ellipse cx="28" cy="16" rx="3.4" ry="6" transform="rotate(6 28 16)" fill="#6F747A" stroke="#1E1B18" stroke-width="2.5"/>
        <ellipse cx="35" cy="21" rx="3.4" ry="5.5" transform="rotate(20 35 21)" fill="#6F747A" stroke="#1E1B18" stroke-width="2.5"/>
        <ellipse cx="24" cy="32" rx="5.5" ry="4" fill="#D9B7AD"/>
      </svg>
    `,
    ruettler: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="14" y="16" width="20" height="22" rx="3" transform="rotate(-6 24 27)" fill="#65B041" stroke="#1E1B18" stroke-width="2.8"/>
        <rect x="12" y="12" width="24" height="5" rx="2" transform="rotate(-6 24 14)" fill="#84CD56" stroke="#1E1B18" stroke-width="2.6"/>
        <path d="M6,18 Q9,24 6,30" fill="none" stroke="#E07A2F" stroke-width="3" stroke-linecap="round"/>
        <path d="M42,16 Q39,22 42,28" fill="none" stroke="#E07A2F" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
    training: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M12,24 C12,17 18,13 26,13 L39,13 L39,21 L32,23 C31,30 25,35 19,35 C14,35 12,30 12,24 Z" fill="#E6A832" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="20" cy="25" r="4.5" fill="#FFF3CF" stroke="#1E1B18" stroke-width="2.2"/>
        <line x1="8" y1="14" x2="12" y2="17" stroke="#E07A2F" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="6" y1="22" x2="10" y2="22" stroke="#E07A2F" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `,
    klettertechnik: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M12,22 A13,13 0 1,1 35,28" fill="none" stroke="#3E82B5" stroke-width="3.6" stroke-linecap="round"/>
        <polygon points="39,25 35,34 29,26" fill="#3E82B5" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="24" cy="26" rx="7" ry="6" fill="#6F747A" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="19" cy="19" r="2.2" fill="#6F747A" stroke="#1E1B18" stroke-width="1.8"/>
        <circle cx="24" cy="17" r="2.2" fill="#6F747A" stroke="#1E1B18" stroke-width="1.8"/>
        <circle cx="29" cy="19" r="2.2" fill="#6F747A" stroke="#1E1B18" stroke-width="1.8"/>
      </svg>
    `,
    schlossknacker: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M17,22 L17,15 C17,9 29,9 31,14" fill="none" stroke="#8C96A1" stroke-width="4" stroke-linecap="round"/>
        <rect x="12" y="21" width="24" height="19" rx="4" fill="#E6A832" stroke="#1E1B18" stroke-width="2.8"/>
        <circle cx="24" cy="29" r="3" fill="#1E1B18"/>
        <line x1="24" y1="31" x2="24" y2="35" stroke="#1E1B18" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `,
    pfuetze: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M24,7 C24,7 33,17 33,22 C33,27 29,30 24,30 C19,30 15,27 15,22 C15,17 24,7 24,7 Z" fill="#4BA7DE" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <ellipse cx="24" cy="36" rx="17" ry="6" fill="#68BCEB" stroke="#1E1B18" stroke-width="2.6"/>
        <path d="M19,21 C19,18 21,15 23,13" fill="none" stroke="#DFF4FF" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `,
    nachtmaske: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M8,24 C10,16 20,17 24,22 C28,17 38,16 40,24 C41,31 32,34 24,29 C16,34 7,31 8,24 Z" fill="#2A2D36" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <ellipse cx="16.5" cy="24" rx="4" ry="2.8" fill="#FFF4C2"/>
        <ellipse cx="31.5" cy="24" rx="4" ry="2.8" fill="#FFF4C2"/>
        <path d="M35,8 C32,10 32,15 36,16 C33,17 29,14 30,10 C31,8 33,7 35,8 Z" fill="#F5D061"/>
      </svg>
    `,
    winterspeck: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M17,12 L31,12 L28,18 L20,18 Z" fill="#C9965B" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M14,20 C10,27 11,39 24,39 C37,39 38,27 34,20 Z" fill="#D9A86C" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <line x1="17" y1="18" x2="31" y2="18" stroke="#D9483B" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="24" cy="29" r="5" fill="#7CB856" stroke="#1E1B18" stroke-width="2.2"/>
      </svg>
    `,
    gartenhuette: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="11" y="21" width="26" height="19" rx="2" fill="#B87E4B" stroke="#1E1B18" stroke-width="2.8"/>
        <polygon points="7,23 24,9 41,23" fill="#C9523E" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <rect x="20" y="27" width="8" height="13" fill="#6E4423" stroke="#1E1B18" stroke-width="2.4"/>
        <circle cx="26" cy="34" r="1.2" fill="#F5D061"/>
      </svg>
    `,
    container_lager: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="8" y="17" width="32" height="21" rx="4" fill="#4B8E35" stroke="#1E1B18" stroke-width="2.8"/>
        <rect x="6" y="13" width="36" height="6" rx="2.5" fill="#82CA53" stroke="#1E1B18" stroke-width="2.6"/>
        <line x1="16" y1="21" x2="16" y2="34" stroke="#2D5E1E" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="24" y1="21" x2="24" y2="34" stroke="#2D5E1E" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="32" y1="21" x2="32" y2="34" stroke="#2D5E1E" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
    deckel_klopfer: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <path d="M12,38 L24,24" stroke="#8C96A1" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="20" y="11" width="16" height="10" rx="3" transform="rotate(35 28 16)" fill="#E07A2F" stroke="#1E1B18" stroke-width="2.8"/>
        <path d="M35,28 L41,30 M32,33 L38,37" stroke="#E6A817" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="12" cy="38" r="4" fill="#5D657A" stroke="#1E1B18" stroke-width="2.4"/>
      </svg>
    `,
    regenfass: `
      <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="11" y="10" width="22" height="29" rx="5" fill="#9E6A3D" stroke="#1E1B18" stroke-width="2.8"/>
        <line x1="11" y1="18" x2="33" y2="18" stroke="#4D535B" stroke-width="3"/>
        <line x1="11" y1="31" x2="33" y2="31" stroke="#4D535B" stroke-width="3"/>
        <path d="M33,24 L39,24" stroke="#4D535B" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M39,28 C39,28 43,33 43,36 C43,38.5 41.2,40 39,40 C36.8,40 35,38.5 35,36 C35,33 39,28 39,28 Z" fill="#4BA7DE" stroke="#1E1B18" stroke-width="2.2"/>
      </svg>
    `
  },

  /* ========================================================================
   * 6 SELTENE FUNDSTÜCKE (REGAL & GOLDGLITZERNDE FLUG-ITEMS)
   * ======================================================================== */
  fundstuecke: {
    socke: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <path d="M22,8 L36,8 L36,29 C36,34 33,38 27,40 L17,45 C12,47 8,42 11,37 L21,30 Z" fill="#F4EFE6" stroke="#1E1B18" stroke-width="3.2" stroke-linejoin="round"/>
        <rect x="22" y="12" width="14" height="4.5" fill="#D9483B"/>
        <rect x="22" y="19" width="14" height="4" fill="#3C78A8"/>
        <path d="M17,45 C12,47 8,42 11,37 L15,34 L21,43 Z" fill="#E6A832" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>
    `,
    tastenhandy: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <rect x="15" y="6" width="26" height="44" rx="7" fill="#3B4D6B" stroke="#1E1B18" stroke-width="3.2"/>
        <rect x="19" y="11" width="18" height="13" rx="2.5" fill="#A9C99B" stroke="#1E1B18" stroke-width="2.4"/>
        <rect x="20" y="28" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="26" y="28" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="32" y="28" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="20" y="34" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="26" y="34" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="32" y="34" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="20" y="40" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="26" y="40" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
        <rect x="32" y="40" width="4" height="3.5" rx="1" fill="#DCE3EA"/>
      </svg>
    `,
    kronkorken: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <polygon points="28,6 33,11 40,9 42,16 49,19 46,26 50,32 44,37 44,44 37,44 32,50 26,46 19,49 16,42 9,40 11,33 6,28 11,23 9,16 16,14 19,7 25,10"
                 fill="#F2BD2B" stroke="#1E1B18" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="28" cy="28" r="13" fill="#FFD966" stroke="#1E1B18" stroke-width="2.4"/>
        <path d="M23,22 L28,19 L33,22 M23,34 L28,37 L33,34" fill="none" stroke="#B87A14" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `,
    pfandbon: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <path d="M14,9 L42,9 L42,46 L37,42 L33,46 L28,42 L23,46 L19,42 L14,46 Z" fill="#F9F4E6" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <line x1="19" y1="16" x2="37" y2="16" stroke="#8C8375" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="19" y1="22" x2="33" y2="22" stroke="#B0A798" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Barcode -->
        <line x1="19" y1="29" x2="19" y2="38" stroke="#1E1B18" stroke-width="2.4"/>
        <line x1="23" y1="29" x2="23" y2="38" stroke="#1E1B18" stroke-width="1.6"/>
        <line x1="27" y1="29" x2="27" y2="38" stroke="#1E1B18" stroke-width="3"/>
        <line x1="32" y1="29" x2="32" y2="38" stroke="#1E1B18" stroke-width="1.8"/>
        <line x1="36" y1="29" x2="36" y2="38" stroke="#1E1B18" stroke-width="2.4"/>
      </svg>
    `,
    doener: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <!-- Fladenbrot & Füllung -->
        <ellipse cx="28" cy="21" rx="16" ry="11" fill="#E3B26B" stroke="#1E1B18" stroke-width="3"/>
        <circle cx="21" cy="19" r="4" fill="#6BB344" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="33" cy="18" r="4" fill="#6BB344" stroke="#1E1B18" stroke-width="2"/>
        <circle cx="27" cy="17" r="3.5" fill="#D9483B" stroke="#1E1B18" stroke-width="1.8"/>
        <circle cx="28" cy="22" r="4" fill="#8C5332"/>
        <!-- Alufolie -->
        <path d="M12,23 L44,23 L38,47 L18,47 Z" fill="#C9D2DB" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18,27 L24,44 M34,27 L30,44" stroke="#EFF4F8" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
    usb_stick: `
      <svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true">
        <rect x="21" y="7" width="14" height="12" rx="1.5" fill="#CED6DE" stroke="#1E1B18" stroke-width="2.8"/>
        <rect x="24" y="11" width="3" height="3.5" fill="#1E1B18"/>
        <rect x="29" y="11" width="3" height="3.5" fill="#1E1B18"/>
        <rect x="17" y="18" width="22" height="30" rx="5" fill="#E07A2F" stroke="#1E1B18" stroke-width="3"/>
        <circle cx="28" cy="41" r="2.8" fill="#FAF4E8" stroke="#1E1B18" stroke-width="2"/>
        <line x1="28" y1="24" x2="28" y2="33" stroke="#FFE3C2" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `
  },

  /* ========================================================================
   * UI & TROPHÄEN-ICONS (EINHEITLICHER COMIC-STIL)
   * ======================================================================== */
  ui: {
    zahnrad: `
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d="M13.5,3 L18.5,3 L19.4,6.4 C20.6,6.8 21.7,7.5 22.6,8.3 L26,7.1 L28.5,11.4 L25.8,13.8 C26,14.5 26.1,15.2 26.1,16 C26.1,16.8 26,17.5 25.8,18.2 L28.5,20.6 L26,24.9 L22.6,23.7 C21.7,24.5 20.6,25.2 19.4,25.6 L18.5,29 L13.5,29 L12.6,25.6 C11.4,25.2 10.3,24.5 9.4,23.7 L6,24.9 L3.5,20.6 L6.2,18.2 C6,17.5 5.9,16.8 5.9,16 C5.9,15.2 6,14.5 6.2,13.8 L3.5,11.4 L6,7.1 L9.4,8.3 C10.3,7.5 11.4,6.8 12.6,6.4 Z"
              fill="#B3B8BD" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="4.6" fill="#FFF8EC" stroke="#1E1B18" stroke-width="2.4"/>
      </svg>
    `,
    muell_symbol: `
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d="M9,11 L23,11 L21.5,27 C21.4,28.2 20.4,29 19.2,29 L12.8,29 C11.6,29 10.6,28.2 10.5,27 Z" fill="#6BB43F" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="7" y="7" width="18" height="4.5" rx="2" fill="#88CE5A" stroke="#1E1B18" stroke-width="2.4"/>
        <path d="M13,7 L13,4.5 L19,4.5 L19,7" fill="none" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="14" y1="15" x2="14" y2="24" stroke="#2D5E1E" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="18" y1="15" x2="18" y2="24" stroke="#2D5E1E" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `,
    tab_auto: `
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d="M7,12 L5,6 L12,9 Z" fill="#7D838A" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M25,12 L27,6 L20,9 Z" fill="#7D838A" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
        <ellipse cx="16" cy="18" rx="12" ry="9.5" fill="#9FA5AC" stroke="#1E1B18" stroke-width="2.3"/>
        <path d="M6.5,16 Q10.5,12 14.5,16 Q10.5,21 6.5,16 Z" fill="#231F1D"/>
        <path d="M25.5,16 Q21.5,12 17.5,16 Q21.5,21 25.5,16 Z" fill="#231F1D"/>
        <circle cx="11" cy="16" r="1.4" fill="#FFFFFF"/>
        <circle cx="21" cy="16" r="1.4" fill="#FFFFFF"/>
        <ellipse cx="16" cy="21" rx="4.5" ry="3.2" fill="#F2ECE4" stroke="#1E1B18" stroke-width="1.6"/>
        <circle cx="16" cy="20" r="1.7" fill="#1E1B18"/>
      </svg>
    `,
    tab_upgrades: `
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d="M16,4 L26,15 L20.5,15 L20.5,27 L11.5,27 L11.5,15 L6,15 Z" fill="#E69A32" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>
    `,
    tab_trophaeen: `
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <path d="M9,6 L23,6 L22,15 C22,19 19.3,21.5 16,21.5 C12.7,21.5 10,19 10,15 Z" fill="#F2BD2B" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M10,9 L6,9 C6,14 7.5,16 10,16" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M22,9 L26,9 C26,14 24.5,16 22,16" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="16" y1="21.5" x2="16" y2="26" stroke="#1E1B18" stroke-width="2.6"/>
        <rect x="11" y="25.5" width="10" height="3.5" rx="1.2" fill="#C98A1A" stroke="#1E1B18" stroke-width="2.2"/>
      </svg>
    `,
    mond: `
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M17.5,15.5 C12.8,15.5 9.5,12.2 9.5,7.5 C9.5,6.1 9.9,4.8 10.5,3.7 C6.6,4.5 3.8,8 3.8,12.2 C3.8,16.9 7.6,20.7 12.3,20.7 C15.9,20.7 19,18.4 20.1,15.2 C19.3,15.4 18.4,15.5 17.5,15.5 Z"
              fill="#F5D061" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `,
    schliessen: `
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <line x1="6" y1="6" x2="18" y2="18" stroke="#1E1B18" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="18" y1="6" x2="6" y2="18" stroke="#1E1B18" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `,
    umzug: `
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M4,12 L13,5 L13,9.5 L20,9.5 L20,14.5 L13,14.5 L13,19 Z" transform="rotate(180 12 12)" fill="#7CB856" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `,
    haken: `
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M5,12.5 L10,17.5 L19,7" fill="none" stroke="#3D7E28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,
    rang_pokal: (farbe, isUrkunde) => isUrkunde ? `
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <rect x="8" y="6" width="24" height="28" rx="3" fill="#F5E6C8" stroke="#1E1B18" stroke-width="2.4"/>
        <line x1="13" y1="13" x2="27" y2="13" stroke="#8C6D46" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="13" y1="18" x2="24" y2="18" stroke="#A68B66" stroke-width="2" stroke-linecap="round"/>
        <circle cx="24" cy="26" r="4.5" fill="${farbe}" stroke="#1E1B18" stroke-width="2"/>
      </svg>
    ` : `
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <path d="M11,8 L29,8 L27.5,19 C27.5,24 24,27 20,27 C16,27 12.5,24 12.5,19 Z" fill="${farbe}" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M12,11 L7,11 C7,17 9,19 12,19" fill="none" stroke="#1E1B18" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M28,11 L33,11 C33,17 31,19 28,19" fill="none" stroke="#1E1B18" stroke-width="2.3" stroke-linecap="round"/>
        <line x1="20" y1="27" x2="20" y2="32" stroke="#1E1B18" stroke-width="2.8"/>
        <rect x="13" y="31" width="14" height="4.5" rx="1.5" fill="#5A4E43" stroke="#1E1B18" stroke-width="2.3"/>
      </svg>
    `,
    geheim_gesperrt: `
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <circle cx="20" cy="20" r="15" fill="#D5CCB9" stroke="#1E1B18" stroke-width="2.5"/>
        <path d="M16,15 C16,12 24,11.5 24,15.5 C24,18.5 20,19 20,22.5" fill="none" stroke="#5A5247" stroke-width="3" stroke-linecap="round"/>
        <circle cx="20" cy="27.5" r="2" fill="#5A5247"/>
      </svg>
    `,
    geheim_frei: `
      <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <polygon points="20,4 24.5,13.5 35,15 27.5,22.5 29.2,33 20,28 10.8,33 12.5,22.5 5,15 15.5,13.5"
                 fill="#F2BD2B" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="20" cy="20" r="4" fill="#FFF4C2"/>
      </svg>
    `,
    pfuetze_btn: `
      <svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <ellipse cx="28" cy="39" rx="22" ry="9" fill="#53B0E8" stroke="#1E1B18" stroke-width="3"/>
        <ellipse cx="24" cy="38" rx="9" ry="3" fill="#9BD8F8" opacity="0.8"/>
        <path d="M28,10 C28,10 37,20 37,26 C37,31 33,34 28,34 C23,34 19,31 19,26 C19,20 28,10 28,10 Z"
              fill="#3B97D3" stroke="#1E1B18" stroke-width="3" stroke-linejoin="round"/>
        <path d="M24,25 C24,22 25.5,19 27,16.5" fill="none" stroke="#DFF4FF" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `
  },

  /* ========================================================================
   * RETRO-ZEITUNGS-FALLBACK-ILLUSTRATIONEN
   * Werden automatisch gezeigt, falls bilder/zeitung_*.png nicht vorhanden ist
   * ======================================================================== */
  zeitungFallback: {
    start: `
      <svg viewBox="0 0 320 155" width="100%" height="100%" aria-hidden="true">
        <rect width="320" height="155" fill="#E3D7BE"/>
        <!-- Hinterhof-Zaun im Retro-Druckstil -->
        <g stroke="#2C2620" stroke-width="2.2" fill="#C9BC9E">
          <rect x="12" y="64" width="24" height="72"/>
          <rect x="40" y="64" width="24" height="72"/>
          <rect x="68" y="64" width="24" height="72"/>
          <rect x="96" y="64" width="24" height="72"/>
          <rect x="124" y="64" width="24" height="72"/>
          <rect x="152" y="64" width="24" height="72"/>
          <rect x="180" y="64" width="24" height="72"/>
          <rect x="208" y="64" width="24" height="72"/>
          <rect x="236" y="64" width="24" height="72"/>
          <rect x="264" y="64" width="24" height="72"/>
          <rect x="292" y="64" width="20" height="72"/>
        </g>
        <rect x="0" y="124" width="320" height="31" fill="#B5A689" stroke="#2C2620" stroke-width="2.2"/>
        <!-- Kleiner Blecheimer in der Mitte -->
        <rect x="132" y="76" width="54" height="58" rx="4" fill="#9E9A90" stroke="#2C2620" stroke-width="3"/>
        <ellipse cx="159" cy="76" rx="29" ry="7" fill="#B8B3A7" stroke="#2C2620" stroke-width="3"/>
        <!-- Neugieriger Waschbär lugt hervor -->
        <ellipse cx="159" cy="60" rx="22" ry="15" fill="#7D7A74" stroke="#2C2620" stroke-width="3"/>
        <path d="M140,51 L136,39 L149,47 Z" fill="#63605B" stroke="#2C2620" stroke-width="2.5"/>
        <path d="M178,51 L182,39 L169,47 Z" fill="#63605B" stroke="#2C2620" stroke-width="2.5"/>
        <path d="M142,58 Q150,51 157,58 Q150,65 142,58 Z" fill="#2C2620"/>
        <path d="M176,58 Q168,51 161,58 Q168,65 176,58 Z" fill="#2C2620"/>
        <circle cx="150" cy="58" r="2.2" fill="#F2E9D5"/>
        <circle cx="168" cy="58" r="2.2" fill="#F2E9D5"/>
        <ellipse cx="159" cy="66" rx="8" ry="5" fill="#F2E9D5" stroke="#2C2620" stroke-width="2"/>
        <ellipse cx="159" cy="64" rx="3.2" ry="2" fill="#2C2620"/>
        <!-- Fragezeichen über dem Waschbären -->
        <text x="206" y="54" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="#2C2620">?</text>
      </svg>
    `,
    vorort: `
      <svg viewBox="0 0 320 155" width="100%" height="100%" aria-hidden="true">
        <rect width="320" height="155" fill="#E3D7BE"/>
        <!-- Vorort-Häuschen im Hintergrund -->
        <polygon points="24,84 74,44 124,84" fill="#9E937C" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="34" y="84" width="80" height="44" fill="#D5C8AC" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="52" y="96" width="16" height="16" fill="#2C2620"/>
        <rect x="82" y="96" width="16" height="32" fill="#7D725D" stroke="#2C2620" stroke-width="2"/>
        <!-- Hecke & Straße -->
        <ellipse cx="248" cy="116" rx="52" ry="24" fill="#8C997B" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="0" y="124" width="320" height="31" fill="#B5A689" stroke="#2C2620" stroke-width="2.2"/>
        <!-- Große Mülltonne rechts -->
        <polygon points="154,68 202,68 196,134 160,134" fill="#7B9668" stroke="#2C2620" stroke-width="3"/>
        <rect x="148" y="56" width="60" height="12" rx="3" fill="#96B082" stroke="#2C2620" stroke-width="3"/>
        <!-- Zwei Waschbären auf Erkundungstour -->
        <ellipse cx="144" cy="122" rx="16" ry="11" fill="#6F6C66" stroke="#2C2620" stroke-width="2.5"/>
        <circle cx="157" cy="115" r="9" fill="#85817A" stroke="#2C2620" stroke-width="2.5"/>
        <circle cx="160" cy="114" r="2" fill="#2C2620"/>
        <ellipse cx="224" cy="124" rx="15" ry="10" fill="#6F6C66" stroke="#2C2620" stroke-width="2.5"/>
        <circle cx="212" cy="117" r="8.5" fill="#85817A" stroke="#2C2620" stroke-width="2.5"/>
        <circle cx="209" cy="116" r="2" fill="#2C2620"/>
      </svg>
    `,
    stadt: `
      <svg viewBox="0 0 320 155" width="100%" height="100%" aria-hidden="true">
        <rect width="320" height="155" fill="#E3D7BE"/>
        <!-- Stadt-Skyline im Retro-Stil -->
        <rect x="18" y="34" width="44" height="94" fill="#B8AC93" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="70" y="18" width="54" height="110" fill="#A69A82" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="196" y="24" width="52" height="104" fill="#A69A82" stroke="#2C2620" stroke-width="2.5"/>
        <rect x="256" y="42" width="46" height="86" fill="#B8AC93" stroke="#2C2620" stroke-width="2.5"/>
        <!-- Fenster-Raster -->
        <g fill="#2C2620" opacity="0.65">
          <rect x="82" y="30" width="10" height="10"/><rect x="102" y="30" width="10" height="10"/>
          <rect x="82" y="48" width="10" height="10"/><rect x="102" y="48" width="10" height="10"/>
          <rect x="208" y="36" width="10" height="10"/><rect x="228" y="36" width="10" height="10"/>
          <rect x="208" y="54" width="10" height="10"/><rect x="228" y="54" width="10" height="10"/>
        </g>
        <rect x="0" y="124" width="320" height="31" fill="#9E9178" stroke="#2C2620" stroke-width="2.2"/>
        <!-- Grüner Container mit Waschbär-Anführer oben drauf -->
        <rect x="116" y="84" width="88" height="44" rx="5" fill="#6F945B" stroke="#2C2620" stroke-width="3"/>
        <rect x="112" y="75" width="96" height="10" rx="3" fill="#89AD74" stroke="#2C2620" stroke-width="3"/>
        <circle cx="134" cy="134" r="6" fill="#3B3A38" stroke="#2C2620" stroke-width="2"/>
        <circle cx="186" cy="134" r="6" fill="#3B3A38" stroke="#2C2620" stroke-width="2"/>
        <!-- Waschbär posiert auf dem Container -->
        <ellipse cx="160" cy="60" rx="16" ry="12" fill="#7D7A74" stroke="#2C2620" stroke-width="2.8"/>
        <path d="M148,50 L144,40 L155,47 Z" fill="#5D5B56" stroke="#2C2620" stroke-width="2.2"/>
        <path d="M172,50 L176,40 L165,47 Z" fill="#5D5B56" stroke="#2C2620" stroke-width="2.2"/>
        <rect x="148" y="56" width="24" height="6" rx="2" fill="#2C2620"/>
        <circle cx="154" cy="59" r="1.6" fill="#F2E9D5"/>
        <circle cx="166" cy="59" r="1.6" fill="#F2E9D5"/>
      </svg>
    `
  }
};

/* --------------------------------------------------------------------------
 * STUFEN-DEFINITIONEN (PHASE 1: STUFEN 1 BIS 3)
 * -------------------------------------------------------------------------- */
const STUFEN = {
  1: {
    id: 1,
    name: 'Kleiner Blech-Mülleimer',
    ort: 'Hinterhof',
    schwelle: 0,
    muellPool: ['papier', 'apfelkern', 'kaugummi', 'teebeutel']
  },
  2: {
    id: 2,
    name: 'Große Kunststoff-Mülltonne',
    ort: 'Vorort',
    schwelle: 10000,
    muellPool: ['banane', 'pizza', 'dose', 'schuh']
  },
  3: {
    id: 3,
    name: 'Grüner Müllcontainer',
    ort: 'Stadtgebiet',
    schwelle: 75000,
    muellPool: ['zeitung', 'schirm', 'flasche', 'graete', 'banane']
  }
};

/* --------------------------------------------------------------------------
 * ZEITUNGS-AUSGABEN (RETRO-LOKALBLATT)
 * -------------------------------------------------------------------------- */
const ZEITUNGEN = {
  start: {
    blatt: 'DER TÄGLICHE MÜLLBOTE',
    ausgabe: 'Lokalteil · Ausgabe 1',
    schlagzeile: 'Waschbären, eine invasive Spezies?',
    bildPfad: 'bilder/zeitung_start.png',
    fallbackKey: 'start',
    text: 'Anwohner melden seit dem frühen Morgen verdächtiges Rascheln an einem verbeulten Blecheimer im Hinterhof. Fachleute stufen die maskierten Kleinsäuger offiziell als „höchst anpassungsfähige Neubürger mit ausgeprägtem Interesse an Apfelkernen“ ein. Der Gemeinderat mahnt zur Ruhe – empfiehlt jedoch, gebrauchte Teebeutel künftig schwerer zu bewachen.'
  },
  vorort: {
    blatt: 'VORORT-KURIER',
    ausgabe: 'Sondermeldung · Lokalressort',
    schlagzeile: 'Waschbären erreichen Vororte',
    bildPfad: 'bilder/zeitung_vorort.png',
    fallbackKey: 'vorort',
    text: 'Die beschaulichen Reihenhaussiedlungen verzeichnen einen sprunghaften Anstieg professionell geöffneter Kunststoff-Mülltonnen. Augenzeugen berichten von geordneten Gruppen, die leere Pizzakartons und Bananenschalen mit bemerkenswerter Effizienz abtransportieren. Ein Sprecher der Müllabfuhr lobte versehentlich die „vorbildliche Vorsortierung“.'
  },
  stadt: {
    blatt: 'METROPOL-ANZEIGER',
    ausgabe: 'Titelblatt · Eilmeldung',
    schlagzeile: 'Waschbären in Städten gesichtet',
    bildPfad: 'bilder/zeitung_stadt.png',
    fallbackKey: 'stadt',
    text: 'Erstmals wurden organisierte Waschbär-Banden an großvolumigen Rollcontainern mitten im Stadtgebiet dokumentiert. Zwischen Pfandflaschen, kaputten Regenschirmen und zerknüllten Tageszeitungen scheint sich eine regelrechte Logistikkette gebildet zu haben. Die Stadtverwaltung kündigte eine Kommission an – deren Sitzungsprotokoll prompt im Container landete.'
  }
};

/* --------------------------------------------------------------------------
 * STORY-POPUPS BEI STUFENAUFSTIEG
 * -------------------------------------------------------------------------- */
const STORY_EREIGNISSE = {
  stufe2: {
    zielStufe: 2,
    schwelle: 10000,
    titel: 'Der Hinterhof wird zu klein!',
    text: '10.000 Müll gesammelt! Der kleine Blecheimer platzt aus allen Nähten. Am Straßenrand des Vororts wartet eine prächtige, randvolle Kunststoff-Mülltonne auf neue Bewohner.',
    optionen: [
      {
        id: 'wechsel_stufe2',
        label: 'Zur großen Mülltonne wechseln',
        primaer: true,
        aktion: 'aufsteigen_2'
      },
      {
        id: 'bleib_stufe1',
        label: 'Lieber beim kleinen Eimer bleiben',
        primaer: false,
        aktion: 'ablehnen'
      }
    ]
  },
  stufe3: {
    zielStufe: 3,
    schwelle: 75000,
    titel: 'Die ganze Stadt ruft!',
    text: '75.000 Müll! Deine Bande hat sich herumgesprochen. In der Innenstadt stehen riesige grüne Rollcontainer bereit – du musst dich nur entscheiden, welches Viertel ihr zuerst übernehmt.',
    optionen: [
      {
        id: 'container_wohnviertel',
        label: 'Container im Wohnviertel besetzen',
        primaer: true,
        aktion: 'aufsteigen_3_stadt'
      },
      {
        id: 'container_bankenviertel',
        label: 'Container im Bankenviertel besetzen',
        primaer: true,
        aktion: 'aufsteigen_3_bank'
      },
      {
        id: 'bleib_stufe2',
        label: 'Mir reicht meine Tonne',
        primaer: false,
        aktion: 'ablehnen'
      }
    ]
  }
};

/* --------------------------------------------------------------------------
 * TAB 1: AUTOMATISIERUNG (5 EINHEITEN IN PHASE 1)
 * -------------------------------------------------------------------------- */
const AUTOMATISIERUNGEN = [
  {
    id: 'waschbaer',
    name: 'Waschbär anstellen',
    basisPreis: 100,
    basisRate: 1,
    kurzInfo: 'Wühlt fleißig in deiner Tonne.',
    iconKey: 'waschbaer'
  },
  {
    id: 'taube',
    name: 'Tauben-Späher',
    basisPreis: 650,
    basisRate: 6,
    kurzInfo: 'Meldet volle Eimer aus der Luft.',
    iconKey: 'taube'
  },
  {
    id: 'ratte',
    name: 'Ratten-Kurierdienst',
    basisPreis: 3500,
    basisRate: 28,
    kurzInfo: 'Liefert Reste durch jeden Spalt.',
    iconKey: 'ratte'
  },
  {
    id: 'nachtschicht',
    name: 'Nachtschicht-Trupp',
    basisPreis: 14000,
    basisRate: 110,
    kurzInfo: 'Räumt ganze Straßenzüge im Dunkeln.',
    iconKey: 'nachtschicht'
  },
  {
    id: 'einkaufswagen',
    name: 'Geklauter Einkaufswagen',
    basisPreis: 45000,
    basisRate: 380,
    kurzInfo: 'Transportiert Müll im Großformat.',
    iconKey: 'einkaufswagen'
  }
];

/* --------------------------------------------------------------------------
 * TAB 2: UPGRADES (KLICK, FAKTEN, BIOLOGIE, OFFLINE, KOMFORT)
 * -------------------------------------------------------------------------- */
const UPGRADES = [
  // --- Klick-Kraft ---
  {
    id: 'scharfe_krallen',
    kategorie: 'Klick-Kraft',
    name: 'Scharfe Krallen',
    preis: 250,
    beschreibung: 'Jeder Tipp reißt mehr Beute los.',
    effektText: '+1 Müll pro Tipp',
    iconKey: 'krallen',
    typ: 'klick_bonus',
    wert: 1
  },
  {
    id: 'flinke_vorderpfoten',
    kategorie: 'Klick-Kraft',
    name: 'Flinke Vorderpfoten',
    preis: 2500,
    beschreibung: 'Geschicktes Wühlen mit beiden Pfoten.',
    effektText: '+4 Müll pro Tipp',
    iconKey: 'vorderpfoten',
    typ: 'klick_bonus',
    wert: 4
  },
  {
    id: 'container_ruettler',
    kategorie: 'Klick-Kraft',
    name: 'Container-Rüttler',
    preis: 22000,
    beschreibung: 'Kräftiges Rütteln löst selbst festklemmende Schätze.',
    effektText: '+15 Müll pro Tipp',
    iconKey: 'ruettler',
    typ: 'klick_bonus',
    wert: 15
  },

  // --- Aktive Fähigkeit & Biologie-Boni ---
  {
    id: 'pfoten_anfeuchten',
    kategorie: 'Biologie & Fähigkeit',
    name: 'Pfoten anfeuchten',
    preis: 1000,
    beschreibung: 'Wasser weicht die Hornhaut auf und schärft den extremen Tastsinn.',
    effektText: 'Pfütze: 25 Sek. 2× Klicks & 5× Fundstücke (60 Sek. Cooldown)',
    iconKey: 'pfuetze',
    typ: 'aktiv_pfoten'
  },
  {
    id: 'nachtschicht_maske',
    kategorie: 'Biologie & Fähigkeit',
    name: 'Nachtschicht-Maske',
    preis: 5000,
    beschreibung: 'Die schwarze Augenmaske schluckt Streulicht im Dunkeln.',
    effektText: '21:00–05:00 Uhr: +35 % auf Klicks & Fundrate',
    iconKey: 'nachtmaske',
    typ: 'nacht_bonus'
  },

  // --- Waschbär-Spezialisierungen (echte Fakten) ---
  {
    id: 'strassen_training',
    kategorie: 'Waschbär-Spezialisierung',
    name: 'Straßen-Waschbär-Training',
    preis: 1500,
    beschreibung: 'Stadt-Waschbären lernen Tricks blitzschnell voneinander ab.',
    effektText: '2× Effizienz für alle angestellten Waschbären',
    iconKey: 'training',
    typ: 'waschbaer_mult',
    wert: 2
  },
  {
    id: 'klettertechnik_180',
    kategorie: 'Waschbär-Spezialisierung',
    name: '180°-Klettertechnik',
    preis: 9000,
    beschreibung: 'Waschbären drehen ihre Hinterpfoten um 180° zum Kopfüber-Klettern.',
    effektText: '+50 % auf alle Automatisierungen',
    iconKey: 'klettertechnik',
    typ: 'auto_mult',
    wert: 1.5
  },
  {
    id: 'schlossknacker_pfoten',
    kategorie: 'Waschbär-Spezialisierung',
    name: 'Schlossknacker-Pfoten',
    preis: 35000,
    beschreibung: 'Waschbären öffnen Riegel und Knoten und merken sich Lösungen 3 Jahre lang.',
    effektText: 'Verdoppelt alle Automatisierungen',
    iconKey: 'schlossknacker',
    typ: 'auto_mult',
    wert: 2
  },

  // --- Offline-Vorrat ---
  {
    id: 'winterspeck_vorrat',
    kategorie: 'Offline-Vorrat',
    name: 'Winterspeck-Vorrat',
    preis: 800,
    beschreibung: 'Schafft Platz für deutlich größere Nacht-Vorräte.',
    effektText: 'Offline-Lagerlimit: 2.500 Müll',
    iconKey: 'winterspeck',
    typ: 'offline_limit',
    wert: 2500
  },
  {
    id: 'alte_gartenhuette',
    kategorie: 'Offline-Vorrat',
    name: 'Alte Gartenhütte',
    preis: 8000,
    beschreibung: 'Ein trockener Unterschlupf voller Kisten und Säcke.',
    effektText: 'Offline-Lagerlimit: 15.000 Müll',
    iconKey: 'gartenhuette',
    typ: 'offline_limit',
    wert: 15000
  },
  {
    id: 'geheimes_container_lager',
    kategorie: 'Offline-Vorrat',
    name: 'Geheimes Container-Lager',
    preis: 40000,
    beschreibung: 'Ein verstecktes Depot im Hinterhof für gewaltige Reserven.',
    effektText: 'Offline-Lagerlimit: 60.000 Müll',
    iconKey: 'container_lager',
    typ: 'offline_limit',
    wert: 60000
  },

  // --- Komfort-Automatisierungen ---
  {
    id: 'deckel_klopfer',
    kategorie: 'Komfort-Automatisierung',
    name: 'Deckel-Klopfer',
    preis: 4000,
    beschreibung: 'Klopft automatisch alle 2 Sek. auf den Behälter (löst keine Fundstücke aus).',
    effektText: 'Auto-Tipp alle 2 Sek.',
    iconKey: 'deckel_klopfer',
    typ: 'auto_klick'
  },
  {
    id: 'regenfass_leck',
    kategorie: 'Komfort-Automatisierung',
    name: 'Regenfass-Leck',
    preis: 18000,
    beschreibung: 'Ständiges Tröpfeln hält die Pfütze stets einsatzbereit.',
    effektText: 'Aktiviert „Pfoten anfeuchten“ automatisch',
    iconKey: 'regenfass',
    typ: 'auto_pfoten',
    voraussetzungUpgrade: 'pfoten_anfeuchten'
  }
];

/* --------------------------------------------------------------------------
 * TAB 3 (OBEN): 6 SELTENE FUNDSTÜCKE IM HOLZREGAL (+2 % AUF ALLEN MÜLL)
 * -------------------------------------------------------------------------- */
const FUNDSTUECKE = [
  {
    id: 'socke',
    name: 'Einzelne Socke',
    notiz: 'Wo die zweite ist, weiß niemand.'
  },
  {
    id: 'tastenhandy',
    name: 'Unzerstörbares Tastenhandy',
    notiz: 'Akku noch bei 87 Prozent.'
  },
  {
    id: 'kronkorken',
    name: 'Goldener Kronkorken',
    notiz: 'Funkelt wie echtes Waschbär-Gold.'
  },
  {
    id: 'pfandbon',
    name: 'Verblichener Pfandbon',
    notiz: 'Kaum lesbar, aber gefühlt ein Vermögen.'
  },
  {
    id: 'doener',
    name: 'Halber Döner in Alufolie',
    notiz: 'Noch lauwarm. Mit extra Knoblauchsoße.'
  },
  {
    id: 'usb_stick',
    name: 'Vergessener USB-Stick',
    notiz: 'Enthält vermutlich streng geheime Rezepte.'
  }
];

/* --------------------------------------------------------------------------
 * TAB 3 (UNTEN): GESTAFFELTE TROPHÄEN & GEHEIME SPASS-TROPHÄEN
 * -------------------------------------------------------------------------- */
const GESTAFFELTE_TROPHAEEN = [
  {
    id: 'klopf_enthusiast',
    name: 'Klopf-Enthusiast',
    beschreibung: 'Manuelle Tipps auf den Behälter',
    metrik: 'klicks',
    ziele: [100, 1000, 5000, 25000, 100000]
  },
  {
    id: 'muellsammler',
    name: 'Müllsammler',
    beschreibung: 'Gesamten Müll angesammelt',
    metrik: 'gesamtMuell',
    ziele: [1000, 10000, 75000, 500000, 2500000]
  },
  {
    id: 'bandenchef',
    name: 'Bandenchef',
    beschreibung: 'Waschbären in der Bande angestellt',
    metrik: 'waschbaeren',
    ziele: [1, 10, 25, 50, 100]
  },
  {
    id: 'schatzsucher',
    name: 'Schatzsucher',
    beschreibung: 'Seltene Fundstücke im Regal gesammelt',
    metrik: 'fundstuecke',
    ziele: [1, 2, 3, 5, 6]
  }
];

const GEHEIME_TROPHAEEN = [
  {
    id: 'klopf_an',
    name: 'Klopf gefälligst an!',
    beschreibung: 'Den Behälter 2 Sekunden gedrückt gehalten und den Bewohner geweckt.'
  },
  {
    id: 'nachtaktiver_raeuber',
    name: 'Nachtaktiver Räuber',
    beschreibung: 'Zwischen 00:00 und 04:00 Uhr auf Beutezug gewesen.'
  },
  {
    id: 'geduldsprobe',
    name: 'Geduldsprobe',
    beschreibung: '3 Minuten lang die App offen gelassen, ohne einmal zu tippen.'
  }
];

/* Export auf window für sauberen Zugriff in app.js (ohne Build-Step / ES-Module-CORS) */
window.MUELL_DATA = {
  TEST_MODUS,
  SPIEL_KONSTANTEN,
  TROPHAEEN_RAENGE,
  SVGS,
  STUFEN,
  ZEITUNGEN,
  STORY_EREIGNISSE,
  AUTOMATISIERUNGEN,
  UPGRADES,
  FUNDSTUECKE,
  GESTAFFELTE_TROPHAEEN,
  GEHEIME_TROPHAEEN
};
