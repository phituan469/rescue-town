import { MISSIONS, missionById } from "./missions.js";

export const TASKS = [
  { id: "pee", name: "Pee", icon: "🚽" },
  { id: "teeth", name: "Brush teeth", icon: "🪥" },
  { id: "water", name: "Drink water", icon: "💧" },
  { id: "food", name: "Eat", icon: "🥣" },
  { id: "dressed", name: "Get dressed", icon: "👕" },
  { id: "hands", name: "Wash hands", icon: "🧼" },
  { id: "bath", name: "Have a bath", icon: "🛁" },
  { id: "potty", name: "Potty", icon: "💩" },
  { id: "tidy", name: "Tidy up", icon: "🧸" },
  { id: "bed", name: "Ready for bed", icon: "🌙" },
];
export const MODES = {
  morning: "Morning",
  night: "Bedtime",
  anytime: "Any-time",
};
export const STORAGE_KEY = "rescue-town-v1";
const DEFAULT_ROUTINES = {
  morning: ["pee", "teeth", "water", "food", "water", "potty"],
  night: ["food", "water", "pee", "potty", "teeth"],
};
const PREVIOUS_DEFAULT_ROUTINES = {
  morning: ["pee", "teeth", "water", "dressed"],
  night: ["tidy", "bath", "teeth", "bed"],
};
export function localDay() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
const validTask = (type) => TASKS.some((task) => task.id === type);
const validId = (id) =>
  typeof id === "string" && /^(task|play|old)-[a-zA-Z0-9-]{1,100}$/.test(id);
const record = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? value : {};
let storageFailed = false;
let needsDefaults = false;
let savedSnapshot = null;

function freshState() {
  return {
    schema: 1,
    date: localDay(),
    mode: "morning",
    nextId: 1,
    routines: { morning: [], night: [], anytime: [] },
    runs: {},
    completed: [],
    plays: {},
    lastPlayed: {},
    playCounter: 0,
    parades: [],
    pendingParade: null,
    preferences: { sound: true, freeplay: false, language: "en" },
  };
}
function load() {
  let saved;
  needsDefaults = false;
  try {
    savedSnapshot = localStorage.getItem(STORAGE_KEY);
    saved = JSON.parse(savedSnapshot);
  } catch {
    saved = null;
  }
  if (!saved || saved.schema !== 1 || !saved.routines) {
    needsDefaults = true;
    return freshState();
  }
  const result = freshState();
  result.date =
    typeof saved.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(saved.date) &&
    Number.isFinite(Date.parse(saved.date))
      ? saved.date
      : localDay();
  result.nextId =
    Number.isSafeInteger(saved.nextId) && saved.nextId > 0 ? saved.nextId : 1;
  result.mode = Object.hasOwn(MODES, saved.mode) ? saved.mode : "morning";
  const seen = new Set();
  for (const mode of Object.keys(MODES)) {
    const tasks = Array.isArray(saved.routines[mode])
      ? saved.routines[mode]
      : [];
    for (const task of tasks) {
      if (
        !task ||
        !validId(task.id) ||
        seen.has(task.id) ||
        !validTask(task.type) ||
        !missionById(task.mission)
      )
        continue;
      if (result.routines[mode].length === 10) break;
      seen.add(task.id);
      result.routines[mode].push({
        id: task.id,
        type: task.type,
        mission: task.mission,
        done: task.done === true,
      });
    }
  }
  result.completed = [
    ...new Set(
      Array.isArray(saved.completed)
        ? saved.completed.filter((id) => missionById(id))
        : [],
    ),
  ];
  for (const mission of MISSIONS) {
    const count = record(saved.plays)[mission.id];
    if (Number.isSafeInteger(count) && count >= 0)
      result.plays[mission.id] = count;
  }
  for (const [id, run] of Object.entries(record(saved.runs))) {
    const mission = missionById(run?.mission);
    if (!validId(id) || !mission || run.taskId !== id) continue;
    const details = Object.fromEntries(
      Object.entries(record(run.details))
        .filter(
          ([key, value]) =>
            /^(bells|choose|fill|placement|rotate|turn)-\d+$/.test(key) &&
            Array.isArray(value),
        )
        .map(([key, value]) => [
          key,
          value
            .slice(0, 8)
            .map((number) =>
              Number.isFinite(number) ? Math.max(0, Math.min(1440, number)) : 0,
            ),
        ]),
    );
    let solved = [
      ...new Set(
        Array.isArray(run.solved)
          ? run.solved.filter((index) => Number.isInteger(index) && index >= 0)
          : [],
      ),
    ];
    if (mission.activity === "bells" && !Object.hasOwn(details, "bells-0")) {
      // Old runs stored successive pattern positions across two rounds.
      // Credit earlier participation while leaving a bell for an unfinished run.
      const legacyActions = 7;
      let prefix = 0;
      while (prefix < legacyActions && solved.includes(prefix)) prefix++;
      const credited =
        prefix === legacyActions ? mission.count : Math.min(mission.count - 1, prefix);
      solved = Array.from({ length: credited }, (_, index) => index);
      details["bells-0"] = [];
    }
    solved = solved.filter((index) => index < mission.count);
    let offset = 0;
    for (const step of mission.steps) {
      if (step.activity === "turn") {
        let firstMissing = offset;
        while (firstMissing < offset + step.count && solved.includes(firstMissing))
          firstMissing++;
        solved = solved.filter(
          (index) => index < firstMissing || index >= offset + step.count,
        );
      }
      offset += step.count;
    }
    const done =
      run.done === true || run.stage === 2 || solved.length === mission.count;
    result.runs[id] = {
      taskId: id,
      mission: mission.id,
      stage: done ? 2 : run.stage === 1 || solved.length ? 1 : 0,
      solved: done
        ? Array.from({ length: mission.count }, (_, index) => index)
        : solved,
      done,
      freeplay: run.freeplay === true,
      phase: done
        ? ["outcome", "thanks", "complete"].includes(run.phase)
          ? run.phase
          : run.done === true || run.stage === 2
            ? "complete"
            : "outcome"
        : "activity",
      variant:
        Number.isInteger(run.variant) && run.variant >= 0
          ? run.variant >>> 0
          : variantFor(id),
      details,
    };
  }
  for (const task of Object.values(result.routines).flat()) {
    if (!task.done) {
      delete result.runs[task.id];
      continue;
    }
    if (
      !result.runs[task.id] ||
      result.runs[task.id].mission !== task.mission
    ) {
      const done = result.completed.includes(task.mission);
      result.runs[task.id] = {
        taskId: task.id,
        mission: task.mission,
        stage: done ? 2 : 0,
        solved: [],
        done,
        freeplay: false,
        phase: done ? "complete" : "activity",
        variant: variantFor(task.id),
        details: {},
      };
    }
    result.runs[task.id].freeplay = false;
  }
  const retainedCounts = {};
  for (const run of Object.values(result.runs).filter((run) => run.done)) {
    if (!result.completed.includes(run.mission))
      result.completed.push(run.mission);
    retainedCounts[run.mission] = (retainedCounts[run.mission] || 0) + 1;
  }
  for (const id of result.completed)
    result.plays[id] = Math.max(result.plays[id] || 0, retainedCounts[id] || 1);
  for (const mission of MISSIONS) {
    const position = record(saved.lastPlayed)[mission.id];
    if (Number.isSafeInteger(position) && position >= 0)
      result.lastPlayed[mission.id] = position;
  }
  result.playCounter = Math.max(
    Number.isSafeInteger(saved.playCounter) ? saved.playCounter : 0,
    ...Object.values(result.lastPlayed),
    Object.values(result.plays).reduce((sum, count) => sum + count, 0),
  );
  result.parades = Array.isArray(saved.parades)
    ? [
        ...new Set(saved.parades.filter((key) => typeof key === "string")),
      ].slice(-20)
    : [];
  const pending = record(saved.pendingParade);
  if (
    typeof pending.key === "string" &&
    pending.key.length < 1500 &&
    Array.isArray(pending.missions)
  ) {
    const missions = pending.missions
      .filter((id) => missionById(id))
      .slice(0, 10);
    if (missions.length && !result.parades.includes(pending.key))
      result.pendingParade = { key: pending.key, missions };
  }
  const preferences = record(saved.preferences);
  result.preferences = {
    sound: preferences.sound !== false,
    freeplay: preferences.freeplay === true,
    language: preferences.language === "sv" ? "sv" : "en",
  };
  return result;
}
export let state = load();
export function save() {
  try {
    // An unseen save from another tab wins over this tab's stale snapshot.
    if (localStorage.getItem(STORAGE_KEY) !== savedSnapshot) {
      reloadState();
      queueMicrotask(() => window.dispatchEvent(new Event("rescue-town-sync")));
      return false;
    }
    const snapshot = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, snapshot);
    savedSnapshot = snapshot;
    storageFailed = false;
    return true;
  } catch {
    storageFailed = true;
    return false;
  }
}
export const cannotSave = () => storageFailed;
export const taskByType = (type) =>
  TASKS.find((task) => task.id === type) || TASKS[0];
function chooseMission(mode) {
  const reserved = new Set([
    ...Object.values(state.routines)
      .flat()
      .map((task) => task.mission),
    ...Object.values(state.runs)
      .filter((run) => !presentationComplete(run))
      .map((run) => run.mission),
  ]);
  const available = MISSIONS.filter((mission) => !reserved.has(mission.id));
  const candidates = available.length ? available : MISSIONS;
  const seed = Math.floor(Date.parse(state.date + "T12:00:00Z") / 86400000);
  const last = missionById(state.routines[mode].at(-1)?.mission);
  return [...candidates].sort(
    (a, b) =>
      (state.plays[a.id] || 0) - (state.plays[b.id] || 0) ||
      (state.lastPlayed[a.id] || 0) - (state.lastPlayed[b.id] || 0) ||
      Number(a.area === last?.area) - Number(b.area === last?.area) ||
      Number(a.activity === last?.activity) -
        Number(b.activity === last?.activity) ||
      ((MISSIONS.indexOf(a) + seed + state.nextId * 7) % MISSIONS.length) -
        ((MISSIONS.indexOf(b) + seed + state.nextId * 7) % MISSIONS.length),
  )[0].id;
}
function appendTask(mode, type) {
  const id = "task-" + Date.now().toString(36) + "-" + state.nextId++;
  const task = { id, type, mission: chooseMission(mode), done: false };
  state.routines[mode].push(task);
  return task;
}
export function addTask(mode, type) {
  ensureDay();
  if (
    !Object.hasOwn(MODES, mode) ||
    !validTask(type) ||
    state.routines[mode].length >= 10
  )
    return false;
  appendTask(mode, type);
  return save() || storageFailed;
}
export function ensureDay() {
  const today = localDay();
  if (state.date === today) return false;
  const types = Object.fromEntries(
    ["morning", "night"].map((mode) => [
      mode,
      usesPreviousDefaults(mode)
        ? DEFAULT_ROUTINES[mode]
        : state.routines[mode].map((task) => task.type),
    ]),
  );
  state.date = today;
  state.routines.morning = [];
  state.routines.night = [];
  for (const mode of ["morning", "night"])
    for (const type of types[mode]) appendTask(mode, type);
  const retainedIds = new Set(
    Object.values(state.routines)
      .flat()
      .map((task) => task.id),
  );
  Object.entries(state.runs)
    .filter(([id, run]) => presentationComplete(run) && !retainedIds.has(id))
    .slice(0, -60)
    .forEach(([id]) => delete state.runs[id]);
  state.parades = state.parades.slice(-20);
  save();
  return true;
}
function initialize() {
  if (needsDefaults) {
    for (const mode of ["morning", "night"])
      for (const type of DEFAULT_ROUTINES[mode]) appendTask(mode, type);
    state.routines.morning[0].mission = "kitten-tree";
    const duplicate = Object.values(state.routines)
      .flat()
      .find(
        (task) =>
          task !== state.routines.morning[0] && task.mission === "kitten-tree",
      );
    if (duplicate) duplicate.mission = chooseMission("night");
    needsDefaults = false;
  } else {
    for (const mode of ["morning", "night"]) {
      if (
        usesPreviousDefaults(mode) &&
        state.routines[mode].every((task) => !task.done && !state.runs[task.id])
      ) {
        state.routines[mode] = [];
        for (const type of DEFAULT_ROUTINES[mode]) appendTask(mode, type);
      }
    }
  }
  ensureDay();
  save();
}
function usesPreviousDefaults(mode) {
  const tasks = state.routines[mode],
    previous = PREVIOUS_DEFAULT_ROUTINES[mode];
  return (
    tasks.length === previous.length &&
    tasks.every((task, i) => task.type === previous[i])
  );
}
export function reloadState() {
  state = load();
  initialize();
}
initialize();
export function finishTask(taskId) {
  ensureDay();
  const task = Object.values(state.routines)
    .flat()
    .find((item) => item.id === taskId);
  if (!task) return null;
  task.done = true;
  state.runs[task.id] ||= {
    taskId: task.id,
    mission: task.mission,
    stage: 0,
    solved: [],
    done: false,
    freeplay: false,
    phase: "activity",
    variant: variantFor(task.id + "-" + Date.now()),
    details: {},
  };
  return save() || storageFailed ? state.runs[task.id] : null;
}
export function openPractice(missionId) {
  if (!state.preferences.freeplay || !missionById(missionId)) return null;
  const unfinished = Object.values(state.runs).find(
    (run) =>
      run.freeplay && run.mission === missionId && !presentationComplete(run),
  );
  if (unfinished) return unfinished;
  const taskId = "play-" + state.nextId++;
  const run = {
    taskId,
    mission: missionId,
    stage: 0,
    solved: [],
    done: false,
    freeplay: true,
    phase: "activity",
    variant: variantFor(taskId + "-" + Date.now()),
    details: {},
  };
  state.runs[taskId] = run;
  return save() || storageFailed ? run : null;
}
export function completeRescue(run) {
  if (run.done) return;
  run.done = true;
  run.stage = 2;
  run.phase = "outcome";
  if (!state.completed.includes(run.mission)) state.completed.push(run.mission);
  state.plays[run.mission] = (state.plays[run.mission] || 0) + 1;
  state.lastPlayed[run.mission] = ++state.playCounter;
  save();
}
export const readyRuns = () =>
  Object.values(state.runs).filter(
    (run) => !presentationComplete(run) && !run.freeplay,
  );
export function paradeKey() {
  return (
    state.date +
    ":" +
    state.mode +
    ":" +
    state.routines[state.mode].map((task) => task.id).join(",")
  );
}
export function canParade() {
  if (state.pendingParade) return true;
  const tasks = state.routines[state.mode];
  return (
    tasks.length > 0 &&
    tasks.every(
      (task) => task.done && presentationComplete(state.runs[task.id]),
    ) &&
    !state.parades.includes(paradeKey())
  );
}

export function presentationComplete(run) {
  return !!run?.done && (!run.phase || run.phase === "complete");
}
export function setPresentationPhase(run, phase) {
  if (!run.done || !["outcome", "thanks", "complete"].includes(phase)) return;
  run.phase = phase;
  if (state.runs[run.taskId] === run) save();
}
function variantFor(value) {
  let seed = 2166136261;
  for (const character of value)
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  return seed >>> 0;
}
