const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

const router = express.Router();

router.use(protect);

router.route("/:userId").get(getCart).post(addToCart).delete(clearCart);
router.route("/:userId/:itemId").put(updateCartItem).delete(removeCartItem);

module.exports = router;
