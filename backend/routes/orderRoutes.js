const express = require("express");
const { protect } = require("../middleware/auth");
const {
  placeOrder,
  getUserOrders,
  getCurrentOrder,
  getOrderById,
} = require("../controllers/orderController");

const router = express.Router();

router.use(protect);

router.post("/", placeOrder);
router.get("/user/:userId/current", getCurrentOrder);
router.get("/user/:userId", getUserOrders);
router.get("/:id", getOrderById);

module.exports = router;
