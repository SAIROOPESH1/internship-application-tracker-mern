import mongoose from "mongoose";
import { statuses } from "../../shared/application.js";

const schema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    location: String,
    stipend: String,
    appliedDate: String,
    deadline: { type: String, required: true, index: true },
    status: { type: String, enum: statuses, required: true },
    link: String,
    notes: String,
  },
  { timestamps: true, versionKey: false },
);
export default mongoose.model("Application", schema);
