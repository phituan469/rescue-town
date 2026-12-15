import { AREAS, MISSIONS, missionById } from "./missions.js";
import {
  TASKS,
  MODES,
  state,
  save,
  addTask,
  finishTask,
  openPractice,
  readyRuns,
  taskByType,
  ensureDay,
  canParade,
  paradeKey,
  cannotSave,
} from "./state.js";
import { art, animal, prop, picture, tree, house, COLORS } from "./game/art.js";
import { createGame } from "./game/engine.js";

const $ = (selector) => document.querySelector(selector);
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const icons = {
  gear: '<path d="m10 3-1 3-3 1-3-1-2 4 3 2v3l-2 2 2 4 3-1 3 1 1 3h4l1-3 3-1 3 1 2-4-3-2v-3l3-2-2-4-3 1-3-1-1-3Z"/><circle cx="12" cy="13" r="3"/>',
  close: '<path d="m7 7 10 10M17 7 7 17"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
  check: '<path d="m6 12 4 4 8-9"/>',
  play: '<path d="m9 6 9 6-9 6Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.play}</svg>`;
let game = null,
  audio = null,
  toastTimer = null,
  parentHold = null,
  parentOpened = false;

function narrate(message) {
  if (!state.preferences.sound || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-GB";
    utterance.rate = 0.88;
    utterance.pitch = 1.1;
    utterance.volume = 0.85;
    speechSynthesis.speak(utterance);
  } catch {
    /* Written and illustrated prompts stay available. */
  }
}

function sound(type = "pop") {
  if (!state.preferences.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const notes =
      type === "success"
        ? [523, 659, 784, 1047]
        : type === "happy"
          ? [587, 784, 659]
          : type === "hello"
            ? [392, 523]
            : type === "select"
              ? [350]
              : [660, 880];
    notes.forEach((frequency, index) => {
      const oscillator = audio.createOscillator(),
        gain = audio.createGain(),
        start = audio.currentTime + index * 0.11;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.25);
    });
  } catch {
    /* Touch feedback and visual rewards also work on silent devices. */
  }
}
function toast(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  $("#toast").hidden = false;
  toastTimer = setTimeout(() => ($("#toast").hidden = true), 3200);
}
function showStorageWarning() {
  if (cannotSave())
    toast("This browser could not save your progress. Keep this tab open.");
}

function townMap() {
  const helped = (area) =>
    state.completed.filter((id) => missionById(id).area === area).length;
  return `<svg class="town-map" viewBox="0 0 900 705" role="group" aria-label="Rescue Town. Choose a neighborhood to see its missions.">
    <defs><pattern id="water-lines" width="75" height="35" patternUnits="userSpaceOnUse"><path d="M12 20h26" stroke="#bfdfdb" stroke-width="3" stroke-linecap="round"/></pattern></defs>
    <path d="M49 110Q90 39 233 73Q341 12 474 65Q644 2 779 90Q887 123 852 265Q917 370 835 462Q907 591 773 645Q621 720 464 661Q261 722 152 630Q15 611 66 468Q-2 341 61 246Q20 173 49 110Z" fill="#e4ebd5"/>
    <path d="M100 265Q275 336 390 247Q505 159 671 266Q835 367 688 440Q571 502 416 449Q289 400 216 503Q170 575 367 599Q553 632 711 539" fill="none" stroke="#ccd5bb" stroke-width="65" stroke-linecap="round"/>
    <path d="M100 265Q275 336 390 247Q505 159 671 266Q835 367 688 440Q571 502 416 449Q289 400 216 503Q170 575 367 599Q553 632 711 539" fill="none" stroke="#faf3d9" stroke-width="49" stroke-linecap="round"/>
    <path d="M100 265Q275 336 390 247Q505 159 671 266Q835 367 688 440Q571 502 416 449Q289 400 216 503Q170 575 367 599Q553 632 711 539" fill="none" stroke="#d2c7a5" stroke-width="2.5" stroke-dasharray="8 15" stroke-linecap="round"/>
    <path d="M49 461Q115 418 189 455Q273 497 207 585Q131 650 50 570Z" fill="#a1c9c8"/><path d="M49 461Q115 418 189 455Q273 497 207 585Q131 650 50 570Z" fill="url(#water-lines)"/>
    ${[
      [85, 175, 0.7],
      [270, 129, 0.85],
      [610, 147, 0.9],
      [823, 321, 0.8],
      [340, 391, 0.7],
      [608, 602, 0.8],
      [289, 588, 0.6],
      [797, 598, 0.7],
      [80, 405, 0.7],
    ]
      .map((args) => tree(...args))
      .join("")}
    ${house(117, 223, 125, "#e5bc8d", "#c78b6a")}${house(369, 198, 148, "#e7b49a", "#b97157", "RESCUE")}${house(652, 207, 115, "#e7ca89", "#bc9865")}
    ${house(89, 381, 115, "#d6b7cb", "#a48ba9", "CARE")}${house(415, 345, 130, "#cfbc9a", "#9ba58a")}
    <g transform="translate(690 344)"><path d="M-20 25V-35H65v60M22-35v42" fill="none" stroke="#ae9570" stroke-width="6"/><rect x="7" y="8" width="31" height="7" rx="3" fill="#dca569"/><path d="M55-35 99 25h-36" fill="none" stroke="#b5bd9d" stroke-width="9"/></g>
    <g transform="translate(710 550)">${house(-50, 12, 115, "#d99878", "#a77457")}<path d="M-77 28h174m-154-16v29m31-29v29m31-29v29m31-29v29m31-29v29" stroke="#d0bb8c" stroke-width="5"/></g>
    <g transform="translate(436 470)"><path d="M-24 34-12-47H12L24 34Z" fill="#dfcfac"/><g class="map-windmill"><path d="M0-21V-76M0-21H55M0-21V34M0-21H-55" stroke="#b89873" stroke-width="11"/><circle cy="-21" r="10" fill="#f1dfb4"/></g></g>
    <g transform="translate(450 620)"><ellipse rx="71" ry="27" fill="#d8d5b5"/><ellipse cy="-8" rx="47" ry="16" fill="#a0c6bf"/><path d="M0-43V-7" stroke="#87b2ad" stroke-width="8"/><ellipse cy="-43" rx="29" ry="9" fill="#e2d0ac"/></g>
    ${[
      [295, 220, "dog"],
      [590, 385, "bunny"],
      [242, 416, "cat"],
    ]
      .map(
        ([x, y, kind]) =>
          `<g class="map-friend" role="button" tabindex="0" aria-label="Say hello to the ${kind}" data-pet transform="translate(${x} ${y}) scale(.47)">${animal(kind)}</g>`,
      )
      .join("")}
    ${state.completed
      .slice(0, 15)
      .map((id, i) => {
        const area = AREAS.find((item) => item.id === missionById(id).area);
        return `<g transform="translate(${area.x - 45 + (i % 3) * 27} ${area.y + 38}) scale(.31)">${i % 2 ? prop("star", "#ebc66c") : animal(missionById(id).character === "cat" ? "cat" : "bunny")}</g>`;
      })
      .join("")}
    ${AREAS.map((area) => {
      const done = helped(area.id),
        ready = readyRuns().some(
          (run) => missionById(run.mission).area === area.id,
        );
      return `<g class="town-pin ${ready ? "pin-ready" : ""}" transform="translate(${area.x} ${area.y - 67})" role="button" tabindex="0" data-area="${area.id}" aria-label="${area.name}. ${done} of 5 missions completed${ready ? ". Rescue ready" : ""}"><ellipse cy="43" rx="21" ry="5" fill="#32554a" opacity=".13"/><path d="M0 39Q-37 3-30-15Q-18-45 12-30Q43-16 20 14Z" fill="${ready ? "#ed805a" : "#fff8e9"}" stroke="${ready ? "#ed805a" : "#d9deca"}" stroke-width="2"/><g transform="translate(0 -2) scale(.34)">${art(area.icon)}</g>${done ? `<circle cx="25" cy="-24" r="12" fill="#699e7f"/><path d="m19-24 4 4 8-8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` : ""}</g>`;
    }).join("")}
    <g class="map-cloud" transform="translate(45 60)">${prop("cloud")}</g><g class="map-cloud cloud-two" transform="translate(827 70) scale(.8)">${prop("cloud")}</g>
  </svg>`;
}

function render() {
  ensureDay();
  const tasks = state.routines[state.mode],
    done = tasks.filter((task) => task.done).length,
    ready = readyRuns();
  const next = tasks.find((task) => !task.done),
    nextMission = next ? missionById(next.mission) : null;
  const total = Object.values(state.plays).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0,
  );
  $("#app").innerHTML = `<header class="site-header">
    <a class="brand" href="./" aria-label="Rescue Town home"><img src="./assets/icon.svg" width="43" height="43" alt=""><span>rescue<span>town</span><i></i></span></a>
    <nav class="header-nav" aria-label="Game navigation"><button class="nav-button active" id="routine-tab">My routine</button><button class="nav-button" id="explore-town">${icon("map")} Explore town</button></nav>
    <div class="header-actions"><button class="icon-button" id="sound-toggle" aria-label="${state.preferences.sound ? "Mute sounds" : "Turn sounds on"}" aria-pressed="${state.preferences.sound}">${state.preferences.sound ? "♪" : "♩"}</button><button class="icon-button" id="parent-button" aria-label="Grown-ups. Hold to open, or press Enter." title="Grown-ups · hold to open">${icon("gear")}</button></div>
  </header>
  <main class="dashboard">
    <section class="town-side" aria-label="Your rescue town">
      <div class="welcome"><div><div class="eyebrow"><span class="tiny-sun">✳</span> A new day, a little adventure</div><h1>${state.mode === "night" ? "Good evening," : state.mode === "anytime" ? "Ready to help," : "Good morning,"}<br><em>little helper.</em></h1></div><div class="town-score">${picture("star")}<div><strong>${total}</strong><span>happy rescues</span></div></div></div>
      <div class="map-wrap">${townMap()}<button class="map-caption" id="all-missions">${icon("map")} 50 little adventures to discover</button></div>
      <div class="next-adventure">${nextMission ? `<div class="adventure-portrait" style="--portrait:${nextMission.color}">${picture(nextMission.character)}</div><div class="adventure-copy"><span class="eyebrow">Your next adventure</span><h2>${escape(nextMission.title)}</h2><p>Finish <strong>${escape(taskByType(next.type).name.toLowerCase())}</strong> to lend a hand.</p></div><span class="small-lock" aria-label="Complete the task to unlock">${lockIcon}</span>` : ready.length ? `<div class="adventure-portrait">${picture("heart")}</div><div class="adventure-copy"><span class="eyebrow">Your friends are waiting</span><h2>${ready.length === 1 ? "One rescue is ready" : ready.length + " rescues are ready"}</h2><p>Pick up where you left off.</p></div><button class="primary compact" id="continue-ready">Let’s help</button>` : `<div class="adventure-portrait">${picture("star")}</div><div class="adventure-copy"><h2>${tasks.length ? "You made a little difference." : "What shall we do today?"}</h2><p>${tasks.length ? "Your town is a happier place." : "Grown-ups can add tasks with the gear button."}</p></div>`}</div>
      ${
        ready.length
          ? `<div class="ready-strip"><span>Ready to rescue</span>${ready
              .slice(0, 5)
              .map(
                (run) =>
                  `<button data-open-run="${run.taskId}">${picture(missionById(run.mission).character)}<span>${escape(missionById(run.mission).title)}</span>${icon("play")}</button>`,
              )
              .join("")}</div>`
          : ""
      }
    </section>
    <aside class="routine-side" aria-label="Routine checklist">
      <div class="routine-heading"><span class="eyebrow">Little steps, big help</span><h2>My little routine</h2><p>Do a little task. Go on an adventure.</p></div>
      <div class="routine-tabs" role="group" aria-label="Choose routine">${Object.entries(
        MODES,
      )
        .map(
          ([key, label]) =>
            `<button data-mode="${key}" aria-pressed="${state.mode === key}"><span aria-hidden="true">${key === "morning" ? "☀" : key === "night" ? "☾" : "✳"}</span>${label}</button>`,
        )
        .join("")}</div>
      <div class="routine-progress"><span>${done} of ${tasks.length} tasks done</span><span>${tasks.length ? Math.round((done / tasks.length) * 100) : 0}%</span><div class="progress-track"><span style="width:${tasks.length ? (done / tasks.length) * 100 : 0}%"></span></div></div>
      <div class="task-list">${tasks.map((task, index) => taskCard(task, index)).join("") || `<div class="empty-routine">${picture("picnic")}<h3>A little room for anything</h3><p>Hold the gear to add up to ten tasks.</p><button class="secondary" id="empty-edit">Add a task</button></div>`}</div>
      <div class="routine-bottom"><span class="routine-stamp">${icon("check")}</span><p>Every little step helps<br>someone in Rescue Town.</p></div>
    </aside>
  </main>
  <footer class="site-footer"><span>Made for little hands & big hearts.</span><button id="grownups-link">Grown-ups · hold the gear</button></footer>`;
  bindHome();
  showStorageWarning();
}
function taskCard(task, index) {
  const info = taskByType(task.type),
    mission = missionById(task.mission),
    run = state.runs[task.id];
  return `<article class="task-card ${task.done ? "task-done" : ""}" data-task="${task.id}"><div class="task-top"><span class="task-emoji" aria-hidden="true">${info.icon}</span><div><h3>${escape(info.name)}</h3><p>${task.done ? (run?.done ? "You helped a friend!" : "Your rescue is ready") : `Task ${index + 1}`}</p></div>${task.done ? `<span class="task-check" aria-label="Task completed">${icon("check")}</span>` : ""}</div>
    <div class="task-mission"><span class="mission-mini" style="background:${mission.color}44">${picture(mission.character)}</span><span>${escape(mission.title)}</span>${task.done ? icon("play") : lockIcon}</div>
    ${task.done ? `<button class="rescue-button ${run?.done ? "rescue-complete" : ""}" data-open-run="${task.id}">${run?.done ? "See your happy ending" : run?.stage ? "Continue rescue" : "Let’s help!"} ${icon(run?.done ? "check" : "play")}</button>` : `<div class="task-slider"><span>Slide when done</span><input type="range" min="0" max="100" value="0" aria-label="Complete ${escape(info.name)} and unlock ${escape(mission.title)}" data-complete="${task.id}" aria-keyshortcuts="Enter"><span class="slider-knob" aria-hidden="true">${icon("check")}</span></div>`}</article>`;
}
function bindHome() {
  document.querySelectorAll("[data-mode]").forEach(
    (button) =>
      (button.onclick = () => {
        state.mode = button.dataset.mode;
        save();
        sound("select");
        render();
      }),
  );
  document.querySelectorAll("[data-complete]").forEach((input) => {
    const complete = () => {
      if (!input.isConnected) return;
      const run = finishTask(input.dataset.complete);
      sound("success");
      render();
      if (run) launch(run);
    };
    input.oninput = () => {
      input.parentElement.style.setProperty("--slide", input.value + "%");
      if (+input.value >= 96) complete();
    };
    input.onpointerup = () => {
      if (input.isConnected && +input.value < 96) {
        input.value = 0;
        input.parentElement.style.setProperty("--slide", "0%");
      }
    };
    input.onpointercancel = input.onpointerup;
    input.onkeydown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        complete();
      }
    };
    input.onchange = () => {
      if (+input.value >= 96) complete();
    };
  });
  document.querySelectorAll("[data-open-run]").forEach(
    (button) =>
      (button.onclick = () => {
        const run = state.runs[button.dataset.openRun];
        if (run) launch(run);
      }),
  );
  document.querySelectorAll("[data-area]").forEach((element) => {
    element.onclick = () => openTown(element.dataset.area);
    element.onkeydown = (event) => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        openTown(element.dataset.area);
      }
    };
  });
  document.querySelectorAll("[data-pet]").forEach((element) => {
    const pet = () => {
      sound("happy");
      element.classList.add("petting");
      setTimeout(() => element.classList.remove("petting"), 650);
    };
    element.onclick = pet;
    element.onkeydown = (event) => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        pet();
      }
    };
  });
  $("#all-missions").onclick = $("#explore-town").onclick = () => openTown();
  $("#routine-tab").onclick = () =>
    $(".routine-side").scrollIntoView({ behavior: "smooth", block: "start" });
  $("#sound-toggle").onclick = () => {
    state.preferences.sound = !state.preferences.sound;
    save();
    sound("pop");
    render();
  };
  $("#continue-ready")?.addEventListener("click", () => launch(readyRuns()[0]));
  $("#empty-edit")?.addEventListener("click", () =>
    toast("Hold the gear in the top corner for grown-up settings."),
  );
  $("#grownups-link").onclick = () => {
    toast("Hold the gear for one second. Keyboard users can press Enter.");
    $("#parent-button").focus();
  };
  const button = $("#parent-button");
  const clearHold = () => {
    clearTimeout(parentHold);
    button.classList.remove("holding");
  };
  button.onpointerdown = (event) => {
    parentOpened = false;
    button.setPointerCapture(event.pointerId);
    button.classList.add("holding");
    parentHold = setTimeout(() => {
      parentOpened = true;
      clearHold();
      openParents();
    }, 900);
  };
  button.onpointerup = () => {
    clearHold();
    if (!parentOpened) toast("Hold a little longer for grown-up settings.");
  };
  button.onpointercancel = clearHold;
  button.onclick = (event) => {
    if (event.detail === 0) openParents();
  };
}
function launch(run) {
  if (!run) return;
  $("#town-dialog").close();
  game?.destroy();
  game = createGame({
    dialog: $("#mission-dialog"),
    run,
    sound,
    narrate,
    onExit: () => {
      game?.destroy();
      game = null;
      window.speechSynthesis?.cancel();
      $("#mission-dialog").close();
      render();
      if (canParade()) showParade();
    },
  });
}
function openTown(areaId = "all") {
  const area = AREAS.find((item) => item.id === areaId),
    missions = area
      ? MISSIONS.filter((mission) => mission.area === area.id)
      : MISSIONS;
  const dialog = $("#town-dialog");
  dialog.innerHTML = `<div class="sheet-header"><div><span class="eyebrow">${state.completed.length} of 50 adventures helped</span><h2 id="town-title">${area ? area.name : "Explore Rescue Town"}</h2></div><button class="icon-button" data-close>${icon("close")}</button></div>
    <div class="area-tabs"><button data-filter="all" class="${area ? "" : "chosen"}">All places</button>${AREAS.map((item) => `<button data-filter="${item.id}" class="${area?.id === item.id ? "chosen" : ""}">${item.name}</button>`).join("")}</div>
    <p class="town-instruction">${state.preferences.freeplay ? "Play together is on. Choose any adventure." : "Finish a routine task to unlock its rescue. Completed rescues stay here to revisit."}</p>
    <div class="mission-grid">${missions
      .map((mission) => {
        const run =
          Object.values(state.runs).find(
            (item) =>
              item.mission === mission.id && !item.done && !item.freeplay,
          ) ||
          Object.values(state.runs).find(
            (item) => item.mission === mission.id && item.done,
          );
        const complete = state.completed.includes(mission.id),
          available = !!run || state.preferences.freeplay;
        return `<button class="mission-tile ${available ? "" : "locked"}" data-mission="${mission.id}" ${available ? "" : 'aria-disabled="true"'}><div class="mission-tile-art" style="--tile:${mission.color}">${picture(mission.character)}${complete ? `<span class="tile-check">${icon("check")}</span>` : available ? `<span class="tile-play">${icon("play")}</span>` : lockIcon}</div><strong>${escape(mission.title)}</strong><span>${run && !run.done ? "Ready to rescue" : complete ? "Happy ending" : state.preferences.freeplay ? "Let’s play" : "Task unlock"}</span></button>`;
      })
      .join("")}</div>`;
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog
    .querySelectorAll("[data-filter]")
    .forEach(
      (button) => (button.onclick = () => openTown(button.dataset.filter)),
    );
  dialog.querySelectorAll("[data-mission]").forEach(
    (button) =>
      (button.onclick = () => {
        const id = button.dataset.mission;
        const pending = Object.values(state.runs).find(
          (run) => run.mission === id && !run.done && !run.freeplay,
        );
        const completed = Object.values(state.runs).find(
          (run) => run.mission === id && run.done,
        );
        if (pending) launch(pending);
        else if (state.preferences.freeplay) launch(openPractice(id));
        else if (completed) launch(completed);
        else
          toast(
            "This adventure opens when its routine task is done. Grown-ups can also turn on Play together.",
          );
      }),
  );
  if (!dialog.open) dialog.showModal();
}
function openParents() {
  const dialog = $("#parent-dialog"),
    tasks = state.routines[state.mode];
  dialog.innerHTML = `<div class="sheet-header"><div><span class="eyebrow">A little help from you</span><h2 id="parent-title">Grown-ups</h2></div><button class="icon-button" data-close>${icon("close")}</button></div>
    <label class="setting-toggle"><span><strong>Play together</strong><small>Open all 50 missions for free play.</small></span><input type="checkbox" id="freeplay" ${state.preferences.freeplay ? "checked" : ""}></label>
    <div class="editor-heading"><h3>Edit ${MODES[state.mode].toLowerCase()} routine</h3><span>${tasks.length} / 10 tasks</span></div>
    <p class="editor-note">Each task gets its own mission. Repeated tasks are welcome. Morning and bedtime refresh each day. Any-time stays until you clear it.</p>
    <div class="edit-list">${tasks.map((task, index) => `<div class="edit-task"><span class="edit-task-name">${taskByType(task.type).icon} ${escape(taskByType(task.type).name)}</span><div class="edit-controls"><button data-up="${task.id}" aria-label="Move task ${index + 1} up" ${index === 0 ? "disabled" : ""}>↑</button><button data-undo="${task.id}" ${task.done ? "" : "disabled"}>Undo</button><button data-remove="${task.id}" aria-label="Remove task ${index + 1}">${icon("close")}</button></div><label>Rescue mission<select data-assign="${task.id}" ${task.done ? "disabled" : ""}>${MISSIONS.map((mission) => `<option value="${mission.id}" ${mission.id === task.mission ? "selected" : ""}>${escape(mission.title)}</option>`).join("")}</select></label></div>`).join("")}</div>
    <form id="add-task-form"><label for="task-type">Add a task</label><div class="add-task-row"><select id="task-type">${TASKS.map((task) => `<option value="${task.id}">${task.icon} ${escape(task.name)}</option>`).join("")}</select><button class="primary" ${tasks.length >= 10 ? "disabled" : ""}>${icon("plus")} Add</button></div></form>
    <div class="parent-bottom"><button class="secondary" id="clear-routine">Clear this routine</button><button class="primary" data-close>Done</button></div><p class="save-note">Progress saves in this browser on this device.</p>`;
  dialog.querySelectorAll("[data-close]").forEach(
    (button) =>
      (button.onclick = () => {
        dialog.close();
        render();
      }),
  );
  $("#freeplay").onchange = (event) => {
    state.preferences.freeplay = event.target.checked;
    save();
    sound("select");
  };
  dialog.querySelectorAll("[data-up]").forEach(
    (button) =>
      (button.onclick = () => {
        const index = tasks.findIndex((task) => task.id === button.dataset.up);
        if (index > 0)
          [tasks[index - 1], tasks[index]] = [tasks[index], tasks[index - 1]];
        save();
        openParents();
      }),
  );
  dialog.querySelectorAll("[data-remove]").forEach(
    (button) =>
      (button.onclick = () => {
        state.routines[state.mode] = tasks.filter(
          (task) => task.id !== button.dataset.remove,
        );
        save();
        openParents();
      }),
  );
  dialog.querySelectorAll("[data-undo]").forEach(
    (button) =>
      (button.onclick = () => {
        const task = tasks.find((item) => item.id === button.dataset.undo);
        task.done = false;
        delete state.runs[task.id];
        save();
        openParents();
      }),
  );
  dialog.querySelectorAll("[data-assign]").forEach(
    (select) =>
      (select.onchange = () => {
        const task = tasks.find((item) => item.id === select.dataset.assign);
        if (!task.done && missionById(select.value)) {
          task.mission = select.value;
          save();
        }
      }),
  );
  $("#add-task-form").onsubmit = (event) => {
    event.preventDefault();
    if (addTask(state.mode, $("#task-type").value)) {
      sound("pop");
      openParents();
    } else toast("This routine already has ten tasks.");
  };
  $("#clear-routine").onclick = () => {
    if (!tasks.length) return;
    if (
      !window.confirm(
        "Clear the tasks in this routine? Unfinished unlocked rescues will still be available.",
      )
    )
      return;
    state.routines[state.mode] = [];
    save();
    openParents();
  };
  dialog.oncancel = () => render();
  if (!dialog.open) dialog.showModal();
}
function showParade() {
  const key = paradeKey();
  state.parades.push(key);
  save();
  sound("success");
  const dialog = $("#parade-dialog");
  dialog.innerHTML = `<div class="parade-content"><span class="eyebrow">Every little step made a difference</span><h2 id="parade-title">Hooray, little helper!</h2><p>Your routine is done. Your friends are here to say thank you.</p><svg viewBox="0 0 850 350" aria-label="Your animal friends celebrate in a parade"><path d="M0 290H850" stroke="#c6dbb9" stroke-width="60"/>${Array.from({ length: 10 }, (_, i) => `<g transform="translate(${50 + i * 84} ${45 + (i % 3) * 30}) scale(.32)">${prop(i % 2 ? "balloon" : "star", COLORS[i % 4])}</g>`).join("")}<g class="parade-friends">${["cat", "dog", "bunny", "bear", "duck", "pony", "turtle"].map((kind, i) => `<g transform="translate(${60 + i * 119} 240) scale(1.2)"><g class="parade-dancer" style="--delay:${i * 0.13}s">${animal(kind)}</g></g>`).join("")}</g></svg><button class="primary" id="parade-finish">Back to my town</button></div>`;
  $("#parade-finish").onclick = () => dialog.close();
  dialog.showModal();
}
const lockIcon =
  '<svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="10" width="12" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/></svg>';

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !game && ensureDay()) render();
});
$("#parent-dialog").addEventListener("close", () => {
  render();
  if (canParade()) showParade();
});
window.addEventListener("storage", (event) => {
  if (event.key === "rescue-town-v1")
    toast(
      "Progress changed in another tab. Reload this tab to continue with the latest save.",
    );
});
render();
