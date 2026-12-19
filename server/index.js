import app from "./app.js";
import { connect, disconnect } from "./database.js";
import { seedIfEmpty } from "./samples.js";
import Application from "./models/Application.js";
const port = Number(process.env.PORT || 4000);
try {
  await connect();
  // Collection existence distinguishes a new database from a deliberately emptied one.
  const existing = await Application.db.db
    .listCollections({ name: Application.collection.name })
    .hasNext();
  if (!existing && process.env.AUTO_SEED !== "false") await seedIfEmpty();
  await Application.createIndexes();
  const server = app.listen(port, "127.0.0.1", async (error) => {
    if (error) {
      console.error(error.code);
      await disconnect();
      process.exitCode = 1;
      return;
    }
    console.log("API ready at http://127.0.0.1:" + port);
  });
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, () => server.close(() => disconnect()));
} catch (error) {
  console.error(
    "Database startup failed. Check MongoDB configuration or binary download.",
    error.code || error.name,
  );
  await disconnect();
  process.exitCode = 1;
}
