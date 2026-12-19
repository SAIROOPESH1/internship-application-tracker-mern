import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import app from "../app.js";
import Application from "../models/Application.js";
import { seedIfEmpty } from "../samples.js";
import { dayOffset } from "../../shared/application.js";

let db;
before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
});
beforeEach(() => Application.deleteMany({}).exec());
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});
const api = request(app);
const url = "/api/applications";
const sample = {
  company: " Atlas ",
  role: "Intern",
  deadline: dayOffset(2),
  status: "Saved",
};

test("health, create, list, replace, delete and missing document", async () => {
  await api.get("/api/health").expect(200, { status: "ok" });
  const { body } = await api.post(url).send(sample).expect(201);
  assert.equal(body.company, "Atlas");
  assert.deepEqual((await api.get(url).expect(200)).body, [body]);
  const path = url + "/" + body._id;
  const changed = await api
    .put(path)
    .send({ ...sample, status: "Offer", notes: "Review" })
    .expect(200);
  assert.equal(changed.body.status, "Offer");
  assert.equal((await api.get(url)).body[0].notes, "Review");
  await api.delete(path).expect(204);
  await api.get(url).expect(200, []);
  await api.delete(path).expect(404);
  await api.put(path).send(sample).expect(404);
});
test("invalid input, ids, filters, malformed JSON and unknown routes", async () => {
  for (const invalid of [
    { company: " " },
    { role: "" },
    { deadline: "2026-02-30" },
    { link: "javascript:alert(1)" },
    { status: "New" },
    { appliedDate: "yesterday" },
    { extra: true },
  ]) {
    const { body } = await api
      .post(url)
      .send({ ...sample, ...invalid })
      .expect(400);
    assert.ok(body.fields);
  }
  await api.post(url).type("json").send("{").expect(400);
  await api.delete(url + "/bad").expect(400);
  await api.get(url + "?status=BAD").expect(400);
  await api.get("/missing").expect(404);
  await api.get(url).expect(200, []);
});
test("seed, literal search, combined filters and both orders", async () => {
  assert.equal(await seedIfEmpty(), 5);
  assert.equal(await seedIfEmpty(), 0);
  const all = (await api.get(url)).body;
  assert.equal(all.length, 5);
  assert.deepEqual(
    (await api.get(url + "?sort=desc")).body,
    all.slice().reverse(),
  );
  assert.equal((await api.get(url + "?search=STRI")).body[0].company, "Stripe");
  assert.equal(
    (await api.get(url + "?search=engineer&status=Applied")).body[0].company,
    "Figma",
  );
  await api.get(url + "?search=.*").expect(200, []);
});
test("seven UTC days include today and day six, exclude closed stages", async () => {
  for (const [day, status] of [
    [-1, "Applied"],
    [0, "Assessment"],
    [6, "Interview"],
    [7, "Saved"],
    [2, "Rejected"],
    [3, "Offer"],
  ])
    await api
      .post(url)
      .send({ ...sample, deadline: dayOffset(day), status })
      .expect(201);
  await api
    .get(url + "/stats")
    .expect(200, { total: 6, upcoming: 2, assessments: 1, interviews: 1 });
});
