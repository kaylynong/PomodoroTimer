const STORAGE_KEY = 'pomodoroSessionCount';

const state = {
  sessionType: 'work',
  timeRemaining: 25 * 60,
  totalTime: 25 * 60,
  isRunning: false,
  sessionCount: 0,
  intervalId: null
};

let audioContext = null;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getSoundContext() {
  if (audioContext) {
    return audioContext;
  }

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  return audioContext;
}

function loadSessionCount() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  const parsed = parseInt(stored, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function saveSessionCount() {
  window.localStorage.setItem(STORAGE_KEY, String(state.sessionCount));
}

function updateSessionCount() {
  const sessionCountElement = document.getElementById('sessionCount');
  if (sessionCountElement) {
    sessionCountElement.textContent = String(state.sessionCount);
  }
}

function updateControlStates() {
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const isPaused = !state.isRunning && state.intervalId === null && state.timeRemaining > 0 && state.timeRemaining < state.totalTime;
  const canStart = !state.isRunning && !isPaused;
  const canPause = state.isRunning;
  const canResume = isPaused;

  if (startBtn) {
    startBtn.disabled = !canStart;
  }

  if (pauseBtn) {
    pauseBtn.disabled = !canPause;
  }

  if (resumeBtn) {
    resumeBtn.disabled = !canResume;
  }
}

function initEventListeners() {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (state.isRunning) {
        pauseTimer();
      } else if (state.intervalId === null && state.timeRemaining > 0 && state.timeRemaining < state.totalTime) {
        resumeTimer();
      } else {
        startTimer();
      }
    }

    if (event.key.toLowerCase() === 'r') {
      event.preventDefault();
      resetTimer();
    }
  });
}

function playNotification() {
  const context = getSoundContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const duration = 0.3;

  oscillator.type = 'sine';
  oscillator.frequency.value = 800;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.01);
  gain.gain.linearRampToValueAtTime(0, now + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(now);
  oscillator.stop(now + duration);
}

function runTimerTick() {
  if (state.timeRemaining > 0) {
    state.timeRemaining -= 1;
    updateDisplay();
  }

  if (state.timeRemaining <= 0) {
    state.timeRemaining = 0;
    updateDisplay();
    transitionSession();
  }
}

function startTimer() {
  if (state.isRunning || state.intervalId !== null) {
    return;
  }

  // Ensure AudioContext is resumed on this user gesture so sounds can play later
  try {
    getSoundContext().resume().catch(() => {});
  } catch (e) {
    // no-op
  }

  state.isRunning = true;
  state.intervalId = window.setInterval(runTimerTick, 1000);
  updateControlStates();
}

function pauseTimer() {
  if (state.intervalId !== null) {
    window.clearInterval(state.intervalId);
    state.intervalId = null;
  }

  state.isRunning = false;
  updateControlStates();
}

function resumeTimer() {
  if (state.isRunning || state.intervalId !== null) {
    return;
  }

  // Ensure AudioContext is resumed on this user gesture as well
  try {
    getSoundContext().resume().catch(() => {});
  } catch (e) {
    // no-op
  }

  startTimer();
}

function resetTimer() {
  pauseTimer();
  state.timeRemaining = state.totalTime;
  updateDisplay();
  updateControlStates();
}

function transitionSession() {
  playNotification();
  pauseTimer();

  if (state.sessionType === 'work') {
    state.sessionType = 'break';
    state.totalTime = 5 * 60;
    state.sessionCount += 1;
    saveSessionCount();
    updateSessionCount();
    // Visual and screen-reader announcement for completed work session
    try {
      const root = document.documentElement;
      root.classList.add('session-complete');
      setTimeout(() => root.classList.remove('session-complete'), 1000);
      const sr = document.getElementById('srAnnounce');
      if (sr) sr.textContent = 'Work session completed.';
    } catch (e) {
      // no-op
    }
  } else {
    state.sessionType = 'work';
    state.totalTime = 25 * 60;
  }

  state.timeRemaining = state.totalTime;
  updateDisplay();
  updateControlStates();
}

function updateProgress() {
  const progressCircle = document.getElementById('progressCircle');
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = state.totalTime > 0 ? (state.totalTime - state.timeRemaining) / state.totalTime : 0;
  const dashOffset = circumference * (1 - progress);

  if (progressCircle) {
    progressCircle.style.strokeDasharray = `${circumference}`;
    progressCircle.style.strokeDashoffset = `${dashOffset}`;
  }
}

function updateDisplay() {
  const timerDisplay = document.getElementById('timerDisplay');
  const sessionLabel = document.getElementById('sessionLabel');
  const root = document.documentElement;

  if (timerDisplay) {
    timerDisplay.textContent = formatTime(state.timeRemaining);
  }

  if (sessionLabel) {
    sessionLabel.textContent = state.sessionType === 'break' ? 'Break' : 'Work';
  }

  if (root) {
    root.classList.toggle('break', state.sessionType === 'break');
    root.classList.toggle('work', state.sessionType === 'work');
  }

  updateProgress();
  updateControlStates();
}

function init() {
  state.sessionCount = loadSessionCount();

  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const resetBtn = document.getElementById('resetBtn');

  if (startBtn) {
    startBtn.addEventListener('click', startTimer);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', pauseTimer);
  }

  if (resumeBtn) {
    resumeBtn.addEventListener('click', resumeTimer);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetTimer);
  }

  initEventListeners();
  updateSessionCount();
  updateDisplay();
}

window.addEventListener('DOMContentLoaded', init);

export { state, formatTime, startTimer, pauseTimer, resumeTimer, resetTimer, transitionSession, updateDisplay };

// Test helpers (exposed for automated verification only)
if (typeof window !== 'undefined') {
  window.__testHelpers = {
    triggerTransition: () => {
      try {
        transitionSession();
        return true;
      } catch (e) {
        return false;
      }
    },
    setTimeRemaining: (s) => {
      try {
        state.timeRemaining = Number(s) || 0;
        updateDisplay();
        return true;
      } catch (e) {
        return false;
      }
    }
  };
}