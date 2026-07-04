/* Universal Voice Reader 404 v6.4 - GitHub Pages ready */
(() => {
  'use strict';

  const STORAGE = {
    settings: 'uvr404.settings.v4',
    history: 'uvr404.history.v4',
    bookmarks: 'uvr404.bookmarks.v4',
    ai: 'uvr404.ai.v4',
    legalConsent: 'uvr404.legalConsent.v2',
    legalSession: 'uvr404.legalGateSeen.session.v2'
  };

  const SKINS = {
    gold: { label: 'Oro editorial', theme: '#1c1405' },
    nocturne: { label: '404 Nocturno', theme: '#090b12' },
    omega: { label: 'Criterio Omega', theme: '#160607' },
    reader: { label: 'Lectura limpia', theme: '#f4f0e8' },
    paper: { label: 'Papel antiguo', theme: '#21160e' },
    abyss: { label: 'Abisal', theme: '#061219' },
    carpenter: { label: 'Carpenter 1987', theme: '#0d0616' }
  };

  const MAX_HISTORY_SNAPSHOT_CHARS = 900000;

  const SUPPORTED_EXTENSIONS = ['pdf', 'docx', 'txt', 'md', 'markdown', 'epub', 'mobi', 'html', 'htm', 'rtf', 'csv', 'json', 'xml', 'log'];
  const TEXT_EXTENSIONS = new Set(['txt', 'md', 'markdown', 'csv', 'json', 'xml', 'log']);
  // Fijado a un commit concreto (no a "@master") para evitar que un cambio remoto
  // en el repo de terceros altere el motor TTS exportable sin control ni SRI posible.
  const MESPEAK_BASE = 'https://cdn.jsdelivr.net/gh/btopro/mespeak@078d6597254776c151c67f73434c91be034a9fdc/';

  const state = {
    pdfDoc: null,
    fileMeta: null,
    docType: '',
    pages: [],
    fullText: '',
    currentPage: 1,
    scale: 1.2,
    voices: [],
    failedVoices: new Set(),
    speaking: false,
    speechPaused: false,
    speechMonitor: null,
    speechStartWatchdog: null,
    speechSessionId: 0,
    utterances: [],
    activeUtteranceIndex: 0,
    summary: '',
    answer: '',
    bookmarks: {},
    activeSearch: '',
    renderTask: null,
    renderId: 0,
    ocrRunning: false,
    audiobookParts: [],
    audiobookBlobs: new Map(),
    ttsConfigRequested: false,
    ttsVoicesLoaded: new Set(),
    audiobookRunning: false
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const els = {
    globalDropOverlay: $('#globalDropOverlay'),
    dropZone: $('#dropZone'),
    fileInput: $('#fileInput'),
    selectFileBtn: $('#selectFileBtn'),
    skinSelect: $('#skinSelect'),
    docName: $('#docName'),
    progressBar: $('#progressBar'),
    statusText: $('#statusText'),
    pageCount: $('#pageCount'),
    wordCount: $('#wordCount'),
    readTime: $('#readTime'),
    bookmarkCount: $('#bookmarkCount'),
    historyList: $('#historyList'),
    clearHistoryBtn: $('#clearHistoryBtn'),
    voiceSelect: $('#voiceSelect'),
    refreshVoicesBtn: $('#refreshVoicesBtn'),
    ocrLang: $('#ocrLang'),
    ocrPageBtn: $('#ocrPageBtn'),
    ocrAllBtn: $('#ocrAllBtn'),
    rateRange: $('#rateRange'),
    pitchRange: $('#pitchRange'),
    volumeRange: $('#volumeRange'),
    rateValue: $('#rateValue'),
    pitchValue: $('#pitchValue'),
    volumeValue: $('#volumeValue'),
    readAllBtn: $('#readAllBtn'),
    readPageBtn: $('#readPageBtn'),
    readSelectionBtn: $('#readSelectionBtn'),
    pauseBtn: $('#pauseBtn'),
    resumeBtn: $('#resumeBtn'),
    stopBtn: $('#stopBtn'),
    firstPageBtn: $('#firstPageBtn'),
    prev10PageBtn: $('#prev10PageBtn'),
    prevPageBtn: $('#prevPageBtn'),
    nextPageBtn: $('#nextPageBtn'),
    next10PageBtn: $('#next10PageBtn'),
    lastPageBtn: $('#lastPageBtn'),
    pageRange: $('#pageRange'),
    pageInput: $('#pageInput'),
    pageTotal: $('#pageTotal'),
    bookmarkBtn: $('#bookmarkBtn'),
    zoomOutBtn: $('#zoomOutBtn'),
    zoomInBtn: $('#zoomInBtn'),
    zoomValue: $('#zoomValue'),
    canvas: $('#pdfCanvas'),
    emptyCanvas: $('#emptyCanvas'),
    searchInput: $('#searchInput'),
    searchBtn: $('#searchBtn'),
    clearSearchBtn: $('#clearSearchBtn'),
    searchInfo: $('#searchInfo'),
    pageText: $('#pageText'),
    generateSummaryBtn: $('#generateSummaryBtn'),
    readSummaryBtn: $('#readSummaryBtn'),
    exportTxtBtn: $('#exportTxtBtn'),
    exportMdBtn: $('#exportMdBtn'),
    summaryOutput: $('#summaryOutput'),
    questionInput: $('#questionInput'),
    askBtn: $('#askBtn'),
    aiAskBtn: $('#aiAskBtn'),
    aiEndpoint: $('#aiEndpoint'),
    aiModel: $('#aiModel'),
    readAnswerBtn: $('#readAnswerBtn'),
    answerOutput: $('#answerOutput'),
    audioSourceSelect: $('#audioSourceSelect'),
    audioVoiceSelect: $('#audioVoiceSelect'),
    audioVariantSelect: $('#audioVariantSelect'),
    audioPartSize: $('#audioPartSize'),
    prepareAudiobookBtn: $('#prepareAudiobookBtn'),
    downloadAllAudioBtn: $('#downloadAllAudioBtn'),
    previewAudioBtn: $('#previewAudioBtn'),
    downloadScriptBtn: $('#downloadScriptBtn'),
    audioProgressBar: $('#audioProgressBar'),
    audioStatus: $('#audioStatus'),
    audioPartsList: $('#audioPartsList'),
    marksList: $('#marksList'),
    clearMarksBtn: $('#clearMarksBtn'),
    privacyBtn: $('#privacyBtn'),
    privacyDialog: $('#privacyDialog'),
    resetBtn: $('#resetBtn'),
    installBtn: $('#installBtn'),
    floatingPlayer: $('#floatingPlayer'),
    floatingPlayerTitle: $('#floatingPlayerTitle'),
    floatingPlayerProgress: $('#floatingPlayerProgress'),
    floatingPauseBtn: $('#floatingPauseBtn'),
    floatingResumeBtn: $('#floatingResumeBtn'),
    floatingStopBtn: $('#floatingStopBtn'),
    rightsConsentCheckbox: $('#rightsConsentCheckbox'),
    legalGateDialog: $('#legalGateDialog'),
    firstUseConsentCheckbox: $('#firstUseConsentCheckbox'),
    acceptLegalBtn: $('#acceptLegalBtn')
  };

  const stopWords = new Set(`a al algo algunos ante antes aquel aquella aquellas aquellos aqui aquí asi así aunque bajo bien cada casi como cómo con contra cual cuáles cuando cuándo de del desde donde dónde dos el él ella ellas ellos en entre era eran eres es esa esas ese eso esos esta está estaba estaban estado estar estas este esto estos fue fuera fueron gran ha haber había han hasta hay la las le les lo los más me mi mis muy no nos o para pero poco por porque qué que se según ser si sí sin sobre son su sus te tiene tienen todo todos tras tu tus un una unas uno unos y ya yo the and for with from into this that are was were have has had not you your they them their what when where who why how can will would should could`.split(/\s+/));

  function setStatus(message, progress = null) {
    els.statusText.textContent = message;
    if (typeof progress === 'number') {
      els.progressBar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    }
  }

  function setAudioStatus(message, progress = null) {
    if (els.audioStatus) els.audioStatus.textContent = message;
    if (els.audioProgressBar && typeof progress === 'number') {
      els.audioProgressBar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizeText(text) {
    return (text || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\r\n/g, '\n')
      .replace(/\n{4,}/g, '\n\n')
      .trim();
  }

  function wordsOf(text) {
    return (text || '').toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .match(/[a-záéíóúüñ0-9]{3,}/gi) || [];
  }

  function wordCount(text) {
    return wordsOf(text).length;
  }

  function formatDate(ts) {
    return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      setStatus('No se pudo guardar en localStorage. El documento sigue funcionando en esta sesión.');
    }
  }

  function getExtension(fileName) {
    return (fileName.split('.').pop() || '').toLowerCase();
  }

  function fileKey(file) {
    return `${file.name}|${file.size}|${file.lastModified}`;
  }

  function baseName(name) {
    return (name || 'documento').replace(/\.[^.]+$/i, '');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function docLabel(type) {
    const labels = {
      pdf: 'PDF', docx: 'Word DOCX', txt: 'TXT', md: 'Markdown', markdown: 'Markdown',
      epub: 'EPUB', mobi: 'MOBI experimental', html: 'HTML', htm: 'HTML', rtf: 'RTF',
      csv: 'CSV', json: 'JSON', xml: 'XML', log: 'LOG'
    };
    return labels[type] || type.toUpperCase();
  }

  function applySkin(skin) {
    const selected = SKINS[skin] ? skin : 'gold';
    document.documentElement.dataset.skin = selected;
    if (els.skinSelect) els.skinSelect.value = selected;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', SKINS[selected].theme);
  }

  function persistSkin(skin) {
    const selected = SKINS[skin] ? skin : 'gold';
    const settings = loadJson(STORAGE.settings, {});
    settings.skin = selected;
    saveJson(STORAGE.settings, settings);
    applySkin(selected);
    setStatus(`Skin activa: ${SKINS[selected].label}.`);
  }

  function applySettings() {
    const settings = loadJson(STORAGE.settings, {});
    if (settings.rate) els.rateRange.value = settings.rate;
    if (settings.pitch) els.pitchRange.value = settings.pitch;
    if (settings.volume) els.volumeRange.value = settings.volume;
    applySkin(settings.skin || 'gold');
    const aiSettings = loadJson(STORAGE.ai, {});
    if (els.aiEndpoint && aiSettings.endpoint) els.aiEndpoint.value = aiSettings.endpoint;
    if (els.aiModel && aiSettings.model) els.aiModel.value = aiSettings.model;
    updateRangeLabels();
  }

  function saveSettings() {
    saveJson(STORAGE.settings, {
      voiceName: els.voiceSelect.value,
      rate: els.rateRange.value,
      pitch: els.pitchRange.value,
      volume: els.volumeRange.value,
      skin: els.skinSelect?.value || document.documentElement.dataset.skin || 'gold'
    });
  }

  function saveAiSettings() {
    saveJson(STORAGE.ai, {
      endpoint: els.aiEndpoint?.value.trim() || '',
      model: els.aiModel?.value.trim() || ''
    });
  }

  function updateRangeLabels() {
    els.rateValue.textContent = Number(els.rateRange.value).toFixed(1);
    els.pitchValue.textContent = Number(els.pitchRange.value).toFixed(1);
    els.volumeValue.textContent = Number(els.volumeRange.value).toFixed(1);
  }

  function setDocumentEnabled(enabled) {
    const commonControls = [
      els.readAllBtn, els.readPageBtn, els.readSelectionBtn, els.firstPageBtn, els.prev10PageBtn, els.prevPageBtn,
      els.nextPageBtn, els.next10PageBtn, els.lastPageBtn, els.pageInput, els.pageRange, els.bookmarkBtn, els.searchInput, els.searchBtn, els.clearSearchBtn,
      els.generateSummaryBtn, els.exportTxtBtn, els.exportMdBtn, els.questionInput, els.askBtn, els.aiAskBtn,
      els.audioSourceSelect, els.audioVoiceSelect, els.audioVariantSelect, els.audioPartSize,
      els.prepareAudiobookBtn, els.previewAudioBtn, els.downloadScriptBtn
    ];
    commonControls.forEach((el) => { if (el) el.disabled = !enabled; });

    const isPdf = enabled && state.docType === 'pdf' && !!state.pdfDoc;
    [els.zoomOutBtn, els.zoomInBtn, els.ocrPageBtn, els.ocrAllBtn].forEach((el) => {
      if (el) el.disabled = !isPdf || state.ocrRunning;
    });
    updatePageControls();
    updateSpeechButtons();
    updateAudiobookButtons();
  }

  function browserSpeechActive() {
    if (!('speechSynthesis' in window)) return false;
    return Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused);
  }

  function updateFloatingPlayer() {
    if (!els.floatingPlayer) return;
    const active = state.speaking || browserSpeechActive();
    els.floatingPlayer.classList.toggle('hidden', !active);
    const total = state.utterances.length || 0;
    const current = total ? Math.min(state.activeUtteranceIndex + 1, total) : 0;
    els.floatingPlayerTitle.textContent = state.speechPaused ? 'Lectura pausada' : 'Leyendo en voz alta';
    els.floatingPlayerProgress.textContent = total ? `Fragmento ${current} de ${total}` : 'Preparado';
  }

  function updateSpeechButtons() {
    const canSpeak = state.fullText.length > 0 || state.summary.length > 0 || state.answer.length > 0;
    const active = state.speaking || browserSpeechActive();
    const paused = Boolean(state.speechPaused || (window.speechSynthesis && window.speechSynthesis.paused));
    els.pauseBtn.disabled = !active || paused;
    els.stopBtn.disabled = !active;
    els.resumeBtn.disabled = !active || !paused;
    els.readSummaryBtn.disabled = !state.summary;
    els.readAnswerBtn.disabled = !state.answer;
    if (els.floatingPauseBtn) els.floatingPauseBtn.disabled = !active || paused;
    if (els.floatingStopBtn) els.floatingStopBtn.disabled = !active;
    if (els.floatingResumeBtn) els.floatingResumeBtn.disabled = !active || !paused;
    updateFloatingPlayer();
  }

  function startSpeechMonitor() {
    stopSpeechMonitor(false);
    state.speechMonitor = window.setInterval(() => {
      if (!('speechSynthesis' in window)) return;
      // Chrome/Edge pueden quedarse mudos en textos largos si la cola no se toca durante mucho tiempo.
      // Esta llamada inocua mantiene viva la síntesis sin cambiar la lectura.
      if (state.speaking && !state.speechPaused && window.speechSynthesis.speaking) {
        try { window.speechSynthesis.resume(); } catch (_) {}
      }
      updateSpeechButtons();
      if (!state.speaking && !browserSpeechActive()) stopSpeechMonitor(false);
    }, 350);
  }

  function stopSpeechMonitor(update = true) {
    if (state.speechMonitor) {
      window.clearInterval(state.speechMonitor);
      state.speechMonitor = null;
    }
    if (update) updateSpeechButtons();
  }

  function clearSpeechStartWatchdog() {
    if (state.speechStartWatchdog) {
      window.clearTimeout(state.speechStartWatchdog);
      state.speechStartWatchdog = null;
    }
  }

  function armSpeechStartWatchdog(sessionId, voice, text, allowFallback) {
    clearSpeechStartWatchdog();
    state.speechStartWatchdog = window.setTimeout(() => {
      if (sessionId !== state.speechSessionId || !state.speaking || state.activeUtteranceIndex !== 0) return;
      if (window.speechSynthesis?.speaking) return;
      const failedName = voice?.name || '';
      if (failedName) state.failedVoices.add(failedName);
      const fallback = allowFallback ? bestFallbackVoice(failedName) : null;
      if (fallback) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
        state.speaking = false;
        state.speechPaused = false;
        stopSpeechMonitor(false);
        els.voiceSelect.value = fallback.name;
        saveSettings();
        populateVoices();
        setStatus(`La voz ${failedName || 'seleccionada'} no arrancó. Cambio automático a ${fallback.name}.`);
        window.setTimeout(() => speak(text, { allowFallback: false }), 120);
      } else {
        setStatus('La voz del navegador no ha arrancado. Pulsa Actualizar voces o prueba Edge/Chrome con una voz española instalada.');
        updateSpeechButtons();
      }
    }, 2600);
  }

  function isSpanishVoice(voice) {
    return String(voice?.lang || '').toLowerCase().startsWith('es');
  }

  function voiceScore(voice, preferredName = '') {
    const name = String(voice?.name || '').toLowerCase();
    const lang = String(voice?.lang || '').toLowerCase();
    let score = 0;
    if (voice?.name === preferredName) score += 300;
    if (isSpanishVoice(voice)) score += 160;
    if (lang === 'es-es') score += 55;
    if (lang.startsWith('es-')) score += 35;
    if (voice?.localService) score += 30;
    if (name.includes('natural')) score += 8;
    if (name.includes('online')) score -= 18;
    if (state.failedVoices.has(voice?.name)) score -= 1000;
    return score;
  }

  function sortVoices(preferredName = '') {
    return [...state.voices].sort((a, b) => {
      const scoreDiff = voiceScore(b, preferredName) - voiceScore(a, preferredName);
      if (scoreDiff !== 0) return scoreDiff;
      return a.name.localeCompare(b.name);
    });
  }

  function bestFallbackVoice(excludeName = '') {
    return sortVoices()
      .find((voice) => voice.name !== excludeName && !state.failedVoices.has(voice.name) && isSpanishVoice(voice))
      || sortVoices().find((voice) => voice.name !== excludeName && !state.failedVoices.has(voice.name))
      || null;
  }

  function describeVoice(voice) {
    const parts = [voice.name, voice.lang];
    if (voice.localService) parts.push('local');
    if (state.failedVoices.has(voice.name)) parts.push('falló');
    return parts.join(' · ');
  }

  function populateVoices() {
    if (!('speechSynthesis' in window)) {
      els.voiceSelect.innerHTML = '<option>Voz no soportada en este navegador</option>';
      return;
    }
    const saved = loadJson(STORAGE.settings, {}).voiceName || '';
    const current = els.voiceSelect.value || saved;
    state.voices = window.speechSynthesis.getVoices();
    els.voiceSelect.innerHTML = '';
    if (!state.voices.length) {
      els.voiceSelect.innerHTML = '<option value="">Voces cargando… Pulsa Actualizar si no aparecen.</option>';
      return;
    }
    for (const voice of sortVoices(current)) {
      const option = document.createElement('option');
      option.value = voice.name;
      option.textContent = describeVoice(voice);
      if (state.failedVoices.has(voice.name)) option.disabled = true;
      els.voiceSelect.appendChild(option);
    }
    const preferred = state.voices.find((v) => v.name === current && !state.failedVoices.has(v.name))
      || bestFallbackVoice('')
      || state.voices[0];
    if (preferred) els.voiceSelect.value = preferred.name;
    saveSettings();
  }

  function selectedVoice() {
    const selected = state.voices.find((voice) => voice.name === els.voiceSelect.value && !state.failedVoices.has(voice.name));
    return selected || bestFallbackVoice('') || null;
  }

  function chunkText(text, max = 780) {
    const clean = normalizeText(text);
    if (!clean) return [];
    const sentences = clean.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g) || [clean];
    const chunks = [];
    let current = '';
    for (const sentence of sentences) {
      if ((current + ' ' + sentence).length > max && current) {
        chunks.push(current.trim());
        current = sentence.trim();
      } else {
        current = `${current} ${sentence}`.trim();
      }
    }
    if (current) chunks.push(current.trim());
    return chunks;
  }

  function speak(text, options = {}) {
    if (!('speechSynthesis' in window)) {
      setStatus('Este navegador no soporta lectura por voz. Prueba Edge, Chrome o Safari.');
      return;
    }
    const chunks = chunkText(text);
    if (!chunks.length) {
      setStatus('No hay texto para leer.');
      return;
    }

    const allowFallback = options.allowFallback !== false;
    stopSpeech(false);
    populateVoices();
    const voice = selectedVoice();
    const sessionId = ++state.speechSessionId;
    state.speaking = true;
    state.speechPaused = false;
    state.activeUtteranceIndex = 0;
    state.utterances = chunks.map((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'es-ES';
      utterance.rate = Number(els.rateRange.value);
      utterance.pitch = Number(els.pitchRange.value);
      utterance.volume = Number(els.volumeRange.value);
      utterance.onstart = () => {
        if (sessionId !== state.speechSessionId) return;
        clearSpeechStartWatchdog();
        state.speaking = true;
        state.speechPaused = false;
        state.activeUtteranceIndex = index;
        setStatus(`Leyendo con ${voice ? voice.name : 'voz del navegador'} · fragmento ${index + 1} de ${state.utterances.length}.`);
        updateSpeechButtons();
      };
      utterance.onend = () => {
        if (sessionId !== state.speechSessionId || !state.speaking) return;
        state.activeUtteranceIndex = index + 1;
        if (state.activeUtteranceIndex < state.utterances.length) {
          try {
            window.speechSynthesis.speak(state.utterances[state.activeUtteranceIndex]);
          } catch (_) {
            state.speaking = false;
            setStatus('El navegador ha bloqueado la continuación de la voz. Pulsa Reanudar o vuelve a Leer.');
          }
          setStatus(`Leyendo fragmento ${state.activeUtteranceIndex + 1} de ${state.utterances.length}.`);
        } else {
          state.speaking = false;
          state.speechPaused = false;
          stopSpeechMonitor(false);
          setStatus('Lectura completada.');
          updateSpeechButtons();
        }
      };
      utterance.onerror = (event) => {
        if (sessionId !== state.speechSessionId) return;
        clearSpeechStartWatchdog();
        const failedName = voice?.name || '';
        if (failedName) state.failedVoices.add(failedName);
        const fallback = bestFallbackVoice(failedName);
        if (allowFallback && fallback) {
          state.speaking = false;
          state.speechPaused = false;
          stopSpeechMonitor(false);
          els.voiceSelect.value = fallback.name;
          saveSettings();
          populateVoices();
          setStatus(`La voz ${failedName || 'seleccionada'} no respondió. Cambio automático a ${fallback.name}.`);
          window.setTimeout(() => speak(text, { allowFallback: false }), 180);
          return;
        }
        state.speaking = false;
        state.speechPaused = false;
        stopSpeechMonitor(false);
        const reason = event?.error ? ` (${event.error})` : '';
        setStatus(`La lectura por voz se ha detenido por un error del navegador${reason}. Pulsa Actualizar voces o elige otra voz española/local.`);
        populateVoices();
        updateSpeechButtons();
      };
      return utterance;
    });

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(state.utterances[0]);
      armSpeechStartWatchdog(sessionId, voice, text, allowFallback);
      setStatus(`Leyendo fragmento 1 de ${state.utterances.length}. Controles rápidos activos abajo.`);
      startSpeechMonitor();
      updateSpeechButtons();
    } catch (error) {
      if (voice?.name) state.failedVoices.add(voice.name);
      const fallback = allowFallback ? bestFallbackVoice(voice?.name || '') : null;
      if (fallback) {
        els.voiceSelect.value = fallback.name;
        saveSettings();
        populateVoices();
        setStatus(`La voz ${voice.name} no pudo iniciarse. Cambio automático a ${fallback.name}.`);
        window.setTimeout(() => speak(text, { allowFallback: false }), 180);
        return;
      }
      state.speaking = false;
      state.speechPaused = false;
      setStatus(error.message || 'No se pudo iniciar la lectura por voz. Pulsa Actualizar voces o prueba Edge/Chrome con voces españolas instaladas.');
      populateVoices();
      updateSpeechButtons();
    }
  }

  function pauseSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (!state.speaking && !browserSpeechActive()) return;
    try {
      window.speechSynthesis.pause();
      state.speechPaused = true;
      setStatus('Lectura pausada.');
    } catch (_) {
      setStatus('El navegador no permitió pausar la lectura. Prueba Detener.');
    }
    updateSpeechButtons();
  }

  function resumeSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (!state.speaking && state.utterances.length && state.activeUtteranceIndex < state.utterances.length) {
      state.speaking = true;
      try { window.speechSynthesis.speak(state.utterances[state.activeUtteranceIndex]); } catch (_) {}
    }
    try {
      window.speechSynthesis.resume();
      state.speechPaused = false;
      setStatus('Lectura reanudada.');
      startSpeechMonitor();
    } catch (_) {
      setStatus('El navegador no permitió reanudar la lectura.');
    }
    updateSpeechButtons();
  }

  function stopSpeech(updateStatus = true) {
    state.speechSessionId += 1;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.pause(); } catch (_) {}
      try { window.speechSynthesis.cancel(); } catch (_) {}
      // Segundo cancel para navegadores que dejan un utterance pendiente unos milisegundos.
      window.setTimeout(() => {
        try { window.speechSynthesis.cancel(); } catch (_) {}
        updateSpeechButtons();
      }, 80);
    }
    state.speaking = false;
    state.speechPaused = false;
    state.utterances = [];
    state.activeUtteranceIndex = 0;
    stopSpeechMonitor(false);
    if (updateStatus) setStatus('Lectura detenida.');
    updateSpeechButtons();
  }

  function clearCanvas(message = 'Carga un documento para empezar.') {
    if (!els.canvas || !els.emptyCanvas) return;
    const ctx = els.canvas.getContext('2d');
    ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);
    els.canvas.width = 0;
    els.canvas.height = 0;
    els.emptyCanvas.textContent = message;
    els.emptyCanvas.classList.remove('hidden');
  }

  function textFromHtml(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script, style, noscript, svg, canvas').forEach((node) => node.remove());
    return normalizeText(doc.body?.innerText || doc.documentElement?.textContent || '');
  }

  function decodeTextBuffer(buffer) {
    const utf8 = new TextDecoder('utf-8', { fatal: false }).decode(buffer);
    const replacementCount = (utf8.match(/�/g) || []).length;
    if (replacementCount > Math.max(12, utf8.length * 0.015)) {
      try { return new TextDecoder('windows-1252', { fatal: false }).decode(buffer); } catch (_) { return utf8; }
    }
    return utf8;
  }

  function cleanRtf(text) {
    return normalizeText(String(text || '')
      .replace(/\\'[0-9a-f]{2}/gi, ' ')
      .replace(/\\[a-z]+-?\d* ?/gi, ' ')
      .replace(/[{}]/g, ' '));
  }

  function mobiBestEffortText(buffer) {
    const bytes = new Uint8Array(buffer);
    let binaryText = '';
    const blockSize = 0x8000;
    for (let i = 0; i < bytes.length; i += blockSize) {
      const chunk = bytes.subarray(i, Math.min(i + blockSize, bytes.length));
      binaryText += String.fromCharCode(...chunk);
    }
    const raw = binaryText
      .replace(/\0/g, ' ')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    const readableRuns = raw.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9¿?¡!.,;:()\-—“”"'\s]{40,}/g) || [];
    const candidate = normalizeText(readableRuns.join('\n\n'));
    return candidate.length > 400 ? candidate : '';
  }

  function makeLogicalPages(text, wordsPerPage = 650) {
    const clean = normalizeText(text);
    if (!clean) return [];
    const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const pages = [];
    let current = [];
    let count = 0;

    const flush = () => {
      if (!current.length) return;
      pages.push({ pageNumber: pages.length + 1, text: current.join('\n\n') });
      current = [];
      count = 0;
    };

    for (const paragraph of paragraphs.length ? paragraphs : [clean]) {
      const paragraphWords = wordCount(paragraph);
      if (paragraphWords > wordsPerPage * 1.25) {
        flush();
        const sentences = paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [paragraph];
        for (const sentence of sentences) {
          current.push(sentence.trim());
          count += wordCount(sentence);
          if (count >= wordsPerPage) flush();
        }
      } else {
        if (count + paragraphWords > wordsPerPage && current.length) flush();
        current.push(paragraph);
        count += paragraphWords;
      }
    }
    flush();
    return pages;
  }

  async function handleFile(file) {
    const ext = getExtension(file?.name || '');
    if (!file || !SUPPORTED_EXTENSIONS.includes(ext)) {
      setStatus('Formato no soportado. Usa PDF, DOCX, TXT, MD, EPUB, HTML, RTF, CSV, JSON, XML o MOBI experimental.');
      return;
    }

    stopSpeech();
    resetDocument(false);
    state.fileMeta = { name: file.name, size: file.size, lastModified: file.lastModified, key: fileKey(file), openedAt: Date.now() };
    state.docType = ext;
    els.docName.textContent = file.name;
    setStatus(`Leyendo ${docLabel(ext)}…`, 8);

    try {
      if (ext === 'pdf') await loadPdf(file);
      else if (ext === 'docx') await loadDocx(file);
      else if (ext === 'epub') await loadEpub(file);
      else if (ext === 'mobi') await loadMobi(file);
      else if (ext === 'html' || ext === 'htm') await loadHtml(file);
      else if (ext === 'rtf') await loadRtf(file);
      else if (TEXT_EXTENSIONS.has(ext)) await loadPlainText(file, ext);
      else throw new Error('Formato no reconocido.');

      if (!state.pages.length) throw new Error('No se ha podido extraer texto útil del documento.');

      state.currentPage = 1;
      els.pageInput.value = '1';
      els.pageInput.max = String(state.pages.length);
      updatePageControls();
      rebuildFullText();
      if (state.docType === 'pdf') await renderPage(1);
      else renderDocumentPreview();
      loadBookmarksForDocument();
      addToHistory(state.fileMeta);
      renderHistory();
      updateDocumentStats();
      setDocumentEnabled(true);

      if (state.fullText.length < 80 && state.docType === 'pdf') {
        setStatus('PDF cargado, pero casi no contiene texto extraíble. Prueba OCR página u OCR todo.', 100);
      } else if (state.docType === 'mobi') {
        setStatus('MOBI cargado en modo experimental. Si el texto sale mal, conviértelo a EPUB con Calibre.', 100);
      } else {
        setStatus(`${docLabel(state.docType)} listo. Puedes leerlo, resumirlo, buscar o preguntarle cosas.`, 100);
      }
    } catch (error) {
      setStatus(`Error: ${error.message || 'No se pudo procesar el documento.'}`, 0);
      resetDocument(false);
    }
  }

  async function loadPdf(file) {
    if (!window.pdfjsLib) throw new Error('PDF.js no se ha cargado. Revisa la conexión al CDN.');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    const buffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: buffer });
    state.pdfDoc = await loadingTask.promise;
    setStatus('Extrayendo texto página por página…', 15);
    await extractAllPdfPages();
  }

  async function extractAllPdfPages() {
    const total = state.pdfDoc.numPages;
    state.pages = [];
    for (let pageNum = 1; pageNum <= total; pageNum += 1) {
      const page = await state.pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(' ');
      state.pages.push({ pageNumber: pageNum, text: normalizeText(text) });
      setStatus(`Extrayendo página ${pageNum} de ${total}…`, 15 + Math.round((pageNum / total) * 55));
    }
  }

  async function loadPlainText(file, ext) {
    const text = decodeTextBuffer(await file.arrayBuffer());
    state.pages = makeLogicalPages(ext === 'json' ? prettyJsonText(text) : text);
    clearCanvas(`${docLabel(ext)} sin vista visual: se ha dividido en páginas lógicas.`);
  }

  function prettyJsonText(text) {
    try { return JSON.stringify(JSON.parse(text), null, 2); } catch (_) { return text; }
  }

  async function loadHtml(file) {
    const html = decodeTextBuffer(await file.arrayBuffer());
    state.pages = makeLogicalPages(textFromHtml(html));
    clearCanvas('HTML extraído como texto limpio y dividido en páginas lógicas.');
  }

  async function loadRtf(file) {
    const text = decodeTextBuffer(await file.arrayBuffer());
    state.pages = makeLogicalPages(cleanRtf(text));
    clearCanvas('RTF convertido de forma básica a texto legible.');
  }

  async function loadDocx(file) {
    if (!window.mammoth?.extractRawText) throw new Error('Mammoth.js no se ha cargado. Revisa la conexión al CDN.');
    const buffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer: buffer });
    const text = normalizeText(result?.value || '');
    state.pages = makeLogicalPages(text);
    clearCanvas('DOCX convertido a texto. La vista visual exacta de Word no está disponible en navegador estático.');
  }

  async function loadEpub(file) {
    if (!window.JSZip) throw new Error('JSZip no se ha cargado. Revisa la conexión al CDN.');
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const parser = new DOMParser();
    const containerXml = await zip.file('META-INF/container.xml')?.async('text');
    if (!containerXml) throw new Error('EPUB inválido: no se encuentra META-INF/container.xml.');
    const container = parser.parseFromString(containerXml, 'application/xml');
    const rootFile = container.querySelector('rootfile')?.getAttribute('full-path');
    if (!rootFile) throw new Error('EPUB inválido: no se encuentra el paquete OPF.');
    const opfXml = await zip.file(rootFile)?.async('text');
    if (!opfXml) throw new Error('EPUB inválido: no se puede leer el OPF.');
    const opf = parser.parseFromString(opfXml, 'application/xml');
    const basePath = rootFile.includes('/') ? rootFile.slice(0, rootFile.lastIndexOf('/') + 1) : '';
    const manifest = new Map();
    opf.querySelectorAll('manifest item').forEach((item) => {
      manifest.set(item.getAttribute('id'), {
        href: resolveZipPath(basePath, item.getAttribute('href') || ''),
        type: item.getAttribute('media-type') || ''
      });
    });
    const spineIds = Array.from(opf.querySelectorAll('spine itemref')).map((item) => item.getAttribute('idref')).filter(Boolean);
    const chapters = [];
    for (let i = 0; i < spineIds.length; i += 1) {
      const entry = manifest.get(spineIds[i]);
      if (!entry || !/(xhtml|html|xml)/i.test(entry.type)) continue;
      const fileEntry = zip.file(entry.href);
      if (!fileEntry) continue;
      const html = await fileEntry.async('text');
      const text = textFromHtml(html);
      if (text) chapters.push(`Capítulo ${chapters.length + 1}\n${text}`);
      setStatus(`Leyendo EPUB ${i + 1}/${spineIds.length}…`, 20 + Math.round(((i + 1) / Math.max(spineIds.length, 1)) * 60));
    }
    state.pages = makeLogicalPages(chapters.join('\n\n'));
    clearCanvas('EPUB convertido a texto de lectura. La paginación es lógica, no la del lector original.');
  }

  function resolveZipPath(basePath, href) {
    const parts = `${basePath}${href}`.split('/');
    const stack = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') stack.pop();
      else stack.push(part);
    }
    return stack.join('/');
  }

  async function loadMobi(file) {
    const buffer = await file.arrayBuffer();
    const text = mobiBestEffortText(buffer);
    if (!text) {
      throw new Error('MOBI no legible en modo web estático. Convierte el archivo a EPUB/DOCX/TXT con Calibre y vuelve a cargarlo.');
    }
    state.pages = makeLogicalPages(`Lectura experimental de MOBI. Puede contener ruido o saltos incorrectos.\n\n${text}`);
    clearCanvas('MOBI experimental: se ha intentado recuperar texto legible del archivo.');
  }

  function rebuildFullText() {
    const label = state.fileMeta?.name || 'documento';
    state.fullText = normalizeText(state.pages.map((p) => `Página ${p.pageNumber}\n${p.text || ''}`).join('\n\n'));
    if (state.fullText && !state.fullText.startsWith('Documento:')) {
      state.fullText = normalizeText(`Documento: ${label}\nTipo: ${docLabel(state.docType)}\n\n${state.fullText}`);
    }
    renderPageText();
    updateDocumentStats();
  }

  function ensureTesseract() {
    if (window.Tesseract?.recognize) return true;
    setStatus('OCR no disponible. Revisa la conexión a Tesseract.js desde CDN.');
    return false;
  }

  async function renderPageForOcr(pageNumber) {
    const page = await state.pdfDoc.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2.25 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvasContext: context, viewport }).promise;
    return canvas;
  }

  function setOcrBusy(isBusy) {
    state.ocrRunning = isBusy;
    const isPdf = state.docType === 'pdf' && !!state.pdfDoc;
    [els.ocrPageBtn, els.ocrAllBtn].forEach((button) => {
      if (button) button.disabled = isBusy || !isPdf;
    });
  }

  async function ocrSinglePage(pageNumber) {
    if (!state.pdfDoc || !ensureTesseract()) return '';
    const canvas = await renderPageForOcr(pageNumber);
    const lang = els.ocrLang?.value || 'spa+eng';
    const result = await window.Tesseract.recognize(canvas, lang, {
      logger: (msg) => {
        if (msg.status === 'recognizing text' && typeof msg.progress === 'number') {
          const pct = Math.round(msg.progress * 100);
          setStatus(`OCR página ${pageNumber}: ${pct}%`, 70 + Math.round(msg.progress * 25));
        }
      }
    });
    return normalizeText(result?.data?.text || '');
  }

  function mergeOcrText(pageNumber, ocrText) {
    const page = state.pages[pageNumber - 1];
    if (!page || !ocrText) return;
    const original = page.text || '';
    page.text = original.length < 60
      ? ocrText
      : normalizeText(`${original}\n\n[Texto OCR]\n${ocrText}`);
  }

  async function runOcrCurrentPage() {
    if (!state.pdfDoc || state.docType !== 'pdf' || state.ocrRunning) return;
    setOcrBusy(true);
    try {
      setStatus(`Preparando OCR de la página ${state.currentPage}…`, 60);
      const text = await ocrSinglePage(state.currentPage);
      if (!text) {
        setStatus('OCR terminado, pero no se detectó texto claro.', 100);
        return;
      }
      mergeOcrText(state.currentPage, text);
      rebuildFullText();
      addToHistory(state.fileMeta);
      renderHistory();
      setStatus(`OCR añadido a la página ${state.currentPage}.`, 100);
    } catch (error) {
      setStatus(`Error OCR: ${error.message || 'No se pudo reconocer texto.'}`, 100);
    } finally {
      setOcrBusy(false);
    }
  }

  async function runOcrAllPages() {
    if (!state.pdfDoc || state.docType !== 'pdf' || state.ocrRunning) return;
    const total = state.pdfDoc.numPages;
    const ok = total <= 15 || confirm(`El OCR de ${total} páginas puede tardar bastante y consumir memoria. ¿Continuar?`);
    if (!ok) return;
    setOcrBusy(true);
    try {
      let detected = 0;
      for (let pageNum = 1; pageNum <= total; pageNum += 1) {
        setStatus(`Preparando OCR ${pageNum}/${total}…`, Math.round((pageNum / total) * 65));
        const text = await ocrSinglePage(pageNum);
        if (text) {
          detected += 1;
          mergeOcrText(pageNum, text);
        }
      }
      rebuildFullText();
      addToHistory(state.fileMeta);
      renderHistory();
      setStatus(detected ? `OCR completo. Texto detectado en ${detected} página(s).` : 'OCR completo, pero no se detectó texto claro.', 100);
    } catch (error) {
      setStatus(`Error OCR: ${error.message || 'No se pudo completar el OCR.'}`, 100);
    } finally {
      setOcrBusy(false);
    }
  }

  async function renderPage(pageNumber) {
    if (!state.pdfDoc || state.docType !== 'pdf') {
      renderDocumentPreview();
      return;
    }
    const renderId = ++state.renderId;
    if (state.renderTask) {
      try { state.renderTask.cancel(); } catch (_) {}
      state.renderTask = null;
    }
    const page = await state.pdfDoc.getPage(pageNumber);
    if (renderId !== state.renderId) return;
    const viewport = page.getViewport({ scale: state.scale });
    const canvas = els.canvas;
    const context = canvas.getContext('2d');
    const outputScale = window.devicePixelRatio || 1;
    canvas.width = Math.floor(viewport.width * outputScale);
    canvas.height = Math.floor(viewport.height * outputScale);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
    els.emptyCanvas.classList.add('hidden');
    state.renderTask = page.render({ canvasContext: context, viewport, transform });
    try {
      await state.renderTask.promise;
    } catch (error) {
      if (error?.name !== 'RenderingCancelledException') throw error;
    } finally {
      if (renderId === state.renderId) state.renderTask = null;
    }
    els.zoomValue.textContent = `${Math.round((state.scale / 1.2) * 100)}%`;
  }

  function renderDocumentPreview() {
    if (!state.fileMeta) {
      clearCanvas('El documento aparecerá aquí si tiene vista visual compatible.');
      return;
    }
    clearCanvas(`${docLabel(state.docType)} cargado. Vista textual activa con ${state.pages.length} página(s) lógica(s).`);
    els.zoomValue.textContent = 'Texto';
  }

  function goToPage(pageNumber) {
    if (!state.pages.length) return;
    const next = Math.max(1, Math.min(state.pages.length, Number(pageNumber) || 1));
    state.currentPage = next;
    updatePageControls();
    if (state.docType === 'pdf') renderPage(next);
    else renderDocumentPreview();
    renderPageText();
    updateBookmarkButton();
    setStatus(`Página ${next} de ${state.pages.length}.`);
  }

  function renderPageText() {
    const page = state.pages[state.currentPage - 1];
    if (!page) {
      els.pageText.textContent = 'Carga un documento para ver aquí el texto extraído.';
      return;
    }
    const text = page.text || 'Esta página no contiene texto extraíble.';
    if (state.activeSearch) {
      const escaped = escapeHtml(text);
      const pattern = new RegExp(`(${escapeRegExp(state.activeSearch)})`, 'gi');
      els.pageText.innerHTML = escaped.replace(pattern, '<mark>$1</mark>');
    } else {
      els.pageText.textContent = text;
    }
  }

  function updateDocumentStats() {
    const pages = state.pages.length;
    const words = wordCount(state.fullText);
    const minutes = pages ? Math.max(1, Math.ceil(words / 180)) : 0;
    els.pageCount.textContent = String(pages);
    els.wordCount.textContent = Intl.NumberFormat('es-ES').format(words);
    els.readTime.textContent = pages ? `${minutes} min` : '0 min';
    els.bookmarkCount.textContent = String(currentBookmarkList().length);
    updatePageControls();
    updateBookmarkButton();
  }

  function updatePageControls() {
    const total = state.pages.length;
    const hasPages = total > 0;
    const atStart = state.currentPage <= 1;
    const atEnd = state.currentPage >= total;
    if (els.pageInput) {
      els.pageInput.value = String(hasPages ? state.currentPage : 1);
      els.pageInput.max = String(Math.max(1, total));
      els.pageInput.disabled = !hasPages;
    }
    if (els.pageRange) {
      els.pageRange.min = '1';
      els.pageRange.max = String(Math.max(1, total));
      els.pageRange.value = String(hasPages ? state.currentPage : 1);
      els.pageRange.disabled = !hasPages || total < 2;
    }
    els.pageTotal.textContent = `/ ${total}`;
    [els.firstPageBtn, els.prev10PageBtn, els.prevPageBtn].forEach((button) => {
      if (button) button.disabled = !hasPages || atStart;
    });
    [els.nextPageBtn, els.next10PageBtn, els.lastPageBtn].forEach((button) => {
      if (button) button.disabled = !hasPages || atEnd;
    });
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function runSearch() {
    const query = els.searchInput.value.trim();
    state.activeSearch = query;
    if (!query) {
      els.searchInfo.textContent = '';
      renderPageText();
      return;
    }
    const matches = [];
    const lower = query.toLowerCase();
    const pattern = new RegExp(escapeRegExp(lower), 'g');
    for (const page of state.pages) {
      const count = ((page.text || '').toLowerCase().match(pattern) || []).length;
      if (count > 0) matches.push({ page: page.pageNumber, count });
    }
    const total = matches.reduce((sum, item) => sum + item.count, 0);
    els.searchInfo.textContent = total
      ? `${total} coincidencia(s) en ${matches.length} página(s). Primera: página ${matches[0].page}.`
      : 'Sin coincidencias.';
    if (matches[0]) goToPage(matches[0].page);
    else renderPageText();
  }

  function clearSearch() {
    els.searchInput.value = '';
    state.activeSearch = '';
    els.searchInfo.textContent = '';
    renderPageText();
  }

  function splitSentences(text) {
    return normalizeText(text)
      .replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÜÑ0-9])/g, '$1|')
      .split('|')
      .map((s) => s.trim())
      .filter((s) => s.length > 45 && s.length < 420);
  }

  function scoreSentences(text, limit = 9) {
    const sentences = splitSentences(text);
    const freq = new Map();
    for (const word of wordsOf(text)) {
      const clean = word.toLowerCase();
      if (!stopWords.has(clean)) freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const scored = sentences.map((sentence, index) => {
      const sentenceWords = wordsOf(sentence).filter((w) => !stopWords.has(w.toLowerCase()));
      const score = sentenceWords.reduce((sum, word) => sum + (freq.get(word.toLowerCase()) || 0), 0) / Math.sqrt(sentenceWords.length || 1);
      return { sentence, index, score };
    });
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .sort((a, b) => a.index - b.index)
      .map((item) => item.sentence);
  }

  function generateSummary() {
    if (!state.fullText) return;
    const words = wordCount(state.fullText);
    const limit = words > 12000 ? 14 : words > 5000 ? 11 : 8;
    const bullets = scoreSentences(state.fullText, limit);
    const pageIdeas = state.pages
      .filter((p) => p.text.length > 120)
      .slice(0, 40)
      .map((p) => ({ page: p.pageNumber, sentence: scoreSentences(p.text, 1)[0] }))
      .filter((item) => item.sentence)
      .slice(0, 10);

    const output = [
      `Resumen del documento: ${state.fileMeta?.name || 'documento'}`,
      `Tipo: ${docLabel(state.docType)}`,
      '',
      'Ideas principales:',
      ...bullets.map((b) => `• ${b}`),
      '',
      'Páginas con posibles puntos importantes:',
      ...pageIdeas.map((item) => `• Página ${item.page}: ${item.sentence}`),
      '',
      words < 80 && state.docType === 'pdf' ? 'Aviso: el PDF contiene poco texto extraíble. Si es un escaneo, usa OCR página u OCR todo.' : '',
      state.docType === 'mobi' ? 'Aviso: MOBI funciona en modo experimental. Para mejor calidad, convierte a EPUB.' : ''
    ].filter(Boolean).join('\n');

    state.summary = output;
    els.summaryOutput.textContent = output;
    updateSpeechButtons();
    switchTab('summary');
    setStatus('Resumen generado localmente.');
  }

  function paragraphChunks() {
    const chunks = [];
    for (const page of state.pages) {
      const parts = (page.text || '')
        .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÜÑ0-9])/)
        .reduce((acc, sentence) => {
          const last = acc[acc.length - 1] || '';
          if ((last + ' ' + sentence).length < 850) acc[acc.length - 1] = `${last} ${sentence}`.trim();
          else acc.push(sentence.trim());
          return acc;
        }, [''])
        .filter((part) => part.length > 60);
      for (const part of parts) chunks.push({ page: page.pageNumber, text: part });
    }
    return chunks;
  }

  function answerQuestion() {
    const question = els.questionInput.value.trim();
    if (!question) {
      els.answerOutput.textContent = 'Escribe una pregunta primero.';
      return;
    }
    const qWords = wordsOf(question).map((w) => w.toLowerCase()).filter((w) => !stopWords.has(w));
    if (!qWords.length) {
      els.answerOutput.textContent = 'La pregunta es demasiado corta. Añade una palabra clave concreta.';
      return;
    }
    const chunks = paragraphChunks();
    const scored = chunks.map((chunk) => {
      const lower = chunk.text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      for (const word of qWords) {
        const pattern = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'g');
        score += (lower.match(pattern) || []).length * 3;
        if (lower.includes(word)) score += 1;
      }
      return { ...chunk, score };
    }).filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (!scored.length) {
      state.answer = `No he encontrado una coincidencia clara para: “${question}”. Prueba con nombres propios, conceptos o fechas del documento.`;
      els.answerOutput.textContent = state.answer;
      updateSpeechButtons();
      return;
    }

    const synthesisText = scored.map((item) => item.text).join(' ');
    const miniSummary = scoreSentences(synthesisText, 5);
    state.answer = [
      `Pregunta: ${question}`,
      '',
      'Respuesta probable basada en el documento:',
      ...miniSummary.map((s) => `• ${s}`),
      '',
      'Fragmentos usados:',
      ...scored.map((item) => `• Página ${item.page}: ${item.text}`)
    ].join('\n');
    els.answerOutput.textContent = state.answer;
    updateSpeechButtons();
    setStatus('Respuesta generada con búsqueda local en el documento.');
  }

  function buildQuestionContext(question) {
    const qWords = wordsOf(question).map((w) => w.toLowerCase()).filter((w) => !stopWords.has(w));
    const chunks = paragraphChunks();
    const scored = chunks.map((chunk) => {
      const lower = chunk.text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      for (const word of qWords) {
        const pattern = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'g');
        score += (lower.match(pattern) || []).length * 3;
        if (lower.includes(word)) score += 1;
      }
      return { ...chunk, score };
    }).filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    const context = scored.length
      ? scored.map((item) => `[Página ${item.page}] ${item.text}`).join('\n\n')
      : state.fullText.slice(0, 12000);

    return context.slice(0, 16000);
  }

  async function answerQuestionWithAi() {
    const question = els.questionInput.value.trim();
    const endpoint = els.aiEndpoint?.value.trim() || '';
    const model = els.aiModel?.value.trim() || 'llama3.1';
    if (!question) {
      els.answerOutput.textContent = 'Escribe una pregunta primero.';
      return;
    }
    if (!endpoint) {
      els.answerOutput.textContent = 'Configura un endpoint de IA local o un proxy propio. Para Ollama suele ser http://localhost:11434/api/generate.';
      return;
    }

    saveAiSettings();
    const context = buildQuestionContext(question);
    const prompt = [
      'Responde en español con precisión usando solo el contexto del documento.',
      'Si el contexto no contiene la respuesta, dilo claramente.',
      'No inventes datos.',
      '',
      `Pregunta: ${question}`,
      '',
      'Contexto del documento:',
      context
    ].join('\n');

    try {
      els.aiAskBtn.disabled = true;
      setStatus('Consultando IA configurada…');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt, stream: false })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const text = data.response || data.text || data.answer || data.output || JSON.stringify(data, null, 2);
      state.answer = normalizeText(text);
      els.answerOutput.textContent = state.answer || 'La IA no devolvió texto.';
      updateSpeechButtons();
      setStatus('Respuesta generada con IA configurada.');
    } catch (error) {
      state.answer = `No se pudo consultar la IA configurada: ${error.message}. Usa Responder local o revisa el endpoint/proxy.`;
      els.answerOutput.textContent = state.answer;
      updateSpeechButtons();
      setStatus('IA no disponible. Revisa endpoint, modelo o CORS del proxy.');
    } finally {
      els.aiAskBtn.disabled = !state.pages.length;
    }
  }

  function currentBookmarkList() {
    if (!state.fileMeta) return [];
    return state.bookmarks[state.fileMeta.key] || [];
  }

  function loadBookmarksForDocument() {
    state.bookmarks = loadJson(STORAGE.bookmarks, {});
    if (state.fileMeta && !state.bookmarks[state.fileMeta.key]) state.bookmarks[state.fileMeta.key] = [];
    renderBookmarks();
  }

  function saveBookmarks() {
    saveJson(STORAGE.bookmarks, state.bookmarks);
  }

  function toggleBookmark() {
    if (!state.fileMeta) return;
    const list = currentBookmarkList();
    const existing = list.findIndex((item) => item.page === state.currentPage);
    if (existing >= 0) {
      list.splice(existing, 1);
      setStatus(`Marca eliminada en página ${state.currentPage}.`);
    } else {
      const pageText = state.pages[state.currentPage - 1]?.text || '';
      list.push({
        page: state.currentPage,
        note: pageText.slice(0, 180) || 'Página sin texto extraíble.',
        createdAt: Date.now()
      });
      list.sort((a, b) => a.page - b.page);
      setStatus(`Página ${state.currentPage} marcada.`);
    }
    saveBookmarks();
    renderBookmarks();
    updateDocumentStats();
  }

  function updateBookmarkButton() {
    if (!state.fileMeta) {
      els.bookmarkBtn.textContent = 'Marcar';
      return;
    }
    const isMarked = currentBookmarkList().some((item) => item.page === state.currentPage);
    els.bookmarkBtn.textContent = isMarked ? 'Quitar marca' : 'Marcar';
  }

  function renderBookmarks() {
    const list = currentBookmarkList();
    els.marksList.innerHTML = '';
    els.clearMarksBtn.disabled = !list.length;
    if (!list.length) {
      els.marksList.innerHTML = '<li>No hay páginas marcadas.</li>';
      els.bookmarkCount.textContent = '0';
      updateBookmarkButton();
      return;
    }
    for (const item of list) {
      const li = document.createElement('li');
      li.innerHTML = `<strong>Página ${item.page}</strong><span>${escapeHtml(item.note)}</span><br><small>${formatDate(item.createdAt)}</small>`;
      li.addEventListener('click', () => {
        goToPage(item.page);
        switchTab('text');
      });
      els.marksList.appendChild(li);
    }
    els.bookmarkCount.textContent = String(list.length);
    updateBookmarkButton();
  }

  function clearMarks() {
    if (!state.fileMeta) return;
    state.bookmarks[state.fileMeta.key] = [];
    saveBookmarks();
    renderBookmarks();
    updateDocumentStats();
    setStatus('Marcadores eliminados.');
  }

  function buildHistorySnapshot() {
    const pages = state.pages.map((page) => ({
      pageNumber: page.pageNumber,
      text: page.text || ''
    }));
    const charCount = pages.reduce((sum, page) => sum + page.text.length, 0);
    if (charCount > MAX_HISTORY_SNAPSHOT_CHARS) {
      return { snapshotSaved: false, pages: [], snapshotChars: charCount };
    }
    return { snapshotSaved: true, pages, snapshotChars: charCount };
  }

  function loadHistoryItem(key) {
    const history = loadJson(STORAGE.history, []);
    const item = history.find((entry) => entry.key === key);
    if (!item) {
      setStatus('No se ha encontrado esa entrada del historial.');
      renderHistory();
      return;
    }
    if (!item.snapshotSaved || !Array.isArray(item.pages) || !item.pages.length) {
      setStatus('Esta entrada solo guarda el nombre. Sube de nuevo el archivo para abrirlo completo.');
      return;
    }
    stopSpeech();
    resetDocument(false);
    state.pdfDoc = null;
    state.fileMeta = {
      name: item.name,
      size: item.size || 0,
      lastModified: item.lastModified || 0,
      key: item.key,
      openedAt: Date.now(),
      restoredFromHistory: true
    };
    state.docType = item.type || getExtension(item.name || 'txt');
    state.pages = item.pages.map((page, index) => ({
      pageNumber: Number(page.pageNumber) || index + 1,
      text: normalizeText(page.text || '')
    })).filter((page) => page.text.length || state.pages.length === 0);
    if (!state.pages.length) {
      setStatus('El texto guardado del historial está vacío. Sube de nuevo el archivo.');
      return;
    }
    state.currentPage = 1;
    els.docName.textContent = `${item.name} · historial local`;
    rebuildFullText();
    renderDocumentPreview();
    loadBookmarksForDocument();
    setDocumentEnabled(true);
    renderHistory();
    switchTab('text');
    setStatus('Documento reabierto desde historial local. La vista visual de PDF requiere volver a subir el archivo original.', 100);
  }

  function clearHistory() {
    localStorage.removeItem(STORAGE.history);
    renderHistory();
    setStatus('Historial local eliminado.');
  }

  function addToHistory(meta) {
    const history = loadJson(STORAGE.history, []);
    const filtered = history.filter((item) => item.key !== meta.key);
    const snapshot = buildHistorySnapshot();
    filtered.unshift({
      name: meta.name,
      size: meta.size,
      lastModified: meta.lastModified,
      key: meta.key,
      openedAt: Date.now(),
      type: state.docType,
      pageCount: state.pages.length,
      wordCount: wordCount(state.fullText),
      ...snapshot
    });
    saveJson(STORAGE.history, filtered.slice(0, 6));
  }

  function renderHistory() {
    const history = loadJson(STORAGE.history, []);
    els.historyList.innerHTML = '';
    if (els.clearHistoryBtn) els.clearHistoryBtn.disabled = !history.length;
    if (!history.length) {
      els.historyList.innerHTML = '<li>No hay historial todavía.</li>';
      return;
    }
    for (const item of history) {
      const li = document.createElement('li');
      const canRestore = Boolean(item.snapshotSaved && Array.isArray(item.pages) && item.pages.length);
      const pages = item.pageCount ? `${item.pageCount} pág.` : docLabel(item.type || getExtension(item.name));
      const words = item.wordCount ? `${Intl.NumberFormat('es-ES').format(item.wordCount)} palabras` : 'sin recuento';
      li.innerHTML = `
        <button class="history-entry" type="button" data-history-key="${escapeHtml(item.key)}" ${canRestore ? '' : 'disabled'}>
          <strong>${escapeHtml(item.name)}</strong>
          <span class="history-meta">
            <span>${escapeHtml(docLabel(item.type || getExtension(item.name)))}</span>
            <span>${escapeHtml(pages)}</span>
            <span>${escapeHtml(words)}</span>
            <span>${formatDate(item.openedAt)}</span>
          </span>
          <span class="history-badge">${canRestore ? 'Reabrir texto' : 'Subir de nuevo'}</span>
        </button>
      `;
      const button = li.querySelector('button[data-history-key]');
      if (button && canRestore) button.addEventListener('click', () => loadHistoryItem(item.key));
      els.historyList.appendChild(li);
    }
  }

  function exportFile(kind) {
    if (!state.fullText) return;
    const base = baseName(state.fileMeta?.name || 'documento');
    const content = kind === 'md'
      ? `# ${base}\n\n**Tipo:** ${docLabel(state.docType)}\n\n## Resumen\n\n${state.summary || 'Resumen no generado.'}\n\n## Texto extraído\n\n${state.fullText}`
      : `${base}\nTipo: ${docLabel(state.docType)}\n\nRESUMEN\n${state.summary || 'Resumen no generado.'}\n\nTEXTO EXTRAÍDO\n${state.fullText}`;
    const blob = new Blob([content], { type: kind === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${base}-voice-reader-404.${kind}`);
  }


  function hasAudiobookConsent() {
    return Boolean(els.rightsConsentCheckbox?.checked);
  }

  function requireAudiobookConsent(action = 'crear el audiolibro') {
    if (hasAudiobookConsent()) return true;
    switchTab('audiobook');
    setAudioStatus(`Marca la declaración de derechos antes de ${action}.`, 0);
    try { els.rightsConsentCheckbox?.focus(); } catch (_) {}
    return false;
  }

  function updateAudiobookButtons() {
    const hasText = Boolean(state.fullText && state.fullText.trim());
    const consent = hasAudiobookConsent();
    const settingsControls = [els.audioSourceSelect, els.audioVoiceSelect, els.audioVariantSelect, els.audioPartSize];
    settingsControls.forEach((el) => { if (el) el.disabled = !hasText || state.audiobookRunning; });
    if (els.prepareAudiobookBtn) els.prepareAudiobookBtn.disabled = !hasText || state.audiobookRunning || !consent;
    if (els.previewAudioBtn) els.previewAudioBtn.disabled = !hasText || state.audiobookRunning || !consent;
    if (els.downloadScriptBtn) els.downloadScriptBtn.disabled = !hasText || !state.audiobookParts.length || state.audiobookRunning || !consent;
    if (els.downloadAllAudioBtn) els.downloadAllAudioBtn.disabled = !hasText || !state.audiobookParts.length || state.audiobookRunning || !consent;
    if (hasText && !consent) setAudioStatus('Para generar audio, marca primero la declaración de derechos.', 0);
  }

  function audiobookFileBase() {
    return baseName(state.fileMeta?.name || 'documento').replace(/[^a-z0-9áéíóúüñ_-]+/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'audiolibro';
  }

  function audiobookSourceText() {
    const source = els.audioSourceSelect?.value || 'all';
    if (source === 'page') return state.pages[state.currentPage - 1]?.text || '';
    if (source === 'summary') {
      if (!state.summary) generateSummary();
      return state.summary || '';
    }
    return state.fullText || '';
  }

  function splitAudiobookText(text, maxChars) {
    const clean = normalizeText(text);
    if (!clean) return [];
    const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const parts = [];
    let current = '';
    const pushCurrent = () => {
      if (current.trim()) parts.push(current.trim());
      current = '';
    };
    for (const paragraph of paragraphs) {
      if (paragraph.length > maxChars) {
        const sentences = paragraph.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g) || [paragraph];
        for (const sentence of sentences) {
          if ((current + ' ' + sentence).length > maxChars && current) pushCurrent();
          if (sentence.length > maxChars) {
            const chunks = sentence.match(new RegExp(`.{1,${maxChars}}`, 'g')) || [];
            chunks.forEach((chunk) => {
              if (current) pushCurrent();
              parts.push(chunk.trim());
            });
          } else {
            current = `${current} ${sentence}`.trim();
          }
        }
      } else if ((current + '\n\n' + paragraph).length > maxChars && current) {
        pushCurrent();
        current = paragraph;
      } else {
        current = `${current}\n\n${paragraph}`.trim();
      }
    }
    pushCurrent();
    return parts;
  }

  function estimateAudioMinutes(text) {
    const words = wordCount(text);
    const rate = Number(els.rateRange.value) || 1;
    return Math.max(1, Math.round(words / (155 * rate)));
  }

  async function ensureExportTts(voiceId) {
    if (!window.meSpeak?.loadConfig || !window.meSpeak?.loadVoice || !window.meSpeak?.speak) {
      throw new Error('El motor TTS exportable no se ha cargado. Revisa la conexión al CDN de meSpeak.js.');
    }
    if (!state.ttsConfigRequested) {
      window.meSpeak.loadConfig(`${MESPEAK_BASE}mespeak_config.json`);
      state.ttsConfigRequested = true;
    }
    if (state.ttsVoicesLoaded.has(voiceId)) return;
    setAudioStatus(`Cargando voz exportable ${voiceId}…`, 8);
    await new Promise((resolve, reject) => {
      const path = `${MESPEAK_BASE}voices/${voiceId}.json`;
      window.meSpeak.loadVoice(path, (success, message) => {
        if (success) {
          state.ttsVoicesLoaded.add(voiceId);
          resolve(message);
        } else {
          reject(new Error(`No se pudo cargar la voz ${voiceId}: ${message || 'error desconocido'}`));
        }
      });
    });
  }

  function exportTtsOptions() {
    const speed = Math.round(175 * (Number(els.rateRange.value) || 1));
    const pitch = Math.round(50 * (Number(els.pitchRange.value) || 1));
    const amplitude = Math.max(20, Math.min(200, Math.round(100 * (Number(els.volumeRange.value) || 1))));
    const options = {
      rawdata: true,
      voice: els.audioVoiceSelect?.value || 'es',
      speed: Math.max(80, Math.min(320, speed)),
      pitch: Math.max(20, Math.min(90, pitch)),
      amplitude
    };
    const variant = els.audioVariantSelect?.value || '';
    if (variant) options.variant = variant;
    return options;
  }

  async function renderAudiobookParts() {
    if (!els.audioPartsList) return;
    els.audioPartsList.innerHTML = '';
    if (!state.audiobookParts.length) {
      els.audioPartsList.innerHTML = '<li>No hay partes preparadas.</li>';
      updateAudiobookButtons();
      return;
    }
    for (const part of state.audiobookParts) {
      const li = document.createElement('li');
      const cached = state.audiobookBlobs.has(part.id);
      li.innerHTML = `
        <div class="audio-part-head">
          <strong>Parte ${String(part.index).padStart(2, '0')}</strong>
          <span>${wordCount(part.text)} palabras · aprox. ${estimateAudioMinutes(part.text)} min</span>
        </div>
        <p>${escapeHtml(part.text.slice(0, 220))}${part.text.length > 220 ? '…' : ''}</p>
        <div class="action-row">
          <button type="button" data-audio-preview="${part.id}">Escuchar</button>
          <button type="button" data-audio-download="${part.id}">Descargar WAV</button>
          <span class="muted">${cached ? 'WAV preparado' : 'pendiente'}</span>
        </div>
      `;
      els.audioPartsList.appendChild(li);
    }
    updateAudiobookButtons();
  }

  function prepareAudiobookParts() {
    if (!requireAudiobookConsent('preparar partes de audiolibro')) return;
    const text = audiobookSourceText();
    if (!text.trim()) {
      setAudioStatus('No hay texto para convertir en audiolibro.', 0);
      return;
    }
    const maxChars = Number(els.audioPartSize?.value || 5000);
    const chunks = splitAudiobookText(text, maxChars);
    state.audiobookBlobs.clear();
    state.audiobookParts = chunks.map((chunk, index) => ({
      id: `part-${index + 1}`,
      index: index + 1,
      text: chunk,
      filename: `${audiobookFileBase()}-parte-${String(index + 1).padStart(2, '0')}.wav`
    }));
    renderAudiobookParts();
    setAudioStatus(`Audiolibro preparado: ${state.audiobookParts.length} partes WAV.`, 100);
  }

  async function synthesizeAudioPart(part) {
    if (!part) throw new Error('Parte no encontrada.');
    if (state.audiobookBlobs.has(part.id)) return state.audiobookBlobs.get(part.id);
    const voiceId = els.audioVoiceSelect?.value || 'es';
    await ensureExportTts(voiceId);
    const raw = window.meSpeak.speak(part.text, exportTtsOptions());
    if (!raw) throw new Error('El motor TTS no devolvió audio. Prueba una parte más corta o recarga la página.');
    const blob = new Blob([raw], { type: 'audio/wav' });
    state.audiobookBlobs.set(part.id, blob);
    return blob;
  }

  async function previewAudioPart(id = null) {
    if (!requireAudiobookConsent('probar o generar audio')) return;
    try {
      const part = id ? state.audiobookParts.find((item) => item.id === id) : null;
      const target = part || { id: 'preview', text: (audiobookSourceText() || '').slice(0, 600), filename: 'preview.wav' };
      if (!target.text.trim()) {
        setAudioStatus('No hay texto para probar la voz.', 0);
        return;
      }
      state.audiobookRunning = true;
      updateAudiobookButtons();
      setAudioStatus('Generando previsualización WAV…', 25);
      const blob = part ? await synthesizeAudioPart(part) : await (async () => {
        const voiceId = els.audioVoiceSelect?.value || 'es';
        await ensureExportTts(voiceId);
        const raw = window.meSpeak.speak(target.text, exportTtsOptions());
        if (!raw) throw new Error('No se pudo generar la previsualización.');
        return new Blob([raw], { type: 'audio/wav' });
      })();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
      setAudioStatus('Previsualización reproducida.', 100);
    } catch (error) {
      setAudioStatus(error.message || 'No se pudo previsualizar el audio.', 0);
    } finally {
      state.audiobookRunning = false;
      updateAudiobookButtons();
      renderAudiobookParts();
    }
  }

  async function downloadAudioPart(id) {
    if (!requireAudiobookConsent('descargar audio')) return;
    try {
      const part = state.audiobookParts.find((item) => item.id === id);
      if (!part) return;
      state.audiobookRunning = true;
      updateAudiobookButtons();
      setAudioStatus(`Generando ${part.filename}…`, 20);
      const blob = await synthesizeAudioPart(part);
      downloadBlob(blob, part.filename);
      setAudioStatus(`Descargada ${part.filename}.`, 100);
    } catch (error) {
      setAudioStatus(error.message || 'No se pudo descargar la parte.', 0);
    } finally {
      state.audiobookRunning = false;
      updateAudiobookButtons();
      renderAudiobookParts();
    }
  }

  async function downloadAllAudioZip() {
    if (!requireAudiobookConsent('descargar el ZIP de audio')) return;
    if (!state.audiobookParts.length) prepareAudiobookParts();
    if (!state.audiobookParts.length) return;
    if (!window.JSZip) {
      setAudioStatus('JSZip no se ha cargado. No se puede crear el ZIP.', 0);
      return;
    }
    try {
      state.audiobookRunning = true;
      updateAudiobookButtons();
      const zip = new window.JSZip();
      const base = audiobookFileBase();
      zip.file(`${base}-guion.txt`, buildAudiobookScript());
      for (let i = 0; i < state.audiobookParts.length; i += 1) {
        const part = state.audiobookParts[i];
        setAudioStatus(`Generando parte ${i + 1} de ${state.audiobookParts.length}…`, Math.round((i / state.audiobookParts.length) * 80));
        const blob = await synthesizeAudioPart(part);
        zip.file(part.filename, blob);
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      setAudioStatus('Comprimiendo ZIP…', 90);
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `${base}-audiolibro-wav.zip`);
      setAudioStatus('Audiolibro ZIP descargado.', 100);
    } catch (error) {
      setAudioStatus(error.message || 'No se pudo crear el ZIP del audiolibro.', 0);
    } finally {
      state.audiobookRunning = false;
      updateAudiobookButtons();
      renderAudiobookParts();
    }
  }

  function buildAudiobookScript() {
    if (!state.audiobookParts.length) prepareAudiobookParts();
    const base = state.fileMeta?.name || 'documento';
    return [
      `Audiolibro generado desde: ${base}`,
      `Tipo: ${docLabel(state.docType)}`,
      `Partes: ${state.audiobookParts.length}`,
      `Voz exportable: ${els.audioVoiceSelect?.value || 'es'}`,
      '',
      ...state.audiobookParts.flatMap((part) => [
        `=== PARTE ${String(part.index).padStart(2, '0')} ===`,
        `Archivo: ${part.filename}`,
        '',
        part.text,
        ''
      ])
    ].join('\n');
  }

  function downloadAudiobookScript() {
    if (!requireAudiobookConsent('descargar el guion del audiolibro')) return;
    const script = buildAudiobookScript();
    if (!script.trim()) return;
    downloadBlob(new Blob([script], { type: 'text/plain;charset=utf-8' }), `${audiobookFileBase()}-guion-audiolibro.txt`);
    setAudioStatus('Guion TXT descargado.', 100);
  }

  function switchTab(name) {
    $$('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.tab === name));
    $$('.tab-panel').forEach((panel) => panel.classList.remove('active'));
    const panel = $(`#${name}Tab`);
    if (panel) panel.classList.add('active');
  }

  function resetDocument(clearStorage = false) {
    stopSpeech();
    state.pdfDoc = null;
    state.fileMeta = null;
    state.docType = '';
    state.pages = [];
    state.fullText = '';
    state.currentPage = 1;
    state.summary = '';
    state.answer = '';
    state.activeSearch = '';
    state.renderTask = null;
    state.audiobookParts = [];
    state.audiobookBlobs.clear();
    setAudioStatus('Carga un documento para crear el audiolibro.', 0);
    if (els.audioPartsList) els.audioPartsList.innerHTML = '<li>No hay partes preparadas.</li>';
    if (els.rightsConsentCheckbox) els.rightsConsentCheckbox.checked = false;
    state.renderId += 1;
    els.docName.textContent = 'Sin cargar';
    els.pageCount.textContent = '0';
    els.wordCount.textContent = '0';
    els.readTime.textContent = '0 min';
    els.bookmarkCount.textContent = '0';
    els.pageTotal.textContent = '/ 0';
    els.pageInput.value = '1';
    els.pageInput.removeAttribute('max');
    if (els.pageRange) {
      els.pageRange.min = '1';
      els.pageRange.max = '1';
      els.pageRange.value = '1';
    }
    els.pageText.textContent = 'Carga un documento para ver aquí el texto extraído.';
    els.summaryOutput.textContent = 'El resumen aparecerá aquí.';
    els.answerOutput.textContent = 'La respuesta se generará buscando los fragmentos más relevantes del documento.';
    els.searchInput.value = '';
    els.questionInput.value = '';
    els.searchInfo.textContent = '';
    els.marksList.innerHTML = '<li>No hay páginas marcadas.</li>';
    els.progressBar.style.width = '0%';
    clearCanvas('El documento aparecerá aquí. Los PDF tienen vista visual; el resto usa vista textual.');
    setDocumentEnabled(false);
    if (clearStorage) {
      Object.values(STORAGE).forEach((key) => localStorage.removeItem(key));
      sessionStorage.removeItem(STORAGE.legalSession);
      renderHistory();
      if (els.aiEndpoint) els.aiEndpoint.value = '';
      if (els.aiModel) els.aiModel.value = '';
      if (els.firstUseConsentCheckbox) els.firstUseConsentCheckbox.checked = false;
      if (els.acceptLegalBtn) els.acceptLegalBtn.disabled = true;
      setStatus('Sesión y datos locales limpiados.');
      window.setTimeout(() => {
        try { els.legalGateDialog?.showModal(); } catch (_) {}
      }, 250);
    }
  }


  function isFileDrag(event) {
    return Array.from(event.dataTransfer?.types || []).includes('Files');
  }

  function showGlobalDropOverlay(show) {
    if (!els.globalDropOverlay) return;
    els.globalDropOverlay.classList.toggle('hidden', !show);
    els.globalDropOverlay.setAttribute('aria-hidden', show ? 'false' : 'true');
  }

  function bindGlobalDragAndDrop() {
    let dragDepth = 0;
    ['dragenter', 'dragover'].forEach((name) => {
      window.addEventListener(name, (event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth += name === 'dragenter' ? 1 : 0;
        showGlobalDropOverlay(true);
      });
    });

    window.addEventListener('dragleave', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0 || event.clientX <= 0 || event.clientY <= 0 || event.clientX >= window.innerWidth || event.clientY >= window.innerHeight) {
        showGlobalDropOverlay(false);
      }
    });

    window.addEventListener('drop', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth = 0;
      showGlobalDropOverlay(false);
      const file = event.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    });
  }

  function setupLegalGate() {
    if (!els.legalGateDialog || !els.firstUseConsentCheckbox || !els.acceptLegalBtn) return;

    const readAccepted = () => {
      try { return localStorage.getItem(STORAGE.legalConsent) === 'accepted'; }
      catch (_) { return false; }
    };
    const readSeen = () => {
      try { return sessionStorage.getItem(STORAGE.legalSession) === 'seen'; }
      catch (_) { return false; }
    };
    const markAccepted = () => {
      try { localStorage.setItem(STORAGE.legalConsent, 'accepted'); } catch (_) {}
      try { sessionStorage.setItem(STORAGE.legalSession, 'seen'); } catch (_) {}
    };

    els.firstUseConsentCheckbox.checked = readAccepted();
    els.acceptLegalBtn.disabled = !els.firstUseConsentCheckbox.checked;
    els.firstUseConsentCheckbox.addEventListener('change', () => {
      els.acceptLegalBtn.disabled = !els.firstUseConsentCheckbox.checked;
    });
    els.legalGateDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      setStatus('Debes aceptar el aviso legal para usar la herramienta.');
    });
    els.acceptLegalBtn.addEventListener('click', () => {
      if (!els.firstUseConsentCheckbox.checked) return;
      markAccepted();
      try { if (els.legalGateDialog.open) els.legalGateDialog.close('accepted'); } catch (_) {}
    });
    if (!readSeen()) {
      window.setTimeout(() => {
        try {
          if (!els.legalGateDialog.open) els.legalGateDialog.showModal();
        } catch (_) {
          els.legalGateDialog.setAttribute('open', 'open');
        }
      }, 350);
    }
  }

  function bindEvents() {
    els.skinSelect?.addEventListener('change', () => persistSkin(els.skinSelect.value));
    els.clearHistoryBtn?.addEventListener('click', clearHistory);
    els.selectFileBtn.addEventListener('click', () => els.fileInput.click());
    els.dropZone.addEventListener('click', (event) => {
      if (event.target !== els.selectFileBtn) els.fileInput.click();
    });
    els.dropZone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        els.fileInput.click();
      }
    });
    els.fileInput.addEventListener('change', (event) => handleFile(event.target.files[0]));

    ['dragenter', 'dragover'].forEach((name) => els.dropZone.addEventListener(name, (event) => {
      event.preventDefault();
      event.stopPropagation();
      els.dropZone.classList.add('dragover');
      showGlobalDropOverlay(false);
    }));
    ['dragleave', 'drop'].forEach((name) => els.dropZone.addEventListener(name, (event) => {
      event.preventDefault();
      event.stopPropagation();
      els.dropZone.classList.remove('dragover');
    }));
    els.dropZone.addEventListener('drop', (event) => handleFile(event.dataTransfer.files[0]));

    bindGlobalDragAndDrop();

    els.readAllBtn.addEventListener('click', () => speak(state.fullText));
    els.readPageBtn.addEventListener('click', () => speak(state.pages[state.currentPage - 1]?.text || ''));
    els.readSelectionBtn.addEventListener('click', () => speak(window.getSelection().toString() || state.pages[state.currentPage - 1]?.text || ''));
    els.pauseBtn.addEventListener('click', pauseSpeech);
    els.resumeBtn.addEventListener('click', resumeSpeech);
    els.stopBtn.addEventListener('click', () => stopSpeech(true));
    els.floatingPauseBtn?.addEventListener('click', pauseSpeech);
    els.floatingResumeBtn?.addEventListener('click', resumeSpeech);
    els.floatingStopBtn?.addEventListener('click', () => stopSpeech(true));

    els.firstPageBtn?.addEventListener('click', () => goToPage(1));
    els.prev10PageBtn?.addEventListener('click', () => goToPage(state.currentPage - 10));
    els.prevPageBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
    els.nextPageBtn.addEventListener('click', () => goToPage(state.currentPage + 1));
    els.next10PageBtn?.addEventListener('click', () => goToPage(state.currentPage + 10));
    els.lastPageBtn?.addEventListener('click', () => goToPage(state.pages.length));
    els.pageInput.addEventListener('change', () => goToPage(els.pageInput.value));
    els.pageRange?.addEventListener('input', () => goToPage(els.pageRange.value));
    els.bookmarkBtn.addEventListener('click', toggleBookmark);
    els.zoomOutBtn.addEventListener('click', () => {
      state.scale = Math.max(0.7, state.scale - 0.15);
      renderPage(state.currentPage);
    });
    els.zoomInBtn.addEventListener('click', () => {
      state.scale = Math.min(2.4, state.scale + 0.15);
      renderPage(state.currentPage);
    });

    els.searchBtn.addEventListener('click', runSearch);
    els.searchInput.addEventListener('keydown', (event) => { if (event.key === 'Enter') runSearch(); });
    els.clearSearchBtn.addEventListener('click', clearSearch);
    els.generateSummaryBtn.addEventListener('click', generateSummary);
    els.readSummaryBtn.addEventListener('click', () => speak(state.summary));
    els.exportTxtBtn.addEventListener('click', () => exportFile('txt'));
    els.exportMdBtn.addEventListener('click', () => exportFile('md'));
    els.prepareAudiobookBtn?.addEventListener('click', prepareAudiobookParts);
    els.downloadAllAudioBtn?.addEventListener('click', downloadAllAudioZip);
    els.previewAudioBtn?.addEventListener('click', () => previewAudioPart());
    els.downloadScriptBtn?.addEventListener('click', downloadAudiobookScript);
    els.audioPartsList?.addEventListener('click', (event) => {
      const previewId = event.target?.dataset?.audioPreview;
      const downloadId = event.target?.dataset?.audioDownload;
      if (previewId) previewAudioPart(previewId);
      if (downloadId) downloadAudioPart(downloadId);
    });
    els.rightsConsentCheckbox?.addEventListener('change', () => {
      updateAudiobookButtons();
      if (els.rightsConsentCheckbox.checked && state.fullText) setAudioStatus('Declaración aceptada. Ya puedes preparar el audiolibro.', 0);
    });
    [els.audioSourceSelect, els.audioVoiceSelect, els.audioVariantSelect, els.audioPartSize].forEach((el) => el?.addEventListener('change', () => {
      state.audiobookParts = [];
      state.audiobookBlobs.clear();
      renderAudiobookParts();
      setAudioStatus('Ajustes cambiados. Prepara de nuevo las partes.', 0);
    }));
    els.askBtn.addEventListener('click', answerQuestion);
    els.aiAskBtn?.addEventListener('click', answerQuestionWithAi);
    els.readAnswerBtn.addEventListener('click', () => speak(state.answer));
    els.clearMarksBtn.addEventListener('click', clearMarks);
    els.ocrPageBtn?.addEventListener('click', runOcrCurrentPage);
    els.ocrAllBtn?.addEventListener('click', runOcrAllPages);
    els.aiEndpoint?.addEventListener('change', saveAiSettings);
    els.aiModel?.addEventListener('change', saveAiSettings);

    $$('.tab').forEach((tab) => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    [els.rateRange, els.pitchRange, els.volumeRange].forEach((input) => input.addEventListener('input', () => {
      updateRangeLabels();
      saveSettings();
    }));
    els.voiceSelect.addEventListener('change', saveSettings);
    els.refreshVoicesBtn.addEventListener('click', () => {
      state.failedVoices.clear();
      populateVoices();
      setStatus(state.voices.length ? `Voces actualizadas: ${state.voices.length} disponibles.` : 'Voces aún cargando. Espera unos segundos y pulsa Actualizar otra vez.');
    });
    els.privacyBtn.addEventListener('click', () => els.privacyDialog.showModal());
    els.resetBtn.addEventListener('click', () => {
      const ok = confirm('Esto borrará el documento actual, el historial, los marcadores, los ajustes de voz, el endpoint de IA y el consentimiento legal guardados en este navegador. Esta acción no se puede deshacer. ¿Continuar?');
      if (ok) resetDocument(true);
    });

    window.addEventListener('keydown', (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(tag) || event.target?.isContentEditable;
      if (typing) return;
      if (!state.pages.length) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); goToPage(state.currentPage - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); goToPage(state.currentPage + 1); }
      if (event.key === 'Home') { event.preventDefault(); goToPage(1); }
      if (event.key === 'End') { event.preventDefault(); goToPage(state.pages.length); }
      if (event.code === 'Space' && (state.speaking || browserSpeechActive())) {
        event.preventDefault();
        state.speechPaused ? resumeSpeech() : pauseSpeech();
      }
      if (event.key === 'Escape' && (state.speaking || browserSpeechActive())) {
        event.preventDefault();
        stopSpeech(true);
      }
    });
  }

  function registerPwa() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    let deferredPrompt = null;
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      els.installBtn.classList.remove('hidden');
    });
    els.installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      els.installBtn.classList.add('hidden');
    });
  }

  function init() {
    applySettings();
    bindEvents();
    populateVoices();
    renderHistory();
    resetDocument(false);
    setStatus('Preparado. Sube PDF, Word, TXT, EPUB u otro documento para empezar.');
    setupLegalGate();
    registerPwa();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }
  }

  init();
})();
