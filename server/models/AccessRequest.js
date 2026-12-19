import mongoose from "mongoose";

const renewalSchema = new mongoose.Schema(
  {
    // snapshot of the previous end date before this renewal
    previousEndDate: { type: Date, required: true },
    newEndDate:      { type: Date, required: true },
    renewedBy:       { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    renewedAt:       { type: Date, default: Date.now },
  },
  { _id: false }
);

const accessRequestSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tool:      { type: mongoose.Schema.Types.ObjectId, ref: "Tool", required: true },
    reason:    { type: String, required: true, minlength: 10 },
    // Calendar end date — stored as UTC midnight
    endDate:   { type: Date, required: true },
    status: {
      type: String,
      enum: ["requested", "approved", "rejected", "granted", "revoked"],
      default: "requested",
    },
    // true only while status is "granted" — used by the partial unique index
    isActive:       { type: Boolean, default: false },
    decidedBy:      { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    grantedAt:      { type: Date, default: null },
    revokedAt:      { type: Date, default: null },
    rejectionReason:{ type: String, default: null },
    renewals:       { type: [renewalSchema], default: [] },
    notes:          { type: String, default: "" },
  },
  { timestamps: true }
);

// Fast lookups for the approval inbox and my-access view
accessRequestSchema.index({ tool: 1, status: 1 });
accessRequestSchema.index({ user: 1, status: 1 });
accessRequestSchema.index({ endDate: 1 });

// Enforce: only one active (granted) access per user+tool at the DB level.
// partialFilterExpression limits the index to documents where isActive is true.
accessRequestSchema.index(
  { user: 1, tool: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

export default mongoose.model("AccessRequest", accessRequestSchema);
