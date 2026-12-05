const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    items: { type: [cartItemSchema], default: [] },
    subtotal: { type: Number, default: 0, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

const DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 0;

cartSchema.methods.recalculateTotals = function () {
  this.items.forEach((item) => {
    item.subtotal = Math.round(item.price * item.quantity);
  });
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  this.deliveryFee = this.items.length === 0 ? 0 : DELIVERY_FEE;
  if (FREE_DELIVERY_THRESHOLD && this.subtotal >= FREE_DELIVERY_THRESHOLD) {
    this.deliveryFee = 0;
  }
  this.total = this.subtotal + this.deliveryFee;
};

module.exports = mongoose.model("Cart", cartSchema);
module.exports.DELIVERY_FEE = DELIVERY_FEE;
