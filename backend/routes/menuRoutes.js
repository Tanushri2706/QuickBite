const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getMenuItems,
  getMenuItemById,
  getMenuByRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menuController");

const router = express.Router();

router.route("/").get(getMenuItems).post(protect, createMenuItem);
router.get("/restaurant/:restaurantId", getMenuByRestaurant);
router.route("/:id").get(getMenuItemById).put(protect, updateMenuItem).delete(protect, deleteMenuItem);

module.exports = router;
