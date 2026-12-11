/**
 * ============================================================================
 * MÜLLBANDE – WASCHBÄREN CLICKER (Phase 1)
 * Datei: app.js
 * ============================================================================
 * Komplette Spiellogik, Render-Engine, Touch- & Long-Press-Erkennung,
 * Partikel-Management (max. 18 DOM-Elemente), Feuerwerk-Canvas, Web-Audio-FX,
 * Trophäen-System, Offline-Vorrat sowie Auto-Save & Base64-Export/Import.
 *
 * ERWEITERBARKEIT FÜR PHASE 2+:
 * - Alle Pfad-Variablen (Farmer / Bänker / Sekte) leben in `state.pfadDaten`.
 * - Neue Stufen oder Story-Weichen lassen sich zentral in `pruefeStufenAufstieg()`
 *   sowie in `data.js` ohne Umbau der Grundmechanik ergänzen.
 * ============================================================================
 */

(function () {
  'use strict';

  const DATA = window.MUELL_DATA;
  const K = DATA.SPIEL_KONSTANTEN;

  /* ------------------------------------------------------------------------
   * 1. SPIELZUSTAND (STATE) & STANDARDWERTE
   * ------------------------------------------------------------------------ */
  function erstelleStandardState() {
    const einheiten = {};
    for (const e of DATA.AUTOMATISIERUNGEN) {
      einheiten[e.id] = 0;
    }
    const trophaeenRaenge = {};
    for (const t of DATA.GESTAFFELTE_TROPHAEEN) {
      trophaeenRaenge[t.id] = 0;
    }

    return {
      version: 1,
      muell: 0,
      gesamtMuell: 0,
      manuelleKlicks: 0,
      stufe: 1,
      spielzeitSek: 0,
      tonAktiv: true,
      startZeitungGesehen: false,

      einheiten,
      freigeschalteteEinheiten: {},
      gekaufteUpgrades: {},
      freigeschalteteUpgrades: {},

      fundstuecke: [],
      trophaeenRaenge,
      geheimeTrophaeen: {},

      // Aktive Fähigkeit „Pfoten anfeuchten“ (Zeitstempel in ms)
      pfotenAktivBis: 0,
      pfotenCooldownBis: 0,

      // Umzugs-Erinnerung nach Ablehnung eines Stufen-Aufstiegs
      umzugAbgelehntFuerStufe: null,
      naechsteUmzugsErinnerung: 0,

      // Zeitstempel für Offline-Berechnung
      letzterZeitstempel: Date.now(),

      /**
       * Erweiterbares Objekt für spätere Story-Pfade (Phase 2+):
       * - farmerAblehnungen: Zählt, wie oft Umzüge abgelehnt wurden (Farmer-Pfad)
       * - standort: 'stadt' | 'bankenviertel' (versteckte Weiche Bänker-Pfad)
       * - sektenWaschbaeren: Gespiegelter Zähler für späteren Sekten-Pfad
       */
      pfadDaten: {
        farmerAblehnungen: 0,
        standort: null,
        sektenWaschbaeren: 0,
        phase: 1,
        ereignisFlags: {}
      }
    };
  }

  let state = erstelleStandardState();

  /* Laufzeit-Zustand (nicht gespeichert) */
  let aktiverTab = 'automatisierung';
  let sekundenOhneTipp = 0;
  let letzterTickMs = Date.now();
  let deckelKlopferAkkuMs = 0;
  let autoMuellAnimAkkuMs = 0;
  let letzterSaveMs = Date.now();
  let uiSchmutzig = true; // Erzwingt Re-Render von Listen bei Statusänderungen
  let letzterNachtStatus = null;

  // Long-Press / Easter-Egg Timer
  let longPressAktiv = false;
  let longPressAusgeloest = false;
  let longPressStartTimer = null;
  let longPressZielTimer = null;
  let easterAusblendTimer = null;
  let deckelSchliessTimer = null;

  // Feuerwerk-Animation im Story-Modal
  let feuerwerkFrameId = null;

  // Web Audio Kontext (wird beim ersten Tipp entsperrt)
  let audioCtx = null;

  /* ------------------------------------------------------------------------
   * 2. DOM-REFERENZEN
   * ------------------------------------------------------------------------ */
  const dom = {
    kopfMuellIcon: document.getElementById('kopf-muell-icon'),
    muellAnzeige: document.getElementById('muell-anzeige'),
    rateAnzeige: document.getElementById('rate-anzeige'),
    nachtIndikator: document.getElementById('nacht-indikator'),
    nachtIndikatorIcon: document.getElementById('nacht-indikator-icon'),
    btnEinstellungen: document.getElementById('btn-einstellungen'),
    zahnradIcon: document.getElementById('zahnrad-icon'),

    spielflaeche: document.getElementById('spielflaeche'),
    buehneHintergrund: document.getElementById('buehne-hintergrund'),
    btnUmzugUeberlegen: document.getElementById('btn-umzug-ueberlegen'),
    umzugIcon: document.getElementById('umzug-icon'),
    pfotenAktivAnzeige: document.getElementById('pfoten-aktiv-anzeige'),
    pfotenAktivTimer: document.getElementById('pfoten-aktiv-timer'),

    behaelterZone: document.getElementById('behaelter-zone'),
    behaelterWrap: document.getElementById('behaelter-wrap'),
    behaelterLabel: document.getElementById('behaelter-label'),
    easterSprechblase: document.getElementById('easter-sprechblase'),

    btnPfuetze: document.getElementById('btn-pfuetze'),
    pfuetzeIcon: document.getElementById('pfuetze-icon'),
    pfuetzeStatus: document.getElementById('pfuetze-status'),

    muellFlugEbene: document.getElementById('muell-flug-ebene'),
    fundstueckEbene: document.getElementById('fundstueck-ebene'),
    popTextEbene: document.getElementById('pop-text-ebene'),
    inhaltsbereich: document.getElementById('inhaltsbereich'),

    autoZusammenfassung: document.getElementById('auto-zusammenfassung'),
    listeAutomatisierung: document.getElementById('liste-automatisierung'),
    upgradesZusammenfassung: document.getElementById('upgrades-zusammenfassung'),
    listeUpgradesOffen: document.getElementById('liste-upgrades-offen'),
    upgradesErledigtBlock: document.getElementById('upgrades-erledigt-block'),
    listeUpgradesErledigt: document.getElementById('liste-upgrades-erledigt'),

    fundstueckBonusText: document.getElementById('fundstueck-bonus-text'),
    fundstueckRegal: document.getElementById('fundstueck-regal'),
    trophaeenZaehler: document.getElementById('trophaeen-zaehler'),
    listeTrophaeenGestaffelt: document.getElementById('liste-trophaeen-gestaffelt'),
    listeTrophaeenGeheim: document.getElementById('liste-trophaeen-geheim'),

    tabIconAuto: document.getElementById('tab-icon-auto'),
    tabIconUpgrades: document.getElementById('tab-icon-upgrades'),
    tabIconTrophaeen: document.getElementById('tab-icon-trophaeen'),
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPanels: {
      automatisierung: document.getElementById('panel-automatisierung'),
      upgrades: document.getElementById('panel-upgrades'),
      trophaeen: document.getElementById('panel-trophaeen')
    },

    toastContainer: document.getElementById('toast-container'),

    modalZeitung: document.getElementById('modal-zeitung'),
    zeitungAusgabe: document.getElementById('zeitung-ausgabe'),
    zeitungBlatt: document.getElementById('zeitung-blatt'),
    zeitungSchlagzeile: document.getElementById('zeitung-schlagzeile'),
    zeitungBildrahmen: document.getElementById('zeitung-bildrahmen'),
    zeitungText: document.getElementById('zeitung-text'),
    btnZeitungSchliessen: document.getElementById('btn-zeitung-schliessen'),

    modalStory: document.getElementById('modal-story'),
    feuerwerkCanvas: document.getElementById('feuerwerk-canvas'),
    storyVorschaubox: document.getElementById('story-vorschaubox'),
    storyTitel: document.getElementById('story-titel'),
    storyText: document.getElementById('story-text'),
    storyOptionen: document.getElementById('story-optionen'),

    modalOffline: document.getElementById('modal-offline'),
    offlineText: document.getElementById('offline-text'),
    offlineBeuteZahl: document.getElementById('offline-beute-zahl'),
    offlineBeuteLimit: document.getElementById('offline-beute-limit'),
    btnOfflineSchliessen: document.getElementById('btn-offline-schliessen'),

    modalEinstellungen: document.getElementById('modal-einstellungen'),
    btnEinstellungenZu: document.getElementById('btn-einstellungen-zu'),
    schliessenIcon: document.getElementById('schliessen-icon'),
    statsListe: document.getElementById('stats-liste'),
    btnTonToggle: document.getElementById('btn-ton-toggle'),
    saveExportFeld: document.getElementById('save-export-feld'),
    btnSaveKopieren: document.getElementById('btn-save-kopieren'),
    saveImportFeld: document.getElementById('save-import-feld'),
    btnSaveLaden: document.getElementById('btn-save-laden'),
    saveStatusMeldung: document.getElementById('save-status-meldung'),

    testModusSektion: document.getElementById('test-modus-sektion'),
    btnTestMuell: document.getElementById('btn-test-muell'),
    btnTestReset: document.getElementById('btn-test-reset'),
    resetBestaetigung: document.getElementById('reset-bestaetigung'),
    btnResetAbbrechen: document.getElementById('btn-reset-abbrechen'),
    btnResetJa: document.getElementById('btn-reset-ja')
  };

  /* ------------------------------------------------------------------------
   * 3. FORMATIERUNG & BERECHNUNGS-ENGINE
   * ------------------------------------------------------------------------ */
  const zahlFormatGanz = new Intl.NumberFormat('de-DE', {
    maximumFractionDigits: 0
  });
  const zahlFormatDezimal = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });

  function formatZahl(wert) {
    if (wert >= 1000000) {
      return zahlFormatDezimal.format(wert / 1000000) + ' Mio.';
    }
    return zahlFormatGanz.format(Math.floor(wert));
  }

  function formatRate(wert) {
    if (wert >= 1000000) {
      return zahlFormatDezimal.format(wert / 1000000) + ' Mio.';
    }
    if (wert >= 100 || Math.abs(wert - Math.round(wert)) < 0.05) {
      return zahlFormatGanz.format(Math.round(wert));
    }
    return zahlFormatDezimal.format(wert);
  }

  function formatSpielzeit(sekunden) {
    const gesamt = Math.floor(sekunden);
    const std = Math.floor(gesamt / 3600);
    const min = Math.floor((gesamt % 3600) / 60);
    const sek = gesamt % 60;
    if (std > 0) {
      return `${std} Std. ${min} Min.`;
    }
    if (min > 0) {
      return `${min} Min. ${sek} Sek.`;
    }
    return `${sek} Sek.`;
  }

  function istPfotenNass(jetzt = Date.now()) {
    return Boolean(state.gekaufteUpgrades.pfoten_anfeuchten) && jetzt < state.pfotenAktivBis;
  }

  function istNachtfenster() {
    const stunde = new Date().getHours();
    return stunde >= 21 || stunde < 5;
  }

  function istNachtBonusAktiv() {
    return Boolean(state.gekaufteUpgrades.nachtschicht_maske) && istNachtfenster();
  }

  function getFundstueckMultiplikator() {
    return 1 + state.fundstuecke.length * K.FUNDSTUECK_BONUS_JE_ITEM;
  }

  /**
   * Berechnet den aktuellen Müll-Wert pro Tipp (inkl. Upgrades, Nasse Pfoten,
   * Nachtschicht-Maske und Fundstück-Bonus).
   */
  function getKlickWert() {
    let basis = 1;
    for (const u of DATA.UPGRADES) {
      if (u.typ === 'klick_bonus' && state.gekaufteUpgrades[u.id]) {
        basis += u.wert;
      }
    }
    let mult = getFundstueckMultiplikator();
    if (istPfotenNass()) {
      mult *= K.PFOTEN_KLICK_FAKTOR;
    }
    if (istNachtBonusAktiv()) {
      mult *= K.NACHT_BONUS_FAKTOR;
    }
    return basis * mult;
  }

  /**
   * Exponentielle Preisformel: Math.round(basisPreis * Math.pow(1.15, anzahl))
   */
  function getEinheitPreis(einheit) {
    const anzahl = state.einheiten[einheit.id] || 0;
    return Math.round(einheit.basisPreis * Math.pow(K.PREIS_FAKTOR, anzahl));
  }

  /**
   * Produktionsrate einer einzelnen Einheit (inkl. Spezialisierungen & Fundstücke).
   */
  function getEinheitRateProStueck(einheit) {
    let rate = einheit.basisRate;
    if (einheit.id === 'waschbaer' && state.gekaufteUpgrades.strassen_training) {
      rate *= 2;
    }
    if (state.gekaufteUpgrades.klettertechnik_180) {
      rate *= 1.5;
    }
    if (state.gekaufteUpgrades.schlossknacker_pfoten) {
      rate *= 2;
    }
    rate *= getFundstueckMultiplikator();
    return rate;
  }

  function getMuellProSekunde() {
    let summe = 0;
    for (const e of DATA.AUTOMATISIERUNGEN) {
      const anzahl = state.einheiten[e.id] || 0;
      if (anzahl > 0) {
        summe += anzahl * getEinheitRateProStueck(e);
      }
    }
    return summe;
  }

  function getOfflineLimit() {
    let limit = K.START_OFFLINE_LIMIT;
    for (const u of DATA.UPGRADES) {
      if (u.typ === 'offline_limit' && state.gekaufteUpgrades[u.id]) {
        limit = Math.max(limit, u.wert);
      }
    }
    return limit;
  }

  function getFundChance() {
    let chance = K.BASIS_FUND_CHANCE;
    if (istPfotenNass()) {
      chance *= K.PFOTEN_FUND_FAKTOR;
    }
    if (istNachtBonusAktiv()) {
      chance *= K.NACHT_BONUS_FAKTOR;
    }
    return chance;
  }

  function istEinModalOffen() {
    return (
      !dom.modalZeitung.classList.contains('versteckt') ||
      !dom.modalStory.classList.contains('versteckt') ||
      !dom.modalOffline.classList.contains('versteckt') ||
      !dom.modalEinstellungen.classList.contains('versteckt')
    );
  }

  /* ------------------------------------------------------------------------
   * 4. SANFTE WEB-AUDIO SYNTHESE (KOMPLETT OFFLINE, OHNE EXTERNE DATEIEN)
   * ------------------------------------------------------------------------ */
  function spieleTon(typ) {
    if (!state.tonAktiv) return;
    try {
      if (!audioCtx) {
        const AudioContextKlasse = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextKlasse) return;
        audioCtx = new AudioContextKlasse();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const jetzt = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (typ === 'klick') {
        // Knackiger Comic-Deckel-Plopp (etwas metallischer auf Stufe 1)
        osc.type = state.stufe === 1 ? 'triangle' : 'sine';
        const startFreq = state.stufe === 1 ? 300 : state.stufe === 2 ? 230 : 185;
        osc.frequency.setValueAtTime(startFreq, jetzt);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 1.45, jetzt + 0.055);
        gain.gain.setValueAtTime(0.08, jetzt);
        gain.gain.exponentialRampToValueAtTime(0.001, jetzt + 0.075);
        osc.start(jetzt);
        osc.stop(jetzt + 0.08);
      } else if (typ === 'kauf') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, jetzt);
        osc.frequency.setValueAtTime(560, jetzt + 0.06);
        gain.gain.setValueAtTime(0.09, jetzt);
        gain.gain.exponentialRampToValueAtTime(0.001, jetzt + 0.16);
        osc.start(jetzt);
        osc.stop(jetzt + 0.17);
      } else if (typ === 'fund' || typ === 'trophaee') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, jetzt);
        osc.frequency.setValueAtTime(659.25, jetzt + 0.08);
        osc.frequency.setValueAtTime(783.99, jetzt + 0.16);
        gain.gain.setValueAtTime(0.11, jetzt);
        gain.gain.exponentialRampToValueAtTime(0.001, jetzt + 0.34);
        osc.start(jetzt);
        osc.stop(jetzt + 0.35);
      } else if (typ === 'wasser') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, jetzt);
        osc.frequency.exponentialRampToValueAtTime(680, jetzt + 0.14);
        gain.gain.setValueAtTime(0.09, jetzt);
        gain.gain.exponentialRampToValueAtTime(0.001, jetzt + 0.18);
        osc.start(jetzt);
        osc.stop(jetzt + 0.19);
      } else if (typ === 'easter') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, jetzt);
        osc.frequency.linearRampToValueAtTime(160, jetzt + 0.18);
        gain.gain.setValueAtTime(0.06, jetzt);
        gain.gain.exponentialRampToValueAtTime(0.001, jetzt + 0.22);
        osc.start(jetzt);
        osc.stop(jetzt + 0.23);
      }
    } catch (_) {
      // Audio-Fehler still ignorieren (z. B. strikte Browser-Policies)
    }
  }

  /* ------------------------------------------------------------------------
   * 5. SPEICHERN, LADEN & BASE64 EXPORT/IMPORT
   * ------------------------------------------------------------------------ */
  function speichereSpielstand() {
    state.letzterZeitstempel = Date.now();
    state.pfadDaten.sektenWaschbaeren = state.einheiten.waschbaer || 0;
    try {
      localStorage.setItem(K.SPEICHER_KEY, JSON.stringify(state));
      letzterSaveMs = Date.now();
    } catch (_) {
      // Speicher voll oder privat – Spiel läuft trotzdem stabil weiter
    }
  }

  function mergeMitStandard(rohDaten) {
    const standard = erstelleStandardState();
    const gemerged = Object.assign({}, standard, rohDaten);

    gemerged.einheiten = Object.assign({}, standard.einheiten, rohDaten.einheiten || {});
    gemerged.freigeschalteteEinheiten = Object.assign({}, rohDaten.freigeschalteteEinheiten || {});
    gemerged.gekaufteUpgrades = Object.assign({}, rohDaten.gekaufteUpgrades || {});
    gemerged.freigeschalteteUpgrades = Object.assign({}, rohDaten.freigeschalteteUpgrades || {});
    gemerged.trophaeenRaenge = Object.assign({}, standard.trophaeenRaenge, rohDaten.trophaeenRaenge || {});
    gemerged.geheimeTrophaeen = Object.assign({}, rohDaten.geheimeTrophaeen || {});
    gemerged.fundstuecke = Array.isArray(rohDaten.fundstuecke) ? rohDaten.fundstuecke.slice() : [];
    gemerged.pfadDaten = Object.assign({}, standard.pfadDaten, rohDaten.pfadDaten || {});

    // Sicherheits-Korrektur für numerische Kernfelder
    gemerged.muell = Math.max(0, Number(gemerged.muell) || 0);
    gemerged.gesamtMuell = Math.max(gemerged.muell, Number(gemerged.gesamtMuell) || 0);
    gemerged.manuelleKlicks = Math.max(0, Number(gemerged.manuelleKlicks) || 0);
    gemerged.stufe = [1, 2, 3].includes(Number(gemerged.stufe)) ? Number(gemerged.stufe) : 1;
    gemerged.spielzeitSek = Math.max(0, Number(gemerged.spielzeitSek) || 0);
    gemerged.letzterZeitstempel = Number(gemerged.letzterZeitstempel) || Date.now();

    return gemerged;
  }

  function ladeSpielstand() {
    try {
      const gespeichert = localStorage.getItem(K.SPEICHER_KEY);
      if (!gespeichert) return false;
      const parsed = JSON.parse(gespeichert);
      if (!parsed || typeof parsed !== 'object') return false;
      state = mergeMitStandard(parsed);
      return true;
    } catch (_) {
      return false;
    }
  }

  function exportiereAlsBase64() {
    speichereSpielstand();
    const json = JSON.stringify(state);
    // UTF-8-sichere Base64-Kodierung (für Umlaute & Sonderzeichen)
    const bytes = new TextEncoder().encode(json);
    let binaer = '';
    for (let i = 0; i < bytes.length; i++) {
      binaer += String.fromCharCode(bytes[i]);
    }
    return btoa(binaer);
  }

  function importiereAusBase64(base64String) {
    const sauber = base64String.trim();
    if (!sauber) {
      throw new Error('Bitte zuerst einen Base64-Code einfügen.');
    }
    const binaer = atob(sauber);
    const bytes = new Uint8Array(binaer.length);
    for (let i = 0; i < binaer.length; i++) {
      bytes[i] = binaer.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.muell !== 'number') {
      throw new Error('Ungültiger Speicherstand-Code.');
    }
    state = mergeMitStandard(parsed);
    speichereSpielstand();
    aktualisiereBehaelterGrafik();
    aktualisierePfuetzeUi();
    uiSchmutzig = true;
    renderAlles();
  }

  /* ------------------------------------------------------------------------
   * 6. MÜLL HINZUFÜGEN, FREISCHALTUNGEN & STUFEN-LOGIK
   * ------------------------------------------------------------------------ */
  function fuegeMuellHinzu(menge) {
    if (menge <= 0) return;
    state.muell += menge;
    state.gesamtMuell += menge;
    pruefeSichtbareKaeufe();
    pruefeTrophaeen();
    pruefeStufenAufstieg();
  }

  /**
   * Automatisierungen & Upgrades bleiben anfangs unsichtbar und werden
   * dauerhaft sichtbar, sobald man sich ihren Startpreis erstmals leisten kann.
   */
  function pruefeSichtbareKaeufe() {
    let neuFreigeschaltet = false;

    for (const e of DATA.AUTOMATISIERUNGEN) {
      if (!state.freigeschalteteEinheiten[e.id]) {
        if (state.muell >= e.basisPreis || (state.einheiten[e.id] || 0) > 0) {
          state.freigeschalteteEinheiten[e.id] = true;
          neuFreigeschaltet = true;
        }
      }
    }

    for (const u of DATA.UPGRADES) {
      if (!state.freigeschalteteUpgrades[u.id]) {
        const voraussetzungOk = !u.voraussetzungUpgrade || Boolean(state.gekaufteUpgrades[u.voraussetzungUpgrade]);
        if (voraussetzungOk && (state.muell >= u.preis || state.gekaufteUpgrades[u.id])) {
          state.freigeschalteteUpgrades[u.id] = true;
          neuFreigeschaltet = true;
        }
      }
    }

    if (neuFreigeschaltet) {
      uiSchmutzig = true;
    }
  }

  function pruefeStufenAufstieg() {
    if (istEinModalOffen()) return;

    // Stufe 1 -> Stufe 2 ab 10.000 Gesamt-Müll
    if (state.stufe === 1 && state.gesamtMuell >= DATA.STORY_EREIGNISSE.stufe2.schwelle) {
      if (state.umzugAbgelehntFuerStufe === 2) {
        if (state.gesamtMuell >= state.naechsteUmzugsErinnerung) {
          oeffneStoryPopup('stufe2');
        }
      } else {
        oeffneStoryPopup('stufe2');
      }
      return;
    }

    // Stufe 2 -> Stufe 3 ab 75.000 Gesamt-Müll
    if (state.stufe === 2 && state.gesamtMuell >= DATA.STORY_EREIGNISSE.stufe3.schwelle) {
      if (state.umzugAbgelehntFuerStufe === 3) {
        if (state.gesamtMuell >= state.naechsteUmzugsErinnerung) {
          oeffneStoryPopup('stufe3');
        }
      } else {
        oeffneStoryPopup('stufe3');
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 7. ANIMATIONEN: SQUASH, DECKEL, FLIEGENDER MÜLL (MAX 18), +X, FUNDSTÜCKE
   * ------------------------------------------------------------------------ */
  function animiereBehaelterTipp() {
    // Squash & Stretch neu anstoßen
    dom.behaelterWrap.classList.remove('squash');
    void dom.behaelterWrap.offsetWidth;
    dom.behaelterWrap.classList.add('squash');

    // Deckel kurz aufklappen (sofern Easter Egg nicht aktiv ist)
    if (!dom.behaelterWrap.classList.contains('easter-active')) {
      dom.behaelterWrap.classList.add('lid-open');
      clearTimeout(deckelSchliessTimer);
      deckelSchliessTimer = setTimeout(() => {
        dom.behaelterWrap.classList.remove('lid-open');
      }, 150);
    }
  }

  function zeigePopZahl(x, y, wert, istNass) {
    const el = document.createElement('div');
    el.className = 'pop-zahl' + (istNass ? ' nass' : '');
    el.textContent = '+' + formatRate(wert);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    dom.popTextEbene.appendChild(el);

    el.addEventListener('animationend', () => el.remove(), { once: true });
    // Sicherheits-Fallback falls Animation pausiert wird
    setTimeout(() => { if (el.parentNode) el.remove(); }, 800);
  }

  /**
   * Lässt ein passendes Müll-SVG der aktuellen Stufe im Bogen herausfliegen.
   * Respektiert strikt das Performance-Limit von maximal 18 Elementen im DOM!
   */
  function spawneFliegendenMuell(istAutomatisch) {
    if (dom.muellFlugEbene.childElementCount >= K.MAX_FLIEGENDER_MUELL_DOM) {
      return;
    }

    const stufeObj = DATA.STUFEN[state.stufe];
    const pool = stufeObj.muellPool;
    const muellKey = pool[Math.floor(Math.random() * pool.length)];
    const svgMarkup = DATA.SVGS.muell[muellKey];
    if (!svgMarkup) return;

    const buehneRect = dom.spielflaeche.getBoundingClientRect();
    const binRect = dom.behaelterWrap.getBoundingClientRect();

    // Startpunkt: beim Klick oben aus dem Deckel, bei Auto seitlich am Rand
    const richtung = Math.random() < 0.5 ? -1 : 1;
    const startX = binRect.left - buehneRect.left + binRect.width * (istAutomatisch ? (richtung < 0 ? 0.25 : 0.75) : 0.5) - 21;
    const startY = binRect.top - buehneRect.top + binRect.height * (istAutomatisch ? 0.34 : 0.22);

    const dx = richtung * (istAutomatisch ? (55 + Math.random() * 65) : (48 + Math.random() * 105));
    const peakY = istAutomatisch ? -(24 + Math.random() * 34) : -(58 + Math.random() * 64);
    const endY = istAutomatisch ? (55 + Math.random() * 45) : (45 + Math.random() * 65);
    const rot = richtung * (140 + Math.random() * 200);
    const dauer = istAutomatisch ? 820 : 740;

    const el = document.createElement('div');
    el.className = 'fliegender-muell';
    el.innerHTML = svgMarkup;
    el.style.setProperty('--start-x', `${startX}px`);
    el.style.setProperty('--start-y', `${startY}px`);
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--peak-y', `${peakY}px`);
    el.style.setProperty('--end-y', `${endY}px`);
    el.style.setProperty('--rot', `${rot}deg`);
    el.style.setProperty('--dauer', `${dauer}ms`);

    dom.muellFlugEbene.appendChild(el);
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => { if (el.parentNode) el.remove(); }, dauer + 150);
  }

  /**
   * Spawnt ein goldglitzerndes, langsamer fliegendes Fundstück (nur bei manuellem Tipp!).
   */
  function pruefeUndSpawneFundstueck() {
    // Noch ungesammelte Fundstücke ermitteln
    const offen = DATA.FUNDSTUECKE.filter(f => !state.fundstuecke.includes(f.id));
    if (offen.length === 0) return false;
    // Maximal 2 goldene Fundstücke gleichzeitig in der Luft
    if (dom.fundstueckEbene.childElementCount >= 2) return false;

    if (Math.random() > getFundChance()) {
      return false;
    }

    const item = offen[Math.floor(Math.random() * offen.length)];
    const buehneRect = dom.spielflaeche.getBoundingClientRect();
    const binRect = dom.behaelterWrap.getBoundingClientRect();

    const richtung = Math.random() < 0.5 ? -1 : 1;
    const startX = binRect.left - buehneRect.left + binRect.width * 0.5 - 34;
    const startY = binRect.top - buehneRect.top + binRect.height * 0.2;
    const maxDx = Math.min(130, buehneRect.width * 0.34);
    const dx = richtung * (70 + Math.random() * (maxDx - 60));
    const peakY = -(95 + Math.random() * 45);
    const endY = 55;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'flug-fundstueck';
    btn.setAttribute('aria-label', `Seltenes Fundstück fangen: ${item.name}`);
    btn.innerHTML = DATA.SVGS.fundstuecke[item.id];
    btn.style.setProperty('--start-x', `${startX}px`);
    btn.style.setProperty('--start-y', `${startY}px`);
    btn.style.setProperty('--dx', `${dx}px`);
    btn.style.setProperty('--peak-y', `${peakY}px`);
    btn.style.setProperty('--end-y', `${endY}px`);

    let gefangen = false;
    btn.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      if (gefangen) return;
      gefangen = true;

      if (!state.fundstuecke.includes(item.id)) {
        state.fundstuecke.push(item.id);
        spieleTon('fund');
        zeigeToast(
          'Fundstück gesichert!',
          `${item.name} (+2 % auf allen Müll)`,
          DATA.SVGS.fundstuecke[item.id]
        );
        pruefeTrophaeen();
        uiSchmutzig = true;
        speichereSpielstand();
      }
      btn.classList.add('gefangen');
      setTimeout(() => { if (btn.parentNode) btn.remove(); }, 340);
    });

    dom.fundstueckEbene.appendChild(btn);
    btn.addEventListener('animationend', () => {
      if (!gefangen && btn.parentNode) btn.remove();
    }, { once: true });
    setTimeout(() => { if (btn.parentNode) btn.remove(); }, 3800);
    return true;
  }

  /* ------------------------------------------------------------------------
   * 8. KLICK-HANDLER & 2-SEKUNDEN LONG-PRESS EASTER EGG
   * ------------------------------------------------------------------------ */
  function fuehreTippAus(clientX, clientY, istManuell) {
    const wert = getKlickWert();
    fuegeMuellHinzu(wert);

    if (istManuell) {
      state.manuelleKlicks += 1;
      sekundenOhneTipp = 0;
      spieleTon('klick');
    }

    animiereBehaelterTipp();

    // Koordinaten für schwebendes +X relativ zur Spielfläche
    const buehneRect = dom.spielflaeche.getBoundingClientRect();
    let x, y;
    if (typeof clientX === 'number' && typeof clientY === 'number') {
      x = clientX - buehneRect.left;
      y = clientY - buehneRect.top - 10;
    } else {
      const binRect = dom.behaelterWrap.getBoundingClientRect();
      x = binRect.left - buehneRect.left + binRect.width * 0.5 + (Math.random() * 28 - 14);
      y = binRect.top - buehneRect.top + binRect.height * 0.25;
    }
    zeigePopZahl(x, y, wert, istPfotenNass());

    // Bei manuellem Tipp zuerst Fundstück-Chance prüfen, sonst normalen Müll werfen
    let fundErschienen = false;
    if (istManuell) {
      fundErschienen = pruefeUndSpawneFundstueck();
    }
    if (!fundErschienen) {
      spawneFliegendenMuell(false);
    }

    pruefeTrophaeen();
    aktualisiereKopfzeile();
  }

  function brichLongPressAb() {
    longPressAktiv = false;
    clearTimeout(longPressStartTimer);
    clearTimeout(longPressZielTimer);
    dom.behaelterWrap.classList.remove('long-press-progress');
  }

  function loeseEasterEggAus() {
    longPressAusgeloest = true;
    longPressAktiv = false;
    dom.behaelterWrap.classList.remove('long-press-progress');
    dom.behaelterWrap.classList.add('easter-active');
    dom.easterSprechblase.classList.remove('versteckt');
    spieleTon('easter');

    // Geheime Trophäe „Klopf gefälligst an!“ freischalten
    schalteGeheimeTrophaeeFrei('klopf_an');

    clearTimeout(easterAusblendTimer);
    easterAusblendTimer = setTimeout(() => {
      dom.behaelterWrap.classList.remove('easter-active');
      dom.easterSprechblase.classList.add('versteckt');
    }, 3200);
  }

  function richteBehaelterInteraktionEin() {
    dom.behaelterZone.addEventListener('pointerdown', (ev) => {
      if (ev.button && ev.button !== 0) return;
      ev.preventDefault();
      longPressAktiv = true;
      longPressAusgeloest = false;

      // Nach 350 ms Halten beginnt der Deckel sich langsam anzuheben
      clearTimeout(longPressStartTimer);
      longPressStartTimer = setTimeout(() => {
        if (longPressAktiv) {
          dom.behaelterWrap.classList.add('long-press-progress');
        }
      }, 350);

      // Nach genau 2 Sekunden erscheint der genervte Waschbär mit Sonnenbrille
      clearTimeout(longPressZielTimer);
      longPressZielTimer = setTimeout(() => {
        if (longPressAktiv) {
          loeseEasterEggAus();
        }
      }, K.LONG_PRESS_MS);
    });

    dom.behaelterZone.addEventListener('pointerup', (ev) => {
      const warAktiv = longPressAktiv;
      const warEaster = longPressAusgeloest;
      brichLongPressAb();
      if (warAktiv && !warEaster) {
        fuehreTippAus(ev.clientX, ev.clientY, true);
      }
    });

    dom.behaelterZone.addEventListener('pointercancel', brichLongPressAb);
    dom.behaelterZone.addEventListener('pointerleave', brichLongPressAb);

    // Tastatur-Zugänglichkeit (Enter / Leertaste)
    dom.behaelterZone.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        fuehreTippAus(null, null, true);
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 9. AKTIVE FÄHIGKEIT „PFOTEN ANFEUCHTEN“
   * ------------------------------------------------------------------------ */
  function aktivierePfotenAnfeuchten(istAutomatisch) {
    if (!state.gekaufteUpgrades.pfoten_anfeuchten) return;
    const jetzt = Date.now();
    if (jetzt < state.pfotenCooldownBis) return;

    state.pfotenAktivBis = jetzt + K.PFOTEN_DAUER_SEK * 1000;
    state.pfotenCooldownBis = state.pfotenAktivBis + K.PFOTEN_COOLDOWN_SEK * 1000;
    if (!istAutomatisch) {
      spieleTon('wasser');
    }
    aktualisierePfuetzeUi();
    speichereSpielstand();
  }

  function aktualisierePfuetzeUi() {
    if (!state.gekaufteUpgrades.pfoten_anfeuchten) {
      dom.btnPfuetze.classList.add('versteckt');
      dom.pfotenAktivAnzeige.classList.add('versteckt');
      return;
    }

    dom.btnPfuetze.classList.remove('versteckt');
    const jetzt = Date.now();

    if (jetzt < state.pfotenAktivBis) {
      const rest = Math.ceil((state.pfotenAktivBis - jetzt) / 1000);
      dom.btnPfuetze.disabled = true;
      dom.btnPfuetze.classList.add('aktiv');
      dom.btnPfuetze.classList.remove('cooldown');
      dom.pfuetzeStatus.textContent = `${rest}s aktiv`;
      dom.pfotenAktivTimer.textContent = `${rest}s`;
      dom.pfotenAktivAnzeige.classList.remove('versteckt');
    } else if (jetzt < state.pfotenCooldownBis) {
      const rest = Math.ceil((state.pfotenCooldownBis - jetzt) / 1000);
      dom.btnPfuetze.disabled = true;
      dom.btnPfuetze.classList.remove('aktiv');
      dom.btnPfuetze.classList.add('cooldown');
      dom.pfuetzeStatus.textContent = `${rest}s`;
      dom.pfotenAktivAnzeige.classList.add('versteckt');
    } else {
      dom.btnPfuetze.disabled = false;
      dom.btnPfuetze.classList.remove('aktiv', 'cooldown');
      dom.pfuetzeStatus.textContent = 'Bereit';
      dom.pfotenAktivAnzeige.classList.add('versteckt');
    }
  }

  /* ------------------------------------------------------------------------
   * 10. TROPHÄEN & TOAST-BENACHRICHTIGUNGEN
   * ------------------------------------------------------------------------ */
  function zeigeToast(titel, untertitel, iconSvg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <div class="toast-icon">${iconSvg || DATA.SVGS.ui.geheim_frei}</div>
      <div>
        <div class="toast-titel">${titel}</div>
        <div class="toast-sub">${untertitel}</div>
      </div>
    `;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('raus');
      setTimeout(() => { if (toast.parentNode) toast.remove(); }, 260);
    }, 3200);
  }

  function getTrophaeenWert(metrik) {
    switch (metrik) {
      case 'klicks':      return state.manuelleKlicks;
      case 'gesamtMuell': return state.gesamtMuell;
      case 'waschbaeren': return state.einheiten.waschbaer || 0;
      case 'fundstuecke': return state.fundstuecke.length;
      default:            return 0;
    }
  }

  function schalteGeheimeTrophaeeFrei(id) {
    if (state.geheimeTrophaeen[id]) return;
    const def = DATA.GEHEIME_TROPHAEEN.find(t => t.id === id);
    if (!def) return;

    state.geheimeTrophaeen[id] = true;
    spieleTon('trophaee');
    zeigeToast('Geheime Trophäe!', def.name, DATA.SVGS.ui.geheim_frei);
    uiSchmutzig = true;
    speichereSpielstand();
  }

  function pruefeTrophaeen() {
    let geaendert = false;

    for (const t of DATA.GESTAFFELTE_TROPHAEEN) {
      const wert = getTrophaeenWert(t.metrik);
      let neuerRang = 0;
      for (let i = 0; i < t.ziele.length; i++) {
        if (wert >= t.ziele[i]) {
          neuerRang = i + 1;
        }
      }
      const alterRang = state.trophaeenRaenge[t.id] || 0;
      if (neuerRang > alterRang) {
        state.trophaeenRaenge[t.id] = neuerRang;
        const rangInfo = DATA.TROPHAEEN_RAENGE[neuerRang - 1];
        spieleTon('trophaee');
        zeigeToast(
          `Trophäe: ${t.name}`,
          `Neuer Rang: ${rangInfo.name}`,
          DATA.SVGS.ui.rang_pokal(rangInfo.farbe, neuerRang === 1)
        );
        geaendert = true;
      }
    }

    // Geheime Trophäe: Nachtaktiver Räuber (00:00 – 04:00 Uhr)
    if (!state.geheimeTrophaeen.nachtaktiver_raeuber) {
      const stunde = new Date().getHours();
      if (stunde >= 0 && stunde < 4) {
        schalteGeheimeTrophaeeFrei('nachtaktiver_raeuber');
      }
    }

    if (geaendert) {
      uiSchmutzig = true;
      speichereSpielstand();
    }
  }

  /* ------------------------------------------------------------------------
   * 11. ZEITUNGS-POPUP, STORY-POPUP & FEUERWERK-CANVAS
   * ------------------------------------------------------------------------ */
  function oeffneZeitung(key) {
    const z = DATA.ZEITUNGEN[key];
    if (!z) return;

    dom.zeitungAusgabe.textContent = z.ausgabe;
    dom.zeitungBlatt.textContent = z.blatt;
    dom.zeitungSchlagzeile.textContent = z.schlagzeile;
    dom.zeitungText.textContent = z.text;

    // Bild laden mit sauberem Inline-SVG-Fallback, falls bilder/zeitung_*.png fehlt
    dom.zeitungBildrahmen.innerHTML = '';
    const img = document.createElement('img');
    img.src = z.bildPfad;
    img.alt = z.schlagzeile;
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => {
      dom.zeitungBildrahmen.innerHTML = DATA.SVGS.zeitungFallback[z.fallbackKey] || '';
    };
    dom.zeitungBildrahmen.appendChild(img);

    dom.modalZeitung.classList.remove('versteckt');
  }

  function starteFeuerwerk() {
    stoppeFeuerwerk();
    const canvas = dom.feuerwerkCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const groesseAnpassen = () => {
      canvas.width = canvas.clientWidth || 400;
      canvas.height = canvas.clientHeight || 700;
    };
    groesseAnpassen();

    const farben = ['#F2BD2B', '#E07A2F', '#7CB856', '#4BA7DE', '#F06277', '#FFF2B2'];
    const partikel = [];
    let naechsterKnall = 0;

    function erzeugeExplosion() {
      const cx = canvas.width * (0.16 + Math.random() * 0.68);
      const cy = canvas.height * (0.12 + Math.random() * 0.36);
      const farbe = farben[Math.floor(Math.random() * farben.length)];
      const anzahl = 26;
      for (let i = 0; i < anzahl; i++) {
        const winkel = (Math.PI * 2 * i) / anzahl + Math.random() * 0.2;
        const tempo = 1.6 + Math.random() * 3.2;
        partikel.push({
          x: cx,
          y: cy,
          vx: Math.cos(winkel) * tempo,
          vy: Math.sin(winkel) * tempo,
          radius: 3 + Math.random() * 2.5,
          farbe,
          leben: 1
        });
      }
    }

    function schritt(zeit) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (zeit > naechsterKnall) {
        erzeugeExplosion();
        naechsterKnall = zeit + 460 + Math.random() * 380;
      }

      for (let i = partikel.length - 1; i >= 0; i--) {
        const p = partikel[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // Schwerkraft
        p.vx *= 0.985;
        p.leben -= 0.017;

        if (p.leben <= 0) {
          partikel.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.leben);
        ctx.fillStyle = p.farbe;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1E1B18';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      feuerwerkFrameId = requestAnimationFrame(schritt);
    }

    feuerwerkFrameId = requestAnimationFrame(schritt);
  }

  function stoppeFeuerwerk() {
    if (feuerwerkFrameId) {
      cancelAnimationFrame(feuerwerkFrameId);
      feuerwerkFrameId = null;
    }
    const ctx = dom.feuerwerkCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, dom.feuerwerkCanvas.width, dom.feuerwerkCanvas.height);
    }
  }

  function oeffneStoryPopup(ereignisKey) {
    const ev = DATA.STORY_EREIGNISSE[ereignisKey];
    if (!ev) return;

    dom.storyVorschaubox.innerHTML = DATA.SVGS.behaelter[ev.zielStufe] || '';
    dom.storyTitel.textContent = ev.titel;
    dom.storyText.textContent = ev.text;
    dom.storyOptionen.innerHTML = '';

    for (const opt of ev.optionen) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comic-btn ' + (opt.primaer ? 'primaer' : 'sekundar');
      btn.textContent = opt.label;
      btn.addEventListener('click', () => verarbeiteStoryWahl(ev, opt.aktion));
      dom.storyOptionen.appendChild(btn);
    }

    dom.modalStory.classList.remove('versteckt');
    spieleTon('trophaee');
    starteFeuerwerk();
  }

  function verarbeiteStoryWahl(ereignis, aktion) {
    stoppeFeuerwerk();
    dom.modalStory.classList.add('versteckt');

    if (aktion === 'aufsteigen_2') {
      state.stufe = 2;
      state.umzugAbgelehntFuerStufe = null;
      state.naechsteUmzugsErinnerung = 0;
      aktualisiereBehaelterGrafik();
      aktualisiereUmzugButton();
      speichereSpielstand();
      oeffneZeitung('vorort');
    } else if (aktion === 'aufsteigen_3_stadt' || aktion === 'aufsteigen_3_bank') {
      state.stufe = 3;
      state.pfadDaten.standort = aktion === 'aufsteigen_3_bank' ? 'bankenviertel' : 'stadt';
      state.umzugAbgelehntFuerStufe = null;
      state.naechsteUmzugsErinnerung = 0;
      aktualisiereBehaelterGrafik();
      aktualisiereUmzugButton();
      speichereSpielstand();
      oeffneZeitung('stadt');
    } else if (aktion === 'ablehnen') {
      // Unsichtbare Weiche für späteren Farmer-Pfad
      state.pfadDaten.farmerAblehnungen += 1;
      state.umzugAbgelehntFuerStufe = ereignis.zielStufe;
      state.naechsteUmzugsErinnerung = state.gesamtMuell + K.UMZUG_ERINNERUNG_SCHRITT;
      aktualisiereUmzugButton();
      speichereSpielstand();
    }
  }

  function aktualisiereUmzugButton() {
    const hatOffenenUmzug =
      (state.stufe === 1 && state.umzugAbgelehntFuerStufe === 2) ||
      (state.stufe === 2 && state.umzugAbgelehntFuerStufe === 3);

    dom.btnUmzugUeberlegen.classList.toggle('versteckt', !hatOffenenUmzug);
  }

  /* ------------------------------------------------------------------------
   * 12. KÄUFE (AUTOMATISIERUNG & UPGRADES)
   * ------------------------------------------------------------------------ */
  function kaufeEinheit(einheitId) {
    const einheit = DATA.AUTOMATISIERUNGEN.find(e => e.id === einheitId);
    if (!einheit) return;

    const preis = getEinheitPreis(einheit);
    if (state.muell < preis) return;

    state.muell -= preis;
    state.einheiten[einheit.id] = (state.einheiten[einheit.id] || 0) + 1;
    state.pfadDaten.sektenWaschbaeren = state.einheiten.waschbaer || 0;

    spieleTon('kauf');
    pruefeTrophaeen();
    pruefeSichtbareKaeufe();
    uiSchmutzig = true;
    speichereSpielstand();
    renderAlles();
  }

  function kaufeUpgrade(upgradeId) {
    const up = DATA.UPGRADES.find(u => u.id === upgradeId);
    if (!up || state.gekaufteUpgrades[up.id]) return;
    if (state.muell < up.preis) return;

    state.muell -= up.preis;
    state.gekaufteUpgrades[up.id] = true;

    spieleTon('kauf');
    aktualisierePfuetzeUi();
    aktualisiereNachtStimmung();
    pruefeSichtbareKaeufe();
    pruefeTrophaeen();
    uiSchmutzig = true;
    speichereSpielstand();
    renderAlles();
  }

  /* ------------------------------------------------------------------------
   * 13. RENDER-FUNKTIONEN (BÜHNE, TABS, EINSTELLUNGEN)
   * ------------------------------------------------------------------------ */
  function erstelleBuehnenHintergrundSvg() {
    if (state.stufe === 1) {
      // Hinterhof-Holzzaun (flacher Comic-Stil)
      return `
        <svg viewBox="0 0 460 120" preserveAspectRatio="none" aria-hidden="true">
          <g fill="#E5C597" stroke="#C4A070" stroke-width="2">
            <rect x="8" y="34" width="38" height="86" rx="4"/>
            <rect x="52" y="38" width="38" height="82" rx="4"/>
            <rect x="96" y="32" width="38" height="88" rx="4"/>
            <rect x="140" y="36" width="38" height="84" rx="4"/>
            <rect x="184" y="34" width="38" height="86" rx="4"/>
            <rect x="228" y="37" width="38" height="83" rx="4"/>
            <rect x="272" y="33" width="38" height="87" rx="4"/>
            <rect x="316" y="36" width="38" height="84" rx="4"/>
            <rect x="360" y="32" width="38" height="88" rx="4"/>
            <rect x="404" y="36" width="46" height="84" rx="4"/>
          </g>
          <rect x="0" y="60" width="460" height="10" fill="#D4B07F"/>
          <rect x="0" y="96" width="460" height="10" fill="#D4B07F"/>
        </svg>
      `;
    }
    if (state.stufe === 2) {
      // Vorort: gemütliche Dach-Silhouetten & Hecke
      return `
        <svg viewBox="0 0 460 130" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="14,72 68,26 122,72" fill="#E3B686"/>
          <rect x="26" y="72" width="84" height="58" fill="#EED2A8"/>
          <polygon points="324,78 384,30 444,78" fill="#E3B686"/>
          <rect x="336" y="78" width="96" height="52" fill="#EED2A8"/>
          <ellipse cx="165" cy="116" rx="54" ry="26" fill="#A9C484"/>
          <ellipse cx="295" cy="118" rx="60" ry="24" fill="#9BB876"/>
        </svg>
      `;
    }
    // Stufe 3: Stadt-Skyline (leicht höher / moderner bei Bankenviertel)
    const istBank = state.pfadDaten.standort === 'bankenviertel';
    return `
      <svg viewBox="0 0 460 140" preserveAspectRatio="none" aria-hidden="true">
        <rect x="10" y="${istBank ? 16 : 44}" width="64" height="124" fill="#DFBE92"/>
        <rect x="84" y="${istBank ? 8 : 30}" width="72" height="132" fill="#D5B284"/>
        <rect x="302" y="${istBank ? 12 : 36}" width="68" height="128" fill="#D5B284"/>
        <rect x="380" y="${istBank ? 24 : 50}" width="70" height="116" fill="#DFBE92"/>
        <g fill="#F6DFB9" opacity="0.65">
          <rect x="98" y="46" width="14" height="14"/><rect x="124" y="46" width="14" height="14"/>
          <rect x="98" y="72" width="14" height="14"/><rect x="124" y="72" width="14" height="14"/>
          <rect x="318" y="52" width="14" height="14"/><rect x="342" y="52" width="14" height="14"/>
          <rect x="318" y="78" width="14" height="14"/><rect x="342" y="78" width="14" height="14"/>
        </g>
      </svg>
    `;
  }

  function aktualisiereBehaelterGrafik() {
    const stufeObj = DATA.STUFEN[state.stufe];
    dom.behaelterWrap.innerHTML = DATA.SVGS.behaelter[state.stufe];
    dom.behaelterLabel.textContent = stufeObj.name;
    dom.buehneHintergrund.innerHTML = erstelleBuehnenHintergrundSvg();
  }

  function aktualisiereKopfzeile() {
    dom.muellAnzeige.textContent = formatZahl(state.muell);
    const mps = getMuellProSekunde();
    dom.rateAnzeige.textContent = `${formatRate(mps)} Müll / Sek.`;
  }

  function aktualisiereNachtStimmung() {
    const aktiv = istNachtBonusAktiv();
    if (aktiv === letzterNachtStatus) return;
    letzterNachtStatus = aktiv;
    dom.nachtIndikator.classList.toggle('versteckt', !aktiv);
    dom.spielflaeche.classList.toggle('nacht-stimmung', aktiv);
  }

  function renderTabAutomatisierung() {
    const sichtbar = DATA.AUTOMATISIERUNGEN.filter(e => state.freigeschalteteEinheiten[e.id]);
    const mps = getMuellProSekunde();
    dom.autoZusammenfassung.textContent = mps > 0
      ? `Gesamt: +${formatRate(mps)} / Sek.`
      : 'Ab 100 Müll erste Helfer';

    if (sichtbar.length === 0) {
      dom.listeAutomatisierung.innerHTML = `
        <div class="leer-hinweis">
          Tippe auf den Mülleimer und sammle <strong>100 Müll</strong>, um deinen ersten Waschbären anzustellen.
        </div>
      `;
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const e of sichtbar) {
      const anzahl = state.einheiten[e.id] || 0;
      const preis = getEinheitPreis(e);
      const leistbar = state.muell >= preis;
      const rateProStueck = getEinheitRateProStueck(e);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kauf-karte' + (leistbar ? '' : ' nicht-leistbar');
      btn.disabled = !leistbar;
      btn.dataset.einheitId = e.id;
      btn.innerHTML = `
        <div class="karte-icon-box">
          ${DATA.SVGS.einheiten[e.iconKey]}
          <span class="anzahl-badge">${anzahl}</span>
        </div>
        <div class="karte-mitte">
          <div class="karte-name">${e.name}</div>
          <div class="karte-beschreibung">${e.kurzInfo}</div>
          <div class="karte-effekt">+${formatRate(rateProStueck)} Müll/Sek.</div>
        </div>
        <div class="karte-rechts">
          <span class="preis-zahl">${formatZahl(preis)}</span>
          <span class="preis-label">Müll</span>
        </div>
      `;
      btn.addEventListener('click', () => kaufeEinheit(e.id));
      fragment.appendChild(btn);
    }

    dom.listeAutomatisierung.innerHTML = '';
    dom.listeAutomatisierung.appendChild(fragment);
  }

  function renderTabUpgrades() {
    const offene = DATA.UPGRADES.filter(u => state.freigeschalteteUpgrades[u.id] && !state.gekaufteUpgrades[u.id]);
    const erledigte = DATA.UPGRADES.filter(u => state.gekaufteUpgrades[u.id]);

    dom.upgradesZusammenfassung.textContent = `${erledigte.length} / ${DATA.UPGRADES.length} erledigt`;

    if (offene.length === 0) {
      dom.listeUpgradesOffen.innerHTML = erledigte.length === DATA.UPGRADES.length
        ? `<div class="leer-hinweis">Alle Upgrades aus Phase 1 sind bereits gemeistert!</div>`
        : `<div class="leer-hinweis">Sammle weiter Müll – neue Upgrades erscheinen automatisch, sobald du sie dir leisten kannst.</div>`;
    } else {
      const frag = document.createDocumentFragment();
      for (const u of offene) {
        const leistbar = state.muell >= u.preis;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kauf-karte' + (leistbar ? '' : ' nicht-leistbar');
        btn.disabled = !leistbar;
        btn.innerHTML = `
          <div class="karte-icon-box">
            ${DATA.SVGS.upgrades[u.iconKey]}
          </div>
          <div class="karte-mitte">
            <div class="karte-name">${u.name}</div>
            <div class="karte-beschreibung">${u.beschreibung}</div>
            <div class="karte-effekt">${u.effektText}</div>
          </div>
          <div class="karte-rechts">
            <span class="preis-zahl">${formatZahl(u.preis)}</span>
            <span class="preis-label">Müll</span>
          </div>
        `;
        btn.addEventListener('click', () => kaufeUpgrade(u.id));
        frag.appendChild(btn);
      }
      dom.listeUpgradesOffen.innerHTML = '';
      dom.listeUpgradesOffen.appendChild(frag);
    }

    // Erledigte Upgrades ruhig darunter anzeigen (damit Fakten nachlesbar bleiben)
    if (erledigte.length > 0) {
      dom.upgradesErledigtBlock.classList.remove('versteckt');
      const fragErledigt = document.createDocumentFragment();
      for (const u of erledigte) {
        const div = document.createElement('div');
        div.className = 'kauf-karte erledigt';
        div.innerHTML = `
          <div class="karte-icon-box">
            ${DATA.SVGS.upgrades[u.iconKey]}
          </div>
          <div class="karte-mitte">
            <div class="karte-name">${u.name}</div>
            <div class="karte-beschreibung">${u.beschreibung}</div>
            <div class="karte-effekt">${u.effektText}</div>
          </div>
          <div class="karte-rechts">
            <span class="erledigt-marke">${DATA.SVGS.ui.haken} Erledigt</span>
          </div>
        `;
        fragErledigt.appendChild(div);
      }
      dom.listeUpgradesErledigt.innerHTML = '';
      dom.listeUpgradesErledigt.appendChild(fragErledigt);
    } else {
      dom.upgradesErledigtBlock.classList.add('versteckt');
    }
  }

  function renderTabTrophaeen() {
    // 1. Oben: Holzregal mit 6 seltenen Fundstücken
    const gesammeltAnzahl = state.fundstuecke.length;
    const bonusProzent = gesammeltAnzahl * 2;
    dom.fundstueckBonusText.textContent = `${gesammeltAnzahl} / ${DATA.FUNDSTUECKE.length} · +${bonusProzent} % Müll`;

    const regalFrag = document.createDocumentFragment();
    for (const f of DATA.FUNDSTUECKE) {
      const besitzt = state.fundstuecke.includes(f.id);
      const fach = document.createElement('div');
      fach.className = 'regal-fach ' + (besitzt ? 'gesammelt' : 'ungesammelt');
      fach.title = besitzt ? `${f.name}: ${f.notiz}` : 'Noch nicht gefunden';
      fach.innerHTML = `
        <div class="regal-item-icon">
          ${DATA.SVGS.fundstuecke[f.id]}
          ${besitzt ? '' : '<span class="regal-fragezeichen" aria-hidden="true">?</span>'}
        </div>
        <div class="regal-item-name">${besitzt ? f.name : 'Unbekannt'}</div>
      `;
      regalFrag.appendChild(fach);
    }
    dom.fundstueckRegal.innerHTML = '';
    dom.fundstueckRegal.appendChild(regalFrag);

    // 2. Direkt darunter: Gestaffelte Trophäen
    let gesamtFreigeschaltet = 0;
    const gestaffeltFrag = document.createDocumentFragment();

    for (const t of DATA.GESTAFFELTE_TROPHAEEN) {
      const wert = getTrophaeenWert(t.metrik);
      const rangStufe = state.trophaeenRaenge[t.id] || 0;
      if (rangStufe > 0) gesamtFreigeschaltet += 1;

      const istMax = rangStufe >= t.ziele.length;
      const naechstesZiel = istMax ? t.ziele[t.ziele.length - 1] : t.ziele[rangStufe];
      const prozent = istMax ? 100 : Math.min(100, Math.round((wert / naechstesZiel) * 100));

      const rangInfo = rangStufe > 0
        ? DATA.TROPHAEEN_RAENGE[rangStufe - 1]
        : { name: 'Noch kein Rang', farbe: '#C4B8A3' };

      const iconSvg = rangStufe > 0
        ? DATA.SVGS.ui.rang_pokal(rangInfo.farbe, rangStufe === 1)
        : DATA.SVGS.ui.rang_pokal('#CFC5B2', false);

      const karte = document.createElement('div');
      karte.className = 'trophaee-karte';
      karte.innerHTML = `
        <div class="trophaee-icon">${iconSvg}</div>
        <div class="trophaee-body">
          <div class="trophaee-kopf">
            <span class="karte-name">${t.name}</span>
            <span class="trophaee-rang" style="color:${rangStufe > 0 ? '#3E3328' : '#857B6F'}">${rangInfo.name}</span>
          </div>
          <div class="karte-beschreibung">${t.beschreibung}</div>
          <div class="fortschritt-spur" role="progressbar" aria-valuenow="${prozent}" aria-valuemin="0" aria-valuemax="100">
            <div class="fortschritt-fuellung" style="width:${prozent}%"></div>
          </div>
          <div class="fortschritt-text">
            ${istMax
              ? `Höchster Rang erreicht (${formatZahl(wert)})`
              : `${formatZahl(wert)} / ${formatZahl(naechstesZiel)} bis ${DATA.TROPHAEEN_RAENGE[rangStufe].name}`}
          </div>
        </div>
      `;
      gestaffeltFrag.appendChild(karte);
    }
    dom.listeTrophaeenGestaffelt.innerHTML = '';
    dom.listeTrophaeenGestaffelt.appendChild(gestaffeltFrag);

    // 3. Geheime Spaß-Trophäen (bis zur Freischaltung als „???“)
    const geheimFrag = document.createDocumentFragment();
    for (const g of DATA.GEHEIME_TROPHAEEN) {
      const frei = Boolean(state.geheimeTrophaeen[g.id]);
      if (frei) gesamtFreigeschaltet += 1;

      const karte = document.createElement('div');
      karte.className = 'trophaee-karte' + (frei ? '' : ' geheim-gesperrt');
      karte.innerHTML = `
        <div class="trophaee-icon">${frei ? DATA.SVGS.ui.geheim_frei : DATA.SVGS.ui.geheim_gesperrt}</div>
        <div class="trophaee-body">
          <div class="karte-name">${frei ? g.name : '???'}</div>
          <div class="karte-beschreibung">${frei ? g.beschreibung : 'Geheime Trophäe – entdecke sie beim Spielen.'}</div>
        </div>
      `;
      geheimFrag.appendChild(karte);
    }
    dom.listeTrophaeenGeheim.innerHTML = '';
    dom.listeTrophaeenGeheim.appendChild(geheimFrag);

    const maxKategorien = DATA.GESTAFFELTE_TROPHAEEN.length + DATA.GEHEIME_TROPHAEEN.length;
    dom.trophaeenZaehler.textContent = `${gesamtFreigeschaltet} / ${maxKategorien} freigeschaltet`;
  }

  function renderAktivenTab() {
    if (aktiverTab === 'automatisierung') {
      renderTabAutomatisierung();
    } else if (aktiverTab === 'upgrades') {
      renderTabUpgrades();
    } else if (aktiverTab === 'trophaeen') {
      renderTabTrophaeen();
    }
  }

  function renderAlles() {
    aktualisiereKopfzeile();
    aktualisierePfuetzeUi();
    aktualisiereNachtStimmung();
    aktualisiereUmzugButton();
    renderAktivenTab();
    uiSchmutzig = false;
  }

  /**
   * Leichtgewichtige Preis-/Leistbarkeits-Aktualisierung ohne kompletten DOM-Neuaufbau,
   * damit Klicks auf Kauf-Buttons auf Smartphones nie abbrechen.
   */
  function aktualisiereKaufZustaendeSchnell() {
    if (aktiverTab === 'automatisierung') {
      const karten = dom.listeAutomatisierung.querySelectorAll('.kauf-karte');
      const sichtbareAnzahl = DATA.AUTOMATISIERUNGEN.filter(e => state.freigeschalteteEinheiten[e.id]).length;
      if (karten.length !== sichtbareAnzahl) {
        renderTabAutomatisierung();
        return;
      }
      for (const karte of karten) {
        const einheit = DATA.AUTOMATISIERUNGEN.find(e => e.id === karte.dataset.einheitId);
        if (!einheit) continue;
        const leistbar = state.muell >= getEinheitPreis(einheit);
        karte.disabled = !leistbar;
        karte.classList.toggle('nicht-leistbar', !leistbar);
      }
    } else if (aktiverTab === 'upgrades') {
      const offene = DATA.UPGRADES.filter(u => state.freigeschalteteUpgrades[u.id] && !state.gekaufteUpgrades[u.id]);
      const karten = dom.listeUpgradesOffen.querySelectorAll('.kauf-karte');
      if (karten.length !== offene.length) {
        renderTabUpgrades();
        return;
      }
      karten.forEach((karte, index) => {
        const up = offene[index];
        if (!up) return;
        const leistbar = state.muell >= up.preis;
        karte.disabled = !leistbar;
        karte.classList.toggle('nicht-leistbar', !leistbar);
      });
    } else if (aktiverTab === 'trophaeen') {
      renderTabTrophaeen();
    }
  }

  /* ------------------------------------------------------------------------
   * 14. EINSTELLUNGEN-MODAL (ZAHNRAD)
   * ------------------------------------------------------------------------ */
  function oeffneEinstellungen() {
    const stufeObj = DATA.STUFEN[state.stufe];
    dom.statsListe.innerHTML = `
      <dt>Gesamt-Müll gesammelt</dt><dd>${formatZahl(state.gesamtMuell)} Müll</dd>
      <dt>Manuelle Klicks</dt><dd>${formatZahl(state.manuelleKlicks)}</dd>
      <dt>Aktuelle Stufe</dt><dd>Stufe ${state.stufe} (${stufeObj.name})</dd>
      <dt>Müll pro Tipp</dt><dd>+${formatRate(getKlickWert())} Müll</dd>
      <dt>Spielzeit</dt><dd>${formatSpielzeit(state.spielzeitSek)}</dd>
      <dt>Offline-Lagerlimit</dt><dd>${formatZahl(getOfflineLimit())} Müll</dd>
    `;

    dom.btnTonToggle.textContent = state.tonAktiv ? 'An' : 'Aus';
    dom.saveExportFeld.value = exportiereAlsBase64();
    dom.saveImportFeld.value = '';
    dom.saveStatusMeldung.textContent = '';
    dom.saveStatusMeldung.classList.remove('fehler');
    dom.resetBestaetigung.classList.add('versteckt');

    dom.modalEinstellungen.classList.remove('versteckt');
  }

  function schliesseEinstellungen() {
    dom.modalEinstellungen.classList.add('versteckt');
    dom.resetBestaetigung.classList.add('versteckt');
    pruefeStufenAufstieg();
  }

  /* ------------------------------------------------------------------------
   * 15. OFFLINE-BERECHNUNG BEIM WIEDERÖFFNEN
   * ------------------------------------------------------------------------ */
  function pruefeOfflineErtrag() {
    const jetzt = Date.now();
    const abwesendSek = Math.floor((jetzt - state.letzterZeitstempel) / 1000);
    if (abwesendSek <= K.OFFLINE_MIN_SEKUNDEN) return false;

    const mps = getMuellProSekunde();
    if (mps <= 0) return false;

    const limit = getOfflineLimit();
    const roherErtrag = Math.floor(abwesendSek * mps);
    const tatsaechlich = Math.min(roherErtrag, limit);
    if (tatsaechlich <= 0) return false;

    state.muell += tatsaechlich;
    state.gesamtMuell += tatsaechlich;
    state.letzterZeitstempel = jetzt;

    pruefeSichtbareKaeufe();
    pruefeTrophaeen();

    const limitErreicht = roherErtrag >= limit;
    dom.offlineText.textContent = limitErreicht
      ? `Du warst ${formatSpielzeit(abwesendSek)} weg. Dein Vorratslager ist bis oben hin voll!`
      : `Du warst ${formatSpielzeit(abwesendSek)} weg. Deine Bande hat fleißig weitergewühlt:`;
    dom.offlineBeuteZahl.textContent = `+${formatZahl(tatsaechlich)} Müll`;
    dom.offlineBeuteLimit.textContent = `Aktuelles Offline-Lagerlimit: ${formatZahl(limit)} Müll`;

    dom.modalOffline.classList.remove('versteckt');
    speichereSpielstand();
    return true;
  }

  /* ------------------------------------------------------------------------
   * 16. HAUPT-SPIELSCHLEIFE (100 MS LOGIK-TICK)
   * ------------------------------------------------------------------------ */
  function spielTick() {
    const jetzt = Date.now();
    const deltaMs = Math.min(jetzt - letzterTickMs, 1000);
    const deltaSek = deltaMs / 1000;
    letzterTickMs = jetzt;

    state.spielzeitSek += deltaSek;

    // 1. Automatische Müll-Produktion
    const mps = getMuellProSekunde();
    if (mps > 0) {
      fuegeMuellHinzu(mps * deltaSek);

      // Seitlich herauspurzelnde Müll-SVGs passend zur Produktionsrate
      autoMuellAnimAkkuMs += deltaMs;
      const intervallMs = Math.max(520, 1500 - Math.min(980, Math.log10(mps + 1) * 320));
      if (autoMuellAnimAkkuMs >= intervallMs) {
        autoMuellAnimAkkuMs = 0;
        spawneFliegendenMuell(true);
      }
    }

    // 2. Komfort-Upgrade „Deckel-Klopfer“ (alle 2 Sek., keine Fundstücke!)
    if (state.gekaufteUpgrades.deckel_klopfer) {
      deckelKlopferAkkuMs += deltaMs;
      if (deckelKlopferAkkuMs >= K.DECKEL_KLOPFER_INTERVALL_MS) {
        deckelKlopferAkkuMs -= K.DECKEL_KLOPFER_INTERVALL_MS;
        fuehreTippAus(null, null, false);
      }
    }

    // 3. Komfort-Upgrade „Regenfass-Leck“ (auto-aktiviert Pfoten anfeuchten)
    if (
      state.gekaufteUpgrades.regenfass_leck &&
      state.gekaufteUpgrades.pfoten_anfeuchten &&
      jetzt >= state.pfotenCooldownBis
    ) {
      aktivierePfotenAnfeuchten(true);
    }

    // 4. Geheime Trophäe „Geduldsprobe“ (3 Min. ohne manuellen Tipp)
    if (!state.geheimeTrophaeen.geduldsprobe && !istEinModalOffen()) {
      sekundenOhneTipp += deltaSek;
      if (sekundenOhneTipp >= K.GEDULDSPROBE_SEK) {
        schalteGeheimeTrophaeeFrei('geduldsprobe');
      }
    }

    // 5. UI flüssig aktualisieren
    aktualisiereKopfzeile();
    aktualisierePfuetzeUi();
    aktualisiereNachtStimmung();

    if (uiSchmutzig) {
      renderAktivenTab();
      uiSchmutzig = false;
    } else {
      aktualisiereKaufZustaendeSchnell();
    }

    // 6. Auto-Save alle 5 Sekunden
    if (jetzt - letzterSaveMs >= K.AUTOSAVE_INTERVALL_MS) {
      speichereSpielstand();
    }
  }

  /* ------------------------------------------------------------------------
   * 17. EVENT-LISTENER & INITIALISIERUNG
   * ------------------------------------------------------------------------ */
  function wechsleTab(tabName) {
    if (!dom.tabPanels[tabName]) return;
    aktiverTab = tabName;

    dom.tabButtons.forEach((btn) => {
      const istAktiv = btn.dataset.tab === tabName;
      btn.classList.toggle('aktiv', istAktiv);
      btn.setAttribute('aria-selected', istAktiv ? 'true' : 'false');
    });

    Object.entries(dom.tabPanels).forEach(([key, panel]) => {
      panel.classList.toggle('aktiv', key === tabName);
    });

    dom.inhaltsbereich.scrollTop = 0;
    renderAktivenTab();
  }

  function initialisiereStatischeIcons() {
    dom.kopfMuellIcon.innerHTML = DATA.SVGS.ui.muell_symbol;
    dom.zahnradIcon.innerHTML = DATA.SVGS.ui.zahnrad;
    dom.nachtIndikatorIcon.innerHTML = DATA.SVGS.ui.mond;
    dom.umzugIcon.innerHTML = DATA.SVGS.ui.umzug;
    dom.pfuetzeIcon.innerHTML = DATA.SVGS.ui.pfuetze_btn;
    dom.tabIconAuto.innerHTML = DATA.SVGS.ui.tab_auto;
    dom.tabIconUpgrades.innerHTML = DATA.SVGS.ui.tab_upgrades;
    dom.tabIconTrophaeen.innerHTML = DATA.SVGS.ui.tab_trophaeen;
    dom.schliessenIcon.innerHTML = DATA.SVGS.ui.schliessen;
  }

  function bindeEvents() {
    richteBehaelterInteraktionEin();

    // Tab-Wechsel
    dom.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => wechsleTab(btn.dataset.tab));
    });

    // Pfütze („Pfoten anfeuchten“)
    dom.btnPfuetze.addEventListener('click', () => aktivierePfotenAnfeuchten(false));

    // Dezenter Umzug-Button nach Ablehnung
    dom.btnUmzugUeberlegen.addEventListener('click', () => {
      if (state.stufe === 1 && state.umzugAbgelehntFuerStufe === 2) {
        oeffneStoryPopup('stufe2');
      } else if (state.stufe === 2 && state.umzugAbgelehntFuerStufe === 3) {
        oeffneStoryPopup('stufe3');
      }
    });

    // Zeitung schließen
    dom.btnZeitungSchliessen.addEventListener('click', () => {
      dom.modalZeitung.classList.add('versteckt');
      if (!state.startZeitungGesehen) {
        state.startZeitungGesehen = true;
        speichereSpielstand();
      }
      // Falls bereits ein weiterer Stufenaufstieg wartet
      pruefeStufenAufstieg();
    });

    // Offline-Popup schließen
    dom.btnOfflineSchliessen.addEventListener('click', () => {
      dom.modalOffline.classList.add('versteckt');
      renderAlles();
      pruefeStufenAufstieg();
    });

    // Einstellungen öffnen / schließen
    dom.btnEinstellungen.addEventListener('click', oeffneEinstellungen);
    dom.btnEinstellungenZu.addEventListener('click', schliesseEinstellungen);
    dom.modalEinstellungen.addEventListener('click', (ev) => {
      if (ev.target === dom.modalEinstellungen) schliesseEinstellungen();
    });

    // Soundeffekte umschalten
    dom.btnTonToggle.addEventListener('click', () => {
      state.tonAktiv = !state.tonAktiv;
      dom.btnTonToggle.textContent = state.tonAktiv ? 'An' : 'Aus';
      speichereSpielstand();
      if (state.tonAktiv) spieleTon('kauf');
    });

    // Base64 kopieren
    dom.btnSaveKopieren.addEventListener('click', async () => {
      const code = dom.saveExportFeld.value;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
        } else {
          dom.saveExportFeld.select();
          document.execCommand('copy');
        }
        dom.saveStatusMeldung.classList.remove('fehler');
        dom.saveStatusMeldung.textContent = 'Speicherstand-Code in die Zwischenablage kopiert.';
      } catch (_) {
        dom.saveExportFeld.select();
        dom.saveStatusMeldung.classList.remove('fehler');
        dom.saveStatusMeldung.textContent = 'Code markiert – bitte manuell kopieren.';
      }
    });

    // Base64 importieren
    dom.btnSaveLaden.addEventListener('click', () => {
      try {
        importiereAusBase64(dom.saveImportFeld.value);
        dom.saveExportFeld.value = exportiereAlsBase64();
        dom.saveImportFeld.value = '';
        dom.saveStatusMeldung.classList.remove('fehler');
        dom.saveStatusMeldung.textContent = 'Speicherstand erfolgreich geladen!';
        spieleTon('kauf');
      } catch (err) {
        dom.saveStatusMeldung.classList.add('fehler');
        dom.saveStatusMeldung.textContent = err.message || 'Fehler beim Importieren.';
      }
    });

    // TEST-MODUS Buttons (komplett ausgeblendet & entfernt wenn TEST_MODUS === false)
    if (DATA.TEST_MODUS === true) {
      dom.testModusSektion.classList.remove('versteckt');

      dom.btnTestMuell.addEventListener('click', () => {
        fuegeMuellHinzu(5000);
        spieleTon('kauf');
        speichereSpielstand();
        renderAlles();
        oeffneEinstellungen();
        dom.saveStatusMeldung.classList.remove('fehler');
        dom.saveStatusMeldung.textContent = '+5.000 Müll (Test) gutgeschrieben.';
      });

      dom.btnTestReset.addEventListener('click', () => {
        dom.resetBestaetigung.classList.remove('versteckt');
      });

      dom.btnResetAbbrechen.addEventListener('click', () => {
        dom.resetBestaetigung.classList.add('versteckt');
      });

      dom.btnResetJa.addEventListener('click', () => {
        try {
          localStorage.removeItem(K.SPEICHER_KEY);
        } catch (_) {}
        state = erstelleStandardState();
        sekundenOhneTipp = 0;
        letzterNachtStatus = null;
        schliesseEinstellungen();
        aktualisiereBehaelterGrafik();
        renderAlles();
        oeffneZeitung('start');
      });
    } else {
      // Vollständig aus dem DOM entfernen, wenn TEST_MODUS === false
      dom.testModusSektion.remove();
    }

    // Zuverlässiges Speichern beim Verlassen oder Hintergrund-Wechsel
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        speichereSpielstand();
      } else {
        letzterTickMs = Date.now();
      }
    });
    window.addEventListener('pagehide', speichereSpielstand);
  }

  function starteSpiel() {
    initialisiereStatischeIcons();
    const geladen = ladeSpielstand();

    bindeEvents();
    aktualisiereBehaelterGrafik();
    pruefeSichtbareKaeufe();
    pruefeTrophaeen();
    renderAlles();

    // Beim allerersten Start Begrüßungs-Zeitung öffnen; sonst ggf. Offline-Ertrag prüfen
    if (!state.startZeitungGesehen) {
      oeffneZeitung('start');
    } else if (geladen) {
      pruefeOfflineErtrag();
    }

    // Hauptschleife starten (100 ms Takt für exakte Zählung & Timer)
    letzterTickMs = Date.now();
    setInterval(spielTick, 100);
  }

  starteSpiel();
})();
