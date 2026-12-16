import { art, prop, animal, vehicle, house, tree, COLORS } from "./art.js";
import { t } from "../i18n.js";
import { save } from "../state.js";

const group = (content, x, y, scale = 1, attrs = "") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" ${attrs}>${content}</g>`;
const button = (content, x, y, attrs, scale = 1) =>
  group(
    '<rect x="-65" y="-65" width="130" height="130" rx="24" fill="transparent"/>' +
      content,
    x,
    y,
    scale,
    `role="button" tabindex="0" ${attrs}`,
  );
export const EXTRA_ACTIVITIES = [
  "rotate",
  "pattern",
  "trace",
  "fill",
  "turn",
  "bubbles",
  "choose",
  "tap",
];
export function stageScenery(mission) {
  const scene = mission.scene;
  if (scene === "building")
    return (
      '<rect x="235" y="335" width="430" height="28" rx="8" fill="#bbac8b"/>' +
      group(vehicle("crane"), 170, 260, 1.1)
    );
  if (scene === "shell") return group(art("crab"), 530, 320, 1.8);
  if (scene === "footprints")
    return [240, 380, 520, 660]
      .map((x, index) =>
        group(prop("boot", COLORS[index]), x, 270, 0.8, 'opacity=".18"'),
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
      group(prop("picnic"), 450, 325, 2.5) +
      (mission.id === "hatching-egg" && mission.stepIndex > 0
        ? group(prop("egg"), 450, 245, 1.5)
        : "")
    );
  if (scene === "roof")
    return house(290, 365, 320, "#e6c79b", "#c49475", t("toyShop"));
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
    return '<ellipse cx="450" cy="325" rx="235" ry="58" fill="#b1bf9e"/><ellipse cx="450" cy="306" rx="224" ry="54" fill="#e5d39e"/><path d="M450 300V190" stroke="#8ba58a" stroke-width="10"/>';
  if (scene === "drawbridge")
    return '<path d="M150 339H750" stroke="#a0cbd0" stroke-width="70"/><path d="M180 315H390L450 175M510 315H720" fill="none" stroke="#b79c74" stroke-width="19"/>';
  if (scene === "tunnel")
    return '<path d="M180 360V244Q450 25 720 244V360" fill="#9da99d" stroke="#bac5b6" stroke-width="28"/>';
  if (scene === "table")
    return '<rect x="210" y="275" width="480" height="53" rx="17" fill="#c5a67d"/><path d="M260 325v80m380-80v80" stroke="#af946f" stroke-width="18"/>';
  if (scene === "icecream")
    return (
      '<path d="M380 260H520L450 395Z" fill="#d7ae73" stroke="#b89767" stroke-width="4"/>' +
      (mission.stepIndex > 0
        ? [310, 250, 190]
            .map((y, i) => group(prop("scoop", COLORS[i]), 450, y, 0.85))
            .join("")
        : "")
    );
  if (scene === "present")
    return group(prop("parcel", "#d6b184"), 450, 290, 2.2);
  if (scene === "photo")
    return [300, 400, 500, 600]
      .map((x, i) =>
        group(animal(["cat", "dog", "bunny", "bear"][i]), x, 295, 1),
      )
      .join("");
  if (scene === "teeth") return group(animal("crocodile"), 450, 265, 2.6);
  if (scene === "tail") return group(animal("pony"), 450, 270, 2.5);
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
  if (scene === "rainbow") return group(prop("rainbow"), 450, 270, 4);
  return null;
}
const pointsFor = (mission) =>
  mission.scene === "sky"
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
export function renderExtra(mission, solved, details) {
  const count = mission.count,
    base = stageScenery(mission) || "",
    positions = Array.from({ length: count }, (_, i) => [
      count === 1 ? 450 : 240 + (i * 420) / (count - 1),
      280,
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
  if (mission.activity === "pattern")
    return (
      base +
      `<g transform="translate(450 145)">${mission.pattern.map((value, i) => group(`<rect x="-32" y="-35" width="64" height="68" rx="17" fill="${solved(i) ? "#d9e8c6" : "#fff9e8"}" stroke="${COLORS[value]}" stroke-width="4"/>${prop("bell", COLORS[value])}`, (i - (count - 1) / 2) * 90, 0, 0.7, `data-pattern-hint="${value}"`)).join("")}</g>` +
      [270, 450, 630]
        .map((x, i) =>
          button(
            `<circle r="76" fill="#fffae9"/>${prop("bell", COLORS[i])}`,
            x,
            325,
            `data-pattern="${i}" aria-label="${t("tapObject", { number: i + 1 })}" class="pattern-bell"`,
            1.1,
          ),
        )
        .join("") +
      button(
        `<circle r="35" fill="#fff7df"/>${prop("music", "#9bb387")}`,
        760,
        135,
        `data-repeat aria-label="${t("repeatPattern")}"`,
        0.6,
      )
    );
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
        points[Math.min(mission.localSolved, 4)][0],
        points[Math.min(mission.localSolved, 4)][1] - 35,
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
            `<rect x="-51" y="-106" width="102" height="178" rx="17" fill="#fffdf2" fill-opacity=".75" stroke="#95b6a1" stroke-width="5"/><rect data-liquid="${i}" x="-44" y="${63 - (solved(i) ? 1 : Math.min(1, details[i] || 0)) * 150}" width="88" height="${(solved(i) ? 1 : Math.min(1, details[i] || 0)) * 150}" rx="10" fill="${mission.prop === "milk" ? "#f4ecd5" : "#97c9d4"}"/><path d="M-55-85H55" stroke="#dba469" stroke-width="4" stroke-dasharray="8 6"/>${group(prop(solved(i) ? "star" : "water"), 0, 105, 0.5)}`,
            x,
            y,
            `data-fill="${i}" aria-label="${t("fillContainer", { number: i + 1 })}" class="fill-container ${solved(i) ? "activity-done" : ""}"`,
          ),
        )
        .join("")
    );
  if (mission.activity === "turn")
    return (
      base +
      button(
        `<circle r="135" fill="#fff8e6" stroke="#cad6b9" stroke-width="5"/><g data-wheel transform="rotate(${details[0] || 0})"><g transform="scale(2.5)">${prop(mission.prop === "wand" ? "wand" : "wheel", COLORS[mission.variantSeed % 4])}</g></g><circle r="112" fill="none" stroke="#a6c294" stroke-width="12" stroke-dasharray="${mission.localSolved * 175.9} 704" transform="rotate(-90)"/>`,
        450,
        280,
        `data-turn aria-label="${t("turnWheel")}"`,
        1.1,
      )
    );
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
            `data-bubble="${i}" aria-label="${t("popBubble", { number: i + 1 })}" class="pop-bubble ${solved(i) ? "bubble-popped" : ""}"`,
            1.2,
          ),
        )
        .join("") +
      group(animal(mission.character), 165, 365, 1.1)
    );
  if (mission.activity === "choose") {
    const correct = mission.variantSeed % 3,
      alternatives =
        mission.prop === "bow"
          ? ["bow", "key", "star"]
          : ["shell", "ball", "triangle"];
    const kinds = [...alternatives];
    [kinds[0], kinds[correct]] = [kinds[correct], kinds[0]];
    return (
      base +
      group(
        `<circle r="90" fill="#fff9e9"/>${prop(mission.prop, "#bac7b0")}`,
        450,
        160,
        1,
      ) +
      [270, 450, 630]
        .map((x, i) =>
          button(
            `<circle r="76" fill="#fffaf0"/>${prop(kinds[i], COLORS[i])}`,
            x,
            350,
            `data-choice="${i}" aria-label="${t("chooseShape", { number: i + 1 })}"`,
          ),
        )
        .join("")
    );
  }
  if (mission.activity === "tap") {
    const single = mission.scene === "egg";
    return (
      base +
      (single ? [[450, 280]] : positions)
        .map(([x, y], i) =>
          button(
            `<circle r="72" fill="#fff8e6" fill-opacity=".8"/>${prop(item(i), COLORS[i % 4])}${solved(i) ? group(prop("star"), 40, -45, 0.35) : ""}`,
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
    dragged = false;
  const timers = [];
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
      details[index] =
        ((details[index] ?? ((index + (mission.variantSeed % 3)) % 3) + 1) +
          1) %
        4;
      node
        .querySelector("[data-rotor]")
        .setAttribute("transform", `rotate(${details[index] * 90})`);
      sound("select");
      if (details[index] === 0) {
        node.classList.add("activity-done");
        mark(index);
      } else save();
    });
  if (mission.activity === "pattern") {
    const bells = [...svg.querySelectorAll("[data-pattern]")];
    const flash = (index) => {
      const node = bells[index];
      node.classList.add("pattern-flash");
      sound("bell-" + index);
      timers.push(
        setTimeout(() => node.classList.remove("pattern-flash"), 320),
      );
    };
    const demonstrate = () => {
      timers.forEach(clearTimeout);
      mission.pattern.forEach((value, i) =>
        timers.push(setTimeout(() => flash(value), i * 530)),
      );
    };
    activate("[data-pattern]", (node) => {
      const index = next();
      if (index === undefined) return;
      if (+node.dataset.pattern === mission.pattern[index]) {
        flash(+node.dataset.pattern);
        mark(index);
      } else {
        flash(mission.pattern[index]);
      }
    });
    activate("[data-repeat]", demonstrate);
    demonstrate();
  }
  if (mission.activity === "trace") {
    const points = pointsFor(mission),
      tool = svg.querySelector("[data-trace-tool]");
    const visit = (index) => {
      if (index !== next()) return;
      svg
        .querySelector(`[data-trace="${index}"]`)
        .classList.add("activity-done");
      tool.setAttribute(
        "transform",
        `translate(${points[index][0]} ${points[index][1] - 35}) scale(.55)`,
      );
      mark(index);
    };
    activate("[data-trace]", (node) => visit(+node.dataset.trace));
    svg.onpointerdown = (event) => {
      if (pointer !== null || !isActive()) return;
      pointer = event.pointerId;
      svg.setPointerCapture(pointer);
    };
    svg.onpointermove = (event) => {
      if (pointer !== event.pointerId || !isActive()) return;
      const index = next();
      if (index === undefined) return;
      const p = position(event),
        target = points[index];
      if (Math.hypot(p.x - target[0], p.y - target[1]) < 70) visit(index);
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
    let rotation = details[0] || 0;
    const advance = (delta) => {
      if (!isActive()) return;
      rotation += delta;
      details[0] = rotation;
      wheel.setAttribute("transform", `rotate(${rotation})`);
      save();
      while (next() !== undefined && rotation >= (next() + 1) * 90)
        mark(next());
    };
    const node = svg.querySelector("[data-turn]");
    node.onclick = () => {
      if (!dragged) advance(90);
      dragged = false;
    };
    onKey(node, () => advance(90));
    node.onpointerdown = (event) => {
      if (pointer !== null || !isActive()) return;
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
      node.classList.add("bubble-popped");
      mark(index);
    });
  if (mission.activity === "choose")
    activate("[data-choice]", (node) => {
      if (+node.dataset.choice === mission.variantSeed % 3) {
        node.classList.add("activity-done");
        mark(0);
      } else {
        node.classList.add("choice-hint");
        timers.push(
          setTimeout(() => node.classList.remove("choice-hint"), 350),
        );
        sound("select");
      }
    });
  if (mission.activity === "tap")
    activate("[data-tap]", (node) => {
      const index = mission.scene === "egg" ? next() : +node.dataset.tap;
      if (index === undefined || solved(index)) return;
      node.classList.add("activity-done");
      if (mission.scene === "egg") {
        const crack = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        crack.setAttribute("d", `M${-20 + index * 15} -20l10 15-7 12 10 12`);
        crack.setAttribute("stroke", "#ae9978");
        crack.setAttribute("stroke-width", "3");
        crack.setAttribute("fill", "none");
        node.appendChild(crack);
      }
      mark(index);
    });
  const release = (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    clearInterval(interval);
    interval = null;
    save();
  };
  svg.onpointerup = release;
  svg.onpointercancel = release;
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
    timers.forEach(clearTimeout);
    document.removeEventListener("visibilitychange", visibility);
  };
}
