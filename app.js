import { AREAS, MISSIONS, missionById as baseMissionById } from "./missions.js";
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
  presentationComplete,
  reloadState,
  STORAGE_KEY,
} from "./state.js";
import { art, animal, prop, picture, tree, house } from "./game/art.js";
import { createGame } from "./game/engine.js";
import { createParade } from "./game/parade.js";
import {
  t,
  setLanguage,
  getLanguage,
  taskName,
  areaName,
  characterName,
  localizeMission,
} from "./i18n.js";
const missionById = (id) => localizeMission(baseMissionById(id));
setLanguage(state.preferences.language);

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
let parade = null;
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
    utterance.lang = getLanguage() === "sv" ? "sv-SE" : "en-GB";
    const voice = speechSynthesis
      .getVoices()
      .find((item) => item.lang.toLowerCase().startsWith(getLanguage()));
    if (voice) utterance.voice = voice;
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
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const bell = /^bell-([0-2])$/.exec(type);
    const notes = bell
      ? [[392], [523], [659]][Number(bell[1])]
      : type === "toot"
        ? [330, 294]
        : type === "success"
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
  const homeNotice = $("#toast");
  const dialog = $("dialog:modal");
  const notice = dialog?.querySelector(".dialog-toast") || homeNotice;
  if (notice !== homeNotice) homeNotice.hidden = true;
  notice.textContent = message;
  notice.hidden = false;
  toastTimer = setTimeout(() => {
    notice.textContent = "";
    if (notice === homeNotice) notice.hidden = true;
  }, 3200);
}
function showStorageWarning() {
  if (cannotSave()) toast(t("savedWarning"));
}

function townMap() {
  const helped = (area) =>
    state.completed.filter((id) => missionById(id).area === area).length;
  return `<svg class="town-map" viewBox="0 0 900 705" role="group" aria-label="${t("mapDescription")}">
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
    ${house(117, 223, 125, "#e5bc8d", "#c78b6a")}${house(369, 198, 148, "#e7b49a", "#b97157", t("rescueSign"))}${house(652, 207, 115, "#e7ca89", "#bc9865")}
    ${house(89, 381, 115, "#d6b7cb", "#a48ba9", t("careSign"))}${house(415, 345, 130, "#cfbc9a", "#9ba58a")}
    <g transform="translate(311 277) rotate(-16)" aria-hidden="true"><rect x="-58" y="-11" width="116" height="22" rx="6" fill="#8ca3a5"/><path d="M-48 0H48" stroke="#fff2d7" stroke-width="2.5" stroke-dasharray="7 6"/></g>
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
          `<g class="map-friend" role="button" tabindex="0" aria-label="${t("pet", { friend: characterName(kind) })}" data-pet transform="translate(${x} ${y}) scale(.47)">${animal(kind)}</g>`,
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
      return `<g class="town-pin ${ready ? "pin-ready" : ""}" transform="translate(${area.x} ${area.y - 67})" role="button" tabindex="0" data-area="${area.id}" aria-label="${t("areaProgress", { area: areaName(area), done, total: MISSIONS.filter((mission) => mission.area === area.id).length, ready: ready ? t("readySuffix") : "" })}"><ellipse cy="43" rx="21" ry="5" fill="#32554a" opacity=".13"/><path d="M0 39Q-37 3-30-15Q-18-45 12-30Q43-16 20 14Z" fill="${ready ? "#ed805a" : "#fff8e9"}" stroke="${ready ? "#ed805a" : "#d9deca"}" stroke-width="2"/><g transform="translate(0 -2) scale(.34)">${art(area.icon)}</g>${done ? `<circle cx="25" cy="-24" r="12" fill="#699e7f"/><path d="m19-24 4 4 8-8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` : ""}</g>`;
    }).join("")}
    <g class="map-cloud" transform="translate(45 60)">${prop("cloud")}</g><g class="map-cloud cloud-two" transform="translate(827 70) scale(.8)">${prop("cloud")}</g>
  </svg>`;
}

function render({ refreshDay = true, focus } = {}) {
  clearTimeout(parentHold);
  if (refreshDay) ensureDay();
  setLanguage(state.preferences.language);
  const tasks = state.routines[state.mode];
  const done = tasks.filter((task) => task.done).length;
  const assignedIds = new Set(Object.values(state.routines).flat().map((task) => task.id));
  const ready = readyRuns().filter((run) => !assignedIds.has(run.taskId));
  const total = Object.values(state.plays).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0,
  );
  $("#app").innerHTML = `<header class="site-header">
    <a class="brand" href="./" aria-label="${t("home")}"><img src="./assets/icon.svg" width="43" height="43" alt=""><span>rescue<span>town</span><i></i></span></a>
    <nav class="header-nav" aria-label="${t("navigation")}"><button class="nav-button active" id="routine-tab">${t("myRoutine")}</button><button class="nav-button" id="explore-town">${icon("map")} ${t("exploreTown")}</button></nav>
    <div class="language-switch" role="group" aria-label="${t("language")}"><button data-language="en" aria-pressed="${getLanguage() === "en"}" lang="en" aria-label="English">EN</button><button data-language="sv" aria-pressed="${getLanguage() === "sv"}" lang="sv" aria-label="Svenska">SV</button></div>
    <div class="header-actions"><button class="icon-button" id="sound-toggle" aria-label="${state.preferences.sound ? t("mute") : t("unmute")}" aria-pressed="${state.preferences.sound}">${state.preferences.sound ? "♪" : "♩"}</button><button class="icon-button" id="parent-button" aria-label="${t("grownupsAccess")}" title="${t("grownupsHold")}">${icon("gear")}</button></div>
  </header>
  <main class="dashboard">
    <section class="routine-side" aria-label="${t("checklist")}">
      <div class="welcome"><div><div class="eyebrow"><span class="tiny-sun">✳</span> ${t("newDay")}</div><h1>${state.mode === "night" ? t("nightGreeting") : state.mode === "anytime" ? t("anytimeGreeting") : t("morningGreeting")} <em>${t("littleHelper")}</em></h1></div><div class="town-score">${picture("star")}<div><strong>${total}</strong><span>${t("happyRescues")}</span></div></div></div>
      ${canParade() ? `<button class="secondary resume-parade" id="resume-parade">${t("thankYouGroup")}</button>` : ""}
      <div class="routine-tabs" role="group" aria-label="${t("chooseRoutine")}">${Object.keys(
        MODES,
      )
        .map(
          (key) =>
            `<button data-mode="${key}" aria-pressed="${state.mode === key}"><span aria-hidden="true">${key === "morning" ? "☀" : key === "night" ? "☾" : "✳"}</span>${t(key)}</button>`,
        )
        .join("")}</div>
      <div class="routine-progress"><span>${t("tasksDone", { done, total: tasks.length })}</span><span>${tasks.length ? Math.round((done / tasks.length) * 100) : 0}%</span><div class="progress-track"><span style="width:${tasks.length ? (done / tasks.length) * 100 : 0}%"></span></div></div>
      <div class="task-list">${tasks.map((task, index) => taskCard(task, index)).join("") || `<div class="empty-routine">${picture("picnic")}<h3>${t("roomAnything")}</h3><p>${t("holdTen")}</p><button class="secondary" id="empty-edit">${t("addTask")}</button></div>`}</div>
      ${
        ready.length
          ? `<div class="ready-strip"><span>${t("readyRescue")}</span>${ready
              .slice(0, 5)
              .map(
                (run) =>
                  `<button data-open-run="${run.taskId}">${picture(missionById(run.mission).character)}<span>${escape(missionById(run.mission).title)}</span>${icon("play")}</button>`,
              )
              .join("")}</div>`
          : ""
      }
      <div class="routine-bottom"><span class="routine-stamp">${icon("check")}</span><p>${t("everyStep")}<br>${t("someoneTown")}</p></div>
    </section>
  </main>
  <footer class="site-footer"><span>${t("madeFor")}</span><button id="grownups-link">${t("grownupsFooter")}</button></footer>`;
  bindHome();
  if (focus) $(focus)?.focus({ preventScroll: true });
  showStorageWarning();
}
function taskCard(task, index) {
  const info = taskByType(task.type),
    mission = missionById(task.mission),
    run = state.runs[task.id];
  const finished = presentationComplete(run);
  return `<article class="task-card ${task.done ? "task-done" : ""}" data-task="${task.id}">
    <div class="task-top"><span class="task-number" aria-label="${t("taskNumber", { number: index + 1 })}">${index + 1}</span><h3>${escape(taskName(task))}</h3>${task.done ? `<span class="task-check" aria-label="${t("taskCompleted")}">${icon("check")}</span>` : ""}</div>
    <div class="task-mission"><span class="mission-mini" style="background:${mission.color}44">${picture(mission.character)}</span><span>${escape(mission.title)}</span>${task.done ? (finished ? "" : icon("play")) : lockIcon}</div>
    ${task.done ? (finished ? "" : `<button class="rescue-button" data-open-run="${task.id}">${run?.stage ? t("continueRescue") : t("letsHelp")} ${icon("play")}</button>`) : `<div class="task-slider"><span>${t("slideDone")}</span><input type="range" min="0" max="100" value="0" aria-label="${escape(t("completeUnlock", { task: taskName(task), mission: mission.title }))}" data-complete="${task.id}" aria-keyshortcuts="Enter"><span class="slider-knob" aria-hidden="true">${info.icon}</span></div>`}
  </article>`;
}
function bindHome() {
  $("#resume-parade")?.addEventListener("click", showParade);
  document.querySelectorAll("[data-language]").forEach(
    (button) =>
      (button.onclick = () => {
        window.speechSynthesis?.cancel();
        state.preferences.language = button.dataset.language;
        save();
        render({ focus: `[data-language="${button.dataset.language}"]` });
      }),
  );
  document.querySelectorAll("[data-mode]").forEach(
    (button) =>
      (button.onclick = () => {
        state.mode = button.dataset.mode;
        save();
        sound("select");
        render({ focus: `[data-mode="${button.dataset.mode}"]` });
      }),
  );
  document.querySelectorAll("[data-complete]").forEach((input) => {
    let pointer = null,
      keyboard = false;
    const reset = () => {
      pointer = null;
      input.value = 0;
      input.parentElement.style.setProperty("--progress", "0");
    };
    const complete = () => {
      if (!input.isConnected) return;
      const run = finishTask(input.dataset.complete);
      render();
      if (run) {
        sound("success");
        launch(run);
      } else toast(t("freshDay"));
    };
    input.onpointerdown = (event) => {
      keyboard = false;
      const bounds = input.getBoundingClientRect();
      const thumb = parseFloat(
        getComputedStyle(input.parentElement).getPropertyValue("--thumb-size"),
      );
      if (pointer !== null || event.clientX - bounds.left > thumb + 6) {
        event.preventDefault();
        return;
      }
      pointer = event.pointerId;
      input.setPointerCapture(pointer);
    };
    input.oninput = () => {
      input.parentElement.style.setProperty(
        "--progress",
        String(+input.value / 100),
      );
      if (keyboard && +input.value >= 96) complete();
    };
    input.onpointerup = (event) => {
      if (event.pointerId !== pointer) return;
      if (+input.value >= 96) {
        pointer = null;
        complete();
      } else reset();
    };
    input.onpointercancel = (event) => {
      if (event.pointerId === pointer) reset();
    };
    input.onkeydown = (event) => {
      keyboard = true;
      if (event.key === "Enter") {
        event.preventDefault();
        complete();
      }
    };
    input.onblur = () => {
      if (input.isConnected) reset();
    };
  });
  document.querySelectorAll("[data-open-run]").forEach(
    (button) =>
      (button.onclick = () => {
        const run = state.runs[button.dataset.openRun];
        if (run) launch(run);
      }),
  );
  $("#explore-town").onclick = () => openTown();
  $("#routine-tab").onclick = () =>
    $(".routine-side").scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
  $("#sound-toggle").onclick = () => {
    state.preferences.sound = !state.preferences.sound;
    save();
    sound("pop");
    render({ focus: "#sound-toggle" });
  };
  $("#empty-edit")?.addEventListener("click", () => toast(t("parentHint")));
  $("#grownups-link").onclick = () => {
    toast(t("parentKeyboardHint"));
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
    if (!parentOpened) toast(t("holdLonger"));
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
function bindTownMap(dialog) {
  dialog.querySelectorAll("[data-area]").forEach((element) => {
    element.onclick = () => openTown(element.dataset.area);
    element.onkeydown = (event) => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        openTown(element.dataset.area);
      }
    };
  });
  dialog.querySelectorAll("[data-pet]").forEach((element) => {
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
}
function openTown(areaId = "map") {
  if (ensureDay()) render();
  const showingMap = areaId === "map";
  const area = AREAS.find((item) => item.id === areaId),
    missions = area
      ? MISSIONS.filter((mission) => mission.area === area.id)
      : MISSIONS;
  const dialog = $("#town-dialog");
  dialog.innerHTML = `<div class="sheet-header"><div><span class="eyebrow">${t("adventuresDone", { done: state.completed.length })}</span><h2 id="town-title">${area ? areaName(area) : t("exploreTown")}</h2></div><button class="icon-button" data-close aria-label="${t("close")}">${icon("close")}</button></div>
    <div class="area-tabs" role="group" aria-label="${t("exploreTown")}">${[
      ["map", t("townMap")],
      ["all", t("allPlaces")],
      ...AREAS.map((item) => [item.id, areaName(item)]),
    ].map(([id, label]) => `<button data-filter="${id}" aria-pressed="${id === areaId}" class="${id === areaId ? "chosen" : ""}">${label}</button>`).join("")}</div>
    <div class="dialog-toast" role="status"></div>
    ${showingMap ? `<div class="map-wrap">${townMap()}</div>` : `
    <p class="town-instruction">${state.preferences.freeplay ? t("freeplayHint") : t("lockedHint")}</p>
    <div class="mission-grid">${missions
      .map((baseMission) => {
        const mission = localizeMission(baseMission);
        const run =
          Object.values(state.runs).find(
            (item) =>
              item.mission === mission.id &&
              !presentationComplete(item) &&
              !item.freeplay,
          ) ||
          Object.values(state.runs).find(
            (item) => item.mission === mission.id && item.done,
          );
        const complete = state.completed.includes(mission.id),
          available = !!run || complete || state.preferences.freeplay;
        return `<button class="mission-tile ${available ? "" : "locked"}" data-mission="${mission.id}" ${available ? "" : 'aria-disabled="true"'}><div class="mission-tile-art" style="--tile:${mission.color}">${picture(mission.character)}${complete ? `<span class="tile-check">${icon("check")}</span>` : available ? `<span class="tile-play">${icon("play")}</span>` : lockIcon}</div><strong>${escape(mission.title)}</strong><span>${run && !presentationComplete(run) ? t("readyRescue") : complete ? t("happyEnding") : state.preferences.freeplay ? t("letsPlay") : t("taskUnlock")}</span></button>`;
      })
      .join("")}</div>`}`;
  if (showingMap) bindTownMap(dialog);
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
          (run) =>
            run.mission === id && !presentationComplete(run) && !run.freeplay,
        );
        const completed = Object.values(state.runs).find(
          (run) => run.mission === id && run.done,
        );
        if (pending) launch(pending);
        else if (state.preferences.freeplay) launch(openPractice(id));
        else if (completed) launch(completed);
        else if (state.completed.includes(id))
          launch({
            taskId: "ending-" + id,
            mission: id,
            done: true,
            stage: 2,
            solved: [],
            freeplay: false,
          });
        else toast(t("lockedToast"));
      }),
  );
  if (!dialog.open) dialog.showModal();
  const selected = dialog.querySelector(".area-tabs .chosen");
  selected.focus({ preventScroll: true });
  selected.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });
}
function openParents() {
  if (ensureDay()) render();
  const editorDate = state.date;
  const editorCurrent = () => {
    if (ensureDay() || state.date !== editorDate) {
      render();
      openParents();
      toast(t("freshDay"));
      return false;
    }
    return true;
  };
  const dialog = $("#parent-dialog"),
    tasks = state.routines[state.mode];
  dialog.innerHTML = `<div class="sheet-header"><div><span class="eyebrow">${t("littleHelp")}</span><h2 id="parent-title">${t("grownups")}</h2></div><button class="icon-button" data-close aria-label="${t("close")}">${icon("close")}</button></div>
    <div class="dialog-toast" role="status"></div>
    <label class="setting-toggle"><span><strong>${t("playTogether")}</strong><small>${t("openAllMissions")}</small></span><input type="checkbox" id="freeplay" ${state.preferences.freeplay ? "checked" : ""}></label>
    <div class="editor-heading"><h3>${t("editRoutine", { mode: t(state.mode).toLowerCase() })}</h3><span>${t("taskLimit", { count: tasks.length })}</span></div>
    <p class="editor-note">${t("editorHint")}</p>
    <div class="edit-list">${tasks.map((task, index) => `<div class="edit-task"><span class="edit-task-name">${taskByType(task.type).icon} ${escape(taskName(task))}</span><div class="edit-controls"><button data-up="${task.id}" aria-label="${t("moveUp", { number: index + 1 })}" ${index === 0 ? "disabled" : ""}>↑</button><button data-undo="${task.id}" ${task.done ? "" : "disabled"}>${t("undo")}</button><button data-remove="${task.id}" aria-label="${t("removeTask", { number: index + 1 })}">${icon("close")}</button></div><label>${t("rescueMission")}<select data-assign="${task.id}" ${task.done ? "disabled" : ""}>${MISSIONS.map((mission) => `<option value="${mission.id}" ${mission.id === task.mission ? "selected" : ""}>${escape(localizeMission(mission).title)}</option>`).join("")}</select></label></div>`).join("")}</div>
    <form id="add-task-form"><label for="task-type">${t("addTask")}</label><div class="add-task-row"><select id="task-type">${TASKS.map((task) => `<option value="${task.id}">${task.icon} ${escape(taskName(task))}</option>`).join("")}</select><button class="primary" ${tasks.length >= 10 ? "disabled" : ""}>${icon("plus")} ${t("add")}</button></div></form>
    <div class="parent-bottom"><button class="secondary" id="clear-routine">${t("clearRoutine")}</button><button class="primary" data-close>${t("done")}</button></div><p class="save-note">${t("saveNote")}</p>`;
  dialog.querySelectorAll("[data-close]").forEach(
    (button) =>
      (button.onclick = () => {
        dialog.close();
      }),
  );
  $("#freeplay").onchange = (event) => {
    if (!editorCurrent()) return;
    state.preferences.freeplay = event.target.checked;
    save();
    sound("select");
  };
  dialog.querySelectorAll("[data-up]").forEach(
    (button) =>
      (button.onclick = () => {
        if (!editorCurrent()) return;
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
        if (!editorCurrent()) return;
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
        if (!editorCurrent()) return;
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
        if (!editorCurrent()) return;
        const task = tasks.find((item) => item.id === select.dataset.assign);
        if (!task.done && missionById(select.value)) {
          task.mission = select.value;
          save();
        }
      }),
  );
  $("#add-task-form").onsubmit = (event) => {
    event.preventDefault();
    if (!editorCurrent()) return;
    if (addTask(state.mode, $("#task-type").value)) {
      sound("pop");
      openParents();
    } else toast(t("tenAlready"));
  };
  $("#clear-routine").onclick = () => {
    if (!editorCurrent()) return;
    if (!tasks.length) return;
    if (!window.confirm(t("clearConfirm"))) return;
    if (!editorCurrent()) return;
    state.routines[state.mode] = [];
    save();
    openParents();
  };
  if (!dialog.open) dialog.showModal();
}
function showParade() {
  if ($("#parade-dialog").open || !canParade()) return;
  if (!state.pendingParade) {
    state.pendingParade = {
      key: paradeKey(),
      missions: state.routines[state.mode].map((task) => task.mission),
    };
    save();
  }
  const pending = state.pendingParade;
  if (!pending) return;
  parade?.destroy();
  parade = createParade($("#parade-dialog"), {
    missions: pending.missions.map(missionById),
    narrate,
    sound,
    onFinish: () => {
      if (!state.parades.includes(pending.key)) state.parades.push(pending.key);
      if (state.pendingParade?.key === pending.key) state.pendingParade = null;
      save();
    },
    onClose: () => {
      parade?.destroy();
      parade = null;
      render();
    },
  });
}
const lockIcon =
  '<svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="10" width="12" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/></svg>';

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearTimeout(parentHold);
    window.speechSynthesis?.cancel();
  }
  if (!document.hidden && !game && ensureDay()) render();
});
window.addEventListener("blur", () => clearTimeout(parentHold));
let parentClosedForSync = false;
$("#parent-dialog").addEventListener("close", () => {
  if (parentClosedForSync) {
    parentClosedForSync = false;
    return;
  }
  render();
  if (canParade()) showParade();
});
function synchronize() {
  clearTimeout(parentHold);
  game?.destroy();
  game = null;
  parade?.destroy();
  parade = null;
  window.speechSynthesis?.cancel();
  reloadState();
  if ($("#parent-dialog").open) parentClosedForSync = true;
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  render({ refreshDay: false });
  toast(t("changedTab"));
}
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) synchronize();
});
window.addEventListener("rescue-town-sync", synchronize);
setInterval(() => {
  if (!document.hidden && !game && !$("#parent-dialog").open && ensureDay())
    render();
}, 30000);
render();
if (state.pendingParade) showParade();
