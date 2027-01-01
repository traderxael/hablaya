// HablaYa — Controlador principal SPA móvil accesible
import { LESSONS, VOCAB, DIALOGUES, BADGES } from '../data/curriculum.js';
import {
  playTone,
  speakEnglish,
  getEnglishVoices,
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  scorePronunciation
} from './audio.js';
import {
  loadState,
  saveState,
  resetState,
  getTodayXp,
  getActiveStreak,
  MAX_HEARTS,
  getHearts,
  getMinutesUntilNextHeart,
  loseHeart,
  refillHearts,
  recordXp,
  recordAnswer,
  markLessonCompleted,
  reviewCard,
  getLast7Days,
  getStorageIssue
} from './store.js';
import {
  ROLEPLAY_SCENARIOS,
  explainAnswer,
  sendRoleplayTurn
} from './tutor.js';
import {
  escapeHtml,
  nextCardIndexAfterReview,
  shouldRenderTab,
  shouldApplyExplainResult
} from './logic.js';

/* ---------- Helpers ---------- */
function persistState() {
  const ok = saveState(state);
  if (!ok) {
    const issue = getStorageIssue();
    if (issue) toast(issue);
  }
  return ok;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getAllVocab() {
  return [...VOCAB, ...state.customCards];
}

function toast(msg) {
  const region = document.getElementById('toastRegion');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  region.appendChild(el);
  window.setTimeout(() => el.remove(), 2600);
}

function tokenizeSentence(sentence) {
  return sentence
    .replace(/[?.!,]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/* ---------- App State ---------- */
let state = loadState();
let currentTab = 'home';
let cardFilter = 'all';
let cardSearch = '';
let cardIndex = 0;
let cardFlipped = false;
let activeDialogueId = DIALOGUES[0].id;
let speakPracticeIdx = 0;
let showDialogueTranslation = true;
let activeRecognizer = null;
let isRecording = false;
let lastSpokenResult = null;
let lastFocusedBeforeOverlay = null;
let deferredInstallPrompt = null;
let isAppInstalled =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true);

// Roleplay AI state
let activeRoleplayId = ROLEPLAY_SCENARIOS[0].id;
let roleplayThreads = {};
let roleplaySending = false;
let roleplayLastSuggestion = {};

function getRoleplayScenario() {
  return ROLEPLAY_SCENARIOS.find((s) => s.id === activeRoleplayId) || ROLEPLAY_SCENARIOS[0];
}

function getRoleplayMessages(scenario) {
  if (!roleplayThreads[scenario.id]) {
    roleplayThreads[scenario.id] = [
      {
        role: 'assistant',
        speaker: scenario.role,
        en: scenario.starterEn,
        es: scenario.starterEs,
        feedbackEs: ''
      }
    ];
    roleplayLastSuggestion[scenario.id] = scenario.suggestionEn;
  }
  return roleplayThreads[scenario.id];
}

// Active session state
let session = null;
let sessionSeq = 0;
let storageBannerDismissed = false;

const mainContent = document.getElementById('mainContent');
const bottomNav = document.getElementById('bottomNav');
const sessionOverlay = document.getElementById('sessionOverlay');
const sessionTitle = document.getElementById('sessionTitle');
const sessionCounter = document.getElementById('sessionCounter');
const sessionProgressBar = document.getElementById('sessionProgressBar');
const sessionProgressFill = document.getElementById('sessionProgressFill');
const sessionCombo = document.getElementById('sessionCombo');
const sessionBody = document.getElementById('sessionBody');
const sessionFeedback = document.getElementById('sessionFeedback');
const sessionFooter = document.getElementById('sessionFooter');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');

/* ---------- Theme & Header ---------- */
function applyTheme() {
  const isDark = state.settings.theme === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const meta = document.getElementById('themeColorMeta');
  if (meta) meta.setAttribute('content', isDark ? '#0f172a' : '#4f46e5');
}

function updateHeaderStats() {
  renderStorageBanner();
  const streak = getActiveStreak(state);
  const hearts = getHearts(state);
  const heartsEl = document.getElementById('headerHeartsValue');
  if (heartsEl) heartsEl.textContent = String(hearts);
  const heartsBtn = document.getElementById('heartsHeaderBtn');
  if (heartsBtn) {
    heartsBtn.setAttribute(
      'aria-label',
      `${hearts} de ${MAX_HEARTS} corazones disponibles`
    );
  }
  document.getElementById('headerStreakValue').textContent = String(streak);
  document.getElementById('headerXpValue').textContent = String(state.xp);
  document.getElementById('streakHeaderBtn').setAttribute(
    'aria-label',
    `Racha de ${streak} ${streak === 1 ? 'día' : 'días'}`
  );
  document.getElementById('xpHeaderBtn').setAttribute(
    'aria-label',
    `${state.xp} puntos de experiencia acumulados`
  );
}

function triggerInstallApp() {
  if (isAppInstalled) {
    toast('HablaYa ya está instalada en tu dispositivo.');
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice
      .then((choice) => {
        if (choice?.outcome === 'accepted') {
          isAppInstalled = true;
          toast('¡HablaYa se está instalando en tu inicio!');
        }
      })
      .finally(() => {
        deferredInstallPrompt = null;
        renderCurrentTab();
      });
    return;
  }
  openInstallModal();
}

function openInstallModal() {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  openModal(
    'Instalar HablaYa en tu celular',
    isIOS
      ? `
        <p class="view-subtitle" style="margin:0;">Añádela como app en tu iPhone o iPad en 3 pasos:</p>
        <ol class="ios-steps">
          <li>Toca el botón <strong>Compartir</strong> (cuadro con flecha hacia arriba) en Safari.</li>
          <li>Desliza y elige <strong>Añadir a pantalla de inicio</strong>.</li>
          <li>Confirma tocando <strong>Añadir</strong>. ¡Listo para usar offline!</li>
        </ol>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary btn-sm" id="closeInstallModalBtn">Entendido</button>
        </div>
      `
      : `
        <p class="view-subtitle" style="margin:0;">Puedes instalar HablaYa en tu pantalla de inicio para abrirla como app nativa y estudiar offline:</p>
        <ol class="ios-steps">
          <li>Abre esta URL en <strong>Chrome</strong>, <strong>Edge</strong> o <strong>Safari</strong> en tu móvil.</li>
          <li>Toca el menú del navegador (⋮ o <em>Compartir</em>).</li>
          <li>Elige <strong>Instalar app</strong> o <strong>Añadir a pantalla de inicio</strong>.</li>
        </ol>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary btn-sm" id="closeInstallModalBtn">Entendido</button>
        </div>
      `
  );
  document.getElementById('closeInstallModalBtn').addEventListener('click', closeModal);
}

function openHeartsModal() {
  const hearts = getHearts(state);
  const mins = getMinutesUntilNextHeart(state);
  openModal(
    `Tus corazones: ${hearts} / ${MAX_HEARTS}`,
    `
      <p class="view-subtitle" style="margin:0;">
        ${
          hearts >= MAX_HEARTS
            ? 'Tienes todos los corazones llenos. Cada error suave resta 1 corazón, pero nunca te bloqueamos para seguir aprendiendo.'
            : `Pierdes 1 corazón al fallar en un ejercicio. El próximo se recarga gratis en <strong>${mins} min</strong>, o puedes recargar todos ahora mismo haciendo un repaso rápido.`
        }
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-sm" id="closeHeartsBtn">Cerrar</button>
        ${
          hearts < MAX_HEARTS
            ? `<button type="button" class="btn btn-primary btn-sm" id="refillHeartsBtn">♻ Recargar con repaso</button>`
            : ''
        }
      </div>
    `
  );
  document.getElementById('closeHeartsBtn').addEventListener('click', closeModal);
  const refillBtn = document.getElementById('refillHeartsBtn');
  if (refillBtn) {
    refillBtn.addEventListener('click', () => {
      closeModal();
      startPracticeMode('hearts');
    });
  }
}

function handleSpeak(text, slow = false) {
  const rate = slow ? 0.68 : state.settings.speechRate || 0.9;
  const res = speakEnglish(text, {
    rate,
    voiceURI: state.settings.voiceURI
  });
  if (!res.supported) {
    toast('Audio no disponible en este navegador; lee la guía fonética.');
  }
}

/* ---------- Navigation ---------- */
function setTab(tab, focusMain = false) {
  currentTab = tab;
  bottomNav.querySelectorAll('.nav-item').forEach((btn) => {
    if (btn.dataset.tab === tab) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
  renderCurrentTab();
  window.scrollTo({ top: 0, behavior: 'auto' });
  mainContent.scrollTop = 0;
  if (focusMain) mainContent.focus();
}

function renderStorageBanner() {
  const existing = document.getElementById('storageBanner');
  const issue = getStorageIssue();
  if (!issue || storageBannerDismissed) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    existing.querySelector('[data-storage-issue]').textContent = issue;
    return;
  }
  const banner = document.createElement('div');
  banner.id = 'storageBanner';
  banner.className = 'storage-banner';
  banner.setAttribute('role', 'status');
  banner.innerHTML = `
    <p data-storage-issue>${escapeHtml(issue)}</p>
    <button type="button" class="btn btn-secondary btn-sm" id="dismissStorageBannerBtn">Entendido</button>
  `;
  mainContent.parentNode.insertBefore(banner, mainContent);
  document.getElementById('dismissStorageBannerBtn').addEventListener('click', () => {
    storageBannerDismissed = true;
    banner.remove();
  });
}

function renderSpeakIfActive() {
  if (shouldRenderTab(currentTab, 'speak')) renderSpeak();
  else updateHeaderStats();
}

function renderCurrentTab() {
  updateHeaderStats();
  renderStorageBanner();
  if (currentTab === 'home') renderHome();
  else if (currentTab === 'practice') renderPractice();
  else if (currentTab === 'cards') renderCards();
  else if (currentTab === 'speak') renderSpeak();
  else if (currentTab === 'progress') renderProgress();
}

/* ---------- View 1: Inicio (Home) ---------- */
function renderHome() {
  const todayXp = getTodayXp(state);
  const goal = state.dailyGoal || 50;
  const pct = Math.min(100, Math.round((todayXp / goal) * 100));
  const circumference = 2 * Math.PI * 26;
  const dashOffset = circumference - (pct / 100) * circumference;
  const completedCount = Object.keys(state.completedLessons).length;
  const nextLesson = LESSONS.find((l) => !state.completedLessons[l.id]) || LESSONS[0];

  const allVocab = getAllVocab();
  const dueCount = allVocab.filter((c) => {
    const p = state.cardProgress[c.id];
    return !p || p.due <= Date.now();
  }).length;

  const pathNodesHtml = LESSONS.map((lesson, idx) => {
    const done = state.completedLessons[lesson.id];
    const isCurrent = lesson.id === nextLesson.id && !done;
    const offsetCls = idx % 3 === 1 ? 'offset-right' : idx % 3 === 2 ? 'offset-left' : '';
    const stateCls = done ? 'completed' : isCurrent ? 'current' : '';
    return `
      <div class="path-node-row ${offsetCls}">
        <div class="path-node-wrap">
          <button
            type="button"
            class="path-node-btn ${stateCls}"
            data-start-lesson="${escapeHtml(lesson.id)}"
            aria-label="${escapeHtml(lesson.title)} (${escapeHtml(lesson.level)})${done ? `, completada con ${escapeHtml(done.bestScore)} por ciento` : isCurrent ? ', lección actual' : ''}"
          >
            <span aria-hidden="true">${lesson.icon}</span>
            <span class="path-node-badge">${done ? '✓' : escapeHtml(lesson.level)}</span>
          </button>
          <span class="path-node-label">${escapeHtml(lesson.title)}</span>
          <span class="path-node-meta">${done ? `Mejor: ${escapeHtml(done.bestScore)}%` : `+${escapeHtml(lesson.xp)} XP · ${escapeHtml(lesson.category)}`}</span>
        </div>
      </div>
    `;
  }).join('');

  mainContent.innerHTML = `
    <section class="hero-card" aria-labelledby="homeHeroTitle">
      <div class="hero-top">
        <div>
          <span class="hero-eyebrow">${completedCount === LESSONS.length ? '¡Ruta completada!' : 'Siguiente lección'}</span>
          <h1 class="hero-title" id="homeHeroTitle">${escapeHtml(nextLesson.icon)} ${escapeHtml(nextLesson.title)}</h1>
          <p class="hero-desc">${escapeHtml(nextLesson.description)}</p>
        </div>
        <div class="goal-ring" aria-label="Meta diaria completada al ${pct} por ciento">
          <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true">
            <circle cx="34" cy="34" r="26" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="7"></circle>
            <circle
              cx="34"
              cy="34"
              r="26"
              fill="none"
              stroke="#fbbf24"
              stroke-width="7"
              stroke-linecap="round"
              stroke-dasharray="${circumference.toFixed(1)}"
              stroke-dashoffset="${dashOffset.toFixed(1)}"
            ></circle>
          </svg>
          <div class="goal-ring-label">
            ${pct}%
            <small>meta</small>
          </div>
        </div>
      </div>

      <div class="hero-progress-wrap">
        <div class="hero-progress-text">
          <span>Meta de hoy: ${escapeHtml(todayXp)} / ${escapeHtml(goal)} XP</span>
          <span>${dueCount} tarjetas listas</span>
        </div>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <button type="button" class="btn btn-white btn-block" data-start-lesson="${escapeHtml(nextLesson.id)}">
        ${completedCount === 0 ? 'Comenzar primera lección' : 'Continuar aprendiendo'} →
      </button>
    </section>

    ${
      !isAppInstalled
        ? `
      <section class="install-banner" aria-label="Instalar aplicación móvil">
        <div class="install-banner-text">
          <strong>📲 Descarga HablaYa en tu celular</strong>
          <span>Úsala como app nativa y estudia offline.</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="homeInstallBtn">Instalar</button>
      </section>
    `
        : ''
    }

    <section class="section-header">
      <h2 class="section-title">Tu camino de aprendizaje</h2>
      <span class="section-badge">${completedCount} / ${LESSONS.length} listas</span>
    </section>

    <section class="card path-map" aria-label="Mapa de lecciones">
      ${pathNodesHtml}
    </section>
  `;

  const installBtn = document.getElementById('homeInstallBtn');
  if (installBtn) installBtn.addEventListener('click', triggerInstallApp);

  mainContent.querySelectorAll('[data-start-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => startLessonSession(btn.dataset.startLesson, btn));
  });
}

/* ---------- View 2: Práctica (Hub) ---------- */
function renderPractice() {
  const errCount = state.errorBank.length;

  mainContent.innerHTML = `
    <div>
      <h1 class="view-title">Centro de práctica</h1>
      <p class="view-subtitle">Elige sesiones rápidas de 2 minutos para entrenar oído, memoria y gramática.</p>
    </div>

    <div class="practice-grid">
      <button type="button" class="mode-card" data-mode="quick">
        <div class="mode-icon" aria-hidden="true">⚡</div>
        <div>
          <div class="mode-title">Reto rápido</div>
          <div class="mode-desc">6 ejercicios variados de todas las unidades.</div>
        </div>
      </button>

      <button type="button" class="mode-card" data-mode="listen">
        <div class="mode-icon" aria-hidden="true">🎧</div>
        <div>
          <div class="mode-title">Solo escucha</div>
          <div class="mode-desc">Entrena tu oído con audio normal y lento.</div>
        </div>
      </button>

      <button type="button" class="mode-card" data-mode="build">
        <div class="mode-icon" aria-hidden="true">🧩</div>
        <div>
          <div class="mode-title">Construir frases</div>
          <div class="mode-desc">Ordena palabras para formar oraciones reales.</div>
        </div>
      </button>

      <button type="button" class="mode-card" data-mode="match">
        <div class="mode-icon" aria-hidden="true">🃏</div>
        <div>
          <div class="mode-title">Emparejar pares</div>
          <div class="mode-desc">Conecta inglés y español contrarreloj.</div>
        </div>
      </button>
    </div>

    <section class="card">
      <div class="section-header" style="margin-bottom:8px;">
        <h2 class="section-title">Repaso de errores</h2>
        <span class="section-badge">${errCount} pendientes</span>
      </div>
      <p class="view-subtitle" style="margin:0 0 12px;">
        ${
          errCount > 0
            ? 'Refuerza las frases que te costaron trabajo en sesiones anteriores.'
            : '¡Excelente! No tienes errores pendientes. Practica un reto rápido para seguir sumando XP.'
        }
      </p>
      <button
        type="button"
        class="btn ${errCount > 0 ? 'btn-primary' : 'btn-secondary'} btn-block"
        id="reviewErrorsBtn"
        ${errCount === 0 ? 'disabled' : ''}
      >
        ${errCount > 0 ? `Repasar ${errCount} frase${errCount === 1 ? '' : 's'}` : 'Todo al día'}
      </button>
    </section>

    <section class="card">
      <h2 class="section-title" style="margin-bottom:6px;">Consejo rápido del día</h2>
      <p class="view-subtitle" style="margin:0;">
        Escucha cada frase <strong>en voz alta</strong> y repítela imitando el ritmo. Usar el botón de tortuga (0.7x) te ayuda a captar sonidos que desaparecen al hablar rápido.
      </p>
    </section>
  `;

  mainContent.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => startPracticeMode(btn.dataset.mode, btn));
  });

  const errBtn = document.getElementById('reviewErrorsBtn');
  if (errBtn && errCount > 0) {
    errBtn.addEventListener('click', () => startPracticeMode('errors', errBtn));
  }
}

/* ---------- View 3: Tarjetas (Flashcards SM-2) ---------- */
function getFilteredCards() {
  const now = Date.now();
  const q = cardSearch.trim().toLowerCase();
  return getAllVocab().filter((card) => {
    const p = state.cardProgress[card.id];
    if (cardFilter === 'due' && p && p.due > now) return false;
    if (cardFilter === 'mastered' && (!p || p.reps < 2)) return false;
    if (cardFilter === 'custom' && !card.isCustom) return false;
    if (q) {
      const hay = `${card.en} ${card.es} ${card.exampleEn || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderCards() {
  const cards = getFilteredCards();
  if (cardIndex >= cards.length) cardIndex = 0;
  if (cardIndex < 0) cardIndex = 0;
  const card = cards[cardIndex];
  const allCount = getAllVocab().length;
  const dueCount = getAllVocab().filter((c) => {
    const p = state.cardProgress[c.id];
    return !p || p.due <= Date.now();
  }).length;
  const masteredCount = getAllVocab().filter((c) => {
    const p = state.cardProgress[c.id];
    return p && p.reps >= 2;
  }).length;

  mainContent.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="view-title">Tarjetas inteligentes</h1>
        <p class="view-subtitle">Repetición espaciada para recordar para siempre.</p>
      </div>
      <button type="button" class="btn btn-soft btn-sm" id="openAddCardBtn">+ Añadir</button>
    </div>

    <div class="search-group">
      <label for="cardSearchInput" class="sr-only">Buscar palabra en inglés o español</label>
      <input
        id="cardSearchInput"
        class="input-field"
        type="search"
        aria-label="Buscar palabra en inglés o español"
        placeholder="Buscar en inglés o español..."
        value="${escapeHtml(cardSearch)}"
      />
    </div>

    <div class="chip-row" role="group" aria-label="Filtrar tarjetas">
      <button type="button" class="chip" data-filter="all" aria-pressed="${cardFilter === 'all'}">Todas (${allCount})</button>
      <button type="button" class="chip" data-filter="due" aria-pressed="${cardFilter === 'due'}">Por repasar (${dueCount})</button>
      <button type="button" class="chip" data-filter="mastered" aria-pressed="${cardFilter === 'mastered'}">Dominadas (${masteredCount})</button>
      <button type="button" class="chip" data-filter="custom" aria-pressed="${cardFilter === 'custom'}">Mías (${state.customCards.length})</button>
    </div>

    ${
      card
        ? `
      <div class="flashcard-stage">
        <div
          class="flashcard-flip ${cardFlipped ? 'is-flipped' : ''}"
          id="flashcardFlip"
          role="group"
          tabindex="0"
          aria-label="Tarjeta ${cardIndex + 1} de ${cards.length}. ${cardFlipped ? 'Mostrando traducción al español' : 'Toca para ver la traducción al español'}"
        >
          <div class="flashcard-face flashcard-front">
            <div class="flashcard-top-row">
              <span class="level-tag">${card.isCustom ? 'Personal' : escapeHtml((LESSONS.find((l) => l.id === card.lessonId) || {}).level || 'EN')}</span>
              <span class="lesson-meta">${cardIndex + 1} / ${cards.length}</span>
            </div>

            <div class="flashcard-center">
              <div class="flashcard-en" lang="en">${escapeHtml(card.en)}</div>
              ${
                state.settings.showPhonetics && (card.ipa || card.ph)
                  ? `<div class="phonetic-box">${escapeHtml(card.ipa || '')}${card.ipa && card.ph ? ' · ' : ''}${escapeHtml(card.ph || '')}</div>`
                  : ''
              }
              <div class="audio-controls">
                <button type="button" class="btn btn-primary btn-sm" id="cardSpeakNormal" aria-label="Escuchar pronunciación normal">
                  🔊 Escuchar
                </button>
                <button type="button" class="btn btn-secondary btn-sm" id="cardSpeakSlow" aria-label="Escuchar pronunciación lenta">
                  🐢 Lento
                </button>
              </div>
            </div>

            <p class="flashcard-hint">Toca la tarjeta o pulsa Espacio para voltear</p>
          </div>

          <div class="flashcard-face flashcard-back">
            <div class="flashcard-top-row">
              <span class="section-badge">Traducción</span>
              <span class="lesson-meta">${cardIndex + 1} / ${cards.length}</span>
            </div>

            <div class="flashcard-center">
              <div class="flashcard-es">${escapeHtml(card.es)}</div>
              ${
                card.exampleEn
                  ? `
                <div class="example-box">
                  <strong lang="en">${escapeHtml(card.exampleEn)}</strong>
                  <span>${escapeHtml(card.exampleEs || '')}</span>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" id="cardSpeakExample">
                  🔊 Escuchar ejemplo
                </button>
              `
                  : ''
              }
              ${card.tip ? `<p class="lesson-meta" style="text-align:center;">💡 ${escapeHtml(card.tip)}</p>` : ''}
            </div>

            <p class="flashcard-hint">¿Qué tan bien la recordaste?</p>
          </div>
        </div>
      </div>

      ${
        cardFlipped
          ? `
        <div class="rating-grid" role="group" aria-label="Califica tu recuerdo">
          <button type="button" class="rate-btn again" data-rate="0">Otra vez<small>1 min</small></button>
          <button type="button" class="rate-btn hard" data-rate="1">Difícil<small>10 min</small></button>
          <button type="button" class="rate-btn good" data-rate="2">Bien<small>1–3 d</small></button>
          <button type="button" class="rate-btn easy" data-rate="3">Fácil<small>4+ d</small></button>
        </div>
      `
          : `
        <button type="button" class="btn btn-primary btn-block" id="showAnswerBtn">
          Ver traducción
        </button>
      `
      }

      <div style="display:flex; gap:10px; justify-content:space-between;">
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="prevCardBtn" ${cards.length <= 1 ? 'disabled' : ''}>← Anterior</button>
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="nextCardBtn" ${cards.length <= 1 ? 'disabled' : ''}>Siguiente →</button>
      </div>
    `
        : `
      <div class="empty-state">
        <div style="font-size:2rem;" aria-hidden="true">🗂️</div>
        <p><strong>No hay tarjetas en este filtro.</strong></p>
        <button type="button" class="btn btn-soft btn-sm" id="resetCardFilterBtn">Ver todas las tarjetas</button>
      </div>
    `
    }
  `;

  document.getElementById('openAddCardBtn').addEventListener('click', openAddCardModal);

  const searchInput = document.getElementById('cardSearchInput');
  searchInput.addEventListener('input', (e) => {
    cardSearch = e.target.value;
    cardIndex = 0;
    cardFlipped = false;
    const pos = e.target.selectionStart;
    renderCards();
    const updated = document.getElementById('cardSearchInput');
    if (updated) {
      updated.focus();
      try {
        updated.setSelectionRange(pos, pos);
      } catch {
        // Ignore on unsupported input types
      }
    }
  });

  mainContent.querySelectorAll('[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      cardFilter = chip.dataset.filter;
      cardIndex = 0;
      cardFlipped = false;
      renderCards();
    });
  });

  const resetFilterBtn = document.getElementById('resetCardFilterBtn');
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      cardFilter = 'all';
      cardSearch = '';
      renderCards();
    });
  }

  if (!card) return;

  const flipEl = document.getElementById('flashcardFlip');
  const toggleFlip = () => {
    cardFlipped = !cardFlipped;
    playTone('flip', state.settings.soundEffects);
    renderCards();
  };

  flipEl.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    toggleFlip();
  });
  flipEl.addEventListener('keydown', (e) => {
    if (e.target !== flipEl) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleFlip();
    }
  });

  const speakNormal = document.getElementById('cardSpeakNormal');
  if (speakNormal) {
    speakNormal.addEventListener('click', (e) => {
      e.stopPropagation();
      handleSpeak(card.en, false);
    });
  }
  const speakSlow = document.getElementById('cardSpeakSlow');
  if (speakSlow) {
    speakSlow.addEventListener('click', (e) => {
      e.stopPropagation();
      handleSpeak(card.en, true);
    });
  }
  const speakEx = document.getElementById('cardSpeakExample');
  if (speakEx) {
    speakEx.addEventListener('click', (e) => {
      e.stopPropagation();
      handleSpeak(card.exampleEn, false);
    });
  }

  const showBtn = document.getElementById('showAnswerBtn');
  if (showBtn) showBtn.addEventListener('click', toggleFlip);

  mainContent.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = Number(btn.dataset.rate);
      const previousLength = cards.length;
      const gradedId = card.id;
      reviewCard(state, gradedId, q);
      playTone(q === 0 ? 'wrong' : 'correct', state.settings.soundEffects);
      toast(q === 0 ? 'La volverás a ver en 1 minuto' : '¡Guardado! +3 XP');
      cardFlipped = false;
      const remaining = getFilteredCards();
      cardIndex = nextCardIndexAfterReview({
        cardIndex,
        previousLength,
        nextLength: remaining.length,
        gradedCardStillPresent: remaining.some((item) => item.id === gradedId)
      });
      updateHeaderStats();
      renderCards();
    });
  });

  document.getElementById('prevCardBtn').addEventListener('click', () => {
    cardFlipped = false;
    cardIndex = (cardIndex - 1 + cards.length) % cards.length;
    renderCards();
  });
  document.getElementById('nextCardBtn').addEventListener('click', () => {
    cardFlipped = false;
    cardIndex = (cardIndex + 1) % cards.length;
    renderCards();
  });
}

/* ---------- View 4: Hablar (Speaking, Roleplay IA & Dialogues) ---------- */
function renderSpeak() {
  const srSupported = isSpeechRecognitionSupported();
  const targetCard = VOCAB[speakPracticeIdx % VOCAB.length];
  const dialogue = DIALOGUES.find((d) => d.id === activeDialogueId) || DIALOGUES[0];
  const rpScenario = getRoleplayScenario();
  const rpMessages = getRoleplayMessages(rpScenario);
  const rpSuggestion = roleplayLastSuggestion[rpScenario.id] || rpScenario.suggestionEn;

  mainContent.innerHTML = `
    <div>
      <h1 class="view-title">Hablar y Roleplay IA</h1>
      <p class="view-subtitle">Conversa en situaciones reales, recibe feedback y mejora tu pronunciación.</p>
    </div>

    <section class="card" aria-labelledby="roleplayHeading">
      <div class="section-header" style="margin-bottom:8px;">
        <h2 class="section-title" id="roleplayHeading">✨ Roleplay con IA</h2>
        <button type="button" class="btn btn-soft btn-sm" id="resetRoleplayBtn">Reiniciar</button>
      </div>
      <p class="view-subtitle" style="margin:0 0 10px;">Responde en inglés (o toca la sugerencia). Funciona con Gemini IA en Vercel o tutor offline.</p>

      <div class="chip-row" role="group" aria-label="Elegir escenario de Roleplay" style="margin-bottom:12px;">
        ${ROLEPLAY_SCENARIOS.map(
          (s) => `
          <button type="button" class="chip" data-rp-scenario="${escapeHtml(s.id)}" aria-pressed="${s.id === rpScenario.id}">
            ${s.icon} ${escapeHtml(s.title)}
          </button>
        `
        ).join('')}
      </div>

      <div class="dialogue-chat" id="roleplayChatList" aria-live="polite">
        ${rpMessages
          .map(
            (m, i) => `
          <article class="chat-bubble ${m.role === 'user' ? 'user' : 'other'}">
            <span class="chat-speaker">${escapeHtml(m.speaker || (m.role === 'user' ? 'Tú' : rpScenario.role))}${m.mode === 'gemini' ? ' · Gemini IA' : ''}</span>
            <p class="chat-en" lang="en">${escapeHtml(m.en)}</p>
            ${m.es ? `<p class="chat-es">${escapeHtml(m.es)}</p>` : ''}
            ${m.feedbackEs ? `<div class="roleplay-feedback">💡 ${escapeHtml(m.feedbackEs)}</div>` : ''}
            <div class="chat-audio-row">
              <button type="button" class="btn btn-secondary btn-sm" data-rp-play="${i}" aria-label="Escuchar mensaje en inglés">🔊 Escuchar</button>
            </div>
          </article>
        `
          )
          .join('')}
      </div>

      ${
        rpSuggestion
          ? `
        <div class="roleplay-suggestion">
          <span>Sugerencia: <strong lang="en">${escapeHtml(rpSuggestion)}</strong></span>
          <button type="button" class="btn btn-soft btn-sm" id="useSuggestionBtn">Usar</button>
        </div>
      `
          : ''
      }

      <form class="roleplay-composer" id="roleplayForm">
        <label for="roleplayInput" class="sr-only">Escribe tu respuesta en inglés</label>
        <input
          id="roleplayInput"
          class="input-field"
          type="text"
          aria-label="Escribe tu respuesta en inglés"
          placeholder="Escribe en inglés..."
          autocomplete="off"
          maxlength="240"
          ${roleplaySending ? 'disabled' : ''}
        />
        <button type="submit" class="btn btn-primary btn-sm" ${roleplaySending ? 'disabled' : ''}>
          ${roleplaySending ? '...' : 'Enviar'}
        </button>
      </form>
    </section>

    <section class="card" aria-labelledby="pronounceHeading">
      <div class="section-header" style="margin-bottom:10px;">
        <h2 class="section-title" id="pronounceHeading">Entrenador de voz</h2>
        <button type="button" class="btn btn-soft btn-sm" id="nextPhraseBtn">Otra frase →</button>
      </div>

      <div class="listen-card" style="margin-bottom:12px;">
        <div class="listen-en" lang="en">${escapeHtml(targetCard.en)}</div>
        <div class="chat-es">${escapeHtml(targetCard.es)}</div>
        ${
          state.settings.showPhonetics
            ? `<div class="phonetic-box">${escapeHtml(targetCard.ipa)} · ${escapeHtml(targetCard.ph)}</div>`
            : ''
        }
        <div class="audio-controls">
          <button type="button" class="btn btn-secondary btn-sm" id="speakModelNormal">🔊 Escuchar</button>
          <button type="button" class="btn btn-secondary btn-sm" id="speakModelSlow">🐢 Lento</button>
        </div>
      </div>

      ${
        srSupported
          ? `
        <button type="button" class="mic-btn ${isRecording ? 'recording' : ''}" id="micRecordBtn">
          ${isRecording ? '⏹ Escuchando... toca para detener' : '🎤 Mantén calma y toca para hablar'}
        </button>
        ${
          lastSpokenResult
            ? `
          <div class="card" style="margin-top:12px; background:var(--surface-subtle);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong>Resultado de pronunciación</strong>
              <span class="section-badge">${lastSpokenResult.pct}%</span>
            </div>
            <p class="lesson-meta" style="margin-bottom:8px;">Escuchamos: “<span lang="en">${escapeHtml(lastSpokenResult.transcript)}</span>”</p>
            <div class="word-match-list">
              ${lastSpokenResult.results
                .map(
                  (r) =>
                    `<span class="${r.matched ? 'word-chip-ok' : 'word-chip-miss'}" lang="en">${escapeHtml(r.word)}</span>`
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      `
          : `
        <div class="notice-box" style="margin-bottom:10px;">
          Tu navegador no admite reconocimiento de voz directo. Escucha el modelo, repítelo en voz alta y regístralo aquí:
        </div>
        <button type="button" class="btn btn-primary btn-block" id="selfCheckSpeakBtn">
          ✓ Ya lo repetí en voz alta (+5 XP)
        </button>
      `
      }
    </section>

    <section>
      <div class="section-header" style="margin-bottom:10px;">
        <h2 class="section-title">Mini diálogos reales</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="toggleTransBtn" aria-pressed="${showDialogueTranslation}">
          ${showDialogueTranslation ? 'Ocultar español' : 'Ver español'}
        </button>
      </div>

      <div class="chip-row" role="group" aria-label="Elegir diálogo" style="margin-bottom:12px;">
        ${DIALOGUES.map(
          (d) => `
          <button type="button" class="chip" data-dialogue="${escapeHtml(d.id)}" aria-pressed="${d.id === dialogue.id}">
            ${d.icon} ${escapeHtml(d.title)}
          </button>
        `
        ).join('')}
      </div>

      <div class="dialogue-chat">
        ${dialogue.lines
          .map(
            (line, i) => `
          <article class="chat-bubble ${line.role}">
            <span class="chat-speaker">${escapeHtml(line.speaker)}</span>
            <p class="chat-en" lang="en">${escapeHtml(line.en)}</p>
            ${showDialogueTranslation ? `<p class="chat-es">${escapeHtml(line.es)}</p>` : ''}
            ${
              state.settings.showPhonetics
                ? `<span class="lesson-meta">/${escapeHtml(line.ph)}/</span>`
                : ''
            }
            <div class="chat-audio-row">
              <button type="button" class="btn btn-secondary btn-sm" data-play-line="${i}" data-slow="0" aria-label="Escuchar frase de ${escapeHtml(line.speaker)}">🔊 Escuchar</button>
              <button type="button" class="btn btn-secondary btn-sm" data-play-line="${i}" data-slow="1" aria-label="Escuchar despacio frase de ${escapeHtml(line.speaker)}">🐢 Lento</button>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  document.getElementById('nextPhraseBtn').addEventListener('click', () => {
    speakPracticeIdx = (speakPracticeIdx + 1) % VOCAB.length;
    lastSpokenResult = null;
    renderSpeak();
  });

  document.getElementById('speakModelNormal').addEventListener('click', () => {
    handleSpeak(targetCard.en, false);
  });
  document.getElementById('speakModelSlow').addEventListener('click', () => {
    handleSpeak(targetCard.en, true);
  });

  const micBtn = document.getElementById('micRecordBtn');
  if (micBtn) {
    micBtn.addEventListener('click', () => {
      if (isRecording && activeRecognizer) {
        activeRecognizer.stop();
        return;
      }
      lastSpokenResult = null;
      isRecording = true;
      activeRecognizer = createSpeechRecognizer({
        onResult: (transcript) => {
          const scored = scorePronunciation(targetCard.en, transcript);
          lastSpokenResult = { ...scored, transcript };
          if (scored.pct >= 70) {
            recordXp(state, 8);
            playTone('correct', state.settings.soundEffects);
            toast(`¡Muy bien! ${scored.pct}% de precisión (+8 XP)`);
          } else {
            playTone('wrong', state.settings.soundEffects);
            toast(`¡Sigue intentando! Obtuviste ${scored.pct}%.`);
          }
          updateHeaderStats();
        },
        onError: () => {
          toast('No se pudo acceder al micrófono. Revisa los permisos.');
        },
        onEnd: () => {
          isRecording = false;
          renderSpeakIfActive();
        }
      });
      if (activeRecognizer) {
        renderSpeakIfActive();
        try {
          activeRecognizer.start();
        } catch {
          isRecording = false;
          renderSpeakIfActive();
        }
      }
    });
  }

  const selfBtn = document.getElementById('selfCheckSpeakBtn');
  if (selfBtn) {
    selfBtn.addEventListener('click', () => {
      recordXp(state, 5);
      playTone('correct', state.settings.soundEffects);
      toast('¡Excelente práctica en voz alta! +5 XP');
      speakPracticeIdx = (speakPracticeIdx + 1) % VOCAB.length;
      updateHeaderStats();
      renderSpeak();
    });
  }

  document.getElementById('toggleTransBtn').addEventListener('click', () => {
    showDialogueTranslation = !showDialogueTranslation;
    renderSpeak();
  });

  mainContent.querySelectorAll('[data-dialogue]').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeDialogueId = chip.dataset.dialogue;
      renderSpeak();
    });
  });

  mainContent.querySelectorAll('[data-play-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.playLine);
      const slow = btn.dataset.slow === '1';
      handleSpeak(dialogue.lines[idx].en, slow);
    });
  });

  // Roleplay IA listeners
  mainContent.querySelectorAll('[data-rp-scenario]').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeRoleplayId = chip.dataset.rpScenario;
      renderSpeak();
    });
  });

  mainContent.querySelectorAll('[data-rp-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rpPlay);
      const msg = rpMessages[idx];
      if (msg) handleSpeak(msg.en, false);
    });
  });

  const resetRpBtn = document.getElementById('resetRoleplayBtn');
  if (resetRpBtn) {
    resetRpBtn.addEventListener('click', () => {
      delete roleplayThreads[rpScenario.id];
      delete roleplayLastSuggestion[rpScenario.id];
      renderSpeak();
      toast('Escenario reiniciado.');
    });
  }

  const useSugBtn = document.getElementById('useSuggestionBtn');
  if (useSugBtn) {
    useSugBtn.addEventListener('click', () => {
      const input = document.getElementById('roleplayInput');
      if (input) {
        input.value = rpSuggestion;
        input.focus();
      }
    });
  }

  const rpForm = document.getElementById('roleplayForm');
  if (rpForm) {
    rpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('roleplayInput');
      const text = input ? input.value.trim() : '';
      if (!text || roleplaySending) return;

      const scenarioId = rpScenario.id;
      const messages = getRoleplayMessages(rpScenario);
      messages.push({ role: 'user', speaker: 'Tú', en: text, es: '', feedbackEs: '' });
      roleplaySending = true;
      renderSpeakIfActive();

      const reply = await sendRoleplayTurn(rpScenario, messages, text);
      if (!roleplayThreads[scenarioId]) {
        roleplaySending = false;
        renderSpeakIfActive();
        return;
      }
      messages.push({
        role: 'assistant',
        speaker: rpScenario.role,
        en: reply.replyEn,
        es: reply.replyEs,
        feedbackEs: reply.feedbackEs,
        mode: reply.mode
      });
      roleplayLastSuggestion[scenarioId] = reply.suggestionEn || '';
      roleplaySending = false;
      recordXp(state, 5);
      playTone('correct', state.settings.soundEffects);
      updateHeaderStats();
      renderSpeakIfActive();
      if (shouldRenderTab(currentTab, 'speak') && activeRoleplayId === scenarioId) {
        handleSpeak(reply.replyEn, false);
      }
    });
  }
}

/* ---------- View 5: Progreso y Ajustes ---------- */
function renderProgress() {
  const days = getLast7Days(state);
  const maxXp = Math.max(state.dailyGoal || 50, ...days.map((d) => d.xp), 10);
  const streak = getActiveStreak(state);
  const accuracy =
    state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
  const mastered = getAllVocab().filter((c) => {
    const p = state.cardProgress[c.id];
    return p && p.reps >= 2;
  }).length;
  const voices = getEnglishVoices();

  mainContent.innerHTML = `
    <div>
      <h1 class="view-title">Tu progreso</h1>
      <p class="view-subtitle">Cada sesión corta construye tu fluidez diaria.</p>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-value">${escapeHtml(streak)} ${streak === 1 ? 'día' : 'días'}</span>
        <span class="kpi-label">Racha actual (mejor: ${escapeHtml(state.bestStreak)})</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-value">${escapeHtml(state.xp)} XP</span>
        <span class="kpi-label">Experiencia total</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-value">${mastered}</span>
        <span class="kpi-label">Tarjetas dominadas</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-value">${state.totalAnswered ? `${accuracy}%` : '—'}</span>
        <span class="kpi-label">Precisión en quizzes</span>
      </div>
    </div>

    <section class="card" aria-labelledby="weeklyChartTitle">
      <div class="section-header">
        <h2 class="section-title" id="weeklyChartTitle">Últimos 7 días (XP)</h2>
        <span class="section-badge">Meta: ${escapeHtml(state.dailyGoal)} XP/día</span>
      </div>
      <div class="weekly-chart" role="img" aria-label="Gráfico de barras de XP de los últimos 7 días">
        ${days
          .map((d) => {
            const h = Math.max(d.xp > 0 ? 12 : 4, Math.round((d.xp / maxXp) * 100));
            return `
            <div class="bar-col ${d.isToday ? 'today' : ''}">
              <span class="bar-val">${escapeHtml(d.xp)}</span>
              <div class="bar-track">
                <div class="bar-fill" style="height:${h}%"></div>
              </div>
              <span class="bar-day">${d.label}</span>
            </div>
          `;
          })
          .join('')}
      </div>
    </section>

    <section aria-labelledby="badgesTitle">
      <h2 class="section-title" id="badgesTitle" style="margin-bottom:10px;">Logros</h2>
      <div class="badge-grid">
        ${BADGES.map((b) => {
          const unlocked = b.check(state);
          return `
            <div class="badge-item ${unlocked ? 'unlocked' : ''}">
              <span class="badge-emoji" aria-hidden="true">${b.icon}</span>
              <div>
                <div class="badge-name">${escapeHtml(b.name)}</div>
                <div class="badge-desc">${unlocked ? '✓ Desbloqueado' : escapeHtml(b.desc)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <section class="card" aria-labelledby="settingsTitle">
      <h2 class="section-title" id="settingsTitle" style="margin-bottom:6px;">Ajustes</h2>

      <div class="setting-row">
        <div>
          <div class="setting-label">Meta diaria de XP</div>
          <div class="setting-desc">Ajusta tu ritmo recomendado</div>
        </div>
        <select id="dailyGoalSelect" class="input-field" style="width:auto; min-width:110px;" aria-label="Meta diaria de XP">
          <option value="20" ${state.dailyGoal === 20 ? 'selected' : ''}>20 XP</option>
          <option value="50" ${state.dailyGoal === 50 ? 'selected' : ''}>50 XP</option>
          <option value="100" ${state.dailyGoal === 100 ? 'selected' : ''}>100 XP</option>
        </select>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Modo oscuro</div>
          <div class="setting-desc">Más cómodo para estudiar de noche</div>
        </div>
        <button
          type="button"
          class="toggle-btn"
          id="themeToggleBtn"
          role="switch"
          aria-checked="${state.settings.theme === 'dark'}"
          aria-label="Activar modo oscuro"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
        </button>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Efectos de sonido</div>
          <div class="setting-desc">Tonos suaves al acertar o fallar</div>
        </div>
        <button
          type="button"
          class="toggle-btn"
          id="soundToggleBtn"
          role="switch"
          aria-checked="${state.settings.soundEffects}"
          aria-label="Activar efectos de sonido"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
        </button>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Guía fonética</div>
          <div class="setting-desc">Mostrar IPA y pronunciación aproximada</div>
        </div>
        <button
          type="button"
          class="toggle-btn"
          id="phoneticToggleBtn"
          role="switch"
          aria-checked="${state.settings.showPhonetics}"
          aria-label="Mostrar guía fonética"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
        </button>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-label">Velocidad de voz</div>
          <div class="setting-desc">Ritmo normal al escuchar frases</div>
        </div>
        <select id="speechRateSelect" class="input-field" style="width:auto; min-width:110px;" aria-label="Velocidad de voz">
          <option value="0.75" ${state.settings.speechRate === 0.75 ? 'selected' : ''}>0.75x</option>
          <option value="0.9" ${state.settings.speechRate === 0.9 ? 'selected' : ''}>0.9x</option>
          <option value="1" ${state.settings.speechRate === 1 ? 'selected' : ''}>1.0x</option>
        </select>
      </div>

      ${
        voices.length > 0
          ? `
        <div class="setting-row">
          <div>
            <div class="setting-label">Voz en inglés</div>
            <div class="setting-desc">Elige tu acento preferido</div>
          </div>
          <select id="voiceSelect" class="input-field" style="width:auto; max-width:170px;" aria-label="Voz en inglés">
            <option value="">Automática</option>
            ${voices
              .slice(0, 8)
              .map(
                (v) =>
                  `<option value="${escapeHtml(v.voiceURI)}" ${state.settings.voiceURI === v.voiceURI ? 'selected' : ''}>${escapeHtml(v.name.slice(0, 20))} (${escapeHtml(v.lang)})</option>`
              )
              .join('')}
          </select>
        </div>
      `
          : ''
      }

      <div style="margin-top:14px; display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="btn btn-soft btn-block" id="settingsInstallBtn">
          📲 ${isAppInstalled ? 'App instalada en tu dispositivo' : 'Instalar app en mi celular'}
        </button>
        <button type="button" class="btn btn-secondary btn-block" id="resetProgressBtn">
          Reiniciar progreso
        </button>
      </div>
    </section>
  `;

  document.getElementById('dailyGoalSelect').addEventListener('change', (e) => {
    state.dailyGoal = Number(e.target.value);
    persistState();
    toast(`Meta diaria actualizada a ${state.dailyGoal} XP.`);
    renderProgress();
  });

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    persistState();
    applyTheme();
    renderProgress();
  });

  document.getElementById('soundToggleBtn').addEventListener('click', () => {
    state.settings.soundEffects = !state.settings.soundEffects;
    persistState();
    if (state.settings.soundEffects) playTone('correct', true);
    renderProgress();
  });

  document.getElementById('phoneticToggleBtn').addEventListener('click', () => {
    state.settings.showPhonetics = !state.settings.showPhonetics;
    persistState();
    renderProgress();
  });

  document.getElementById('speechRateSelect').addEventListener('change', (e) => {
    state.settings.speechRate = Number(e.target.value);
    persistState();
    toast('Velocidad de voz actualizada.');
  });

  const voiceSelect = document.getElementById('voiceSelect');
  if (voiceSelect) {
    voiceSelect.addEventListener('change', (e) => {
      state.settings.voiceURI = e.target.value;
      persistState();
      handleSpeak('Hello! Ready to practice English.', false);
    });
  }

  document.getElementById('settingsInstallBtn').addEventListener('click', triggerInstallApp);
  document.getElementById('resetProgressBtn').addEventListener('click', openResetModal);
}

/* ---------- Exercise Builder ---------- */
function makeMcqOptions(correctItem, pool, field) {
  const distractors = shuffle(pool.filter((v) => v.id !== correctItem.id))
    .slice(0, 3)
    .map((v) => ({ id: v.id, label: v[field] }));
  return shuffle([{ id: correctItem.id, label: correctItem[field] }, ...distractors]);
}

function makeBuildExercise(item, pool) {
  const targetTokens = tokenizeSentence(item.en);
  const extraPool = shuffle(
    pool
      .filter((v) => v.id !== item.id)
      .flatMap((v) => tokenizeSentence(v.en))
      .filter((w) => !targetTokens.map((t) => t.toLowerCase()).includes(w.toLowerCase()))
  );
  const distractors = [...new Set(extraPool)].slice(0, targetTokens.length <= 4 ? 2 : 1);
  const tiles = shuffle([...targetTokens, ...distractors]).map((word, idx) => ({
    uid: `t${idx}`,
    word
  }));
  return {
    type: 'build',
    vocab: item,
    promptEs: item.es,
    targetTokens,
    tiles
  };
}

function makeMatchExercise(items) {
  const chosen = shuffle(items).slice(0, 4);
  return {
    type: 'match',
    pairs: chosen,
    left: shuffle(chosen.map((v) => ({ id: v.id, text: v.en }))),
    right: shuffle(chosen.map((v) => ({ id: v.id, text: v.es }))),
    matchedIds: new Set(),
    selectedLeft: null,
    selectedRight: null,
    mistakes: 0
  };
}

function startLessonSession(lessonId, triggerEl) {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return;
  const items = shuffle(VOCAB.filter((v) => v.lessonId === lessonId));
  const pool = VOCAB;
  if (items.length < 5) {
    toast('Esta lección no tiene suficientes frases para empezar.');
    return;
  }

  const exercises = [
    {
      type: 'mcq',
      direction: 'en-es',
      vocab: items[0],
      options: makeMcqOptions(items[0], pool, 'es')
    },
    {
      type: 'listen',
      vocab: items[1],
      options: makeMcqOptions(items[1], pool, 'es')
    },
    makeBuildExercise(items[2], pool),
    {
      type: 'mcq',
      direction: 'es-en',
      vocab: items[3],
      options: makeMcqOptions(items[3], pool, 'en')
    },
    makeBuildExercise(items[4], pool),
    makeMatchExercise(items.slice(0, 4))
  ];

  openSession({
    title: lesson.title,
    lessonId: lesson.id,
    bonusXp: lesson.xp,
    exercises,
    triggerEl
  });
}

function startPracticeMode(mode, triggerEl) {
  const pool = getAllVocab();
  let source = shuffle(pool);
  let title = 'Reto rápido';
  let exercises = [];
  const needed = mode === 'match' ? 12 : mode === 'quick' || !mode ? 9 : 4;
  if (source.length < needed) {
    toast('Aún no hay suficientes frases para esta práctica.');
    return;
  }

  if (mode === 'hearts') {
    title = 'Recarga de corazones';
    exercises = source.slice(0, 3).map((item, i) =>
      i === 1
        ? makeBuildExercise(item, pool)
        : { type: 'mcq', direction: 'en-es', vocab: item, options: makeMcqOptions(item, pool, 'es') }
    );
    openSession({ title, lessonId: null, bonusXp: 10, refillHeartsOnFinish: true, exercises, triggerEl });
    return;
  } else if (mode === 'errors') {
    title = 'Repaso de errores';
    const errItems = state.errorBank
      .map((id) => pool.find((v) => v.id === id))
      .filter(Boolean);
    if (!errItems.length) return;
    exercises = errItems.slice(0, 6).map((item, i) =>
      i % 2 === 0
        ? { type: 'mcq', direction: 'en-es', vocab: item, options: makeMcqOptions(item, pool, 'es') }
        : makeBuildExercise(item, pool)
    );
  } else if (mode === 'listen') {
    title = 'Solo escucha';
    exercises = source.slice(0, 5).map((item) => ({
      type: 'listen',
      vocab: item,
      options: makeMcqOptions(item, pool, 'es')
    }));
  } else if (mode === 'build') {
    title = 'Construir frases';
    exercises = source.slice(0, 5).map((item) => makeBuildExercise(item, pool));
  } else if (mode === 'match') {
    title = 'Emparejar pares';
    exercises = [
      makeMatchExercise(source.slice(0, 4)),
      makeMatchExercise(source.slice(4, 8)),
      makeMatchExercise(source.slice(8, 12))
    ];
  } else {
    exercises = [
      { type: 'mcq', direction: 'en-es', vocab: source[0], options: makeMcqOptions(source[0], pool, 'es') },
      { type: 'listen', vocab: source[1], options: makeMcqOptions(source[1], pool, 'es') },
      makeBuildExercise(source[2], pool),
      { type: 'mcq', direction: 'es-en', vocab: source[3], options: makeMcqOptions(source[3], pool, 'en') },
      makeMatchExercise(source.slice(4, 8)),
      makeBuildExercise(source[8], pool)
    ];
  }

  openSession({ title, lessonId: null, bonusXp: 15, exercises, triggerEl });
}

/* ---------- Session Runner ---------- */
function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((el) => !el.hasAttribute('hidden') && el.getClientRects().length > 0);
}

function setBackgroundInert(inert) {
  const nodes = [
    document.getElementById('appHeader'),
    document.getElementById('mainContent'),
    document.getElementById('bottomNav'),
    document.querySelector('.skip-link'),
    document.getElementById('storageBanner')
  ];
  nodes.forEach((el) => {
    if (!el) return;
    if (inert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
}

function syncOverlayInert() {
  const sessionOpen = !sessionOverlay.hidden;
  const modalOpen = !modalBackdrop.hidden;
  setBackgroundInert(sessionOpen || modalOpen);
  if (sessionOpen) {
    if (modalOpen) sessionOverlay.setAttribute('inert', '');
    else sessionOverlay.removeAttribute('inert');
  } else {
    sessionOverlay.removeAttribute('inert');
  }
}

function trapTabKey(event, container) {
  if (event.key !== 'Tab' || !container) return;
  const focusable = getFocusableElements(container);
  if (!focusable.length) {
    event.preventDefault();
    container.focus?.();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !container.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

function openSession({ title, lessonId, bonusXp, refillHeartsOnFinish = false, exercises, triggerEl }) {
  lastFocusedBeforeOverlay = triggerEl || document.activeElement;
  sessionSeq += 1;
  session = {
    token: sessionSeq,
    title,
    lessonId,
    bonusXp,
    refillHeartsOnFinish,
    exercises,
    index: 0,
    correct: 0,
    combo: 0,
    xpEarned: 0,
    checked: false,
    selectedOptionId: null,
    placedTileUids: [],
    revealListenText: false,
    feedback: null,
    aiExplain: null,
    aiExplainLoading: false,
    missedVocabIds: [],
    summaryAwarded: false
  };

  sessionTitle.textContent = title;
  sessionOverlay.hidden = false;
  syncOverlayInert();
  document.getElementById('sessionCloseBtn').focus();
  renderSessionStep();
}

function closeSession() {
  session = null;
  sessionOverlay.hidden = true;
  sessionFeedback.hidden = true;
  syncOverlayInert();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  renderCurrentTab();
  if (lastFocusedBeforeOverlay && typeof lastFocusedBeforeOverlay.focus === 'function') {
    lastFocusedBeforeOverlay.focus();
  }
}

function updateSessionProgress() {
  const total = session.exercises.length;
  const current = Math.min(session.index, total);
  const pct = Math.round((current / total) * 100);
  sessionCounter.textContent = `${Math.min(current + 1, total)} / ${total}`;
  sessionProgressFill.style.width = `${pct}%`;
  sessionProgressBar.setAttribute('aria-valuenow', String(pct));
  sessionCombo.textContent = String(session.combo);
}

function renderSessionStep() {
  if (!session) return;
  if (session.index >= session.exercises.length) {
    renderSessionSummary();
    return;
  }

  const ex = session.exercises[session.index];
  updateSessionProgress();
  if (session.feedback) {
    sessionFeedback.hidden = false;
    sessionFeedback.className = `session-feedback ${session.feedback.ok ? 'ok' : 'bad'}`;
    const canExplain = Boolean(session.feedback.vocab);
    sessionFeedback.innerHTML = `
      <div class="feedback-heading">${escapeHtml(session.feedback.heading)}</div>
      <div class="feedback-detail">${escapeHtml(session.feedback.detail)}</div>
      ${
        canExplain && !session.aiExplain
          ? `<button type="button" class="explain-btn" id="explainAnswerBtn" ${session.aiExplainLoading ? 'disabled' : ''}>
              ${session.aiExplainLoading ? '⏳ Analizando respuesta...' : '✨ Explica mi respuesta'}
            </button>`
          : ''
      }
      ${
        session.aiExplain
          ? `<div class="ai-explain-box">
              <span class="ai-source-tag">${session.aiExplain.mode === 'gemini' ? 'Gemini IA' : 'Tutor offline'}</span>
              <div>${escapeHtml(session.aiExplain.text)}</div>
            </div>`
          : ''
      }
    `;
    const explainBtn = document.getElementById('explainAnswerBtn');
    if (explainBtn && session.feedback.vocab) {
      explainBtn.addEventListener('click', async () => {
        if (!session || session.aiExplainLoading) return;
        const fb = session.feedback;
        const token = { sessionToken: session.token, stepIndex: session.index };
        session.aiExplainLoading = true;
        renderSessionStep();
        const result = await explainAnswer({
          en: fb.vocab.en,
          es: fb.vocab.es,
          userAnswer: fb.userAnswer || '',
          isCorrect: fb.ok,
          tip: fb.vocab.tip || ''
        });
        if (!shouldApplyExplainResult(session, token)) return;
        session.aiExplainLoading = false;
        session.aiExplain = result;
        renderSessionStep();
      });
    }
  } else {
    sessionFeedback.hidden = true;
    sessionFeedback.className = 'session-feedback';
    sessionFeedback.innerHTML = '';
  }

  if (ex.type === 'mcq' || ex.type === 'listen') {
    const isListen = ex.type === 'listen';
    const isEnToEs = ex.direction === 'en-es';
    const tag = isListen ? 'Escucha y elige' : isEnToEs ? 'Traduce al español' : 'Traduce al inglés';
    const prompt = isListen
      ? '¿Qué significa la frase que escuchaste?'
      : isEnToEs
        ? 'Elige la traducción correcta'
        : `¿Cómo se dice “${ex.vocab.es}”?`;

    sessionBody.innerHTML = `
      <span class="exercise-tag">${tag}</span>
      <h3 class="exercise-prompt">${escapeHtml(prompt)}</h3>

      ${
        isListen || isEnToEs
          ? `
        <div class="listen-card">
          ${
            !isListen || session.revealListenText || session.checked
              ? `<div class="listen-en" lang="en">${escapeHtml(ex.vocab.en)}</div>`
              : `<button type="button" class="btn btn-soft btn-sm" id="revealListenBtn">👁 Ver texto en inglés</button>`
          }
          ${
            state.settings.showPhonetics && (!isListen || session.checked)
              ? `<div class="phonetic-box">${escapeHtml(ex.vocab.ipa || '')} · ${escapeHtml(ex.vocab.ph || '')}</div>`
              : ''
          }
          <div class="audio-controls">
            <button type="button" class="btn btn-primary btn-sm" id="playExNormal">🔊 Escuchar</button>
            <button type="button" class="btn btn-secondary btn-sm" id="playExSlow">🐢 Lento</button>
          </div>
        </div>
      `
          : ''
      }

      <div class="options-list" role="radiogroup" aria-label="Opciones de respuesta">
        ${ex.options
          .map((opt, idx) => {
            let cls = 'option-btn';
            if (session.checked) {
              if (opt.id === ex.vocab.id) cls += ' correct';
              else if (opt.id === session.selectedOptionId) cls += ' wrong';
            } else if (opt.id === session.selectedOptionId) {
              cls += ' selected';
            }
            return `
            <button
              type="button"
              class="${cls}"
              data-opt-id="${escapeHtml(opt.id)}"
              role="radio"
              aria-checked="${opt.id === session.selectedOptionId}"
              ${session.checked ? 'disabled' : ''}
            >
              <span class="option-key" aria-hidden="true">${idx + 1}</span>
              <span ${ex.direction === 'es-en' ? 'lang="en"' : ''}>${escapeHtml(opt.label)}</span>
            </button>
          `;
          })
          .join('')}
      </div>
    `;

    const playN = document.getElementById('playExNormal');
    if (playN) playN.addEventListener('click', () => handleSpeak(ex.vocab.en, false));
    const playS = document.getElementById('playExSlow');
    if (playS) playS.addEventListener('click', () => handleSpeak(ex.vocab.en, true));
    const revealBtn = document.getElementById('revealListenBtn');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        session.revealListenText = true;
        renderSessionStep();
      });
    }

    sessionBody.querySelectorAll('[data-opt-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (session.checked) return;
        session.selectedOptionId = btn.dataset.optId;
        if (ex.direction === 'es-en') {
          const picked = ex.options.find((o) => o.id === btn.dataset.optId);
          if (picked) handleSpeak(picked.label, false);
        }
        renderSessionStep();
      });
    });

    renderSessionFooter({
      canCheck: Boolean(session.selectedOptionId),
      onCheck: () => {
        const isCorrect = session.selectedOptionId === ex.vocab.id;
        const picked = ex.options.find((o) => o.id === session.selectedOptionId);
        finalizeExercise(
          isCorrect,
          ex.vocab,
          `${ex.vocab.en} = ${ex.vocab.es}. ${ex.vocab.tip || ''}`,
          picked ? picked.label : ''
        );
        handleSpeak(ex.vocab.en, false);
      }
    });
  } else if (ex.type === 'build') {
    const placedTiles = session.placedTileUids.map((uid) => ex.tiles.find((t) => t.uid === uid));

    sessionBody.innerHTML = `
      <span class="exercise-tag">Construye la oración</span>
      <h3 class="exercise-prompt">Ordena las palabras para decir:</h3>
      <div class="card" style="text-align:center;">
        <p style="font-size:1.15rem; font-weight:800; color:var(--primary-text);">${escapeHtml(ex.promptEs)}</p>
        <div class="audio-controls" style="margin-top:10px;">
          <button type="button" class="btn btn-secondary btn-sm" id="buildHintAudio">🔊 Pista de audio</button>
        </div>
      </div>

      <div class="builder-answer" aria-label="Tu oración construida">
        ${
          placedTiles.length
            ? placedTiles
                .map(
                  (t) =>
                    `<button type="button" class="word-tile placed" data-remove-uid="${t.uid}" lang="en" ${session.checked ? 'disabled' : ''}>${escapeHtml(t.word)}</button>`
                )
                .join('')
            : `<span class="builder-placeholder">Toca las palabras abajo para formar la frase...</span>`
        }
      </div>

      <div class="word-bank" aria-label="Banco de palabras">
        ${ex.tiles
          .map((t) => {
            const used = session.placedTileUids.includes(t.uid);
            return `<button type="button" class="word-tile ${used ? 'used' : ''}" data-add-uid="${t.uid}" lang="en" ${used || session.checked ? 'disabled' : ''}>${escapeHtml(t.word)}</button>`;
          })
          .join('')}
      </div>
    `;

    document.getElementById('buildHintAudio').addEventListener('click', () => {
      handleSpeak(ex.vocab.en, true);
    });

    sessionBody.querySelectorAll('[data-add-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.placedTileUids.push(btn.dataset.addUid);
        renderSessionStep();
      });
    });

    sessionBody.querySelectorAll('[data-remove-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.placedTileUids = session.placedTileUids.filter((u) => u !== btn.dataset.removeUid);
        renderSessionStep();
      });
    });

    renderSessionFooter({
      canCheck: session.placedTileUids.length > 0,
      onCheck: () => {
        const answer = placedTiles.map((t) => t.word.toLowerCase()).join(' ');
        const expected = ex.targetTokens.map((w) => w.toLowerCase()).join(' ');
        const isCorrect = answer === expected;
        finalizeExercise(
          isCorrect,
          ex.vocab,
          `Respuesta correcta: “${ex.vocab.en}”. ${ex.vocab.tip || ''}`,
          placedTiles.map((t) => t.word).join(' ')
        );
        handleSpeak(ex.vocab.en, false);
      }
    });
  } else if (ex.type === 'match') {
    const allMatched = ex.matchedIds.size === ex.pairs.length;

    sessionBody.innerHTML = `
      <span class="exercise-tag">Emparejar pares</span>
      <h3 class="exercise-prompt">Conecta cada frase en inglés con su significado.</h3>
      <div class="match-grid">
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${ex.left
            .map((item) => {
              const matched = ex.matchedIds.has(item.id);
              const selected = ex.selectedLeft === item.id;
              return `<button type="button" class="match-tile ${matched ? 'matched' : selected ? 'selected' : ''}" data-left="${escapeHtml(item.id)}" lang="en" ${matched ? 'disabled' : ''}>${escapeHtml(item.text)}</button>`;
            })
            .join('')}
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${ex.right
            .map((item) => {
              const matched = ex.matchedIds.has(item.id);
              const selected = ex.selectedRight === item.id;
              return `<button type="button" class="match-tile ${matched ? 'matched' : selected ? 'selected' : ''}" data-right="${escapeHtml(item.id)}" ${matched ? 'disabled' : ''}>${escapeHtml(item.text)}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    const tryMatch = () => {
      if (!ex.selectedLeft || !ex.selectedRight) {
        renderSessionStep();
        return;
      }
      if (ex.selectedLeft === ex.selectedRight) {
        const matchedPair = ex.pairs.find((p) => p.id === ex.selectedLeft);
        ex.matchedIds.add(ex.selectedLeft);
        ex.selectedLeft = null;
        ex.selectedRight = null;
        playTone('correct', state.settings.soundEffects);
        if (matchedPair) handleSpeak(matchedPair.en, false);
        if (ex.matchedIds.size === ex.pairs.length) {
          session.checked = true;
          session.correct += 1;
          session.combo += 1;
          session.xpEarned += 10;
          recordXp(state, 10);
          session.feedback = {
            ok: true,
            heading: '¡Excelente conexión!',
            detail: `Completaste todos los pares${ex.mistakes ? ` con ${ex.mistakes} intento${ex.mistakes === 1 ? '' : 's'} extra` : ' sin errores'}.`
          };
        }
        renderSessionStep();
      } else {
        ex.mistakes += 1;
        playTone('wrong', state.settings.soundEffects);
        const lBtn = sessionBody.querySelector(`[data-left="${CSS.escape(ex.selectedLeft)}"]`);
        const rBtn = sessionBody.querySelector(`[data-right="${CSS.escape(ex.selectedRight)}"]`);
        if (lBtn) lBtn.classList.add('wrong');
        if (rBtn) rBtn.classList.add('wrong');
        window.setTimeout(() => {
          ex.selectedLeft = null;
          ex.selectedRight = null;
          if (session) renderSessionStep();
        }, 380);
      }
    };

    sessionBody.querySelectorAll('[data-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ex.selectedLeft = btn.dataset.left;
        const p = ex.pairs.find((x) => x.id === btn.dataset.left);
        if (p) handleSpeak(p.en, false);
        tryMatch();
      });
    });

    sessionBody.querySelectorAll('[data-right]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ex.selectedRight = btn.dataset.right;
        tryMatch();
      });
    });

    if (allMatched && session.checked) {
      sessionFooter.innerHTML = `<button type="button" class="btn btn-success btn-block" id="sessionNextBtn">Continuar →</button>`;
      document.getElementById('sessionNextBtn').addEventListener('click', advanceSessionStep);
    } else {
      sessionFooter.innerHTML = `<p class="divider-text">Emparejados: ${ex.matchedIds.size} / ${ex.pairs.length}</p>`;
    }
  }
}

function renderSessionFooter({ canCheck, onCheck }) {
  if (session.checked) {
    const isOk = sessionFeedback.classList.contains('ok');
    sessionFooter.innerHTML = `<button type="button" class="btn ${isOk ? 'btn-success' : 'btn-primary'} btn-block" id="sessionNextBtn">Continuar →</button>`;
    document.getElementById('sessionNextBtn').addEventListener('click', advanceSessionStep);
  } else {
    sessionFooter.innerHTML = `<button type="button" class="btn btn-primary btn-block" id="sessionCheckBtn" ${canCheck ? '' : 'disabled'}>Comprobar</button>`;
    document.getElementById('sessionCheckBtn').addEventListener('click', onCheck);
  }
}

function finalizeExercise(isCorrect, vocab, detailText, userAnswer = '') {
  session.checked = true;
  session.aiExplain = null;
  session.aiExplainLoading = false;
  recordAnswer(state, vocab.id, isCorrect);
  if (isCorrect) {
    session.correct += 1;
    session.combo += 1;
    const gain = 5 + Math.min(5, session.combo);
    session.xpEarned += gain;
    recordXp(state, gain);
    playTone('correct', state.settings.soundEffects);
    session.feedback = {
      ok: true,
      heading: `¡Correcto! +${gain} XP`,
      detail: detailText,
      vocab,
      userAnswer
    };
  } else {
    session.combo = 0;
    const leftHearts = session.refillHeartsOnFinish ? getHearts(state) : loseHeart(state);
    if (!session.missedVocabIds.includes(vocab.id)) session.missedVocabIds.push(vocab.id);
    playTone('wrong', state.settings.soundEffects);
    session.feedback = {
      ok: false,
      heading:
        leftHearts === 0 && !session.refillHeartsOnFinish
          ? 'Casi... (0 corazones — puedes seguir)'
          : 'Casi... ¡sigue así!',
      detail: detailText,
      vocab,
      userAnswer
    };
  }
  updateHeaderStats();
  renderSessionStep();
}

function advanceSessionStep() {
  if (!session) return;
  session.index += 1;
  session.checked = false;
  session.selectedOptionId = null;
  session.placedTileUids = [];
  session.revealListenText = false;
  session.feedback = null;
  session.aiExplain = null;
  session.aiExplainLoading = false;
  renderSessionStep();
}

function renderSessionSummary() {
  if (!session) return;
  const total = session.exercises.length;
  const accuracy = total ? Math.round((session.correct / total) * 100) : 100;
  if (!session.summaryAwarded) {
    session.summaryAwarded = true;
    recordXp(state, session.bonusXp);
    session.xpEarned += session.bonusXp;
    if (session.lessonId) {
      markLessonCompleted(state, session.lessonId, accuracy);
    }
    if (session.refillHeartsOnFinish) {
      refillHearts(state, MAX_HEARTS);
      toast('¡Corazones recargados al máximo (5/5)!');
    }
    playTone('complete', state.settings.soundEffects);
  }
  updateHeaderStats();

  sessionCounter.textContent = 'Listo';
  sessionProgressFill.style.width = '100%';
  sessionProgressBar.setAttribute('aria-valuenow', '100');
  sessionCombo.textContent = String(session.combo);
  sessionFeedback.hidden = true;

  sessionBody.innerHTML = `
    <div class="summary-hero">
      <div class="summary-emoji" aria-hidden="true">${accuracy >= 80 ? '🎉' : '💪'}</div>
      <h3 class="summary-title">${accuracy >= 80 ? '¡Lección completada!' : '¡Buen entrenamiento!'}</h3>
      <p class="view-subtitle">Completaste <strong>${escapeHtml(session.title)}</strong> y sumaste puntos a tu racha diaria.</p>
      <div class="summary-stats">
        <div class="summary-stat">
          <strong>+${session.xpEarned}</strong>
          <span>XP ganada</span>
        </div>
        <div class="summary-stat">
          <strong>${accuracy}%</strong>
          <span>Precisión</span>
        </div>
        <div class="summary-stat">
          <strong>${getActiveStreak(state)} d</strong>
          <span>Racha</span>
        </div>
      </div>
    </div>
  `;

  sessionFooter.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${
        session.missedVocabIds.length > 0
          ? `<button type="button" class="btn btn-secondary btn-block" id="summaryReviewErrorsBtn">Repasar ${session.missedVocabIds.length} error${session.missedVocabIds.length === 1 ? '' : 'es'}</button>`
          : ''
      }
      <button type="button" class="btn btn-primary btn-block" id="summaryFinishBtn">Volver al inicio</button>
    </div>
  `;

  const revBtn = document.getElementById('summaryReviewErrorsBtn');
  if (revBtn) {
    revBtn.addEventListener('click', () => startPracticeMode('errors'));
  }
  document.getElementById('summaryFinishBtn').addEventListener('click', closeSession);
}

/* ---------- Modals ---------- */
let modalTrigger = null;

function openModal(title, bodyHtml) {
  modalTrigger = document.activeElement;
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHtml;
  modalBackdrop.hidden = false;
  syncOverlayInert();
  document.getElementById('modalCloseBtn').focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  syncOverlayInert();
  if (modalTrigger && typeof modalTrigger.focus === 'function') modalTrigger.focus();
}

function openAddCardModal() {
  openModal(
    'Añadir tarjeta personal',
    `
      <form id="addCardForm" style="display:flex; flex-direction:column; gap:12px;">
        <div class="form-field">
          <label for="newCardEn">Frase o palabra en inglés *</label>
          <input id="newCardEn" class="input-field" type="text" required maxlength="240" placeholder="Ej. Break a leg" />
        </div>
        <div class="form-field">
          <label for="newCardEs">Traducción al español *</label>
          <input id="newCardEs" class="input-field" type="text" required maxlength="240" placeholder="Ej. ¡Mucha suerte!" />
        </div>
        <div class="form-field">
          <label for="newCardExample">Ejemplo opcional (en inglés)</label>
          <input id="newCardExample" class="input-field" type="text" maxlength="240" placeholder="Ej. Break a leg tonight!" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="cancelAddCard">Cancelar</button>
          <button type="submit" class="btn btn-primary btn-sm">Guardar tarjeta</button>
        </div>
      </form>
    `
  );

  document.getElementById('cancelAddCard').addEventListener('click', closeModal);
  document.getElementById('addCardForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const en = document.getElementById('newCardEn').value.trim();
    const es = document.getElementById('newCardEs').value.trim();
    const exampleEn = document.getElementById('newCardExample').value.trim();
    if (!en || !es) return;
    state.customCards.unshift({
      id: `custom-${Date.now()}`,
      lessonId: 'custom',
      en,
      es,
      ipa: '',
      ph: '',
      exampleEn,
      exampleEs: '',
      tip: 'Tarjeta creada por ti.',
      isCustom: true
    });
    persistState();
    cardFilter = 'custom';
    cardIndex = 0;
    cardFlipped = false;
    closeModal();
    toast('Tarjeta guardada en “Mías”.');
    renderCards();
  });
}

function openResetModal() {
  openModal(
    '¿Reiniciar todo el progreso?',
    `
      <p class="view-subtitle" style="margin:0;">
        Se borrarán tu racha, puntos XP, lecciones completadas y tarjetas personales de este dispositivo.
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-sm" id="cancelResetBtn">Cancelar</button>
        <button type="button" class="btn btn-danger btn-sm" id="confirmResetBtn">Sí, reiniciar</button>
      </div>
    `
  );
  document.getElementById('cancelResetBtn').addEventListener('click', closeModal);
  document.getElementById('confirmResetBtn').addEventListener('click', () => {
    state = resetState();
    storageBannerDismissed = false;
    applyTheme();
    closeModal();
    toast('Progreso reiniciado.');
    setTab('home');
  });
}

/* ---------- Global Events & Init ---------- */
bottomNav.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => setTab(btn.dataset.tab));
});

document.getElementById('heartsHeaderBtn').addEventListener('click', openHeartsModal);
document.getElementById('streakHeaderBtn').addEventListener('click', () => setTab('progress'));
document.getElementById('xpHeaderBtn').addEventListener('click', () => setTab('progress'));

// PWA Install prompt lifecycle
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (currentTab === 'home' || currentTab === 'progress') renderCurrentTab();
});

window.addEventListener('appinstalled', () => {
  isAppInstalled = true;
  deferredInstallPrompt = null;
  toast('¡HablaYa instalada en tu dispositivo!');
  renderCurrentTab();
});
document.getElementById('sessionCloseBtn').addEventListener('click', closeSession);
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);

modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!modalBackdrop.hidden) closeModal();
    else if (!sessionOverlay.hidden) closeSession();
    return;
  }

  if (!modalBackdrop.hidden) {
    trapTabKey(e, document.getElementById('modalCard'));
    return;
  }
  if (!sessionOverlay.hidden) {
    trapTabKey(e, sessionOverlay);
  }

  // Number shortcuts 1-4 inside MCQ / Listening exercises
  if (!sessionOverlay.hidden && session && !session.checked) {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const ex = session.exercises[session.index];
    if (ex && (ex.type === 'mcq' || ex.type === 'listen') && /^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (ex.options[idx]) {
        session.selectedOptionId = ex.options[idx].id;
        renderSessionStep();
      }
    }
  }
});

// Load voices asynchronously if browser fires voiceschanged
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    if (currentTab === 'progress') renderProgress();
  };
}

// Register offline service worker (graceful fallback)
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  });
}

// Boot
applyTheme();
renderCurrentTab();
