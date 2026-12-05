const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const MenuItem = require("../models/MenuItem");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

const toCart = (cart) => ({
  userId: cart.userId,
  items: cart.items.map((item) => ({
    id: item._id,
    _id: item._id,
    itemId: item._id,
    menuItemId: item.menuItemId,
    name: item.name,
    image: item.image,
    img: item.image,
    price: item.price,
    quantity: item.quantity,
    qty: item.quantity,
    subtotal: item.subtotal,
  })),
  subtotal: cart.subtotal,
  deliveryFee: cart.deliveryFee,
  total: cart.total,
  itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
});

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
    cart.recalculateTotals();
    await cart.save();
  }
  return cart;
};

const parseQuantity = (value) => {
  const qty = Number(value);
  if (!Number.isInteger(qty) || qty < 1) {
    throw new AppError("Invalid quantity. Quantity must be a positive integer.", 400);
  }
  return qty;
};

const findCartItem = (cart, itemId) => {
  return cart.items.id(itemId) || cart.items.find((item) => String(item.menuItemId) === String(itemId));
};

const assertOwnCart = (req, userId) => {
  if (String(req.user._id) !== String(userId)) {
    throw new AppError("You can only access your own cart", 401);
  }
};

const getCart = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    throw new AppError("userId is required", 400);
  }
  assertOwnCart(req, userId);
  const cart = await getOrCreateCart(userId);
  res.status(200).json({ success: true, data: toCart(cart) });
});

const addToCart = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  assertOwnCart(req, userId);
  const { menuItemId, quantity = 1 } = req.body || {};

  if (!menuItemId) {
    throw new AppError("Please provide menuItemId", 400);
  }
  if (!mongoose.isValidObjectId(menuItemId)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }

  const qty = parseQuantity(quantity);
  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem) {
    throw new AppError("Menu item not found", 404);
  }
  if (menuItem.isAvailable === false) {
    throw new AppError("This menu item is currently unavailable", 400);
  }

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((item) => String(item.menuItemId) === String(menuItemId));

  if (existing) {
    existing.quantity += qty;
    existing.price = menuItem.price;
    existing.name = menuItem.name;
    existing.image = menuItem.image;
  } else {
    cart.items.push({
      menuItemId: menuItem._id,
      name: menuItem.name,
      image: menuItem.image,
      price: menuItem.price,
      quantity: qty,
      subtotal: menuItem.price * qty,
    });
  }

  cart.recalculateTotals();
  await cart.save();
  res.status(201).json({ success: true, data: toCart(cart) });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { userId, itemId } = req.params;
  assertOwnCart(req, userId);
  const { quantity, action } = req.body || {};

  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  const item = findCartItem(cart, itemId);
  if (!item) {
    throw new AppError("Cart item not found", 404);
  }

  if (action) {
    const normalized = String(action).toLowerCase();
    if (normalized === "increase" || normalized === "increment" || normalized === "plus") {
      item.quantity += 1;
    } else if (normalized === "decrease" || normalized === "decrement" || normalized === "minus") {
      item.quantity -= 1;
    } else {
      throw new AppError("Invalid action. Use increase or decrease.", 400);
    }
  } else if (quantity !== undefined) {
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 0) {
      throw new AppError("Invalid quantity. Quantity must be a non-negative integer.", 400);
    }
    item.quantity = qty;
  } else {
    throw new AppError("Please provide quantity or action", 400);
  }

  if (item.quantity <= 0) {
    item.deleteOne();
  }

  cart.recalculateTotals();
  await cart.save();
  res.status(200).json({ success: true, data: toCart(cart) });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const { userId, itemId } = req.params;
  assertOwnCart(req, userId);
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  const item = findCartItem(cart, itemId);
  if (!item) {
    throw new AppError("Cart item not found", 404);
  }

  item.deleteOne();
  cart.recalculateTotals();
  await cart.save();
  res.status(200).json({ success: true, message: "Item removed from cart", data: toCart(cart) });
});

const clearCart = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  assertOwnCart(req, userId);
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError("Cart not found", 404);
  }
  cart.items = [];
  cart.recalculateTotals();
  await cart.save();
  res.status(200).json({ success: true, message: "Cart cleared", data: toCart(cart) });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
