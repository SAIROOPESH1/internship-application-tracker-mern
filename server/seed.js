import { connect, disconnect } from "./database.js";
import { seedIfEmpty } from "./samples.js";
try {
  await connect();
  console.log("Samples inserted:", await seedIfEmpty());
} finally {
  await disconnect();
}
