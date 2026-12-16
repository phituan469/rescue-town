const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const results = [];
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
async function finishActivity(page, activity) {
  if (["wash", "uncover"].includes(activity)) {
    const spots = await page.locator("[data-dirt]").count();
    for (let index = 0; index < spots; index++) {
      const p = await point(page, `[data-dirt="${index}"]`);
      await page.mouse.move(p.x, p.y);
      await page.mouse.down();
      await page.mouse.move(p.x + 5, p.y + 5);
      await page.mouse.up();
    }
  } else if (activity === "find") {
    for (let index = 0; index < 3; index++)
      await page.locator(`[data-find="${index}"]`).click();
  } else if (activity === "guide") {
    for (let index = 0; index < 5; index++)
      await page.locator(`[data-checkpoint="${index}"]`).click();
  } else {
    const pieces = await page.locator("[data-piece]").count();
    for (let index = 0; index < pieces; index++) {
      const from = await point(page, `[data-piece="${index}"]`),
        to = await point(
          page,
          `[data-target="${["feed", "collect"].includes(activity) ? 0 : index}"]`,
        );
      await drag(page, from, to);
    }
  }
  try {
    await page.locator(".finish-game").waitFor();
  } catch (error) {
    console.error(
      "Activity stuck",
      activity,
      await page.locator("#mission-title").textContent(),
      await page.locator(".action-count").textContent(),
    );
    await page.screenshot({
      path: path.join(root, "test-results/stuck-" + activity + ".png"),
      fullPage: true,
    });
    throw error;
  }
}
async function newPage(viewport = { width: 1440, height: 1100 }) {
  const context = await browser.newContext({
    viewport,
    timezoneId: "Asia/Kolkata",
    hasTouch: viewport.width <= 780,
  });
  const page = await context.newPage(),
    errors = [];
  page.setDefaultTimeout(10000);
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
    "Responsive town, assets, fifty missions, and online-only setup",
    async () => {
      const { page, context, errors } = await newPage();
      await page.screenshot({
        path: path.join(root, "test-results/desktop.png"),
        fullPage: true,
      });
      await page.locator("#all-missions").click();
      assert.equal(await page.locator("[data-mission]").count(), 50);
      await page.locator("#town-dialog [data-close]").click();
      for (const width of [390, 320, 768]) {
        await page.setViewportSize({ width, height: 844 });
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
    "All fifty missions are playable through their visible controls",
    async () => {
      const { page, context, errors } = await newPage();
      await page.locator("#parent-button").press("Enter");
      await page.locator("#freeplay").check();
      await page.locator("#parent-dialog [data-close]").last().click();
      const missions = await page.evaluate(
        async () => (await import("./missions.js")).MISSIONS,
      );
      const captured = new Set();
      for (const mission of missions) {
        console.log("Playing " + mission.id);
        await page.locator("#all-missions").click();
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
      }
      const state = await saved(page);
      assert.equal(state.completed.length, 50);
      assert.equal(
        Object.values(state.plays).reduce((a, b) => a + b, 0),
        50,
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
      for (let index = 4; index < 10; index++) {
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
      await page.locator("#all-missions").click();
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
      ]);
      assert.deepEqual(await page.locator(".slider-knob").allTextContents(), [
        "🚽",
        "🪥",
        "💧",
        "👕",
      ]);
      assert.equal(await page.locator(".task-top p").count(), 0);
      assert.equal(
        await page.locator(".task-top h3").first().textContent(),
        "Kissa",
      );
      assert.deepEqual((await saved(page)).routines, initial.routines);
      await page.locator("#all-missions").click();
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
        50,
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
      await page
        .locator("#mission-dialog")
        .screenshot({
          path: path.join(root, "test-results/swedish-ending.png"),
        });
      await page.locator(".finish-game").click();
      await page.locator("#parade-dialog[open]").waitFor();
      assert.equal(
        await page.locator("#parade-title").textContent(),
        "Hurra, lilla hjälpreda!",
      );
      assert.deepEqual(errors, []);
      await context.close();
    },
  );
  await check(
    "Every Swedish mission has playable localized instructions and endings",
    async () => {
      const { page, context, errors } = await newPage();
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
        await page.locator("#all-missions").click();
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
      }
      assert.equal((await saved(page)).completed.length, 50);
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
      await page.locator('.task-card [data-open-run="task-kept"]').click();
      await page.locator(".finish-game").waitFor();
      await page.locator(".finish-game").click();
      if (await page.locator("#parade-dialog").isVisible())
        await page.locator("#parade-finish").click();
      await page.locator("#all-missions").click();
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
      assert.equal(data.routines.morning.length, 4);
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
})()
  .catch((error) => {
    console.error(error);
    results.push({ name: "runner", pass: false, error: error.stack });
  })
  .finally(async () => {
    await browser?.close();
    sockets.forEach((socket) => socket.destroy());
    server.close();
    const report = {
      passed: results.filter((item) => item.pass).length,
      failed: results.filter((item) => !item.pass).length,
      results,
    };
    fs.writeFileSync(
      path.join(root, "test-results/results.json"),
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(
      JSON.stringify({ passed: report.passed, failed: report.failed }),
    );
    if (report.failed) process.exitCode = 1;
  });
