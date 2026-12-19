/**
 * Seed script — wipes and re-inserts a deterministic dataset.
 * Run from server/: node --env-file=../.env seed/seed.js
 * Refuses to run in production.
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt   from "bcryptjs";

import User          from "../models/User.js";
import Tool          from "../models/Tool.js";
import AccessRequest from "../models/AccessRequest.js";
import Offboarding   from "../models/Offboarding.js";
import AuditLog      from "../models/AuditLog.js";

if (process.env.NODE_ENV === "production") {
  console.error("Seed refused: NODE_ENV is production");
  process.exit(1);
}

const hash = (pw) => bcrypt.hashSync(pw, 10);
const days = (n) => new Date(Date.now() + n * 86_400_000);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Wiping collections…");

  // Drop collections directly to bypass immutability guards
  const db = mongoose.connection.db;
  const cols = await db.listCollections().toArray();
  const names = cols.map(c => c.name);
  for (const col of ["accessrequests","offboardings","auditlogs","tools","users"]) {
    if (names.includes(col)) await db.collection(col).drop();
  }

  // ── Users ──────────────────────────────────────────────────────────────────
  const [admin, urmila, meera, riya, dev, priya] = await User.insertMany([
    { name: "Admin User",    email: "admin@accesstrail.dev",  passwordHash: hash("Admin@123"),  role: "admin",    department: "IT" },
    { name: "Urmila Sharma", email: "urmila@accesstrail.dev", passwordHash: hash("Urmila@123"), role: "owner",    department: "Infrastructure" },
    { name: "Meera Nair",    email: "meera@accesstrail.dev",  passwordHash: hash("Meera@123"),  role: "owner",    department: "Engineering" },
    { name: "Riya Patel",   email: "riya@accesstrail.dev",  passwordHash: hash("Riya@123"),   role: "employee", department: "Design" },
    { name: "Dev Kumar",    email: "dev@accesstrail.dev",   passwordHash: hash("Dev@123"),    role: "employee", department: "Engineering" },
    { name: "Priya Singh",  email: "priya@accesstrail.dev", passwordHash: hash("Priya@123"),  role: "employee", department: "Marketing" },
  ]);

  // ── Tools ──────────────────────────────────────────────────────────────────
  // Tool.name has a case-insensitive unique index; owner references User._id
  const [postgres, aws, github, figma, slack] = await Tool.insertMany([
    { name: "PostgreSQL Production", description: "Primary production database cluster.",      owner: urmila._id },
    { name: "AWS Console",           description: "AWS management console — prod account.",    owner: urmila._id },
    { name: "GitHub Organisation",   description: "Source code repositories.",                 owner: meera._id },
    { name: "Figma Workspace",       description: "Design system and product mockups.",        owner: meera._id },
    { name: "Slack Workspace",       description: "Company-wide messaging and notifications.", owner: meera._id },
  ]);

  // ── Access Requests ────────────────────────────────────────────────────────
  // isActive must be true only for status === "granted" (partial unique index)
  await AccessRequest.insertMany([
    // 1. Riya → Figma: GRANTED, expires in 4 days (expiring soon)
    {
      user:      riya._id,
      tool:      figma._id,
      reason:    "Need Figma access to work on the onboarding redesign project.",
      status:    "granted",
      isActive:  true,
      decidedBy: meera._id,
      endDate:   days(4),
      grantedAt: days(-10),
    },

    // 2. Riya → GitHub: GRANTED, end date in the past → OVERDUE
    {
      user:      riya._id,
      tool:      github._id,
      reason:    "Require GitHub access to submit pull requests for the intern project.",
      status:    "granted",
      isActive:  true,
      decidedBy: meera._id,
      endDate:   days(-3),
      grantedAt: days(-30),
    },

    // 3. Dev → AWS: APPROVED (waiting to be granted)
    {
      user:      dev._id,
      tool:      aws._id,
      reason:    "Need AWS Console access to set up the staging environment for the new service.",
      status:    "approved",
      isActive:  false,
      decidedBy: urmila._id,
      endDate:   days(30),
    },

    // 4. Dev → PostgreSQL: REQUESTED (pending approval)
    {
      user:    dev._id,
      tool:    postgres._id,
      reason:  "Need read access to PostgreSQL to debug a data pipeline issue in production.",
      status:  "requested",
      isActive: false,
      endDate: days(14),
    },

    // 5. Riya → AWS: REJECTED
    {
      user:            riya._id,
      tool:            aws._id,
      reason:          "Requesting AWS access to review cloud cost dashboards for intern report.",
      status:          "rejected",
      isActive:        false,
      decidedBy:       urmila._id,
      endDate:         days(30),
      rejectionReason: "Interns do not have access to the production AWS account.",
    },

    // 6. Priya → Slack: GRANTED, expires in 60 days (healthy)
    {
      user:      priya._id,
      tool:      slack._id,
      reason:    "Need Slack access for cross-team communication on the Q3 campaign.",
      status:    "granted",
      isActive:  true,
      decidedBy: meera._id,
      endDate:   days(60),
      grantedAt: days(-5),
    },
  ]);

  // ── Audit log ──────────────────────────────────────────────────────────────
  // Use the correct AuditLog schema fields: action, actor, actorName, message
  await AuditLog.insertMany([
    { action: "user_created",  actor: admin._id, actorName: admin.name, subject: urmila._id, subjectName: urmila.name, message: `${admin.name} created user ${urmila.name} with role owner` },
    { action: "user_created",  actor: admin._id, actorName: admin.name, subject: meera._id, subjectName: meera.name, message: `${admin.name} created user ${meera.name} with role owner` },
    { action: "user_created",  actor: admin._id, actorName: admin.name, subject: riya._id,  subjectName: riya.name,  message: `${admin.name} created user ${riya.name} with role employee` },
    { action: "user_created",  actor: admin._id, actorName: admin.name, subject: dev._id,   subjectName: dev.name,   message: `${admin.name} created user ${dev.name} with role employee` },
    { action: "user_created",  actor: admin._id, actorName: admin.name, subject: priya._id, subjectName: priya.name, message: `${admin.name} created user ${priya.name} with role employee` },
    { action: "tool_created",  actor: admin._id, actorName: admin.name, tool: postgres._id, toolName: postgres.name, message: `${admin.name} created tool "${postgres.name}"` },
    { action: "tool_created",  actor: admin._id, actorName: admin.name, tool: aws._id,      toolName: aws.name,      message: `${admin.name} created tool "${aws.name}"` },
    { action: "tool_created",  actor: admin._id, actorName: admin.name, tool: github._id,   toolName: github.name,   message: `${admin.name} created tool "${github.name}"` },
    { action: "tool_created",  actor: admin._id, actorName: admin.name, tool: figma._id,    toolName: figma.name,    message: `${admin.name} created tool "${figma.name}"` },
    { action: "tool_created",  actor: admin._id, actorName: admin.name, tool: slack._id,    toolName: slack.name,    message: `${admin.name} created tool "${slack.name}"` },
    { action: "access_requested", actor: riya._id,  actorName: riya.name,  subject: riya._id,  subjectName: riya.name,  tool: figma._id,    toolName: figma.name,    message: `${riya.name} requested access to "${figma.name}"` },
    { action: "access_granted",   actor: meera._id, actorName: meera.name, subject: riya._id,  subjectName: riya.name,  tool: figma._id,    toolName: figma.name,    message: `${meera.name} granted ${riya.name} access to "${figma.name}"` },
    { action: "access_requested", actor: riya._id,  actorName: riya.name,  subject: riya._id,  subjectName: riya.name,  tool: github._id,   toolName: github.name,   message: `${riya.name} requested access to "${github.name}"` },
    { action: "access_granted",   actor: meera._id, actorName: meera.name, subject: riya._id,  subjectName: riya.name,  tool: github._id,   toolName: github.name,   message: `${meera.name} granted ${riya.name} access to "${github.name}"` },
    { action: "access_rejected",  actor: urmila._id, actorName: urmila.name, subject: riya._id,  subjectName: riya.name,  tool: aws._id,      toolName: aws.name,      message: `${urmila.name} rejected ${riya.name}'s request for "${aws.name}"` },
  ]);

  console.log("\n✅  Seed complete.\n");
  console.log("  admin@accesstrail.dev  / Admin@123   (admin)");
  console.log("  urmila@accesstrail.dev / Urmila@123  (owner: PostgreSQL, AWS)");
  console.log("  meera@accesstrail.dev  / Meera@123   (owner: GitHub, Figma, Slack)");
  console.log("  riya@accesstrail.dev   / Riya@123    (employee — has expiring + overdue access)");
  console.log("  dev@accesstrail.dev    / Dev@123     (employee — has pending requests)");
  console.log("  priya@accesstrail.dev  / Priya@123   (employee — healthy access)\n");

  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
