import mongoose from "mongoose";

const ACTIONS = [
  "user_created", "user_updated", "user_deactivated",
  "tool_created", "tool_updated",
  "access_requested", "access_approved", "access_rejected",
  "access_granted", "access_revoked", "access_renewed",
  "offboarding_started", "offboarding_item_revoked", "offboarding_closed",
  "password_changed",
];

const auditLogSchema = new mongoose.Schema(
  {
    action:  { type: String, enum: ACTIONS, required: true },
    // actor: who performed the action (name copied in for permanence)
    actor:      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorName:  { type: String, required: true },
    // subject: the user the action is about (e.g. the requester)
    subject:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    subjectName: { type: String },
    // tool involved, if any
    tool:     { type: mongoose.Schema.Types.ObjectId, ref: "Tool" },
    toolName: { type: String },
    // human-readable summary
    message:  { type: String, required: true },
    // extra structured data (request id, old/new values, etc.)
    meta:     { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    // Disable the version key — audit docs are never updated
    versionKey: false,
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actor: 1 });
auditLogSchema.index({ tool: 1 });

// Append-only: block any update or delete at the model level
auditLogSchema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
  throw new Error("Audit logs are immutable — updates are not allowed");
});
auditLogSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
  throw new Error("Audit logs are immutable — deletes are not allowed");
});

export default mongoose.model("AuditLog", auditLogSchema);
