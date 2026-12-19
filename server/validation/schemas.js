import { z } from "zod";

// UTC midnight from "YYYY-MM-DD"
const utcDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .transform((s) => new Date(s + "T00:00:00.000Z"));

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

const todayUTC = () => new Date(new Date().toISOString().split("T")[0] + "T00:00:00.000Z");
const maxUTC   = () => { const d = todayUTC(); d.setUTCDate(d.getUTCDate() + 365); return d; };

// ── Auth ──────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8, "New password must be at least 8 characters"),
});

// ── Users ─────────────────────────────────────────────────────────────────────
export const createUserSchema = z.object({
  name:       z.string().min(2),
  email:      z.string().email(),
  password:   z.string().min(8),
  role:       z.enum(["admin", "owner", "employee"]),
  department: z.string().optional(),
});

export const updateUserSchema = z.object({
  name:       z.string().min(2).optional(),
  role:       z.enum(["admin", "owner", "employee"]).optional(),
  department: z.string().optional(),
});

// ── Tools ─────────────────────────────────────────────────────────────────────
export const createToolSchema = z.object({
  name:        z.string().min(2),
  description: z.string().optional(),
  owner:       objectId,
});

export const updateToolSchema = z.object({
  name:        z.string().min(2).optional(),
  description: z.string().optional(),
  owner:       objectId.optional(),
});

// ── Access requests ───────────────────────────────────────────────────────────
export const createRequestSchema = z.object({
  tool:    objectId,
  reason:  z.string().min(10, "Reason must be at least 10 characters"),
  endDate: utcDate
    .refine((d) => d >= todayUTC(), "End date must be today or later")
    .refine((d) => d <= maxUTC(),   "End date cannot be more than 365 days ahead"),
});

export const rejectSchema = z.object({
  rejectionReason: z.string().min(5, "Rejection reason must be at least 5 characters"),
});

export const renewSchema = z.object({
  newEndDate: utcDate.refine((d) => d > todayUTC(), "New end date must be in the future"),
});

// ── Offboarding ───────────────────────────────────────────────────────────────
export const startOffboardingSchema = z.object({
  employeeId: objectId,
  notes:      z.string().optional(),
});

export const closeOffboardingSchema = z.object({
  notes: z.string().optional(),
});

// ── Audit query ───────────────────────────────────────────────────────────────
export const auditQuerySchema = z.object({
  action: z.string().optional(),
  actor:  objectId.optional(),
  person: objectId.optional(),
  tool:   objectId.optional(),
  from:   z.string().optional(),
  to:     z.string().optional(),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
}).partial();
