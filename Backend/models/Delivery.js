const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
  {
    deliveryAgent: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
},

status: {
  type: String,
  enum: ["assigned", "in_progress", "completed", "cancelled"],
  default: "assigned",
},

shippingAddress: {
  address: String,
},

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    deliveryBoy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // assuming delivery boys are stored in User collection
    },
    status: {
      type: String,
      enum: ["Pending", "Out for Delivery", "Delivered", "Cancelled"],
      default: "Pending",
    },
    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Delivery", deliverySchema);
