import { actor, isVehicle, poseActor } from "./actors.js";
import { prop, COLORS } from "./art.js";
import { timeline } from "./timeline.js";
import { bindHeartBurst, celebrationMotion, heartBurstMarkup } from "./celebration.js";

import { t } from "../i18n.js";
const CONFETTI_PER_WAVE = 18;
const CONFETTI_COLORS = [...COLORS, "#eb8aac", "#8ca9e1"];

function confettiMarkup() {
  const pieces = Array.from({ length: CONFETTI_PER_WAVE * 3 }, (_, index) =>
    `<rect data-parade-confetti x="-5" y="-8" width="10" height="16" rx="2" fill="${CONFETTI_COLORS[(index + Math.floor(index / CONFETTI_PER_WAVE)) % CONFETTI_COLORS.length]}" opacity="0"/>`,
  );
  return `<clipPath id="parade-confetti-clip"><rect width="850" height="420"/></clipPath><g clip-path="url(#parade-confetti-clip)" pointer-events="none" aria-hidden="true">${pieces.join("")}</g>`;
}

function bindConfetti(svg) {
  const pieces = Array.from(svg.querySelectorAll("[data-parade-confetti]"), (node, index) => ({
    node,
    x: 24 + (index % CONFETTI_PER_WAVE) * 47 + (index % 5 - 2) * 8,
    start: 0.07 + Math.floor(index / CONFETTI_PER_WAVE) * 0.22 + (index % 7) * 0.017,
    duration: 0.34 + (index % 4) * 0.018,
    spin: (index % 2 ? 1 : -1) * (150 + (index % 5) * 35),
  }));
  return (progress) => {
    for (const piece of pieces) {
      const fall = (progress - piece.start) / piece.duration;
      if (fall <= 0 || fall >= 1) {
        piece.node.setAttribute("opacity", "0");
        continue;
      }
      const drift = Math.sin(fall * Math.PI * 2 + piece.x) * 21;
      piece.node.setAttribute(
        "transform",
        `translate(${piece.x + drift} ${-16 + fall * 450}) rotate(${fall * piece.spin})`,
      );
      piece.node.setAttribute("opacity", String(Math.min(1, (1 - fall) * 6)));
    }
  };
}

export function createParade(
  dialog,
  { missions, narrate, sound, onFinish, onClose },
) {
  const friends = missions.slice(0, 10),
    columns =
      friends.length > 4
        ? Math.ceil(friends.length / 2)
        : Math.max(1, friends.length),
    rows = Math.ceil(friends.length / columns);
  const scale = columns >= 5 ? 1.1 : 1.5;
  const positions = friends.map((_, index) => [
    425 + ((index % columns) - (columns - 1) / 2) * (columns >= 5 ? 145 : 170),
    rows === 2 ? 180 + Math.floor(index / columns) * 145 : 255,
  ]);
  dialog.innerHTML = `<div class="parade-content"><div class="parade-top"><span class="eyebrow">${t("paradeEyebrow")}</span><button class="icon-button parade-close" aria-label="${t("returnTown")}">×</button></div><h2 id="parade-title">${t("thankYouGroup")}</h2><p>${t("paradeMessage")}</p><svg viewBox="0 0 850 420" aria-label="${t("paradeDescription")}"><path d="M0 360H850" stroke="#d4dfc1" stroke-width="100"/><ellipse cx="425" cy="340" rx="350" ry="30" fill="#c3d7b7"/>${heartBurstMarkup()}${friends.map((mission, index) => `<g data-parade-friend="${index}" data-character="${mission.character}" transform="translate(-120 ${positions[index][1]}) scale(1.15)">${actor(mission.character, { bandages: mission.id === "dino-bandage" })}</g>`).join("")}${Array.from({ length: 12 }, (_, i) => `<g data-parade-star="${i}" opacity="0" transform="translate(425 180) scale(.3)">${prop("star", COLORS[i % 4])}</g>`).join("")}${confettiMarkup()}</svg><div class="parade-buttons"><button class="secondary parade-skip">${t("skip")}</button><button class="primary" id="parade-finish" disabled>${t("backTown")}</button></div></div>`;
  const svg = dialog.querySelector("svg");
  const actors = Array.from(svg.querySelectorAll("[data-parade-friend]"));
  const stars = Array.from(svg.querySelectorAll("[data-parade-star]"));
  const vehicles = friends.map((mission) => isVehicle(mission.character));
  const hearts = bindHeartBurst(svg, { x: 425, y: 205, width: 375, height: 180 });
  const confetti = bindConfetti(svg);
  let spoken = false,
    finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onFinish();
    dialog.querySelector("#parade-finish").disabled = false;
    dialog.querySelector(".parade-skip").hidden = true;
  };
  const animation = timeline(
    8000,
    (u) => {
      const arrival = Math.min(1, u / 0.28),
        wave = Math.max(0, Math.min(1, (u - 0.28) / 0.34));
      const celebration = Math.max(0, (u - 0.28) / 0.72);
      actors.forEach((node, index) => {
        const [x, y] = positions[index];
        const motion = celebrationMotion(celebration, vehicles[index]);
        const entranceX = -120 + (x + 120) * (arrival * arrival * (3 - 2 * arrival));
        node.setAttribute(
          "transform",
          `translate(${entranceX + motion.x * 0.65} ${y + motion.y * 0.55}) rotate(${motion.angle}) scale(${scale})`,
        );
        poseActor(node, "thanks", wave);
      });
      hearts(u);
      confetti(u);
      stars.forEach((star, index) => {
        const burst = Math.max(0, Math.min(1, (u - 0.67) / 0.25)),
          angle = (index * Math.PI * 2) / 12;
        star.setAttribute(
          "transform",
          `translate(${425 + Math.cos(angle) * burst * 310} ${180 + Math.sin(angle) * burst * 135}) scale(${0.15 + burst * 0.22})`,
        );
        star.setAttribute(
          "opacity",
          String(u > 0.67 ? Math.sin(burst * Math.PI) * 0.9 : 0),
        );
      });
      if (u >= 0.29 && !spoken) {
        spoken = true;
        sound("success");
        narrate(t("thankYouGroup"));
      }
    },
    finish,
  );
  const close = () => {
    animation.cancel();
    window.speechSynthesis?.cancel();
    dialog.close();
    onClose();
  };
  dialog.querySelector(".parade-close").onclick = close;
  dialog.querySelector("#parade-finish").onclick = close;
  dialog.querySelector(".parade-skip").onclick = () => animation.finish();
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  if (!dialog.open) dialog.showModal();
  return {
    destroy: () => {
      animation.cancel();
      dialog.oncancel = null;
    },
  };
}
