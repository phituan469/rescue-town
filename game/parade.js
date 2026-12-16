import { actor, poseActor } from "./actors.js";
import { prop, COLORS } from "./art.js";
import { timeline } from "./timeline.js";
import { t } from "../i18n.js";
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
  dialog.innerHTML = `<div class="parade-content"><div class="parade-top"><span class="eyebrow">${t("paradeEyebrow")}</span><button class="icon-button parade-close" aria-label="${t("returnTown")}">×</button></div><h2 id="parade-title">${t("thankYouGroup")}</h2><p>${t("paradeMessage")}</p><svg viewBox="0 0 850 420" aria-label="${t("paradeDescription")}"><path d="M0 360H850" stroke="#d4dfc1" stroke-width="100"/><ellipse cx="425" cy="340" rx="350" ry="30" fill="#c3d7b7"/>${friends.map((mission, index) => `<g data-parade-friend="${index}" data-character="${mission.character}" transform="translate(-120 ${positions[index][1]}) scale(1.15)">${actor(mission.character, { bandages: mission.id === "dino-bandage" })}</g>`).join("")}${Array.from({ length: 12 }, (_, i) => `<g data-parade-star="${i}" opacity="0" transform="translate(425 180) scale(.3)">${prop("star", COLORS[i % 4])}</g>`).join("")}</svg><div class="parade-buttons"><button class="secondary parade-skip">${t("skip")}</button><button class="primary" id="parade-finish" disabled>${t("backTown")}</button></div></div>`;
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
    6000,
    (u) => {
      const arrival = Math.min(1, u / 0.28),
        wave = Math.max(0, Math.min(1, (u - 0.28) / 0.34));
      const bounce =
        u > 0.65 && u < 0.82
          ? -Math.sin(((u - 0.65) / 0.17) * Math.PI) * 22
          : 0;
      friends.forEach((_, index) => {
        const node = dialog.querySelector(`[data-parade-friend="${index}"]`),
          [x, y] = positions[index];
        node.setAttribute(
          "transform",
          `translate(${-120 + (x + 120) * (arrival * arrival * (3 - 2 * arrival))} ${y + bounce}) scale(${scale})`,
        );
        poseActor(node, "thanks", wave);
      });
      dialog.querySelectorAll("[data-parade-star]").forEach((star, index) => {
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
