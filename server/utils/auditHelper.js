import AuditLog from "../models/AuditLog.js";

const writeAudit = (actor, action, targetType, targetId, meta = {}) =>
  AuditLog.create({ actor, action, targetType, targetId, meta });

export default writeAudit;
