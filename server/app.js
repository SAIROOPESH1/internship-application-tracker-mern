import express from "express";
import mongoose from "mongoose";
import applications from "./routes/applications.js";
import { errors, notFound } from "./middleware/errors.js";
const app = express();
app.use(express.json({ limit: "32kb" }));
app.get("/api/health", (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});
app.use("/api/applications", applications);
app.use(notFound, errors);
export default app;
