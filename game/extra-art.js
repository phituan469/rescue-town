export const EXTRA_ANIMALS = [
  "bat",
  "frog",
  "squirrel",
  "robin",
  "fox",
  "otter",
  "crocodile",
  "koala",
  "sheep",
  "bee",
  "octopus",
  "crab",
];
export const EXTRA_VEHICLES = [
  "helicopter",
  "bicycle",
  "mixer",
  "buggy",
  "cart",
  "plane",
  "cargo-plane",
  "glider",
  "hot-air-balloon",
  "seaplane",
];
const face =
  '<g fill="#274b42"><circle cx="-12" cy="-8" r="3"/><circle cx="12" cy="-8" r="3"/></g><path d="M-7 5Q0 15 7 5" fill="none" stroke="#52725a" stroke-width="3" stroke-linecap="round"/>';
export function extraAnimal(kind) {
  if (kind === "bat")
    return (
      '<g data-bat-wing="-1"><path d="M-19-9Q-34-7-55-25L-61 16Q-45 7-38 29Q-31 13-15 22Z" fill="#7869a7"/><path d="M-29 2-53-12M-34 6-54 11" stroke="#998abc" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g data-bat-wing="1"><path d="M19-9Q34-7 55-25L61 16Q45 7 38 29Q31 13 15 22Z" fill="#7869a7"/><path d="M29 2 53-12M34 6 54 11" stroke="#998abc" stroke-width="3" stroke-linecap="round"/></g>' +
      '<ellipse cy="23" rx="22" ry="25" fill="#9383bb"/><path d="M-23-7-24-43-5-24M23-7 24-43 5-24" fill="#9383bb"/><path d="M-19-23-20-34-12-26M19-23 20-34 12-26" fill="#dba5c3"/><circle cy="-6" r="27" fill="#b5a1d4"/>' +
      face
    );
  if (kind === "frog")
    return (
      '<ellipse cy="27" rx="33" ry="23" fill="#89b674"/><ellipse cx="-28" cy="43" rx="19" ry="9" fill="#76a960"/><ellipse cx="28" cy="43" rx="19" ry="9" fill="#76a960"/><circle cx="-21" cy="-27" r="15" fill="#8fbd7c"/><circle cx="21" cy="-27" r="15" fill="#8fbd7c"/><ellipse cy="-3" rx="39" ry="29" fill="#98c384"/>' +
      face +
      '<g fill="#d2dda0"><ellipse cx="-28" cy="3" rx="7" ry="4"/><ellipse cx="28" cy="3" rx="7" ry="4"/></g>'
    );
  if (kind === "bee")
    return (
      '<ellipse cx="-20" cy="-25" rx="20" ry="28" fill="#dcebee"/><ellipse cx="20" cy="-25" rx="20" ry="28" fill="#dcebee"/><ellipse cy="12" rx="36" ry="34" fill="#e8c25e"/><path d="M-31 26H31M-33 8H33" stroke="#6a6650" stroke-width="10"/><circle cy="-14" r="25" fill="#f0ce70"/><path d="M-12-34-21-49M12-34 21-49" stroke="#6a6650" stroke-width="3"/>' +
      face
    );
  if (kind === "robin")
    return '<path d="M-27 26-47 33-28 7" fill="#a28268"/><ellipse cy="14" rx="31" ry="34" fill="#a68e77"/><ellipse cy="22" rx="21" ry="24" fill="#d99070"/><circle cy="-12" r="25" fill="#b6a28b"/><path d="M23-12 41-3 23 3" fill="#deb451"/><circle cx="9" cy="-18" r="3" fill="#28483c"/><path d="M-15 46v9M12 46v9" stroke="#b18a5a" stroke-width="4"/><path d="M-25 3Q-40 12-22 28" fill="#8f7c65"/>';
  if (kind === "octopus")
    return (
      Array.from(
        { length: 8 },
        (_, i) =>
          `<path class="octopus-arm" d="M${(i - 3.5) * 6} 17Q${(i - 3.5) * 11} 62 ${(i - 3.5) * 14} ${40 + (i % 2) * 8}" fill="none" stroke="#a995c6" stroke-width="12" stroke-linecap="round"/>`,
      ).join("") +
      '<path d="M-35 15V-8Q-35-50 0-50Q35-50 35-8V15Z" fill="#b7a2d5"/>' +
      face
    );
  if (kind === "crab")
    return (
      '<path d="M-31 19-49 10M-31 29-51 30M31 19 49 10M31 29 51 30" stroke="#d5876f" stroke-width="7" stroke-linecap="round"/><path d="M-32 2-46-15M32 2 46-15" stroke="#d5876f" stroke-width="9"/><path d="M-49-13Q-71-39-45-43L-50-27-34-36Q-19-20-49-13M49-13Q71-39 45-43L50-27 34-36Q19-20 49-13" fill="#e59880"/><ellipse cy="13" rx="37" ry="27" fill="#e9a087"/><path d="M-14-5V-23M14-5V-23" stroke="#e9a087" stroke-width="9" stroke-linecap="round"/>' +
      face
    );
  if (kind === "crocodile")
    return '<path d="M-30 25-51 40-32 43" fill="#88ad78"/><ellipse cy="25" rx="31" ry="25" fill="#93b985"/><path d="M-34-23Q0-48 34-23V19H-34Z" fill="#99c18d"/><rect x="-43" y="-9" width="86" height="30" rx="15" fill="#a8ce9a"/><path d="M-33 9H33" stroke="#587b54" stroke-width="3"/><path d="m-25 9 5 9 5-9m15 0 5 9 5-9m10 0 5 9 5-9" fill="#fff8df"/><g fill="#294c3b"><circle cx="-15" cy="-18" r="3"/><circle cx="15" cy="-18" r="3"/></g><path d="M-20 45v8m40-8v8" stroke="#88ad78" stroke-width="12" stroke-linecap="round"/>';
  if (kind === "sheep")
    return (
      '<g fill="#f5f0dc">' +
      [
        [-27, 17],
        [-12, 4],
        [10, 5],
        [29, 17],
        [22, 35],
        [0, 40],
        [-22, 35],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19"/>`)
        .join("") +
      '</g><path d="M-22 44v11m44-11v11" stroke="#7a8175" stroke-width="10" stroke-linecap="round"/><ellipse cy="-7" rx="26" ry="30" fill="#8c9586"/><ellipse cx="-30" cy="-15" rx="15" ry="8" fill="#8c9586"/><ellipse cx="30" cy="-15" rx="15" ry="8" fill="#8c9586"/><path d="M-21-29Q0-51 21-29" fill="#f5f0dc"/>' +
      face
    );
  const c = {
    squirrel: "#c79a68",
    fox: "#d4a06f",
    otter: "#b39378",
    koala: "#aab5b3",
  }[kind];
  if (!c) return null;
  const tail =
    kind === "squirrel"
      ? '<path d="M24 36Q76 22 45-26Q25-52 31-9Q62-5 23 35" fill="none" stroke="#b38658" stroke-width="24" stroke-linecap="round"/>'
      : kind === "fox"
        ? '<path d="M22 33Q65 51 55 10Q45-3 39 23" fill="#d4a06f"/><path d="M55 10 45 29 55 35Q64 15 55 10" fill="#f3e4cb"/>'
        : kind === "otter"
          ? '<path d="M21 34 55 53 32 52" fill="#947b66"/>'
          : "";
  const ears =
    kind === "fox"
      ? `<path d="M-29-17-31-48-8-26M29-17 31-48 8-26" fill="${c}"/>`
      : `<circle cx="-27" cy="-27" r="${kind === "koala" ? 18 : 12}" fill="${c}"/><circle cx="27" cy="-27" r="${kind === "koala" ? 18 : 12}" fill="${c}"/>`;
  return (
    tail +
    `<ellipse cy="27" rx="27" ry="25" fill="${c}"/><ellipse cy="29" rx="16" ry="18" fill="#f5e6cb"/>${ears}<rect x="-32" y="-34" width="64" height="65" rx="27" fill="${c}"/>${kind === "fox" ? '<path d="M-29-4 0 19 29-4 17 22H-17Z" fill="#f5e6cb"/>' : ""}${face}${kind === "koala" ? '<ellipse cy="-3" rx="8" ry="12" fill="#596c66"/>' : ""}<path d="M-16 44v7m32-7v7" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`
  );
}
export function extraVehicle(kind, color = "#deae65") {
  if (kind === "helicopter")
    return '<path d="M-17-8-58-21-58 0-25 9" fill="#87b5ad"/><ellipse cy="0" rx="39" ry="27" fill="#83b6ad"/><path d="M6-22Q38-16 38 2H6Z" fill="#d2e9e8"/><path d="M-36 34H36M-22 21v13M22 21v13M0-27V-38" stroke="#6e8e83" stroke-width="5" stroke-linecap="round"/><path data-air-rotor d="M-56-40H56" stroke="#6e8e83" stroke-width="5" stroke-linecap="round"/>';
  if (kind === "hot-air-balloon")
    return '<path d="M-20 17-11 44M20 17 11 44" stroke="#8d735d" stroke-width="3"/><path d="M-17 37H17L13 57H-13Z" fill="#aa7850"/><path d="M-15 42H15M-14 49H14" stroke="#e1b780" stroke-width="3"/><path d="M0-60C-49-60-54-23-36 0L-20 20H20L36 0C54-23 49-60 0-60Z" fill="#db8c91"/><path d="M0-60C-25-60-22-18-14 4L-9 20H9L14 4C22-18 25-60 0-60Z" fill="#ffdb8d"/>';
  if (kind === "glider")
    return '<path d="M-63-5-57-27-45-23-37-7 36-10Q57-10 65 1 58 13 34 14L-56 8Z" fill="#f6e8c7"/><path d="M-11 2-47 35-15 39 33 9Z" fill="#b3a4ce"/><path d="M15-10Q26-25 43-9Z" fill="#91bfc8"/><path d="M-53 6H33" stroke="#c68ba5" stroke-width="4"/>';
  if (["plane", "cargo-plane", "seaplane"].includes(kind)) {
    const colors = { plane: "#e9ae66", "cargo-plane": "#d69576", seaplane: "#6faab7" };
    const undercarriage = kind === "seaplane"
      ? '<path d="M-25 10v21M17 10v21M-43 31H40L28 42H-37Z" fill="#79a8b6" stroke="#527986" stroke-width="4"/>'
      : '<path d="M-25 10v20M21 10v20" stroke="#657c77" stroke-width="5"/><g fill="#536e68"><circle cx="-25" cy="29" r="7"/><circle cx="21" cy="29" r="9"/></g>';
    const cargoDoor = kind === "cargo-plane"
      ? '<rect x="-22" y="-9" width="26" height="24" rx="3" fill="#b87860" stroke="#f6dcac" stroke-width="2"/>'
      : '<circle cx="-9" cy="-7" r="5" fill="#f1eee0"/>';
    return `${undercarriage}<path d="M-51-6-57-32-42-30-26-13H29Q51-13 57 1 51 19 28 19L-49 12Q-59 5-51-6Z" fill="${colors[kind]}"/><path d="M22-13Q38-16 48-3H22Z" fill="#dcebf0"/>${cargoDoor}<path d="M-4 8-33 34-8 38 31 11Z" fill="#f6dfac"/><g transform="translate(57 1)"><path data-air-propeller d="M0-22V22" stroke="#607982" stroke-width="6" stroke-linecap="round"/><circle r="4" fill="#f5dcc0"/></g>`;
  }
  if (kind === "bicycle")
    return '<g fill="none" stroke="#526d64" stroke-width="5"><circle cx="-35" cy="27" r="24"/><circle cx="35" cy="27" r="24"/></g><path d="M-35 27-16-12 8 27-35 27 5-6 35 27 19-31H35M-24-17H-5" fill="none" stroke="#e19a6c" stroke-width="6" stroke-linejoin="round"/>';
  if (kind === "buggy" || kind === "cart")
    return `<path d="M-42-8H36L27 28H-29Z" fill="${color}"/><path d="M-40-8-53-32H-63" stroke="#78917b" stroke-width="5" fill="none"/><circle cx="-23" cy="33" r="10" fill="#577268"/><circle cx="24" cy="33" r="10" fill="#577268"/>`;
  if (kind === "mixer")
    return '<ellipse cx="-20" cy="-10" rx="32" ry="29" fill="#dcb969"/><path d="M-35-32 0 14M-44-12-13 25" stroke="#f3db9e" stroke-width="7"/><path d="M10-24H33L55 0V28H10Z" fill="#81aaa1"/><path d="M17-17H30L43-1H17Z" fill="#d8eae3"/><path d="M-53 27H56" stroke="#697f6c" stroke-width="7"/><g fill="#526d64"><circle cx="-30" cy="32" r="11"/><circle cx="33" cy="32" r="11"/></g>';
  return null;
}
export function extraProp(kind, color = "#e4bd70") {
  switch (kind) {
    case "cone":
      return '<path d="M-21 24-8-34H8L21 24Z" fill="#e28d60"/><path d="M-14-4H14L17 8H-17Z" fill="#fff0cf"/><rect x="-32" y="23" width="64" height="10" rx="4" fill="#a36f5a"/>';
    case "luggage":
      return `<path d="M-13-19V-32H13V-19" fill="none" stroke="#78664f" stroke-width="6"/><rect x="-36" y="-22" width="72" height="52" rx="9" fill="${color}" stroke="#97795f" stroke-width="3"/><path d="M-18-19V27M18-19V27" stroke="#fff1cf" stroke-width="5"/>`;
    case "windsock":
      return '<path d="M-27 39V-34" stroke="#617f83" stroke-width="6" stroke-linecap="round"/><g transform="translate(-27 -30)"><g data-air-sock><path d="M1-4 61 3 61 15 1 23Z" fill="#dc8b67"/><path d="M21-1 33 0 33 19 21 21Z M45 1 53 2 53 16 45 18Z" fill="#fff3d5"/></g></g>';
    case "wind":
      return '<path d="M-42-16H16Q36-16 29-30M-31 0H35Q47 0 43-13M-38 16H13Q30 16 24 30" fill="none" stroke="#79a6b2" stroke-width="6" stroke-linecap="round"/>';
    case "button":
      return '<rect x="-40" y="-40" width="80" height="80" rx="15" fill="#788d96"/><circle r="26" fill="#d38269"/><circle cy="-5" r="19" fill="#e7aa82"/>';
    case "propeller":
      return '<path d="M0 0Q-52-28-37-39-19-53 0 0Q52 28 37 39 19 53 0 0Z M0 0Q-28 52-39 37-53 19 0 0Q28-52 39-37 53-19 0 0Z" fill="#789da7"/><circle r="11" fill="#edc17e"/>';

    case "buoy":
      return `<ellipse cy="28" rx="39" ry="12" fill="#a5d5df" opacity=".65"/><path d="M-29 20-17-22Q0-38 17-22L29 20Q0 40-29 20Z" fill="${color}" stroke="#8d7860" stroke-width="3"/><path d="M-23 0Q0 10 23 0" fill="none" stroke="#fff5d8" stroke-width="8"/><path d="M-5-28V-36Q0-44 5-36V-28" fill="none" stroke="#6e8875" stroke-width="4"/>`;
    case "sparkle":
      return `<path d="M0-45 10-10 45 0 10 10 0 45-10 10-45 0-10-10Z" fill="${color}"/>`;
    case "triangle":
    case "tile":
      return `<path d="M0-43 46 33H-46Z" fill="${color}" stroke="#a98a65" stroke-width="3" stroke-linejoin="round"/>`;
    case "square":
      return `<rect x="-35" y="-35" width="70" height="70" rx="8" fill="${color}" stroke="#a98a65" stroke-width="3"/>`;
    case "acorn":
      return '<path d="M-25-7H25Q27 27 0 43Q-27 27-25-7" fill="#c39b6b"/><path d="M-32-6Q-29-36 0-32Q29-36 32-6Z" fill="#947d5d"/><path d="M0-32 7-45" stroke="#826f50" stroke-width="6" stroke-linecap="round"/>';
    case "boot":
      return `<path d="M-26-39H5V9Q41 4 43 25Q39 41-4 37H-26Z" fill="${color}"/><path d="M-26 35H39" stroke="#688476" stroke-width="6"/>`;
    case "mitten":
      return `<path d="M-26 33V-7Q-47-17-30-31Q-15-39-13-17V-36Q-8-52 2-39Q8-50 15-36Q28-41 30-26V21Q26 41-26 33" fill="${color}"/><path d="M-28 32H26" stroke="#f2e1bf" stroke-width="12"/>`;
    case "bell":
      return `<path d="M-32 14Q-24-2-24-19Q0-51 24-19Q24-2 32 14Z" fill="${color}"/><path d="M-40 20H40" stroke="#b8975b" stroke-width="8" stroke-linecap="round"/><circle cy="31" r="9" fill="#a58555"/>`;
    case "pipe":
      return `<path d="M-43 0H0V-43" fill="none" stroke="${color}" stroke-width="22" stroke-linejoin="round"/><path d="M-43-15v30M-15-43h30" stroke="#72958e" stroke-width="7"/>`;
    case "sign":
      return `<path d="M0 42V-28" stroke="#a18a65" stroke-width="8"/><path d="M-42-31H16L42-12 16 7H-42Z" fill="${color}"/><path d="M-20-12H24m-12-9 12 9-12 9" fill="none" stroke="#fff7db" stroke-width="4"/>`;
    case "egg":
      return `<path d="M0-47Q-39-24-32 17Q-29 42 0 43Q29 42 32 17Q39-24 0-47Z" fill="#f7e7c4" stroke="#d6c7a5" stroke-width="3"/>`;
    case "tooth":
      return '<path d="M-25-34Q-5-44 0-31Q22-44 32-25Q41-5 24 13L17 40Q6 51 1 20Q-8 51-18 38L-26 13Q-43-12-25-34" fill="#fffaf0" stroke="#c2d8ce" stroke-width="3"/>';
    case "blanket":
    case "curtain":
    case "ribbon":
      return `<path d="M-43-34H43V34Q22 24 0 34Q-22 44-43 34Z" fill="${color}"/><path d="M-28-34V31M-9-34V34M11-34V29M30-34V29" stroke="#fff4db" stroke-width="4" opacity=".55"/>`;
    case "paper":
      return `<path d="M-43-34H43V34H-43Z" fill="${color}"/><path d="M-43-34 43 34M43-34-43 34" stroke="#fff4db" stroke-width="3"/>`;
    case "paperboat":
      return '<path d="M-60 8H60L34 39H-30Z" fill="#e7c36d"/><path d="M-45 8 0-42 43 8Z" fill="#fff3d3"/><path d="M0-42V8L34 39" fill="none" stroke="#c5ab79" stroke-width="3"/>';
    case "nest":
      return '<ellipse cy="8" rx="58" ry="19" fill="#a58b67"/><path d="M-58 5Q0 28 58 5L42 35Q0 58-42 35Z" fill="#b89d72"/><path d="M-47 16 27 38M-37 34 43 17M-33 7 40 29M-37 28 19 10" stroke="#e1c796" stroke-width="4" stroke-linecap="round"/>';
    case "bow":
      return `<path d="M0 0Q-56-50-43 6Q-36 37 0 0Q56-50 43 6Q36 37 0 0" fill="${color}"/><circle r="10" fill="#dca16f"/>`;
    case "burr":
      return `<path d="M-35-22-19-22-15-40 1-27 20-38 23-16 42-10 25 9 31 29 8 27-5 45-16 24-38 23-29 3-45-8Z" fill="${color}"/>`;
    case "chain":
    case "rope":
      return `<ellipse rx="43" ry="23" fill="none" stroke="${kind === "chain" ? "#80978a" : color}" stroke-width="10" stroke-dasharray="${kind === "chain" ? "5 3" : "0"}"/>`;
    case "plug":
      return `<rect x="-25" y="-10" width="50" height="39" rx="10" fill="${color}"/><path d="M-12-10V-32M12-10V-32M0 29V50" stroke="#708f83" stroke-width="7" stroke-linecap="round"/>`;
    case "energy":
      return `<path d="M5-46-29 4H-3L-13 46 31-10H8Z" fill="${color}"/>`;
    case "ray":
      return `<rect x="-9" y="-43" width="18" height="86" rx="9" fill="${color}"/>`;
    case "shell":
      return `<path d="M-42 14Q-57-27-23-36Q-2-57 17-38Q54-39 44 12L0 39Z" fill="${color}" stroke="#c39b78" stroke-width="3"/><path d="M0 34-27-28M0 34 0-40M0 34 28-27" stroke="#f8e6c6" stroke-width="4"/>`;
    case "bubble":
      return '<circle r="38" fill="#d5ebeb" fill-opacity=".6" stroke="#90c5ce" stroke-width="3"/><path d="M-22-20Q-32-3-22 12M-12-29l8-3" stroke="#fffdf0" stroke-width="5" fill="none" stroke-linecap="round"/>';
    case "wand":
      return '<circle cx="11" cy="-17" r="23" fill="none" stroke="#baa0c1" stroke-width="6"/><path d="M-4 0-33 43" stroke="#baa0c1" stroke-width="8" stroke-linecap="round"/>';
    case "firefly":
      return '<ellipse cx="-12" cy="-8" rx="16" ry="23" fill="#dbe8d3"/><ellipse cx="12" cy="-8" rx="16" ry="23" fill="#dbe8d3"/><ellipse cy="13" rx="15" ry="22" fill="#e8d481"/><circle cy="-8" r="13" fill="#84996d"/><circle cy="23" r="10" fill="#fbefad"/>';
    case "ball":
    case "scoop":
      return `<circle r="35" fill="${color}"/><path d="M-25-10Q0-29 25-10M-26 13Q0-3 26 13" fill="none" stroke="#fff6de" stroke-width="4" opacity=".65"/>`;
    case "lever":
      return '<path d="M-34 32H34M0 29 21-25" stroke="#799185" stroke-width="10" stroke-linecap="round"/><circle cx="24" cy="-30" r="15" fill="#e5a37a"/>';
    case "gate":
      return `<path d="M-42-34V40M42-34V40M-40-22H40M-40 26H40M-25-22V26M-8-22V26M8-22V26M25-22V26" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`;
    case "seed":
      return '<ellipse rx="15" ry="30" transform="rotate(25)" fill="#8d7959"/><path d="M-5 12Q-18-10 3-25" stroke="#bca578" stroke-width="3" fill="none"/>';
    case "rainbow":
      return '<path d="M-46 25A46 46 0 0 1 46 25" fill="none" stroke="#e69a80" stroke-width="13"/><path d="M-32 25A32 32 0 0 1 32 25" fill="none" stroke="#edcc72" stroke-width="12"/><path d="M-19 25A19 19 0 0 1 19 25" fill="none" stroke="#94bca0" stroke-width="12"/>';
    case "kite":
      return `<path d="M0-47 35-8 0 25-35-8Z" fill="${color}"/><path d="M0-45V25M-34-8H34M0 25Q-22 43-4 59" fill="none" stroke="#fff0ce" stroke-width="3"/>`;
    case "plate":
      return `<circle r="38" fill="#f7ecd2" stroke="${color}" stroke-width="5"/><circle r="27" fill="none" stroke="${color}" stroke-width="2"/>`;
    case "cup":
      return `<path d="M-27-30H25V25Q-1 44-27 25Z" fill="${color}"/><path d="M25-19Q60-18 46 10H25" fill="none" stroke="${color}" stroke-width="9"/>`;
    case "camera":
      return '<rect x="-45" y="-26" width="90" height="61" rx="10" fill="#8cabaa"/><path d="M-21-26-14-39H13L22-26" fill="#8cabaa"/><circle cy="4" r="22" fill="#e3eee6"/><circle cy="4" r="14" fill="#63828c"/><circle cx="31" cy="-14" r="5" fill="#f3d881"/>';
    case "sand":
    case "cement":
      return `<path d="M-44 31Q-31-30 0-36Q31-30 44 31Z" fill="${kind === "sand" ? "#dfc78d" : "#b2bab1"}"/><path d="M-20 10h9m10-16h8m6 23h9" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>`;
    case "paint":
      return '<rect x="-37" y="-34" width="74" height="29" rx="9" fill="#e3bd73"/><path d="M37-20H48V1H0V43" fill="none" stroke="#829b88" stroke-width="6"/>';
    case "flower":
      return (
        '<path d="M0 43V0m0 24-22-10m22 17 22-9" stroke="#84a46e" stroke-width="6"/>' +
        [0, 60, 120, 180, 240, 300]
          .map(
            (a) =>
              `<ellipse cx="0" cy="-24" rx="11" ry="19" transform="rotate(${a} 0 -8)" fill="#e5c66e"/>`,
          )
          .join("") +
        '<circle cy="-8" r="12" fill="#a5875c"/>'
      );
    case "bucket":
    case "milk":
      return `<path d="M-29-27H29L22 34H-22Z" fill="${kind === "milk" ? "#e5eee3" : color}"/><path d="M-25-23Q-25-59 0-59Q25-59 25-23" fill="none" stroke="#879d8a" stroke-width="4"/>`;
    case "slide":
      return `<path d="M-42-29H-10Q-11 17 43 25V39Q-27 39-27-14H-42Z" fill="${color}"/>`;
    case "ticket":
      return `<rect x="-45" y="-25" width="90" height="50" rx="10" fill="${color}"/><path d="M20-24V24" stroke="#fff2ce" stroke-width="3" stroke-dasharray="5 4"/>`;
    default:
      return null;
  }
}
