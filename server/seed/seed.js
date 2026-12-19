/**
 * Run: node --env-file=.env seed/seed.js  (from server/)
 * Wipes the 5 collections and re-inserts a deterministic dataset.
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Tool from "../models/Tool.js";
import AccessRequest from "../models/AccessRequest.js";
import Offboarding from "../models/Offboarding.js";
import AuditLog from "../models/AuditLog.js";

const hash = (pw) => bcrypt.hashSync(pw, 10);

const now = new Date();
const daysFromNow = (d) => new Date(now.getTime() + d * 86_400_000);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Wiping collections…");

  await Promise.all([
    User.deleteMany(),
    Tool.deleteMany(),
    AccessRequest.deleteMany(),
    Offboarding.deleteMany(),
    AuditLog.deleteMany(),
  ]);

  // ── Users ────────────────────────────────────────────────────────────────
  const [admin, arjun, meera, riya, dev] = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@accesstrail.dev",
      passwordHash: hash("Admin@123"),
      role: "admin",
      department: "IT",
    },
    {
      name: "Arjun Sharma",
      email: "arjun@accesstrail.dev",
      passwordHash: hash("Arjun@123"),
      role: "owner",
      department: "Infrastructure",
    },
    {
      name: "Meera Nair",
      email: "meera@accesstrail.dev",
      passwordHash: hash("Meera@123"),
      role: "owner",
      department: "Engineering",
    },
    {
      name: "Riya Patel",
      email: "riya@accesstrail.dev",
      passwordHash: hash("Riya@123"),
      role: "employee",
      department: "Design",
    },
    {
      name: "Dev Kumar",
      email: "dev@accesstrail.dev",
      passwordHash: hash("Dev@123"),
      role: "employee",
      department: "Engineering",
    },
  ]);

  // ── Tools ─────────────────────────────────────────────────────────────────
  const [postgres, aws, github, figma] = await Tool.insertMany([
    {
      name: "PostgreSQL Production",
      category: "database",
      description: "Primary production database cluster.",
      ownerUser: arjun._id,
    },
    {
      name: "AWS Console",
      category: "cloud",
      description: "AWS management console — prod account.",
      ownerUser: arjun._id,
    },
    {
      name: "GitHub Organisation",
      category: "repo",
      description: "Source code repositories.",
      ownerUser: meera._id,
    },
    {
      name: "Figma Workspace",
      category: "design",
      description: "Design system and product mockups.",
      ownerUser: meera._id,
    },
  ]);

  // ── Access Requests ───────────────────────────────────────────────────────
  // Helper to build a statusHistory entry
  const hist = (status, by, note) => ({ status, at: new Date(), by, note });

  await AccessRequest.insertMany([
    // 1. Riya → Figma: GRANTED, expires in 3 days (expiring-soon)
    {
      requester: riya._id,
      tool: figma._id,
      reason: "Need Figma access to work on the onboarding redesign project.",
      status: "granted",
      approver: meera._id,
      startDate: daysFromNow(-10),
      endDate: daysFromNow(3),
      grantedAt: daysFromNow(-9),
      statusHistory: [
        hist("requested", riya._id),
        hist("approved", meera._id, "Approved for onboarding project."),
        hist("granted", meera._id),
      ],
    },

    // 2. Riya → GitHub: GRANTED, endDate in the past → OVERDUE
    {
      requester: riya._id,
      tool: github._id,
      reason: "Require GitHub access to submit pull requests for the intern project.",
      status: "granted",
      approver: meera._id,
      startDate: daysFromNow(-30),
      endDate: daysFromNow(-2), // already past → overdue
      grantedAt: daysFromNow(-29),
      statusHistory: [
        hist("requested", riya._id),
        hist("approved", meera._id),
        hist("granted", meera._id),
      ],
    },

    // 3. Dev → AWS: APPROVED (waiting to be granted)
    {
      requester: dev._id,
      tool: aws._id,
      reason: "Need AWS Console access to set up the staging environment for the new service.",
      status: "approved",
      approver: arjun._id,
      startDate: daysFromNow(0),
      endDate: daysFromNow(30),
      statusHistory: [
        hist("requested", dev._id),
        hist("approved", arjun._id, "Staging access approved."),
      ],
    },

    // 4. Dev → PostgreSQL: REQUESTED (pending approval)
    {
      requester: dev._id,
      tool: postgres._id,
      reason: "Need read access to PostgreSQL to debug a data pipeline issue in production.",
      status: "requested",
      startDate: daysFromNow(0),
      endDate: daysFromNow(14),
      statusHistory: [hist("requested", dev._id)],
    },

    // 5. Riya → AWS: REJECTED
    {
      requester: riya._id,
      tool: aws._id,
      reason: "Requesting AWS access to review cloud cost dashboards for intern report.",
      status: "rejected",
      approver: arjun._id,
      rejectionReason: "Interns do not have access to the production AWS account.",
      statusHistory: [
        hist("requested", riya._id),
        hist("rejected", arjun._id, "Interns do not have access to the production AWS account."),
      ],
    },
  ]);

  // ── Audit log entries (mirrors the request history above) ─────────────────
  await AuditLog.insertMany([
    { actor: admin._id, action: "user_created", targetType: "User", targetId: arjun._id, meta: { name: arjun.name } },
    { actor: admin._id, action: "user_created", targetType: "User", targetId: meera._id, meta: { name: meera.name } },
    { actor: admin._id, action: "user_created", targetType: "User", targetId: riya._id,  meta: { name: riya.name } },
    { actor: admin._id, action: "user_created", targetType: "User", targetId: dev._id,   meta: { name: dev.name } },
    { actor: admin._id, action: "tool_created", targetType: "Tool", targetId: postgres._id, meta: { name: postgres.name } },
    { actor: admin._id, action: "tool_created", targetType: "Tool", targetId: aws._id,      meta: { name: aws.name } },
    { actor: admin._id, action: "tool_created", targetType: "Tool", targetId: github._id,   meta: { name: github.name } },
    { actor: admin._id, action: "tool_created", targetType: "Tool", targetId: figma._id,    meta: { name: figma.name } },
  ]);

  console.log("✅ Seed complete.");
  console.log("   admin@accesstrail.dev  / Admin@123");
  console.log("   arjun@accesstrail.dev  / Arjun@123  (owner: PostgreSQL, AWS)");
  console.log("   meera@accesstrail.dev  / Meera@123  (owner: GitHub, Figma)");
  console.log("   riya@accesstrail.dev   / Riya@123   (employee — intern leaving)");
  console.log("   dev@accesstrail.dev    / Dev@123    (employee)");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
