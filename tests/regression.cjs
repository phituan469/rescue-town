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
  if (process.env.REGRESSION_FILTER && !new RegExp(process.env.REGRESSION_FILTER).test(name)) return;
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
      await page.locator("#explore-town").click();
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
        await page.locator("#explore-town").click();
        await page.locator(`[data-mission="${mission.id}"]`).click();
        const friend = await point(page, "[data-hello]");
        await page.mouse.click(friend.x, friend.y);
        if (!captured.has(mission.activity)) {
          await page
            .locator("#game-svg")
            .screenshot({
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
      await page.locator('#mission-dialog').screenshot({path:path.join(root,'test-results/phone-touch.png')});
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
      await page.locator('.game-close').click();
      await page.locator('#parent-button').press('Enter');
      await page.locator('#freeplay').check();
      await page.locator('#parent-dialog [data-close]').last().click();
      await page.locator('#explore-town').click();
      await page.locator('[data-mission="duckling-home"]').click();
      const duck=await point(page,'[data-hello]');
      await touch('touchStart',duck);await touch('touchEnd');
      for(let index=0;index<5;index++){
        const start=await point(page,'[data-guide]'),end=await point(page,`[data-checkpoint="${index}"]`);
        await touch('touchStart',start);
        for(let step=1;step<=12;step++)await touch('touchMove',{x:start.x+(end.x-start.x)*step/12,y:start.y+(end.y-start.y)*step/12});
        await touch('touchEnd');
      }
      await page.locator('.finish-game').waitFor();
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
