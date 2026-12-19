import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ["admin", "owner", "employee"], required: true },
    department:   { type: String, trim: true, default: "" },
    // "active" → normal, "offboarding" → process started, "offboarded" → done
    status:       { type: String, enum: ["active", "offboarding", "offboarded"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
