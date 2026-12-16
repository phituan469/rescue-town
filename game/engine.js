import {
  art,
  animal,
  vehicle,
  prop,
  tree,
  sceneBackground,
  COLORS,
} from "./art.js";
import { save, completeRescue, state } from "../state.js";
import { missionById } from "../missions.js";
import { t, characterName, propName, localizeMission } from "../i18n.js";

const WIDTH = 900,
  HEIGHT = 550;
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export function createGame({ dialog, run, onExit, sound, narrate }) {
  const mission = localizeMission(missionById(run.mission));
  let selected = null,
    drag = null,
    cleanup = () => {},
    timer = null;
  const announce = (message) => {
    document.querySelector("#announcer").textContent = message;
  };
  const solved = (index) => run.solved.includes(index);
  const group = (content, x, y, scale = 1, attributes = "") =>
    `<g transform="translate(${x} ${y}) scale(${scale})" ${attributes}>${content}</g>`;
  const count = mission.count;
  const paint = () => {
    cleanup();
    clearTimeout(timer);
    drag = null;
    selected = null;
    const instruction = run.done
      ? mission.ending
      : run.stage === 0
        ? t("helloInstruction", { friend: characterName(mission.character) })
        : mission.instruction;
    dialog.innerHTML = `<div class="game-shell">
      <header class="game-header"><button class="icon-button game-close" aria-label="${t("returnTown")}">${closeIcon}</button><div><span class="eyebrow">${run.done ? t("happyLittleEnding") : run.freeplay ? t("playTogether") : t("yourMission")}</span><h2 id="mission-title">${escape(mission.title)}</h2></div><button class="icon-button game-sound" aria-label="${state.preferences.sound ? t("mute") : t("unmute")}" aria-pressed="${state.preferences.sound}">${state.preferences.sound ? "♪" : "♩"}</button></header>
      <button class="game-instruction" aria-label="${t("repeatInstruction")}">${escape(instruction)}<span aria-hidden="true">♪</span></button>
      <div class="game-canvas"><svg id="game-svg" viewBox="${matchMedia("(max-width:780px)").matches ? "100 25 700 525" : `0 0 ${WIDTH} ${HEIGHT}`}" role="group" aria-label="${escape(mission.title)}">${sceneBackground(mission.area, mission.variant)}${run.done ? endingScene() : run.stage === 0 ? introScene() : activityScene()}</svg>${run.stage === 1 && ["wash", "uncover"].includes(mission.activity) ? `<div class="gesture-hint">${t("touchRub")}</div>` : ""}</div>
      <footer class="game-footer">${run.done ? `<div class="rescue-stamp">${propStar} ${t("rescueComplete")}</div><button class="primary finish-game">${t("backRoutine")}</button>` : `<div class="mission-steps" aria-label="${run.stage === 0 ? t("meetFriend") : t("helpFriend")}"><span class="${run.stage === 0 ? "current" : "complete"}">${t("sayHello")}</span><i></i><span class="${run.stage === 1 ? "current" : ""}">${t("lendHand")}</span><i></i><span>${t("happyEnding")}</span></div>${run.stage === 1 ? `<div class="action-count" aria-live="polite">${run.solved.length} / ${count}</div>` : ""}`}</footer>
    </div>`;
    queueMicrotask(() => {
      if (!dialog.open) return;
      const target = run.done
        ? ".finish-game"
        : run.stage === 0
          ? "[data-hello]"
          : '[data-piece]:not(.placed),[data-find]:not([tabindex="-1"]),[data-dirt]:not(.cleared),[data-guide]';
      dialog.querySelector(target)?.focus({ preventScroll: true });
    });
    dialog.querySelector(".game-close").onclick = exit;
    dialog.querySelector(".game-instruction").onclick = () =>
      narrate(instruction);
    narrate(instruction);
    dialog.querySelector(".game-sound").onclick = () => {
      state.preferences.sound = !state.preferences.sound;
      if (!state.preferences.sound) window.speechSynthesis?.cancel();
      save();
      paint();
    };
    dialog.querySelector(".finish-game")?.addEventListener("click", exit);
    if (run.done) {
      const friend = dialog.querySelector("[data-friend]");
      friend.onclick = () => {
        sound("happy");
        friend.classList.remove("friend-hop");
        void friend.getBoundingClientRect();
        friend.classList.add("friend-hop");
      };
      friend.onkeydown = (event) => {
        if (["Enter", " "].includes(event.key)) {
          event.preventDefault();
          friend.onclick();
        }
      };
      return;
    }
    if (run.stage === 0) {
      const hello = () => {
        if (run.stage !== 0) return;
        sound("hello");
        run.stage = 1;
        run.solved = [];
        save();
        paint();
      };
      const friend = dialog.querySelector("[data-hello]");
      friend.onclick = hello;
      friend.onkeydown = (event) => {
        if (["Enter", " "].includes(event.key)) {
          event.preventDefault();
          hello();
        }
      };
      return;
    }
    bindActivity();
  };
  function exit() {
    cleanup();
    clearTimeout(timer);
    save();
    onExit(run);
  }
  function mark(index) {
    if (run.done || solved(index)) return;
    run.solved.push(index);
    const finished = run.solved.length === count;
    if (finished) completeRescue(run);
    else save();
    sound("pop");
    dialog.querySelector(".action-count").textContent =
      `${run.solved.length} / ${count}`;
    announce(t("actionProgress", { done: run.solved.length, total: count }));
    if (finished) {
      sound("success");
      announce(mission.ending);
      timer = setTimeout(paint, 700);
    }
  }
  function introScene() {
    return `${group('<ellipse cy="78" rx="115" ry="18" fill="#65896d" opacity=".14"/>', 450, 322)}${group('<rect x="-65" y="-80" width="130" height="145" fill="transparent"/>' + art(mission.character), 450, 295, 2.7, `class="hello-friend" role="button" tabindex="0" aria-label="${t("sayHello")}" data-hello`)}<g class="hello-bubble"><rect x="534" y="139" width="190" height="68" rx="28" fill="#fffaf0"/><path d="M546 197 527 222 579 204" fill="#fffaf0"/><text x="629" y="183" text-anchor="middle" fill="#3c6254" font-family="inherit" font-size="29" font-weight="750">${t("helloHelper")}</text></g><circle class="tap-ripple" cx="450" cy="316" r="121" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`;
  }
  function endingScene() {
    return `${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => group(prop("star", COLORS[i % 4]), 170 + i * 80, 90 + (i % 2) * 48, 0.25, 'class="ending-star" style="--delay:' + i * 0.12 + 's"')).join("")}${group(art(mission.character), 450, 302, 2.7, `class="happy-friend" role="button" tabindex="0" aria-label="${t("playFriend")}" data-friend`)}${group(animal("bunny"), 235, 375, 1)}${group(animal("dog"), 668, 374, 1)}`;
  }
  function targetPositions() {
    if (mission.activity === "build") {
      if (mission.prop === "ladder")
        return [
          [450, 365],
          [450, 303],
          [450, 241],
          [450, 179],
        ];
      if (mission.prop === "wheel")
        return [
          [310, 310],
          [410, 310],
          [510, 310],
          [610, 310],
        ];
      if (mission.prop === "blade")
        return [
          [450, 165],
          [540, 245],
          [450, 325],
          [360, 245],
        ];
      if (mission.prop === "bandage")
        return [
          [345, 280],
          [415, 320],
          [485, 280],
          [555, 320],
        ];
      return [
        [315, 300],
        [405, 300],
        [495, 300],
        [585, 300],
      ];
    }
    if (mission.activity === "feed")
      return [
        [450, 255],
        [450, 255],
        [450, 255],
      ];
    if (mission.activity === "collect")
      return [
        [450, 300],
        [450, 300],
        [450, 300],
        [450, 300],
      ];
    if (mission.activity === "decorate")
      return [
        [300, 230],
        [400, 185],
        [500, 185],
        [600, 230],
      ];
    return [
      [250, 250],
      [385, 250],
      [520, 250],
      [655, 250],
    ];
  }
  const sources = () =>
    Array.from({ length: count }, (_, i) => [
      195 + i * (510 / Math.max(1, count - 1)),
      457 + (i % 2) * 8,
    ]);
  function pieceArt(index) {
    if (mission.prop === "ladder")
      return `<path d="M-39 0H39" stroke="${COLORS[index]}" stroke-width="13" stroke-linecap="round"/>`;
    return art(mission.prop, COLORS[index]);
  }
  function goalArt() {
    if (mission.activity === "feed")
      return group(art(mission.character), 450, 260, 2.25);
    if (mission.activity === "collect")
      return `${group(prop("picnic", "#d5b579"), 450, 310, 1.9)}${group(art(mission.character), 690, 285, 1.15)}`;
    if (mission.activity === "sort")
      return targetPositions()
        .map(([x, y], i) => `${group(houseTarget(COLORS[i]), x, y, 0.9)}`)
        .join("");
    if (mission.activity === "connect")
      return `<rect x="170" y="170" width="560" height="155" rx="30" fill="#e1ddc6" stroke="#b8bea7" stroke-width="4"/>${targetPositions()
        .map(([x, y], i) =>
          group(
            `<circle r="29" fill="${COLORS[i]}"/><circle r="15" fill="#5c7768"/>`,
            x,
            y,
          ),
        )
        .join("")}`;
    if (mission.prop === "wheel") return group(vehicle("bus"), 450, 246, 3.4);
    if (mission.prop === "bandage") return group(animal("dino"), 450, 260, 2.6);
    if (mission.prop === "blade")
      return `<path d="M390 365 413 170H487L510 365Z" fill="#edddbd" stroke="#bfae8e" stroke-width="4"/><circle cx="450" cy="245" r="24" fill="#b5966d"/>`;
    if (mission.activity === "decorate")
      return mission.id === "birthday-cake"
        ? `<rect x="290" y="232" width="320" height="107" rx="18" fill="#edc7b1"/><path d="M290 246Q312 278 335 250Q360 281 386 250Q416 282 443 250Q473 280 501 250Q526 279 552 250Q583 279 610 245V232H290Z" fill="#fff0d2"/><ellipse cx="450" cy="346" rx="185" ry="12" fill="#83a087"/>`
        : mission.character === "bear"
          ? group(animal("bear"), 450, 310, 2.2)
          : `<path d="M225 331H675V357H225Z" fill="#b69370"/>${group(art(mission.character), 450, 300, 1.9)}`;
    if (mission.prop === "ladder")
      return `${tree(555, 350, 1.8)}${group(art(mission.character), 545, 180, 1.3)}<path d="M419 148V398M481 148V398" stroke="#b19b76" stroke-width="12" stroke-linecap="round"/>`;
    return `<path d="M240 339Q450 382 660 339V373Q450 423 240 373Z" fill="#9ecdd0"/><path d="M265 314H635M265 265V350M635 265V350" fill="none" stroke="#bca57c" stroke-width="9" stroke-linecap="round"/>${group(art(mission.character), 710, 309, 1.1)}`;
  }
  function activityScene() {
    if (["wash", "uncover"].includes(mission.activity)) {
      const spots = [
        [362, 225],
        [445, 202],
        [530, 231],
        [334, 307],
        [427, 285],
        [542, 305],
        [460, 352],
      ];
      const covering = mission.activity === "uncover";
      return `${group(art(mission.character), 450, 275, 3)}${spots.map(([x, y], i) => group(covering ? prop(mission.prop, mission.prop === "snow" ? "#f5faff" : ["#abbd80", "#d7b16d", "#cda077"][i % 3]) : `<path d="M-30-12Q-38-35-12-29Q15-48 28-21Q50-6 24 13Q7 38-14 20Q-42 24-30-12Z" fill="${mission.id === "picnic-grill" ? "#9fa7a0" : "#a18565"}"/>`, x, y, 0.9, `class="dirt ${solved(i) ? "cleared" : ""}" data-dirt="${i}"`)).join("")}<g id="scrubber" opacity="0" pointer-events="none">${prop(mission.activity === "wash" ? "sponge" : "brush")}</g>`;
    }
    if (mission.activity === "find") {
      return [
        [232, 280],
        [450, 330],
        [675, 270],
      ]
        .map(([x, y], i) =>
          group(
            `${group(art(mission.prop === "picnic" ? ["apple", "letter", "picnic"][i] : mission.character), 0, -18, 1.1)}<g class="hiding-bush ${solved(i) ? "found" : ""}"><path d="M-78 18Q-102-22-67-39Q-50-79-12-56Q25-87 49-47Q101-39 80 18Z" fill="${["#8db389", "#abc187", "#8aaf9c"][i]}"/><path d="M-50-20q17-15 29 0m28 3q17-16 31 0" stroke="#c7d9aa" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#f6eac6"><circle cx="-35" cy="-13" r="5"/><circle cx="32" cy="4" r="5"/></g></g>`,
            x,
            y,
            1,
            `class="find-spot" data-find="${i}" role="button" tabindex="0" aria-label="${t("bush", { number: i + 1 })}"`,
          ),
        )
        .join("");
    }
    if (mission.activity === "guide") return guideScene();
    const targets = targetPositions();
    return `${goalArt()}${targets.map(([x, y], i) => (mission.activity === "collect" || mission.activity === "feed" ? (i === 0 ? group('<circle r="76" fill="#fffaf0" fill-opacity=".15" stroke="#fffaf0" stroke-width="4" stroke-dasharray="8 9"/>', x, y, 1, `class="drop-target" data-target="${i}" role="button" tabindex="0" aria-label="${t("deliverHere")}"`) : "") : group(`<circle r="43" fill="${["sort", "connect"].includes(mission.activity) ? COLORS[i] : "#fff9ed"}" fill-opacity=".45" stroke="${["sort", "connect"].includes(mission.activity) ? COLORS[i] : "#99b496"}" stroke-width="3" stroke-dasharray="7 7"/>${solved(i) ? pieceArt(i) : ""}`, x, y, 0.8, `class="drop-target ${solved(i) ? "filled" : ""}" data-target="${i}" role="button" tabindex="0" aria-label="${t("placePiece", { number: i + 1 })}"`))).join("")}<rect x="117" y="408" width="666" height="111" rx="32" fill="#fffaf0" fill-opacity=".8"/>${sources()
      .map(([x, y], i) =>
        group(
          `<rect x="-58" y="-66" width="116" height="120" rx="20" fill="transparent"/><ellipse cy="30" rx="44" ry="9" fill="#70896d" opacity=".12"/>${pieceArt(i)}`,
          x,
          y,
          0.85,
          `class="game-piece ${solved(i) ? "placed" : ""}" data-piece="${i}" role="button" tabindex="${solved(i) ? "-1" : "0"}" aria-label="${escape(t("selectPiece", { piece: propName(mission.prop), number: i + 1 }))}"`,
        ),
      )
      .join("")}`;
  }
  function guidePoints() {
    return [
      [170, 365],
      [260, 285],
      [375, 337],
      [478, 246],
      [590, 309],
      [730, 230],
    ];
  }
  function guideScene() {
    const points = guidePoints(),
      current = Math.min(run.solved.length, guidePoints().length - 1),
      start = points[current];
    return `<path d="M${points.map((p) => p.join(" ")).join(" L")}" fill="none" stroke="${mission.area === "harbor" ? "#87bec4" : "#a5bba3"}" stroke-width="91" stroke-linecap="round" stroke-linejoin="round"/><path d="M${points.map((p) => p.join(" ")).join(" L")}" fill="none" stroke="#f8f2d7" stroke-width="4" stroke-dasharray="12 15" stroke-linecap="round"/>${points
      .slice(1)
      .map(([x, y], i) =>
        group(
          `<circle r="110" fill="transparent"/><circle r="29" fill="${i < run.solved.length ? "#71a58a" : "#f7e9b9"}" stroke="#fff8e6" stroke-width="4"/>${prop("star", i < run.solved.length ? "#e5ca76" : "#d4b778")}`,
          x,
          y,
          0.45,
          `class="guide-checkpoint ${i === run.solved.length ? "next" : ""}" data-checkpoint="${i}" role="button" tabindex="0" aria-label="${i === run.solved.length ? t("nextStop") : t("stop", { number: i + 1 })}"`,
        ),
      )
      .join(
        "",
      )}${group('<rect x="-65" y="-65" width="130" height="130" fill="transparent"/>' + art(mission.prop), start[0], start[1] - 15, 1.1, `class="guide-vehicle" data-guide role="button" tabindex="0" aria-label="${t("guideFriend")}"`)}${group(prop("heart"), 765, 145, 0.6)}`;
  }
  function bindActivity() {
    const svg = dialog.querySelector("#game-svg");
    const position = (event) => {
      const matrix = svg.getScreenCTM();
      if (!matrix) return { x: 0, y: 0 };
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(
        matrix.inverse(),
      );
    };
    const useKey = (element, callback) =>
      element.addEventListener("keydown", (event) => {
        if (["Enter", " "].includes(event.key)) {
          event.preventDefault();
          callback();
        }
      });
    if (mission.activity === "find") {
      svg.querySelectorAll("[data-find]").forEach((element) => {
        const reveal = () => {
          const index = +element.dataset.find;
          if (solved(index)) return;
          element.querySelector(".hiding-bush").classList.add("found");
          element.setAttribute("tabindex", "-1");
          mark(index);
        };
        element.onclick = reveal;
        useKey(element, reveal);
      });
      return;
    }
    if (["wash", "uncover"].includes(mission.activity)) {
      let rubbing = null,
        previous = null;
      const erase = (event) => {
        if (event.pointerId !== rubbing || run.done) return;
        const p = position(event),
          tool = svg.querySelector("#scrubber");
        tool.setAttribute("opacity", "1");
        tool.setAttribute("transform", `translate(${p.x} ${p.y}) scale(.65)`);
        svg.querySelectorAll("[data-dirt]").forEach((element) => {
          const index = +element.dataset.dirt;
          if (solved(index)) return;
          const spot = element.transform.baseVal.getItem(0).matrix;
          if (
            distanceToSegment({ x: spot.e, y: spot.f }, previous || p, p) < 57
          ) {
            element.classList.add("cleared");
            element.setAttribute("tabindex", "-1");
            mark(index);
          }
        });
        previous = p;
      };
      svg.onpointerdown = (event) => {
        if (rubbing !== null) return;
        rubbing = event.pointerId;
        previous = null;
        svg.setPointerCapture(event.pointerId);
        erase(event);
      };
      svg.onpointermove = erase;
      const end = (event) => {
        if (event.pointerId !== rubbing) return;
        rubbing = null;
        previous = null;
        svg.querySelector("#scrubber")?.setAttribute("opacity", "0");
      };
      svg.onpointerup = end;
      svg.onpointercancel = end;
      svg.querySelectorAll("[data-dirt]").forEach((element) => {
        element.setAttribute("role", "button");
        element.setAttribute(
          "tabindex",
          solved(+element.dataset.dirt) ? "-1" : "0",
        );
        element.setAttribute(
          "aria-label",
          t("clearPatch", { number: +element.dataset.dirt + 1 }),
        );
        useKey(element, () => {
          element.classList.add("cleared");
          element.setAttribute("tabindex", "-1");
          mark(+element.dataset.dirt);
        });
      });
      return;
    }
    if (mission.activity === "guide") {
      const checkpoints = svg.querySelectorAll("[data-checkpoint]"),
        mover = svg.querySelector("[data-guide]"),
        points = guidePoints();
      const visit = (index) => {
        if (index !== run.solved.length || run.done) return;
        const destination = points[index + 1];
        mover.setAttribute(
          "transform",
          `translate(${destination[0]} ${destination[1] - 15}) scale(1.1)`,
        );
        checkpoints[index].classList.remove("next");
        checkpoints[index].classList.add("visited");
        checkpoints[index + 1]?.classList.add("next");
        mark(index);
      };
      checkpoints.forEach((element, index) => {
        element.onclick = () => visit(index);
        useKey(element, () => visit(index));
      });
      mover.onpointerdown = (event) => {
        if (drag || run.done) return;
        drag = { pointer: event.pointerId };
        svg.setPointerCapture(event.pointerId);
      };
      svg.onpointermove = (event) => {
        if (!drag || event.pointerId !== drag.pointer || run.done) return;
        const p = position(event),
          next = points[run.solved.length + 1];
        if (!next) return;
        const last = points[run.solved.length];
        if (
          distanceToSegment(
            p,
            { x: last[0], y: last[1] },
            { x: next[0], y: next[1] },
          ) < 65
        )
          mover.setAttribute(
            "transform",
            `translate(${p.x} ${p.y - 15}) scale(1.1)`,
          );
        if (Math.hypot(p.x - next[0], p.y - next[1]) < 61)
          visit(run.solved.length);
      };
      svg.onpointerup = svg.onpointercancel = (event) => {
        if (!drag || event.pointerId !== drag.pointer) return;
        drag = null;
        const p = points[Math.min(run.solved.length, 5)];
        mover.setAttribute(
          "transform",
          `translate(${p[0]} ${p[1] - 15}) scale(1.1)`,
        );
      };
      useKey(mover, () => visit(run.solved.length));
      return;
    }
    const targets = targetPositions(),
      origin = sources(),
      pieces = [...svg.querySelectorAll("[data-piece]")];
    function select(index) {
      if (solved(index)) return;
      selected = index;
      pieces.forEach((piece, i) =>
        piece.classList.toggle("selected", i === index),
      );
      sound("select");
    }
    function place(index, targetIndex) {
      if (index === null || solved(index)) return;
      const shared = ["feed", "collect"].includes(mission.activity);
      if (!shared && index !== targetIndex) {
        sound("select");
        return;
      }
      const piece = pieces[index],
        target = shared ? targets[0] : targets[index];
      piece.setAttribute(
        "transform",
        `translate(${target[0]} ${target[1]}) scale(.85)`,
      );
      piece.classList.add("placed");
      piece.setAttribute("tabindex", "-1");
      if (!shared) {
        const targetEl = svg.querySelector(`[data-target="${targetIndex}"]`);
        targetEl.classList.add("filled");
        targetEl.setAttribute("tabindex", "-1");
        targetEl.innerHTML = pieceArt(index);
      } else {
        const sparkle = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "g",
        );
        sparkle.setAttribute(
          "transform",
          `translate(${target[0]} ${target[1]})`,
        );
        sparkle.innerHTML = prop("heart");
        sparkle.classList.add("delivery-heart");
        svg.appendChild(sparkle);
        timer = setTimeout(() => sparkle.remove(), 500);
      }
      selected = null;
      mark(index);
    }
    pieces.forEach((piece, index) => {
      piece.onclick = () => select(index);
      useKey(piece, () => select(index));
      piece.onpointerdown = (event) => {
        if (solved(index) || drag || run.done) return;
        select(index);
        drag = {
          index,
          pointer: event.pointerId,
          start: position(event),
          moved: false,
        };
        svg.setPointerCapture(event.pointerId);
        piece.classList.add("dragging");
        svg.appendChild(piece);
      };
    });
    svg.querySelectorAll("[data-target]").forEach((element) => {
      const drop = () => place(selected, +element.dataset.target);
      element.onclick = drop;
      useKey(element, drop);
    });
    svg.onpointermove = (event) => {
      if (!drag || event.pointerId !== drag.pointer || run.done) return;
      const p = position(event);
      drag.moved ||= Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 8;
      if (drag.moved)
        pieces[drag.index].setAttribute(
          "transform",
          `translate(${p.x} ${p.y}) scale(.98)`,
        );
    };
    const endDrag = (event, cancelled = false) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const { index, moved } = drag;
      drag = null;
      pieces[index].classList.remove("dragging");
      const p = position(event),
        shared = ["feed", "collect"].includes(mission.activity);
      let targetIndex = 0,
        nearest = Infinity;
      if (!shared)
        targets.forEach(([x, y], candidate) => {
          const distance = Math.hypot(p.x - x, p.y - y);
          if (distance < nearest) {
            nearest = distance;
            targetIndex = candidate;
          }
        });
      if (
        !cancelled &&
        moved &&
        targetIndex >= 0 &&
        Math.hypot(
          p.x - targets[targetIndex][0],
          p.y - targets[targetIndex][1],
        ) < 90
      )
        place(index, targetIndex);
      if (!solved(index))
        pieces[index].setAttribute(
          "transform",
          `translate(${origin[index][0]} ${origin[index][1]}) scale(.85)`,
        );
    };
    svg.onpointerup = (event) => endDrag(event);
    svg.onpointercancel = (event) => endDrag(event, true);
    cleanup = () => {
      drag = null;
    };
  }
  dialog.oncancel = (event) => {
    event.preventDefault();
    exit();
  };
  paint();
  if (!dialog.open) dialog.showModal();
  return {
    destroy: () => {
      cleanup();
      clearTimeout(timer);
      dialog.oncancel = null;
    },
  };
}
function distanceToSegment(point, start, end) {
  const dx = end.x - start.x,
    dy = end.y - start.y,
    length = dx * dx + dy * dy;
  const t = length
    ? Math.max(
        0,
        Math.min(
          1,
          ((point.x - start.x) * dx + (point.y - start.y) * dy) / length,
        ),
      )
    : 0;
  return Math.hypot(point.x - start.x - t * dx, point.y - start.y - t * dy);
}
function houseTarget(color) {
  return `<path d="M-52-7 0-50 52-7V51H-52Z" fill="${color}"/><rect x="-16" y="3" width="32" height="48" rx="6" fill="#f7eed9"/><circle cy="-18" r="10" fill="#f7eed9"/>`;
}
const closeIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
const propStar =
  '<svg viewBox="-50 -50 100 100" aria-hidden="true">' +
  prop("star") +
  "</svg>";
