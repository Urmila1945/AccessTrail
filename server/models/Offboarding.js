import mongoose from "mongoose";

const offboardingSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["open", "completed"], default: "open" },
    completedAt: { type: Date, default: null },
    note: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Offboarding", offboardingSchema);
