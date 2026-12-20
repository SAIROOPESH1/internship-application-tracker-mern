import { test, expect } from "@playwright/test";
import { createServer } from "vite";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { once } from "node:events";
import app from "../server/app.js";
import { seedIfEmpty } from "../server/samples.js";
import { dayOffset } from "../shared/application.js";

let mongo, web, api;
test.beforeAll(async () => {
  test.setTimeout(600000);
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await seedIfEmpty();
  api = app.listen(0, "127.0.0.1");
  await once(api, "listening");
  web = await createServer({
    root: "client",
    server: {
      port: 5188,
      proxy: { "/api": "http://127.0.0.1:" + api.address().port },
    },
  });
  await web.listen();
});
test.afterAll(async () => {
  await web?.close();
  api?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});
test("dashboard, sorting, search, filters and full CRUD", async ({ page }) => {
  const errors = [];
  let statsRequests = 0;
  page.on("request", (req) => {
    if (req.url().endsWith("/api/applications/stats")) statsRequests++;
  });
  const writes = [];
  page.on("response", (res) => {
    const method = res.request().method();
    if (method !== "GET" && res.url().includes("/api/applications"))
      writes.push([method, res.status()]);
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(web.resolvedUrls.local[0]);
  const names = page.locator(".name");
  const counts = page.locator(".card strong");
  await expect(counts).toHaveText(["5", "3", "1", "1"], { timeout: 30000 });
  await expect(names.first()).toHaveText("Stripe");
  await expect(page.locator(".urgency")).toHaveText([
    "Due tomorrow",
    "Due in 3 days",
    "Due in 6 days",
  ]);
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/dashboard.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  if (process.env.CAPTURE) await page.screenshot({ path: "docs/mobile.png" });
  await page.getByLabel("Toggle dark mode").click();
  await expect(page.locator(".dark .urgency").first()).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "test-results/mobile-dark.png" });
  await page.getByLabel("Sort by deadline").selectOption("desc");
  await expect(names.first()).toHaveText("Dropbox");
  await page.getByLabel("Filter by status").selectOption("Interview");
  await expect(names).toHaveText(["Spotify"]);
  const search = page.getByLabel("Search company or role");
  await search.fill("design");
  await expect(page.getByText("Clear filters")).toBeVisible();
  expect(statsRequests).toBe(1);
  await page.getByText("Clear filters").click();
  await expect(names).toHaveCount(5);
  await page.getByRole("button", { name: "Add application" }).click();
  const form = page.getByRole("dialog");
  await form.getByText("Add application", { exact: true }).last().click();
  await expect(form.getByText("Company is required")).toBeVisible();
  await form.getByLabel("Company").fill("Nova");
  await form.getByLabel("Role").fill("Cloud Intern");
  await form.getByLabel("Deadline").fill(dayOffset(1));
  await form.getByLabel("Status").selectOption("Assessment");
  await form.getByLabel("Applied date").fill(dayOffset(1));
  await form.getByRole("button", { name: "Add application" }).click();
  await expect(form.getByText(/cannot be in the future/)).toBeVisible();
  expect(writes).toEqual([]);
  await form.getByLabel("Applied date").fill(dayOffset());
  await form.getByRole("button", { name: "Add application" }).click();
  await expect(counts).toHaveText(["6", "4", "2", "1"]);
  expect(statsRequests).toBe(2);
  await expect(names).toHaveCount(6);
  await search.fill("cloud");
  await expect(names).toHaveText(["Nova"]);
  await page.getByLabel("Edit Nova").click();
  await form.getByLabel("Status").selectOption("Interview");
  await form.getByLabel("Notes").fill("Bring portfolio");
  await form.getByText("Save changes").click();
  await expect(counts).toHaveText(["6", "4", "1", "2"]);
  expect(statsRequests).toBe(3);
  await expect(page.locator(".pill")).toHaveText("Interview");
  await page.reload();
  await search.fill("nova");
  await expect(names).toHaveText(["Nova"]);
  await page.getByText("Nova", { exact: true }).click();
  await expect(form.getByLabel("Notes")).toHaveValue("Bring portfolio");
  await form.getByText("Cancel").click();
  await page.getByLabel("Delete Nova").click();
  await form.getByRole("button", { name: "Delete" }).click();
  await expect(counts).toHaveText(["5", "3", "1", "1"]);
  await expect(page.getByText("No matching applications")).toBeVisible();
  expect(statsRequests).toBe(5); // load, create, edit, reload, delete
  expect(writes).toEqual([
    ["POST", 201],
    ["PUT", 200],
    ["DELETE", 204],
  ]);
  expect(errors).toEqual([]);
});

test("summary failure leaves the list usable and retries independently", async ({
  page,
}) => {
  let lists = 0;
  page.on("request", (req) => {
    if (req.url().includes("/api/applications?")) lists++;
  });
  await page.route(
    "**/api/applications/stats",
    (route) => route.fulfill({ status: 503, json: { message: "Unavailable" } }),
    { times: 1 },
  );
  await page.goto(web.resolvedUrls.local[0]);
  await expect(page.locator(".name")).toHaveCount(5);
  await page.getByRole("button", { name: "Retry summary" }).click();
  await expect(page.locator(".card strong")).toHaveText(["5", "3", "1", "1"]);
  expect(lists).toBe(1);
});

test("a delayed search cannot replace newer results", async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/api/applications?search=Stripe*", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto(web.resolvedUrls.local[0]);
  await expect(page.locator(".name")).toHaveCount(5);
  const search = page.getByLabel("Search company or role");
  const first = page.waitForRequest("**/api/applications?search=Stripe*");
  await search.fill("Stripe");
  await first;
  await search.fill("Notion");
  await expect(page.locator(".name")).toHaveText(["Notion"]);
  const late = page.waitForResponse("**/api/applications?search=Stripe*");
  release();
  await (await late).finished();
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
  await expect(page.locator(".name")).toHaveText(["Notion"]);
});
