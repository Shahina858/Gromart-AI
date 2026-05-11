import mongoose from "mongoose";

const PantrySchema = new mongoose.Schema(
  {
    /* USER */
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    /* PRODUCT LINK */
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    /* PRODUCT SNAPSHOT */
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: "general", // ✅ IMPORTANT
      lowercase: true,
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    /* ORDER INFO */
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },

    orderDate: {
      type: Date,
      default: null,
    },

    /* EXPIRY */
    expiryDays: {
      type: Number,
      default: 5,
    },

    quantity: {
      type: Number,
      default: 1,
      min: 0,
    },

    source: {
      type: String,
      enum: ["manual", "order"],
      default: "manual",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Pantry", PantrySchema);
