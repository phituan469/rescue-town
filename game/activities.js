import { art, prop, animal, vehicle, house, COLORS } from "./art.js";
import { t } from "../i18n.js";
import { save } from "../state.js";
import { buildingPlatform } from "./collections.js";
import { airfieldScenery } from "./airfield.js";

const group = (content, x, y, scale = 1, attrs = "") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" ${attrs}>${content}</g>`;
const button = (content, x, y, attrs, scale = 1, tabIndex = 0) =>
  group(
    '<rect x="-65" y="-65" width="130" height="130" rx="24" fill="transparent"/>' +
      content,
    x,
    y,
    scale,
    `role="button" tabindex="${tabIndex}" ${attrs}`,
  );
export const EXTRA_ACTIVITIES = [
  "rotate",
  "bells",
  "trace",
  "fill",
  "turn",
  "bubbles",
  "choose",
  "tap",
];
export function stageScenery(mission) {
  const scene = mission.scene;
  const airfield = airfieldScenery(mission);
  if (airfield) return airfield;
  if (scene === "sand")
    return (
      '<rect x="260" y="210" width="380" height="180" rx="35" fill="#e0c991" stroke="#bba079" stroke-width="13"/>' +
      ["shell", "star", "car"]
        .map((kind, i) => group(art(kind), 350 + i * 100, 300, 0.65))
        .join("")
    );
  if (scene === "gate")
    return (
      '<path d="M250 200V365M650 200V365M250 225H650M250 340H650M290 225V340M370 225V340M450 225V340M530 225V340M610 225V340" fill="none" stroke="#b7a07b" stroke-width="11"/>' +
      group(animal("dog"), 710, 300, 1.25)
    );
  if (scene === "grill")
    return (
      '<rect x="270" y="220" width="350" height="110" rx="30" fill="#81988b"/><path d="M290 245H600M290 268H600M290 291H600" stroke="#526d63" stroke-width="8"/><path d="M310 330v65m270-65v65" stroke="#71897a" stroke-width="12"/>' +
      group(animal("bear"), 720, 300, 1.1)
    );
  if (scene === "swings")
    return (
      '<path d="M240 370V150H660V370" fill="none" stroke="#b49a72" stroke-width="13"/>' +
      [300, 400, 500, 600]
        .map(
          (x) =>
            `<path d="M${x - 25} 150V305M${x + 25} 150V305" stroke="#9f9274" stroke-width="4"/>`,
        )
        .join("")
    );
  if (scene === "seesaw")
    return '<path d="M400 385 450 305 500 385Z" fill="#bba274"/><path d="M290 305H610" stroke="#d9c8a2" stroke-width="5" stroke-dasharray="8 9"/>';
  if (scene === "cargo")
    return '<path d="M220 315H680L625 385H275Z" fill="#669fbd"/><path d="M245 330H655" stroke="#f6e8c4" stroke-width="9"/><path d="M675 315V220H740V350" fill="#f5e5c4"/><rect x="690" y="235" width="35" height="30" rx="4" fill="#a5c7cf"/>';
  if (scene === "lighthouse")
    return '<path d="M370 370 395 140H505L530 370Z" fill="#f3e2c2" stroke="#c9b18a" stroke-width="5"/><path d="M389 185H511M381 260H519M373 335H527" stroke="#dc9d84" stroke-width="22"/><rect x="385" y="100" width="130" height="50" rx="8" fill="#9fbdbe"/><path d="M370 100 450 55 530 100Z" fill="#aa8e78"/>';
  if (scene === "coats")
    return [300, 400, 500, 600]
      .map(
        (x, i) =>
          group(animal(["cat", "dog", "bunny", "bear"][i]), x, 300, 1.1) +
          `<path d="M${x - 28} 314V348H${x + 28}V314" fill="#a8bfae"/>`,
      )
      .join("");
  if (scene === "cart")
    return '<path d="M235 315H665V255M235 255V315" stroke="#a68d6b" stroke-width="10" fill="#d4bb91"/><path d="M665 305H725" stroke="#a68d6b" stroke-width="8"/><g fill="#526c60"><circle cx="290" cy="337" r="22"/><circle cx="610" cy="337" r="22"/></g>';
  if (scene === "eggs")
    return '<rect x="220" y="240" width="460" height="110" rx="24" fill="#d9c7a1" stroke="#b3a17d" stroke-width="5"/>';
  if (scene === "building")
    return buildingPlatform() + group(vehicle("crane"), 245, 290, 1.7);
  if (scene === "shell") return group(art("crab"), 530, 320, 1.8);
  if (scene === "footprints")
    return [240, 380, 520, 660]
      .map((x) =>
        group(prop("boot", "#78947f"), x, 270, 0.8, 'opacity=".18"'),
      )
      .join("");
  if (scene === "drain")
    return (
      '<circle cx="450" cy="285" r="125" fill="#aebdb2" stroke="#8ea294" stroke-width="8"/>' +
      [-60, -20, 20, 60]
        .map(
          (x) =>
            `<path d="M${450 + x} 195V375" stroke="#6b8d7c" stroke-width="13" stroke-linecap="round"/>`,
        )
        .join("")
    );
  if (scene === "fence")
    return (
      '<path d="M210 360H690M210 280H690M240 250V390M375 250V390M510 250V390M645 250V390" stroke="#c4ac83" stroke-width="12" fill="none"/>' +
      group(art("pony"), 710, 300, 1.1)
    );
  if (!scene) return null;
  if (["water", "pond", "underwater"].includes(scene))
    return (
      '<path d="M140 260Q450 190 760 260V365H140Z" fill="#a6d1d2" opacity=".75"/>' +
      (scene === "underwater" ? group(art("octopus"), 450, 285, 1.6) : "")
    );
  if (scene === "nest")
    return (
      group(prop("nest"), 450, 325, 2.1) +
      (mission.id === "hatching-egg" && mission.stepIndex > 0
        ? group(prop("egg"), 450, 245, 1.5)
        : "")
    );
  if (scene === "roof")
    return house(290, 365, 320, "#e6c79b", "#c49475", mission.id === "farm-barn-roof" ? "" : t("toyShop"));
  if (scene === "ramp")
    return '<path d="M240 337 650 220V250L240 367Z" fill="#b9b69a"/><path d="M650 220v150" stroke="#9e9272" stroke-width="8"/>';
  if (scene === "slide")
    return (
      '<path d="M255 180H370Q370 330 662 350" fill="none" stroke="#a3c9bd" stroke-width="40" stroke-linecap="round"/><path d="M250 180V366M327 180V366" stroke="#bda976" stroke-width="8"/>' +
      (mission.activity === "build" && mission.prop === "block"
        ? ""
        : '<path d="M250 210h77M250 250h77M250 290h77M250 330h77" stroke="#bda976" stroke-width="8"/>')
    );
  if (scene === "burrow")
    return '<path d="M240 366Q230 130 450 145Q670 130 660 366Z" fill="#b5c69a"/><path d="M340 366V285Q450 160 560 285V366Z" fill="#8e9c74"/>';
  if (scene === "mixer") return group(vehicle("mixer"), 450, 245, 2.5);
  if (scene === "parking")
    return Array.from(
      { length: 4 },
      (_, i) =>
        `<path d="M${210 + i * 135} 210v104h105V210" fill="none" stroke="#f9f3d9" stroke-width="6"/>`,
    ).join("");
  if (scene === "road" || scene === "path")
    return '<path d="M170 310H730" stroke="#a4b6a1" stroke-width="100" stroke-linecap="round"/><path d="M170 310H730" stroke="#f7efd5" stroke-width="4" stroke-dasharray="15 17"/>';
  if (scene === "garden" || scene === "rain")
    return (
      '<path d="M230 330H690" stroke="#b1a078" stroke-width="65" stroke-linecap="round"/>' +
      [280, 390, 500, 610]
        .map((x) => group(prop("seed"), x, 320, 0.45))
        .join("")
    );
  if (scene === "bed")
    return (
      '<rect x="270" y="270" width="360" height="102" rx="30" fill="#b4c5ad"/><path d="M270 272v125m360-125v125" stroke="#b59e7b" stroke-width="13"/>' +
      group(animal(mission.character), 450, 265, 1.8)
    );
  if (scene === "train")
    return (
      '<path d="M190 343H735" stroke="#879b90" stroke-width="9"/>' +
      [280, 450, 620].map((x) => group(vehicle("train"), x, 285, 1.3)).join("")
    );
  if (scene === "charging")
    return (
      group(vehicle("bus"), 520, 300, 2.1) +
      '<rect x="230" y="180" width="110" height="150" rx="18" fill="#8dae9a"/><rect x="247" y="201" width="76" height="48" rx="8" fill="#d9e8ce"/>'
    );
  if (scene === "bicycle") return group(vehicle("bicycle"), 450, 275, 2.3);
  if (scene === "roundabout")
    return (
      '<ellipse cx="450" cy="325" rx="235" ry="58" fill="#b1bf9e"/><ellipse cx="450" cy="306" rx="224" ry="54" fill="#e5d39e"/><path d="M450 300V190" stroke="#8ba58a" stroke-width="10"/>' +
      (mission.passengers || [])
        .map((kind, i) => group(animal(kind), 265 + i * 125, 312, 0.75))
        .join("")
    );
  if (scene === "drawbridge")
    return '<path d="M150 339H750" stroke="#a0cbd0" stroke-width="70"/><path d="M180 315H390L450 175M510 315H720" fill="none" stroke="#b79c74" stroke-width="19"/>';
  if (scene === "tunnel")
    return '<path d="M180 360V244Q450 25 720 244V360" fill="#9da99d" stroke="#bac5b6" stroke-width="28"/>';
  if (scene === "table")
    return (
      '<rect x="210" y="275" width="480" height="53" rx="17" fill="#c5a67d"/><path d="M260 325v80m380-80v80" stroke="#af946f" stroke-width="18"/>' +
      (mission.stepIndex > 0
        ? mission.previousPieces
            .map(({ kind, color }, i) =>
              group(
                prop(kind, color),
                300 + i * 100,
                285,
                0.7,
              ),
            )
            .join("")
        : "")
    );
  if (scene === "icecream")
    return (
      '<path d="M380 260H520L450 395Z" fill="#d7ae73" stroke="#b89767" stroke-width="4"/>' +
      (mission.stepIndex > 0
        ? mission.previousPieces
            .map(({ kind, color }, i) => group(prop(kind, color), 450, 310 - i * 60, 0.85))
            .join("")
        : "")
    );
  if (scene === "present")
    return group(prop("parcel", "#d6b184"), 450, 290, 2.2);
  if (scene === "photo")
    return (mission.passengers || [])
      .map((kind, i) => group(animal(kind), 270 + i * 120, 295, 0.9))
      .join("");
  if (scene === "teeth") return group(animal("crocodile"), 450, 265, 2.6);
  if (scene === "tail")
    return (
      group(animal("pony"), 450, 270, 2.5) +
      '<path d="M520 300Q610 245 585 365" stroke="#96765c" stroke-width="18" fill="none" stroke-linecap="round"/>'
    );
  if (scene === "sun")
    return '<circle cx="450" cy="245" r="95" fill="#efd17b"/>';
  if (scene === "friends" || scene === "fields")
    return [270, 390, 510, 630]
      .map((x, i) =>
        group(
          animal(
            scene === "fields" ? "sheep" : ["cat", "dog", "bunny", "bear"][i],
          ),
          x,
          300,
          1.1,
        ),
      )
      .join("");
  if (scene === "kite") return group(prop("kite"), 450, 250, 2.2);
  if (scene === "rainbow")
    return group(
      prop("rainbow"),
      450,
      270,
      4,
      mission.activity === "build" ? 'opacity=".15"' : "",
    );
  return null;
}
export function distanceToSegment(point, start, end) {
  const dx = end.x - start.x,
    dy = end.y - start.y,
    length = dx * dx + dy * dy;
  const t = length
    ? Math.max(
        0,
        Math.min(
          1,
          ((point.x - start.x) * dx + (point.y - start.y) * dy) / length,
        ),
      )
    : 0;
  return Math.hypot(point.x - start.x - t * dx, point.y - start.y - t * dy);
}
const pointsFor = (mission) => {
  if (mission.scene === "slide")
    return [
      [255, 180],
      [365, 190],
      [425, 275],
      [535, 330],
      [650, 350],
    ];
  if (mission.scene === "tail")
    return [
      [530, 295],
      [560, 280],
      [590, 292],
      [595, 330],
      [585, 365],
    ];
  if (["road", "path", "garden"].includes(mission.scene))
    return [
      [220, 310],
      [335, 310],
      [450, 310],
      [565, 310],
      [685, 310],
    ];
  if (mission.area === "airfield") {
    if (mission.outcome === "air-night-landing" || mission.outcome === "air-helipad")
      return [[225, 135], [345, 174], [452, 220], [556, 273], [667, 330]];
    if (mission.outcome === "air-show")
      return [[220, 300], [327, 181], [442, 140], [558, 189], [677, 270]];
  }
  if (mission.scene === "charging")
    return [
      [285, 300],
      [350, 340],
      [420, 350],
      [475, 330],
      [520, 300],
    ];
  return mission.scene === "sky"
    ? [
        [230, 390],
        [335, 320],
        [445, 255],
        [555, 195],
        [670, 130],
      ]
    : [
        [220, 330],
        [335, 245],
        [450, 315],
        [565, 230],
        [685, 305],
      ];
};
const turnProgress = (done, count) => `${done / count} 1`;
const eggCrack = (index) =>
  `<path d="M${-20 + index * 15} -20l10 15-7 12 10 12" stroke="#ae9978" stroke-width="3" fill="none"/>`;

export function renderExtra(mission, solved, details) {
  const count = mission.count,
    base = stageScenery(mission) || "",
    positions = Array.from({ length: count }, (_, i) => [
      count === 1 ? 450 : 240 + (i * 420) / (count - 1),
      mission.activity === "tap" && mission.area === "airfield" && mission.prop === "light" ? 330 : 280,
    ]);
  const item = (index) => mission.props?.[index] || mission.prop;
  if (mission.activity === "rotate")
    return (
      base +
      positions
        .map(([x, y], i) => {
          const turns = details[i] ?? ((i + (mission.variantSeed % 3)) % 3) + 1;
          return button(
            `<circle r="58" fill="#fff8e5" stroke="#b5c6ab" stroke-width="3"/><g transform="rotate(${solved(i) ? 0 : turns * 90})" data-rotor="${i}">${prop(mission.prop, COLORS[i % 4])}</g><path d="M-53 0H0V-53" fill="none" stroke="#6c927c" stroke-width="3" stroke-dasharray="5 6"/>`,
            x,
            y,
            `data-rotate="${i}" aria-label="${t("turnPiece", { number: i + 1 })}" class="rotate-piece ${solved(i) ? "activity-done" : ""}"`,
          );
        })
        .join("")
    );
  if (mission.activity === "bells")
    return base + positions.map(([x, y], i) =>
      button(
        `<circle r="76" fill="${solved(i) ? "#d9e8c6" : "#fffae9"}"/>${prop("bell", COLORS[i])}${solved(i) ? group(prop("star"), 46, -44, 0.35) : ""}`,
        x, y, `data-bell="${i}" aria-label="${t("ringBell", { number: i + 1 })}" class="mission-bell${solved(i) ? " activity-done" : ""}"`, 1.1,
      ),
    ).join("");
  if (mission.activity === "trace") {
    const points = pointsFor(mission);
    return (
      base +
      `<path d="M${points.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#c8d6b9" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M${points.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#fffae6" stroke-width="5" stroke-dasharray="9 13" stroke-linecap="round"/>` +
      points
        .map(([x, y], i) =>
          button(
            `<circle r="43" fill="${solved(i) ? "#96b78e" : "#f6dea0"}" stroke="#fff9e5" stroke-width="5"/>${prop("star", solved(i) ? "#b9cf9e" : "#e2b96b")}`,
            x,
            y,
            `data-trace="${i}" aria-label="${t("tracePoint", { number: i + 1 })}" class="trace-point ${solved(i) ? "activity-done" : ""}"`,
            0.8,
          ),
        )
        .join("") +
      group(
        art(mission.prop),
        points[mission.lastAction ?? 0][0],
        points[mission.lastAction ?? 0][1] - 35,
        0.55,
        'data-trace-tool pointer-events="none"',
      )
    );
  }
  if (mission.activity === "fill")
    return (
      base +
      positions
        .map(([x, y], i) =>
          button(
            `<rect x="-51" y="-106" width="102" height="178" rx="17" fill="#fffdf2" fill-opacity=".75" stroke="#95b6a1" stroke-width="5"/><rect data-liquid="${i}" x="-44" y="${63 - (solved(i) ? 1 : Math.min(1, details[i] || 0)) * 150}" width="88" height="${(solved(i) ? 1 : Math.min(1, details[i] || 0)) * 150}" rx="10" fill="${mission.prop === "milk" ? "#f4ecd5" : mission.prop === "cement" ? "#b2bab1" : "#97c9d4"}"/><path d="M-55-85H55" stroke="#dba469" stroke-width="4" stroke-dasharray="8 6"/>${group(prop(solved(i) ? "star" : "water"), 0, 105, 0.5)}`,
            x,
            y,
            `data-fill="${i}" aria-label="${t("fillContainer", { number: i + 1 })}" class="fill-container ${solved(i) ? "activity-done" : ""}"`,
          ),
        )
        .join("")
    );
  if (mission.activity === "turn") {
    const turnArt = ["wand", "propeller"].includes(mission.prop) ? mission.prop : "wheel";
    const label = turnArt === "propeller" ? "turnPropeller" : "turnWheel";
    return (
      base +
      button(
        `<circle r="135" fill="#fff8e6" stroke="#cad6b9" stroke-width="5"/><g data-wheel transform="rotate(${details[0] || 0})"><g transform="scale(2.5)">${prop(turnArt, COLORS[mission.variantSeed % 4])}</g></g><circle r="112" fill="none" stroke="#a6c294" stroke-width="12" data-turn-progress pathLength="1" stroke-dasharray="${turnProgress(mission.localSolved, count)}" transform="rotate(-90)"/>`,
        450,
        280,
        `data-turn aria-label="${t(label)}"`,
        1.1,
      )
    );
  }
  if (mission.activity === "bubbles")
    return (
      base +
      [
        [260, 235],
        [430, 310],
        [600, 220],
        [720, 345],
      ]
        .slice(0, count)
        .map(([x, y], i) =>
          button(
            prop("bubble"),
            x,
            y,
            `data-bubble="${i}" aria-label="${t("popBubble", { number: i + 1 })}" class="pop-bubble ${solved(i) ? "bubble-popped" : ""}" ${solved(i) ? 'aria-hidden="true"' : ""}`,
            1.2,
            solved(i) ? -1 : 0,
          ),
        )
        .join("") +
      group(animal(mission.character), 165, 365, 1.1)
    );
  if (mission.activity === "choose") {
    return base + [270, 450, 630].map((x, i) =>
      button(
        `<circle r="76" fill="#fffaf0"/>${prop(mission.prop, COLORS[i])}`,
        x, 385, `data-choice="${i}" aria-label="${t("chooseItem", { number: i + 1 })}"`,
      ),
    ).join("");
  }
  if (mission.activity === "tap") {
    const single = mission.scene === "egg";
    const cracks = single
      ? Array.from({ length: count }, (_, index) => solved(index) ? eggCrack(index) : "").join("")
      : "";
    return (
      base +
      (single ? [[450, 280]] : positions)
        .map(([x, y], i) =>
          button(
            `<circle r="72" fill="#fff8e6" fill-opacity=".8"/>${prop(item(i), COLORS[i % 4])}${solved(i) ? group(prop("star"), 40, -45, 0.35) : ""}${cracks}`,
            x,
            y,
            `data-tap="${i}" aria-label="${t("tapObject", { number: i + 1 })}" class="tap-item ${solved(i) ? "activity-done" : ""}"`,
            single ? 1.8 : 1,
          ),
        )
        .join("")
    );
  }
  return "";
}
export function bindExtra({
  svg,
  mission,
  run,
  solved,
  mark,
  position,
  sound,
  isActive,
}) {
  let pointer = null,
    interval = null,
    previousAngle = null,
    previousPoint = null,
    dragged = false;
  let turnTap;
  const bellTimers = [];
  const key = mission.activity + "-" + mission.offset;
  const details = (run.details[key] ||= []);
  const onKey = (node, callback) =>
    (node.onkeydown = (event) => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        callback();
      }
    });
  const activate = (selector, callback) =>
    svg.querySelectorAll(selector).forEach((node) => {
      node.onclick = () => {
        if (isActive()) callback(node);
      };
      onKey(node, () => {
        if (isActive()) callback(node);
      });
    });
  const next = () =>
    Array.from({ length: mission.count }, (_, i) => i).find((i) => !solved(i));
  if (mission.activity === "rotate")
    activate("[data-rotate]", (node) => {
      const index = +node.dataset.rotate;
      if (solved(index)) return;
      node.querySelector("[data-rotor]").setAttribute("transform", "rotate(0)");
      node.classList.add("activity-done");
      mark(index);
    });
  if (mission.activity === "bells")
    activate("[data-bell]", (node) => {
      const index = +node.dataset.bell;
      clearTimeout(bellTimers[index]);
      node.classList.add("bell-ringing");
      bellTimers[index] = setTimeout(() => node.classList.remove("bell-ringing"), 320);
      sound("bell-" + index);
      if (solved(index)) return;
      node.classList.add("activity-done");
      node.querySelector("circle").setAttribute("fill", "#d9e8c6");
      node.insertAdjacentHTML("beforeend", group(prop("star"), 46, -44, 0.35));
      mark(index);
    });
  if (mission.activity === "trace") {
    const points = pointsFor(mission),
      tool = svg.querySelector("[data-trace-tool]");
    const visit = (index) => {
      if (solved(index) || !isActive()) return;
      svg.querySelector(`[data-trace="${index}"]`).classList.add("activity-done");
      tool.setAttribute(
        "transform",
        `translate(${points[index][0]} ${points[index][1] - 35}) scale(.55)`,
      );
      mark(index);
    };
    const sweep = (point) => {
      points.forEach(([x, y], i) => {
        if (distanceToSegment({ x, y }, previousPoint || point, point) <= 76) visit(i);
      });
      previousPoint = point;
    };
    activate("[data-trace]", (node) => visit(+node.dataset.trace));
    svg.onpointerdown = (event) => {
      if (pointer !== null || !isActive()) return;
      pointer = event.pointerId;
      previousPoint = null;
      svg.setPointerCapture(pointer);
      sweep(position(event));
    };
    svg.onpointermove = (event) => {
      if (pointer === event.pointerId && isActive()) sweep(position(event));
    };
  }
  if (mission.activity === "fill") {
    const update = (index, amount) => {
      if (solved(index) || !isActive()) return;
      details[index] = Math.min(1, (details[index] || 0) + amount);
      const liquid = svg.querySelector(`[data-liquid="${index}"]`);
      liquid.setAttribute("y", String(63 - details[index] * 150));
      liquid.setAttribute("height", String(details[index] * 150));
      if (details[index] >= 1) {
        svg
          .querySelector(`[data-fill="${index}"]`)
          .classList.add("activity-done");
        mark(index);
      } else save();
    };
    svg.querySelectorAll("[data-fill]").forEach((node) => {
      const index = +node.dataset.fill;
      node.onpointerdown = (event) => {
        if (pointer !== null || solved(index) || !isActive()) return;
        pointer = event.pointerId;
        svg.setPointerCapture(pointer);
        update(index, 0.1);
        interval = setInterval(() => update(index, 0.1), 90);
      };
      onKey(node, () => update(index, 0.25));
    });
  }
  if (mission.activity === "turn") {
    const wheel = svg.querySelector("[data-wheel]");
    const ring = svg.querySelector("[data-turn-progress]");
    const node = svg.querySelector("[data-turn]");
    let rotation = Math.max(details[0] || 0, mission.localSolved * 90);
    let credited = mission.localSolved;
    const advance = (delta, persist = false) => {
      if (!isActive()) return;
      rotation = Math.min(mission.count * 90, rotation + delta);
      details[0] = rotation;
      wheel.setAttribute("transform", `rotate(${rotation})`);
      const before = credited;
      while (credited < mission.count && rotation >= (credited + 1) * 90)
        mark(credited++);
      ring.setAttribute("stroke-dasharray", turnProgress(credited, mission.count));
      if (persist && credited === before) save();
    };
    turnTap = () => advance(90, true);
    onKey(node, turnTap);
    node.onclick = (event) => {
      if (event.detail === 0) turnTap();
    };
    node.onpointerdown = (event) => {
      if (pointer !== null || !isActive() || event.button !== 0) return;
      pointer = event.pointerId;
      dragged = false;
      const p = position(event);
      previousAngle = (Math.atan2(p.y - 280, p.x - 450) * 180) / Math.PI;
      svg.setPointerCapture(pointer);
    };
    svg.onpointermove = (event) => {
      if (pointer !== event.pointerId || !isActive()) return;
      const p = position(event),
        angle = (Math.atan2(p.y - 280, p.x - 450) * 180) / Math.PI;
      let delta = angle - previousAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      previousAngle = angle;
      if (Math.abs(delta) > 2) {
        dragged = true;
        advance(Math.min(45, Math.abs(delta)));
      }
    };
  }
  if (mission.activity === "bubbles")
    activate("[data-bubble]", (node) => {
      const index = +node.dataset.bubble;
      if (solved(index)) return;
      const hadFocus = document.activeElement === node;
      node.classList.add("bubble-popped");
      node.setAttribute("tabindex", "-1");
      node.setAttribute("aria-hidden", "true");
      mark(index);
      if (hadFocus)
        svg.querySelector('[data-bubble]:not(.bubble-popped)')?.focus({ preventScroll: true });
    });
  if (mission.activity === "choose")
    activate("[data-choice]", (node) => {
      details[0] = +node.dataset.choice;
      node.classList.add("activity-done");
      mark(0);
    });
  if (mission.activity === "tap")
    activate("[data-tap]", (node) => {
      const index = mission.scene === "egg" ? next() : +node.dataset.tap;
      if (index === undefined || solved(index)) return;
      node.classList.add("activity-done");
      if (mission.scene === "egg")
        node.insertAdjacentHTML("beforeend", eggCrack(index));
      mark(index);
    });
  const release = (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    clearInterval(interval);
    interval = null;
    if (turnTap && !dragged && event.type === "pointerup") turnTap();
    else save();
  };
  svg.onpointerup = release;
  svg.onpointercancel = release;
  svg.onlostpointercapture = release;
  const visibility = () => {
    if (!document.hidden) return;
    pointer = null;
    clearInterval(interval);
    interval = null;
    previousAngle = null;
    save();
  };
  document.addEventListener("visibilitychange", visibility);
  return () => {
    pointer = null;
    clearInterval(interval);
    bellTimers.forEach(clearTimeout);
    document.removeEventListener("visibilitychange", visibility);
  };
}
