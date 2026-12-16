import { prop } from "./art.js";

const HEARTS_PER_WAVE = 10;
const HEART_WAVES = 4;

export function celebrationMotion(progress, vehicle) {
  if (vehicle) {
    const envelope = Math.min(1, progress * 8, (1 - progress) * 8);
    const wiggle = Math.sin(progress * Math.PI * 10) * envelope;
    return { x: wiggle * 24, y: 0, angle: wiggle * 12 };
  }

  const jump = (start, end) => {
    const phase = (progress - start) / (end - start);
    return phase > 0 && phase < 1 ? Math.sin(phase * Math.PI) : 0;
  };
  return { x: 0, y: -76 * jump(0.1, 0.36) - 70 * jump(0.51, 0.79), angle: 0 };
}

export function heartBurstMarkup() {
  return `<g aria-hidden="true" pointer-events="none">${Array.from(
    { length: HEART_WAVES * HEARTS_PER_WAVE },
    () => `<g data-celebration-heart opacity="0">${prop("heart")}</g>`,
  ).join("")}</g>`;
}

export function bindHeartBurst(svg, { x, y, width, height }) {
  const hearts = Array.from(svg.querySelectorAll("[data-celebration-heart]"), (node, index) => {
    const wave = Math.floor(index / HEARTS_PER_WAVE);
    const spoke = index % HEARTS_PER_WAVE;
    const angle = (spoke + wave * 0.42) * 2 * Math.PI / HEARTS_PER_WAVE;
    return {
      node,
      start: wave * 0.2 + (spoke % 3) * 0.018,
      dx: Math.cos(angle) * width * (0.8 + (spoke % 4) * 0.065),
      dy: Math.sin(angle) * height * (0.8 + (spoke % 4) * 0.065),
      scale: 0.36 + (spoke % 3) * 0.09,
      angle: (spoke % 5 - 2) * 9,
    };
  });

  return (progress) => {
    for (const heart of hearts) {
      const travel = (progress - heart.start) / 0.36;
      if (travel <= 0 || travel >= 1) {
        heart.node.setAttribute("opacity", "0");
        continue;
      }
      const radius = 1 - (1 - travel) ** 2;
      const opacity = Math.min(travel * 8, 1, (1 - travel) * 3);
      heart.node.setAttribute(
        "transform",
        `translate(${x + heart.dx * radius} ${y + heart.dy * radius}) rotate(${heart.angle}) scale(${heart.scale * (0.6 + radius * 0.4)})`,
      );
      heart.node.setAttribute("opacity", String(opacity));
    }
  };
}
