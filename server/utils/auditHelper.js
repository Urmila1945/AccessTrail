import AuditLog from "../models/AuditLog.js";

/**
 * Write an immutable audit entry.
 * Names are copied in so the log stays readable even if users/tools are deleted.
 *
 * @param {object} opts
 * @param {string} opts.action   - one of the ACTIONS enum values
 * @param {object} opts.actor    - full User doc (needs _id and name)
 * @param {string} opts.message  - human-readable summary
 * @param {object} [opts.subject]  - User doc the action is about
 * @param {object} [opts.tool]     - Tool doc involved
 * @param {object} [opts.meta]     - any extra structured data
 */
const writeAudit = ({ action, actor, message, subject, tool, meta = {} }) =>
  AuditLog.create({
    action,
    actor:       actor?._id,
    actorName:   actor?.name || "System",
    subject:     subject?._id,
    subjectName: subject?.name,
    tool:        tool?._id,
    toolName:    tool?.name,
    message,
    meta,
  });

export default writeAudit;
