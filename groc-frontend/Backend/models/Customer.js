import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema({
  productName: String,
  quantity: Number,
  price: Number,
  date: { type: Date, default: Date.now },
  status: { type: String, default: "Delivered" },
});

// Each customer contains multiple purchases
const customerSchema = new mongoose.Schema({
  name: String,
  email: String,
  address: String,
  phone: String,
  purchases: [purchaseSchema],
}, { timestamps: true });

// Calculate total spent by multiplying qty * price for all purchases
customerSchema.virtual("totalSpent").get(function () {
  if (!this.purchases) return 0;
  return this.purchases.reduce((sum, item) => sum + item.quantity * item.price, 0);
});

export default mongoose.model("Customer", customerSchema);
