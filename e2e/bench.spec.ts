import { expect, test } from "@playwright/test";

// Smoke tests for the teaching loop: build, explode, inspect, edit, navigate.

test("home opens the first figure", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fig\/browser$/);
  await expect(page.getByRole("heading", { name: /The Browser Chassis/ })).toBeVisible();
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

  await page.getByRole("button", { name: "Exploded view" }).click();
  await expect(depthLabel).toHaveCSS("opacity", "1");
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

test("unknown addresses get the bench's own 404 page", async ({ page }) => {
  await page.goto("/fig/not-a-figure");
  await expect(page.getByText("404 · no such figure")).toBeVisible();
});

test("unbuilt figures point back to the first one", async ({ page }) => {
  await page.goto("/fig/box-model");
  await expect(page.getByText("On the drawing board")).toBeVisible();
  await page.getByRole("link", { name: /Open Fig. 01/ }).click();
  await expect(page).toHaveURL(/\/fig\/browser$/);
});
