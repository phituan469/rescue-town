import { art, prop } from "./art.js";
import { PASSENGERS } from "./actors.js";

const at = (content, x, y, scale = 1, attributes = "") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" ${attributes}>${content}</g>`;

const runway = '<rect x="78" y="300" width="744" height="100" rx="19" fill="#82959a"/><path d="M104 314H796M104 386H796" stroke="#d9e5da" stroke-width="3"/><path d="M108 350H792" stroke="#fcf2d3" stroke-width="6" stroke-dasharray="24 24"/>';
const apron = '<rect x="115" y="238" width="670" height="162" rx="24" fill="#aab9ae"/><path d="M145 381H755M170 255H730" stroke="#f5e6a9" stroke-width="4" stroke-dasharray="18 12"/>';
const pad = '<rect x="283" y="233" width="334" height="169" rx="35" fill="#82989b"/><rect x="306" y="253" width="288" height="129" rx="22" fill="none" stroke="#eaeed9" stroke-width="5"/><path d="M423 291V349M477 291V349M423 320H477" fill="none" stroke="#fff1cc" stroke-width="10"/>';
const hangar = '<path d="M116 343V216L263 134 410 216V343Z" fill="#b5c9c1"/><path d="M105 216 263 128 421 216" stroke="#728e92" stroke-width="13" fill="none" stroke-linejoin="round"/><rect x="155" y="221" width="215" height="122" rx="6" fill="#657d81"/>';
const hangarDoor = '<path d="M157 224H368V344H157Z" fill="#9bb1b0"/><path d="M163 247H362M163 272H362M163 297H362M163 322H362" stroke="#7c999a" stroke-width="4"/>';
const tower = '<path d="M696 283 706 191H735L746 283Z" fill="#b0bead"/><path d="M693 156H749L742 193H700Z" fill="#779da4"/><path d="M688 154H754M721 154V131" stroke="#567e85" stroke-width="5"/><path d="M710 163V184M731 163V184" stroke="#cfe4df" stroke-width="3"/>';

export function airfieldScenery(mission) {
  switch (mission.scene) {
    case "air-runway": return tower + runway;
    case "air-apron": {
      let foreground = "";
      if (mission.activity === "collect" || mission.prop === "wheel")
        foreground = at(art(mission.character), 690, 300, 1.3);
      if (mission.prop === "passenger")
        foreground = '<rect x="248" y="254" width="402" height="90" rx="42" fill="#ecc78b"/><path d="M277 319H619" stroke="#fff1d5" stroke-width="5"/>';
      return tower + apron + foreground;
    }
    case "air-pad": return tower + pad;
    case "air-hangar": return apron + hangar + hangarDoor;
    case "night": return mission.area === "airfield" ? runway : null;
    default: return null;
  }
}

const takeoff = [[155, 338], [280, 338], [475, 313], [635, 209], [779, 113]];
const landing = [[118, 123], [271, 218], [442, 337], [621, 338], [747, 338]];
const taxi = [[150, 338], [331, 338], [540, 338], [719, 338]];
const flightPaths = {
  "air-takeoff": takeoff,
  "air-night-landing": landing,
  "air-landing": landing,
  "air-cargo": [takeoff[0], ...takeoff],
  "air-board": [takeoff[0], ...takeoff],
  "air-glide": [[120, 222], [290, 148], [480, 176], [665, 219], [770, 190]],
  "air-balloon": [[265, 323], [305, 234], [384, 151], [493, 111], [599, 101]],
  "air-snow": taxi,
  "air-taxi": taxi,
  "air-bags": [[152, 338], [306, 338], [487, 338], [621, 338]],
  "air-helipad": [[240, 130], [405, 173], [450, 205], [450, 252], [450, 305]],
  "air-windsock": [[285, 327], [285, 327]],
  "air-hangar": [[214, 297], [272, 301], [427, 328], [615, 339], [756, 339]],
  "air-show": [[112, 262], [281, 121], [465, 112], [624, 208], [778, 149]],
  "air-birds": [[123, 283], [284, 241], [448, 179], [606, 151], [738, 123]],
  "air-water": [[114, 134], [261, 237], [410, 346], [601, 348], [758, 348]],
};

export const AIRFIELD_OUTCOMES = Object.keys(flightPaths);
const runwayLights = [135, 225, 315, 405, 495, 585, 675, 765]
  .map((x) => `<g transform="translate(${x} 392)" data-air-light><circle r="13" fill="#ffe79b" opacity=".6"/><circle r="6" fill="#fff5bc"/></g>`)
  .join("");
const parkedCones = [650, 715, 780].map((x) => at(prop("cone"), x, 386, .52)).join("");
const showTrail = '<path data-air-trail d="M112 262Q181 157 281 121Q378 84 465 112Q546 137 624 208Q696 223 778 149" fill="none" stroke="#d184a0" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="0 1"/>';

export function airfieldOutcome(mission) {
  const type = mission.outcome;
  const path = flightPaths[type];
  if (!path) return null;
  let scenery = tower + runway + runwayLights;
  let foreground = "";
  let attachments = "";
  let scale = 1.35;
  if (type === "air-board" || type === "air-cargo") {
    const items = type === "air-board"
      ? (mission.passengers?.length ? mission.passengers : PASSENGERS).map((kind) => art(kind))
      : ["#dfac82", "#e4c177", "#a886b8"].map((color) => prop("blanket", color));
    foreground = items.map((item, index) => at(item, 50 + index * 29, 368, .43, `data-air-loading="${index}"`)).join("");
  } else if (type === "air-bags") {
    scenery += at(art("cargo-plane"), 734, 324, 1.2);
    attachments = [-23, 0, 22].map((x, index) => at(prop("luggage", ["#a9b4d8", "#ce9a73", "#dfbf73"][index]), x, -18, .39)).join("");
  } else if (type === "air-snow") {
    scenery = tower + runway + [255, 344, 432, 520, 608, 696].map((x) => at(prop("snow", "#f5faff"), x, 365, .72, `data-air-snow="${x}"`)).join("");
    attachments = '<path d="M46 22 65 11 74 38 48 43Z" fill="#ddac5f" stroke="#9f815e" stroke-width="3"/>';
  } else if (type === "air-helipad") {
    scenery = tower + pad + [[306, 254], [594, 254], [306, 382], [594, 382]].map(([x, y]) =>
      `<circle data-air-light cx="${x}" cy="${y}" r="8" fill="#ffe39b"/>`).join("");
  } else if (type === "air-windsock") {
    scenery = tower + apron + at(prop("windsock"), 505, 296, 2.55);
  } else if (type === "air-hangar") {
    scenery = runway + hangar;
    foreground = `<defs><clipPath id="air-hangar-opening"><rect x="155" y="221" width="215" height="123"/></clipPath></defs><g clip-path="url(#air-hangar-opening)"><g data-air-door>${hangarDoor}</g></g>`;
  } else if (type === "air-water") {
    scenery = '<path d="M0 353Q235 318 450 350T900 344V550H0Z" fill="#9dcbd1"/>' +
      [166, 354, 548, 746].map((x) => at(prop("buoy", "#e8a365"), x, 405, .49)).join("");
    foreground = '<g data-air-wake opacity="0" fill="none" stroke="#edf9f4" stroke-width="5"><ellipse rx="72" ry="12"/><path d="M-107 11h51m-93 11h57"/></g>';
  } else if (type === "air-glide" || type === "air-show" || type === "air-balloon") {
    scenery = tower + runway + (type === "air-show" ? showTrail : "");
    if (type === "air-balloon") {
      scale = 1.65;
      attachments = at(prop("picnic"), 1, 37, .31);
    }
  } else if (type === "air-birds") {
    scenery = '<path d="M74 352H826M74 385H826M105 345v55m110-55v55m110-55v55m110-55v55m110-55v55m110-55v55m110-55v55" stroke="#b5a688" stroke-width="5" stroke-linecap="round"/>';
    attachments = [[-48, 29], [-19, -35]].map(([x, y]) => at(art("robin"), x, y, .73)).join("");
    scale = 1.04;
  } else if (mission.id === "airfield-parking-cones") {
    scenery += parkedCones;
  }
  return { scenery, path, scale, attachments, foreground };
}

export function bindAirfieldOutcome(svg, type) {
  const propeller = svg.querySelector("[data-air-propeller]");
  const rotor = svg.querySelector("[data-air-rotor]");
  const sock = svg.querySelector("[data-air-sock]");
  const door = svg.querySelector("[data-air-door]");
  const trail = svg.querySelector("[data-air-trail]");
  const wake = svg.querySelector("[data-air-wake]");
  const loading = [...svg.querySelectorAll("[data-air-loading]")];
  const snow = [...svg.querySelectorAll("[data-air-snow]")];
  const lights = [...svg.querySelectorAll("[data-air-light]")];
  const climbing = ["air-takeoff", "air-cargo", "air-board"].includes(type);
  const landing = ["air-landing", "air-night-landing", "air-water"].includes(type);
  const banking = ["air-glide", "air-show"].includes(type);
  return (u, [x, y]) => {
    const spin = .18 + .82 * Math.abs(Math.cos(u * Math.PI * 40));
    propeller?.setAttribute("transform", `scale(1 ${spin})`);
    if (rotor) rotor.setAttribute("transform", `scale(${u === 1 ? 1 : spin} 1)`);
    sock?.setAttribute("transform", `rotate(${(1 - u) * 62 + Math.sin(u * 28) * (1 - u) * 13}) scale(${.45 + .55 * Math.min(1, u * 2.1)} 1)`);
    door?.setAttribute("transform", `translate(0 ${-124 * Math.min(1, u / .34)})`);
    trail?.setAttribute("stroke-dasharray", `${u} 1`);
    if (wake) {
      wake.setAttribute("transform", `translate(${x - 52} 382)`);
      wake.setAttribute("opacity", String(Math.max(0, Math.min(1, (y - 300) / 48))));
    }
    loading.forEach((item, index) => {
      const progress = Math.min(1, u / .23);
      item.setAttribute("transform", `translate(${50 + index * 29 + progress * (85 - index * 27)} ${368 - progress * 28}) scale(.43)`);
      item.setAttribute("opacity", String(Math.max(0, 1 - progress ** 4)));
    });
    snow.forEach((patch) => patch.setAttribute("opacity", String(Math.min(1, Math.max(0, (Number(patch.dataset.airSnow) - x + 24) / 57)))));
    lights.forEach((light, index) => light.setAttribute("opacity", String(u === 1 ? 1 : .73 + .27 * Math.cos(u * 16 - index * .47))));
    if (climbing)
      return -20 * Math.min(1, Math.max(0, (335 - y) / 48));
    if (landing)
      return 13 * Math.min(1, Math.max(0, (333 - y) / 40));
    return banking ? Math.sin(u * Math.PI * 2) * -13 : 0;
  };
}
