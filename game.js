(() => {
  'use strict';

  const GAME_DURATION = 30_000;
  const BEST_SCORE_KEY = 'color-trap-best-score';
  const colors = [
    { id: 'red', label: '红色', word: '红' },
    { id: 'blue', label: '蓝色', word: '蓝' },
    { id: 'green', label: '绿色', word: '绿' },
    { id: 'yellow', label: '黄色', word: '黄' },
    { id: 'purple', label: '紫色', word: '紫' }
  ];

  const $ = (selector) => document.querySelector(selector);
  const screens = { start: $('#start-screen'), game: $('#game-screen'), result: $('#result-screen') };
  const elements = {
    startBest: $('#start-best'), timer: $('#timer'), progress: $('#progress-bar'), progressTrack: $('.progress-track'),
    score: $('#score'), streak: $('#streak'), questionCount: $('#question-count'), word: $('#color-word'), feedback: $('#feedback'),
    resultScore: $('#result-score'), resultAccuracy: $('#result-accuracy'), resultBest: $('#result-best'), resultStreak: $('#result-streak'),
    shareStatus: $('#share-status'), buttons: [...document.querySelectorAll('.color-button')]
  };
  let state = null;

  const readBest = () => Number.parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10) || 0;
  const saveBest = (score) => { const best = Math.max(readBest(), score); localStorage.setItem(BEST_SCORE_KEY, String(best)); return best; };
  const showScreen = (screen) => Object.values(screens).forEach((item) => { item.hidden = item !== screen; });
  const randomItem = (list) => list[Math.floor(Math.random() * list.length)];

  function newQuestion() {
    if (!state || state.finished) return;
    const word = randomItem(colors);
    const actual = randomItem(colors);
    state.answer = actual.id;
    state.question += 1;
    state.locked = false;
    elements.word.textContent = word.word;
    // Use a fixed accessible palette for the word color.
    elements.word.style.color = ({ red: '#ff5d67', blue: '#5c9cff', green: '#67e48e', yellow: '#f5d36b', purple: '#b28cff' })[actual.id];
    elements.word.classList.remove('pop');
    void elements.word.offsetWidth;
    elements.word.classList.add('pop');
    elements.questionCount.textContent = `第 ${state.question} 题`;
  }

  function updateTimer(now = performance.now()) {
    if (!state || state.finished) return;
    const remaining = Math.max(0, state.endAt - now);
    const seconds = remaining / 1000;
    elements.timer.textContent = seconds.toFixed(1);
    elements.progress.style.width = `${(remaining / GAME_DURATION) * 100}%`;
    elements.progressTrack.setAttribute('aria-valuenow', seconds.toFixed(1));
    if (remaining <= 0) { finishGame(); return; }
    state.rafId = requestAnimationFrame(updateTimer);
  }

  function startGame() {
    if (state?.rafId) cancelAnimationFrame(state.rafId);
    state = { score: 0, streak: 0, bestStreak: 0, question: 0, correct: 0, answered: 0, locked: true, finished: false, answer: null, endAt: performance.now() + GAME_DURATION, rafId: null, nextTimer: null };
    elements.score.textContent = '0'; elements.streak.textContent = '0'; elements.feedback.textContent = ''; elements.feedback.className = 'feedback';
    elements.shareStatus.textContent = ''; elements.buttons.forEach((button) => { button.disabled = false; button.classList.remove('selected'); });
    showScreen(screens.game); newQuestion(); updateTimer();
  }

  function answer(colorId) {
    if (!state || state.finished || state.locked || performance.now() >= state.endAt) return;
    state.locked = true;
    state.answered += 1;
    const isCorrect = colorId === state.answer;
    if (isCorrect) { state.score += 1; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak); elements.feedback.textContent = state.streak > 1 ? `答对了！${state.streak} 连击` : '答对了！'; elements.feedback.className = 'feedback correct'; }
    else { state.streak = 0; elements.feedback.textContent = '颜色陷阱！'; elements.feedback.className = 'feedback wrong'; }
    elements.score.textContent = String(state.score); elements.streak.textContent = String(state.streak);
    elements.buttons.forEach((button) => { button.disabled = true; });
    // Keep the controls locked briefly so a physical double-tap cannot score twice.
    state.nextTimer = window.setTimeout(() => { if (!state.finished && performance.now() < state.endAt) { elements.buttons.forEach((button) => { button.disabled = false; }); newQuestion(); } }, 220);
  }

  function finishGame() {
    if (!state || state.finished) return;
    state.finished = true; state.locked = true;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (state.nextTimer) clearTimeout(state.nextTimer);
    elements.buttons.forEach((button) => { button.disabled = true; });
    const best = saveBest(state.score); const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
    elements.resultScore.textContent = String(state.score); elements.resultAccuracy.textContent = `${accuracy}%`; elements.resultBest.textContent = String(best); elements.resultStreak.textContent = String(state.bestStreak);
    showScreen(screens.result);
  }

  const showShareStatus = (message, isError = false) => {
    elements.shareStatus.textContent = message;
    elements.shareStatus.className = `share-status${isError ? ' share-status-error' : ''}`;
  };

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    let copied = false;
    try {
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      copied = typeof document.execCommand === 'function' && document.execCommand('copy');
    } catch (error) {
      copied = false;
    } finally {
      textarea.remove();
    }
    return copied;
  }

  async function copyShareText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // Fall through to the legacy copy path when permission or browser support fails.
    }
    try {
      return legacyCopy(text);
    } catch (error) {
      return false;
    }
  }

  function canUseNativeShare() {
    const mobileUserAgent = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const desktopModeTablet = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    const isMobileBrowser = mobileUserAgent || desktopModeTablet || navigator.userAgentData?.mobile === true;
    return window.location.protocol !== 'file:'
      && window.isSecureContext === true
      && isMobileBrowser
      && typeof navigator.share === 'function';
  }

  async function shareResult() {
    if (!state) { showShareStatus('当前没有可分享的成绩', true); return; }
    const text = `《颜色陷阱》30秒挑战\n本局得分：${state.score} 分\n来挑战一下，看看你能否超过我！\n${window.location.href}`;
    try {
      if (canUseNativeShare()) {
        try {
          showShareStatus('正在打开分享…');
          await navigator.share({ title: '颜色陷阱 · Color Trap', text, url: window.location.href });
          showShareStatus('分享面板已打开');
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') {
            showShareStatus('分享已取消');
            return;
          }
          // A rejected native share can still be copied below.
        }
      }

      showShareStatus('正在复制成绩…');
      if (await copyShareText(text)) {
        showShareStatus('成绩已复制，快去分享给朋友吧！');
      } else {
        showShareStatus('复制失败，请手动复制成绩内容。', true);
      }
    } catch (error) {
      showShareStatus('分享失败，请稍后再试。', true);
    }
  }

  $('#start-button').addEventListener('click', startGame); $('#restart-button').addEventListener('click', startGame); $('#share-button').addEventListener('click', shareResult);
  elements.buttons.forEach((button) => button.addEventListener('click', () => answer(button.dataset.color)));
  document.addEventListener('keydown', (event) => { if (!state || state.finished || screens.game.hidden) return; const index = Number(event.key) - 1; if (index >= 0 && index < colors.length) answer(colors[index].id); });
  elements.startBest.textContent = String(readBest());
})();
