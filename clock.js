(() => {
  "use strict";

  const nav = document.querySelector(".nav-list");
  const main = document.querySelector("main");
  if (!nav || !main) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "nav-button";
  button.dataset.tool = "clock-timer";
  button.setAttribute("aria-controls", "clock-timer");
  button.innerHTML = '<span class="nav-icon" aria-hidden="true">◷</span> Clock / Timer';
  nav.append(button);

  const section = document.createElement("section");
  section.className = "tool-view";
  section.id = "clock-timer";
  section.setAttribute("aria-labelledby", "clock-heading");
  section.hidden = true;
  section.innerHTML = `
    <header class="page-heading">
      <p class="eyebrow">Time tool</p>
      <h1 id="clock-heading" tabindex="-1">Clock / Timer</h1>
      <p class="description">Check your local time, run a stopwatch, or set a countdown.</p>
    </header>
    <div class="tool-panel clock-panel">
      <section class="clock-card" aria-labelledby="local-time-heading">
        <h2 id="local-time-heading">Local time</h2>
        <p class="clock-face" id="local-time" aria-label="Current local time"></p>
        <p class="clock-date" id="local-date"></p>
      </section>
      <div class="clock-tools">
        <section class="clock-card" aria-labelledby="stopwatch-heading">
          <h2 id="stopwatch-heading">Stopwatch</h2>
          <p class="clock-face clock-small" id="stopwatch-display" role="timer">00:00.0</p>
          <div class="clock-actions">
            <button class="solve-button" id="stopwatch-toggle" type="button">Start</button>
            <button class="example-button" id="stopwatch-reset" type="button">Reset</button>
          </div>
          <p class="clock-status" id="stopwatch-status" role="status" aria-live="polite"></p>
        </section>
        <section class="clock-card" aria-labelledby="countdown-heading">
          <h2 id="countdown-heading">Countdown timer</h2>
          <div class="timer-fields" role="group" aria-label="Timer duration">
            <label><span>Hours</span><input class="clock-time-input" id="timer-hours" type="number" min="0" max="99" value="0" inputmode="numeric"></label>
            <label><span>Minutes</span><input class="clock-time-input" id="timer-minutes" type="number" min="0" max="59" value="5" inputmode="numeric"></label>
            <label><span>Seconds</span><input class="clock-time-input" id="timer-seconds" type="number" min="0" max="59" value="0" inputmode="numeric"></label>
          </div>
          <p class="clock-face clock-small" id="timer-display" role="timer">05:00</p>
          <div class="clock-actions">
            <button class="solve-button" id="timer-toggle" type="button">Start timer</button>
            <button class="example-button" id="timer-reset" type="button">Reset</button>
          </div>
          <p class="clock-status" id="timer-status" role="status" aria-live="polite"></p>
        </section>
      </div>
    </div>
  `;

  const styles = document.createElement("style");
  styles.textContent = `
    .clock-panel { display: grid; gap: 18px; }
    .clock-card {
      min-width: 0;
      padding: 20px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: #fcfcfe;
    }
    .clock-card h2 { margin: 0; font-size: 15px; }
    .clock-face {
      margin: 16px 0 4px;
      font-variant-numeric: tabular-nums;
      font-size: clamp(38px, 8vw, 64px);
      font-weight: 750;
      letter-spacing: -.055em;
      line-height: 1.1;
    }
    .clock-small { font-size: clamp(34px, 6vw, 48px); }
    .clock-date, .clock-status { min-height: 1.5em; margin: 8px 0 0; color: var(--muted); }
    .clock-tools { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .clock-actions { display: flex; flex-wrap: wrap; gap: 9px; }
    .clock-actions .solve-button, .clock-actions .example-button { margin-top: 10px; }
    .timer-fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 16px; }
    .timer-fields label { min-width: 0; color: var(--muted); font-size: 12px; }
    .timer-fields label span { display: block; margin-bottom: 6px; }
    .clock-time-input {
      width: 100%;
      min-width: 0;
      min-height: 44px;
      padding: 9px 10px;
      border: 1px solid var(--line);
      border-radius: 9px;
      color: var(--ink);
      background: white;
    }
    .clock-time-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgb(101 88 232 / 12%); }
    @media (max-width: 700px) { .clock-tools { grid-template-columns: 1fr; } }
  `;
  document.head.append(styles);
  main.append(section);

  const allToolViews = () => [...document.querySelectorAll(".tool-view")];
  const allNavButtons = () => [...document.querySelectorAll(".nav-button")];

  function openClock() {
    allNavButtons().forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    allToolViews().forEach(view => {
      view.hidden = view !== section;
    });
    document.title = "Clock / Timer · Toolbox";
    section.querySelector("h1").focus();
  }

  button.addEventListener("click", openClock);

  document.querySelectorAll(".nav-button").forEach(item => {
    if (item === button) return;
    item.addEventListener("click", () => {
      section.hidden = true;
    });
  });

  const localTime = document.getElementById("local-time");
  const localDate = document.getElementById("local-date");

  function updateClock() {
    const now = new Date();
    localTime.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    }).format(now);
    localDate.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);
  }

  const stopwatchDisplay = document.getElementById("stopwatch-display");
  const stopwatchToggle = document.getElementById("stopwatch-toggle");
  const stopwatchStatus = document.getElementById("stopwatch-status");
  let stopwatchElapsed = 0;
  let stopwatchStartedAt = 0;
  let stopwatchRunning = false;

  function formatStopwatch(milliseconds) {
    const tenths = Math.floor(milliseconds / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = Math.floor(tenths / 10) % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths % 10}`;
  }

  function renderStopwatch() {
    const elapsed = stopwatchElapsed
      + (stopwatchRunning ? performance.now() - stopwatchStartedAt : 0);
    stopwatchDisplay.textContent = formatStopwatch(elapsed);
  }

  stopwatchToggle.addEventListener("click", () => {
    if (stopwatchRunning) {
      stopwatchElapsed += performance.now() - stopwatchStartedAt;
      stopwatchRunning = false;
      stopwatchToggle.textContent = "Resume";
      stopwatchStatus.textContent = "Stopwatch paused.";
    } else {
      stopwatchStartedAt = performance.now();
      stopwatchRunning = true;
      stopwatchToggle.textContent = "Pause";
      stopwatchStatus.textContent = "Stopwatch running.";
    }
    renderStopwatch();
  });

  document.getElementById("stopwatch-reset").addEventListener("click", () => {
    stopwatchElapsed = 0;
    stopwatchRunning = false;
    stopwatchToggle.textContent = "Start";
    stopwatchStatus.textContent = "Stopwatch reset.";
    renderStopwatch();
  });

  const hoursInput = document.getElementById("timer-hours");
  const minutesInput = document.getElementById("timer-minutes");
  const secondsInput = document.getElementById("timer-seconds");
  const timerDisplay = document.getElementById("timer-display");
  const timerToggle = document.getElementById("timer-toggle");
  const timerStatus = document.getElementById("timer-status");

  let timerRemaining = 0;
  let timerDeadline = 0;
  let timerRunning = false;
  let timerFinished = false;

  function readDuration() {
    const hours = Number(hoursInput.value);
    const minutes = Number(minutesInput.value);
    const seconds = Number(secondsInput.value);
    if (![hours, minutes, seconds].every(Number.isInteger)
      || hours < 0 || hours > 99 || minutes < 0 || minutes > 59
      || seconds < 0 || seconds > 59) {
      return null;
    }
    const total = hours * 3600 + minutes * 60 + seconds;
    return total > 0 ? total * 1000 : null;
  }

  function formatCountdown(milliseconds) {
    const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function getTimerRemaining() {
    return timerRunning ? Math.max(0, timerDeadline - performance.now()) : timerRemaining;
  }

  function renderTimer() {
    timerDisplay.textContent = formatCountdown(getTimerRemaining());
  }

  function finishTimer() {
    timerRunning = false;
    timerRemaining = 0;
    timerFinished = true;
    timerToggle.textContent = "Start timer";
    timerStatus.textContent = "Time is up.";
    renderTimer();
  }

  timerToggle.addEventListener("click", () => {
    if (timerRunning) {
      timerRemaining = getTimerRemaining();
      timerRunning = false;
      timerToggle.textContent = "Resume";
      timerStatus.textContent = "Timer paused.";
      renderTimer();
      return;
    }

    if (timerFinished || timerRemaining <= 0) {
      const duration = readDuration();
      if (duration === null) {
        timerStatus.textContent = "Enter a duration greater than zero. Minutes and seconds must be 0–59.";
        return;
      }
      timerRemaining = duration;
      timerFinished = false;
    }

    timerDeadline = performance.now() + timerRemaining;
    timerRunning = true;
    timerToggle.textContent = "Pause";
    timerStatus.textContent = "Timer running.";
    renderTimer();
  });

  function resetTimer() {
    timerRunning = false;
    timerFinished = false;
    timerToggle.textContent = "Start timer";
    timerStatus.textContent = "";
    const duration = readDuration();
    timerRemaining = duration || 0;
    renderTimer();
  }

  document.getElementById("timer-reset").addEventListener("click", resetTimer);
  [hoursInput, minutesInput, secondsInput].forEach(input => {
    input.addEventListener("input", () => {
      if (!timerRunning) resetTimer();
    });
  });

  updateClock();
  renderStopwatch();
  renderTimer();

  window.setInterval(() => {
    updateClock();
    if (stopwatchRunning) renderStopwatch();
    if (timerRunning) {
      if (getTimerRemaining() <= 0) finishTimer();
      else renderTimer();
    }
  }, 100);
})();
