(() => {
  'use strict';

  const GAME_DURATION = 30_000;
  const BEST_SCORE_KEY = 'color-trap-best-score';
  const LANGUAGE_KEY = 'color-trap-language';
  const colors = [
    { id: 'red' }, { id: 'blue' }, { id: 'green' }, { id: 'yellow' }, { id: 'purple' }
  ];

  const translations = {
    zh: {
      brandEyebrow: 'COLOR TRAP · 反应挑战', brandColor: '颜色', brandTrap: '陷阱', brandName: '颜色陷阱',
      lead: '看字的颜色，不要读字的内容。', 'rules.title': '挑战规则',
      'rules.item1': '判断中央文字的<strong>实际颜色</strong>，而不是它写的颜色。',
      'rules.item2': '30 秒内尽可能答对更多题，答对会延续连击。',
      'rules.item3': '点击颜色按钮，或使用键盘数字键 <strong>1—5</strong>。',
      start: '开始挑战', bestScore: '历史最高分', disclaimer: '这是一款反应小游戏，成绩不代表科学的智力或心理测评。',
      timeLeft: '剩余时间', seconds: '秒', score: '得分', progress: '游戏进度', streak: '连击',
      prompt: '请选择文字的实际颜色', colorPrompt: '颜色题目', colorChoices: '颜色选择',
      tip: '快速作答，保持专注', oneChance: '每题只有一次机会',
      'result.eyebrow': '挑战完成', 'result.titleLead': '漂亮，', 'result.titleAccent': '反应不错。',
      'result.summary': '本局表现已经记录，继续挑战看看能否突破自己。', 'result.score': '本局得分',
      'result.accuracy': '正确率', 'result.best': '最高分', 'result.bestStreak': '最高连击',
      restart: '再玩一次', share: '分享成绩', languageToggle: '切换语言',
      question: '第 {n} 题', correct: '答对了！', correctStreak: '答对了！{n} 连击', wrong: '颜色陷阱！',
      shareOpening: '正在打开分享…', shareOpened: '分享面板已打开', shareCancelled: '分享已取消',
      copyOpening: '正在复制成绩…', copySuccess: '成绩已复制，快去分享给朋友吧！',
      copyFailed: '复制失败，请手动复制成绩内容。', shareFailed: '分享失败，请稍后再试。', noScore: '当前没有可分享的成绩',
      shareText: '《颜色陷阱》30秒挑战\n本局得分：{score} 分\n来挑战一下，看看你能否超过我！\n{url}',
      'colors.red.label': '红色', 'colors.blue.label': '蓝色', 'colors.green.label': '绿色', 'colors.yellow.label': '黄色', 'colors.purple.label': '紫色',
      'colors.red.word': '红', 'colors.blue.word': '蓝', 'colors.green.word': '绿', 'colors.yellow.word': '黄', 'colors.purple.word': '紫',
      pageTitle: '颜色陷阱 · Color Trap', pageDescription: '颜色陷阱：30秒内判断文字的实际颜色。'
    },
    en: {
      brandEyebrow: 'COLOR TRAP · REACTION CHALLENGE', brandColor: 'Color ', brandTrap: 'Trap', brandName: 'Color Trap',
      lead: 'Read the color, not the word.', 'rules.title': 'Challenge rules',
      'rules.item1': 'Choose the word’s <strong>actual color</strong>, not the color it spells.',
      'rules.item2': 'Get as many correct answers as you can in 30 seconds. Keep your streak alive.',
      'rules.item3': 'Tap a color button, or use keyboard keys <strong>1–5</strong>.',
      start: 'Start challenge', bestScore: 'Best score', disclaimer: 'This is a reaction game, not a scientific test of intelligence or psychology.',
      timeLeft: 'Time left', seconds: 'sec', score: 'Score', progress: 'Game progress', streak: 'Streak',
      prompt: 'Choose the word’s actual color', colorPrompt: 'Color prompt', colorChoices: 'Color choices',
      tip: 'Answer quickly and stay focused', oneChance: 'One chance per question',
      'result.eyebrow': 'Challenge complete', 'result.titleLead': 'Nice work, ', 'result.titleAccent': 'great reaction.',
      'result.summary': 'Your result is saved. Play again and see if you can beat your best.', 'result.score': 'Your score',
      'result.accuracy': 'Accuracy', 'result.best': 'Best score', 'result.bestStreak': 'Best streak',
      restart: 'Play again', share: 'Share score', languageToggle: 'Switch language',
      question: 'Question {n}', correct: 'Correct!', correctStreak: 'Correct! {n} streak', wrong: 'Color trap!',
      shareOpening: 'Opening share panel…', shareOpened: 'Share panel opened', shareCancelled: 'Sharing canceled',
      copyOpening: 'Copying score…', copySuccess: 'Score copied—go share it with your friends!',
      copyFailed: 'Copy failed. Please copy the score manually.', shareFailed: 'Sharing failed. Please try again.', noScore: 'There is no score to share yet.',
      shareText: 'Color Trap · 30-second challenge\nMy score: {score}\nThink you can beat me? Give it a try!\n{url}',
      'colors.red.label': 'Red', 'colors.blue.label': 'Blue', 'colors.green.label': 'Green', 'colors.yellow.label': 'Yellow', 'colors.purple.label': 'Purple',
      'colors.red.word': 'RED', 'colors.blue.word': 'BLUE', 'colors.green.word': 'GREEN', 'colors.yellow.word': 'YELLOW', 'colors.purple.word': 'PURPLE',
      pageTitle: 'Color Trap · 30-second reaction game', pageDescription: 'Color Trap: identify the actual color of the word in 30 seconds.'
    }
  };

  const $ = (selector) => document.querySelector(selector);
  const screens = { start: $('#start-screen'), game: $('#game-screen'), result: $('#result-screen') };
  const elements = {
    startBest: $('#start-best'), timer: $('#timer'), progress: $('#progress-bar'), progressTrack: $('.progress-track'),
    score: $('#score'), streak: $('#streak'), questionCount: $('#question-count'), word: $('#color-word'), feedback: $('#feedback'),
    resultScore: $('#result-score'), resultAccuracy: $('#result-accuracy'), resultBest: $('#result-best'), resultStreak: $('#result-streak'),
    shareStatus: $('#share-status'), buttons: [...document.querySelectorAll('.color-button')]
  };
  let state = null;
  let currentLanguage = getInitialLanguage();

  function getInitialLanguage() {
    let savedLanguage = null;
    try { savedLanguage = localStorage.getItem(LANGUAGE_KEY); } catch (error) { savedLanguage = null; }
    if (savedLanguage === 'zh' || savedLanguage === 'en') return savedLanguage;
    return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  function translate(key, variables = {}) {
    let value = translations[currentLanguage][key] || translations.en[key] || key;
    Object.entries(variables).forEach(([name, replacement]) => { value = value.replaceAll(`{${name}}`, String(replacement)); });
    return value;
  }

  function renderFeedback() {
    if (!state?.lastFeedback) { elements.feedback.textContent = ''; elements.feedback.className = 'feedback'; return; }
    const { correct, streak } = state.lastFeedback;
    elements.feedback.textContent = correct && streak > 1 ? translate('correctStreak', { n: streak }) : translate(correct ? 'correct' : 'wrong');
    elements.feedback.className = `feedback ${correct ? 'correct' : 'wrong'}`;
  }

  function renderCurrentQuestion() {
    if (!state?.wordId) return;
    elements.word.textContent = translate(`colors.${state.wordId}.word`);
    elements.word.setAttribute('aria-label', translate('colorPrompt'));
    elements.questionCount.textContent = translate('question', { n: state.question });
  }

  function setLanguage(language) {
    currentLanguage = language === 'zh' ? 'zh' : 'en';
    try { localStorage.setItem(LANGUAGE_KEY, currentLanguage); } catch (error) { /* Continue without persistence. */ }
    const dictionary = translations[currentLanguage];
    document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
    document.title = dictionary.pageTitle;
    $('#page-description').setAttribute('content', dictionary.pageDescription);
    document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = translate(element.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((element) => { element.innerHTML = translate(element.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', translate(element.dataset.i18nAria)); });
    document.querySelectorAll('[data-color-label]').forEach((element) => { element.textContent = translate(`colors.${element.dataset.colorLabel}.label`); });
    const toggle = $('#language-toggle');
    toggle.textContent = currentLanguage === 'zh' ? 'EN' : '中文';
    toggle.setAttribute('aria-label', translate('languageToggle'));
    renderCurrentQuestion();
    renderFeedback();
    elements.shareStatus.textContent = '';
  }

  const readBest = () => Number.parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10) || 0;
  const saveBest = (score) => { const best = Math.max(readBest(), score); localStorage.setItem(BEST_SCORE_KEY, String(best)); return best; };
  const showScreen = (screen) => Object.values(screens).forEach((item) => { item.hidden = item !== screen; });
  const randomItem = (list) => list[Math.floor(Math.random() * list.length)];

  function newQuestion() {
    if (!state || state.finished) return;
    const word = randomItem(colors);
    const actual = randomItem(colors);
    state.answer = actual.id;
    state.wordId = word.id;
    state.question += 1;
    state.locked = false;
    elements.word.textContent = translate(`colors.${word.id}.word`);
    // Use a fixed accessible palette for the word color.
    elements.word.style.color = ({ red: '#ff5d67', blue: '#5c9cff', green: '#67e48e', yellow: '#f5d36b', purple: '#b28cff' })[actual.id];
    elements.word.classList.remove('pop');
    void elements.word.offsetWidth;
    elements.word.classList.add('pop');
    elements.questionCount.textContent = translate('question', { n: state.question });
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
    state = { score: 0, streak: 0, bestStreak: 0, question: 0, correct: 0, answered: 0, locked: true, finished: false, answer: null, wordId: null, lastFeedback: null, endAt: performance.now() + GAME_DURATION, rafId: null, nextTimer: null };
    elements.score.textContent = '0'; elements.streak.textContent = '0'; elements.feedback.textContent = ''; elements.feedback.className = 'feedback';
    elements.shareStatus.textContent = ''; elements.buttons.forEach((button) => { button.disabled = false; button.classList.remove('selected'); });
    showScreen(screens.game); newQuestion(); updateTimer();
  }

  function answer(colorId) {
    if (!state || state.finished || state.locked || performance.now() >= state.endAt) return;
    state.locked = true;
    state.answered += 1;
    const isCorrect = colorId === state.answer;
    if (isCorrect) { state.score += 1; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak); }
    else { state.streak = 0; }
    state.lastFeedback = { correct: isCorrect, streak: state.streak };
    renderFeedback();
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
    if (!state) { showShareStatus(translate('noScore'), true); return; }
    const text = translate('shareText', { score: state.score, url: window.location.href });
    try {
      if (canUseNativeShare()) {
        try {
          showShareStatus(translate('shareOpening'));
          await navigator.share({ title: translate('pageTitle'), text, url: window.location.href });
          showShareStatus(translate('shareOpened'));
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') {
            showShareStatus(translate('shareCancelled'));
            return;
          }
          // A rejected native share can still be copied below.
        }
      }

      showShareStatus(translate('copyOpening'));
      if (await copyShareText(text)) {
        showShareStatus(translate('copySuccess'));
      } else {
        showShareStatus(translate('copyFailed'), true);
      }
    } catch (error) {
      showShareStatus(translate('shareFailed'), true);
    }
  }

  $('#start-button').addEventListener('click', startGame); $('#restart-button').addEventListener('click', startGame); $('#share-button').addEventListener('click', shareResult);
  $('#language-toggle').addEventListener('click', () => setLanguage(currentLanguage === 'zh' ? 'en' : 'zh'));
  elements.buttons.forEach((button) => button.addEventListener('click', () => answer(button.dataset.color)));
  document.addEventListener('keydown', (event) => { if (!state || state.finished || screens.game.hidden) return; const index = Number(event.key) - 1; if (index >= 0 && index < colors.length) answer(colors[index].id); });
  setLanguage(currentLanguage);
  elements.startBest.textContent = String(readBest());
})();
