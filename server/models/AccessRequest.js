import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    at: { type: Date, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    note: { type: String },
  },
  { _id: false }
);

const accessRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tool: { type: mongoose.Schema.Types.ObjectId, ref: "Tool", required: true },
    reason: { type: String, required: true, minlength: 20 },
    status: {
      type: String,
      enum: ["requested", "approved", "rejected", "granted", "revoked"],
      default: "requested",
    },
    approver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    rejectionReason: { type: String, default: null },
    startDate: { type: Date },
    endDate: { type: Date },
    grantedAt: { type: Date },
    revokedAt: { type: Date },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

// Compound indexes for common query patterns
accessRequestSchema.index({ tool: 1, status: 1 });       // owner approval inbox
accessRequestSchema.index({ requester: 1, status: 1 });  // employee my-access view
accessRequestSchema.index({ endDate: 1 });                // expiry/overdue scans

export default mongoose.model("AccessRequest", accessRequestSchema);
