import Application from "../models/Application.js";
import {
  applicationSchema,
  statuses,
  dayOffset,
} from "../../shared/application.js";
import { z } from "zod";

const querySchema = z.object({
  search: z.string().trim().max(100).default(""),
  status: z.enum(statuses).optional(),
  sort: z.enum(["asc", "desc"]).default("asc"),
});
export async function list(req, res) {
  const { search, status, sort } = querySchema.parse(req.query);
  const filter = status ? { status } : {};
  if (search) {
    const pattern = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [{ company: pattern }, { role: pattern }];
  }
  res.json(
    await Application.find(filter)
      .sort({ deadline: sort === "asc" ? 1 : -1, _id: -1 })
      .lean(),
  );
}
export async function create(req, res) {
  res
    .status(201)
    .json(await Application.create(applicationSchema.parse(req.body)));
}
export async function update(req, res) {
  const doc = await Application.findByIdAndUpdate(
    req.params.id,
    applicationSchema.parse(req.body),
    { returnDocument: "after", runValidators: true },
  );
  if (!doc) return res.status(404).json({ message: "Application not found" });
  res.json(doc);
}
export async function remove(req, res) {
  if (!(await Application.findByIdAndDelete(req.params.id)))
    return res.status(404).json({ message: "Application not found" });
  res.status(204).end();
}
export async function stats(req, res) {
  const now = new Date();
  const [total, upcoming, assessments, interviews] = await Promise.all([
    Application.countDocuments(),
    Application.countDocuments({
      deadline: { $gte: dayOffset(0, now), $lt: dayOffset(7, now) },
      status: { $nin: ["Rejected", "Offer"] },
    }),
    Application.countDocuments({ status: "Assessment" }),
    Application.countDocuments({ status: "Interview" }),
  ]);
  res.json({ total, upcoming, assessments, interviews });
}
