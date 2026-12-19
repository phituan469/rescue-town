import { art, prop, vehicle, COLORS } from "./art.js";

// Delivery controls share a drop zone; the delivered objects have their own
// persistent positions so collecting never silently deletes the child's work.
export function collectionLayout(mission) {
  if (mission.id === "crane-blocks" || mission.scene === "building")
    return {
      drop: [462, 270],
      slots: [
        [400, 308],
        [462, 308],
        [524, 308],
        [462, 255],
      ],
      scale: 0.82,
    };
  if (mission.id === "fox-burrow")
    return {
      drop: [690, 315],
      slots: [
        [650, 347],
        [690, 347],
        [730, 347],
        [690, 315],
      ],
      scale: 0.52,
    };
  if (mission.id === "railway-clear")
    return {
      drop: [660, 290],
      slots: [
        [630, 316],
        [670, 316],
        [650, 284],
        [690, 284],
      ],
      scale: 0.5,
    };
  if (mission.id === "lost-balloons")
    return {
      drop: [450, 270],
      slots: [
        [390, 257],
        [430, 228],
        [470, 257],
        [510, 228],
      ],
      scale: 0.65,
    };
  if (mission.id === "cement-mixer")
    return {
      drop: [450, 235],
      slots: [
        [420, 255],
        [480, 255],
      ],
      scale: 0.55,
    };
  return {
    drop: [450, 290],
    slots: [
      [408, 297],
      [450, 297],
      [492, 297],
      [450, 267],
    ],
    scale: mission.prop === "branch" ? 0.55 : 0.52,
  };
}

export function collectedItems(mission, indices) {
  const { slots, scale } = collectionLayout(mission);
  return indices
    .map((index) => {
      const [x, y] = slots[index];
      const color =
        COLORS[(index + (mission.variantSeed || 0)) % COLORS.length];
      return `<g data-collected="${index}" transform="translate(${x} ${y}) scale(${scale})">${art(mission.props?.[index] || mission.prop, color)}</g>`;
    })
    .join("");
}

export function buildingPlatform() {
  return '<rect data-building-platform x="350" y="335" width="230" height="25" rx="7" fill="#bbac8b"/><path d="M363 361v10m204-10v10" stroke="#9f906e" stroke-width="8" stroke-linecap="round"/>';
}

export function collectionGoal(mission) {
  if (mission.id === "station-branches")
    return `<path d="M350 320H545V270M350 270V320" fill="#c9b18a" stroke="#9d8867" stroke-width="9" stroke-linejoin="round"/><path d="M545 315H585" stroke="#9d8867" stroke-width="8"/><g fill="#536e63"><circle cx="385" cy="335" r="15"/><circle cx="515" cy="335" r="15"/></g><g transform="translate(665 290) scale(1.3)">${vehicle("firetruck")}</g>`;
  if (mission.id === "railway-clear")
    return (
      '<path d="M170 280H530M170 310H530" stroke="#82988b" stroke-width="8"/><path d="M190 266v59m48-59v59m48-59v59m48-59v59m48-59v59m48-59v59m48-59v59m48-59v59" stroke="#b6a581" stroke-width="8"/>' +
      `<g transform="translate(280 236) scale(1.8)">${vehicle("train")}</g>` +
      '<path d="M600 330H720V250H600Z" fill="#d0c5a3" stroke="#a99e7e" stroke-width="5"/>'
    );
  if (mission.id === "harbor-clean")
    return (
      '<rect x="380" y="240" width="140" height="100" rx="12" fill="#b6c9b7" stroke="#8ca991" stroke-width="5"/><path d="m428 261 18-12 19 12m-2 29 16-6-2-18m-42 24-13-13-5 17" fill="none" stroke="#6f9980" stroke-width="5" stroke-linecap="round"/>' +
      `<g transform="translate(680 285) scale(1.2)">${vehicle("boat")}</g>`
    );
  if (mission.id === "lost-balloons")
    return `<g transform="translate(450 350) scale(1.25)">${prop("picnic")}</g><g transform="translate(660 305) scale(1.5)">${art("cat")}</g><path d="M390 292 450 350 510 262M430 263 450 350 470 292" fill="none" stroke="#9ca792" stroke-width="2"/>`;
  return `<g transform="translate(450 310) scale(1.9)">${prop("picnic", "#d5b579")}</g><g transform="translate(690 285) scale(1.15)">${art(mission.character)}</g>`;
}
