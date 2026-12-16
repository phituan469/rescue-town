import {
  EXTRA_ANIMALS,
  EXTRA_VEHICLES,
  extraAnimal,
  extraVehicle,
  extraProp,
} from "./extra-art.js";
import { t } from "../i18n.js";
export const COLORS = ["#ed795a", "#e7b64f", "#69aa9b", "#8d9bc9"];

const eyes = `<g fill="#243f3b"><ellipse cx="-12" cy="-7" rx="2.5" ry="3.4"/><ellipse cx="12" cy="-7" rx="2.5" ry="3.4"/></g><path d="M-5 6 Q0 11 5 6" fill="none" stroke="#684b40" stroke-width="2.5" stroke-linecap="round"/>`;
export function animal(kind = "cat", color) {
  const extra = extraAnimal(kind);
  if (extra) return extra;
  const palette = {
    cat: "#e9b46a",
    dog: "#cb9870",
    bunny: "#f6e6d3",
    bear: "#b88865",
    teddy: "#bb906c",
    hedgehog: "#c39a76",
    pony: "#cb9f7d",
    dino: "#8fba7f",
    duck: "#f7cf65",
    chick: "#f4ce68",
    turtle: "#90b488",
    seal: "#b4c5ce",
  };
  const c = color || palette[kind] || palette.cat;
  if (kind === "duck" || kind === "chick")
    return `<ellipse cx="0" cy="23" rx="31" ry="24" fill="${c}"/><path d="M-26 23 Q-48 5 -32 4 L-19 14" fill="${c}"/><circle cy="-7" r="26" fill="${c}"/><path d="M17 -6 Q48 -8 34 8 H15" fill="#ed9250"/><circle cx="9" cy="-14" r="3" fill="#294339"/><path d="M-6 20 Q13 7 20 23 Q13 38 -6 32" fill="#eab750"/><path d="M-12 47h13m7 0h13" stroke="#dc914b" stroke-width="5" stroke-linecap="round"/>`;
  if (kind === "turtle")
    return `<ellipse cx="-2" cy="13" rx="34" ry="29" fill="#729b67" stroke="#517e5a" stroke-width="3"/><path d="M-23 -6 0 -13 20 0 14 28 -12 35 -28 15Z" fill="none" stroke="#9ac185" stroke-width="4"/><ellipse cx="34" cy="4" rx="18" ry="20" fill="${c}"/><circle cx="39" cy="0" r="3" fill="#294339"/><path d="M39 12q5 4 9-1" fill="none" stroke="#517e5a" stroke-width="2"/><path d="M-22 36l-10 10m44-11 9 10" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
  if (kind === "seal")
    return `<path d="M-32 31Q-38 -5 -15 -24Q14 -44 29 -12Q42 10 17 33L39 43 15 48 0 38Q-15 49 -43 43Z" fill="${c}"/><g transform="translate(0 -8)">${eyes}</g><path d="M-8 12h-17m16 5-16 5m34-10h17M9 17l16 5" stroke="#839eac" stroke-width="2"/><ellipse cx="0" cy="1" rx="4" ry="3" fill="#466472"/>`;
  const ears =
    kind === "bunny"
      ? `<ellipse cx="-17" cy="-45" rx="12" ry="32" fill="${c}"/><ellipse cx="17" cy="-45" rx="12" ry="32" fill="${c}"/><path d="M-17 -64v33m34-33v33" stroke="#edbab4" stroke-width="8" stroke-linecap="round"/>`
      : ["bear", "teddy"].includes(kind)
        ? `<circle cx="-27" cy="-30" r="14" fill="${c}"/><circle cx="27" cy="-30" r="14" fill="${c}"/>`
        : kind === "dog"
          ? `<ellipse cx="-30" cy="-8" rx="13" ry="28" fill="#966d52" transform="rotate(14 -30 -8)"/><ellipse cx="30" cy="-8" rx="13" ry="28" fill="#966d52" transform="rotate(-14 30 -8)"/>`
          : kind === "dino"
            ? `<path d="M-20 -23-8 -53 4 -28 16 -50 29 -19" fill="#e5b968"/>`
            : kind === "pony"
              ? `<path d="M-27 -19-21 -49-6 -29 11 -43 24 -13" fill="${c}"/><path d="M-24 -24Q-25 -46 1 -37L22 -25 0 -25-7 -11" fill="#775d4b"/>`
              : kind === "hedgehog"
                ? `<path d="M-40 12-49 -2-35 -9-43 -25-23 -25-20 -43-5 -32 8 -44 18 -29 36 -34 35 -13 48 -4 36 14Z" fill="#876e58"/>`
                : `<path d="M-31 -15-29 -49-5 -29 9 -29 29 -49 32 -13" fill="${c}"/><path d="m-24-28 1-10 10 10m27 0 9-10 1 10" fill="#eaa2a0"/>`;
  return `<ellipse cx="0" cy="49" rx="33" ry="6" fill="#233f36" opacity=".1"/><path d="M-27 19Q-39 55 -15 50L-7 38 8 38 16 50Q37 55 28 18" fill="${c}"/><ellipse cy="28" rx="19" ry="18" fill="#ffefd8" opacity=".65"/>${ears}<rect x="-34" y="-33" width="68" height="63" rx="29" fill="${c}"/>${eyes}<ellipse cx="0" cy="1" rx="4" ry="3" fill="#835b4d"/><g fill="#e4a09b" opacity=".65"><ellipse cx="-23" cy="2" rx="6" ry="3"/><ellipse cx="23" cy="2" rx="6" ry="3"/></g>`;
}

export function vehicle(
  kind = "firetruck",
  color = "#ed795a",
  showWheels = true,
) {
  const extra = extraVehicle(kind, color);
  if (extra) return extra;
  const wheels = `<g fill="#314d51"><circle cx="-31" cy="27" r="12"/><circle cx="33" cy="27" r="12"/></g><g fill="#c6d4cd"><circle cx="-31" cy="27" r="5"/><circle cx="33" cy="27" r="5"/></g>`;
  if (kind === "boat")
    return `<path d="M-60 10H60L39 39H-37Z" fill="#669fbd"/><path d="M-48 18h94" stroke="#f6e8c4" stroke-width="6"/><path d="M-23 10V-20h46v30" fill="#f7e8c9"/><rect x="-12" y="-12" width="24" height="16" rx="3" fill="#8fb6c5"/><path d="M-8 -20V-37H8v17" fill="#eb9072"/>`;
  if (kind === "crane")
    return `<path d="M-45 24H32M-25 22V-54H39M-25 -52 25 -19H-25" fill="none" stroke="#dcb14d" stroke-width="10" stroke-linejoin="round"/><path d="M37 -54v48q0 14 10 5" fill="none" stroke="#56766c" stroke-width="4"/><rect x="-40" y="-15" width="34" height="35" rx="4" fill="#e5b754"/><rect x="-34" y="-9" width="21" height="16" rx="3" fill="#adced5"/>${wheels}`;
  const body =
    kind === "bus"
      ? `<rect x="-59" y="-28" width="118" height="54" rx="12" fill="#e6bc59"/>${[-43, -20, 3, 26].map((x) => `<rect x="${x}" y="-19" width="18" height="22" rx="4" fill="#d1e8e5"/>`).join("")}<path d="M-55 11H55" stroke="#f8e7b9" stroke-width="5"/>`
      : kind === "train"
        ? `<rect x="-49" y="-38" width="41" height="64" rx="5" fill="#6d9e89"/><rect x="-40" y="-28" width="24" height="25" rx="4" fill="#d1e8e5"/><rect x="-8" y="-12" width="56" height="37" rx="10" fill="#e0b657"/><path d="M24 -12V-35H36v23M-54 -39H-3" stroke="#56766c" stroke-width="7"/>`
        : kind === "car"
          ? `<path d="M-55 0-28 -5-13 -27H15L37 -5 55 0V25H-55Z" fill="${color}"/><path d="M-8 -21H12L28 -4H-19Z" fill="#c5e0e2"/>`
          : `<rect x="-59" y="-19" width="63" height="45" rx="6" fill="${color}"/><path d="M4 -26H33L55 -4V26H4Z" fill="${color}"/><path d="M12 -19H30L44 -4H12Z" fill="#c5e0e2"/><path d="M-50 -8H-6M-50 1H-6" stroke="#f5d9b6" stroke-width="4"/><rect x="48" y="5" width="9" height="8" rx="2" fill="#ffe7a1"/>${kind === "firetruck" ? '<path d="M-50 -26H-2m-40-6v12m12-12v12m12-12v12" stroke="#e3d9bd" stroke-width="5"/><rect x="17" y="-33" width="13" height="7" rx="3" fill="#e6bc59"/>' : ""}`;
  return `${body}${showWheels ? wheels : ""}`;
}

export function prop(kind, color = "#e9b85f") {
  const extra = extraProp(kind, color);
  if (extra) return extra;
  switch (kind) {
    case "heart":
      return `<path d="M0 34-33 4Q-56 -24-24 -37Q-8 -43 0 -26Q11 -45 29 -35Q55 -20 33 6Z" fill="#e68d92"/>`;
    case "star":
      return `<path d="M0 -42 12 -13 44 -11 20 10 27 41 0 24-27 41-20 10-44-11-12-13Z" fill="${color}" stroke="#d69842" stroke-width="3" stroke-linejoin="round"/>`;
    case "ladder":
      return `<path d="M-20 -40V40M20 -40V40M-20 -26H20M-20 -8H20M-20 10H20M-20 28H20" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
    case "plank":
    case "branch":
      return `<rect x="-49" y="-14" width="98" height="28" rx="7" fill="${color}" stroke="#ab825a" stroke-width="3"/><path d="M-32 -5H21M-8 5H33" stroke="#bb9469" stroke-width="2" stroke-linecap="round"/>`;
    case "wheel":
      return `<circle r="38" fill="#3f5757"/><circle r="23" fill="#d6e0d6"/><circle r="9" fill="#77938b"/>${[0, 60, 120].map((a) => `<path d="M-20 0H20" stroke="#77938b" stroke-width="5" transform="rotate(${a})"/>`).join("")}`;
    case "carrot":
      return `<path d="M-22 -24Q0 -42 22 -24L0 44Z" fill="#ed9351"/><path d="M-2 -28-17 -48M0 -28V-53M3 -28 19 -47" stroke="#7baf76" stroke-width="8" stroke-linecap="round"/><path d="m-16-10 12 4m8 12 6-3" stroke="#d97944" stroke-width="3"/>`;
    case "apple":
    case "berry":
      return `<path d="M0 -23Q-32 -44 -38 -5Q-43 40-9 37Q0 32 10 37Q43 38 38-7Q31-43 0-23Z" fill="${kind === "berry" ? "#d7767d" : "#e88563"}"/><path d="M0 -23 3 -41Q23 -50 30 -33Q15 -25 3 -34" fill="#80a775" stroke="#648e63" stroke-width="3"/>`;
    case "balloon":
      return `<path d="M0 18Q20 38 0 54" fill="none" stroke="#7d998e" stroke-width="2"/><ellipse cy="-13" rx="28" ry="35" fill="${color}"/><path d="M0 20-7 29H7Z" fill="${color}"/><path d="M-15 -30Q-21 -19-17 -11" fill="none" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>`;
    case "leaf":
      return `<path d="M-32 25Q-47 -26 34 -39Q49 15-32 25Z" fill="${color}"/><path d="M-38 35 20 -24M-19 16 -23 -7M-4 2 18 3" fill="none" stroke="#668c60" stroke-width="3"/>`;
    case "hat":
      return `<path d="M-39 17Q-41 -37 0 -38Q41 -37 39 17Z" fill="${color}"/><rect x="-46" y="10" width="92" height="20" rx="10" fill="${color}"/><circle cy="-41" r="10" fill="#f6e4c5"/>`;
    case "umbrella":
      return `<path d="M0 -15V43Q-1 58-15 48" fill="none" stroke="#5e8075" stroke-width="5" stroke-linecap="round"/><path d="M-47 0Q0 -67 47 0Q31 -13 15 0Q0 -12-15 0Q-31 -13-47 0Z" fill="${color}"/><path d="M-15 0Q-13 -31 0 -37Q13 -31 15 0" fill="none" stroke="#fff" stroke-width="2" opacity=".4"/>`;
    case "key":
      return `<circle cx="-15" cy="-15" r="21" fill="none" stroke="${color}" stroke-width="12"/><path d="M0 0 33 33m-8-7 12-12m-24 0 12-12" stroke="${color}" stroke-width="11" stroke-linecap="round"/>`;
    case "hose":
      return `<path d="M-38 18Q-44 -36 0 -29Q39 -23 9 15Q-9 38 37 34" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round"/><path d="M-39 11-29 9M29 33l13 1" stroke="#59766e" stroke-width="17"/>`;
    case "light":
      return `<circle cy="-7" r="27" fill="${color}"/><path d="M-13 15v17h26V15M-11 39h22" fill="#e0d9b7" stroke="#82968b" stroke-width="4"/><path d="M-42 -7h-8m92 0h8M0 -49v-8" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
    case "bandage":
      return `<rect x="-45" y="-16" width="90" height="32" rx="16" transform="rotate(-25)" fill="${color}"/><rect x="-14" y="-16" width="28" height="32" rx="4" transform="rotate(-25)" fill="#f9e8c9"/><path d="M-6 0H6M0 -6V6" stroke="#d99f88" stroke-width="3"/>`;
    case "pillow":
    case "seat":
      return `<rect x="-43" y="-24" width="86" height="48" rx="17" fill="${color}"/><path d="M-32 -14Q0 -2 32 -14M-33 14Q0 2 33 14" fill="none" stroke="#fff" opacity=".35" stroke-width="3"/>`;
    case "snow":
    case "cloud":
      return `<path d="M-45 16Q-59 -9-30 -14Q-23 -47 5 -36Q27 -35 29 -13Q59 -14 49 16Z" fill="#f4fbff" stroke="#c6dce0" stroke-width="3"/>`;
    case "water":
      return `<path d="M0 -44Q-52 7-27 31Q0 59 27 31Q52 7 0 -44Z" fill="#8cc4d5"/><path d="M-19 16q-3 14 11 17" fill="none" stroke="#d3edf1" stroke-width="5" stroke-linecap="round"/>`;
    case "sponge":
    case "brush":
      return `<rect x="-39" y="-23" width="78" height="46" rx="14" fill="#e9c55d"/><g fill="#d8af45">${[-22, 0, 22].map((x) => `<circle cx="${x}" cy="-6" r="5"/><circle cx="${x + 5}" cy="11" r="4"/>`).join("")}</g>`;
    case "bottle":
      return `<path d="M-12 -38H12V-21L23 -8V39H-23V-8L-12 -21Z" fill="#a9d1c5" stroke="#6fafa0" stroke-width="3"/><rect x="-14" y="-45" width="28" height="10" rx="3" fill="#6fafa0"/><rect x="-22" width="44" height="23" fill="#f0dfad"/>`;
    case "music":
      return `<path d="M-16 24V-31L27 -41V14M-16 -19 27 -29" fill="none" stroke="${color}" stroke-width="10" stroke-linejoin="round"/><ellipse cx="-28" cy="27" rx="16" ry="12" fill="${color}"/><ellipse cx="15" cy="17" rx="16" ry="12" fill="${color}"/>`;
    case "letter":
      return `<rect x="-44" y="-29" width="88" height="58" rx="7" fill="${color}"/><path d="m-39-23 39 31 39-31" fill="none" stroke="#fff4d8" stroke-width="4"/><circle cx="0" cy="9" r="9" fill="#f7e7c1"/>`;
    case "stone":
      return `<path d="M-39 24-44 0-20-29 17-33 43-7 37 27Z" fill="#b1beb5" stroke="#8b9f92" stroke-width="3"/><path d="M-28 -5-11 -17 18 -19" fill="none" stroke="#d6dfd6" stroke-width="5" stroke-linecap="round"/>`;
    case "blade":
      return `<path d="M-9 34-16-42 16-42 9 34Z" fill="${color}"/><path d="M-10 -30H10M-10 -12H10M-8 6H8" stroke="#fff3d8" stroke-width="4"/>`;
    case "hay":
      return `<rect x="-43" y="-27" width="86" height="54" rx="11" fill="#e4c46f"/><path d="M-25-27V27M25-27V27M-13-18v31M0-20v34M13-15v31" stroke="#bd9f59" stroke-width="3"/>`;
    case "picnic":
      return `<path d="M-38-12H38L31 34H-31Z" fill="#ceaa73"/><path d="M-22-12Q-22-48 0-48Q22-48 22-12" fill="none" stroke="#a87d50" stroke-width="8"/><path d="M-35 1H35M-32 14H32" stroke="#f3d6a3" stroke-width="4"/>`;
    default:
      return `<rect x="-36" y="-32" width="72" height="64" rx="9" fill="${color}" stroke="#a6845f" stroke-width="3"/><path d="M-36 -13H36M0 -32V32" stroke="#f6dfad" stroke-width="7"/>`;
  }
}
export const art = (kind, color) =>
  kind === "tree"
    ? tree(0, 40, 0.7)
    : kind === "house"
      ? house(-40, 35, 80)
      : kind === "passenger"
        ? animal("bunny")
        : EXTRA_ANIMALS.includes(kind)
          ? animal(kind, color)
          : EXTRA_VEHICLES.includes(kind)
            ? vehicle(kind, color)
            : [
                  "cat",
                  "dog",
                  "bunny",
                  "bear",
                  "teddy",
                  "hedgehog",
                  "pony",
                  "dino",
                  "duck",
                  "chick",
                  "turtle",
                  "seal",
                ].includes(kind)
              ? animal(kind, color)
              : [
                    "car",
                    "truck",
                    "firetruck",
                    "bus",
                    "boat",
                    "crane",
                    "train",
                  ].includes(kind)
                ? vehicle(kind, color)
                : prop(kind, color);
export const picture = (kind, className = "", color) =>
  `<svg class="${className}" viewBox="-65 -80 130 145" aria-hidden="true">${art(kind, color)}</svg>`;

export function tree(x, y, size = 1) {
  return `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cy="15" rx="35" ry="8" fill="#244f3d" opacity=".08"/><path d="M0 10V-49" stroke="#aa8661" stroke-width="11" stroke-linecap="round"/><path d="M-31-38Q-50-54-31-73Q-32-101-7-98Q17-121 35-93Q59-74 36-55Q39-31 12-34Z" fill="#7aab83"/><path d="M-24-66Q-26-86-8-84" fill="none" stroke="#a6c995" stroke-width="7" stroke-linecap="round"/></g>`;
}
export function house(
  x,
  y,
  width = 100,
  color = "#edb88d",
  roof = "#cb795a",
  label = "",
) {
  return `<g transform="translate(${x} ${y})"><ellipse cx="${width / 2}" cy="4" rx="${width * 0.59}" ry="9" fill="#315e49" opacity=".07"/><rect x="0" y="-${width * 0.65}" width="${width}" height="${width * 0.65}" rx="7" fill="${color}"/><path d="M-10 -${width * 0.62} ${width / 2} -${width * 1.02} ${width + 10} -${width * 0.62}Z" fill="${roof}"/><rect x="${width * 0.38}" y="-${width * 0.37}" width="${width * 0.24}" height="${width * 0.37}" rx="6" fill="#6b8f84"/><rect x="${width * 0.1}" y="-${width * 0.47}" width="${width * 0.19}" height="${width * 0.21}" rx="4" fill="#f9edc2"/><rect x="${width * 0.71}" y="-${width * 0.47}" width="${width * 0.19}" height="${width * 0.21}" rx="4" fill="#f9edc2"/>${label ? `<rect x="${width * 0.16}" y="-${width * 0.71}" width="${width * 0.68}" height="20" rx="5" fill="#fff3d5"/><text x="${width / 2}" y="-${width * 0.71 - 14}" text-anchor="middle" font-family="inherit" font-size="12" font-weight="800" fill="#42645b">${label}</text>` : ""}</g>`;
}

export function sceneBackground(area, variant = 0) {
  const water = area === "harbor",
    snow = area === "weather" && variant === 0;
  return `<rect width="900" height="550" fill="${water ? "#e1f1ee" : "#edf4e8"}"/><path d="M0 270Q200 180 430 250T900 227V550H0Z" fill="${snow ? "#f9fcfc" : "#dbe9d0"}"/><path d="M0 426Q250 352 460 427T900 396V550H0Z" fill="${snow ? "#e7f1f2" : "#c7ddbc"}"/><g opacity=".8"><path d="M90 92Q77 68 105 60Q113 24 146 45Q172 43 179 67Q203 69 193 92Z" fill="#fff"/><path d="M665 110Q654 88 680 81Q691 49 715 65Q744 63 749 87Q772 88 765 110Z" fill="#fff"/></g><circle cx="767" cy="64" r="31" fill="#f0d27e"/>${water ? '<path d="M0 342Q185 299 354 348T900 329V550H0Z" fill="#a8d4d5"/><path d="M40 398h82m61 55h111m250-69h75m84 87h91" stroke="#d2e9e6" stroke-width="6" stroke-linecap="round"/>' : `${tree(80, 330, 1.4)}${tree(817, 325, 1.1)}`}${area === "fire" ? house(300, 350, 300, "#eac6a1", "#cc7f62", t("fireSign")) : area === "farm" ? house(310, 345, 280, "#d98b6c", "#976b57", t("farmSign")) : area === "care" ? house(327, 330, 250, "#dfc5d7", "#a391b3", t("cottageSign")) : area === "party" ? '<path d="M140 110Q450 200 760 110" fill="none" stroke="#799b89" stroke-width="3"/>' + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${175 + i * 85} ${125 + Math.sin((i / 6) * Math.PI) * 43}l20 37 22-32Z" fill="${COLORS[i % 4]}"/>`).join("") : area === "park" ? '<path d="M580 325V180H710V325M645 180V242" fill="none" stroke="#b29c72" stroke-width="9" stroke-linecap="round"/><rect x="618" y="243" width="54" height="12" rx="4" fill="#e7b666"/>' : house(635, 301, 140, "#ecd2a2", "#c88e76")}`;
}
