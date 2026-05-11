import mongoose from "mongoose";

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    approved: {
      type: Boolean,
      default: true, // or false if admin approval needed
    },

    // ✅ ONE STORE PER STORE MANAGER
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // prevents multiple stores for same manager
    },
  },
  { timestamps: true }
);

export default mongoose.model("Store", storeSchema);
