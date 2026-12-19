import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: {
      type: String,
      enum: [
        "user_created",
        "tool_created",
        "request_created",
        "approved",
        "rejected",
        "granted",
        "revoked",
        "renewed",
        "offboarding_started",
        "item_revoked",
        "offboarding_completed",
        "force_completed",
      ],
      required: true,
    },
    targetType: { type: String }, // e.g. "AccessRequest", "User", "Offboarding"
    targetId: { type: mongoose.Schema.Types.ObjectId },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

// Index for time-range filtering on the audit log page
auditLogSchema.index({ createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);
