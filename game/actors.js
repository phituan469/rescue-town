import { art, prop } from "./art.js";
import { EXTRA_VEHICLES } from "./extra-art.js";
export const PASSENGERS = ["cat", "dog", "bunny", "bear"];
export const isVehicle = (kind) =>
  [
    "car",
    "truck",
    "firetruck",
    "bus",
    "boat",
    "crane",
    "train",
  ].includes(kind) || EXTRA_VEHICLES.includes(kind);
const fur = {
  duck: "#f7cf65",
  chick: "#f4ce68",
  turtle: "#90b488",
  seal: "#b4c5ce",
  robin: "#b6a28b",
  sheep: "#f5f0dc",
  bee: "#e8c25e",
  crocodile: "#a8ce9a",
  cat: "#e9b46a",
  dog: "#cb9870",
  bunny: "#f6e6d3",
  bear: "#b88865",
  teddy: "#bb906c",
  hedgehog: "#c39a76",
  pony: "#cb9f7d",
  dino: "#8fba7f",
  frog: "#98c384",
  fox: "#d4a06f",
  otter: "#b39378",
  koala: "#aab5b3",
  squirrel: "#c79a68",
  octopus: "#b7a2d5",
  crab: "#e9a087",
};
export function actor(
  kind,
  { bandages = false, toys = false, cargo = null } = {},
) {
  let image = art(kind);
  image = image.replace(
    /<path d="M-5 6 Q0 11 5 6"[^>]*\/>/,
    '<path class="actor-grin" d="M-10 4Q0 21 10 4Z" fill="#805a47"/><path d="M-6 6H6" stroke="#fff8df" stroke-width="3" stroke-linecap="round"/>',
  );
  const paws =
    ["octopus", "crab", "bat"].includes(kind)
      ? ""
      : isVehicle(kind)
        ? `<g class="actor-lamps"><circle cx="-42" cy="8" r="5" fill="#ffe599"/><circle cx="42" cy="8" r="5" fill="#ffe599"/></g>`
        : `<g class="actor-paw" transform="translate(-33 17)"><ellipse rx="8" ry="12" fill="${fur[kind] || "#b5b787"}"/></g><g class="actor-paw" transform="translate(33 17)"><ellipse rx="8" ry="12" fill="${fur[kind] || "#b5b787"}"/></g>`;
  const patches = bandages
    ? [
        [-27, 10],
        [-12, 30],
        [12, 10],
        [27, 30],
      ]
        .map(
          ([x, y], i) =>
            `<g transform="translate(${x} ${y}) scale(.24)">${prop("bandage", ["#e6bb79", "#a7c2a2", "#c5b2d5", "#d8a996"][i])}</g>`,
        )
        .join("")
    : "";
  const held = toys
    ? ["shell", "ball", "star", "boat"]
        .map(
          (kind, index) =>
            `<g transform="translate(${-43 + index * 28} ${index === 0 || index === 3 ? 35 : 48}) scale(.28)">${art(kind)}</g>`,
        )
        .join("")
    : "";
  const load = cargo
    ? `<g transform="translate(-73 17) scale(.65)">${art("cart")}<g transform="translate(0 -26)">${[-22, 0, 22].map((x) => `<g transform="translate(${x} 0) scale(.3)">${prop(cargo)}</g>`).join("")}</g></g>`
    : "";
  const sleepy = `<g data-sleep-eyes opacity="0"><g fill="${fur[kind] || "#b5b787"}"><ellipse cx="-12" cy="-8" rx="6" ry="6"/><ellipse cx="12" cy="-8" rx="6" ry="6"/></g><path d="M-17-7q5 5 10 0m14 0q5 5 10 0" fill="none" stroke="#557462" stroke-width="2" stroke-linecap="round"/></g>`;
  return `<g data-actor-body>${load}${kind === "pony" ? '<path data-actor-tail d="M25 28Q60 5 44 48" fill="none" stroke="#97795f" stroke-width="9" stroke-linecap="round"/>' : ""}<g data-actor-art>${image}${patches}${sleepy}${held}</g>${paws}</g>`;
}
export function poseActor(node, phase, u) {
  if (!node) return;
  const paws = node.querySelectorAll(".actor-paw");
  node
    .querySelector("[data-sleep-eyes]")
    ?.setAttribute(
      "opacity",
      String(phase === "sleep" ? Math.min(1, u * 3) : 0),
    );
  paws.forEach((paw, index) => {
    const x = index ? 33 : -33;
    const wave =
      phase === "thanks"
        ? Math.sin(u * Math.PI * 4) * (index ? 42 : 12)
        : phase === "climb"
          ? Math.sin(u * Math.PI * 12 + index * Math.PI) * 18
          : Math.sin(u * Math.PI * 8 + index * Math.PI) * 7;
    paw.setAttribute(
      "transform",
      `translate(${x} ${phase === "thanks" && index ? -2 : 17}) rotate(${wave})`,
    );
  });
  node
    .querySelectorAll(".octopus-arm")
    .forEach((arm, index) =>
      arm.setAttribute(
        "transform",
        `rotate(${phase === "thanks" ? Math.sin(u * Math.PI * 4 + index * 0.5) * 9 : 0} 0 17)`,
      ),
    );
  node.querySelectorAll("[data-bat-wing]").forEach((wing) => {
    const flap = phase === "fly" ? Math.sin(u * Math.PI * 12) * 26 : 0;
    wing.setAttribute("transform", `rotate(${flap * Number(wing.dataset.batWing)})`);
  });
  const tail = node.querySelector("[data-actor-tail]");
  if (tail)
    tail.setAttribute(
      "transform",
      `rotate(${phase === "swish" ? Math.sin(u * Math.PI * 8) * 22 : Math.sin(u * Math.PI * 2) * 5} 25 28)`,
    );
  const lamps = node.querySelector(".actor-lamps");
  if (lamps)
    lamps.setAttribute(
      "opacity",
      String(
        phase === "thanks" ? (Math.sin(u * Math.PI * 4) > 0 ? 0.35 : 1) : 1,
      ),
    );
  if (phase === "thanks")
    node
      .querySelector("[data-actor-art]")
      ?.setAttribute("transform", `rotate(${Math.sin(u * Math.PI * 2) * 3})`);
}
