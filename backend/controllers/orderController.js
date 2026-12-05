const mongoose = require("mongoose");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

const FIRST_ORDER_DISCOUNT = 50;
const FREE_DELIVERY_MIN = 499;
const ACTIVE_STATUSES = ["placed", "preparing", "out-for-delivery"];

const toOrder = (order) => ({
  id: order._id,
  _id: order._id,
  userId: order.userId,
  userName: order.userName,
  email: order.email,
  items: order.items,
  address: order.address,
  subtotal: order.subtotal,
  deliveryFee: order.deliveryFee,
  discount: order.discount,
  discountLabel: order.discountLabel,
  total: order.total,
  status: order.status,
  createdAt: order.createdAt,
});

const assertOwnUser = (req, userId) => {
  if (String(req.user._id) !== String(userId)) {
    throw new AppError("You can only access your own orders", 401);
  }
};

const placeOrder = asyncHandler(async (req, res) => {
  const address = (req.body && req.body.address ? String(req.body.address) : "").trim();
  if (address.length < 8) {
    throw new AppError("Please enter a valid delivery address", 400);
  }

  const cart = await Cart.findOne({ userId: String(req.user._id) });
  if (!cart || cart.items.length === 0) {
    throw new AppError("Your cart is empty", 400);
  }

  cart.recalculateTotals();

  const previousCount = await Order.countDocuments({ userId: req.user._id });
  let discount = 0;
  let discountLabel = "";
  if (previousCount === 0 && cart.subtotal >= FIRST_ORDER_DISCOUNT) {
    discount = FIRST_ORDER_DISCOUNT;
    discountLabel = "FIRST50 — first order";
  }

  let deliveryFee = cart.deliveryFee;
  if (cart.subtotal >= FREE_DELIVERY_MIN) {
    deliveryFee = 0;
    discountLabel = discountLabel
      ? `${discountLabel}; free delivery above ₹${FREE_DELIVERY_MIN}`
      : `Free delivery above ₹${FREE_DELIVERY_MIN}`;
  }

  const total = Math.max(0, cart.subtotal - discount + deliveryFee);

  const order = await Order.create({
    userId: req.user._id,
    userName: req.user.name,
    email: req.user.email,
    items: cart.items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    address,
    subtotal: cart.subtotal,
    deliveryFee,
    discount,
    discountLabel,
    total,
    status: "placed",
  });

  cart.items = [];
  cart.recalculateTotals();
  await cart.save();

  res.status(201).json({ success: true, data: toOrder(order) });
});

const getUserOrders = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  assertOwnUser(req, req.params.userId);

  const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders.map(toOrder) });
});

const getCurrentOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  assertOwnUser(req, req.params.userId);

  const order = await Order.findOne({
    userId: req.params.userId,
    status: { $in: ACTIVE_STATUSES },
  }).sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: order ? toOrder(order) : null });
});

const getOrderById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  assertOwnUser(req, order.userId);
  res.status(200).json({ success: true, data: toOrder(order) });
});

module.exports = { placeOrder, getUserOrders, getCurrentOrder, getOrderById };
