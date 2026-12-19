import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

let instance;
export async function connect(uri = process.env.MONGODB_URI) {
  if (!uri) {
    const dbPath = resolve(".data/mongodb");
    await mkdir(dbPath, { recursive: true });
    instance = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: "wiredTiger", ip: "127.0.0.1" },
    });
    uri = instance.getUri("internship_tracker");
  }
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    autoCreate: false,
    autoIndex: false,
  });
}
export async function disconnect() {
  await mongoose.disconnect();
  await instance?.stop({ doCleanup: false });
}
