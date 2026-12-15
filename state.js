import { MISSIONS, missionById } from "./missions.js";

export const TASKS = [
  { id: "pee", name: "Pee", icon: "🚽" },
  { id: "teeth", name: "Brush teeth", icon: "🪥" },
  { id: "water", name: "Drink water", icon: "💧" },
  { id: "food", name: "Eat breakfast", icon: "🥣" },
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
const KEY = "rescue-town-v1";
const localDay = () => new Date().toLocaleDateString("en-CA");
const validTask = (type) => TASKS.some((task) => task.id === type);
let storageFailed = false;
let needsDefaults = false;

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
    parades: [],
    preferences: { sound: true, freeplay: false },
  };
}
function load() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch {
    saved = null;
  }
  if (!saved || saved.schema !== 1 || !saved.routines) {
    needsDefaults = true;
    return freshState();
  }
  const result = { ...freshState(), ...saved };
  result.nextId =
    Number.isSafeInteger(result.nextId) && result.nextId > 0
      ? result.nextId
      : 1;
  result.mode = Object.hasOwn(MODES, result.mode) ? result.mode : "morning";
  result.routines = Object.fromEntries(
    Object.keys(MODES).map((mode) => [
      mode,
      Array.isArray(saved.routines[mode])
        ? saved.routines[mode]
            .filter(
              (task) =>
                task &&
                typeof task.id === "string" &&
                validTask(task.type) &&
                missionById(task.mission),
            )
            .slice(0, 10)
        : [],
    ]),
  );
  result.runs = Object.fromEntries(
    Object.entries(saved.runs || {})
      .filter(
        ([, run]) =>
          run && missionById(run.mission) && typeof run.taskId === "string",
      )
      .map(([id, run]) => [
        id,
        {
          ...run,
          stage: [0, 1, 2].includes(run.stage) ? run.stage : 0,
          solved: Array.isArray(run.solved)
            ? run.solved.filter(Number.isInteger)
            : [],
        },
      ]),
  );
  result.completed = Array.isArray(saved.completed)
    ? saved.completed.filter((id) => missionById(id))
    : [];
  result.plays =
    saved.plays && typeof saved.plays === "object" ? saved.plays : {};
  result.parades = Array.isArray(saved.parades) ? saved.parades : [];
  result.preferences = { ...freshState().preferences, ...saved.preferences };
  return result;
}
export let state = load();
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
}
export const cannotSave = () => storageFailed;
export const taskByType = (type) =>
  TASKS.find((task) => task.id === type) || TASKS[0];

function chooseMission() {
  const reserved = new Set([
    ...Object.values(state.routines)
      .flat()
      .map((task) => task.mission),
    ...Object.values(state.runs)
      .filter((run) => !run.done)
      .map((run) => run.mission),
  ]);
  const available = MISSIONS.filter((mission) => !reserved.has(mission.id));
  const candidates = available.length ? available : MISSIONS;
  const seed = Date.parse(state.date + "T12:00:00") / 86400000;
  return [...candidates].sort((a, b) => {
    const count =
      (Number(state.plays[a.id]) || 0) - (Number(state.plays[b.id]) || 0);
    return (
      count ||
      ((MISSIONS.indexOf(a) + Math.floor(seed) + state.nextId * 7) % 50) -
        ((MISSIONS.indexOf(b) + Math.floor(seed) + state.nextId * 7) % 50)
    );
  })[0].id;
}
export function addTask(mode, type) {
  if (
    !Object.hasOwn(MODES, mode) ||
    !validTask(type) ||
    state.routines[mode].length >= 10
  )
    return false;
  const id = "task-" + Date.now().toString(36) + "-" + state.nextId++;
  state.routines[mode].push({
    id,
    type,
    mission: chooseMission(),
    done: false,
  });
  save();
  return true;
}
export function ensureDay() {
  const today = localDay();
  if (state.date === today) return false;
  const types = Object.fromEntries(
    ["morning", "night"].map((mode) => [
      mode,
      state.routines[mode].map((task) => task.type),
    ]),
  );
  state.date = today;
  state.routines.morning = [];
  state.routines.night = [];
  for (const mode of ["morning", "night"])
    for (const type of types[mode]) addTask(mode, type);
  const oldCompleted = Object.entries(state.runs)
    .filter(([, run]) => run.done)
    .slice(0, -60);
  oldCompleted.forEach(([key]) => delete state.runs[key]);
  state.parades = state.parades.slice(-20);
  save();
  return true;
}
if (needsDefaults) {
  for (const type of ["pee", "teeth", "water", "dressed"])
    addTask("morning", type);
  for (const type of ["tidy", "bath", "teeth", "bed"]) addTask("night", type);
  // The first rescue introduces the core drag-and-place interaction.
  state.routines.morning[0].mission = "kitten-tree";
  const duplicate = Object.values(state.routines)
    .flat()
    .find(
      (task) =>
        task !== state.routines.morning[0] && task.mission === "kitten-tree",
    );
  if (duplicate) duplicate.mission = chooseMission();
}
ensureDay();
save();

export function finishTask(taskId) {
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
  };
  save();
  return state.runs[task.id];
}
export function openPractice(missionId) {
  if (!state.preferences.freeplay || !missionById(missionId)) return null;
  const unfinished = Object.values(state.runs).find(
    (run) => run.freeplay && run.mission === missionId && !run.done,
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
  };
  state.runs[taskId] = run;
  save();
  return run;
}
export function completeRescue(run) {
  if (run.done) return;
  run.done = true;
  run.stage = 2;
  if (!state.completed.includes(run.mission)) state.completed.push(run.mission);
  state.plays[run.mission] = (Number(state.plays[run.mission]) || 0) + 1;
  save();
}
export function readyRuns() {
  return Object.values(state.runs).filter((run) => !run.done && !run.freeplay);
}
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
  const tasks = state.routines[state.mode];
  return (
    tasks.length > 0 &&
    tasks.every((task) => task.done && state.runs[task.id]?.done) &&
    !state.parades.includes(paradeKey())
  );
}
