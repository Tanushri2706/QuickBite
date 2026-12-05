const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} = require("../controllers/restaurantController");

const router = express.Router();

router.route("/").get(getRestaurants).post(protect, createRestaurant);
router.route("/:id").get(getRestaurantById).put(protect, updateRestaurant).delete(protect, deleteRestaurant);

module.exports = router;
