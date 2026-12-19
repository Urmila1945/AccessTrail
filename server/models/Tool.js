import mongoose from "mongoose";

const toolSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    // owner is a User with role "owner"
    owner:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Case-insensitive unique index — collation strength 2 ignores case
toolSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export default mongoose.model("Tool", toolSchema);
