import { expect, test } from "@playwright/test";

// Smoke tests for the teaching loop: build, explode, inspect, edit, navigate.

test("home says what VisualCon is, then starts the course at Fig. 01", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "See how the web works. The simple version." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How a lesson works" })).toBeVisible();
  await page.getByRole("link", { name: "Start with Fig. 01 →" }).first().click();
  await expect(page).toHaveURL(/\/fig\/browser$/);
  await expect(page.getByRole("heading", { name: /The Browser Chassis/ })).toBeVisible();
});

test("Introduction opens a guide beside the sidebar, without leaving the app", async ({ page }) => {
  await page.goto("/fig/dom");
  const rail = page.getByRole("complementary", { name: "Figures" });
  await rail.getByRole("link", { name: "Introduction: what VisualCon is" }).click();
  await expect(page).toHaveURL(/\/intro$/);
  await expect(page.getByRole("heading", { level: 1, name: "Welcome to VisualCon" })).toBeVisible();
  await expect(rail.getByRole("link", { name: "Introduction: what VisualCon is" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "How a figure page works" })).toBeVisible();
  await page.getByRole("link", { name: /Start with Fig\. 01/ }).click();
  await expect(page).toHaveURL(/\/fig\/browser$/);
});

test("building, exploding and inspecting a layer", async ({ page }) => {
  await page.goto("/fig/browser");

  await page.getByRole("button", { name: "Clear bench" }).click();
  await expect(page.getByText("IDLE")).toBeVisible();

  await page.getByRole("button", { name: "Parse to DOM" }).click();
  await expect(page.getByText("2/5")).toBeVisible();

  await page.getByRole("button", { name: "Exploded view" }).click();
  await page.getByRole("button", { name: "DOM", exact: true }).click();
  const card = page.getByRole("dialog", { name: "DOM layer" });
  await expect(card).toBeVisible();
  await expect(card.getByText("The page as a tree")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();

  // The bench itself: with a layer out, a click puts it back; otherwise it collapses the stack.
  await page.getByRole("button", { name: "DOM", exact: true }).click();
  await page.getByRole("button", { name: "Put the part back into the browser" }).click({ position: { x: 12, y: 12 } });
  await expect(card).toBeHidden();
  await page.getByRole("button", { name: "Collapse the browser" }).click({ position: { x: 12, y: 12 } });
  await expect(page.getByRole("button", { name: "Exploded view" })).toHaveAttribute("aria-pressed", "false");
});

test("editing the sandbox re-runs the page", async ({ page }) => {
  await page.goto("/fig/browser");
  const editor = page.getByRole("textbox", { name: /Page markup/ });

  await editor.fill('<h1>Hello, bench</h1>\n<p style="color: crimson">\n  Painted in one frame.</p>');
  await expect(page.getByText(/Colour changed: CSSOM updated/)).toBeVisible();

  await editor.fill("<h1>broken");
  await expect(page.getByText(/Can't find a complete <h1>/)).toBeVisible();
});

test("the DOM tree figure explodes into its floors", async ({ page }) => {
  await page.goto("/fig/dom");
  await expect(page.getByRole("group", { name: /DOM tree: 9 nodes on 5 levels/ })).toBeVisible();
  // Depth labels fade in as a group (label text + leader line) when the floors spread apart.
  const depthLabel = page.getByText("DEPTH 4").locator("..");
  await expect(depthLabel).toHaveCSS("opacity", "0");

  // Clicking the bench spreads the floors, same as the rail's toggle.
  await page.getByRole("button", { name: "Explode the DOM tree" }).click({ position: { x: 12, y: 12 } }); // empty corner; the middle is a node
  await expect(depthLabel).toHaveCSS("opacity", "1");
  await expect(page.getByRole("button", { name: "Exploded view" })).toHaveAttribute("aria-pressed", "true");
});

test("the DOM build steps drive the tree and readout", async ({ page }) => {
  await page.goto("/fig/dom");
  const tree = (nodes: number) => page.getByRole("group", { name: new RegExp(`DOM tree: ${nodes} nodes`) });
  const reading = (label: string) => page.getByText(label, { exact: true }).locator("xpath=following-sibling::dd");

  await page.getByRole("button", { name: "Tokenize" }).click();
  await expect(reading("Tokens")).toHaveText("15");
  await expect(reading("Nodes")).toHaveText("0");

  await page.getByRole("button", { name: "appendChild()" }).click();
  await expect(tree(11)).toBeVisible();
  await expect(page.getByText(/ul\.appendChild\(li\)/)).toBeVisible();

  await page.getByRole("button", { name: "Forget a tag" }).click();
  await expect(reading("Status")).toHaveText("REPAIRED");
  await expect(page.getByText("</li> auto-closed")).toBeVisible();
});

test("inspecting a DOM node shows its family and how to reach it", async ({ page }) => {
  await page.goto("/fig/dom");
  await page.getByRole("button", { name: "Inspect <ul>" }).click();

  const card = page.getByRole("dialog", { name: "<ul> node" });
  await expect(card.getByText('document.querySelector("ul")')).toBeVisible();
  await expect(card.getByText("<li> <li>")).toBeVisible();

  await page.getByRole("radio", { name: "vibe" }).click();
  await expect(card.getByText("Child of <body>, sibling of <h1>, parent of <li> and <li>.")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
});

test("editing the list rebuilds the tree, repairs included", async ({ page }) => {
  await page.goto("/fig/dom");
  const editor = page.getByRole("textbox", { name: /List markup/ });

  await editor.fill("<ul>\n  <li>Milk</li>\n  <li>Bread</li>\n  <li>Tea</li>\n</ul>");
  await expect(page.getByRole("group", { name: /DOM tree: 11 nodes/ })).toBeVisible();
  await expect(page.getByText(/3 items → 11 nodes/)).toBeVisible();

  await editor.fill("<ul>\n  <li>Milk\n  <li>Bread</li>\n</ul>");
  await expect(page.getByText("</li> auto-closed")).toBeVisible();
  await expect(page.getByText(/1 missing <\/li> closed for you/)).toBeVisible();
});

test("querySelectorAll lights the elements whose class matches", async ({ page }) => {
  await page.goto("/fig/dom");
  const status = page.getByText("Status", { exact: true }).locator("xpath=following-sibling::dd");

  await page.getByRole("button", { name: "querySelectorAll()" }).click();
  await expect(status).toHaveText("1 MATCH");
  await expect(page.getByText(/→ 1 match/)).toBeVisible();

  await page.getByRole("button", { name: "Inspect <li>" }).nth(1).click();
  const card = page.getByRole("dialog", { name: "<li> node" });
  await expect(card.getByText('class="done"')).toBeVisible();
  await expect(card.getByText('document.querySelector(".done")')).toBeVisible();

  await page.getByRole("textbox", { name: /List markup/ }).fill('<ul id="list">\n  <li class="done">Milk</li>\n  <li class="done">Bread</li>\n</ul>');
  await expect(status).toHaveText("2 MATCHES");
});

test("the box model grows one box at a time, and border-box shrinks the content instead", async ({ page }) => {
  await page.goto("/fig/box-model");
  const reading = (label: string) => page.getByText(label, { exact: true }).locator("xpath=following-sibling::dd");
  await expect(reading("Box")).toHaveText("204×134");
  await expect(reading("Footprint")).toHaveText("252×182");

  await page.getByRole("button", { name: "Content box" }).click();
  await expect(reading("Box")).toHaveText("160×90");

  await page.getByRole("button", { name: "border-box" }).click();
  await expect(reading("Box")).toHaveText("160×90");
  await expect(reading("Content")).toHaveText("116×46");
  await expect(page.getByRole("img", { name: /content 116×46, box 160×90/ })).toBeVisible();

  // Clicking the model itself explodes and collapses it, in step with the rail's toggle.
  const padding = page.getByRole("button", { name: "padding 16px" });
  await page.getByRole("button", { name: "Explode the box model" }).click();
  await expect(padding).toBeVisible();
  await expect(page.getByRole("button", { name: "Exploded view" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Collapse the box model" }).click();
  await expect(page.getByRole("button", { name: "Exploded view" })).toHaveAttribute("aria-pressed", "false");
});

// Each figure's turntable: a part that swings when the model turns (a label riding a corner).
const turntables = [
  { path: "/fig/browser", bench: /(Explode|Collapse) the browser/, marker: { role: "button", name: "Pixels" } },
  { path: "/fig/dom", bench: /(Explode|Collapse) the DOM tree/, marker: { text: "DEPTH 0" } },
  { path: "/fig/box-model", bench: /(Explode|Collapse) the box model/, marker: { role: "button", name: "content 160×90" } },
  { path: "/fig/event-loop", bench: /(Explode|Collapse) the event loop/, marker: { text: "callback ready" } },
] as const;

for (const { path, bench: benchName, marker } of turntables) {
  test(`dragging turns ${path} without counting as a click`, async ({ page }) => {
    await page.goto(path);
    const bench = page.getByRole("button", { name: benchName });
    const toggle = page.getByRole("button", { name: "Exploded view" });
    const part = "role" in marker ? page.getByRole(marker.role, { name: marker.name, exact: true }) : page.getByText(marker.text);
    const where = async () => JSON.stringify(await part.boundingBox());

    // Make sure React has hydrated (a click changes state) before the drag, or nothing would be listening.
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    // Scroll and measure only now: the stage sizes itself once it knows its width, and positions are
    // viewport-relative, so any scroll after this would look like movement.
    await bench.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000); // let the explode spring settle so positions are steady
    const home = await where();
    const box = (await bench.boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 30);
    await page.mouse.down();
    await page.mouse.move(box.x + 190, box.y + 30, { steps: 8 });
    await expect.poll(where).not.toBe(home); // turned while held
    await page.mouse.up();

    await expect(toggle).toHaveAttribute("aria-pressed", "true"); // letting go of a drag isn't a click
    await expect.poll(where, { timeout: 5000 }).toBe(home); // and it swings back
  });
}

test("the sidebar opens with every figure named, and folds down to just the numbers", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fig/dom");
  const rail = page.getByRole("complementary", { name: "Figures" });
  const name = rail.getByText("The Box Model", { exact: true }).locator(".."); // the label beside the number

  // Open by default: names show, no hover needed.
  await expect(name).toHaveCSS("opacity", "1");
  expect((await rail.boundingBox())!.width).toBeGreaterThan(200);
  await expect(rail.getByRole("link", { name: /Fig\. 02 · The DOM Tree/ })).toHaveAttribute("aria-current", "page");

  // Folded: only the numbers, and hovering doesn't bring the names back.
  await page.getByRole("button", { name: "Fold the sidebar" }).click();
  await expect.poll(async () => (await rail.boundingBox())!.width).toBeLessThan(80);
  await expect(name).toBeHidden();
  await rail.hover();
  await expect(name).toBeHidden();

  // The fold is remembered, the rail still navigates, and Ctrl+B opens it again.
  await rail.getByRole("link", { name: /Fig\. 03 · The Box Model/ }).click();
  await expect(page).toHaveURL(/\/fig\/box-model$/);
  await page.reload();
  await expect(page.getByRole("button", { name: "Unfold the sidebar" })).toBeVisible();
  await page.keyboard.press("Control+b");
  await expect(page.getByRole("button", { name: "Fold the sidebar" })).toBeVisible();
});

test("unknown addresses get the bench's own 404 page", async ({ page }) => {
  await page.goto("/fig/not-a-figure");
  await expect(page.getByText("404 · no such figure")).toBeVisible();
});

test("the event loop lesson explains what it is, builds the machine up, and checks before it tells", async ({ page }) => {
  await page.goto("/fig/event-loop");
  const lesson = page.getByRole("region", { name: "Lesson" });
  const title = lesson.getByRole("heading", { level: 2 });
  const next = lesson.getByRole("button", { name: "Continue ▸" });
  const code = page.getByRole("region", { name: "The program, step by step" });
  const reading = (label: string) => page.getByText(label, { exact: true }).locator("xpath=following-sibling::dd");
  const machine = (state: RegExp) => expect(page.getByRole("img", { name: state })).toBeAttached();

  await expect(title).toHaveText("What is the event loop?"); // it starts by saying what the thing is
  await next.click();
  await expect(lesson.getByRole("navigation", { name: "Chapters" }).getByRole("button", { name: "The problem" })).toHaveAttribute("aria-current", "step");

  await next.click();
  await next.click();
  await expect(title).toHaveText("Plain code runs right away");
  await expect(code.locator('[aria-current="step"]')).toContainText('console.log("A");');
  await expect(reading("Console")).toHaveText("A");

  await next.click();
  await machine(/Timers: cb B\./); // handed to the browser
  await next.click();
  await expect(title).toHaveText("Finished work waits its turn");
  await machine(/Timers: empty\. Microtask queue: empty\. Task queue: cb B/); // the timer went off: B waits in line

  for (let i = 0; i < 4; i++) await next.click();
  await expect(title).toHaveText("Check: which comes first?");
  await expect(lesson.getByRole("button", { name: "Pick an answer" })).toBeDisabled(); // it asks before it tells
  await lesson.getByRole("button", { name: "B", exact: true }).click();
  await expect(lesson.getByText(/Not quite/)).toBeVisible();

  await next.click();
  await expect(title).toHaveText("Follow-ups go first");
  await machine(/Call stack: cb C\./);
  await next.click();
  await expect(reading("Console")).toHaveText("A D C B");

  // Chapters jump around the story.
  await lesson.getByRole("button", { name: "What it is" }).click();
  await expect(title).toHaveText("What is the event loop?");
});

test("write a program, guess its order, run it on the bench and see where the guess went wrong", async ({ page }) => {
  await page.goto("/fig/event-loop");
  const editor = page.getByRole("textbox", { name: /^Program/ });
  await editor.fill(`setTimeout(() => console.log("T"), 0);\nfetch("/api");`);
  await expect(page.getByText(/Line 2: "fetch/)).toBeVisible(); // says which line it can't run

  await editor.fill(`setTimeout(() => console.log("T"), 0);\nqueueMicrotask(() => console.log("M"));\nconsole.log("S");`);
  for (const v of ["T", "M", "S"]) await page.getByRole("button", { name: `Guess ${v} next` }).click(); // the tempting wrong answer
  await page.getByRole("button", { name: "Run on the bench ▸" }).click();

  const trace = page.getByRole("region", { name: "The program, step by step" });
  await expect(trace.getByText("Your program")).toBeVisible();
  await expect(trace.getByText(/Step 1 of 7/)).toBeVisible();
  const reading = (label: string) => page.getByText(label, { exact: true }).locator("xpath=following-sibling::dd");
  for (let i = 0; i < 6; i++) await trace.getByRole("button", { name: "Next step ▸" }).click();
  await expect(trace.getByLabel("Console: S M T")).toBeVisible();
  await expect(reading("Console")).toHaveText("S M T"); // the HUD follows the reader's program too
  await expect(trace.getByLabel(/Your guess: T M S\. 1 of 3 in the right place/)).toBeVisible();

  // Going back to the lesson leaves the reader's program.
  await page.getByRole("region", { name: "Lesson" }).getByRole("button", { name: "Why it matters" }).click();
  await expect(trace.getByText("Your program")).toHaveCount(0);
  await expect(reading("Console")).toHaveText("A D C B");
});

test("the event loop machine lifts off its tray to show the wiring", async ({ page }) => {
  await page.goto("/fig/event-loop");
  // The stage frame: the bench switch's parent. The concept text names the same parts, so look only here.
  const stage = page.getByRole("button", { name: /(Explode|Collapse) the event loop/ }).locator("..");
  for (const name of ["Call stack", "Web APIs", "Microtask queue", "Task queue", "Event loop"]) {
    await expect(stage.getByText(name, { exact: true })).toBeVisible();
  }
  const route = stage.getByText("callback ready");
  await expect(route).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Exploded view" }).click();
  await expect(route).toHaveCSS("opacity", "1");
});
