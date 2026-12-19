import {
  animal,
  prop,
  tree,
  house,
  sceneBackground,
  COLORS,
} from "./art.js";
import { actor, isVehicle, poseActor, PASSENGERS } from "./actors.js";
import { timeline } from "./timeline.js";
import { bindHeartBurst, celebrationMotion, heartBurstMarkup } from "./celebration.js";
import { stageScenery } from "./activities.js";
import { AIRFIELD_OUTCOMES, airfieldOutcome, bindAirfieldOutcome } from "./airfield.js";
import { t } from "../i18n.js";
import { buildingPlatform, collectedItems, collectionLayout } from "./collections.js";

export const OUTCOME_TYPES = new Set([
  "bell",
  "climb",
  "reunite",
  "home",
  "cross",
  "discover",
  "clear",
  "shine",
  "drive",
  "fill",
  "slide",
  "build",
  "flow",
  "shake",
  "swish",
  "eat",
  "sleep",
  "hop",
  "deliver",
  "sail",
  "swing",
  "float",
  "seesaw",
  "swim",
  "shelter",
  "spin",
  "music",
  "wave",
  "nest",
  "pour",
  "smile",
  "hatch",
  "board",
  "land",
  "glow",
  "soar",
  "bubbles",
  "grow",
  "rainbow",
  "sunrise",
  "gift",
  "photo",
  "bubble",
  "walk",
  ...AIRFIELD_OUTCOMES,
]);
const g = (content, x, y, scale = 1, attrs = "") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" ${attrs}>${content}</g>`;
const ease = (u) => u * u * (3 - 2 * u);
const interpolate = (points, u) => {
  const part = Math.min(points.length - 2, Math.floor(u * (points.length - 1))),
    local = u === 1 ? 1 : u * (points.length - 1) - part;
  return [
    points[part][0] + (points[part + 1][0] - points[part][0]) * ease(local),
    points[part][1] + (points[part + 1][1] - points[part][1]) * ease(local),
  ];
};
const RESULT_CENTERS = {
  "air-windsock": [510, 258],
  bell: [450, 150],
  bubble: [450, 190],
  build: [462, 300],
  clear: [345, 260],
  eat: [450, 310],
  fill: [375, 245],
  float: [450, 183],
  flow: [450, 315],
  glow: [450, 125],
  grow: [450, 270],
  music: [450, 240],
  photo: [450, 275],
  pour: [400, 340],
  rainbow: [450, 215],
  shelter: [450, 150],
  spin: [450, 210],
  sunrise: [450, 170],
};
const MISSION_RESULT_CENTERS = {
  "electric-bus": [450, 220],
  "firefly-meadow": [450, 220],
  "party-star-lanterns": [450, 175],
  "leaky-hydrant": [450, 245],
  "puddle-drain": [450, 335],
  "roundabout-friends": [450, 290],
  "toy-shop-roof": [450, 160],
};
const RESULT_RAYS = 8;

function resultAccent(center) {
  if (!center) return "";
  return `<g data-result-accent transform="translate(${center.join(" ")})" opacity="0" aria-hidden="true" pointer-events="none">
    <circle data-result-ring r="42" fill="none" stroke="#f4bf53" stroke-width="6"/>
    ${Array.from({ length: RESULT_RAYS }, (_, index) =>
      `<g data-result-star>${prop("star", index % 2 ? "#ffedab" : "#f5c75e")}</g>`,
    ).join("")}
  </g>`;
}

function bindResultAccent(svg) {
  const accent = svg.querySelector("[data-result-accent]");
  if (!accent) return () => {};
  const ring = accent.querySelector("[data-result-ring]");
  const rays = Array.from(accent.querySelectorAll("[data-result-star]"), (star, index) => {
    const angle = 2 * Math.PI * index / RESULT_RAYS;
    return { star, x: Math.cos(angle), y: Math.sin(angle) };
  });

  return (progress) => {
    const pulse = Math.min(1, Math.max(0, (progress - 0.12) / 0.68));
    const spread = ease(pulse);
    const opacity = pulse > 0 && pulse < 1 ? Math.sin(pulse * Math.PI) : 0;
    accent.setAttribute("opacity", String(opacity));
    ring.setAttribute("r", String(45 + spread * 104));
    ring.setAttribute("opacity", String(0.8 - pulse * 0.5));
    for (const { star, x, y } of rays) {
      star.setAttribute(
        "transform",
        `translate(${x * (58 + spread * 137)} ${y * (43 + spread * 99)}) scale(${0.28 + opacity * 0.16})`,
      );
    }
  };
}

const hasBandages = (mission) => mission.steps?.some((step) => step.prop === "bandage");
const isKiteFlight = (mission) =>
  mission.outcome === "soar" && mission.steps?.some((step) => step.prop === "kite");

export function outcomeScene(mission) {
  const type = mission.outcome,
    water = ["sail", "swim", "flow", "air-water"].includes(type),
    kind = mission.character;
  let scenery = "",
    path = [
      [450, 290],
      [450, 290],
    ],
    scale = 2.1;
  const airfield = airfieldOutcome(mission);
  if (airfield) {
    ({ scenery, path, scale } = airfield);
  } else if (type === "climb") {
    scenery =
      mission.id === "rooftop-teddy"
        ? house(490, 338, 210, "#e7cba4", "#c19076")
        : mission.id === "station-practice-ladder"
          ? house(555, 350, 210, "#e7b49a", "#b97157")
          : tree(555, 350, 1.8);
    scenery +=
      '<path d="M419 148V398M481 148V398" stroke="#b19b76" stroke-width="12" stroke-linecap="round"/>' +
      [179, 241, 303, 365]
        .map(
          (y, i) =>
            `<path d="M419 ${y}H481" stroke="${COLORS[i]}" stroke-width="10" stroke-linecap="round"/>`,
        )
        .join("");
    path = [
      [545, mission.id === "rooftop-teddy" ? 146 : 180],
      [450, 180],
      [450, 350],
      [535, 385],
    ];
    scale = 1.3;
  } else if (type === "cross" || type === "walk") {
    scenery =
      '<path d="M160 352Q450 400 740 352V395H160Z" fill="#a4ccd0"/><path d="M230 315H670M230 265V345M670 265V345" stroke="#ae946f" stroke-width="9" fill="none"/>' +
      [280, 370, 460, 550]
        .map((x) =>
          g(
            prop(mission.id === "frog-crossing" ? "stone" : "plank"),
            x,
            312,
            0.9,
          ),
        )
        .join("");
    path = [
      [710, 280],
      [560, 280],
      [400, 280],
      [190, 280],
    ];
    scale = 1.05;
    if (mission.id === "frog-crossing")
      scenery =
        '<path d="M150 310Q450 270 750 310V395H150Z" fill="#a4ccd0"/>' +
        [280, 370, 460, 550].map((x) => g(prop("stone"), x, 312, 0.9)).join("");
    if (mission.id === "buggy-ramp") {
      scenery = stageScenery({ scene: "ramp" });
      path = [
        [210, 310],
        [340, 275],
        [495, 230],
        [650, 185],
      ];
      scale = 1.1;
    }
    if (type === "walk") {
      scenery =
        '<path d="M150 340H750" stroke="#a7b8a2" stroke-width="75" stroke-linecap="round"/><path d="M150 340H750" stroke="#f8f2d8" stroke-width="4" stroke-dasharray="12 16"/>';
      path = [
        [710, 290],
        [550, 290],
        [370, 290],
        [190, 290],
      ];
    }
  } else if (type === "slide") {
    scenery =
      '<path d="M255 180H370Q370 330 662 350" fill="none" stroke="#a3c9bd" stroke-width="40" stroke-linecap="round"/><path d="M250 180V366M250 210h77M250 250h77M250 290h77M327 180V366" stroke="#bda976" stroke-width="8"/>';
    path = [
      [300, 145],
      [370, 155],
      [430, 270],
      [660, 320],
    ];
    scale = 1.05;
  } else if (["drive", "sail", "swim", "deliver", "board"].includes(type)) {
    scenery = water
      ? '<path d="M100 320Q450 280 800 320V415H100Z" fill="#9ac9cf"/><path d="M110 365h160m120 25h180m120-25h90" stroke="#d4e9e5" stroke-width="5" stroke-linecap="round"/>'
      : '<path d="M100 360H800" stroke="#aab9a4" stroke-width="81" stroke-linecap="round"/><path d="M100 360H800" stroke="#fbf3d9" stroke-width="4" stroke-dasharray="12 17"/>';
    if (type === "board")
      scenery += (mission.passengers || PASSENGERS)
        .map((kind, i) =>
          g(
            animal(kind),
            245 + i * 125,
            290,
            0.65,
            `class="outcome-passenger" data-passenger="${kind}"`,
          ),
        )
        .join("");
    if (type === "deliver")
      scenery += [640, 710]
        .map((x, i) => house(x, 365, 66, COLORS[i], "#b59273"))
        .join("");
    path = [
      [180, 315],
      [350, 315],
      [550, 315],
      [730, 315],
    ];
    scale = 1.55;
  } else if (type === "reunite") {
    scenery = [630, 710]
      .map((x, i) => g(actor(kind), x, 315, i ? 0.8 : 1.6))
      .join("");
    path = [
      [185, 333],
      [320, 333],
      [445, 330],
      [535, 327],
    ];
    scale = 1;
  } else if (type === "home") {
    scenery =
      mission.id === "puppy-gate"
        ? '<path d="M300 200V375M620 200V375M300 230H360M300 340H360M560 230H620M560 340H620" stroke="#b7a07b" stroke-width="12" fill="none"/><path d="M360 230V340L395 325V220Z M560 230V340L525 325V220Z" stroke="#b7a07b" stroke-width="8" fill="#d0bb95"/>'
        : mission.id === "crab-shell"
          ? g(prop("shell", mission.choiceColor), 500, 315, 2.3)
          : mission.id === "farm-fence"
            ? '<path d="M260 360H690M260 290H690M290 270V390M420 270V390M550 270V390M680 270V390" stroke="#c4ac83" stroke-width="12" fill="none"/>'
            : '<path d="M295 390Q300 178 450 178Q600 178 605 390Z" fill="#b5c69a"/><path d="M360 390V295Q450 210 540 295V390Z" fill="#879b76"/>';
    path = [
      [200, 340],
      [310, 340],
      [450, 315],
      [450, 315],
    ];
    scale = 1.1;
  } else if (type === "fill") {
    scenery =
      '<rect x="245" y="160" width="260" height="205" rx="30" fill="#f6f4e5" stroke="#99aea1" stroke-width="8"/><rect data-filled-tank x="255" y="345" width="240" height="10" rx="22" fill="#78bed1"/><path data-tank-surface d="M267 348q27-7 54 0t54 0t54 0t54 0" fill="none" stroke="#e5f8f7" stroke-width="4"/><path d="M245 190H505" stroke="#deb276" stroke-width="5" stroke-dasharray="12 10"/>';
    path = [
      [690, 310],
      [690, 310],
    ];
    scale = 1.4;
  } else if (type === "flow" || type === "pour") {
    scenery =
      '<path d="M170 330Q360 275 450 330T760 330" fill="none" stroke="#b8b49a" stroke-width="46"/><path class="outcome-flow" d="M170 330Q360 275 450 330T760 330" fill="none" stroke="#91c6d0" stroke-width="28" stroke-dasharray="28 10"/>';
    path = [
      [690, 260],
      [690, 260],
    ];
    scale = 1.3;
    if (mission.id === "puddle-drain")
      scenery =
        stageScenery({ scene: "drain" }) +
        '<ellipse data-drain-water cx="450" cy="335" rx="210" ry="65" fill="#9ecbd2" opacity=".65"/>';
    else if (mission.id === "leaky-hydrant")
      scenery =
        '<path d="M240 320V240H590V320" stroke="#8aa9a0" stroke-width="30" fill="none" stroke-linejoin="round"/><path class="outcome-flow" d="M240 320V240H590V320" stroke="#9ed1df" stroke-width="13" fill="none" stroke-dasharray="25 10"/><path d="M220 320H270M565 320H615" stroke="#6e9388" stroke-width="10"/>';
    else if (type === "pour")
      scenery =
        '<path data-poured-path d="M180 345H620" stroke="#adb8ac" stroke-width="70" stroke-linecap="round"/>';
    else
      scenery =
        '<path d="M170 330Q360 275 450 330T760 330" fill="none" stroke="#9cccd0" stroke-width="57" stroke-linecap="round"/><path class="outcome-flow" d="M170 330Q360 275 450 330T760 330" fill="none" stroke="#d7ede7" stroke-width="5" stroke-dasharray="25 25"/>';
  } else if (type === "spin") {
    scenery =
      '<path d="M370 360 408 145H492L530 360Z" fill="#e6d4ae"/><g data-sails transform="translate(450 210)">' +
      [0, 90, 180, 270]
        .map(
          (angle) =>
            `<g transform="rotate(${angle})">${g(prop("blade"), 0, -70, 1.25)}</g>`,
        )
        .join("") +
      '<circle r="16" fill="#ad916a"/></g>';
    path = [
      [690, 330],
      [690, 330],
    ];
    scale = 1.1;
    if (mission.id === "roundabout-friends") {
      scenery =
        stageScenery({ scene: "roundabout" }) +
        (mission.passengers || PASSENGERS)
          .map((kind, i) =>
            g(actor(kind), 300 + i * 100, 280, 1, `data-rider="${i}"`),
          )
          .join("");
      path = [
        [735, 330],
        [735, 330],
      ];
    }
  } else if (type === "grow") {
    scenery =
      '<path d="M230 360H670" stroke="#b19a73" stroke-width="32" stroke-linecap="round"/>' +
      [280, 390, 500, 610]
        .map((x, i) => g(prop("flower"), x, 315, 1.2, `data-sprout="${i}"`))
        .join("");
    path = [
      [740, 330],
      [740, 330],
    ];
    scale = 1.1;
  } else if (type === "hatch") {
    scenery =
      g(prop("nest"), 450, 345, 2.2) +
      `<g data-shell-left transform="translate(450 270)"><path d="M0-82Q-70-30-55 25Q-45 75 0 76L-8 41 4 18-9-4Z" fill="#f6e6bf" stroke="#d4c29c" stroke-width="4"/></g><g data-shell-right transform="translate(450 270)"><path d="M0-82Q70-30 55 25Q45 75 0 76L8 41-4 18 9-4Z" fill="#f6e6bf" stroke="#d4c29c" stroke-width="4"/></g>`;
    path = [
      [450, 295],
      [450, 275],
    ];
    scale = 2;
  } else if (type === "nest") {
    scenery =
      g(prop("nest"), 450, 342, 2.2) +
      [380, 430, 480, 530].map((x) => g(prop("leaf"), x, 290, 0.5)).join("");
    path = [
      [180, 150],
      [300, 180],
      [430, 260],
      [450, 275],
    ];
    scale = 1.5;
  } else if (type === "land" || type === "soar") {
    scenery =
      type === "land"
        ? '<ellipse cx="650" cy="355" rx="105" ry="31" fill="#c5d6ba"/><path d="M620 335v36m60-36v36m-60-18h60" stroke="#fff9e0" stroke-width="7"/>'
        : isKiteFlight(mission)
          ? '<path data-kite-line fill="none" stroke="#927c63" stroke-width="3"/>' +
            g(actor(kind), 205, 355, 1.2)
          : mission.id === "bat-moon-trail"
            ? [300, 415, 540, 660].map((x, index) =>
                g(prop("star", "#ffedb9"), x, 120 + (index % 2) * 55, 0.42),
              ).join("")
            : g(prop("flower"), 650, 170, 2);
    path =
      type === "land"
        ? [
            [170, 150],
            [350, 130],
            [560, 220],
            [650, 310],
          ]
        : [
            [200, 340],
            [330, 230],
            [470, 170],
            [640, 170],
          ];
    scale = 1.4;
  } else if (type === "shelter") {
    scenery = g(prop("umbrella", "#d0b0c8"), 450, 150, 2.7, "data-umbrella");
    path = [
      [450, 315],
      [450, 315],
    ];
    scale = 1.9;
    if (["toy-shop-roof", "farm-barn-roof"].includes(mission.id)) {
      scenery =
        stageScenery({ id: mission.id, scene: "roof" }) +
        [320, 400, 480, 560]
          .map((x, i) => g(prop("star", COLORS[i]), x, 160, 0.4))
          .join("");
      path = [
        [730, 320],
        [730, 320],
      ];
      scale = 1.4;
    } else {
      scenery += Array.from({ length: 10 }, (_, index) => {
        const x = index < 5 ? 175 + index * 23 : 610 + (index - 5) * 23;
        return g(prop("water"), x, 49 + (index % 3) * 34, 0.22, `data-shelter-rain="${x}"`);
      }).join("");
    }
  } else if (type === "rainbow" || type === "sunrise") {
    scenery =
      type === "rainbow"
        ? g(prop("rainbow"), 450, 210, 5, "data-sky-reveal")
        : '<g data-sky-reveal><circle cx="450" cy="170" r="87" fill="#f0d27e"/>' +
          Array.from(
            { length: 10 },
            (_, i) =>
              `<path d="M450 65V40" stroke="#e9c77e" stroke-width="12" transform="rotate(${i * 36} 450 170)" stroke-linecap="round"/>`,
          ).join("") +
          "</g>";
    path = [
      [450, 355],
      [450, 355],
    ];
    scale = 1.5;
  } else if (type === "float") {
    scenery = [280, 390, 500, 610]
      .map((x, i) =>
        g(prop("balloon", COLORS[i]), x, 270, 1, `data-floating="${i}"`),
      )
      .join("");
    path = [
      [450, 355],
      [450, 355],
    ];
    scale = 1.5;
  } else if (type === "gift") {
    scenery =
      g(prop("parcel"), 450, 330, 2.3) +
      g(prop("bow", mission.choiceColor), 450, 240, 1.2, "data-gift-bow");
    path = [
      [700, 330],
      [600, 330],
    ];
    scale = 1.3;
  } else if (type === "photo") {
    scenery =
      '<rect x="190" y="130" width="520" height="290" rx="20" fill="#fff8df" stroke="#c8b38a" stroke-width="14"/>' +
      (mission.passengers || PASSENGERS)
        .map((kind, i) => g(actor(kind), 270 + i * 120, 290, 1.2))
        .join("") +
      '<rect data-photo-flash x="195" y="135" width="510" height="280" rx="20" fill="#fffef5" opacity="0"/>';
    path = [
      [450, 350],
      [450, 350],
    ];
    scale = 0;
  } else if (type === "bubble" || type === "bubbles") {
    scenery = g(
      prop("bubble"),
      450,
      190,
      type === "bubble" ? 2.8 : 1.6,
      "data-big-bubble",
    );
    path =
      type === "bubbles"
        ? [
            [200, 340],
            [350, 340],
            [520, 340],
            [650, 340],
          ]
        : [
            [450, 350],
            [450, 350],
          ];
    scale = 1.5;
  } else if (type === "build") {
    const delivery = mission.steps?.find((step) => step.activity === "collect");
    const load = { ...mission, ...delivery, prop: "block" };
    const blocks = Array.from({ length: delivery?.count ?? 4 }, (_, index) => index);
    const last = blocks.pop();
    const [x, y] = collectionLayout(load).slots[last];
    scenery =
      buildingPlatform() +
      collectedItems(load, blocks) +
      `<line data-hoist-line x1="${x}" y1="124" x2="${x}" y2="${y - 26}" stroke="#715a47" stroke-width="3"/>
        <g data-hoisted-block data-hoist-floor="${y}">${collectedItems(load, [last])}</g>`;
    path = [
      [245, 290],
      [245, 290],
    ];
    scale = 1.7;
  } else if (type === "swing" || type === "seesaw") {
    scenery =
      type === "swing"
        ? '<path d="M300 380V125H600V380M450 125V300" stroke="#b49a72" stroke-width="12" fill="none"/><rect x="385" y="310" width="130" height="20" rx="6" fill="#d0b488"/>'
        : '<path d="M400 380 450 300 500 380Z" fill="#bba274"/><path d="M230 310H670" stroke="#d1b784" stroke-width="20" stroke-linecap="round"/>';
    path = [
      [450, 280],
      [450, 280],
    ];
    scale = 1.5;
  } else if (type === "sleep") {
    scenery =
      '<rect x="260" y="280" width="380" height="105" rx="31" fill="#b7c7b1"/>' +
      g(prop("pillow"), 450, 225, 1.8) +
      `<g data-bed-breath>${g(prop("blanket", "#c6b0cd"), 450, 330, 3)}</g>`;
    path = [
      [450, 245],
      [450, 255],
    ];
    scale = 1.7;
  } else if (type === "eat") {
    const food = mission.steps?.find((step) => step.activity === "feed")?.prop ?? "apple";
    scenery = `<g data-food-motion>${g(prop(food), 450, 343, 1, "data-food")}</g>`;
    path = [
      [450, 265],
      [450, 265],
    ];
    scale = 2.2;
    if (mission.id === "ice-cream")
      scenery =
        '<g data-food><path d="M400 300H500L450 420Z" fill="#d7ae73"/>' +
        [290, 245, 200]
          .map((y, i) => g(prop("scoop", COLORS[i]), 450, y, 0.8))
          .join("") +
        "</g>";
    if (mission.id === "birthday-cake")
      scenery =
        '<g data-food><rect x="325" y="335" width="250" height="75" rx="17" fill="#edc7b1"/><path d="M325 340H575" stroke="#fff0d2" stroke-width="18"/>' +
        [360, 420, 480, 540]
          .map((x) => g(prop("berry"), x, 320, 0.45))
          .join("") +
        "</g>";
  } else if (type === "discover") {
    scenery =
      g(prop("leaf"), 360, 330, 1.2, "data-cover") +
      g(prop("leaf"), 540, 330, 1.2, "data-cover");
    path = [
      [450, 330],
      [450, 275],
    ];
    scale = 2;
  } else if (type === "clear") {
    scenery =
      '<rect x="260" y="280" width="170" height="48" rx="20" fill="#83958a"/><path d="M285 325v55m125-55v55" stroke="#718477" stroke-width="8"/>' +
      [290, 345, 400]
        .map((x, i) => g(prop("cloud"), x, 220 - i * 18, 0.7, "data-smoke"))
        .join("");
    path = [
      [620, 300],
      [620, 300],
    ];
    scale = 1.8;
  } else if (type === "glow") {
    scenery =
      mission.id === "electric-bus"
        ? g(prop("energy"), 450, 220, 2.4, "data-glow")
        : mission.id === "party-star-lanterns"
          ? [280, 390, 510, 620].map((x, index) =>
              g(prop("light", COLORS[index]), x, 175, 1.35, "data-party-lantern"),
            ).join("")
          : mission.id === "firefly-meadow"
          ? Array.from({ length: 9 }, (_, i) =>
              g(
                prop("firefly"),
                250 + (i % 5) * 90,
                180 + Math.floor(i / 5) * 90,
                0.6,
                `data-firefly="${i}"`,
              ),
            ).join("")
          : stageScenery({ scene: "lighthouse" }) +
            '<g data-lighthouse-beam opacity="0"><path d="M450 125 790 32V218Z" fill="#f5ce5e" opacity=".52"/><path d="M450 125 785 80V170Z" fill="#fff0a0" opacity=".8"/><circle cx="450" cy="125" r="17" fill="#fff4ad" stroke="#dfaa48" stroke-width="4"/></g>';
    path = [
      [230, 325],
      [230, 325],
    ];
    scale = 1.4;
    if (mission.id === "electric-bus")
      path = [[230, 325], [230, 325], [460, 325], [730, 325]];
  } else if (type === "bell") {
    scenery = [290, 450, 610]
      .map((x, index) =>
        g(
          prop("bell", COLORS[index]),
          x,
          150,
          0.9,
          `data-outcome-bell="${index}"`,
        ),
      )
      .join("");
    path = [
      [450, 325],
      [450, 325],
    ];
    scale = 1.6;
  } else if (type === "music") {
    scenery =
      [260, 640]
        .map((x, i) => g(actor(i ? "bear" : "cat"), x, 300, 1.4))
        .join("") +
      [250, 450, 650]
        .map((x, i) =>
          g(prop("music", COLORS[i]), x, 245, 0.6, `data-note="${i}"`),
        )
        .join("");
    path = [
      [450, 300],
      [450, 300],
    ];
    scale = 1.5;
  }
  if (type === "swish") path = [[310, 293], [385, 293], [500, 293], [595, 293]];
  const night = type === "air-night-landing" || ["firefly-meadow", "bat-moon-trail", "party-star-lanterns"].includes(mission.id);
  const staysInPlace = path.every(([x, y]) => Math.hypot(x - path[0][0], y - path[0][1]) <= 24);
  const resultCenter = staysInPlace && !["hop", "shake", "swing", "seesaw"].includes(type)
    ? MISSION_RESULT_CENTERS[mission.id] || RESULT_CENTERS[type] || path[0]
    : null;
  const effects = ["shake", "shine", "smile", "hop"].includes(type) ||
    ["muddy-engine", "harbor-clean"].includes(mission.id)
    ? [0, 1, 2, 3, 4, 5]
        .map((i) =>
          g(
            prop(type === "shake" ? "water" : "star"),
            330 + i * 48,
            190 + (i % 2) * 38,
            0.25,
            `data-effect="${i}"`,
          ),
        )
        .join("")
    : "";
  return {
    html:
      (night
        ? '<rect width="900" height="550" fill="#607386"/><path d="M0 340Q450 220 900 340V550H0Z" fill="#7f987e"/>'
        : sceneBackground(water ? "harbor" : mission.area, mission.variant)) +
      scenery +
      g(
        mission.id === "paper-boat"
          ? prop("paperboat")
          : isKiteFlight(mission)
            ? prop("kite")
            : actor(mission.id === "buggy-ramp" ? "buggy" : kind, {
              bandages: hasBandages(mission),
              toys: ["octopus-toys", "harbor-shell-gifts"].includes(mission.id),
              cargo:
                type === "deliver"
                  ? mission.id === "milk-delivery"
                    ? "bottle"
                    : mission.id === "farm-eggs"
                      ? "egg"
                      : "parcel"
                  : null,
            }) + (airfield?.attachments || ""),
        path[0][0],
        path[0][1],
        scale,
        "data-resolution-actor",
      ) +
      (airfield?.foreground || "") +
      effects +
      resultAccent(resultCenter),
    type,
    path,
    scale,
    duration: 4000,
  };
}
export function playOutcome(svg, mission, onComplete) {
  const configuration = outcomeScene(mission),
    node = svg.querySelector("[data-resolution-actor]");
  const accent = bindResultAccent(svg);
  const updateAirfield = AIRFIELD_OUTCOMES.includes(configuration.type)
    ? bindAirfieldOutcome(svg, configuration.type)
    : null;
  const beam = svg.querySelector("[data-lighthouse-beam]");
  const flash = svg.querySelector("[data-photo-flash]");
  const tank = svg.querySelector("[data-filled-tank]");
  const waterSurface = svg.querySelector("[data-tank-surface]");
  const smoke = [...svg.querySelectorAll("[data-smoke]")];
  const fireflies = [...svg.querySelectorAll("[data-firefly]")];
  const hoist = svg.querySelector("[data-hoisted-block]");
  const cable = svg.querySelector("[data-hoist-line]");
  const food = svg.querySelector("[data-food-motion]");
  const blanket = svg.querySelector("[data-bed-breath]");
  const kiteLine = svg.querySelector("[data-kite-line]");
  const lanterns = [...svg.querySelectorAll("[data-party-lantern]")];
  const rain = [...svg.querySelectorAll("[data-shelter-rain]")];
  return timeline(
    configuration.duration,
    (u) => {
      const { type, path, scale } = configuration,
        p = interpolate(path, u);
      accent(u);
      if (type === "climb") {
        const climb =
          u < 0.18
            ? interpolate([path[0], path[1]], u / 0.18)
            : u < 0.82
              ? interpolate([path[1], path[2]], (u - 0.18) / 0.64)
              : interpolate([path[2], path[3]], (u - 0.82) / 0.18);
        p[0] = climb[0];
        p[1] = climb[1];
      }
      let jump = 0,
        rotation = updateAirfield?.(u, p) || 0;
      if (type === "hop")
        jump =
          -Math.abs(
            Math.sin(Math.max(0, Math.min(1, (u - 0.18) / 0.67)) * Math.PI * 2),
          ) * 46;
      if (type === "shake") rotation = Math.sin(u * Math.PI * 14) * (1 - u) * 9;
      if (type === "swish" || type === "wave" || type === "music")
        rotation = Math.sin(u * Math.PI * 4) * 3;
      if (type === "swing") p[0] += Math.sin(u * Math.PI * 3) * 75;
      if (type === "seesaw") p[1] += Math.sin(u * Math.PI * 4) * 33;
      if (
        ["drive", "walk", "cross", "reunite", "deliver", "bubbles"].includes(
          type,
        )
      )
        jump = -Math.abs(Math.sin(u * Math.PI * 12)) * 5;
      if (type === "eat") jump = Math.sin(u * Math.PI * 10) * 3;
      node?.setAttribute(
        "transform",
        `translate(${p[0]} ${p[1] + jump}) scale(${scale}) rotate(${rotation})`,
      );
      const pose = { climb: "climb", eat: "eat", swish: "swish", sleep: "sleep", wave: "thanks" }[type]
        ?? (mission.character === "bat" ? "fly" : "walk");
      poseActor(node, pose, u);
      if (kiteLine)
        kiteLine.setAttribute("d", `M225 334Q${(225 + p[0]) / 2} ${p[1] + 115} ${p[0]} ${p[1]}`);
      if (hoist) {
        const lower = ease(Math.min(1, u / 0.65));
        const height = (1 - lower) * 108;
        hoist.setAttribute("transform", `translate(0 ${-height})`);
        cable.setAttribute("y2", String(Number(hoist.dataset.hoistFloor) - 26 - height));
        cable.setAttribute("opacity", String(1 - ease(Math.max(0, (u - 0.65) / 0.35))));
      }
      if (food) {
        const bite = ease(Math.min(1, u / 0.78));
        food.setAttribute("transform", `translate(450 ${343 - bite * 65}) scale(${1 - bite * 0.7}) translate(-450 -343)`);
      }
      if (blanket) {
        const breath = 1 + Math.sin(u * Math.PI * 4) * 0.035;
        blanket.setAttribute("transform", `translate(0 330) scale(1 ${breath}) translate(0 -330)`);
      }
      rain.forEach((drop, index) => {
        const travel = (u * 1.8 + index * 0.13) % 1;
        drop.setAttribute("transform", `translate(${drop.dataset.shelterRain} ${38 + travel * 344}) scale(.22)`);
        drop.setAttribute("opacity", String(Math.sin(travel * Math.PI) * 0.8));
      });
      lanterns.forEach((lantern, index) => {
        const lit = Math.min(1, Math.max(0, (u - index * 0.12) * 4));
        lantern.setAttribute("opacity", String(0.22 + 0.78 * ease(lit)));
      });
      if (type === "hop")
        node
          ?.querySelector("[data-actor-art]")
          ?.setAttribute(
            "transform",
            `rotate(${u < 0.18 ? -Math.sin((u / 0.18) * Math.PI) * 5 : 0})`,
          );
      svg.querySelectorAll("[data-rider]").forEach((rider, i) => {
        const a = (i * Math.PI) / 2 + u * Math.PI * 2;
        rider.setAttribute(
          "transform",
          `translate(${450 + Math.cos(a) * 170} ${290 + Math.sin(a) * 36}) scale(1)`,
        );
      });
      fireflies.forEach((fly, index) => {
        const drift = Math.sin(u * Math.PI * 2 + index);
        const x = 250 + (index % 5) * 90 + drift * 26;
        const y = 180 + Math.floor(index / 5) * 90 - u * 40 + drift * 12;
        fly.setAttribute("transform", `translate(${x} ${y}) scale(${0.55 + ease(u) * 0.55})`);
        fly.setAttribute("opacity", String(0.55 + 0.45 * Math.abs(drift)));
      });
      svg
        .querySelector("[data-drain-water]")
        ?.setAttribute(
          "transform",
          `translate(${450 * u * 0.85} ${335 * u * 0.85}) scale(${1 - u * 0.85})`,
        );
      svg
        .querySelector("[data-poured-path]")
        ?.setAttribute("stroke-dasharray", `${u * 440} 440`);
      svg
        .querySelector("[data-sails]")
        ?.setAttribute("transform", `translate(450 210) rotate(${u * 720})`);
      svg
        .querySelectorAll("[data-sprout]")
        .forEach((plant, i) =>
          plant.setAttribute(
            "transform",
            `translate(${280 + i * 110} 315) scale(${0.2 + ease(u) * 1.2})`,
          ),
        );
      svg
        .querySelectorAll("[data-cover]")
        .forEach((cover) => cover.setAttribute("opacity", String(1 - u)));
      smoke.forEach((cloud, index) => {
        const drift = ease(Math.min(1, u / 0.8));
        cloud.setAttribute("transform", `translate(${290 + index * 55 + (index - 1) * drift * 77} ${220 - index * 18 - drift * 120}) scale(${0.7 + drift * 0.65})`);
        cloud.setAttribute("opacity", String(1 - drift));
      });
      svg
        .querySelector("[data-food]")
        ?.setAttribute("opacity", String(1 - u * 0.9));
      svg
        .querySelector("[data-umbrella]")
        ?.setAttribute(
          "transform",
          `translate(450 150) scale(${0.5 + ease(u) * 2.2})`,
        );
      const sky = svg.querySelector("[data-sky-reveal]");
      sky?.setAttribute("opacity", String(u));
      if (type === "sunrise")
        sky.setAttribute("transform", `translate(0 ${(1 - ease(u)) * 115})`);
      svg
        .querySelector("[data-glow]")
        ?.setAttribute("opacity", String(0.15 + 0.85 * ease(Math.min(1, u / 0.55))));
      if (beam) {
        beam.setAttribute("opacity", String(ease(Math.min(1, u / 0.32))));
        beam.setAttribute("transform", `rotate(${-17 + ease(u) * 33} 450 125)`);
      }
      if (flash) {
        const shutter = Math.max(0, 1 - Math.abs(u - 0.22) / 0.17);
        flash.setAttribute("opacity", String(ease(shutter) * 0.85));
      }
      svg
        .querySelector("[data-big-bubble]")
        ?.setAttribute(
          "transform",
          `translate(${450 + u * 80} ${235 - u * 100}) scale(${(mission.outcome === "bubble" ? 1.5 : 1) + u * 1.4})`,
        );
      svg
        .querySelector("[data-shell-left]")
        ?.setAttribute(
          "transform",
          `translate(${450 - u * 115} ${270 + u * 85}) rotate(${-u * 45})`,
        );
      svg
        .querySelector("[data-shell-right]")
        ?.setAttribute(
          "transform",
          `translate(${450 + u * 115} ${270 + u * 85}) rotate(${u * 45})`,
        );
      if (type === "hatch")
        node?.setAttribute("opacity", String(Math.min(1, u * 2)));
      svg
        .querySelectorAll("[data-floating]")
        .forEach((balloon, i) =>
          balloon.setAttribute(
            "transform",
            `translate(${280 + i * 110 + Math.sin(u * 7 + i) * 10} ${360 - u * 210})`,
          ),
        );
      svg
        .querySelectorAll("[data-note]")
        .forEach((note, i) =>
          note.setAttribute(
            "transform",
            `translate(${250 + i * 200} ${245 - u * 75}) scale(.6)`,
          ),
        );
      if (tank) {
        const rise = ease(Math.min(1, u / 0.78)) * 160;
        tank.setAttribute("y", String(345 - rise));
        tank.setAttribute("height", String(10 + rise));
        waterSurface.setAttribute("transform", `translate(0 ${-rise})`);
      }
      svg
        .querySelectorAll("[data-outcome-bell]")
        .forEach((bell, index) =>
          bell.setAttribute(
            "transform",
            `translate(${290 + index * 160} 150) scale(.9) rotate(${Math.sin(u * Math.PI * 8 + index) * 12})`,
          ),
        );
      svg
        .querySelectorAll("[data-effect]")
        .forEach((effect, i) =>
          effect.setAttribute(
            "transform",
            `translate(${330 + i * 48 + (i - 2.5) * u * 15} ${190 + (i % 2) * 38 - u * 45}) scale(.25)`,
          ),
        );
      svg
        .querySelector(".outcome-flow")
        ?.setAttribute("stroke-dashoffset", String(-u * 180));
      svg
        .querySelectorAll("[data-passenger]")
        .forEach((passenger, i) =>
          passenger.setAttribute(
            "opacity",
            String(Math.max(0, 1 - u * 3 + i * 0.3)),
          ),
        );
    },
    onComplete,
  );
}
export function thanksScene(mission) {
  return (
    sceneBackground(mission.area, mission.variant) +
    [0, 1, 2, 3, 4, 5]
      .map((i) =>
        g(prop("star", COLORS[i % 4]), 230 + i * 90, 100 + (i % 2) * 35, 0.25),
      )
      .join("") +
    heartBurstMarkup() +
    g(
      actor(mission.character, {
        bandages: hasBandages(mission),
        toys: ["octopus-toys", "harbor-shell-gifts"].includes(mission.id),
      }),
      450,
      300,
      2.7,
      `data-thanks-actor data-vehicle="${isVehicle(mission.character)}"`,
    )
  );
}
export function playThanks(svg, onComplete) {
  const friend = svg.querySelector("[data-thanks-actor]");
  const vehicle = friend.dataset.vehicle === "true";
  const hearts = bindHeartBurst(svg, { x: 450, y: 275, width: 315, height: 204 });
  return timeline(
    4000,
    (u) => {
      const { x, y, angle } = celebrationMotion(u, vehicle);
      friend.setAttribute("transform", `translate(${450 + x} ${300 + y}) rotate(${angle}) scale(2.7)`);
      poseActor(friend, "thanks", u);
      hearts(u);
    },
    onComplete,
  );
}
