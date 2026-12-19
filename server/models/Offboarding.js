import mongoose from "mongoose";

// Each item is a snapshot of a granted access at the time offboarding started.
// We copy names in so the record stays readable even if the tool is later deleted.
const itemSchema = new mongoose.Schema(
  {
    accessRequest: { type: mongoose.Schema.Types.ObjectId, ref: "AccessRequest" },
    toolName:      { type: String },   // copied at snapshot time
    revokedAt:     { type: Date, default: null },
    revokedBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { _id: false }
);

const offboardingSchema = new mongoose.Schema(
  {
    employee:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    startedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status:    { type: String, enum: ["open", "closed"], default: "open" },
    // Checklist snapshot — built when offboarding starts
    items:     { type: [itemSchema], default: [] },
    closedAt:  { type: Date, default: null },
    notes:     { type: String, default: "" },
  },
  { timestamps: true }
);

// Only one open offboarding per employee at a time
offboardingSchema.index(
  { employee: 1 },
  { unique: true, partialFilterExpression: { status: "open" } }
);

export default mongoose.model("Offboarding", offboardingSchema);
