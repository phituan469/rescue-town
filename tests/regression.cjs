const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const results = [];
const missionChecks = [];
const sockets = new Set();
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname.replace(
    /^\/rescue-town/,
    "",
  );
  const file = path.resolve(
    root,
    "." + (pathname === "/" ? "/index.html" : pathname),
  );
  if (!file.startsWith(root + path.sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    const body = fs.readFileSync(file);
    response.writeHead(200, {
      "Content-Type":
        {
          ".html": "text/html",
          ".js": "application/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
          ".ttf": "font/ttf",
        }[path.extname(file)] || "text/plain",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
server.on("connection", (socket) => {
  sockets.add(socket);
  socket.on("close", () => sockets.delete(socket));
});
let browser, base;
const saved = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("rescue-town-v1")));
async function check(name, callback) {
  if (
    process.env.REGRESSION_FILTER &&
    !new RegExp(process.env.REGRESSION_FILTER).test(name)
  )
    return;
  try {
    await callback();
    results.push({ name, pass: true });
    console.log("PASS " + name);
  } catch (error) {
    results.push({ name, pass: false, error: error.stack });
    console.error("FAIL " + name + "\n" + error.stack);
  }
}
async function checkMission(page, mission, language, callback) {
  try {
    await callback();
    missionChecks.push({ mission, language, pass: true });
  } catch (error) {
    missionChecks.push({ mission, language, pass: false, error: error.stack });
    console.error(
      "FAIL mission " + language + " " + mission + " " + error.message,
    );
    await page.screenshot({
      path: path.join(root, `test-results/failed-${language}-${mission}.png`),
      fullPage: true,
    });
    await page.reload();
  }
}
async function point(page, selector) {
  return page.locator(selector).evaluate((element) => {
    const p = new DOMPoint(0, 0).matrixTransform(element.getScreenCTM());
    return { x: p.x, y: p.y };
  });
}
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}
async function inspectScene(page, label) {
  if (
    !process.env.MISSION_AUDIT ||
    (await page.locator("html").getAttribute("lang")) !== "en"
  )
    return;
  const svg = page.locator("#game-svg");
  const info = await svg.evaluate((node) => ({
    mission: node.dataset.mission,
    step: node.dataset.step,
    phase: node.closest(".game-shell").dataset.phase,
  }));
  const folder = path.join(root, "test-results/mission-audit");
  fs.mkdirSync(folder, { recursive: true });
  await svg.screenshot({
    path: path.join(
      folder,
      `${info.mission}-${info.step}-${label}-${info.phase}.png`,
    ),
  });
}
async function finishActivity(page) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const phase = await page.locator(".game-shell").getAttribute("data-phase");
    if (phase !== "activity") break;
    const step = await page.locator("#game-svg").getAttribute("data-step");
    const config = await page.locator("#game-svg").evaluate(async (element) => {
      const mission = (await import("./missions.js")).missionById(
          element.dataset.mission,
        ),
        step = mission.steps[+element.dataset.step];
      const expected =
        document.documentElement.lang === "sv"
          ? step.sv ||
            (await import("./mission-translations.js")).SWEDISH_MISSIONS[
              mission.id
            ][1]
          : step.instruction;
      return { ...step, expected };
    });
    assert.ok(
      (await page.locator(".game-instruction").textContent()).includes(
        config.expected,
      ),
    );
    const activity = config.activity;
    await inspectScene(page, "start");
    if (["wash", "uncover"].includes(activity)) {
      const indexes = await page
        .locator("[data-dirt]:not(.cleared)")
        .evaluateAll((elements) =>
          elements.map((element) => element.dataset.dirt),
        );
      for (const index of indexes.reverse()) {
        const p = await page.locator(`[data-dirt="${index}"]:not(.cleared)`)
          .evaluateAll(([node]) => {
            if (!node) return null;
            const { x, y } = new DOMPoint().matrixTransform(node.getScreenCTM());
            return { x, y };
          });
        if (!p) continue;
        await page.mouse.move(p.x, p.y);
        await page.mouse.down();
        await page.mouse.move(p.x + 5, p.y + 5);
        await page.mouse.up();
      }
    } else if (activity === "find") {
      const nodes = page.locator('[data-find]:not([tabindex="-1"])');
      const count = await nodes.count();
      for (let i = 0; i < count; i++) await nodes.last().press("Enter");
    } else if (activity === "guide") {
      const stops = page.locator(".guide-checkpoint:not(.visited)");
      const count = await stops.count();
      for (let i = 0; i < count; i++) await stops.last().press("Enter");
    } else if (["rotate", "bells", "trace"].includes(activity)) {
      const attribute = activity === "bells" ? "bell" : activity;
      const actions = page.locator(`[data-${attribute}]:not(.activity-done)`);
      const count = await actions.count();
      for (let i = 0; i < count; i++) await actions.last().press("Enter");
    } else if (activity === "fill") {
      for (let i = 0; i < config.count; i++) {
        const node = page.locator(`[data-fill="${i}"]`);
        for (
          let press = 0;
          press < 5 &&
          !(await node.getAttribute("class")).includes("activity-done");
          press++
        )
          await node.press("Enter");
      }
    } else if (activity === "turn") {
      const done = Number(
        (await page.locator(".action-count").textContent()).split("/")[0],
      );
      for (let i = done; i < config.count; i++)
        await page.locator("[data-turn]").press("Enter");
    } else if (activity === "bubbles") {
      for (let i = 0; i < config.count; i++)
        await page.locator(`[data-bubble="${i}"]`).press("Enter");
    } else if (activity === "choose") {
      await page.locator('[data-choice="2"]').press("Enter");
    } else if (activity === "tap") {
      const count = await page.locator("[data-tap]").count();
      for (let i = 0; i < config.count; i++)
        await page
          .locator(`[data-tap="${count === 1 ? 0 : i}"]`)
          .press("Enter");
    } else {
      const count = await page.locator("[data-piece]").count();
      const shared = await page.locator("[data-collected-items]").count();
      for (let i = count - 1; i >= 0; i--) {
        const node = page.locator(`[data-piece="${i}"]`);
        if ((await node.getAttribute("class")).includes("placed")) continue;
        const emptySlots = await page.locator("[data-target]:not(.filled)")
          .evaluateAll((nodes) => nodes.map((node) => +node.dataset.target));
        const slot = emptySlots.find((index) => index !== i) ?? emptySlots[0];
        const from = await point(page, `[data-piece="${i}"]`),
          to = await point(page, `[data-target="${slot}"]`);
        await drag(page, from, to);
        const visibleResult = await page.evaluate(
          ({ activity, index, slot, step, shared }) => {
            if (
              document.querySelector(".game-shell")?.dataset.phase !==
                "activity" ||
              document.querySelector("#game-svg")?.dataset.step !== step
            )
              return true;
            if (activity === "collect") {
              const nodes = [...document.querySelectorAll("[data-collected]")];
              return (
                nodes.length ===
                  document.querySelectorAll("[data-piece].placed").length &&
                nodes.some((n) => +n.dataset.collected === index) &&
                nodes.every((n) => {
                  const box = n.getBBox();
                  return (
                    box.width > 0 &&
                    box.height > 0 &&
                    getComputedStyle(n).visibility !== "hidden"
                  );
                })
              );
            }
            if (activity === "feed") return true;
            if (shared) return !!document.querySelector("[data-collected-items] > *");
            const target = document.querySelector(`[data-target="${slot}"]`);
            return (
              +target?.dataset.placedPiece === index &&
              [...target.querySelectorAll("circle:not(.target-guide)")].every(
                (n) => getComputedStyle(n).display !== "none",
              )
            );
          },
          { activity, index: i, slot, step, shared },
        );
        assert.ok(
          visibleResult,
          config.instruction +
            " retains the visible result of placing piece " +
            (i + 1),
        );
        if (i === 0 && count > 1) await inspectScene(page, "progress");
      }
    }
    if (
      (await page.locator(".game-shell").getAttribute("data-phase")) ===
      "activity"
    )
      await inspectScene(page, "built");
    try {
      await page.waitForFunction(
        (step) =>
          document.querySelector(".game-shell")?.dataset.phase !== "activity" ||
          document.querySelector("#game-svg")?.dataset.step !== step,
        step,
      );
    } catch (error) {
      console.error(
        "Activity stuck",
        await page.locator("#mission-title").textContent(),
        activity,
        await page.locator(".action-count").textContent(),
      );
      await page.screenshot({
        path: path.join(root, "test-results/stuck-" + activity + ".png"),
        fullPage: true,
      });
      throw error;
    }
  }
  if (
    process.env.MISSION_AUDIT &&
    (await page.locator("html").getAttribute("lang")) === "en"
  )
    await page.waitForTimeout(1200);
  await inspectScene(page, "outcome");
  for (let i = 0; i < 2; i++) {
    if (await page.locator(".skip-presentation").isVisible())
      await page.locator(".skip-presentation").click();
  }
  await page.locator(".finish-game").waitFor();
}
async function openAllPlaces(page) {
  await page.locator("#explore-town").click();
  await page.locator('#town-dialog [data-filter="all"]').click();
}
async function newPage(viewport = { width: 1440, height: 1100 }) {
  const context = await browser.newContext({
    viewport,
    timezoneId: "Asia/Kolkata",
    hasTouch: viewport.width <= 780,
  });
  const page = await context.newPage(),
    errors = [];
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push("HTTP " + response.status() + " " + response.url());
  });
  await page.goto(base + "/rescue-town/");
  await page.locator(".task-card").first().waitFor();
  return { page, context, errors };
}
(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
  });
  fs.mkdirSync(path.join(root, "test-results"), { recursive: true });
  await check(
    "New routine defaults preserve repeated water and existing legacy-shaped custom saves",
    async () => {
      const { page, context, errors } = await newPage();
      const morning = ["pee", "teeth", "water", "food", "water", "potty"];
      const night = ["food", "water", "pee", "potty", "teeth"];
      let data = await saved(page);
      assert.deepEqual(
        data.routines.morning.map((task) => task.type),
        morning,
      );
      assert.deepEqual(
        data.routines.night.map((task) => task.type),
        night,
      );
      const water = data.routines.morning.filter(
        (task) => task.type === "water",
      );
      assert.notEqual(water[0].id, water[1].id);
      assert.notEqual(water[0].mission, water[1].mission);
      const existing = data.routines;
      await page.reload();
      assert.deepEqual((await saved(page)).routines, existing);
      await page.locator('[data-mode="night"]').click();
      assert.deepEqual(await page.locator(".task-top h3").allTextContents(), [
        "Eat",
        "Drink water",
        "Pee",
        "Potty",
        "Brush teeth",
      ]);
      await page.locator('[data-language="sv"]').click();
      assert.equal(
        await page.locator(".task-top h3").first().textContent(),
        "Äta",
      );
      const seedLegacy = async (started) =>
        page.evaluate(
          ({ started }) => {
            const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
            for (const [mode, types] of Object.entries({
              morning: ["pee", "teeth", "water", "dressed"],
              night: started
                ? ["hands", "food"]
                : ["tidy", "bath", "teeth", "bed"],
            })) {
              const templates = data.routines[mode];
              data.routines[mode] = types.map((type, i) => ({
                ...templates[i],
                type,
                done: false,
              }));
            }
            data.runs = {};
            if (started) {
              const task = data.routines.morning[0];
              task.done = true;
              data.runs[task.id] = {
                taskId: task.id,
                mission: task.mission,
                done: false,
                stage: 1,
                phase: "activity",
                solved: [0],
                freeplay: false,
              };
            }
            localStorage.setItem("rescue-town-v1", JSON.stringify(data));
            return data;
          },
          { started },
        );
      const customPreset = await seedLegacy(false);
      await page.reload();
      data = await saved(page);
      assert.deepEqual(data.routines, customPreset.routines);
      const underway = await seedLegacy(true);
      await page.reload();
      data = await saved(page);
      assert.deepEqual(data.routines, underway.routines);
      const id = underway.routines.morning[0].id;
      assert.deepEqual(data.runs[id].solved, [0]);
      await page.clock.install({ time: new Date("2026-12-17T12:00:00+05:30") });
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.date = "2026-12-16";
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      data = await saved(page);
      assert.deepEqual(
        data.routines.morning.map((task) => task.type),
        underway.routines.morning.map((task) => task.type),
      );
      assert.deepEqual(
        data.routines.night.map((task) => task.type),
        ["hands", "food"],
      );
      assert.deepEqual(data.runs[id].solved, [0]);
      assert.equal(data.preferences.language, "sv");
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Crane deliveries stack out of order, survive reopening, and remain on the platform during the outcome; fitted wheels stay visible",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      await openAllPlaces(page);
      await page.locator('[data-mission="crane-blocks"]').click();
      await page.locator("[data-hello]").press("Enter");
      for (const index of [2, 0])
        await drag(
          page,
          await point(page, `[data-piece="${index}"]`),
          await point(page, '[data-target="0"]'),
        );
      assert.equal(await page.locator("[data-collected]").count(), 2);
      const partial = await page.locator("[data-collected-items]").innerHTML();
      await page.locator(".game-close").click();
      await page.reload();
      await openAllPlaces(page);
      await page.locator('[data-mission="crane-blocks"]').click();
      assert.equal(
        await page.locator("[data-collected-items]").innerHTML(),
        partial,
      );
      for (const index of [1, 3])
        await drag(
          page,
          await point(page, `[data-piece="${index}"]`),
          await point(page, '[data-target="0"]'),
        );
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      assert.equal(await page.locator("[data-collected]").count(), 4);
      const suspended = page.locator("[data-hoisted-block]");
      const hoistStart = await suspended.evaluate((node) => node.transform.baseVal.getItem(0).matrix.f);
      await page.waitForFunction((start) => {
        const block = document.querySelector("[data-hoisted-block]");
        return block && block.transform.baseVal.getItem(0).matrix.f > start + 30;
      }, hoistStart);

      const stack = await page
        .locator("[data-collected]")
        .evaluateAll((nodes) =>
          nodes.map((n) => ({
            index: +n.dataset.collected,
            y: n.transform.baseVal.getItem(0).matrix.f,
            fill: n.firstElementChild.getAttribute("fill"),
          })),
        );
      assert.ok(stack[3].y < stack[0].y);
      assert.ok(await page.locator("[data-building-platform]").isVisible());
      await page
        .locator("#game-svg")
        .screenshot({
          path: path.join(root, "test-results/crane-stack-phone.png"),
        });
      assert.equal((await saved(page)).plays["crane-blocks"], 1);
      await page.locator(".skip-presentation").click();
      await page.locator(".skip-presentation").click();
      await page.locator(".finish-game").click();
      await openAllPlaces(page);
      await page.locator('[data-mission="bus-wheels"]').click();
      await page.locator("[data-hello]").press("Enter");
      for (let i = 0; i < 3; i++) {
        await page.locator(`[data-piece="${i}"]`).press("Enter");
        await page.locator(`[data-target="${i}"]`).press("Enter");
      }
      assert.equal(
        await page
          .locator(".drop-target.filled > circle:not(.target-guide)")
          .count(),
        9,
      );
      assert.ok(
        await page
          .locator(".drop-target.filled > circle:not(.target-guide)")
          .evaluateAll((nodes) =>
            nodes.every((n) => getComputedStyle(n).display !== "none"),
          ),
      );
      await page
        .locator("#game-svg")
        .screenshot({
          path: path.join(root, "test-results/visible-bus-wheels.png"),
        });
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Responsive town, assets, 170 missions, and online-only setup",
    async () => {
      const { page, context, errors } = await newPage();
      await page.screenshot({
        path: path.join(root, "test-results/desktop.png"),
        fullPage: true,
      });
      assert.equal(await page.locator("#app .town-map, #app .next-adventure").count(), 0);
      await page.locator("#explore-town").click();
      const filters = page.locator("#town-dialog [data-filter]");
      assert.deepEqual(await filters.allTextContents().then((labels) => labels.slice(0, 2)), [
        "Map", "All places",
      ]);
      assert.equal(await filters.first().getAttribute("aria-pressed"), "true");
      assert.ok(await page.locator("#town-dialog .town-map").isVisible());
      const pin = page.locator("#town-dialog [data-area]").first();
      const area = await pin.getAttribute("data-area");
      await pin.press("Enter");
      assert.equal(await page.locator(`[data-filter="${area}"]`).getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("[data-mission]").count(), 15);
      await page.locator('#town-dialog [data-filter="map"]').click();
      await page.locator('#town-dialog [data-area="airfield"]').press("Enter");
      assert.equal(await page.locator('[data-filter="airfield"]').getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("[data-mission]").count(), 20);
      await page.locator('#town-dialog [data-filter="all"]').click();
      assert.equal(await page.locator("[data-mission]").count(), 170);
      await page.locator("#town-dialog [data-close]").click();
      for (const width of [390, 320, 768]) {
        await page.setViewportSize({ width, height: 844 });
        await page.locator("#explore-town").click();
        assert.ok(await page.locator("#town-dialog .town-map").isVisible());
        await page.locator("#town-dialog [data-close]").click();
        await page.screenshot({
          path: path.join(root, `test-results/phone-${width}.png`),
          fullPage: true,
        });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "page overflow at " + width,
        );
      }
      assert.equal(
        await page.evaluate(
          async () => (await navigator.serviceWorker.getRegistrations()).length,
        ),
        0,
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "All 170 missions are playable through their visible controls",
    async () => {
      const { page, context, errors } = await newPage();
      if (!process.env.MISSION_AUDIT)
        await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      const missions = await page.evaluate(
        async () => (await import("./missions.js")).MISSIONS,
      );
      const captured = new Set();
      for (const mission of missions) {
        await checkMission(page, mission.id, "en", async () => {
          console.log("Playing " + mission.id);
          await openAllPlaces(page);
          await page.locator(`[data-mission="${mission.id}"]`).click();
          const friend = await point(page, "[data-hello]");
          await page.mouse.click(friend.x, friend.y);
          if (!captured.has(mission.activity)) {
            await page.locator("#game-svg").screenshot({
              path: path.join(
                root,
                `test-results/activity-${mission.activity}.png`,
              ),
            });
            captured.add(mission.activity);
          }
          await finishActivity(page, mission.activity);
          assert.ok(
            (await saved(page)).completed.includes(mission.id),
            mission.id,
          );
          await page.locator(".finish-game").click();
        });
      }
      const state = await saved(page);
      assert.deepEqual(
        missionChecks.filter((item) => item.language === "en" && !item.pass),
        [],
      );
      assert.equal(state.completed.length, 170);
      assert.equal(
        Object.values(state.plays).reduce((a, b) => a + b, 0),
        170,
      );
      assert.ok(state.routines.morning.every((task) => !task.done));
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Out-of-order routine rewards, reload/resume, repeats, limits, and parade",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      const start = await saved(page),
        water = start.routines.morning[2];
      await page.locator(`[data-complete="${water.id}"]`).press("Enter");
      assert.equal(
        await page.locator("#mission-title").textContent(),
        await page.evaluate(
          async (id) => (await import("./missions.js")).missionById(id).title,
          water.mission,
        ),
      );
      const friend = await point(page, "[data-hello]");
      await page.mouse.click(friend.x, friend.y);
      await page.locator(".game-close").click();
      await page.reload();
      assert.equal((await saved(page)).routines.morning[2].done, true);
      await page.locator(`.task-card [data-open-run="${water.id}"]`).click();
      assert.equal((await saved(page)).runs[water.id].stage, 1);
      const waterActivity = await page.evaluate(
        async (id) => (await import("./missions.js")).missionById(id).activity,
        water.mission,
      );
      await finishActivity(page, waterActivity);
      await page.locator(".finish-game").click();
      await page.locator("#parent-button").press("Enter");
      for (let index = start.routines.morning.length; index < 10; index++) {
        await page.locator("#task-type").selectOption("water");
        await page.locator("#add-task-form button").click();
      }
      assert.equal((await saved(page)).routines.morning.length, 10);
      assert.ok(await page.locator("#add-task-form button").isDisabled());
      const tasks = (await saved(page)).routines.morning;
      assert.equal(new Set(tasks.map((task) => task.id)).size, 10);
      assert.equal(new Set(tasks.map((task) => task.mission)).size, 10);
      await page.locator("#parent-dialog [data-close]").last().click();
      for (const task of (await saved(page)).routines.morning.filter(
        (task) => !task.done,
      )) {
        await page.locator(`[data-complete="${task.id}"]`).press("Enter");
        const friend = await point(page, "[data-hello]");
        await page.mouse.click(friend.x, friend.y);
        const activity = await page.evaluate(
          async (id) =>
            (await import("./missions.js")).missionById(id).activity,
          task.mission,
        );
        await finishActivity(page, activity);
        await page.locator(".finish-game").click();
      }
      await page.locator("#parade-dialog[open]").waitFor();
      await page.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem("rescue-town-v1")).parades.length ===
          1,
      );
      assert.equal((await saved(page)).parades.length, 1);
      await page.locator("#parade-finish").click();
      await page.reload();
      assert.ok(!(await page.locator("#parade-dialog").isVisible()));
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Keyboard rescue, canceled drag, phone gesture, and saved clearing",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.locator("[data-complete]").first().press("Enter");
      await page.locator("[data-hello]").press("Enter");
      const first = await point(page, '[data-piece="0"]');
      await drag(page, first, { x: first.x + 10, y: first.y - 12 });
      const before = await saved(page),
        id = before.routines.morning[0].id;
      assert.equal(before.runs[id].solved.length, 0);
      await page.locator('[data-piece="0"]').press("Enter");
      await page.locator('[data-target="0"]').press("Enter");
      assert.equal((await saved(page)).runs[id].solved.length, 1);
      await page.locator(".game-close").click();
      await page.reload();
      await page.locator(`.task-card [data-open-run="${id}"]`).click();
      for (let index = 1; index < 4; index++) {
        await page.locator(`[data-piece="${index}"]`).press("Enter");
        await page.locator(`[data-target="${index}"]`).press("Enter");
      }
      await page.locator(".finish-game").waitFor();
      await page
        .locator("#mission-dialog")
        .screenshot({ path: path.join(root, "test-results/phone-rescue.png") });
      await page.locator(".finish-game").click();
      for (const mode of ["morning", "night", "anytime"]) {
        await page.locator(`[data-mode="${mode}"]`).click();
        await page.locator("#parent-button").press("Enter");
        page.once("dialog", (dialog) => dialog.accept());
        await page.locator("#clear-routine").click();
        await page.locator("#parent-dialog [data-close]").last().click();
      }
      await page.reload();
      assert.ok(
        Object.values((await saved(page)).routines).every(
          (tasks) => tasks.length === 0,
        ),
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Touch sliding and dragging; daily refresh preserves unfinished rescues and Any-time",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.locator('[data-mode="anytime"]').click();
      await page.locator("#parent-button").press("Enter");
      await page.locator("#task-type").selectOption("water");
      await page.locator("#add-task-form button").click();
      await page.locator("#parent-dialog [data-close]").last().click();
      const anytimeId = (await saved(page)).routines.anytime[0].id;
      await page.locator('[data-mode="morning"]').click();
      const taskId = (await saved(page)).routines.morning[0].id;
      const cdp = await context.newCDPSession(page);
      const touch = (type, p) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd" || type === "touchCancel"
              ? []
              : [{ x: p.x, y: p.y }],
        });
      const slider = page.locator("[data-complete]").first();
      await slider.scrollIntoViewIfNeeded();
      const box = await slider.boundingBox();
      await touch("touchStart", { x: box.x + 20, y: box.y + box.height / 2 });
      for (let step = 1; step <= 10; step++)
        await touch("touchMove", {
          x: box.x + 20 + ((box.width - 34) * step) / 10,
          y: box.y + box.height / 2,
        });
      await touch("touchEnd");
      await page.locator("[data-hello]").waitFor();
      const friend = await point(page, "[data-hello]");
      await touch("touchStart", friend);
      await touch("touchEnd");
      await page.locator('[data-piece="0"]').waitFor();
      const from = await point(page, '[data-piece="0"]'),
        to = await point(page, '[data-target="0"]');
      await touch("touchStart", from);
      for (let step = 1; step <= 10; step++)
        await touch("touchMove", {
          x: from.x + ((to.x - from.x) * step) / 10,
          y: from.y + ((to.y - from.y) * step) / 10,
        });
      await touch("touchEnd");
      assert.equal((await saved(page)).runs[taskId].solved.length, 1);
      await page
        .locator("#mission-dialog")
        .screenshot({ path: path.join(root, "test-results/phone-touch.png") });
      const other = await point(page, '[data-piece="1"]');
      await touch("touchStart", other);
      await touch("touchMove", { x: other.x - 10, y: other.y - 40 });
      await touch("touchCancel");
      assert.equal((await saved(page)).runs[taskId].solved.length, 1);
      await page.locator(".game-close").click();
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.date = "2000-01-01";
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      const next = await saved(page);
      assert.ok(next.routines.morning.every((task) => !task.done));
      assert.notEqual(next.routines.morning[0].id, taskId);
      assert.equal(next.routines.anytime[0].id, anytimeId);
      assert.equal(next.runs[taskId].solved.length, 1);
      await page.locator(`.ready-strip [data-open-run="${taskId}"]`).click();
      await page.locator('[data-piece="1"]').waitFor();
      await page.locator(".game-close").click();
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      await openAllPlaces(page);
      await page.locator('[data-mission="duckling-home"]').click();
      const duck = await point(page, "[data-hello]");
      await touch("touchStart", duck);
      await touch("touchEnd");
      const checkpoint = await page
        .locator('[data-checkpoint="0"]')
        .boundingBox();
      assert.ok(checkpoint.width >= 44 && checkpoint.height >= 44);
      for (let index = 0; index < 5; index++) {
        const start = await point(page, "[data-guide]"),
          end = await point(page, `[data-checkpoint="${index}"]`);
        await touch("touchStart", start);
        for (let step = 1; step <= 12; step++)
          await touch("touchMove", {
            x: start.x + ((end.x - start.x) * step) / 12,
            y: start.y + ((end.y - start.y) * step) / 12,
          });
        await touch("touchEnd");
      }
      await page.locator(".finish-game").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Swedish text, spoken prompts, task icons, numbering, persistence and mobile layouts",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.evaluate(() => {
        window.spoken = [];
        Object.defineProperty(speechSynthesis, "speak", {
          configurable: true,
          value: (utterance) =>
            window.spoken.push({ text: utterance.text, lang: utterance.lang }),
        });
      });
      const initial = await saved(page);
      await page.locator('[data-language="sv"]').click();
      assert.equal(await page.locator("html").getAttribute("lang"), "sv");
      assert.deepEqual(await page.locator(".task-number").allTextContents(), [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
      ]);
      assert.deepEqual(await page.locator(".slider-knob").allTextContents(), [
        "🚽",
        "🪥",
        "💧",
        "🥣",
        "💧",
        "💩",
      ]);
      assert.equal(await page.locator(".task-top p").count(), 0);
      assert.equal(
        await page.locator(".task-top h3").first().textContent(),
        "Kissa",
      );
      assert.deepEqual((await saved(page)).routines, initial.routines);
      await openAllPlaces(page);
      const translations = await page.evaluate(async () => {
        const { MISSIONS } = await import("./missions.js");
        const { SWEDISH_MISSIONS } = await import("./mission-translations.js");
        const { COPY } = await import("./i18n.js");
        return {
          titles: MISSIONS.map((mission) => SWEDISH_MISSIONS[mission.id][0]),
          complete:
            MISSIONS.every(
              (mission) => SWEDISH_MISSIONS[mission.id]?.length === 3,
            ) &&
            Object.values(COPY).every(
              (pair) =>
                pair.length === 2 &&
                pair.every((text) => typeof text === "string" && text.length),
            ),
        };
      });
      assert.ok(translations.complete);
      assert.deepEqual(
        await page.locator(".mission-tile strong").allTextContents(),
        translations.titles,
      );
      await page.locator("#town-dialog [data-close]").click();
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Swedish overflow " + width,
        );
        await page.screenshot({
          path: path.join(root, `test-results/swedish-${width}.png`),
          fullPage: true,
        });
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator("[data-complete]").first().press("Enter");
      assert.equal(
        await page.locator("#mission-title").textContent(),
        "Kattungen i trädet",
      );
      assert.ok(
        (await page.evaluate(() => window.spoken)).some(
          (item) => item.lang === "sv-SE" && item.text.includes("kattungen"),
        ),
      );
      await page.locator("[data-hello]").press("Enter");
      assert.equal(
        await page.evaluate(() => document.activeElement.dataset.piece),
        "0",
      );
      await page.locator('[data-piece="0"]').press("Enter");
      await page.locator('[data-target="0"]').press("Enter");
      await page.locator(".game-close").click();
      await page.locator('[data-language="en"]').click();
      const id = initial.routines.morning[0].id;
      await page.locator(`.task-card [data-open-run="${id}"]`).click();
      assert.equal(
        await page.locator("#mission-title").textContent(),
        "Kitten in the tree",
      );
      assert.equal((await saved(page)).runs[id].solved.length, 1);
      await page.locator(".game-close").click();
      await page.locator('[data-language="sv"]').click();
      await page.reload();
      assert.equal(await page.locator("html").getAttribute("lang"), "sv");
      await page.locator("#parent-button").press("Enter");
      assert.equal(await page.locator("#parent-title").textContent(), "Vuxna");
      assert.equal(
        await page.locator("[data-assign]").first().locator("option").count(),
        170,
      );
      assert.equal(
        await page.locator("#task-type option").first().textContent(),
        "🚽 Kissa",
      );
      while ((await page.locator("[data-remove]").count()) > 1)
        await page.locator("[data-remove]").last().click();
      await page.locator("#parent-dialog [data-close]").last().click();
      await page.locator(`.task-card [data-open-run="${id}"]`).click();
      for (let index = 1; index < 4; index++) {
        await page.locator(`[data-piece="${index}"]`).press("Enter");
        await page.locator(`[data-target="${index}"]`).press("Enter");
      }
      await page.locator(".finish-game").waitFor();
      await page.locator("#mission-dialog").screenshot({
        path: path.join(root, "test-results/swedish-ending.png"),
      });
      await page.locator(".finish-game").click();
      await page.locator("#parade-dialog[open]").waitFor();
      assert.equal(
        await page.locator("#parade-title").textContent(),
        "Tack, lilla hjälpreda!",
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Every Swedish mission has playable localized instructions and endings",
    async () => {
      const { page, context, errors } = await newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator('[data-language="sv"]').click();
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      const missions = await page.evaluate(async () => {
        const { MISSIONS } = await import("./missions.js");
        const { SWEDISH_MISSIONS } = await import("./mission-translations.js");
        return MISSIONS.map((mission) => ({
          ...mission,
          sv: SWEDISH_MISSIONS[mission.id],
        }));
      });
      for (const mission of missions) {
        await checkMission(page, mission.id, "sv", async () => {
          await openAllPlaces(page);
          await page.locator(`[data-mission="${mission.id}"]`).click();
          assert.equal(
            await page.locator("#mission-title").textContent(),
            mission.sv[0],
          );
          await page.locator("[data-hello]").press("Enter");
          assert.ok(
            (await page.locator(".game-instruction").textContent()).includes(
              mission.sv[1],
            ),
          );
          await finishActivity(page, mission.activity);
          assert.ok(
            (await page.locator(".game-instruction").textContent()).includes(
              mission.sv[2],
            ),
          );
          await page.locator(".finish-game").click();
        });
      }
      assert.deepEqual(
        missionChecks.filter((item) => item.language === "sv" && !item.pass),
        [],
      );
      assert.equal((await saved(page)).completed.length, 170);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Review fixes preserve completed Any-time runs and historic happy endings after cleanup",
    async () => {
      const { page, context, errors } = await newPage();
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.date = "2000-01-01";
        data.completed = ["kitten-tree", "dino-bandage", "bunny-lunch"];
        data.routines.anytime = [
          {
            id: "task-kept",
            type: "water",
            mission: "dino-bandage",
            done: true,
          },
        ];
        data.runs = {
          "task-kept": {
            taskId: "task-kept",
            mission: "dino-bandage",
            done: true,
            stage: 2,
            solved: [0, 1, 2, 3],
            freeplay: false,
          },
        };
        for (let index = 0; index < 75; index++)
          data.runs["old-" + index] = {
            taskId: "old-" + index,
            mission: index === 0 ? "kitten-tree" : "bunny-lunch",
            done: true,
            stage: 2,
            solved: [],
            freeplay: true,
          };
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      assert.ok((await saved(page)).runs["task-kept"]);
      assert.equal((await saved(page)).runs["old-0"], undefined);
      await page.locator('[data-mode="anytime"]').click();
      assert.equal(await page.locator('.task-card [data-open-run="task-kept"]').count(), 0);
      assert.ok(await page.locator('.task-card[data-task="task-kept"].task-done').isVisible());
      await openAllPlaces(page);
      assert.equal(
        await page
          .locator('[data-mission="kitten-tree"]')
          .getAttribute("aria-disabled"),
        null,
      );
      await page.locator('[data-mission="kitten-tree"]').click();
      await page.locator(".finish-game").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Review fixes recover malformed saves and interrupted final actions",
    async () => {
      const { page, context, errors } = await newPage();
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1")),
          task = data.routines.morning[0];
        data.routines.morning = [
          { ...task, done: true },
          { ...task },
          { ...task, id: 'bad-"-id' },
          { ...task, id: "constructor" },
        ];
        data.runs = {
          [task.id]: {
            taskId: task.id,
            mission: task.mission,
            stage: 1,
            solved: [0, 0, -1, 999, "1"],
            done: false,
            freeplay: false,
          },
        };
        data.completed = ["bunny-lunch", "bunny-lunch", "invalid"];
        data.plays = { "bunny-lunch": -9 };
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      let data = await saved(page);
      const id = data.routines.morning[0].id;
      assert.equal(data.routines.morning.length, 1);
      assert.deepEqual(data.runs[id].solved, [0]);
      assert.deepEqual(data.completed, ["bunny-lunch"]);
      assert.equal(data.plays["bunny-lunch"], 1);
      await page.evaluate((id) => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.runs[id].solved = [0, 1, 2, 3];
        data.runs[id].done = false;
        data.runs[id].stage = 1;
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      }, id);
      await page.reload();
      data = await saved(page);
      assert.ok(data.runs[id].done);
      assert.equal(data.runs[id].stage, 2);
      assert.equal(data.plays["kitten-tree"], 1);
      await page.reload();
      assert.equal((await saved(page)).plays["kitten-tree"], 1);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Review fixes reject track-end taps and reset canceled slider gestures",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      const input = page.locator("[data-complete]").first();
      await input.scrollIntoViewIfNeeded();
      const box = await input.boundingBox();
      await page.mouse.click(box.x + box.width - 6, box.y + box.height / 2);
      assert.ok(
        (await saved(page)).routines.morning.every((task) => !task.done),
      );
      const cdp = await context.newCDPSession(page),
        y = box.y + box.height / 2;
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: box.x + 22, y }],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: box.x + box.width * 0.65, y }],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchCancel",
        touchPoints: [],
      });
      assert.equal(await input.inputValue(), "0");
      assert.ok(
        (await saved(page)).routines.morning.every((task) => !task.done),
      );
      await input.press("End");
      await page.locator("[data-hello]").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Review fixes handle completion and editing across local midnight",
    async () => {
      const { page, context, errors } = await newPage();
      await page.clock.install({ time: new Date("2026-12-16T23:59:58+05:30") });
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.date = "2026-12-16";
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      const old = (await saved(page)).routines.morning[0].id;
      await page.clock.fastForward(3000);
      await page.locator(`[data-complete="${old}"]`).press("Enter");
      let data = await saved(page);
      assert.equal(data.date, "2026-12-17");
      assert.ok(data.routines.morning.every((task) => !task.done));
      assert.equal(data.runs[old], undefined);
      assert.ok(!(await page.locator("#mission-dialog").isVisible()));
      await page.locator("#parent-button").press("Enter");
      await page.clock.fastForward(86400000);
      await page.locator("#add-task-form button").click();
      data = await saved(page);
      assert.equal(data.date, "2026-12-18");
      assert.equal(data.routines.morning.length, 6);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Review fixes synchronize another tab and prevent unseen-save overwrites",
    async () => {
      const { page, context, errors } = await newPage();
      const other = await context.newPage();
      await other.goto(base + "/rescue-town/");
      await other.locator(".task-card").first().waitFor();
      await other.locator('[data-language="sv"]').click();
      await page.waitForFunction(() => document.documentElement.lang === "sv");
      await page.locator("[data-complete]").first().press("Enter");
      await other.locator(".task-done").waitFor();
      await other.locator('[data-language="en"]').click();
      await page.waitForFunction(
        () =>
          document.documentElement.lang === "en" &&
          !document.querySelector("#mission-dialog").open,
      );
      const data = await saved(page);
      assert.ok(data.routines.morning[0].done);
      // Change storage in the same tab to model an unseen external snapshot.
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.preferences.language = "sv";
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.locator('[data-mode="night"]').click();
      await page.waitForFunction(() => document.documentElement.lang === "sv");
      assert.equal((await saved(page)).preferences.language, "sv");
      assert.deepEqual(errors, []);
      await context.close();
    },
  );

  await check(
    "Review fixes keep the first drag active when a second finger touches the game",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.locator("[data-complete]").first().press("Enter");
      await page.locator("[data-hello]").press("Enter");
      const cdp = await context.newCDPSession(page);
      const first = await point(page, '[data-piece="0"]'),
        second = await point(page, '[data-piece="1"]'),
        target = await point(page, '[data-target="0"]');
      const touch = (type, points) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await touch("touchStart", [{ id: 1, ...first }]);
      await touch("touchStart", [
        { id: 1, ...first },
        { id: 2, ...second },
      ]);
      await touch("touchMove", [
        { id: 1, ...first },
        { id: 2, ...target },
      ]);
      await touch("touchEnd", [{ id: 1, ...first }]);
      const id = (await saved(page)).routines.morning[0].id;
      assert.deepEqual((await saved(page)).runs[id].solved, []);
      for (let step = 1; step <= 10; step++)
        await touch("touchMove", [
          {
            id: 1,
            x: first.x + ((target.x - first.x) * step) / 10,
            y: first.y + ((target.y - first.y) * step) / 10,
          },
        ]);
      await touch("touchEnd", []);
      assert.deepEqual((await saved(page)).runs[id].solved, [0]);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );

  await check(
    "Storage failures preserve the playable session and show a save warning",
    async () => {
      const { page, context, errors } = await newPage();
      const before = await saved(page);
      await page.evaluate(() => {
        window.originalStorageWrite = Storage.prototype.setItem;
        Storage.prototype.setItem = function () {
          throw new DOMException("Storage full", "QuotaExceededError");
        };
      });
      await page.locator("[data-complete]").first().press("Enter");
      await page.locator("[data-hello]").waitFor();
      assert.ok(
        await page.evaluate(
          async () =>
            (await import("./state.js")).state.routines.morning[0].done,
        ),
      );
      assert.equal((await saved(page)).routines.morning[0].done, false);
      await page.locator(".game-close").click();
      assert.match(
        await page.locator("#toast").textContent(),
        /could not save/,
      );
      await page.locator("#parent-button").press("Enter");
      await page.locator("#add-task-form button").click();
      assert.equal(
        await page.evaluate(
          async () =>
            (await import("./state.js")).state.routines.morning.length,
        ),
        before.routines.morning.length + 1,
      );
      await page.evaluate(() => {
        Storage.prototype.setItem = window.originalStorageWrite;
      });
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  async function openPracticeFixture(page, mission, solved) {
    await page.evaluate(({ mission, solved }) => {
      const key = "rescue-town-v1";
      const data = JSON.parse(localStorage.getItem(key));
      data.preferences.freeplay = true;
      data.preferences.sound = false;
      data.runs["play-review"] = {
        taskId: "play-review", mission, solved, stage: 1, freeplay: true,
      };
      localStorage.setItem(key, JSON.stringify(data));
    }, { mission, solved });
    await page.reload();
    await openPracticeTile(page, mission);
  }

  async function openPracticeTile(page, mission) {
    await openAllPlaces(page);
    await page.locator(`[data-mission="${mission}"]`).click();
  }

  await check(
    "Turn activities accept mouse, touch, keyboard, cancellation, and restore a count-based ring",
    async () => {
      const { page, context, errors } = await newPage({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openPracticeFixture(page, "cement-mixer", [0, 1]);
      const wheel = page.locator("[data-turn]");
      const ring = page.locator("[data-turn-progress]");
      await wheel.click();
      assert.equal(await ring.getAttribute("stroke-dasharray"), "0.25 1");
      await wheel.tap();
      await wheel.press("Enter");
      assert.equal(await page.locator(".action-count").textContent(), "3 / 4");
      assert.equal(await ring.getAttribute("stroke-dasharray"), "0.75 1");
      await page.reload();
      await openPracticeTile(page, "cement-mixer");
      assert.equal(await ring.getAttribute("stroke-dasharray"), "0.75 1");
      const cdp = await context.newCDPSession(page);
      const center = await point(page, "[data-turn]");
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart", touchPoints: [center],
      });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
      assert.equal(await page.locator(".action-count").textContent(), "3 / 4");
      await wheel.click();
      await page.locator('[data-activity="fill"]').waitFor();
      await page.locator(".game-close").press("Enter");
      await openPracticeFixture(page, "harbor-drawbridge", []);
      await page.locator("[data-turn]").click();
      assert.equal(await ring.getAttribute("stroke-dasharray"), "0.5 1");
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Passive tabs preserve an active out-of-order bell outcome",
    async () => {
      const { page, context, errors } = await newPage();
      await openPracticeFixture(page, "practice-bell", []);
      const observer = await context.newPage();
      await observer.goto(base + "/rescue-town/");
      await observer.locator("#explore-town").waitFor();
      for (const bell of [2, 0, 1])
        await page.locator(`[data-bell="${bell}"]`).press("Enter");
      await observer.waitForFunction(async () => (await import("./state.js")).state.runs["play-review"]?.done);
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      assert.deepEqual((await saved(page)).runs["play-review"].solved, [2, 0, 1]);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "A finale is offered after reload, and an earned Any-time finale survives legacy key migration and reordering",
    async () => {
      const { page, context, errors } = await newPage();
      await page.evaluate(() => {
        const key = "rescue-town-v1";
        const data = JSON.parse(localStorage.getItem(key));
        data.mode = "anytime";
        data.preferences.sound = false;
        data.routines.anytime = ["kitten-tree", "train-tickets"].map((mission, index) => ({
          id: "task-anytime-" + index, mission, type: "water", done: true,
        }));
        data.runs = Object.fromEntries(data.routines.anytime.map((task) => [
          task.id, { taskId: task.id, mission: task.mission, done: true, stage: 2, phase: "complete" },
        ]));
        localStorage.setItem(key, JSON.stringify(data));
      });
      await page.reload();
      await page.locator("#resume-parade").click();
      await page.locator(".parade-skip").click();
      await page.locator("#parade-finish").click();
      assert.equal((await saved(page)).parades.length, 1);
      await page.evaluate(() => {
        const key = "rescue-town-v1";
        const data = JSON.parse(localStorage.getItem(key));
        data.date = "2020-01-01";
        data.routines.anytime.reverse();
        data.parades = ["2020-01-01:anytime:task-anytime-1,task-anytime-0"];
        localStorage.setItem(key, JSON.stringify(data));
      });
      await page.reload();
      await page.locator(".task-card").first().waitFor();
      assert.deepEqual((await saved(page)).parades, ["anytime:task-anytime-0,task-anytime-1"]);
      assert.equal(await page.locator("#resume-parade").count(), 0);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Modal instructions, notices, keyboard focus, and reduced-motion feedback stay usable",
    async () => {
      const { page, context, errors } = await newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate(() => {
        Element.prototype.scrollIntoView = (options) => { window.testScrollBehavior = options.behavior; };
      });
      await page.locator("#routine-tab").press("Enter");
      assert.equal(await page.evaluate(() => window.testScrollBehavior), "instant");
      await page.locator('[data-language="sv"]').press("Enter");
      assert.equal(await page.evaluate(() => document.activeElement.dataset.language), "sv");
      await page.locator('[data-language="en"]').press("Enter");
      await openAllPlaces(page);
      await page.locator('[data-mission="practice-bell"]').press("Enter");
      const notice = page.locator("#town-dialog .dialog-toast");
      assert.equal(await notice.getAttribute("role"), "status");
      assert.match(await notice.textContent(), /This adventure opens/);
      assert.equal(await page.locator("#toast").isVisible(), false);
      await page.locator("#town-dialog [data-close]").press("Enter");

      await openPracticeFixture(page, "puppy-bubbles", [0, 1, 2, 3, 4, 5]);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.bubble), "1");
      assert.equal(await page.locator('[data-bubble="0"]').getAttribute("tabindex"), "-1");
      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(() => document.activeElement.dataset.bubble), "2");
      await page.locator(".game-close").press("Enter");

      await openPracticeFixture(page, "bunny-lunch", []);
      assert.match(await page.locator("#mission-instruction").textContent(), /carrots/);
      assert.equal(await page.locator(".replay-instruction").getAttribute("aria-describedby"), "mission-instruction");
      await page.locator('[data-piece="0"]').press("Enter");
      await page.locator('[data-target="0"]').press("Enter");
      await page.locator(".delivery-heart").waitFor({ state: "attached" });
      await page.locator(".delivery-heart").waitFor({ state: "detached" });
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "A hatching shell redraws every earned crack after reload",
    async () => {
      const { page, context, errors } = await newPage();
      await openPracticeFixture(page, "hatching-egg", [0, 1, 2, 3]);
      const shell = page.locator("[data-tap]");
      await shell.press("Enter");
      await shell.press("Enter");
      const cracks = shell.locator('path[stroke="#ae9978"]');
      assert.equal(await cracks.count(), 2);
      await page.reload();
      await openPracticeTile(page, "hatching-egg");
      assert.equal(await cracks.count(), 2);
      assert.equal(await page.locator(".action-count").textContent(), "2 / 3");
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Train accepts shuffled tickets and passengers and restores their actual slots",
    async () => {
      const { page, context, errors } = await newPage({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      const open = async () => {
        await openAllPlaces(page);
        await page.locator('[data-mission="train-tickets"]').click();
      };
      const piece = (i) => page.locator(`[data-piece="${i}"]`);
      const target = (i) => page.locator(`[data-target="${i}"]`);
      const place = async (i, j) => {
        await piece(i).press("Enter");
        await target(j).press("Enter");
      };
      await open();
      await page.locator("[data-hello]").tap();
      assert.ok((await page.locator(".game-instruction").textContent()).includes(
        "Put a ticket in each empty circle.",
      ));
      assert.equal(await page.locator("[data-piece].placed").count(), 0);
      await piece(2).tap();
      await target(0).tap();
      assert.equal(await target(0).getAttribute("data-placed-piece"), "2");
      await place(3, 0);
      const canvas = await page.locator("#game-svg").boundingBox();
      await drag(page, await point(page, '[data-piece="3"]'), {
        x: canvas.x + canvas.width / 2,
        y: canvas.y + 15,
      });
      assert.equal(await page.locator(".action-count").textContent(), "1 / 4");
      assert.equal(await target(0).getAttribute("data-placed-piece"), "2");
      await page.reload();
      await page.locator('[data-language="sv"]').click();
      await open();
      assert.ok((await page.locator(".game-instruction").textContent()).includes(
        "Lägg en biljett i varje tom cirkel.",
      ));
      assert.equal(await target(0).getAttribute("data-placed-piece"), "2");
      assert.ok((await piece(2).getAttribute("class")).includes("placed"));
      for (const [i, j] of [[0, 3], [3, 1], [1, 2]]) await place(i, j);
      await page.waitForFunction(() => document.querySelector("#game-svg")?.dataset.step === "1");
      assert.ok((await page.locator(".game-instruction").textContent()).includes(
        "Hjälp varje passagerare att hitta en ledig plats.",
      ));
      assert.equal(await page.locator(".action-count").textContent(), "0 / 4");
      await drag(page, await point(page, '[data-piece="3"]'), await point(page, '[data-target="1"]'));
      assert.equal(await target(1).getAttribute("data-placed-piece"), "3");
      for (const [i, j] of [[1, 0], [0, 2], [2, 3]]) await place(i, j);
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      assert.equal((await saved(page)).plays["train-tickets"], 1);
      assert.deepEqual(
        await page.locator("[data-passenger]").evaluateAll((nodes) =>
          nodes.map((node) => node.dataset.passenger)),
        ["dog", "bear", "cat", "bunny"],
      );
      await page.locator(".skip-presentation").press("Enter");
      await page.locator(".skip-presentation").press("Enter");
      await page.locator(".finish-game").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Bells credit distinct rings in any order, resume, and migrate old pattern saves",
    async () => {
      const { page, context, errors } = await newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.preferences.freeplay = true;
        data.runs["play-old-bells"] = {
          taskId: "play-old-bells", mission: "harbor-bell",
          stage: 1, solved: [0, 1, 2, 3, 4], freeplay: true, details: {},
        };
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      const open = async (mission) => {
        await openAllPlaces(page);
        await page.locator(`[data-mission="${mission}"]`).click();
      };
      const ring = (i) => page.locator(`[data-bell="${i}"]`).press("Enter");
      await open("practice-bell");
      await page.locator("[data-hello]").press("Enter");
      assert.equal(await page.locator(".action-count").textContent(), "0 / 3");
      await ring(2);
      await ring(2);
      assert.equal(await page.locator(".action-count").textContent(), "1 / 3");
      await page.reload();
      await open("practice-bell");
      assert.ok((await page.locator('[data-bell="2"]').getAttribute("class")).includes("activity-done"));
      await ring(0);
      await ring(2);
      assert.equal(await page.locator(".action-count").textContent(), "2 / 3");
      await ring(1);
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      assert.equal((await saved(page)).plays["practice-bell"], 1);
      await page.locator(".game-close").click();
      await open("harbor-bell");
      assert.equal(await page.locator(".action-count").textContent(), "2 / 3");
      assert.equal((await saved(page)).plays["harbor-bell"], undefined);
      await ring(2);
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      assert.equal((await saved(page)).plays["harbor-bell"], 1);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Traces accept reverse swipes and retain individual markers across a reload",
    async () => {
      const { page, context, errors } = await newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      const open = async () => {
        await openAllPlaces(page);
        await page.locator('[data-mission="paint-road"]').click();
      };
      await open();
      await page.locator("[data-hello]").press("Enter");
      await drag(page, await point(page, '[data-trace="4"]'), await point(page, '[data-trace="3"]'));
      assert.equal(await page.locator(".action-count").textContent(), "2 / 5");
      await page.reload();
      await open();
      assert.deepEqual(
        await page.locator("[data-trace].activity-done").evaluateAll((nodes) =>
          nodes.map((node) => +node.dataset.trace)),
        [3, 4],
      );
      await page.locator('[data-trace="1"]').press("Enter");
      await page.locator('[data-trace="0"]').press("Enter");
      await page.locator('[data-trace="2"]').press("Enter");
      await page.waitForFunction(() => document.querySelector("#game-svg")?.dataset.step === "1");
      await finishActivity(page);
      assert.equal((await saved(page)).plays["paint-road"], 1);
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Catalog has 170 unique bilingual missions across eleven neighborhoods, and explicit valid outcomes",
    async () => {
      const { page, context, errors } = await newPage();
      const catalog = await page.evaluate(async () => {
        const { MISSIONS, AREAS } = await import("./missions.js");
        const { OUTCOME_TYPES, outcomeScene } =
          await import("./game/outcomes.js");
        const { SWEDISH_MISSIONS } = await import("./mission-translations.js");
        return {
          count: MISSIONS.length,
          unique: new Set(MISSIONS.map((m) => m.id)).size,
          areas: AREAS.map(
            (area) => MISSIONS.filter((m) => m.area === area.id).length,
          ),
          valid: MISSIONS.every(
            (m) =>
              OUTCOME_TYPES.has(m.outcome) &&
              SWEDISH_MISSIONS[m.id]?.length === 3 &&
              m.count === m.steps.reduce((sum, step) => sum + step.count, 0) &&
              outcomeScene(m).duration === 4000 &&
              !/undefined|NaN/.test(outcomeScene(m).html),
          ),
        };
      });
      assert.equal(catalog.count, 170);
      assert.equal(catalog.unique, 170);
      assert.deepEqual(catalog.areas, [...Array(10).fill(15), 20]);
      assert.ok(catalog.valid);
      await page.locator("#explore-town").click();
      assert.ok(
        (
          await page.locator("#town-dialog [data-area]").first().getAttribute("aria-label")
        ).includes("of 15"),
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Rescue outcomes and thank-you phases resume without duplicate credit or early routine celebration",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.locator("#parent-button").press("Enter");
      while ((await page.locator("[data-remove]").count()) > 1)
        await page.locator("[data-remove]").last().click();
      await page.locator("#parent-dialog [data-close]").last().click();
      await page.locator("[data-complete]").first().press("Enter");
      await page.locator("[data-hello]").press("Enter");
      for (let i = 0; i < 4; i++) {
        await page.locator(`[data-piece="${i}"]`).press("Enter");
        await page.locator(`[data-target="${i}"]`).press("Enter");
      }
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      let data = await saved(page);
      const id = data.routines.morning[0].id;
      assert.equal(data.plays["kitten-tree"], 1);
      assert.equal(data.runs[id].phase, "outcome");
      await page.locator(".game-close").click();
      assert.ok(!(await page.locator("#parade-dialog").isVisible()));
      await page.reload();
      await page.locator(`.task-card [data-open-run="${id}"]`).click();
      await page.locator('.game-shell[data-phase="outcome"]').waitFor();
      await page.locator(".skip-presentation").click();
      await page.locator('.game-shell[data-phase="thanks"]').waitFor();
      await page.locator(".game-close").click();
      await page.reload();
      assert.equal((await saved(page)).runs[id].phase, "thanks");
      assert.ok(!(await page.locator("#parade-dialog").isVisible()));
      await page.locator(`.task-card [data-open-run="${id}"]`).click();
      await page.locator(".finish-game").waitFor();
      assert.equal(await page.locator(".repeat-thanks").count(), 0);
      assert.equal((await saved(page)).plays["kitten-tree"], 1);
      await page.locator(".finish-game").click();
      await page.locator("#parade-dialog[open]").waitFor();
      assert.deepEqual(
        await page
          .locator("[data-parade-friend]")
          .evaluateAll((nodes) => nodes.map((node) => node.dataset.character)),
        ["cat"],
      );
      await page.locator(".parade-close").click();
      assert.ok((await saved(page)).pendingParade);
      await page.reload();
      await page.locator("#parade-dialog[open]").waitFor();
      await page.locator(".parade-skip").click();
      await page.locator("#parade-finish").click();
      data = await saved(page);
      assert.equal(data.plays["kitten-tree"], 1);
      assert.equal(data.parades.length, 1);
      assert.equal(data.pendingParade, null);
      await page.reload();
      assert.ok(!(await page.locator("#parade-dialog").isVisible()));
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Four-second thank-yous give animals two jumps, vehicles a long wiggle, and both radial hearts",
    async () => {
      const { page, context, errors } = await newPage({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.clock.install({ time: new Date() });
      const openThanks = async (missionId) => {
        if (await page.locator("#mission-dialog").isVisible())
          await page.locator(".game-close").press("Enter");
        await page.evaluate((mission) => {
          const key = "rescue-town-v1";
          const data = JSON.parse(localStorage.getItem(key));
          const task = data.routines.morning[0];
          task.mission = mission;
          task.done = true;
          data.preferences.sound = false;
          data.runs[task.id] = {
            taskId: task.id, mission, done: true, stage: 2, phase: "thanks",
          };
          localStorage.setItem(key, JSON.stringify(data));
        }, missionId);
        await page.reload();
        await page.locator(".task-card [data-open-run]").first().press("Enter");
      };
      const actor = page.locator("[data-thanks-actor]");
      const pose = () => actor.evaluate((node) => {
        const transforms = node.transform.baseVal;
        return { y: transforms.getItem(0).matrix.f, angle: transforms.getItem(1).angle };
      });
      const visibleHearts = () => page.locator("[data-celebration-heart]").evaluateAll((nodes) =>
        nodes.filter((node) => +node.getAttribute("opacity") > 0.2).length,
      );

      await openThanks("bunny-lunch");
      await page.clock.runFor(880);
      assert.ok((await pose()).y < 245);
      assert.ok(await visibleHearts() > 8);
      await page.locator("#mission-dialog").screenshot({
        path: path.join(root, "test-results/thank-you-bunny.png"),
      });
      await page.clock.runFor(790);
      assert.equal((await pose()).y, 300);
      await page.clock.runFor(910);
      assert.ok((await pose()).y < 250);
      assert.ok(await visibleHearts() > 8);
      await page.clock.runFor(850);
      assert.equal(await page.locator(".game-shell").getAttribute("data-phase"), "thanks");
      await page.clock.runFor(850);
      await page.locator(".finish-game").waitFor();
      assert.equal(await page.locator(".repeat-thanks").count(), 0);
      assert.equal(await actor.getAttribute("tabindex"), null);
      assert.equal((await saved(page)).plays["bunny-lunch"], 1);

      await openThanks("train-tickets");
      await page.clock.runFor(600);
      assert.ok(Math.abs((await pose()).angle) > 7);
      assert.ok(await visibleHearts() > 8);
      await page.clock.runFor(2400);
      assert.ok(Math.abs((await pose()).angle) > 7);
      assert.equal((await pose()).y, 300);
      await page.clock.runFor(520);
      assert.equal(await page.locator(".game-shell").getAttribute("data-phase"), "thanks");
      await page.clock.runFor(750);
      await page.locator(".finish-game").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Four-second outcomes distinguish travel and in-place effects, pause in hidden tabs, and respect reduced motion",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.clock.install({ time: new Date() });
      async function seed(missionId) {
        if (await page.locator("#mission-dialog").isVisible())
          await page.locator(".game-close").click();
        const id = await page.evaluate(async (missionId) => {
          const data = JSON.parse(localStorage.getItem("rescue-town-v1")),
            mission = (await import("./missions.js")).missionById(missionId),
            task = data.routines.morning[0];
          task.mission = missionId;
          task.done = true;
          data.preferences.sound = false;
          data.runs[task.id] = {
            taskId: task.id,
            mission: missionId,
            done: true,
            stage: 2,
            solved: Array.from({ length: mission.count }, (_, i) => i),
            freeplay: false,
            phase: "outcome",
            variant: 23,
            details: {},
          };
          localStorage.setItem("rescue-town-v1", JSON.stringify(data));
          return task.id;
        }, missionId);
        await page.reload();
        await page.locator(`.task-card [data-open-run="${id}"]`).click();
        return id;
      }
      await seed("kitten-tree");
      assert.equal(await page.locator("[data-result-accent]").count(), 0);
      await page.clock.runFor(700);
      const y = async () =>
        page
          .locator("[data-resolution-actor]")
          .evaluate((node) => node.transform.baseVal.getItem(0).matrix.f);
      const top = await y();
      await page.clock.runFor(1100);
      assert.ok((await y()) > top + 35);
      const frozen = await page.locator("[data-resolution-actor]").evaluate((actor) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          get: () => true,
        });
        document.dispatchEvent(new Event("visibilitychange"));
        return actor.getAttribute("transform");
      });
      await page.clock.runFor(3000);
      assert.equal(
        await page.locator("[data-resolution-actor]").getAttribute("transform"),
        frozen,
      );
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          get: () => false,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.clock.runFor(8000);
      await page.locator(".finish-game").waitFor();
      await seed("dino-bandage");
      await page.clock.runFor(100);
      const ground = await y();
      await page.clock.runFor(900);
      assert.ok((await y()) < ground - 15);
      assert.ok(
        await page.locator("[data-resolution-actor] .actor-grin").count(),
      );
      await page
        .locator("#mission-dialog")
        .screenshot({ path: path.join(root, "test-results/dino-jump.png") });
      for (const mission of ["muddy-engine", "harbor-clean", "pony-brush", "electric-bus"]) {
        await seed(mission);
        const actor = page.locator("[data-resolution-actor]");
        const x = () => actor.evaluate((node) => node.transform.baseVal.getItem(0).matrix.e);
        const start = await x();
        await page.clock.runFor(2900);
        assert.ok((await x()) > start + 80, mission);
      }

      await seed("airfield-dawn-departure");
      assert.equal(await page.locator("[data-air-light]").count(), 8);
      const runway = await y();
      await page.clock.runFor(2800);
      assert.ok((await y()) < runway - 75);
      await page.clock.runFor(1400);
      await page.locator('.game-shell[data-phase="thanks"]').waitFor();

      await seed("airfield-seaplane-inlet");
      const wake = page.locator("[data-air-wake]");
      assert.equal(Number(await wake.getAttribute("opacity")), 0);
      await page.clock.runFor(2800);
      assert.ok(Number(await wake.getAttribute("opacity")) > 0.8);

      await seed("lighthouse-lights");
      const beam = page.locator("[data-lighthouse-beam]");
      const initialBeam = await beam.getAttribute("transform");
      await page.clock.runFor(1700);
      assert.notEqual(await beam.getAttribute("transform"), initialBeam);
      assert.ok(Number(await beam.getAttribute("opacity")) > 0.9);
      assert.ok(Number(await page.locator("[data-result-ring]").getAttribute("r")) > 80);
      assert.ok(Number(await page.locator("[data-result-accent]").getAttribute("opacity")) > 0.8);
      await page.clock.runFor(1750);
      assert.equal(await page.locator(".game-shell").getAttribute("data-phase"), "outcome");
      await page.clock.runFor(800);
      await page.locator('.game-shell[data-phase="thanks"]').waitFor();

      await seed("town-photo");
      const flash = page.locator("[data-photo-flash]");
      await page.clock.runFor(880);
      assert.ok(Number(await flash.getAttribute("opacity")) > 0.6);
      await page.clock.runFor(1000);
      assert.equal(await flash.getAttribute("opacity"), "0");

      await page.emulateMedia({ reducedMotion: "reduce" });
      await seed("kitten-tree");
      await page.clock.runFor(1000);
      await page.locator(".finish-game").waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Rotation uses all available fresh missions and saved replay layouts and partial controls stay stable",
    async () => {
      const { page, context, errors } = await newPage();
      const rotation = await page.evaluate(async () => {
        const { state, addTask, completeRescue } = await import("./state.js"),
          { MISSIONS } = await import("./missions.js");
        state.routines = { morning: [], night: [], anytime: [] };
        state.runs = {};
        state.plays = {};
        state.lastPlayed = {};
        state.completed = [];
        state.playCounter = 0;
        const chosen = [];
        for (let i = 0; i < MISSIONS.length; i++) {
          state.routines.morning = [];
          addTask("morning", "water");
          const task = state.routines.morning[0];
          chosen.push(task.mission);
          completeRescue({ mission: task.mission, done: false });
        }
        return {
          unique: new Set(chosen).size,
          valid: chosen.every((id) => MISSIONS.some((m) => m.id === id)),
        };
      });
      assert.deepEqual(rotation, { unique: 170, valid: true });
      await page.reload();
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      await openAllPlaces(page);
      await page.locator('[data-mission="leaky-hydrant"]').click();
      await page.locator("[data-hello]").press("Enter");
      const before = await page
        .locator("[data-rotor]")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("transform")),
        );
      await page.locator('[data-rotate="0"]').press("Enter");
      const changed = await page
        .locator("[data-rotor]")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("transform")),
        );
      assert.notDeepEqual(changed, before);
      const run = Object.values((await saved(page)).runs).find(
        (run) => run.mission === "leaky-hydrant" && !run.done,
      );
      await page.locator(".game-close").click();
      await page.reload();
      await openAllPlaces(page);
      await page.locator('[data-mission="leaky-hydrant"]').click();
      assert.equal(
        Object.values((await saved(page)).runs).find(
          (item) => item.mission === "leaky-hydrant" && !item.done,
        ).taskId,
        run.taskId,
      );
      assert.deepEqual(
        await page
          .locator("[data-rotor]")
          .evaluateAll((nodes) =>
            nodes.map((node) => node.getAttribute("transform")),
          ),
        changed,
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Legacy completed saves migrate to finished presentations and six-friend routine finale uses Swedish",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      await page.clock.install({ time: new Date() });
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
        data.preferences.language = "sv";
        data.preferences.sound = false;
        data.parades = [];
        data.routines.morning = [
          "kitten-tree",
          "dino-bandage",
          "muddy-engine",
          "bunny-lunch",
          "duckling-home",
          "sunflower-seeds",
        ].map((mission, index) => ({
          id: "task-legacy-" + index,
          type: "water",
          mission,
          done: true,
        }));
        data.runs = Object.fromEntries(
          data.routines.morning.map((task) => [
            task.id,
            {
              taskId: task.id,
              mission: task.mission,
              stage: 2,
              done: true,
              freeplay: false,
              solved: [],
            },
          ]),
        );
        localStorage.setItem("rescue-town-v1", JSON.stringify(data));
      });
      await page.reload();
      assert.ok(
        Object.values((await saved(page)).runs).every(
          (run) => run.phase === "complete",
        ),
      );
      await page.locator("#parent-button").press("Enter");
      await page.locator("#parent-dialog [data-close]").last().click();
      await page.locator("#parade-dialog[open]").waitFor();
      assert.equal(
        await page.locator("#parade-title").textContent(),
        "Tack, lilla hjälpreda!",
      );
      assert.equal(await page.locator("[data-parade-friend]").count(), 6);
      await page.clock.runFor(2200);
      const confetti = page.locator("[data-parade-confetti]").first();
      const confettiY = () => confetti.evaluate((node) => node.transform.baseVal.getItem(0).matrix.f);
      const beforeFall = await confettiY();
      await page.clock.runFor(200);
      assert.ok((await confettiY()) > beforeFall + 15);
      assert.ok(await page.locator("[data-parade-confetti]").count() > 30);
      const hearts = page.locator("[data-celebration-heart]");
      assert.ok(await hearts.evaluateAll((nodes) =>
        nodes.filter((node) => +node.getAttribute("opacity") > 0.2).length > 8,
      ));
      await page.locator("#parade-dialog").screenshot({
        path: path.join(root, "test-results/swedish-six-friends.png"),
      });
      await page.clock.runFor(5000);
      assert.ok(await page.locator("#parade-finish").isDisabled());
      assert.equal((await saved(page)).parades.length, 0);
      await page.clock.runFor(900);
      assert.equal((await saved(page)).parades.length, 1);
      await page.locator("#parade-finish").click();
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "A held filling activity stops in the background and resumes its saved partial level",
    async () => {
      const { page, context, errors } = await newPage();
      await page.clock.install({ time: new Date() });
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      await openAllPlaces(page);
      await page.locator('[data-mission="milk-delivery"]').click();
      await page.locator("[data-hello]").press("Enter");
      const p = await point(page, '[data-fill="0"]');
      await page.mouse.move(p.x, p.y);
      await page.mouse.down();
      await page.clock.runFor(260);
      const run = Object.values((await saved(page)).runs).find(
          (run) => run.mission === "milk-delivery" && !run.done,
        ),
        level = run.details["fill-0"][0];
      assert.ok(level > 0 && level < 1);
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          get: () => true,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.clock.runFor(2500);
      assert.equal(
        (await saved(page)).runs[run.taskId].details["fill-0"][0],
        level,
      );
      assert.deepEqual((await saved(page)).runs[run.taskId].solved, []);
      await page.mouse.up();
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          get: () => false,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.locator(".game-close").click();
      await page.reload();
      await openAllPlaces(page);
      await page.locator('[data-mission="milk-delivery"]').click();
      assert.equal(
        Number(await page.locator('[data-liquid="0"]').getAttribute("height")),
        level * 150,
      );
      for (let i = 0; i < 4; i++)
        await page.locator('[data-fill="0"]').press("Enter");
      assert.ok((await saved(page)).runs[run.taskId].solved.includes(0));
      assert.deepEqual(errors, []);
      await context.close();
    },
  );

  await check(
    "Bedtime and Any-time finales gather their own rescued friends",
    async () => {
      const { page, context, errors } = await newPage({
        width: 390,
        height: 844,
      });
      for (const mode of ["night", "anytime"]) {
        await page.evaluate(
          ({ mode }) => {
            const data = JSON.parse(localStorage.getItem("rescue-town-v1"));
            data.mode = mode;
            data.preferences.sound = false;
            data.parades = [];
            data.pendingParade = null;
            data.routines[mode] = ["boat-dock", "frog-crossing"].map(
              (mission, index) => ({
                id: "task-" + mode + "-" + index,
                type: "water",
                mission,
                done: true,
              }),
            );
            data.runs = Object.fromEntries(
              data.routines[mode].map((task) => [
                task.id,
                {
                  taskId: task.id,
                  mission: task.mission,
                  done: true,
                  stage: 2,
                  phase: "complete",
                  solved: [],
                  freeplay: false,
                  variant: 7,
                  details: {},
                },
              ]),
            );
            localStorage.setItem("rescue-town-v1", JSON.stringify(data));
          },
          { mode },
        );
        await page.reload();
        await page.locator("#parent-button").press("Enter");
        await page.locator("#parent-dialog [data-close]").last().click();
        await page.locator("#parade-dialog[open]").waitFor();
        assert.deepEqual(
          await page
            .locator("[data-parade-friend]")
            .evaluateAll((nodes) =>
              nodes.map((node) => node.dataset.character),
            ),
          ["boat", "frog"],
        );
        await page.locator(".parade-skip").click();
        await page.locator("#parade-finish").click();
        assert.equal((await saved(page)).parades.length, 1);
      }
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
})()
  .catch((error) => {
    console.error(error);
    results.push({ name: "runner", pass: false, error: error.stack });
  })
  .finally(async () => {
    await browser?.close();
    sockets.forEach((socket) => socket.destroy());
    server.close();
    if (!results.length && process.env.REGRESSION_FILTER) {
      const error = `No regression checks matched ${process.env.REGRESSION_FILTER}`;
      console.error(error);
      results.push({ name: "regression filter", pass: false, error });
    }
    const report = {
      passed: results.filter((item) => item.pass).length,
      failed: results.filter((item) => !item.pass).length,
      results,
      missions: missionChecks,
    };
    fs.writeFileSync(
      process.env.REGRESSION_REPORT ||
        path.join(root, "test-results/results.json"),
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(
      JSON.stringify({ passed: report.passed, failed: report.failed }),
    );
    if (report.failed) process.exitCode = 1;
  });
