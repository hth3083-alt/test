const panel = document.querySelector(".timer-panel");
const timerImage = document.querySelector("#timerImage");
const timeDisplay = document.querySelector("#timeDisplay");
const progressFill = document.querySelector("#progressFill");
const statusText = document.querySelector("#statusText");
const minutesInput = document.querySelector("#minutesInput");
const secondsInput = document.querySelector("#secondsInput");
const timeForm = document.querySelector("#timeForm");
const startPauseButton = document.querySelector("#startPauseButton");
const resetButton = document.querySelector("#resetButton");
const presetButtons = document.querySelectorAll("[data-minutes], [data-seconds]");
const readyImage = "assets/timer-ready.svg";
const doneImage = "assets/timer-done.svg";

let initialSeconds = 5 * 60;
let remainingSeconds = initialSeconds;
let timerId = null;
let expectedEndTime = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function setStatus(text) {
  statusText.textContent = text;
}

function render() {
  timeDisplay.textContent = formatTime(remainingSeconds);

  const ratio = initialSeconds === 0 ? 0 : remainingSeconds / initialSeconds;
  progressFill.style.transform = `scaleX(${clamp(ratio, 0, 1)})`;

  minutesInput.value = Math.floor(remainingSeconds / 60);
  secondsInput.value = remainingSeconds % 60;
  panel.classList.toggle("is-finished", remainingSeconds === 0);

  const isFinished = remainingSeconds === 0;
  timerImage.src = isFinished ? doneImage : readyImage;
  timerImage.alt = isFinished ? "타이머 완료 이미지" : "타이머 대기 이미지";
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  startPauseButton.textContent = "시작";
}

function finishTimer() {
  remainingSeconds = 0;
  stopTimer();
  setStatus("완료");
  render();
  playDoneSound();
}

function tick() {
  remainingSeconds = Math.max(0, Math.ceil((expectedEndTime - Date.now()) / 1000));

  if (remainingSeconds <= 0) {
    finishTimer();
    return;
  }

  render();
}

function startTimer() {
  if (remainingSeconds <= 0) {
    remainingSeconds = initialSeconds;
  }

  if (remainingSeconds <= 0) {
    return;
  }

  expectedEndTime = Date.now() + remainingSeconds * 1000;
  timerId = setInterval(tick, 250);
  startPauseButton.textContent = "일시정지";
  setStatus("진행 중");
  panel.classList.remove("is-finished");
  render();
}

function pauseTimer() {
  tick();
  stopTimer();
  setStatus("일시정지");
}

function setDuration(totalSeconds) {
  stopTimer();
  initialSeconds = clamp(totalSeconds, 0, 999 * 60 + 59);
  remainingSeconds = initialSeconds;
  setStatus("대기 중");
  render();
}

function readFormSeconds() {
  const minutes = clamp(Number.parseInt(minutesInput.value, 10) || 0, 0, 999);
  const seconds = clamp(Number.parseInt(secondsInput.value, 10) || 0, 0, 59);
  return minutes * 60 + seconds;
}

function playDoneSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    return;
  }

  const audioContext = new AudioContext();
  const now = audioContext.currentTime;
  const notes = [660, 880, 990];

  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = now + index * 0.14;

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);

    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.14);
  });
}

timeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setDuration(readFormSeconds());
});

startPauseButton.addEventListener("click", () => {
  if (timerId) {
    pauseTimer();
    return;
  }

  startTimer();
});

resetButton.addEventListener("click", () => {
  setDuration(initialSeconds);
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const duration = button.dataset.seconds
      ? Number(button.dataset.seconds)
      : Number(button.dataset.minutes) * 60;

    setDuration(duration);
  });
});

render();
