import { SWEDISH_MISSIONS } from "./mission-translations.js";

let language = "en";
export const getLanguage = () => language;
export function setLanguage(value) {
  language = value === "sv" ? "sv" : "en";
  document.documentElement.lang = language;
}

// Each entry keeps the English and Swedish copy together for coverage checks.
export const COPY = {
  home: ["Rescue Town home", "Rescue Town – startsida"],
  navigation: ["Game navigation", "Spelnavigering"],
  myRoutine: ["My routine", "Min rutin"],
  exploreTown: ["Explore town", "Utforska staden"],
  language: ["Language", "Språk"],
  mute: ["Mute sounds", "Stäng av ljudet"],
  unmute: ["Turn sounds on", "Sätt på ljudet"],
  grownupsAccess: [
    "Grown-ups. Hold to open, or press Enter.",
    "Vuxna. Håll inne för att öppna, eller tryck på Enter.",
  ],
  grownupsHold: ["Grown-ups · hold to open", "Vuxna · håll inne för att öppna"],
  yourTown: ["Your rescue town", "Din räddningsstad"],
  mapDescription: [
    "Rescue Town. Choose a neighborhood to see its missions.",
    "Rescue Town. Välj en stadsdel för att se uppdragen.",
  ],
  newDay: ["A new day, a little adventure", "En ny dag, ett litet äventyr"],
  morningGreeting: ["Good morning,", "God morgon,"],
  nightGreeting: ["Good evening,", "God kväll,"],
  anytimeGreeting: ["Ready to help,", "Redo att hjälpa,"],
  littleHelper: ["little helper.", "lilla hjälpreda."],
  happyRescues: ["happy rescues", "glada räddningar"],
  discover: ["50 little adventures to discover", "50 små äventyr att upptäcka"],
  nextAdventure: ["Your next adventure", "Ditt nästa äventyr"],
  finishToHelp: [
    "Finish {task} to lend a hand.",
    "Gör uppgiften ”{task}” för att hjälpa till.",
  ],
  unlockTask: [
    "Complete the task to unlock",
    "Gör klart uppgiften för att låsa upp",
  ],
  friendsWaiting: ["Your friends are waiting", "Dina vänner väntar"],
  readyOne: ["One rescue is ready", "En räddning väntar"],
  readyMany: ["{count} rescues are ready", "{count} räddningar väntar"],
  pickUp: ["Pick up where you left off.", "Fortsätt där du slutade."],
  letsHelp: ["Let’s help!", "Nu hjälper vi till!"],
  madeDifference: ["You made a little difference.", "Du har hjälpt till."],
  whatToday: ["What shall we do today?", "Vad ska vi göra idag?"],
  happierTown: [
    "Your town is a happier place.",
    "Din stad har blivit gladare.",
  ],
  addWithGear: [
    "Grown-ups can add tasks with the gear button.",
    "Vuxna kan lägga till uppgifter med kugghjulet.",
  ],
  readyRescue: ["Ready to rescue", "Redo att rädda"],
  checklist: ["Routine checklist", "Rutinens uppgifter"],
  littleSteps: ["Little steps, big help", "Små steg, stor hjälp"],
  littleRoutine: ["My little routine", "Min lilla rutin"],
  routineHint: [
    "Do a little task. Go on an adventure.",
    "Gör en liten uppgift. Ge dig ut på äventyr.",
  ],
  chooseRoutine: ["Choose routine", "Välj rutin"],
  morning: ["Morning", "Morgon"],
  night: ["Bedtime", "Kväll"],
  anytime: ["Any-time", "När som helst"],
  tasksDone: [
    "{done} of {total} tasks done",
    "{done} av {total} uppgifter klara",
  ],
  roomAnything: ["A little room for anything", "Plats för lite av varje"],
  holdTen: [
    "Hold the gear to add up to ten tasks.",
    "Håll inne kugghjulet för att lägga till upp till tio uppgifter.",
  ],
  addTask: ["Add a task", "Lägg till en uppgift"],
  everyStep: ["Every little step helps", "Varje litet steg hjälper"],
  someoneTown: ["someone in Rescue Town.", "någon i Rescue Town."],
  madeFor: [
    "Made for little hands & big hearts.",
    "För små händer och stora hjärtan.",
  ],
  grownupsFooter: ["Grown-ups · hold the gear", "Vuxna · håll inne kugghjulet"],
  taskCompleted: ["Task completed", "Uppgiften är klar"],
  taskNumber: ["Task {number}", "Uppgift {number}"],
  seeEnding: ["See your happy ending", "Se det glada slutet"],
  continueRescue: ["Continue rescue", "Fortsätt räddningen"],
  slideDone: ["Slide when done", "Dra när du är klar"],
  completeUnlock: [
    "Complete {task} and unlock {mission}",
    "Gör klart {task} och lås upp {mission}",
  ],
  savedWarning: [
    "This browser could not save your progress. Keep this tab open.",
    "Webbläsaren kunde inte spara dina framsteg. Låt den här fliken vara öppen.",
  ],
  parentHint: [
    "Hold the gear in the top corner for grown-up settings.",
    "Håll inne kugghjulet i det övre hörnet för vuxeninställningar.",
  ],
  parentKeyboardHint: [
    "Hold the gear for one second. Keyboard users can press Enter.",
    "Håll inne kugghjulet i en sekund. Med tangentbord kan du trycka på Enter.",
  ],
  holdLonger: [
    "Hold a little longer for grown-up settings.",
    "Håll inne lite längre för vuxeninställningar.",
  ],
  adventuresDone: [
    "{done} of 50 adventures helped",
    "{done} av 50 äventyr avklarade",
  ],
  allPlaces: ["All places", "Alla platser"],
  freeplayHint: [
    "Play together is on. Choose any adventure.",
    "Spela tillsammans är på. Välj vilket äventyr du vill.",
  ],
  lockedHint: [
    "Finish a routine task to unlock its rescue. Completed rescues stay here to revisit.",
    "Gör klart en rutinuppgift för att låsa upp dess räddning. Avklarade räddningar finns kvar här.",
  ],
  happyEnding: ["Happy ending", "Ett glatt slut"],
  letsPlay: ["Let’s play", "Nu leker vi"],
  taskUnlock: ["Task unlock", "Lås upp med en uppgift"],
  lockedToast: [
    "This adventure opens when its routine task is done. Grown-ups can also turn on Play together.",
    "Äventyret öppnas när rutinuppgiften är klar. Vuxna kan också sätta på Spela tillsammans.",
  ],
  littleHelp: ["A little help from you", "Lite hjälp från dig"],
  grownups: ["Grown-ups", "Vuxna"],
  playTogether: ["Play together", "Spela tillsammans"],
  openFifty: [
    "Open all 50 missions for free play.",
    "Öppna alla 50 uppdrag för fri lek.",
  ],
  editRoutine: ["Edit {mode} routine", "Redigera rutinen för {mode}"],
  taskLimit: ["{count} / 10 tasks", "{count} / 10 uppgifter"],
  editorHint: [
    "Each task gets its own mission. Repeated tasks are welcome. Morning and bedtime refresh each day. Any-time stays until you clear it.",
    "Varje uppgift får ett eget uppdrag. Samma uppgift får finnas flera gånger. Morgon och kväll förnyas varje dag. När som helst finns kvar tills du tömmer rutinen.",
  ],
  moveUp: ["Move task {number} up", "Flytta upp uppgift {number}"],
  undo: ["Undo", "Ångra"],
  removeTask: ["Remove task {number}", "Ta bort uppgift {number}"],
  rescueMission: ["Rescue mission", "Räddningsuppdrag"],
  add: ["Add", "Lägg till"],
  clearRoutine: ["Clear this routine", "Töm den här rutinen"],
  done: ["Done", "Klart"],
  saveNote: [
    "Progress saves in this browser on this device.",
    "Framstegen sparas i den här webbläsaren på den här enheten.",
  ],
  tenAlready: [
    "This routine already has ten tasks.",
    "Den här rutinen har redan tio uppgifter.",
  ],
  clearConfirm: [
    "Clear the tasks in this routine? Unfinished unlocked rescues will still be available.",
    "Vill du tömma den här rutinens uppgifter? Upplåsta räddningar som inte är klara finns kvar.",
  ],
  freshDay: [
    "A new day has started. Your routine has refreshed.",
    "En ny dag har börjat. Din rutin har förnyats.",
  ],
  changedTab: [
    "Progress updated from another tab. Continue with the latest save.",
    "Framstegen uppdaterades från en annan flik. Fortsätt med den senaste sparningen.",
  ],
  paradeEyebrow: [
    "Every little step made a difference",
    "Varje litet steg gjorde skillnad",
  ],
  hooray: ["Hooray, little helper!", "Hurra, lilla hjälpreda!"],
  paradeMessage: [
    "Your routine is done. Your friends are here to say thank you.",
    "Din rutin är klar. Dina vänner är här för att säga tack.",
  ],
  paradeDescription: [
    "Your animal friends celebrate in a parade",
    "Dina djurvänner firar i en parad",
  ],
  backTown: ["Back to my town", "Tillbaka till min stad"],
  close: ["Close", "Stäng"],
  returnTown: ["Save and return to town", "Spara och gå tillbaka till staden"],
  happyLittleEnding: ["A happy little ending", "Ett litet glatt slut"],
  yourMission: ["Your rescue mission", "Ditt räddningsuppdrag"],
  repeatInstruction: ["Repeat instruction", "Upprepa instruktionen"],
  helloInstruction: [
    "Tap {friend} to say hello.",
    "Tryck på {friend} för att säga hej.",
  ],
  touchRub: ["Touch and rub", "Tryck och gnugga"],
  rescueComplete: ["Rescue complete", "Räddningen är klar"],
  backRoutine: ["Back to my routine", "Tillbaka till min rutin"],
  meetFriend: ["Meet your friend", "Träffa din vän"],
  helpFriend: ["Help your friend", "Hjälp din vän"],
  sayHello: ["Say hello", "Säg hej"],
  lendHand: ["Lend a hand", "Hjälp till"],
  actionProgress: ["{done} of {total}", "{done} av {total}"],
  helloHelper: ["Hello, helper!", "Hej, hjälpreda!"],
  playFriend: ["Play with your friend", "Lek med din vän"],
  bush: ["Look behind bush {number}", "Titta bakom buske {number}"],
  deliverHere: ["Deliver here", "Lämna här"],
  placePiece: ["Place piece {number} here", "Lägg del {number} här"],
  selectPiece: [
    "{piece} {number}. Select then choose a matching place, or drag.",
    "{piece} {number}. Välj och tryck på rätt plats, eller dra.",
  ],
  clearPatch: ["Clear patch {number}", "Gör rent fläck {number}"],
  nextStop: ["Next stop", "Nästa stopp"],
  stop: ["Stop {number}", "Stopp {number}"],
  guideFriend: [
    "Drag your friend along the path, or select the next star",
    "Dra din vän längs vägen, eller tryck på nästa stjärna",
  ],
  areaProgress: [
    "{area}. {done} of 5 missions completed{ready}",
    "{area}. {done} av 5 uppdrag klara{ready}",
  ],
  readySuffix: [". Rescue ready", ". Räddning redo"],
  pet: ["Say hello to {friend}", "Säg hej till {friend}"],
  rescueSign: ["RESCUE", "RÄDDNING"],
  careSign: ["CARE", "HJÄLP"],
  fireSign: ["FIRE STATION", "BRANDSTATION"],
  farmSign: ["HAPPY FARM", "GLADA GÅRDEN"],
  cottageSign: ["CARE COTTAGE", "HJÄLPSTUGAN"],
};

export function t(key, values = {}) {
  const pair = COPY[key];
  if (!pair) throw new Error("Missing translation: " + key);
  return pair[language === "sv" ? 1 : 0].replace(/\{(\w+)\}/g, (_, name) =>
    String(values[name] ?? ""),
  );
}

const tasks = {
  pee: ["Pee", "Kissa"],
  teeth: ["Brush teeth", "Borsta tänderna"],
  water: ["Drink water", "Dricka vatten"],
  food: ["Eat breakfast", "Äta frukost"],
  dressed: ["Get dressed", "Klä på sig"],
  hands: ["Wash hands", "Tvätta händerna"],
  bath: ["Have a bath", "Bada"],
  potty: ["Potty", "Bajsa"],
  tidy: ["Tidy up", "Städa undan"],
  bed: ["Ready for bed", "Göra sig klar för sängen"],
};
const areas = {
  animals: ["Animal friends", "Djurvänner"],
  fire: ["Fire station", "Brandstationen"],
  build: ["Builders’ yard", "Byggplatsen"],
  care: ["Care cottage", "Hjälpstugan"],
  transport: ["On the move", "På väg"],
  park: ["Playtime park", "Lekparken"],
  harbor: ["Little harbor", "Lilla hamnen"],
  farm: ["Happy farm", "Glada gården"],
  weather: ["Weather helpers", "Väderhjälparna"],
  party: ["Town square", "Torget"],
};
const characters = {
  firetruck: ["the fire engine", "brandbilen"],
  crane: ["the crane", "lyftkranen"],
  truck: ["the truck", "lastbilen"],
  bus: ["the bus", "bussen"],
  boat: ["the boat", "båten"],
  train: ["the train", "tåget"],
  cat: ["the kitten", "kattungen"],
  dog: ["the puppy", "valpen"],
  bunny: ["Bunny", "Kaninen"],
  bear: ["Bear", "Björnen"],
  teddy: ["Teddy", "Nallen"],
  pony: ["the pony", "ponnyn"],
  dino: ["Dinosaur", "Dinosaurien"],
  duck: ["the duckling", "ankungen"],
  chick: ["the chick", "kycklingen"],
  hedgehog: ["the hedgehog", "igelkotten"],
  seal: ["the seal", "sälen"],
  turtle: ["Turtle", "Sköldpaddan"],
};
const props = {
  ladder: "Stegdel",
  plank: "Planka",
  branch: "Gren",
  wheel: "Hjul",
  carrot: "Morot",
  apple: "Äpple",
  berry: "Bär",
  balloon: "Ballong",
  leaf: "Löv",
  hat: "Mössa",
  umbrella: "Paraply",
  key: "Nyckel",
  hose: "Slang",
  light: "Lampa",
  bandage: "Plåster",
  pillow: "Kudde",
  seat: "Sits",
  snow: "Snö",
  cloud: "Moln",
  water: "Vatten",
  sponge: "Svamp",
  brush: "Borste",
  bottle: "Flaska",
  music: "Instrument",
  letter: "Brev",
  stone: "Sten",
  blade: "Vinge",
  hay: "Hö",
  picnic: "Picknickkorg",
  block: "Kloss",
  parcel: "Paket",
  crate: "Låda",
  star: "Stjärna",
};
const translated = (pair) => pair?.[language === "sv" ? 1 : 0];
export const taskName = (task) =>
  translated(tasks[typeof task === "string" ? task : task.type || task.id]) ||
  "";
export const areaName = (area) =>
  translated(areas[typeof area === "string" ? area : area.id]) || "";
export const characterName = (kind) =>
  translated(characters[kind]) ||
  (language === "sv" ? "din vän" : "your friend");
export const propName = (kind) =>
  language === "sv" ? props[kind] || characterName(kind) : kind;
export function localizeMission(mission) {
  if (language === "en") return mission;
  const text = SWEDISH_MISSIONS[mission.id];
  if (!text) throw new Error("Missing Swedish mission: " + mission.id);
  return { ...mission, title: text[0], instruction: text[1], ending: text[2] };
}
